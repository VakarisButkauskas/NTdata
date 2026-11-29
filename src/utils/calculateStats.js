export function calculateStats(listings) {
  if (listings.length === 0) {
    return {
      listingsCount: 0,
      averagePrice: 0,
      averagePricePerSqm: 0,
      highestPrice: 0
    };
  }
  const listingsCount = listings.length;
  const averagePrice = Math.round(
    listings.reduce((sum, item) => sum + item.price, 0) / listingsCount
  );
  const averagePricePerSqm = Math.round(
    listings.reduce((sum, item) => sum + item.price / item.area, 0) / listingsCount
  );
  const highestPrice = Math.max(...listings.map((item) => item.price));
  return {
    listingsCount,
    averagePrice,
    averagePricePerSqm,
    highestPrice
  };
}