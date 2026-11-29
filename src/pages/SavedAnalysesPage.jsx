import SavedAnalysesPanel from '../components/SavedAnalysesPanel';

function SavedAnalysesPage({
  savedAnalyses,
  onRefreshAnalyses,
  onLoadAnalysis,
  isLoadingAnalyses
}) {
  return (
    <div className="page-section">
      <h2>Išsaugotos analizės</h2>
      <SavedAnalysesPanel
        savedAnalyses={savedAnalyses}
        onRefreshAnalyses={onRefreshAnalyses}
        onLoadAnalysis={onLoadAnalysis}
        isLoadingAnalyses={isLoadingAnalyses}
      />
    </div>
  );
}

export default SavedAnalysesPage;
