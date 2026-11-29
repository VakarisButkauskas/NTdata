function InsightsPanel({
  averageBySource,
  averageByDistrict,
  bestValueListings,
  mostExpensiveListings
}) {
  return (
    <section className="comparison-section">
      <h2>Įžvalgos</h2>

      <div className="insights-grid">
        <div className="insight-block">
          <h3>Vidutinė kaina pagal šaltinį</h3>
          {averageBySource.map((item) => (
            <p key={item.source}>
              {item.source}: {item.averagePrice} € ({item.count})
            </p>
          ))}
        </div>

        <div className="insight-block">
          <h3>Brangiausi rajonai pagal m²</h3>
          {averageByDistrict.slice(0, 5).map((item) => (
            <p key={item.district}>
              {item.district}: {item.averagePricePerSqm} €/m²
            </p>
          ))}
        </div>

        <div className="insight-block">
          <h3>Geriausia kaina pagal m²</h3>
          {bestValueListings.map((item) => (
            <p key={item.id}>
              {item.district} {item.title} – {item.pricePerSqm} €/m²
            </p>
          ))}
        </div>

        <div className="insight-block">
          <h3>Brangiausi pagal m²</h3>
          {mostExpensiveListings.map((item) => (
            <p key={item.id}>
              {item.district} {item.title} – {item.pricePerSqm} €/m²
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

export default InsightsPanel;
