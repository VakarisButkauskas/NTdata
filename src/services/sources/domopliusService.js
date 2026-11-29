import { MAX_CONCURRENT_TASKS, mapWithConcurrency, scrapeWithTask } from '../decodoTaskService';
import { findCity } from '../../data/cities';
function buildDomopliusPageUrl(filters, page) {
  const city = findCity(filters.selectedCity);
  const type = filters.selectedType?.toLowerCase() || '';
  if (city && type === 'butas') {
    const searchUrl = `https://domoplius.lt/skelbimai/butai/pardavimas/${city.domoplius}`;
    if (page === 1) {
      return `${searchUrl}?map_hidden=true`;
    }
    return `${searchUrl}?page=${page}&map_hidden=true`;
  }
  return 'https://domoplius.lt/';
}
export async function fetchDomopliusData(apiKey, filters) {
  const pageCount = Number(filters.pageCount) || 1;
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1);
  return mapWithConcurrency(pages, MAX_CONCURRENT_TASKS, async (page) => {
    const url = buildDomopliusPageUrl(filters, page);
    const attempts = [
      {
        url,
        geo: 'Lithuania',
        proxy_pool: 'premium',
        headless: 'html',
        device_type: 'desktop'
      },
      {
        url,
        geo: 'Lithuania',
        proxy_pool: 'premium',
        device_type: 'desktop'
      },
      {
        url,
        geo: 'Poland',
        proxy_pool: 'premium',
        headless: 'html',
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
      data: lastResponse
    };
  });
}