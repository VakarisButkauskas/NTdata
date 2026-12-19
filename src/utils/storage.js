const FILTERS_KEY = 'ntdata-filters';

export function saveFilters(filters) {
  localStorage.setItem(FILTERS_KEY, JSON.stringify(filters));
}

export function loadFilters() {
  const storedFilters = localStorage.getItem(FILTERS_KEY);

  if (!storedFilters) {
    return null;
  }

  try {
    return JSON.parse(storedFilters);
  } catch {
    return null;
  }
}
