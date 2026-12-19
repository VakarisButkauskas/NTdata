import * as cheerio from 'cheerio';
import { findDistrict } from './findDistrict';

function parseMetaInfo(metaInfo, type) {
  const safeMeta = metaInfo || '';

  const areaMatch = safeMeta.match(/(\d+(?:[.,]\d+)?)\s*m²/i);
  const hectaresMatch = safeMeta.match(/(\d+(?:[.,]\d+)?)\s*ha(?![A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž])/i);
  const aresMatch = safeMeta.match(/(\d+(?:[.,]\d+)?)\s*(?:arų|arai|ar|a)(?![A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž])/i);
  const yearMatch = safeMeta.match(/(\d{4})\s*metai/i);
  const roomsMatch = safeMeta.match(/(\d+)\s*kamb\./i);
  const floorMatch = safeMeta.match(/(\d+)\s*aukštas/i);

  let area = areaMatch ? Number(areaMatch[1].replace(',', '.')) : 0;

  if (type === 'Sklypas' && !area) {
    if (hectaresMatch) {
      area = Number(hectaresMatch[1].replace(',', '.')) * 10000;
    } else if (aresMatch) {
      area = Number(aresMatch[1].replace(',', '.')) * 100;
    }
  }

  return {
    area: Math.round(area * 100) / 100,
    buildYear: yearMatch ? Number(yearMatch[1]) : null,
    rooms: roomsMatch ? Number(roomsMatch[1]) : 0,
    floor: floorMatch ? Number(floorMatch[1]) : null
  };
}

function normalizeDomopliusUrl(url) {
  if (!url) {
    return '';
  }

  if (url.startsWith('http')) {
    return url;
  }

  if (url.startsWith('/')) {
    return `https://domoplius.lt${url}`;
  }

  return `https://domoplius.lt/${url}`;
}

function extractStreetFromTitle(title) {
  const street = (title || '').split(',')[0].trim();

  return street || 'Nenurodyta';
}

function normalizeType(type) {
  const normalized = (type || '').toString().trim().toLowerCase();

  if (normalized === 'namas' || normalized === 'namai-kotedzai-sodai') {
    return 'Namas';
  }

  if (normalized === 'sklypas' || normalized === 'sklypai') {
    return 'Sklypas';
  }

  return 'Butas';
}

function readPageProperties(html) {
  if (!html || typeof html !== 'string') {
    return [];
  }

  const $ = cheerio.load(html);
  const dataPage = $('#app').attr('data-page');

  if (!dataPage) {
    return [];
  }

  try {
    const properties = JSON.parse(dataPage)?.props?.properties;

    return Array.isArray(properties) ? properties : [];
  } catch {
    return [];
  }
}

export function extractDomopliusIds(html = '') {
  return readPageProperties(html).map((property) => String(property.id));
}

export function extractDomopliusLastPage(html = '') {
  const buttonPages = [...html.matchAll(/<button[^>]*>\s*(\d+)\s*<\/button>/g)].map((match) => Number(match[1]));
  const linkPages = [...html.matchAll(/[?&]page=(\d+)/g)].map((match) => Number(match[1]));
  const pages = [...buttonPages, ...linkPages];

  return pages.length > 0 ? Math.max(...pages) : 0;
}

export function extractDomopliusListings(html, city, type) {
  const normalizedType = normalizeType(type);

  return readPageProperties(html)
    .map((property) => {
      const meta = parseMetaInfo(property.metaInfo, normalizedType);
      const title = property.title || '';

      return {
        id: `domoplius-${property.id}`,
        externalId: String(property.id),
        title: extractStreetFromTitle(title),
        city: city || property.city || 'Vilnius',
        district: findDistrict(city, property.microdistrict || title, title),
        type: normalizedType,
        price: Number(property.price) || 0,
        area: meta.area,
        rooms: meta.rooms,
        buildYear: meta.buildYear,
        floor: meta.floor,
        totalFloors: null,
        url: normalizeDomopliusUrl(property.url),
        source: 'domoplius'
      };
    })
    .filter((listing) => listing.price > 0 && listing.area > 0);
}

export function countDomopliusCards(html = '') {
  return readPageProperties(html).length;
}
