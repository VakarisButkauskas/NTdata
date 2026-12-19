import { fetchAllAruodasPages, checkAruodasSupport } from './sources/aruodasService';
import { fetchAllSkelbiuPages, checkSkelbiuSupport } from './sources/skelbiuService';
import { fetchAllDomopliusPages, checkDomopliusSupport } from './sources/domopliusService';
import { extractListingsFromScrape } from '../utils/extractListingsFromScrape';
import { countAruodasCards } from '../utils/extractAruodasListings';
import { extractSkelbiuIds } from '../utils/extractSkelbiuListings';
import { countDomopliusCards } from '../utils/extractDomopliusListings';
import { syncListings } from './listingsStorageService';

const FETCHERS = {
  aruodas: fetchAllAruodasPages,
  skelbiu: fetchAllSkelbiuPages,
  domoplius: fetchAllDomopliusPages
};

const SUPPORT_CHECKERS = {
  aruodas: checkAruodasSupport,
  skelbiu: checkSkelbiuSupport,
  domoplius: checkDomopliusSupport
};

function countCards(source, content) {
  if (source === 'skelbiu') {
    return extractSkelbiuIds(content).length;
  }
  if (source === 'domoplius') {
    return countDomopliusCards(content);
  }
  return countAruodasCards(content);
}

export async function syncListingsFromSource({ source, city, type }) {
  const apiKey = localStorage.getItem('ntdata-decodo-api-key');

  if (!apiKey) {
    throw new Error('Nerastas Decodo API raktas.');
  }

  const supportChecker = SUPPORT_CHECKERS[source];
  if (supportChecker && !supportChecker(type, city)) {
    return {
      source,
      city,
      type,
      listings: [],
      found: 0,
      newCount: 0,
      priceChangedCount: 0,
      removedCount: 0,
      complete: true,
      pagesScanned: 0,
      failedPages: 0,
      pageStats: []
    };
  }

  const startedAt = new Date().toISOString();
  const scrapeResults = await FETCHERS[source](apiKey, city, type);
  const listings = extractListingsFromScrape(scrapeResults);
  const failedPages = scrapeResults.filter(
    (result) => !result.data?.results?.[0]?.content
  ).length;
  const pageStats = scrapeResults.map((result) => {
    const content = result.data?.results?.[0]?.content || '';

    return {
      page: result.page,
      cards: countCards(source, content),
      listings: extractListingsFromScrape([result]).length,
      error: result.error || (content ? null : 'tuščias atsakymas')
    };
  });

  return syncListings({
    source,
    city,
    type,
    listings,
    startedAt,
    pagesScanned: scrapeResults.length,
    failedPages,
    pageStats
  });
}
