import { MAX_CONCURRENT_TASKS, mapWithConcurrency, scrapeWithTask } from '../decodoTaskService';
import { findCity } from '../../data/cities';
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