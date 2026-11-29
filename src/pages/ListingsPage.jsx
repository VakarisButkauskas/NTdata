import ListingsTable from '../components/ListingsTable';

function ListingsPage({ filteredListings, selectedListings, onToggleSelect }) {
  return (
    <div className="page-section listings-page">
      <h2>Skelbimai</h2>

      <ListingsTable
        filteredListings={filteredListings}
        selectedListings={selectedListings}
        onToggleSelect={onToggleSelect}
      />
    </div>
  );
}

export default ListingsPage;
