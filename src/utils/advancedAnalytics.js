export function getAveragePriceBySource(listings) {
  const grouped = {};

  listings.forEach((listing) => {
    if (!grouped[listing.source]) {
      grouped[listing.source] = {
        totalPrice: 0,
        count: 0
      };
    }

    grouped[listing.source].totalPrice += listing.price;
    grouped[listing.source].count += 1;
  });

  return Object.entries(grouped).map(([source, value]) => ({
    source,
    averagePrice: Math.round(value.totalPrice / value.count),
    count: value.count
  }));
}

export function getAveragePricePerSqmByDistrict(listings) {
  const grouped = {};

  listings.forEach((listing) => {
    if (!listing.district || listing.district === 'Nenurodyta') {
      return;
    }

    if (!grouped[listing.district]) {
      grouped[listing.district] = {
        total: 0,
        count: 0
      };
    }

    grouped[listing.district].total += listing.price / listing.area;
    grouped[listing.district].count += 1;
  });

  return Object.entries(grouped)
    .map(([district, value]) => ({
      district,
      averagePricePerSqm: Math.round(value.total / value.count),
      count: value.count
    }))
    .sort((a, b) => b.averagePricePerSqm - a.averagePricePerSqm);
}

export function getBestValueListings(listings) {
  return [...listings]
    .map((listing) => ({
      ...listing,
      pricePerSqm: Math.round(listing.price / listing.area)
    }))
    .sort((a, b) => a.pricePerSqm - b.pricePerSqm)
    .slice(0, 5);
}

export function getMostExpensiveListings(listings) {
  return [...listings]
    .map((listing) => ({
      ...listing,
      pricePerSqm: Math.round(listing.price / listing.area)
    }))
    .sort((a, b) => b.pricePerSqm - a.pricePerSqm)
    .slice(0, 5);
}
