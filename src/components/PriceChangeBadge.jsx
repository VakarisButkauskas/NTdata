function PriceChangeBadge({ value, compact = false }) {
  if (value === null || value === undefined) {
    return <span>-</span>;
  }

  if (value === 0) {
    return <span className="price-change">Kaina nepakito</span>;
  }

  const isUp = value > 0;
  const arrow = isUp ? '▲' : '▼';
  const label = isUp ? 'Kaina padidėjusi' : 'Kaina sumažėjusi';
  const className = `price-change ${isUp ? 'price-change--up' : 'price-change--down'}`;

  if (compact) {
    return (
      <span className={className} title={`${label} ${Math.abs(value)} %`}>
        {arrow} {Math.abs(value)} %
      </span>
    );
  }

  return (
    <span className={className}>
      {arrow} {label} {Math.abs(value)} %
    </span>
  );
}

export default PriceChangeBadge;
