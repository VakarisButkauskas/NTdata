import { fetchAruodasData, supportsAruodas } from './sources/aruodasService';
import { fetchSkelbiuData } from './sources/skelbiuService';
import { fetchDomopliusData, supportsDomoplius } from './sources/domopliusService';

function normalizeFilters(filters = {}) {
  return {
    ...filters,
    pageCount: Math.min(Math.max(Number(filters.pageCount) || 1, 1), 120)
  };
}

export async function fetchRealEstateData(source, filters) {
  const apiKey = localStorage.getItem('ntdata-decodo-api-key');
  if (!apiKey) {
    throw new Error('Nerastas Decodo API raktas.');
  }

  const normalizedFilters = normalizeFilters(filters);

  if (source === 'aruodas') {
    return await fetchAruodasData(apiKey, normalizedFilters);
  }

  if (source === 'skelbiu') {
    return await fetchSkelbiuData(apiKey, normalizedFilters);
  }

  if (source === 'domoplius') {
    return await fetchDomopliusData(apiKey, normalizedFilters);
  }

  if (source === 'all') {
    const requests = [];

    if (supportsAruodas(normalizedFilters)) {
      requests.push(fetchAruodasData(apiKey, normalizedFilters));
    }

    requests.push(fetchSkelbiuData(apiKey, normalizedFilters));

    if (supportsDomoplius(normalizedFilters)) {
      requests.push(fetchDomopliusData(apiKey, normalizedFilters));
    }

    const results = await Promise.all(requests);
    return results.flat();
  }

  throw new Error('Nepalaikomas duomenų šaltinis.');
}
