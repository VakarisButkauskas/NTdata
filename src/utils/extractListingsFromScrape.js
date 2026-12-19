import { extractAruodasListings } from './extractAruodasListings';
import { extractSkelbiuListings } from './extractSkelbiuListings';
import { extractDomopliusListings } from './extractDomopliusListings';

export function extractListingsFromScrape(scrapeResults) {
  if (!Array.isArray(scrapeResults)) {
    return [];
  }

  const allListings = [];

  scrapeResults.forEach((result) => {
    const source = result.source || 'nežinomas';
    const html = result?.data?.results?.[0]?.content || '';

    let extracted = [];

    if (source === 'aruodas') {
      extracted = extractAruodasListings(html, result.city, result.type);
    }

    if (source === 'skelbiu') {
      extracted = extractSkelbiuListings(html, result.city, result.type);
    }

    if (source === 'domoplius') {
      extracted = extractDomopliusListings(html, result.city, result.type);
    }

    allListings.push(...extracted);
  });

  return allListings;
}
