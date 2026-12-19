export function formatArea(listing) {
  if (listing.type === 'Sklypas') {
    return `${Number((listing.area / 100).toFixed(2))} a`;
  }

  return `${listing.area} m²`;
}
