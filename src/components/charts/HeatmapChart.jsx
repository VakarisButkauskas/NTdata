const WIDTH = 640;
const HEIGHT = 300;
const PADDING = { top: 16, right: 16, bottom: 40, left: 64 };
const TICKS = [0, 0.25, 0.5, 0.75, 1];
const CELL_COLOR = '#2a78d6';
const TREND_COLOR = '#eb6834';

function HeatmapChart({ cells, trend, xBin, yBin, maxX, maxY, xLabel, formatY }) {
  const plotWidth = WIDTH - PADDING.left - PADDING.right;
  const plotHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const maxCount = Math.max(...cells.map((cell) => cell.count), 1);
  const scaleX = (value) => PADDING.left + (value / maxX) * plotWidth;
  const scaleY = (value) => PADDING.top + plotHeight - (value / maxY) * plotHeight;
  const trendPath = trend
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${scaleX(point.x)} ${scaleY(point.y)}`)
    .join(' ');

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="heatmap-svg" role="img" aria-label={xLabel}>
      {TICKS.map((tick) => (
        <line
          key={`grid-${tick}`}
          x1={PADDING.left}
          x2={WIDTH - PADDING.right}
          y1={scaleY(maxY * tick)}
          y2={scaleY(maxY * tick)}
          stroke="#e5e7eb"
        />
      ))}
      {cells.map((cell) => (
        <rect
          key={`${cell.x}:${cell.y}`}
          x={scaleX(cell.x)}
          y={scaleY(cell.y + yBin)}
          width={(xBin / maxX) * plotWidth}
          height={(yBin / maxY) * plotHeight}
          fill={CELL_COLOR}
          fillOpacity={0.12 + 0.88 * (cell.count / maxCount)}
          rx={2}
        >
          <title>{`${cell.count} skelbimai`}</title>
        </rect>
      ))}
      {trend.length > 0 && (
        <path d={trendPath} fill="none" stroke={TREND_COLOR} strokeWidth={2.5} />
      )}
      {TICKS.map((tick) => (
        <g key={`tick-${tick}`}>
          <text x={scaleX(maxX * tick)} y={HEIGHT - 22} textAnchor="middle" className="chart-tick">
            {Math.round(maxX * tick)}
          </text>
          <text x={PADDING.left - 8} y={scaleY(maxY * tick) + 4} textAnchor="end" className="chart-tick">
            {formatY(maxY * tick)}
          </text>
        </g>
      ))}
      <text x={WIDTH / 2} y={HEIGHT - 4} textAnchor="middle" className="chart-tick">
        {xLabel}
      </text>
    </svg>
  );
}

export default HeatmapChart;
