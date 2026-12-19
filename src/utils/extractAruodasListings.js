import * as cheerio from 'cheerio';
import { findDistrict, separateGluedWords } from './findDistrict';

function cleanText(value = '') {
  return value.replace(/\s+/g, ' ').trim();
}

function normalizeText(value = '') {
  return value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/-/g, ' ');
}

function extractStreet(rawTitle, district) {
  if (!rawTitle) {
    return 'Nenurodyta';
  }

  if (!district || district === 'Nenurodyta') {
    return rawTitle;
  }

  const normalizedTitle = rawTitle.trim();
  const districtRegex = new RegExp(`^${district}\\s*`, 'i');
  const street = normalizedTitle.replace(districtRegex, '').replace(/^[,\s]+/, '').trim();

  if (street) {
    return street;
  }

  const commaParts = normalizedTitle.split(',');

  if (commaParts.length > 1) {
    return cleanText(commaParts.slice(1).join(','));
  }

  return normalizedTitle;
}

function extractPrice(text) {
  const candidates = [...text.matchAll(/(\d[\d\s]{3,})\s*€/g)]
    .map((match) => Number(match[1].replace(/\s/g, '')))
    .filter((value) => Number.isFinite(value));

  if (candidates.length === 0) {
    return 0;
  }

  const realisticCandidates = candidates.filter((value) => value >= 10000);

  if (realisticCandidates.length > 0) {
    return realisticCandidates[0];
  }

  return candidates[0];
}

function extractArea(text) {
  const match = text.match(/(\d+(?:[.,]\d+)?)\s*m²/i);

  if (!match) {
    return 0;
  }

  return Number(match[1].replace(',', '.'));
}

function roundArea(value) {
  return Math.round(value * 100) / 100;
}

function extractLandArea(text) {
  const squareMetres = extractArea(text);

  if (squareMetres) {
    return squareMetres;
  }

  const hectares = text.match(/(\d+(?:[.,]\d+)?)\s*ha\b/i);

  if (hectares) {
    return roundArea(Number(hectares[1].replace(',', '.')) * 10000);
  }

  const ares = text.match(/(\d+(?:[.,]\d+)?)\s*a\b/i);

  if (ares) {
    return roundArea(Number(ares[1].replace(',', '.')) * 100);
  }

  return 0;
}

function extractRooms(text) {
  const roomPatterns = [
    /(\d+)\s*k\./i,
    /(\d+)\s*kamb\./i,
    /(\d+)\s*kambariai/i
  ];

  for (const pattern of roomPatterns) {
    const match = text.match(pattern);

    if (match) {
      return Number(match[1]);
    }
  }

  return 0;
}

function extractBuildYear(text) {
  const match = text.match(/(\d{4})\s*m\./i);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);

  if (year < 1900 || year > 2100) {
    return null;
  }

  return year;
}

function extractFloorInfo(text) {
  const patterns = [
    /(\d{1,3})\s*aukšt(?:as|e)?\s*iš\s*(\d{1,3})(?!\d)/i,
    /(?<!\d)(\d{1,3})\s*\/\s*(\d{1,3})(?!\d)/
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);

    if (match) {
      const floor = Number(match[1]);
      const totalFloors = Number(match[2]);

      if (floor >= 1 && floor <= totalFloors && totalFloors <= 200) {
        return { floor, totalFloors };
      }
    }
  }

  return {
    floor: null,
    totalFloors: null
  };
}

function extractListingUrl(container) {
  const href =
    container.find('a[href*="/butai-"]').first().attr('href') ||
    container.find('a').first().attr('href') ||
    container.find('.object-title a').attr('href') ||
    container.find('h3 a').attr('href');

  if (!href) {
    return '';
  }

  if (href.startsWith('http')) {
    return href;
  }

  if (href.startsWith('/')) {
    return `https://www.aruodas.lt${href}`;
  }

  return `https://www.aruodas.lt/${href}`;
}

function buildListingId(url, district, street, price, area, rooms) {
  if (url) {
    return `aruodas-${url}`;
  }

  const safeDistrict = normalizeText(district).replace(/\s+/g, '-');
  const safeStreet = normalizeText(street).replace(/\s+/g, '-');

  return `aruodas-${safeDistrict}-${safeStreet}-${price}-${area}-${rooms}`;
}

