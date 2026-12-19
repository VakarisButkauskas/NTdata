export function percentChange(from, to) {
  if (!from) {
    return null;
  }

  return Math.round(((to - from) / from) * 1000) / 10;
}

export function getTotalPriceChange(priceHistory = []) {
  if (priceHistory.length < 2) {
    return null;
  }

  return percentChange(priceHistory[0].price, priceHistory[priceHistory.length - 1].price);
}

export function buildPriceChanges(priceHistory = []) {
  const firstPrice = priceHistory[0]?.price;

  return priceHistory.map((entry, index) => ({
    ...entry,
    changeFromPrevious:
      index > 0 ? percentChange(priceHistory[index - 1].price, entry.price) : null,
    changeFromFirst: index > 0 ? percentChange(firstPrice, entry.price) : null
  }));
}

export function formatPercent(value) {
  if (value === null || value === undefined) {
    return '-';
  }

  const sign = value > 0 ? '+' : '';

  return `${sign}${value} %`;
}
