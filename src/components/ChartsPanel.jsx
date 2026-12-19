import { useState } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  ReferenceLine,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import ChartCard from './charts/ChartCard';
import KpiTile from './charts/KpiTile';
import HeatmapChart from './charts/HeatmapChart';
import BoxPlotChart from './charts/BoxPlotChart';
import { getTotalPriceChange } from '../utils/priceHistory';
import {
  buildHeatmapCells,
  buildHistogram,
  buildRoomBoxplots,
  buildSummary,
  buildTrendLine,
  quantile
} from '../utils/chartStats';

const TYPE_TABS = [
  { type: 'Butas', label: 'Butai' },
  { type: 'Namas', label: 'Namai' },
  { type: 'Sklypas', label: 'Sklypai' }
];
const BLUE = '#2a78d6';
const ORANGE = '#eb6834';
const RED = '#e34948';
const MUTED = '#64748b';
const GRID = '#e5e7eb';
const AXIS = '#cbd5e1';
const TICK = { fill: MUTED, fontSize: 12 };
const TOOLTIP = {
  background: '#ffffff',
  border: '1px solid #e5e7eb',
  borderRadius: 8,
  color: '#0f172a'
};

const formatEuro = (value) =>
  value === null ? '-' : `${Math.round(value).toLocaleString('lt-LT')} €`;
const formatCompact = (value) =>
  Math.abs(value) >= 1000 ? `${Math.round(value / 1000)}k` : String(Math.round(value));
const histogramTooltip = (formatValue, formatCount = (count) => `${count} sk.`) => ({
  labelFormatter: (_, payload) =>
    payload?.[0] ? `${formatValue(payload[0].payload.from)} – ${formatValue(payload[0].payload.to)}` : '',
  formatter: (value) => [formatCount(value), 'Skelbimai']
});
const medianBinLabel = (bins, value) =>
  bins.find((bin) => value >= bin.from && value < bin.to)?.label;
const formatPercent = (value) =>
  value === null ? '-' : `${value > 0 ? '+' : ''}${value} %`;

