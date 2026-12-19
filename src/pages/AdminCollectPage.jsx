import SegmentedControl from '../components/SegmentedControl';
import { LISTING_CITIES, LISTING_SOURCES, LISTING_TYPES } from '../data/listingOptions';

const CITY_OPTIONS = LISTING_CITIES.map((city) => ({ value: city, label: city }));

function AdminCollectPage({
  listingSource,
  onListingSourceChange,
  listingCity,
  onListingCityChange,
  onSyncAllListings,
  onSyncListings,
  isSyncingListings,
  statusMessage
}) {
  return (
    <div className="page-content">
      <section className="content">
        <h2>Nekilnojamojo turto skelbimų duomenų gavimas</h2>
        <p>Surinkti skelbimai įrašomi į duomenų bazę ir matomi visiems naudotojams.</p>

        <div className="load-panel">
          <div className="load-panel-row">
            <span className="filter-label">Šaltinis</span>
            <SegmentedControl
              options={LISTING_SOURCES}
              value={listingSource}
              onChange={onListingSourceChange}
              disabled={isSyncingListings}
            />
          </div>
          <div className="load-panel-row">
            <span className="filter-label">Miestas</span>
            <SegmentedControl
              options={CITY_OPTIONS}
              value={listingCity}
              onChange={onListingCityChange}
              disabled={isSyncingListings}
            />
          </div>
          <div className="load-panel-row">
            <button
              type="button"
              className="primary-button"
              onClick={onSyncAllListings}
              disabled={isSyncingListings}
            >
              {isSyncingListings ? 'Renkami skelbimai...' : `Surinkti visus skelbimus (${listingCity})`}
            </button>
          </div>
          <div className="load-panel-row">
            {LISTING_TYPES.map((listingType) => (
              <button
                key={listingType.value}
                type="button"
                className="secondary-button"
                onClick={() => onSyncListings(listingType.value)}
                disabled={isSyncingListings}
              >
                {`Atnaujinti ${listingCity} ${listingType.plural}`}
              </button>
            ))}
          </div>
          <span className="load-status">Būsena: {statusMessage}</span>
        </div>
      </section>
    </div>
  );
}

export default AdminCollectPage;
