import { MAX_CONCURRENT_TASKS, mapWithConcurrency, scrapeWithTask } from '../decodoTaskService';
import { findCity } from '../../data/cities';
import { extractSkelbiuIds, hasSkelbiuNextPage } from '../../utils/extractSkelbiuListings';
function buildSkelbiuPageUrl(filters, page) {
  const city = findCity(filters.selectedCity);
  const type = filters.selectedType?.toLowerCase() || '';
  if (city && type === 'butas') {
    const searchUrl = `https://www.skelbiu.lt/paieska/butai-${city.locative}/`;
    if (page === 1) {
      return `${searchUrl}?desktop_version=1`;
    }
    return `${searchUrl}${page}?desktop_version=1`;
  }
  return 'https://www.skelbiu.lt/';
}
export async function fetchSkelbiuData(apiKey, filters) {
  const pageCount = Number(filters.pageCount) || 1;
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1);
  return mapWithConcurrency(pages, MAX_CONCURRENT_TASKS, async (page) => {
    const url = buildSkelbiuPageUrl(filters, page);
    const data = await scrapeWithTask(apiKey, {
      url,
      geo: 'Lithuania',
      proxy_pool: 'premium',
      headless: 'html',
      device_type: 'desktop'
    });
    return {
      source: 'skelbiu',
      url,
      page,
      city: findCity(filters.selectedCity)?.name,
      data
    };
  });
}

const SKELBIU_PROBE_BATCH_SIZE = 20;
const SKELBIU_MAX_PAGES = 400;
const SKELBIU_MAX_ATTEMPTS = 4;
const SKELBIU_REDIRECTED = 'Puslapis nukreiptas į pirmą puslapį';
const SKELBIU_NO_LISTINGS = 'Puslapyje nerasta skelbimų';

const SKELBIU_CITY_IDS = {
  Vilnius: 465,
  Kaunas: 43,
  Klaipėda: 119,
  Šiauliai: 265,
  Panevėžys: 211,
  Alytus: 2,
  Marijampolė: 169
};
const SKELBIU_CATEGORY_QUERIES = {
  Namas: (cityId) => `keywords=&autocompleted=1&search=1&cities=${cityId}&distance=0&mainCity=1&category_id=42&user_type=0&ad_since_max=0&visited_page=1&orderBy=-1&detailsSearch=1&cost_min=&cost_max=&type=0&district=0&quarter=0&streets=0&ignorestreets=0&ignore_district=0&space_min=&space_max=&lot_space_min=&lot_space_max=&rooms_min=&rooms_max=&year_min=&year_max=&price_per_unit_min=&price_per_unit_max=`,
  Sklypas: (cityId) => `keywords=&autocompleted=1&search=1&cities=${cityId}&distance=0&mainCity=1&category_id=43&user_type=0&ad_since_min=0&ad_since_max=0&visited_page=2&orderBy=-1&cost_min=&cost_max=&type=0&district=0&quarter=0&streets=0&ignorestreets=0&ignore_district=0&space_min=&space_max=&lot_space_min=&lot_space_max=&rooms_min=&rooms_max=&year_min=&year_max=&price_per_unit_min=&price_per_unit_max=`
};

function isSkelbiuSupported(type, city) {
  if (type === 'Butas') {
    return Boolean(findCity(city));
  }

  return Boolean(SKELBIU_CATEGORY_QUERIES[type] && SKELBIU_CITY_IDS[city]);
}

function buildSkelbiuListUrl(type, city, page) {
  if (type === 'Butas') {
    const base = `https://www.skelbiu.lt/paieska/butai-${findCity(city).locative}/`;

    return page === 1 ? `${base}?desktop_version=1` : `${base}${page}?desktop_version=1`;
  }

  const query = SKELBIU_CATEGORY_QUERIES[type](SKELBIU_CITY_IDS[city]);
  const base = 'https://www.skelbiu.lt/skelbimai/';

  return page === 1 ? `${base}?${query}` : `${base}${page}?${query}`;
}

async function readSkelbiuPage(apiKey, url, firstIds) {
  let error = 'tuščias atsakymas';

  for (let attempt = 1; attempt <= SKELBIU_MAX_ATTEMPTS; attempt += 1) {
    const data = await scrapeWithTask(apiKey, {
      url,
      geo: 'Lithuania',
      proxy_pool: 'premium',
      headless: 'html',
      device_type: 'desktop'
    });
    const content = data?.results?.[0]?.content || '';
    const ids = extractSkelbiuIds(content);

    if (!content) {
      error = 'tuščias atsakymas';
    } else if (ids.length === 0) {
      error = SKELBIU_NO_LISTINGS;
    } else if (firstIds.length > 0 && ids.join(',') === firstIds.join(',')) {
      error = SKELBIU_REDIRECTED;
    } else {
      return { data, error: null };
    }
  }

  return { data: null, error };
}

export async function fetchAllSkelbiuPages(apiKey, city, type) {
  if (!isSkelbiuSupported(type, city)) {
    throw new Error(`Skelbiu.lt ${type} (${city}) adresas dar nepatvirtintas.`);
  }

  const firstPage = await readSkelbiuPage(apiKey, buildSkelbiuListUrl(type, city, 1), []);

  if (firstPage.error) {
    throw new Error(`Nepavyko nuskaityti pirmo puslapio: ${firstPage.error}`);
  }

  const firstContent = firstPage.data.results[0].content;
  const firstIds = extractSkelbiuIds(firstContent);
  const seenIds = new Set(firstIds);
  const results = [
    { source: 'skelbiu', url: buildSkelbiuListUrl(type, city, 1), page: 1, city, type, data: firstPage.data, error: null }
  ];
  let hasMorePages = hasSkelbiuNextPage(firstContent);
  let nextPage = 2;

  while (hasMorePages && nextPage <= SKELBIU_MAX_PAGES) {
    const batch = Array.from({ length: SKELBIU_PROBE_BATCH_SIZE }, (_, index) => nextPage + index);
    const batchResults = await mapWithConcurrency(batch, SKELBIU_PROBE_BATCH_SIZE, async (page) => {
      const url = buildSkelbiuListUrl(type, city, page);

      try {
        const { data, error } = await readSkelbiuPage(apiKey, url, firstIds);

        return { source: 'skelbiu', url, page, city, type, data, error };
      } catch (error) {
        return { source: 'skelbiu', url, page, city, type, data: null, error: error.message };
      }
    });

    for (const result of batchResults) {
      if (result.error === SKELBIU_REDIRECTED || result.error === SKELBIU_NO_LISTINGS) {
        hasMorePages = false;
        break;
      }

      if (result.error) {
        results.push(result);
        hasMorePages = false;
        break;
      }

      const content = result.data.results[0].content;
      const ids = extractSkelbiuIds(content);

      if (ids.every((id) => seenIds.has(id))) {
        hasMorePages = false;
        break;
      }

      ids.forEach((id) => seenIds.add(id));
      results.push(result);

      if (!hasSkelbiuNextPage(content)) {
        hasMorePages = false;
        break;
      }
    }

    nextPage += SKELBIU_PROBE_BATCH_SIZE;
  }

  return results;
}

export function checkSkelbiuSupport(type, city) {
  return isSkelbiuSupported(type, city);
}