function ChartsPanel({ listings = [] }) {
  const availableTypes = TYPE_TABS.filter((tab) =>
    listings.some((listing) => listing.type === tab.type)
  );
  const [selectedType, setSelectedType] = useState(null);
  const activeType = availableTypes.some((tab) => tab.type === selectedType)
    ? selectedType
    : availableTypes[0]?.type;
  const typeListings = listings.filter((listing) => listing.type === activeType);

  if (typeListings.length === 0) {
    return (
      <section className="charts-panel">
        <div className="empty-comparison">Nėra duomenų grafikų atvaizdavimui.</div>
      </section>
    );
  }

  const isLand = activeType === 'Sklypas';
  const areaLabel = isLand ? 'Sklypo plotas (a)' : 'Plotas (m²)';
  const getArea = (listing) => (isLand ? listing.area / 100 : listing.area);
  const getPricePerSqm = (listing) => listing.price / listing.area;

  const summary = buildSummary(typeListings);
  const prices = typeListings.map((listing) => listing.price);
  const pricesPerSqm = typeListings.map(getPricePerSqm);
  const areas = typeListings.map(getArea);
  const maxArea = quantile(areas, 0.98);
  const maxPrice = quantile(prices, 0.98);
  const areaBin = Math.max(1, Math.round(maxArea / 25));
  const priceBin = Math.max(1, Math.round(maxPrice / 25));

  const areaPricePoints = typeListings.map((listing) => ({ x: getArea(listing), y: listing.price }));
  const areaPerSqmPoints = typeListings.map((listing) => ({ x: getArea(listing), y: getPricePerSqm(listing) }));
  const heatmapCells = buildHeatmapCells(areaPricePoints, areaBin, priceBin, maxArea, maxPrice);
  const priceTrend = buildTrendLine(areaPricePoints, areaBin).filter((point) => point.x <= maxArea);
  const perSqmTrend = buildTrendLine(areaPerSqmPoints, areaBin).filter((point) => point.x <= maxArea);

  const priceHistogram = buildHistogram(prices, 20);
  const perSqmHistogram = buildHistogram(pricesPerSqm, 20);
  const changes = typeListings
    .map((listing) => getTotalPriceChange(listing.priceHistory))
    .filter((change) => change !== null);
  const changeHistogram = buildHistogram(changes, 20);
  const priceMedianLabel = medianBinLabel(priceHistogram.bins, summary.medianPrice);
  const perSqmMedianLabel = medianBinLabel(perSqmHistogram.bins, summary.medianPricePerSqm);
  const roomBoxplots = buildRoomBoxplots(typeListings, getPricePerSqm);

  return (
    <section className="charts-panel">
      <div className="type-tabs">
        {availableTypes.map((tab) => (
          <button
            key={tab.type}
            type="button"
            className={tab.type === activeType ? 'type-tab type-tab--active' : 'type-tab'}
            onClick={() => setSelectedType(tab.type)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="kpi-grid">
        <KpiTile label="Skelbimų" value={summary.count} />
        <KpiTile label="Mediana, €/m²" value={formatEuro(summary.medianPricePerSqm)} />
        <KpiTile label="Mediana, €" value={formatEuro(summary.medianPrice)} />
        <KpiTile
          label="Vidutinis kainos pokytis"
          value={formatPercent(summary.averageChange)}
          hint="nuo pirmo matymo"
        />
      </div>

      <div className="chart-grid-dark">
        <ChartCard title="Kainų pasiskirstymas" subtitle="Skelbimų skaičius pagal kainos intervalą">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={priceHistogram.bins}>
              <CartesianGrid stroke={GRID} vertical={false} />
              <XAxis dataKey="label" tick={TICK} tickFormatter={formatCompact} axisLine={{ stroke: AXIS }} />
              <YAxis tick={TICK} axisLine={{ stroke: AXIS }} />
              <Tooltip contentStyle={TOOLTIP} cursor={{ fill: GRID }} {...histogramTooltip(formatEuro)} />
              <Bar dataKey="count" name="Skelbimai" fill={BLUE} radius={[4, 4, 0, 0]} />
              {priceMedianLabel !== undefined && (<ReferenceLine x={priceMedianLabel} stroke={ORANGE} strokeDasharray="4 4" label={{ value: 'Mediana', fill: MUTED, fontSize: 12, position: 'top' }} />)}
              
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Kainos už m² pasiskirstymas" subtitle="Skelbimų skaičius pagal kainą už m²">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={perSqmHistogram.bins}>
              <CartesianGrid stroke={GRID} vertical={false} />
              <XAxis dataKey="label" tick={TICK} tickFormatter={formatCompact} axisLine={{ stroke: AXIS }} />
              <YAxis tick={TICK} axisLine={{ stroke: AXIS }} />
              <Tooltip contentStyle={TOOLTIP} cursor={{ fill: GRID }} {...histogramTooltip(formatEuro)} />
              <Bar dataKey="count" name="Skelbimai" fill={BLUE} radius={[4, 4, 0, 0]} />
              {perSqmMedianLabel !== undefined && (<ReferenceLine x={perSqmMedianLabel} stroke={ORANGE} strokeDasharray="4 4" label={{ value: 'Mediana', fill: MUTED, fontSize: 12, position: 'top' }} />)}
              
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          wide
          title="Ploto ir kainos ryšys"
          subtitle="Langelio ryškumas rodo skelbimų kiekį, oranžinė linija – mediana."
          legend={[
            { label: 'Skelbimų tankis', color: BLUE },
            { label: 'Mediana', color: ORANGE }
          ]}
        >
          <HeatmapChart
            cells={heatmapCells}
            trend={priceTrend}
            xBin={areaBin}
            yBin={priceBin}
            maxX={maxArea}
            maxY={maxPrice}
            xLabel={areaLabel}
            formatY={formatCompact}
          />
        </ChartCard>

        <ChartCard title="Ploto ir kainos už m² ryšys" subtitle="Mediana kainos už m² pagal plotą">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={perSqmTrend}>
              <CartesianGrid stroke={GRID} />
              <XAxis dataKey="x" type="number" domain={['dataMin', 'dataMax']} tick={TICK} tickFormatter={formatCompact} axisLine={{ stroke: AXIS }} />
              <YAxis tick={TICK} tickFormatter={formatCompact} axisLine={{ stroke: AXIS }} />
              <Tooltip contentStyle={TOOLTIP} formatter={(value) => formatEuro(value)} />
              <Line type="monotone" dataKey="y" name="Kaina už m²" stroke={ORANGE} strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {roomBoxplots.length > 0 && (
          <ChartCard title="Kaina už m² pagal kambarių skaičių" subtitle="Dėžutė – vidurio 50 %, linija – mediana, ūsai – 10–90 %">
            <BoxPlotChart groups={roomBoxplots} formatY={formatCompact} xLabel="Kambarių skaičius" />
          </ChartCard>
        )}

        {changes.length > 0 && (
          <ChartCard title="Kainų pokyčiai" subtitle="Pokytis nuo pirmo matymo: mėlyna – pigiau, raudona – brangiau">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={changeHistogram.bins}>
                <CartesianGrid stroke={GRID} vertical={false} />
                <XAxis dataKey="label" tick={TICK} tickFormatter={(value) => `${value} %`} axisLine={{ stroke: AXIS }} />
                <YAxis tick={TICK} axisLine={{ stroke: AXIS }} />
                <Tooltip contentStyle={TOOLTIP} cursor={{ fill: GRID }} {...histogramTooltip((value) => `${Math.round(value * 10) / 10} %`)} />
                <Bar dataKey="count" name="Skelbimai" radius={[4, 4, 0, 0]}>
                  {changeHistogram.bins.map((bin) => (
                    <Cell key={bin.from} fill={bin.label < 0 ? BLUE : bin.label > 0 ? RED : MUTED} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

      </div>
    </section>
  );
}

export default ChartsPanel;
