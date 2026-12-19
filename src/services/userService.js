import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebaseConfig';

const USERS_COLLECTION = 'users';
const ADMIN_USERNAME = 'admin123';
const ADMIN_PASSWORD = 'admin123';
const INVALID_LOGIN = 'Neteisingas prisijungimo vardas arba slaptažodis.';

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function createSalt() {
  return toHex(crypto.getRandomValues(new Uint8Array(16)));
}

async function hashPassword(password, salt) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${password}`));

  return toHex(digest);
}

function normalizeUsername(value) {
  return value.trim().toLowerCase();
}

async function writeUser(username, password, role) {
  const salt = createSalt();

  await setDoc(doc(db, USERS_COLLECTION, username), {
    username,
    role,
    salt,
    passwordHash: await hashPassword(password, salt),
    createdAt: new Date().toISOString()
  });

  return { username, role };
}

export async function seedAdminUser() {
  const snapshot = await getDoc(doc(db, USERS_COLLECTION, ADMIN_USERNAME));

  if (!snapshot.exists()) {
    await writeUser(ADMIN_USERNAME, ADMIN_PASSWORD, 'admin');
  }
}

export async function registerUser(rawUsername, password) {
  const username = normalizeUsername(rawUsername);

  if (!/^[a-z0-9_.-]{3,}$/.test(username)) {
    throw new Error('Prisijungimo vardas turi būti bent 3 simbolių (raidės, skaičiai, _ . -).');
  }

  if (password.length < 4) {
    throw new Error('Slaptažodis turi būti bent 4 simbolių.');
  }

  const snapshot = await getDoc(doc(db, USERS_COLLECTION, username));

  if (snapshot.exists()) {
    throw new Error('Toks prisijungimo vardas jau užimtas.');
  }

  return writeUser(username, password, 'user');
}

export async function loginUser(rawUsername, password) {
  const username = normalizeUsername(rawUsername);

  if (!username) {
    throw new Error(INVALID_LOGIN);
  }

  const snapshot = await getDoc(doc(db, USERS_COLLECTION, username));

  if (!snapshot.exists()) {
    throw new Error(INVALID_LOGIN);
  }

  const data = snapshot.data();

  if ((await hashPassword(password, data.salt)) !== data.passwordHash) {
    throw new Error(INVALID_LOGIN);
  }

  return { username: data.username, role: data.role };
}
