import ComparisonPanel from '../components/ComparisonPanel';

function ComparisonPage({ selectedListings, onRemoveListing, onClearSelection }) {
  return (
    <div className="page-section">
      <h2>Palyginimas</h2>
      <ComparisonPanel
        selectedListings={selectedListings}
        onRemoveListing={onRemoveListing}
        onClearSelection={onClearSelection}
      />
    </div>
  );
}

export default ComparisonPage;
