export function filterListings(listings, filters) {
  const {
    searchText,
    selectedCity,
    selectedType,
    minPrice,
    maxPriceFilter,
    minArea,
    maxArea = '',
    selectedRooms = []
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
    const matchesMaxArea =
      maxArea === '' || listing.area <= Number(maxArea);
    const matchesRooms =
      selectedRooms.length === 0 ||
      selectedRooms.some((room) =>
        room >= 5 ? listing.rooms >= 5 : listing.rooms === room
      );

    return (
      matchesSearch &&
      matchesCity &&
      matchesType &&
      matchesMinPrice &&
      matchesMaxPrice &&
      matchesMinArea &&
      matchesMaxArea &&
      matchesRooms
    );
  });
}
