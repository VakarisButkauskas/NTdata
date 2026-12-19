import { MAX_CONCURRENT_TASKS, mapWithConcurrency, scrapeWithTask } from '../decodoTaskService';
import { findCity } from '../../data/cities';
import { extractDomopliusIds, extractDomopliusLastPage } from '../../utils/extractDomopliusListings';

function normalizeValue(value) {
  return (value || '').toString().trim().toLowerCase();
}

const DOMOPLIUS_PATHS = {
  butas: 'butai/pardavimas',
  namas: 'namai-kotedzai-sodai/pardavimas',
  sklypas: 'sklypai/pardavimas'
};

function buildDomopliusPageUrl(city, type, page) {
  const cityObj = findCity(city);
  if (!cityObj) {
    return 'https://domoplius.lt/';
  }

  const path = DOMOPLIUS_PATHS[normalizeValue(type)];
  if (!path) {
    return 'https://domoplius.lt/';
  }

  const baseUrl = `https://domoplius.lt/skelbimai/${path}/${cityObj.domoplius}`;
  if (page === 1) {
    return baseUrl;
  }
  return `${baseUrl}?page=${page}`;
}

export function supportsDomoplius(filters) {
  const isSpecificCity = Boolean(findCity(filters.selectedCity));
  const normalizedType = normalizeValue(filters.selectedType);
  const isSupportedType = Boolean(DOMOPLIUS_PATHS[normalizedType]);
  return isSpecificCity && isSupportedType;
}

export async function fetchDomopliusData(apiKey, filters) {
  const pageCount = Number(filters.pageCount) || 1;
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1);
  return mapWithConcurrency(pages, MAX_CONCURRENT_TASKS, async (page) => {
    const url = buildDomopliusPageUrl(filters.selectedCity, filters.selectedType, page);
    const attempts = [
      {
        url,
        geo: 'Lithuania',
        proxy_pool: 'premium',
        device_type: 'desktop'
      },
      {
        url,
        geo: 'Lithuania',
        proxy_pool: 'premium',
        headless: 'html',
        device_type: 'desktop'
      },
      {
        url,
        geo: 'Poland',
        proxy_pool: 'premium',
        device_type: 'desktop'
      }
    ];
    let lastResponse = null;
    for (const payload of attempts) {
      try {
        const data = await scrapeWithTask(apiKey, payload);
        if (data?.status !== 'failed') {
          const content = data?.results?.[0]?.content;
          if (content) {
            lastResponse = data;
            break;
          }
        }
        lastResponse = data;
      } catch (error) {
        lastResponse = {
          status: 'failed',
          message: error.message
        };
      }
    }
    return {
      source: 'domoplius',
      url,
      page,
      city: findCity(filters.selectedCity)?.name,
      type: filters.selectedType,
      data: lastResponse
    };
  });
}

export function checkDomopliusSupport(type, city) {
  return supportsDomoplius({
    selectedCity: city,
    selectedType: type
  });
}

const DOMOPLIUS_MAX_ATTEMPTS = 4;
const DOMOPLIUS_PROBE_BATCH_SIZE = 10;
const DOMOPLIUS_MAX_PAGES = 400;
const DOMOPLIUS_NO_LISTINGS = 'Puslapyje nerasta skelbimų';
const DOMOPLIUS_REDIRECTED = 'Puslapis nukreiptas į pirmą puslapį';

async function readDomopliusPage(apiKey, url, firstIds) {
  let error = 'tuščias atsakymas';

  for (let attempt = 1; attempt <= DOMOPLIUS_MAX_ATTEMPTS; attempt += 1) {
    const data = await scrapeWithTask(apiKey, {
      url,
      geo: 'Lithuania',
      proxy_pool: 'premium',
      headless: 'html',
      device_type: 'desktop'
    });
    const content = data?.results?.[0]?.content || '';
    const ids = extractDomopliusIds(content);

    if (!content) {
      error = 'tuščias atsakymas';
    } else if (ids.length === 0) {
      error = DOMOPLIUS_NO_LISTINGS;
    } else if (firstIds.length > 0 && ids.join(',') === firstIds.join(',')) {
      error = DOMOPLIUS_REDIRECTED;
    } else {
      return { data, error: null };
    }
  }

  return { data: null, error };
}

export async function fetchAllDomopliusPages(apiKey, city, type) {
  if (!findCity(city)) {
    throw new Error(`Domoplius nepalaiko miesto: ${city}`);
  }

  if (!DOMOPLIUS_PATHS[normalizeValue(type)]) {
    throw new Error(`Domoplius ${type} adresas dar nepatvirtintas.`);
  }

  const firstPageUrl = buildDomopliusPageUrl(city, type, 1);
  const firstPage = await readDomopliusPage(apiKey, firstPageUrl, []);

  if (firstPage.error) {
    throw new Error(`Nepavyko nuskaityti pirmo puslapio: ${firstPage.error}`);
  }

  const firstContent = firstPage.data.results[0].content;
  const firstIds = extractDomopliusIds(firstContent);
  const seenIds = new Set(firstIds);
  const results = [
    { source: 'domoplius', url: firstPageUrl, page: 1, city, type, data: firstPage.data, error: null }
  ];
  const lastPage = extractDomopliusLastPage(firstContent);

  if (lastPage > 1) {
    const pages = Array.from({ length: lastPage - 1 }, (_, index) => index + 2);
    const otherPages = await mapWithConcurrency(pages, MAX_CONCURRENT_TASKS, async (page) => {
      const url = buildDomopliusPageUrl(city, type, page);

      try {
        const { data, error } = await readDomopliusPage(apiKey, url, firstIds);

        return { source: 'domoplius', url, page, city, type, data, error };
      } catch (error) {
        return { source: 'domoplius', url, page, city, type, data: null, error: error.message };
      }
    });

    return [...results, ...otherPages];
  }

  let nextPage = 2;
  let hasMorePages = true;

  while (hasMorePages && nextPage <= DOMOPLIUS_MAX_PAGES) {
    const batch = Array.from({ length: DOMOPLIUS_PROBE_BATCH_SIZE }, (_, index) => nextPage + index);
    const batchResults = await mapWithConcurrency(batch, DOMOPLIUS_PROBE_BATCH_SIZE, async (page) => {
      const url = buildDomopliusPageUrl(city, type, page);

      try {
        const { data, error } = await readDomopliusPage(apiKey, url, firstIds);

        return { source: 'domoplius', url, page, city, type, data, error };
      } catch (error) {
        return { source: 'domoplius', url, page, city, type, data: null, error: error.message };
      }
    });

    for (const result of batchResults) {
      if (result.error === DOMOPLIUS_REDIRECTED || result.error === DOMOPLIUS_NO_LISTINGS) {
        hasMorePages = false;
        break;
      }

      if (result.error) {
        results.push(result);
        hasMorePages = false;
        break;
      }

      const ids = extractDomopliusIds(result.data.results[0].content);

      if (ids.every((id) => seenIds.has(id))) {
        hasMorePages = false;
        break;
      }

      ids.forEach((id) => seenIds.add(id));
      results.push(result);
    }

    nextPage += DOMOPLIUS_PROBE_BATCH_SIZE;
  }

  return results;
}
