import * as cheerio from 'cheerio';

function cleanText(value) {
  return value.replace(/\s+/g, ' ').trim();
}

function extractPrice(text) {
  const candidates = [...text.matchAll(/(\d[\d\s]{3,})\s*€/g)]
    .map((match) => Number(match[1].replace(/\s/g, '')))
    .filter((value) => Number.isFinite(value) && value >= 10000);

  return candidates.length > 0 ? candidates[0] : 0;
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

function extractDistrict(text) {
  const knownDistricts = [
    'Naujamiestis',
    'Paupys',
    'Santariškės',
    'Žirmūnai',
    'Justiniškės',
    'Pašilaičiai',
    'Lazdynai',
    'Senamiestis',
    'Viršuliškės',
    'Lazdynėliai',
    'Naujininkai',
    'Bukčiai',
    'Šnipiškės',
    'Fabijoniškės',
    'Pilaitė',
    'Antakalnis',
    'Karoliniškės',
    'Valakampiai',
    'Markučiai',
    'Bajorai',
    'Verkiai',
    'Baltupiai'
  ];

  for (const district of knownDistricts) {
    if (text.includes(district)) {
      return district;
    }
  }

  return 'Nenurodyta';
}

export function extractSkelbiuListings(html, city) {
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

      const price = extractPrice(text);
      const area = extractArea(text);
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

      const district = city === 'Vilnius' ? extractDistrict(`${title} ${text}`) : 'Nenurodyta';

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
        title: title || 'Nenurodyta',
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
        source: 'skelbiu'
      });
    }
  );

  return listings;
}
