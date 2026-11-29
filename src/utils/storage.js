const FILTERS_KEY = 'ntdata-filters';
const SELECTED_LISTINGS_KEY = 'ntdata-selected-listings';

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

export function saveSelectedListings(selectedListings) {
  localStorage.setItem(
    SELECTED_LISTINGS_KEY,
    JSON.stringify(selectedListings)
  );
}

export function loadSelectedListings() {
  const storedListings = localStorage.getItem(SELECTED_LISTINGS_KEY);

  if (!storedListings) {
    return [];
  }

  try {
    return JSON.parse(storedListings);
  } catch {
    return [];
  }
}
