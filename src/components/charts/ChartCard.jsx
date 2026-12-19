function ChartCard({ title, subtitle, legend, wide = false, children }) {
  return (
    <div className={wide ? 'chart-surface chart-surface--wide' : 'chart-surface'}>
      <h3>{title}</h3>
      {subtitle && <p>{subtitle}</p>}
      {legend && (
        <div className="chart-legend">
          {legend.map((item) => (
            <span key={item.label} className="chart-legend-item">
              <span className="chart-legend-swatch" style={{ background: item.color }} />
              {item.label}
            </span>
          ))}
        </div>
      )}
      {children}
    </div>
  );
}

export default ChartCard;
