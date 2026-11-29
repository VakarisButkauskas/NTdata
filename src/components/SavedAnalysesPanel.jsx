function SavedAnalysesPanel({
  savedAnalyses,
  onRefreshAnalyses,
  onLoadAnalysis,
  isLoadingAnalyses
}) {
  return (
    <section className="saved-analyses-section">
      <div className="saved-analyses-header">
        <h2>Išsaugotos analizės</h2>
        <button className="secondary-button" onClick={onRefreshAnalyses}>
          Atnaujinti
        </button>
      </div>

      {isLoadingAnalyses ? (
        <p>Kraunamos analizės...</p>
      ) : savedAnalyses.length === 0 ? (
        <p>Išsaugotų analizių nerasta.</p>
      ) : (
        <div className="saved-analyses-list">
          {savedAnalyses.map((analysis) => (
            <div key={analysis.id} className="saved-analysis-card">
              <p><strong>ID:</strong> {analysis.id}</p>
              <p><strong>Šaltinis:</strong> {analysis.source}</p>
              <p><strong>Skelbimų kiekis:</strong> {analysis.statistics?.listingsCount || 0}</p>
              <button
                className="primary-button"
                onClick={() => onLoadAnalysis(analysis.id)}
              >
                Užkrauti analizę
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default SavedAnalysesPanel;
