export function normalizeListings(rawListings) {
  if (!Array.isArray(rawListings)) {
    return [];
  }

  return rawListings.map((item, index) => ({
    id: item.id || `${item.source || 'listing'}-${index + 1}`,
    title: item.title || 'Be pavadinimo',
    city: item.city || 'Nenurodyta',
    district: item.district || 'Nenurodyta',
    type: item.type || 'Nenurodyta',
    price: Number(item.price) || 0,
    area: Number(item.area) || 1,
    rooms: Number(item.rooms) || 0,
    buildYear: item.buildYear || null,
    floor: item.floor || null,
    totalFloors: item.totalFloors || null,
    url: item.url || '',
    source: item.source || 'nežinomas'
  }));
}