function buildDuplicateKey(listing) {
  return [
    normalizeText(listing.title),
    normalizeText(listing.city),
    normalizeText(listing.district),
    normalizeText(listing.type),
    listing.price || 0,
    listing.area || 0,
    listing.rooms || 0,
    listing.floor ?? '',
    listing.totalFloors ?? '',
    listing.buildYear ?? ''
  ].join('|');
}

export function extractAruodasId(url = '') {
  const match = url.match(/-(\d+)\/?(?:[?#]|$)/);

  return match ? match[1] : '';
}

export function countAruodasCards(html = '') {
  return cheerio.load(html)('.object-row, .list-row, .search-advert, article').length;
}

export function extractAruodasFirstCardId(html = '') {
  return cheerio.load(html)('.object-row').first().attr('data-advert-id') || '';
}

export function extractAruodasCardIds(html = '') {
  const $ = cheerio.load(html);

  return $('.object-row')
    .toArray()
    .map((element) => $(element).attr('data-advert-id') || '');
}

export function extractAruodasLastPage(html = '') {
  const pages = [...html.matchAll(/\/puslapis\/(\d+)\//g)].map((match) => Number(match[1]));

  return pages.length > 0 ? Math.max(...pages) : 1;
}

function extractProjectFlatListings($, city, type, seen) {
  const flats = [];

  $('tr[id^="objectRow"]').each((index, element) => {
    const row = $(element);
    const externalId = (row.attr('id') || '').replace(/^objectRow\d*-/, '');
    const container = row.closest('.object-row, .list-row, article');
    const containerText = cleanText(container.text());
    const rawTitle = separateGluedWords(
      cleanText(container.find('h3, h2, .list-adress-v2').first().text())
    ) || containerText.slice(0, 120);
    const text = cleanText(row.text());
    const price = extractPrice(text);
    const area = extractArea(text);
    const rooms = extractRooms(text);
    const buildYear = extractBuildYear(containerText);
    const { floor, totalFloors } = extractFloorInfo(text);
    const url = extractListingUrl(row);
    const district = findDistrict(city, rawTitle, containerText);
    const street = extractStreet(rawTitle, district);

    const listing = {
      id: buildListingId(url, district, street, price, area, rooms),
      externalId,
      title: street || 'Nenurodyta',
      city: city || 'Nenurodyta',
      district,
      type,
      price,
      area,
      rooms,
      buildYear,
      floor,
      totalFloors,
      url,
      source: 'aruodas'
    };

    const duplicateKey = buildDuplicateKey(listing);

    if (!externalId || !price || !area || price < 10000 || seen.has(duplicateKey)) {
      return;
    }

    seen.add(duplicateKey);
    flats.push(listing);
  });

  return flats;
}

export function extractAruodasListings(html, city, type = 'Butas') {
  if (!html || typeof html !== 'string') {
    return [];
  }

  const $ = cheerio.load(html);
  const listings = [];
  const seen = new Set();

  $('article, .object-row, .list-row, .advert-flex, .search-advert').each(
    (index, element) => {
      const container = $(element);
      const text = cleanText(container.text());

      if (!text) {
        return;
      }

      const rawTitle =
        separateGluedWords(cleanText(
          container
            .find('h3, h2, .list-adress-v2, .object-title a, .advert-flex .title')
            .first()
            .text()
        )) || text.slice(0, 120);

      const price = extractPrice(text);
      const area = type === 'Sklypas' ? extractLandArea(text) : extractArea(text);
      const rooms = extractRooms(text);
      const buildYear = extractBuildYear(text);
      const { floor, totalFloors } = extractFloorInfo(text);
      const url = extractListingUrl(container);

      if (!price || !area) {
        return;
      }

      if (price < 10000) {
        return;
      }

      const district = findDistrict(city, rawTitle, text);
      const street = extractStreet(rawTitle, district);

      const listing = {
        id: buildListingId(url, district, street, price, area, rooms),
        externalId: extractAruodasId(url),
        title: street || 'Nenurodyta',
        city: city || 'Nenurodyta',
        district,
        type,
        price,
        area,
        rooms,
        buildYear,
        floor,
        totalFloors,
        url,
        source: 'aruodas'
      };

      const duplicateKey = buildDuplicateKey(listing);

      if (seen.has(duplicateKey)) {
        return;
      }

      seen.add(duplicateKey);
      listings.push(listing);
    }
  );

  listings.push(...extractProjectFlatListings($, city, type, seen));

  return listings;
}
