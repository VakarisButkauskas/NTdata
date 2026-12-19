import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import './App.css';
import { mockListings } from './data/mockListings';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import AdminCollectPage from './pages/AdminCollectPage';
import UserListingsPage from './pages/UserListingsPage';
import AuthPage from './pages/AuthPage';
import ApiKeyPanel from './components/ApiKeyPanel';
import { useAuth } from './context/useAuth';
import ChartsPage from './pages/ChartsPage';
import InsightsPage from './pages/InsightsPage';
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
import { syncListingsFromSource } from './services/listingSyncService';
import { loadActiveListings } from './services/listingsStorageService';
import { LISTING_SOURCES } from './data/listingOptions';
import {
  saveFilters,
  loadFilters
} from './utils/storage';
const LISTING_TYPE_LABELS = { Butas: 'butai', Namas: 'namai', Sklypas: 'sklypai' };
const LISTING_TYPES = ['Butas', 'Namas', 'Sklypas'];
const LISTING_SOURCE_LABELS = { aruodas: 'Aruodas', skelbiu: 'Skelbiu.lt', domoplius: 'Domoplius' };

function App() {
  const { user } = useAuth();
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
  const [maxArea, setMaxArea] = useState('');
  const [selectedRooms, setSelectedRooms] = useState([]);
  const [sortBy, setSortBy] = useState(savedFilters?.sortBy || 'none');
  const [pageCount, setPageCount] = useState(savedFilters?.pageCount || '1');
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncingListings, setIsSyncingListings] = useState(false);
  const [isLoadingDatabaseListings, setIsLoadingDatabaseListings] = useState(false);
  const [listingCity, setListingCity] = useState('Vilnius');
  const [listingSource, setListingSource] = useState('aruodas');
  const [historyListing, setHistoryListing] = useState(null);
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
      minArea,
      maxArea,
      selectedRooms
    });
  }, [
    listings,
    searchText,
    selectedCity,
    selectedType,
    minPrice,
    maxPriceFilter,
    minArea,
    maxArea,
    selectedRooms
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
        setStatusMessage(
          `Užkrauta įrašų: ${normalizedData.length}. Nuskaityta puslapių: ${actualPageCount}`
        );
      } else {
        setStatusMessage('Nepavyko išskirti skelbimų iš šaltinio.');
      }
    } catch (error) {
      setStatusMessage(`Klaida: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };
  const handleLoadDatabaseListings = async ({ city, type, source }) => {
    setIsLoadingDatabaseListings(true);
    setStatusMessage('Kraunami ' + city + ' ' + LISTING_TYPE_LABELS[type] + ' iš duomenų bazės...');
    try {
      const sources = source === 'all' ? LISTING_SOURCES.map((item) => item.value) : [source];
      const results = await Promise.all(
        sources.map((item) => loadActiveListings({ source: item, city, type }))
      );
      const databaseListings = results.flat();
      const matchingListings = filterListings(databaseListings, {
        searchText,
        selectedCity: 'Visi miestai',
        selectedType: 'Visi tipai',
        minPrice,
        maxPriceFilter,
        minArea,
        maxArea,
        selectedRooms
      });
      setListings(matchingListings);
      setSelectedCity('Visi miestai');
      setSelectedType('Visi tipai');
      setHistoryListing(null);
      setStatusMessage(`Įkelta iš duomenų bazės: ${matchingListings.length} iš ${databaseListings.length}`);
    } catch (error) {
      setStatusMessage(`Klaida: ${error.message}`);
    } finally {
      setIsLoadingDatabaseListings(false);
    }
  };
  const handleSyncListings = async (type) => {
    setIsSyncingListings(true);
    setStatusMessage('Atnaujinami ' + listingCity + ' ' + LISTING_TYPE_LABELS[type] + ' iš ' + LISTING_SOURCE_LABELS[listingSource] + '...');
    try {
      const stats = await syncListingsFromSource({ source: listingSource, city: listingCity, type });
      setStatusMessage(
        `Atnaujinta: rasta ${stats.found}, nauji ${stats.newCount}, pasikeitusi kaina ${stats.priceChangedCount}, dingę ${stats.removedCount}` +
          (stats.complete ? '' : `. Nepavyko ${stats.failedPages} puslapių, dingę skelbimai nepažymėti.`)
      );
    } catch (error) {
      setStatusMessage(`Klaida: ${error.message}`);
    } finally {
      setIsSyncingListings(false);
    }
  };
  const handleSyncAllListings = async () => {
    const summaries = [];

    setIsSyncingListings(true);

    try {
      for (const [index, type] of LISTING_TYPES.entries()) {
        const label = LISTING_TYPE_LABELS[type];

        setStatusMessage('Renkami ' + listingCity + ' ' + label + ' (' + (index + 1) + '/' + LISTING_TYPES.length + ')...');

        try {
          const stats = await syncListingsFromSource({ source: listingSource, city: listingCity, type });
          const failedNote = stats.complete ? '' : ', nepavyko ' + stats.failedPages + ' p.';

          summaries.push(label + ': rasta ' + stats.found + ', nauji ' + stats.newCount + ', dingę ' + stats.removedCount + failedNote);
        } catch (error) {
          summaries.push(label + ': klaida (' + error.message + ')');
        }
      }

      setStatusMessage(listingCity + ' — ' + summaries.join('; '));
    } finally {
      setIsSyncingListings(false);
    }
  };
  const handleClearFilters = () => {
    setSearchText('');
    setSelectedCity('Visi miestai');
    setSelectedType('Visi tipai');
    setMinPrice('');
    setMaxPriceFilter('');
    setMinArea('');
    setMaxArea('');
    setSelectedRooms([]);
    setSortBy('none');
    setPageCount('1');
  };
  if (!user) {
    return <AuthPage />;
  }

  const isAdmin = user.role === 'admin';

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
            path="skelbimai"
            element={
              <UserListingsPage
                onLoadDatabaseListings={handleLoadDatabaseListings}
                isLoadingDatabaseListings={isLoadingDatabaseListings}
                statusMessage={statusMessage}
                searchText={searchText}
                setSearchText={setSearchText}
                minPrice={minPrice}
                setMinPrice={setMinPrice}
                maxPriceFilter={maxPriceFilter}
                setMaxPriceFilter={setMaxPriceFilter}
                minArea={minArea}
                setMinArea={setMinArea}
                maxArea={maxArea}
                setMaxArea={setMaxArea}
                selectedRooms={selectedRooms}
                setSelectedRooms={setSelectedRooms}
                sortBy={sortBy}
                setSortBy={setSortBy}
                onClearFilters={handleClearFilters}
                filteredListings={sortedListings}
                historyListing={historyListing}
                onShowHistory={setHistoryListing}
                onCloseHistory={() => setHistoryListing(null)}
              />
            }
          />
          {isAdmin && (
            <Route
              path="admin/filtrai"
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
                  pageCount={pageCount}
                  setPageCount={setPageCount}
                  onClearFilters={handleClearFilters}
                  onFetchData={handleFetchData}
                  isLoading={isLoading}
                  statusMessage={statusMessage}
                />
              }
            />
          )}
          {isAdmin && (
            <Route
              path="admin/api"
              element={
                <div className="page-content">
                  <ApiKeyPanel />
                </div>
              }
            />
          )}
          {isAdmin && (
            <Route
              path="admin/surinkimas"
              element={
                <AdminCollectPage
                  listingSource={listingSource}
                  onListingSourceChange={setListingSource}
                  listingCity={listingCity}
                  onListingCityChange={setListingCity}
                  onSyncListings={handleSyncListings}
                  onSyncAllListings={handleSyncAllListings}
                  isSyncingListings={isSyncingListings}
                  statusMessage={statusMessage}
                />
              }
            />
          )}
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
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;