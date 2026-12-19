import FiltersPanel from '../components/FiltersPanel';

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
  pageCount,
  setPageCount,
  onClearFilters,
  onFetchData,
  isLoading,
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
        pageCount={pageCount}
        setPageCount={setPageCount}
        onClearFilters={onClearFilters}
        onFetchData={onFetchData}
        isLoading={isLoading}
      />
      <section className="content-section">
        <h1>Duomenų gavimas su filtracija</h1>
        <p>Pasirink filtrus ir gauk nekilnojamojo turto skelbimų duomenis.</p>
        <p>Būsena: {statusMessage}</p>
      </section>
    </div>
  );
}

export default SearchPage;
