import { MAX_CONCURRENT_TASKS, mapWithConcurrency, scrapeWithTask } from '../decodoTaskService';
import { CITIES, findCity } from '../../data/cities';
import {
  countAruodasCards,
  extractAruodasCardIds,
  extractAruodasLastPage,
  extractAruodasListings
} from '../../utils/extractAruodasListings';
const ARUODAS_OBJECT_TYPES = {
  butas: { path: 'butai', label: 'Butas' },
  namas: { path: 'namai', label: 'Namas' },
  sklypas: {
    path: 'sklypai-pardavimui',
    label: 'Sklypas',
    query: '?change_region=1&from_search=1&FOfferType=1'
  }
};
function normalizeValue(value) {
  return (value || '').toString().trim().toLowerCase();
}
function getAruodasObjectType(filters) {
  return ARUODAS_OBJECT_TYPES[normalizeValue(filters.selectedType)] || null;
}
export function supportsAruodas(filters) {
  const isAllCities = normalizeValue(filters.selectedCity) === 'visi miestai';
  const isSpecificCity = Boolean(findCity(filters.selectedCity));
  return (isAllCities || isSpecificCity) && Boolean(getAruodasObjectType(filters));
}
function buildAruodasBaseUrl(city, objectPath) {
  const cityObj = findCity(city);
  if (!cityObj) {
    throw new Error('Nežinomas miestas');
  }
  return `https://www.aruodas.lt/${objectPath}/${cityObj.locative}/`;
}
function buildAruodasPageUrl(baseUrl, page, query = '') {
  if (page === 1) {
    return `${baseUrl}${query}`;
  }
  return `${baseUrl}puslapis/${page}/${query}`;
}
async function scrapeAruodasPage(apiKey, url) {
  return scrapeWithTask(apiKey, {
    url,
    geo: 'Lithuania',
    proxy_pool: 'premium',
    headless: 'html',
    device_type: 'desktop'
  });
}
export async function fetchAruodasData(apiKey, filters) {
  if (!supportsAruodas(filters)) {
    throw new Error('Aruodas palaikomas tik pasirinkus miestą ir tipą Butas, Namas arba Sklypas.');
  }
  const objectType = getAruodasObjectType(filters);
  const pageCount = Math.min(Math.max(Number(filters.pageCount) || 1, 1), 120);
  const isAllCities = normalizeValue(filters.selectedCity) === 'visi miestai';
  const citiesToScrape = isAllCities ? CITIES.map(c => c.name) : [filters.selectedCity];
  const results = [];
  for (const city of citiesToScrape) {
    const baseUrl = buildAruodasBaseUrl(city, objectType.path);
    const pages = Array.from({ length: pageCount }, (_, index) => index + 1);
    const cityResults = await mapWithConcurrency(pages, MAX_CONCURRENT_TASKS, async (page) => {
      const url = buildAruodasPageUrl(baseUrl, page, objectType.query);
      const data = await scrapeAruodasPage(apiKey, url);
      return {
        source: 'aruodas',
        url,
        page,
        city,
        type: objectType.label,
        data
      };
    });
    results.push(...cityResults);
  }
  return results;
}
const MAX_LISTED_PAGES = 400;
const MAX_PAGES_PAST_LAST_LINK = 20;
const PROBE_BATCH_SIZE = 10;
const MAX_PAGE_ATTEMPTS = 4;
const REDIRECTED_TO_FIRST_PAGE = 'Puslapis nukreiptas į pirmą puslapį';
const NO_CARDS_ON_PAGE = 'Puslapyje nerasta skelbimų kortelių';
const EMPTY_RESPONSE = 'tuščias atsakymas';

async function readAruodasPage(apiKey, url, firstCardIds) {
  let error = EMPTY_RESPONSE;

  for (let attempt = 1; attempt <= MAX_PAGE_ATTEMPTS; attempt += 1) {
    const data = await scrapeAruodasPage(apiKey, url);
    const content = data?.results?.[0]?.content || '';

    if (!content) {
      error = EMPTY_RESPONSE;
    } else if (firstCardIds.length > 0 && extractAruodasCardIds(content).join(',') === firstCardIds.join(',')) {
      error = REDIRECTED_TO_FIRST_PAGE;
    } else if (countAruodasCards(content) === 0) {
      error = NO_CARDS_ON_PAGE;
    } else {
      return { data, error: null };
    }
  }

  return { data: null, error };
}

export async function fetchAllAruodasPages(apiKey, city, type) {
  const objectType = getAruodasObjectType({ selectedType: type });

  if (!objectType || !findCity(city)) {
    throw new Error('Aruodas palaikomas tik pasirinkus miestą ir tipą Butas, Namas arba Sklypas.');
  }

  const baseUrl = buildAruodasBaseUrl(city, objectType.path);
  const firstPageUrl = buildAruodasPageUrl(baseUrl, 1, objectType.query);
  const firstPage = await readAruodasPage(apiKey, firstPageUrl, []);

  if (firstPage.error) {
    throw new Error(`Nepavyko nuskaityti pirmo puslapio: ${firstPage.error}`);
  }

  const firstContent = firstPage.data.results[0].content;
  const firstCardIds = extractAruodasCardIds(firstContent);
  const lastPage = Math.min(extractAruodasLastPage(firstContent), MAX_LISTED_PAGES);

  const fetchPage = async (page) => {
    const url = buildAruodasPageUrl(baseUrl, page, objectType.query);

    try {
      const { data, error } = await readAruodasPage(apiKey, url, firstCardIds);

      return { source: 'aruodas', url, page, city, type: objectType.label, data, error };
    } catch (error) {
      return { source: 'aruodas', url, page, city, type: objectType.label, data: null, error: error.message };
    }
  };

  const listedPages = Array.from({ length: lastPage - 1 }, (_, index) => index + 2);
  const otherPages = await mapWithConcurrency(listedPages, MAX_CONCURRENT_TASKS, fetchPage);
  const results = [
    { source: 'aruodas', url: firstPageUrl, page: 1, city, type: objectType.label, data: firstPage.data, error: null },
    ...otherPages
  ];

  let nextPage = lastPage + 1;
  let hasMorePages = true;

  while (hasMorePages && nextPage <= lastPage + MAX_PAGES_PAST_LAST_LINK) {
    const batch = Array.from({ length: PROBE_BATCH_SIZE }, (_, index) => nextPage + index);
    const batchResults = await mapWithConcurrency(batch, PROBE_BATCH_SIZE, fetchPage);

    for (const result of batchResults) {
      if (result.error === REDIRECTED_TO_FIRST_PAGE || result.error === NO_CARDS_ON_PAGE) {
        hasMorePages = false;
        break;
      }

      if (!result.error && extractAruodasListings(result.data.results[0].content, city, objectType.label).length === 0) {
        hasMorePages = false;
        break;
      }

      results.push(result);

      if (result.error) {
        hasMorePages = false;
        break;
      }
    }

    nextPage += PROBE_BATCH_SIZE;
  }

  return results;
}

export function checkAruodasSupport(type, city) {
  return supportsAruodas({
    selectedCity: city,
    selectedType: type
  });
}
