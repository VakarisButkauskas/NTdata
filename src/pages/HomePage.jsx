function HomePage({ stats, statusMessage }) {
  return (
    <div className="page-section">
      <h2>Pagrindinis</h2>
      <p>Būsena: {statusMessage}</p>

      <div className="stats-grid">
        <div className="stat-card">
          <span>Skelbimų kiekis</span>
          <strong>{stats.listingsCount}</strong>
        </div>

        <div className="stat-card">
          <span>Vidutinė kaina</span>
          <strong>{stats.averagePrice} €</strong>
        </div>

        <div className="stat-card">
          <span>Vidutinė kaina / m²</span>
          <strong>{stats.averagePricePerSqm} €</strong>
        </div>

        <div className="stat-card">
          <span>Didžiausia kaina</span>
          <strong>{stats.highestPrice} €</strong>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
