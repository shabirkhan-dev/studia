// Real IndexedDB Local File Storage (supports real PDFs, images, audio, markdown — no 5MB localStorage limit!)
const IDB_NAME = 'studia_files_db';
const IDB_STORE = 'files';

export function openFileDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) return reject(new Error('No IDB'));
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(IDB_STORE, { keyPath: 'id' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function idbPutFile(id, file) {
  try {
    const db = await openFileDB();
    return new Promise((res, rej) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put({
        id,
        name: file.name,
        type: file.type,
        size: file.size,
        blob: file,
      });
      tx.oncomplete = () => res(true);
      tx.onerror = () => rej(tx.error);
    });
  } catch (e) {
    return false;
  }
}

export async function idbGetFile(id) {
  try {
    const db = await openFileDB();
    return new Promise((res, rej) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(id);
      req.onsuccess = () => res(req.result || null);
      req.onerror = () => rej(req.error);
    });
  } catch (e) {
    return null;
  }
}

export async function idbDeleteFile(id) {
  try {
    const db = await openFileDB();
    return new Promise((res, rej) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(id);
      tx.oncomplete = () => res(true);
      tx.onerror = () => rej(tx.error);
    });
  } catch (e) {
    return false;
  }
}

export async function idbClearAllFiles() {
  try {
    const db = await openFileDB();
    return new Promise((res, rej) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).clear();
      tx.oncomplete = () => res(true);
      tx.onerror = () => rej(tx.error);
    });
  } catch (e) {
    return false;
  }
}
