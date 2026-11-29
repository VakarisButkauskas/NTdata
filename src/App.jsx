import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css';
import { mockListings } from './data/mockListings';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import ListingsPage from './pages/ListingsPage';
import SearchPage from './pages/SearchPage';
import ComparisonPage from './pages/ComparisonPage';
import ChartsPage from './pages/ChartsPage';
import InsightsPage from './pages/InsightsPage';
import SavedAnalysesPage from './pages/SavedAnalysesPage';
import { filterListings } from './utils/filterListings';
import { calculateStats } from './utils/calculateStats';
import { sortListings } from './utils/sortListings';
import { normalizeListings } from './utils/normalizeListings';
import { extractListingsFromScrape } from './utils/extractListingsFromScrape';
import {
  getAveragePriceBySource,
  getAveragePricePerSqmByDistrict,
  getBestValueListings,
  getMostExpensiveListings
} from './utils/advancedAnalytics';
import { fetchRealEstateData } from './services/decodoService';
import {
  saveAnalysisSession,
  loadAnalysisSessions,
  loadAnalysisSessionById
} from './services/analysisStorageService';
import {
  saveFilters,
  loadFilters,
  saveSelectedListings,
  loadSelectedListings
} from './utils/storage';
function App() {
  const savedFilters = loadFilters();
  const [listings, setListings] = useState(mockListings);
  const [selectedSource, setSelectedSource] = useState(
    savedFilters?.selectedSource || 'all'
  );
  const [searchText, setSearchText] = useState(
    savedFilters?.searchText || ''
  );
  const [selectedCity, setSelectedCity] = useState(
    savedFilters?.selectedCity || 'Visi miestai'
  );
  const [selectedType, setSelectedType] = useState(
    savedFilters?.selectedType || 'Visi tipai'
  );
  const [minPrice, setMinPrice] = useState(savedFilters?.minPrice || '');
  const [maxPriceFilter, setMaxPriceFilter] = useState(
    savedFilters?.maxPriceFilter || ''
  );
  const [minArea, setMinArea] = useState(savedFilters?.minArea || '');
  const [sortBy, setSortBy] = useState(savedFilters?.sortBy || 'none');
  const [pageCount, setPageCount] = useState(savedFilters?.pageCount || '1');
  const [selectedListings, setSelectedListings] = useState(
    loadSelectedListings()
  );
  const [savedAnalyses, setSavedAnalyses] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingAnalyses, setIsLoadingAnalyses] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    'Naudojami testiniai duomenys'
  );
  const filteredListings = useMemo(() => {
    return filterListings(listings, {
      searchText,
      selectedCity,
      selectedType,
      minPrice,
      maxPriceFilter,
      minArea
    });
  }, [
    listings,
    searchText,
    selectedCity,
    selectedType,
    minPrice,
    maxPriceFilter,
    minArea
  ]);
  const sortedListings = useMemo(() => {
    return sortListings(filteredListings, sortBy);
  }, [filteredListings, sortBy]);
  const stats = useMemo(() => calculateStats(sortedListings), [sortedListings]);
  const averageBySource = useMemo(() => {
    return getAveragePriceBySource(sortedListings);
  }, [sortedListings]);
  const averageByDistrict = useMemo(() => {
    return getAveragePricePerSqmByDistrict(sortedListings);
  }, [sortedListings]);
  const bestValueListings = useMemo(() => {
    return getBestValueListings(sortedListings);
  }, [sortedListings]);
  const mostExpensiveListings = useMemo(() => {
    return getMostExpensiveListings(sortedListings);
  }, [sortedListings]);
  useEffect(() => {
    saveFilters({
      selectedSource,
      searchText,
      selectedCity,
      selectedType,
      minPrice,
      maxPriceFilter,
      minArea,
      sortBy,
      pageCount
    });
  }, [
    selectedSource,
    searchText,
    selectedCity,
    selectedType,
    minPrice,
    maxPriceFilter,
    minArea,
    sortBy,
    pageCount
  ]);
  useEffect(() => {
    saveSelectedListings(selectedListings);
  }, [selectedListings]);
  const handleRefreshAnalyses = async () => {
    setIsLoadingAnalyses(true);
    try {
      const analyses = await loadAnalysisSessions();
      setSavedAnalyses(analyses);
    } finally {
      setIsLoadingAnalyses(false);
    }
  };
  useEffect(() => {
    handleRefreshAnalyses();
  }, []);
  const handleFetchData = async () => {
    setIsLoading(true);
    try {
      const normalizedPageCount = Math.min(
        Math.max(Number(pageCount) || 1, 1),
        120
      );
      const scrapeResults = await fetchRealEstateData(selectedSource, {
        searchText,
        selectedCity,
        selectedType,
        minPrice,
        maxPriceFilter,
        minArea,
        pageCount: normalizedPageCount
      });
      const extractedListings = extractListingsFromScrape(scrapeResults);
      const normalizedData = normalizeListings(extractedListings);
      const actualPageCount = Array.isArray(scrapeResults) ? scrapeResults.length : 0;
      if (normalizedData.length > 0) {
        setListings(normalizedData);
        setSelectedListings([]);
        setStatusMessage(
          `UÃƒâ€¦Ã‚Â¾krauta Ãƒâ€žÃ‚Â¯raÃƒâ€¦Ã‚Â¡Ãƒâ€¦Ã‚Â³: ${normalizedData.length}. Nuskaityta puslapiÃƒâ€¦Ã‚Â³: ${actualPageCount}`
        );
      } else {
        setStatusMessage('Nepavyko iÃƒâ€¦Ã‚Â¡skirti skelbimÃƒâ€¦Ã‚Â³ iÃƒâ€¦Ã‚Â¡ Ãƒâ€¦Ã‚Â¡altinio.');
      }
    } catch (error) {
      setStatusMessage(`Klaida: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };
  const handleSaveAnalysis = async () => {
    setIsSaving(true);
    try {
      const normalizedPageCount = Math.min(
        Math.max(Number(pageCount) || 1, 1),
        120
      );
      const savedId = await saveAnalysisSession({
        source: selectedSource,
        filters: {
          searchText,
          selectedCity,
          selectedType,
          minPrice,
          maxPriceFilter,
          minArea,
          sortBy,
          pageCount: String(normalizedPageCount)
        },
        statistics: stats,
        listings: sortedListings,
        selectedListings
      });
      setStatusMessage(`AnalizÃƒâ€žÃ¢â‚¬â€ iÃƒâ€¦Ã‚Â¡saugota: ${savedId}`);
      await handleRefreshAnalyses();
    } finally {
      setIsSaving(false);
    }
  };
  const handleLoadAnalysis = async (analysisId) => {
    const analysis = await loadAnalysisSessionById(analysisId);
    setSelectedSource(analysis.source || 'all');
    setSearchText(analysis.filters?.searchText || '');
    setSelectedCity(analysis.filters?.selectedCity || 'Visi miestai');
    setSelectedType(analysis.filters?.selectedType || 'Visi tipai');
    setMinPrice(analysis.filters?.minPrice || '');
    setMaxPriceFilter(analysis.filters?.maxPriceFilter || '');
    setMinArea(analysis.filters?.minArea || '');
    setSortBy(analysis.filters?.sortBy || 'none');
    setPageCount(String(analysis.filters?.pageCount || '1'));
    setListings(analysis.listings || []);
    setSelectedListings(analysis.selectedListings || []);
    setStatusMessage(`AnalizÃƒâ€žÃ¢â‚¬â€ uÃƒâ€¦Ã‚Â¾krauta: ${analysisId}`);
  };
  const handleClearFilters = () => {
    setSearchText('');
    setSelectedCity('Visi miestai');
    setSelectedType('Visi tipai');
    setMinPrice('');
    setMaxPriceFilter('');
    setMinArea('');
    setSortBy('none');
    setPageCount('1');
  };
  const handleToggleSelect = (listing) => {
    const exists = selectedListings.some((item) => item.id === listing.id);
    if (exists) {
      setSelectedListings((prev) =>
        prev.filter((item) => item.id !== listing.id)
      );
      return;
    }
    if (selectedListings.length >= 3) {
      return;
    }
    setSelectedListings((prev) => [...prev, listing]);
  };
  const handleRemoveListing = (listingId) => {
    setSelectedListings((prev) =>
      prev.filter((item) => item.id !== listingId)
    );
  };
  const handleClearSelection = () => {
    setSelectedListings([]);
  };
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route
            index
            element={
              <HomePage
                stats={stats}
                statusMessage={statusMessage}
              />
            }
          />
          <Route
            path="paieska"
            element={
              <SearchPage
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
                onClearFilters={handleClearFilters}
                onFetchData={handleFetchData}
                isLoading={isLoading}
                onSaveAnalysis={handleSaveAnalysis}
                isSaving={isSaving}
                statusMessage={statusMessage}
              />
            }
          />
          <Route
            path="skelbimai"
            element={
              <ListingsPage
                filteredListings={sortedListings}
                selectedListings={selectedListings}
                onToggleSelect={handleToggleSelect}
              />
            }
          />
          <Route
            path="palyginimas"
            element={
              <ComparisonPage
                selectedListings={selectedListings}
                onRemoveListing={handleRemoveListing}
                onClearSelection={handleClearSelection}
              />
            }
          />
          <Route
            path="grafikai"
            element={<ChartsPage listings={sortedListings} />}
          />
          <Route
            path="izvalgos"
            element={
              <InsightsPage
                averageBySource={averageBySource}
                averageByDistrict={averageByDistrict}
                bestValueListings={bestValueListings}
                mostExpensiveListings={mostExpensiveListings}
              />
            }
          />
          <Route
            path="analizes"
            element={
              <SavedAnalysesPage
                savedAnalyses={savedAnalyses}
                onRefreshAnalyses={handleRefreshAnalyses}
                onLoadAnalysis={handleLoadAnalysis}
                isLoadingAnalyses={isLoadingAnalyses}
              />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
export default App;