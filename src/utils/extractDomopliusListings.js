import * as cheerio from 'cheerio';

function parseMetaInfo(metaInfo) {
  const safeMeta = metaInfo || '';

  const areaMatch = safeMeta.match(/(\d+(?:[.,]\d+)?)\s*m²/i);
  const yearMatch = safeMeta.match(/(\d{4})\s*metai/i);
  const roomsMatch = safeMeta.match(/(\d+)\s*kamb\./i);
  const floorMatch = safeMeta.match(/(\d+)\s*aukštas/i);

  return {
    area: areaMatch ? Number(areaMatch[1].replace(',', '.')) : 0,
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
  if (!title) {
    return 'Nenurodyta';
  }

  const parts = title.split(',');

  if (parts.length >= 3) {
    return parts[2].trim();
  }

  return title;
}

export function extractDomopliusListings(html) {
  if (!html || typeof html !== 'string') {
    return [];
  }

  const $ = cheerio.load(html);
  const appElement = $('#app');
  const dataPage = appElement.attr('data-page');

  if (!dataPage) {
    return [];
  }

  let parsedPage;

  try {
    parsedPage = JSON.parse(dataPage);
  } catch {
    return [];
  }

  const properties = parsedPage?.props?.properties;

  if (!Array.isArray(properties)) {
    return [];
  }

  return properties.map((property) => {
    const meta = parseMetaInfo(property.metaInfo);

    return {
      id: `domoplius-${property.id}`,
      title: extractStreetFromTitle(property.title),
      city: property.city || 'Vilnius',
      district: property.microdistrict || 'Nenurodyta',
      type: 'Butas',
      price: Number(property.price) || 0,
      area: meta.area || 1,
      rooms: meta.rooms || 0,
      buildYear: meta.buildYear || null,
      floor: meta.floor || null,
      totalFloors: null,
      url: normalizeDomopliusUrl(property.url),
      source: 'domoplius'
    };
  });
}
