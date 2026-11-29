export function sortListings(listings, sortBy) {
  const sortedListings = [...listings];
  switch (sortBy) {
    case 'price-asc':
      return sortedListings.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return sortedListings.sort((a, b) => b.price - a.price);
    case 'area-asc':
      return sortedListings.sort((a, b) => a.area - b.area);
    case 'area-desc':
      return sortedListings.sort((a, b) => b.area - a.area);
    case 'pricePerSqm-asc':
      return sortedListings.sort(
        (a, b) => a.price / a.area - b.price / b.area
      );
    case 'pricePerSqm-desc':
      return sortedListings.sort(
        (a, b) => b.price / b.area - a.price / a.area
      );
    default:
      return sortedListings;
  }
}