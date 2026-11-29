import FiltersPanel from '../components/FiltersPanel';
import ApiKeyPanel from '../components/ApiKeyPanel';
function SearchPage({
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
  isLoading,
  onSaveAnalysis,
  isSaving,
  statusMessage
}) {
  return (
    <div className="page-content search-page">
      <FiltersPanel
        selectedSource={selectedSource}
        setSelectedSource={setSelectedSource}
        searchText={searchText}
        setSearchText={setSearchText}
        selectedCity={selectedCity}
        setSelectedCity={setSelectedCity}
        selectedType={selectedType}
        setSelectedType={setSelectedType}
        minPrice={minPrice}
        setMinPrice={setMinPrice}
        maxPriceFilter={maxPriceFilter}
        setMaxPriceFilter={setMaxPriceFilter}
        minArea={minArea}
        setMinArea={setMinArea}
        sortBy={sortBy}
        setSortBy={setSortBy}
        pageCount={pageCount}
        setPageCount={setPageCount}
        onClearFilters={onClearFilters}
        onFetchData={onFetchData}
        isLoading={isLoading}
      />
      <section className="content-section">
        <h1>PaieÅ¡ka</h1>
        <p>Pasirink filtrus ir gauk nekilnojamojo turto skelbimÅ³ duomenis.</p>
        <ApiKeyPanel />
        <div className="search-page-actions">
          <button
            className="secondary-button"
            onClick={onSaveAnalysis}
            disabled={isSaving}
          >
            {isSaving ? 'Saugoma...' : 'IÅ¡saugoti analizÄ™'}
          </button>
        </div>
        <p>BÅ«sena: {statusMessage}</p>
      </section>
    </div>
  );
}
export default SearchPage;