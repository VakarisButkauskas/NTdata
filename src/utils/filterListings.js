export function filterListings(listings, filters) {
  const {
    searchText,
    selectedCity,
    selectedType,
    minPrice,
    maxPriceFilter,
    minArea
  } = filters;
  const normalizedSearch = searchText.trim().toLowerCase();
  return listings.filter((listing) => {
    const matchesSearch =
      normalizedSearch === '' ||
      listing.title.toLowerCase().includes(normalizedSearch) ||
      listing.district.toLowerCase().includes(normalizedSearch);
    const matchesCity =
      selectedCity === 'Visi miestai' || listing.city === selectedCity;
    const matchesType =
      selectedType === 'Visi tipai' || listing.type === selectedType;
    const matchesMinPrice =
      minPrice === '' || listing.price >= Number(minPrice);
    const matchesMaxPrice =
      maxPriceFilter === '' || listing.price <= Number(maxPriceFilter);
    const matchesMinArea =
      minArea === '' || listing.area >= Number(minArea);
    return (
      matchesSearch &&
      matchesCity &&
      matchesType &&
      matchesMinPrice &&
      matchesMaxPrice &&
      matchesMinArea
    );
  });
}