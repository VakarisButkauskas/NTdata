import { MAX_CONCURRENT_TASKS, mapWithConcurrency, scrapeWithTask } from '../decodoTaskService';
import { CITIES, findCity } from '../../data/cities';
function normalizeValue(value) {
  return (value || '').toString().trim().toLowerCase();
}
export function supportsAruodas(filters) {
  const isAllCities = normalizeValue(filters.selectedCity) === 'visi miestai';
  const isSpecificCity = Boolean(findCity(filters.selectedCity));
  return (isAllCities || isSpecificCity) && normalizeValue(filters.selectedType) === 'butas';
}
function buildAruodasBaseUrl(city) {
  const cityObj = findCity(city);
  if (!cityObj) {
    throw new Error('NeÅ¾inomas miestas');
  }
  return `https://www.aruodas.lt/butai/${cityObj.locative}/`;
}
function buildAruodasPageUrl(baseUrl, page) {
  if (page === 1) {
    return baseUrl;
  }
  return `${baseUrl}#page:${page}`;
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
    throw new Error('Aruodas palaikomas tik pasirinkus miestÄ… ir tipÄ… Butas.');
  }
  const pageCount = Math.min(Math.max(Number(filters.pageCount) || 1, 1), 120);
  const isAllCities = normalizeValue(filters.selectedCity) === 'visi miestai';
  const citiesToScrape = isAllCities ? CITIES.map(c => c.name) : [filters.selectedCity];
  const results = [];
  for (const city of citiesToScrape) {
    const baseUrl = buildAruodasBaseUrl(city);
    const pages = Array.from({ length: pageCount }, (_, index) => index + 1);
    const cityResults = await mapWithConcurrency(pages, MAX_CONCURRENT_TASKS, async (page) => {
      const url = buildAruodasPageUrl(baseUrl, page);
      const data = await scrapeAruodasPage(apiKey, url);
      return {
        source: 'aruodas',
        url,
        page,
        city,
        data
      };
    });
    results.push(...cityResults);
  }
  return results;
}