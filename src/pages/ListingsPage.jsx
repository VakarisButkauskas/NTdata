import ListingsTable from '../components/ListingsTable';
import PriceHistoryPanel from '../components/PriceHistoryPanel';

function ListingsPage({
  filteredListings,
  historyListing,
  onShowHistory,
  onCloseHistory
}) {
  return (
    <div className="page-section listings-page">
      <h2>Skelbimai</h2>

      {historyListing && (
        <PriceHistoryPanel listing={historyListing} onClose={onCloseHistory} />
      )}

      <ListingsTable
        filteredListings={filteredListings}
        onShowHistory={onShowHistory}
      />
    </div>
  );
}

export default ListingsPage;
