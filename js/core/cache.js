const DB_NAME = 'sportpulse_hub_db';
const DB_VERSION = 1;
const STORE_NAME = 'cache';

const memCache = new Map();
let dbPromise = null;

function openDb() {
  if (dbPromise) return dbPromise;
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

export async function getCache(cacheId) {
  const now = Date.now();
  const memHit = memCache.get(cacheId);
  if (memHit) {
    if (now < memHit.exp) return memHit.data;
    memCache.delete(cacheId);
  }

  const db = await openDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(cacheId);
      req.onsuccess = () => {
        const hit = req.result;
        if (hit && now < hit.exp) {
          memCache.set(cacheId, hit);
          resolve(hit.data);
        } else {
          if (hit) deleteCache(cacheId);
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function setCache(cacheId, data, ttlMs) {
  const entry = { id: cacheId, exp: Date.now() + ttlMs, data };
  memCache.set(cacheId, entry);

  const db = await openDb();
  if (!db) return;

  try {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(entry);
  } catch {}
}

export async function deleteCache(cacheId) {
  memCache.delete(cacheId);
  const db = await openDb();
  if (!db) return;
  try {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(cacheId);
  } catch {}
}

export async function clearAllCache() {
  memCache.clear();
  const db = await openDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).clear();
      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function getCacheStats() {
  const db = await openDb();
  if (!db) return { count: memCache.size };
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).count();
      req.onsuccess = () => resolve({ count: req.result || memCache.size });
      req.onerror = () => resolve({ count: memCache.size });
    } catch {
      resolve({ count: memCache.size });
    }
  });
}
