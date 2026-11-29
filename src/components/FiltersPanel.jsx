import { CITIES } from '../data/cities';
function FiltersPanel({
  selectedSource,
  setSelectedSource,
  searchText,
  setSearchText,
  selectedCity,
  setSelectedCity,
  selectedType,
  setSelectedType,
  minPrice,
  setMinPrice,
  maxPriceFilter,
  setMaxPriceFilter,
  minArea,
  setMinArea,
  sortBy,
  setSortBy,
  pageCount,
  setPageCount,
  onClearFilters,
  onFetchData,
  isLoading
}) {
  const handlePageCountChange = (event) => {
    const value = event.target.value;
    if (value === '') {
      setPageCount('');
      return;
    }
    const numericValue = Number(value);
    if (Number.isNaN(numericValue)) {
      return;
    }
    if (numericValue < 1) {
      setPageCount('1');
      return;
    }
    if (numericValue > 120) {
      setPageCount('120');
      return;
    }
    setPageCount(String(numericValue));
  };
  return (
    <aside className="sidebar left-panel">
      <h2>Filtrai</h2>
      <div className="form-group">
        <label>DuomenÅ³ Å¡altinis</label>
        <select
          value={selectedSource}
          onChange={(event) => setSelectedSource(event.target.value)}
        >
          <option value="all">Visi Å¡altiniai</option>
          <option value="aruodas">Aruodas</option>
          <option value="skelbiu">Skelbiu.lt</option>
          <option value="domoplius">Domoplius</option>
        </select>
      </div>
      <div className="form-group">
        <label>PuslapiÅ³ kiekis</label>
        <input
          type="number"
          min="1"
          max="120"
          step="1"
          value={pageCount}
          onChange={handlePageCountChange}
        />
      </div>
      <div className="form-group">
        <label>PaieÅ¡ka</label>
        <input
          type="text"
          placeholder="Pavadinimas arba rajonas"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
      </div>
      <div className="form-group">
        <label>Miestas</label>
        <select
          value={selectedCity}
          onChange={(event) => setSelectedCity(event.target.value)}
        >
          <option>Visi miestai</option>
          {CITIES.map((city) => (
            <option key={city.name}>{city.name}</option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label>Objekto tipas</label>
        <select
          value={selectedType}
          onChange={(event) => setSelectedType(event.target.value)}
        >
          <option>Visi tipai</option>
          <option>Butas</option>
          <option>Namas</option>
          <option>Sklypas</option>
        </select>
      </div>
      <div className="form-group">
        <label>Kaina nuo</label>
        <input
          type="number"
          placeholder="Pvz. 50000"
          value={minPrice}
          onChange={(event) => setMinPrice(event.target.value)}
        />
      </div>
      <div className="form-group">
        <label>Kaina iki</label>
        <input
          type="number"
          placeholder="Pvz. 200000"
          value={maxPriceFilter}
          onChange={(event) => setMaxPriceFilter(event.target.value)}
        />
      </div>
      <div className="form-group">
        <label>Plotas nuo</label>
        <input
          type="number"
          placeholder="Pvz. 30"
          value={minArea}
          onChange={(event) => setMinArea(event.target.value)}
        />
      </div>
      <div className="form-group">
        <label>Rikiuoti pagal</label>
        <select
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value)}
        >
          <option value="none">Nerikiuoti</option>
          <option value="price-asc">Kaina didÄ—jimo tvarka</option>
          <option value="price-desc">Kaina maÅ¾Ä—jimo tvarka</option>
          <option value="area-asc">Plotas didÄ—jimo tvarka</option>
          <option value="area-desc">Plotas maÅ¾Ä—jimo tvarka</option>
          <option value="pricePerSqm-asc">Kaina / mÂ² didÄ—jimo tvarka</option>
          <option value="pricePerSqm-desc">Kaina / mÂ² maÅ¾Ä—jimo tvarka</option>
        </select>
      </div>
      <button
        type="button"
        className="primary-button"
        onClick={onFetchData}
        disabled={isLoading}
      >
        {isLoading ? 'Gaunami duomenys...' : 'Gauti duomenis'}
      </button>
      <button
        type="button"
        className="secondary-button filter-clear-button"
        onClick={onClearFilters}
      >
        IÅ¡valyti filtrus
      </button>
    </aside>
  );
}
export default FiltersPanel;