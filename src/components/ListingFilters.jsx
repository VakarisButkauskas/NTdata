const ROOM_OPTIONS = [1, 2, 3, 4, 5];

const SORT_OPTIONS = [
  { value: 'none', label: 'Be rikiavimo' },
  { value: 'price-asc', label: 'Kaina ↑' },
  { value: 'price-desc', label: 'Kaina ↓' },
  { value: 'area-asc', label: 'Plotas ↑' },
  { value: 'area-desc', label: 'Plotas ↓' },
  { value: 'pricePerSqm-asc', label: '€/m² ↑' },
  { value: 'pricePerSqm-desc', label: '€/m² ↓' }
];

function RangeInputs({ label, fromValue, onFromChange, toValue, onToChange, unit }) {
  return (
    <div className="filter-block">
      <span className="filter-label">{label}</span>
      <div className="range-inputs">
        <input
          type="number"
          placeholder="nuo"
          value={fromValue}
          onChange={(event) => onFromChange(event.target.value)}
        />
        <span className="range-separator">–</span>
        <input
          type="number"
          placeholder="iki"
          value={toValue}
          onChange={(event) => onToChange(event.target.value)}
        />
        <span className="range-unit">{unit}</span>
      </div>
    </div>
  );
}

function ListingFilters({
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
  onClearFilters
}) {
  const toggleRoom = (room) => {
    setSelectedRooms((current) =>
      current.includes(room) ? current.filter((item) => item !== room) : [...current, room]
    );
  };

  return (
    <aside className="listing-filters">
      <div className="filter-block">
        <span className="filter-label">Vieta arba pavadinimas</span>
        <input
          type="text"
          placeholder="Pvz. Šnipiškės arba Linkmenų g."
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
      </div>

      <div className="filter-block">
        <span className="filter-label">Kambariai</span>
        <div className="chip-row">
          {ROOM_OPTIONS.map((room) => (
            <button
              key={room}
              type="button"
              className={selectedRooms.includes(room) ? 'chip chip--active' : 'chip'}
              onClick={() => toggleRoom(room)}
            >
              {room === 5 ? '5+' : room}
            </button>
          ))}
        </div>
      </div>

      <RangeInputs
        label="Plotas"
        unit="m²"
        fromValue={minArea}
        onFromChange={setMinArea}
        toValue={maxArea}
        onToChange={setMaxArea}
      />

      <RangeInputs
        label="Kaina"
        unit="€"
        fromValue={minPrice}
        onFromChange={setMinPrice}
        toValue={maxPriceFilter}
        onToChange={setMaxPriceFilter}
      />

      <div className="filter-block">
        <span className="filter-label">Rikiuoti</span>
        <div className="chip-row">
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={sortBy === option.value ? 'chip chip--active' : 'chip'}
              onClick={() => setSortBy(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <button type="button" className="link-button" onClick={onClearFilters}>
        Išvalyti filtrus
      </button>
    </aside>
  );
}

export default ListingFilters;
