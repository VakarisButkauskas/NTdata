import {
  addDoc,
  collection,
  getDocs,
  getDoc,
  doc,
  orderBy,
  query,
  serverTimestamp
} from 'firebase/firestore';
import { db } from './firebaseConfig';

const COLLECTION_NAME = 'analyses';

export async function saveAnalysisSession(sessionData) {
  const docRef = await addDoc(collection(db, COLLECTION_NAME), {
    ...sessionData,
    createdAt: serverTimestamp()
  });

  return docRef.id;
}

export async function loadAnalysisSessions() {
  const q = query(
    collection(db, COLLECTION_NAME),
    orderBy('createdAt', 'desc')
  );

  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map((docItem) => ({
    id: docItem.id,
    ...docItem.data()
  }));
}

export async function loadAnalysisSessionById(sessionId) {
  const docRef = doc(db, COLLECTION_NAME, sessionId);
  const docSnapshot = await getDoc(docRef);

  if (!docSnapshot.exists()) {
    throw new Error('Analizė nerasta.');
  }

  return {
    id: docSnapshot.id,
    ...docSnapshot.data()
  };
}
