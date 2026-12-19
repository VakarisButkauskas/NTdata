import * as cheerio from 'cheerio';
import { findDistrict } from './findDistrict';

function cleanText(value) {
  return value.replace(/\s+/g, ' ').trim();
}

function extractPriceCandidates(text) {
  return [...text.matchAll(/(\d[\d\s]{3,})\s*€/g)]
    .flatMap((match) => {
      const groups = match[1].trim().split(/\s+/);
      return groups.map((_, index) => Number(groups.slice(index).join('')));
    })
    .filter((value) => Number.isFinite(value) && value >= 10000);
}

function choosePrice(text, area) {
  const candidates = extractPriceCandidates(text);

  if (candidates.length === 0) {
    return 0;
  }

  const realistic = area > 0
    ? candidates.find((price) => price / area >= 200 && price / area <= 30000)
    : undefined;

  return realistic ?? candidates[0];
}

function roundLandArea(value) {
  return Math.round(value * 100) / 100;
}

function extractLandArea(text) {
  const squareMetres = extractArea(text);

  if (squareMetres) {
    return squareMetres;
  }

  const hectares = text.match(/(\d+(?:[.,]\d+)?)\s*ha(?![A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž])/i);

  if (hectares) {
    return roundLandArea(Number(hectares[1].replace(',', '.')) * 10000);
  }

  const ares = text.match(/(\d+(?:[.,]\d+)?)\s*(arų|arai|ar|a)(?![A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž])/i);

  if (ares) {
    return roundLandArea(Number(ares[1].replace(',', '.')) * 100);
  }

  return 0;
}

function extractArea(text) {
  const match = text.match(/(\d+(?:[.,]\d+)?)\s*(m²|kv\.?\s*m)/i);

  if (!match) {
    return 0;
  }

  return Number(match[1].replace(',', '.'));
}

function extractRooms(text) {
  const patterns = [
    /(\d+)\s*k\./i,
    /(\d+)\s*kamb\./i,
    /(\d+)\s*kambariai/i
  ];

  for (const pattern of patterns) {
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

export function extractSkelbiuId(url = '') {
  const match = url.match(/-(\d{5,})\.html/);

  return match ? match[1] : '';
}

export function hasSkelbiuNextPage(html = '') {
  return html.includes('rel="next"');
}

export function extractSkelbiuIds(html = '') {
  return [...new Set([...html.matchAll(/-(\d{5,})\.html/g)].map((match) => match[1]))];
}

function normalizeSkelbiuUrl(href) {
  if (!href) {
    return '';
  }

  if (href.startsWith('http')) {
    return href;
  }

  if (href.startsWith('//')) {
    return `https:${href}`;
  }

  if (href.startsWith('/')) {
    return `https://www.skelbiu.lt${href}`;
  }

  return `https://www.skelbiu.lt/${href}`;
}

function isLikelyListingUrl(href) {
  if (!href) {
    return false;
  }

  const lowerHref = href.toLowerCase();

  if (
    lowerHref.includes('javascript:') ||
    lowerHref === '#' ||
    lowerHref.includes('/paieska/') ||
    lowerHref.includes('/redirect/') ||
    lowerHref.includes('/favorites/') ||
    lowerHref.includes('/login/')
  ) {
    return false;
  }

  return (
    lowerHref.includes('/skelbimai/') ||
    lowerHref.includes('butas') ||
    lowerHref.includes('parduodamas') ||
    lowerHref.includes('parduodami')
  );
}

function extractListingUrl(container) {
  const hrefs = container.find('a').toArray().map((link) => (link.attribs.href || '').trim());
  const listingHref = hrefs.find(isLikelyListingUrl);

  return listingHref ? normalizeSkelbiuUrl(listingHref) : '';
}

export function extractSkelbiuListings(html, city, type = 'Butas') {
  if (!html || typeof html !== 'string') {
    return [];
  }

  const $ = cheerio.load(html);
  const listings = [];
  const seen = new Set();

  $('article, .standard-list-item, .list-item, .item-row, .announcement-item, .simpleAds').each(
    (_, element) => {
      const container = $(element);
      const text = cleanText(container.text());

      if (!text) {
        return;
      }

      const titleElement = container.find(
        'h3, h2, .title, .standard-list-item__title, .ads__item__title'
      ).first();

      const title = cleanText(titleElement.text()) || text.slice(0, 120);

      const area = type === 'Sklypas' ? extractLandArea(text) : extractArea(text);
      const price = choosePrice(text, area);
      const rooms = extractRooms(text);
      const buildYear = extractBuildYear(text);
      const { floor, totalFloors } = extractFloorInfo(text);
      let url = extractListingUrl(container);

      if (!url) {
        const titleLink = titleElement.closest('a').attr('href') || titleElement.find('a').attr('href') || '';

        if (titleLink) {
          url = normalizeSkelbiuUrl(titleLink);
        }
      }

      const district = findDistrict(city, title, text);

      if (!price || !area) {
        return;
      }

      const dedupeKey = `${title}-${price}-${area}`;

      if (seen.has(dedupeKey)) {
        return;
      }

      seen.add(dedupeKey);

      listings.push({
        id: `skelbiu-${url || dedupeKey}`,
        externalId: extractSkelbiuId(url),
        title: title || 'Nenurodyta',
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
        source: 'skelbiu'
      });
    }
  );

  return listings;
}
