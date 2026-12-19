import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  where,
  writeBatch
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { buildListingDocument, buildMissingListingUpdates } from '../utils/listingHistory';

const LISTINGS_COLLECTION = 'listings';
const RUNS_COLLECTION = 'scrape_runs';
const BATCH_SIZE = 450;

async function loadExistingListings({ source, city, type }) {
  const listingsQuery = query(
    collection(db, LISTINGS_COLLECTION),
    where('source', '==', source),
    where('city', '==', city),
    where('type', '==', type)
  );
  const snapshot = await getDocs(listingsQuery);

  return snapshot.docs.map((docItem) => ({
    id: docItem.id,
    ...docItem.data()
  }));
}

export async function loadActiveListings({ source, city, type }) {
  const listingsQuery = query(
    collection(db, LISTINGS_COLLECTION),
    where('source', '==', source),
    where('city', '==', city),
    where('type', '==', type),
    where('status', '==', 'active')
  );
  const snapshot = await getDocs(listingsQuery);

  return snapshot.docs.map((docItem) => {
    const data = docItem.data();

    return { ...data, id: docItem.id, price: data.currentPrice };
  });
}

async function commitInBatches(operations) {
  for (let start = 0; start < operations.length; start += BATCH_SIZE) {
    const batch = writeBatch(db);

    operations.slice(start, start + BATCH_SIZE).forEach(({ ref, data }) => {
      batch.set(ref, data, { merge: true });
    });

    await batch.commit();
  }
}

export async function syncListings({ source, city, type, listings, startedAt, pagesScanned, failedPages, pageStats }) {
  const nowIso = new Date().toISOString();
  const existingDocs = await loadExistingListings({ source, city, type });
  const existingById = new Map(existingDocs.map((existing) => [existing.id, existing]));

  const uniqueListings = new Map();
  listings.forEach((listing) => {
    if (!listing.externalId) {
      return;
    }

    const docId = `${source}_${listing.externalId}`;

    if (!uniqueListings.has(docId)) {
      uniqueListings.set(docId, listing);
    }
  });

  const stats = {
    found: uniqueListings.size,
    newCount: 0,
    priceChangedCount: 0,
    removedCount: 0
  };
  const operations = [];

  uniqueListings.forEach((listing, docId) => {
    const { data, change } = buildListingDocument(listing, existingById.get(docId), nowIso);

    operations.push({ ref: doc(db, LISTINGS_COLLECTION, docId), data });

    if (change === 'new') {
      stats.newCount += 1;
    }

    if (change === 'price') {
      stats.priceChangedCount += 1;
    }
  });

  const complete = failedPages === 0;
  const missingUpdates = complete
    ? buildMissingListingUpdates(existingDocs, new Set(uniqueListings.keys()), nowIso)
    : [];

  missingUpdates.forEach(({ id, data }) => {
    operations.push({ ref: doc(db, LISTINGS_COLLECTION, id), data });
  });
  stats.removedCount = missingUpdates.filter((update) => update.removed).length;

  await commitInBatches(operations);
  await addDoc(collection(db, RUNS_COLLECTION), {
    source,
    city,
    type,
    startedAt,
    finishedAt: nowIso,
    pagesScanned,
    failedPages,
    pageStats,
    complete,
    ...stats
  });

  return { ...stats, complete, failedPages };
}
