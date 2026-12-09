import { StoredMemory } from '../types';

const DB_NAME = 'midnight_0000_memories_db';
const DB_VERSION = 1;
const STORE_NAME = 'memories';

let cachedDbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (cachedDbPromise) return cachedDbPromise;
  cachedDbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
        store.createIndex('category', 'category', { unique: false });
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onclose = () => {
        cachedDbPromise = null;
      };
      db.onversionchange = () => {
        db.close();
        cachedDbPromise = null;
      };
      resolve(db);
    };
    request.onerror = () => {
      cachedDbPromise = null;
      reject(request.error);
    };
  });
  return cachedDbPromise;
}

export async function saveMemory(memory: StoredMemory): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(memory);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllMemories(): Promise<StoredMemory[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const request = tx.objectStore(STORE_NAME).getAll();
    request.onsuccess = () => {
      const items = (request.result as StoredMemory[]) || [];
      items.sort((a, b) => b.createdAt - a.createdAt);
      resolve(items);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function deleteMemory(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function updateMemory(id: string, patch: Partial<StoredMemory>): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const getReq = store.get(id);
    getReq.onsuccess = () => {
      const existing = getReq.result as StoredMemory | undefined;
      if (!existing) {
        resolve();
        return;
      }
      store.put({ ...existing, ...patch });
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function checkStorageHealth(): Promise<{ lowSpace: boolean; usedMB: number; quotaMB: number }> {
  try {
    if (navigator.storage && navigator.storage.estimate) {
      const estimate = await navigator.storage.estimate();
      const usage = estimate.usage || 0;
      const quota = estimate.quota || 1024 * 1024 * 500;
      const remaining = quota - usage;
      return {
        lowSpace: remaining < 40 * 1024 * 1024, // < 40 MB left
        usedMB: Math.round(usage / (1024 * 1024)),
        quotaMB: Math.round(quota / (1024 * 1024)),
      };
    }
  } catch {
    // Storage estimation unsupported
  }
  return { lowSpace: false, usedMB: 0, quotaMB: 500 };
}

export function getFileExtension(mimeType: string): string {
  if (mimeType.includes('mp4')) return 'mp4';
  if (mimeType.includes('png')) return 'png';
  if (mimeType.includes('jpeg') || mimeType.includes('jpg')) return 'jpg';
  return 'webm';
}

export function getReadableFormat(mimeType: string): string {
  if (mimeType.includes('mp4')) return 'MP4 (H.264 / AAC)';
  if (mimeType.includes('vp9')) return 'WebM (VP9 / Opus)';
  if (mimeType.includes('vp8')) return 'WebM (VP8 / Opus)';
  if (mimeType.includes('webm')) return 'WebM';
  if (mimeType.includes('png')) return 'PNG';
  return mimeType || 'Video';
}

function sanitizeFilename(raw: string, maxLen = 48): string {
  const cleaned = raw
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}_-]+/gu, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, maxLen);
  return cleaned || '00_00_memory';
}

export function downloadBlob(blob: Blob, filenameBase: string, mimeType: string): void {
  const ext = getFileExtension(mimeType);
  const safeName = sanitizeFilename(filenameBase, 48);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${safeName}.${ext}`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function shareBlob(blob: Blob, title: string, mimeType: string): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const ext = getFileExtension(mimeType);
  const safeName = sanitizeFilename(title, 40);
  const file = new File([blob], `${safeName}.${ext}`, { type: mimeType });

  try {
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title,
        text: '00:00 — 2027',
        files: [file],
      });
      return 'shared';
    }
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return 'cancelled';
    }
  }

  downloadBlob(blob, safeName, mimeType);
  return 'downloaded';
}
