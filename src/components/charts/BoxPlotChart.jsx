const WIDTH = 640;
const HEIGHT = 300;
const PADDING = { top: 16, right: 16, bottom: 40, left: 64 };
const TICKS = [0, 0.25, 0.5, 0.75, 1];
const BOX_COLOR = '#2a78d6';
const MEDIAN_COLOR = '#0f172a';
const WHISKER_COLOR = '#64748b';

function BoxPlotChart({ groups, formatY, xLabel }) {
  const plotWidth = WIDTH - PADDING.left - PADDING.right;
  const plotHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const maxValue = Math.max(...groups.map((group) => group.p90), 1);
  const scaleY = (value) => PADDING.top + plotHeight - (value / maxValue) * plotHeight;
  const step = plotWidth / groups.length;
  const boxWidth = Math.min(step * 0.4, 60);

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="heatmap-svg" role="img" aria-label={xLabel}>
      {TICKS.map((tick) => (
        <g key={`tick-${tick}`}>
          <line
            x1={PADDING.left}
            x2={WIDTH - PADDING.right}
            y1={scaleY(maxValue * tick)}
            y2={scaleY(maxValue * tick)}
            stroke="#e5e7eb"
          />
          <text x={PADDING.left - 8} y={scaleY(maxValue * tick) + 4} textAnchor="end" className="chart-tick">
            {formatY(maxValue * tick)}
          </text>
        </g>
      ))}
      {groups.map((group, index) => {
        const centerX = PADDING.left + step * (index + 0.5);

        return (
          <g key={group.label}>
            <title>{`${group.label} k.: mediana ${formatY(group.median)} (${group.count} sk.)`}</title>
            <line x1={centerX} x2={centerX} y1={scaleY(group.p90)} y2={scaleY(group.p10)} stroke={WHISKER_COLOR} />
            <line x1={centerX - boxWidth / 4} x2={centerX + boxWidth / 4} y1={scaleY(group.p90)} y2={scaleY(group.p90)} stroke={WHISKER_COLOR} />
            <line x1={centerX - boxWidth / 4} x2={centerX + boxWidth / 4} y1={scaleY(group.p10)} y2={scaleY(group.p10)} stroke={WHISKER_COLOR} />
            <rect
              x={centerX - boxWidth / 2}
              y={scaleY(group.q3)}
              width={boxWidth}
              height={Math.max(scaleY(group.q1) - scaleY(group.q3), 2)}
              fill={BOX_COLOR}
              fillOpacity={0.3}
              stroke={BOX_COLOR}
              rx={3}
            />
            <line x1={centerX - boxWidth / 2} x2={centerX + boxWidth / 2} y1={scaleY(group.median)} y2={scaleY(group.median)} stroke={MEDIAN_COLOR} strokeWidth={2} />
            <text x={centerX} y={HEIGHT - 22} textAnchor="middle" className="chart-tick">
              {group.label}
            </text>
          </g>
        );
      })}
      <text x={WIDTH / 2} y={HEIGHT - 4} textAnchor="middle" className="chart-tick">
        {xLabel}
      </text>
    </svg>
  );
}

export default BoxPlotChart;
