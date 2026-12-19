export function hasBuildingDetails(listing) {
  return listing.type !== 'Sklypas';
}

export function hasFloor(listing) {
  return listing.type !== 'Namas' && listing.type !== 'Sklypas';
}
