export const MISSING_RUNS_BEFORE_REMOVAL = 3;

export function buildListingDocument(listing, existing, nowIso) {
  const pricePerSqm = Math.round(listing.price / listing.area);
  const data = {
    source: listing.source,
    externalId: listing.externalId,
    city: listing.city,
    type: listing.type,
    district: listing.district ?? null,
    title: listing.title ?? null,
    url: listing.url ?? null,
    area: listing.area,
    rooms: listing.rooms ?? null,
    floor: listing.floor ?? null,
    totalFloors: listing.totalFloors ?? null,
    buildYear: listing.buildYear ?? null,
    currentPrice: listing.price,
    pricePerSqm,
    status: 'active',
    removedAt: null,
    missingRuns: 0,
    lastSeenAt: nowIso
  };

  if (!existing) {
    return {
      data: {
        ...data,
        firstSeenAt: nowIso,
        priceHistory: [{ price: listing.price, pricePerSqm, date: nowIso }]
      },
      change: 'new'
    };
  }

  if (existing.currentPrice === listing.price) {
    return { data, change: 'same' };
  }

  return {
    data: {
      ...data,
      priceHistory: [
        ...(existing.priceHistory || []),
        { price: listing.price, pricePerSqm, date: nowIso }
      ]
    },
    change: 'price'
  };
}

export function buildMissingListingUpdates(existingDocs, seenIds, nowIso) {
  return existingDocs
    .filter((existing) => existing.status !== 'removed' && !seenIds.has(existing.id))
    .map((existing) => {
      const missingRuns = (existing.missingRuns || 0) + 1;

      if (missingRuns < MISSING_RUNS_BEFORE_REMOVAL) {
        return { id: existing.id, data: { missingRuns }, removed: false };
      }

      return {
        id: existing.id,
        data: { missingRuns, status: 'removed', removedAt: nowIso },
        removed: true
      };
    });
}
