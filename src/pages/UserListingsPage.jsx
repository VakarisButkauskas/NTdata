import { useState } from 'react';
import ListingFilters from '../components/ListingFilters';
import SegmentedControl from '../components/SegmentedControl';
import ListingsPage from './ListingsPage';
import { LISTING_CITIES, LISTING_SOURCES, LISTING_TYPES } from '../data/listingOptions';

const SOURCE_OPTIONS = [{ value: 'all', label: 'Visi šaltiniai' }, ...LISTING_SOURCES];
const CITY_OPTIONS = LISTING_CITIES.map((city) => ({ value: city, label: city }));
const TYPE_OPTIONS = LISTING_TYPES.map((type) => ({ value: type.value, label: type.label }));

function UserListingsPage({
  onLoadDatabaseListings,
  isLoadingDatabaseListings,
  statusMessage,
  searchText,
  setSearchText,
  selectedRooms,
  setSelectedRooms,
  minArea,
  setMinArea,
  maxArea,
  setMaxArea,
  minPrice,
  setMinPrice,
  maxPriceFilter,
  setMaxPriceFilter,
  sortBy,
  setSortBy,
  onClearFilters,
  filteredListings,
  historyListing,
  onShowHistory,
  onCloseHistory
}) {
  const [source, setSource] = useState('all');
  const [city, setCity] = useState('Vilnius');
  const [type, setType] = useState('Butas');

  return (
    <div className="page-content">
      <section className="content">
        <div className="load-panel">
          <div className="load-panel-row">
            <span className="filter-label">Šaltinis</span>
            <SegmentedControl options={SOURCE_OPTIONS} value={source} onChange={setSource} />
          </div>
          <div className="load-panel-row">
            <span className="filter-label">Miestas</span>
            <SegmentedControl options={CITY_OPTIONS} value={city} onChange={setCity} />
          </div>
          <div className="load-panel-row">
            <span className="filter-label">Tipas</span>
            <SegmentedControl options={TYPE_OPTIONS} value={type} onChange={setType} />
          </div>
          <div className="load-panel-row">
            <button
              type="button"
              className="primary-button"
              onClick={() => onLoadDatabaseListings({ city, type, source })}
              disabled={isLoadingDatabaseListings}
            >
              {isLoadingDatabaseListings ? 'Kraunama...' : 'Įkelti iš duomenų bazės'}
            </button>
            <span className="load-status">{statusMessage}</span>
          </div>
        </div>

        <ListingFilters
          searchText={searchText}
          setSearchText={setSearchText}
          selectedRooms={selectedRooms}
          setSelectedRooms={setSelectedRooms}
          minArea={minArea}
          setMinArea={setMinArea}
          maxArea={maxArea}
          setMaxArea={setMaxArea}
          minPrice={minPrice}
          setMinPrice={setMinPrice}
          maxPriceFilter={maxPriceFilter}
          setMaxPriceFilter={setMaxPriceFilter}
          sortBy={sortBy}
          setSortBy={setSortBy}
          onClearFilters={onClearFilters}
        />
      </section>

      <ListingsPage
        filteredListings={filteredListings}
        historyListing={historyListing}
        onShowHistory={onShowHistory}
        onCloseHistory={onCloseHistory}
      />
    </div>
  );
}

export default UserListingsPage;
