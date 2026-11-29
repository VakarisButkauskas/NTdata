export function getPriceChartData(listings) {
  return listings.map((listing) => ({
    name: listing.title,
    price: listing.price
  }));
}

export function getPricePerSqmChartData(listings) {
  return listings.map((listing) => ({
    name: listing.title,
    pricePerSqm: Math.round(listing.price / listing.area)
  }));
}

export function getAveragePriceByCityChartData(listings) {
  const cityMap = {};

  listings.forEach((listing) => {
    if (!cityMap[listing.city]) {
      cityMap[listing.city] = {
        city: listing.city,
        totalPrice: 0,
        count: 0
      };
    }

    cityMap[listing.city].totalPrice += listing.price;
    cityMap[listing.city].count += 1;
  });

  return Object.values(cityMap).map((item) => ({
    city: item.city,
    averagePrice: Math.round(item.totalPrice / item.count)
  }));
}
