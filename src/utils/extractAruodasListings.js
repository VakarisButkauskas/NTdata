import * as cheerio from 'cheerio';

const KNOWN_DISTRICTS = [
  'Antakalnis',
  'Bajorai',
  'Baltupiai',
  'Centras',
  'Degeniai',
  'Fabijoniškės',
  'Gariūnai',
  'Grigiškės',
  'Jeruzalė',
  'Justiniškės',
  'Karoliniškės',
  'Lazdynai',
  'Lazdynėliai',
  'Naujamiestis',
  'Naujininkai',
  'Paupys',
  'Pašilaičiai',
  'Pilaitė',
  'Santariškės',
  'Senamiestis',
  'Šeškinė',
  'Šnipiškės',
  'Užupis',
  'Verkiai',
  'Viršuliškės',
  'Vilkpėdė',
  'Žirmūnai',
  'Žvėrynas',
  'Bukčiai'
];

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

function normalizeDistrictName(value = '') {
  return value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/-/g, '');
}

function extractDistrict(rawTitle, fullText) {
  const normalizedTitle = normalizeDistrictName(rawTitle);
  const normalizedFullText = normalizeDistrictName(fullText);

  for (const district of KNOWN_DISTRICTS) {
    const normalizedDistrict = normalizeDistrictName(district);

    if (
      normalizedTitle.startsWith(normalizedDistrict) ||
      normalizedTitle.includes(normalizedDistrict) ||
      normalizedFullText.includes(normalizedDistrict)
    ) {
      return district;
    }
  }

  return 'Nenurodyta';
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
  const street = normalizedTitle.replace(districtRegex, '').trim();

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
    /(\d+)\s*\/\s*(\d+)/,
    /(\d+)\s*aukštas\s*iš\s*(\d+)/i,
    /(\d+)\s*aukšte?\s*iš\s*(\d+)/i
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);

    if (match) {
      return {
        floor: Number(match[1]),
        totalFloors: Number(match[2])
      };
    }
  }

  return {
    floor: null,
    totalFloors: null
  };
}

function extractListingUrl(container) {
  const href =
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

export function extractAruodasListings(html, city) {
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
        cleanText(
          container
            .find('h3, h2, .list-adress-v2, .object-title a, .advert-flex .title')
            .first()
            .text()
        ) || text.slice(0, 120);

      const price = extractPrice(text);
      const area = extractArea(text);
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

      const district = city === 'Vilnius' ? extractDistrict(rawTitle, text) : 'Nenurodyta';
      const street = extractStreet(rawTitle, district);

      const listing = {
        id: buildListingId(url, district, street, price, area, rooms),
        title: street || 'Nenurodyta',
        city: city || 'Nenurodyta',
        district,
        type: 'Butas',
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

  return listings;
}
