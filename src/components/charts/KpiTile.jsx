function KpiTile({ label, value, hint }) {
  return (
    <div className="kpi-tile">
      <span className="kpi-label">{label}</span>
      <strong className="kpi-value">{value}</strong>
      {hint && <span className="kpi-hint">{hint}</span>}
    </div>
  );
}

export default KpiTile;
