import { getTotalPriceChange } from './priceHistory';

const MIN_GROUP_SIZE = 3;
const MIN_BIN_COUNT = 10;
const ROOM_LABELS = ['1', '2', '3', '4', '5+'];

export function median(values) {
  if (values.length === 0) {
    return null;
  }

  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle];
}

export function quantile(values, q) {
  if (values.length === 0) {
    return null;
  }

  const sorted = [...values].sort((a, b) => a - b);
  const position = (sorted.length - 1) * q;
  const base = Math.floor(position);
  const next = sorted[base + 1] ?? sorted[base];

  return sorted[base] + (position - base) * (next - sorted[base]);
}

export function buildHistogram(values, binCount = 20) {
  if (values.length === 0) {
    return { bins: [], low: null, high: null, hiddenCount: 0 };
  }

  const low = quantile(values, 0.01);
  const high = quantile(values, 0.99);
  const inRange = values.filter((value) => value >= low && value <= high);
  const width = (high - low) / binCount || 1;
  const bins = Array.from({ length: binCount }, (_, index) => ({
    from: low + index * width,
    to: low + (index + 1) * width,
    count: 0
  }));

  inRange.forEach((value) => {
    const index = Math.min(Math.floor((value - low) / width), binCount - 1);

    bins[index].count += 1;
  });

  const firstIndex = bins.findIndex((bin) => bin.count >= MIN_BIN_COUNT);
  const lastIndex = bins.findLastIndex((bin) => bin.count >= MIN_BIN_COUNT);
  const shownBins = firstIndex < 0 ? [] : bins.slice(firstIndex, lastIndex + 1);
  const shownCount = shownBins.reduce((sum, bin) => sum + bin.count, 0);

  return {
    bins: shownBins.map((bin) => ({
      ...bin,
      label: Math.round(((bin.from + bin.to) / 2) * 10) / 10
    })),
    low,
    high,
    hiddenCount: values.length - shownCount
  };
}

export function buildTrendLine(points, binSize) {
  const groups = new Map();

  points.forEach(({ x, y }) => {
    const binStart = Math.floor(x / binSize) * binSize;

    if (!groups.has(binStart)) {
      groups.set(binStart, []);
    }

    groups.get(binStart).push(y);
  });

  return [...groups.entries()]
    .filter(([, values]) => values.length >= MIN_GROUP_SIZE)
    .map(([start, values]) => ({
      x: start + binSize / 2,
      y: median(values),
      count: values.length
    }))
    .sort((a, b) => a.x - b.x);
}

export function buildHeatmapCells(points, xBin, yBin, maxX, maxY) {
  const cells = new Map();

  points.forEach(({ x, y }) => {
    if (x > maxX || y > maxY) {
      return;
    }

    const key = `${Math.floor(x / xBin)}:${Math.floor(y / yBin)}`;

    cells.set(key, (cells.get(key) || 0) + 1);
  });

  return [...cells.entries()].map(([key, count]) => {
    const [xIndex, yIndex] = key.split(':').map(Number);

    return { x: xIndex * xBin, y: yIndex * yBin, count };
  });
}

export function buildRoomBoxplots(listings, getValue) {
  const groups = new Map();

  listings.forEach((listing) => {
    if (!listing.rooms) {
      return;
    }

    const label = listing.rooms >= 5 ? '5+' : String(listing.rooms);

    if (!groups.has(label)) {
      groups.set(label, []);
    }

    groups.get(label).push(getValue(listing));
  });

  return ROOM_LABELS.filter(
    (label) => groups.has(label) && groups.get(label).length >= MIN_GROUP_SIZE
  ).map((label) => {
    const values = groups.get(label);

    return {
      label,
      count: values.length,
      p10: quantile(values, 0.1),
      q1: quantile(values, 0.25),
      median: quantile(values, 0.5),
      q3: quantile(values, 0.75),
      p90: quantile(values, 0.9)
    };
  });
}

export function buildSummary(listings) {
  const changes = listings
    .map((listing) => getTotalPriceChange(listing.priceHistory))
    .filter((change) => change !== null);
  const averageChange = changes.length
    ? Math.round((changes.reduce((sum, change) => sum + change, 0) / changes.length) * 10) / 10
    : null;

  return {
    count: listings.length,
    medianPrice: Math.round(median(listings.map((listing) => listing.price))),
    medianPricePerSqm: Math.round(
      median(listings.map((listing) => listing.price / listing.area))
    ),
    averageChange
  };
}
