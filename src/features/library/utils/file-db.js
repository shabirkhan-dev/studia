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

// Runs one store operation and AWAITS the transaction inside the try, so
// transaction errors are caught here (logging + false/null) instead of
// escaping past the catch as unhandled rejections in callers. The
// connection is always closed afterwards.
async function runStoreOperation(mode, action, fallback) {
  let db = null;
  try {
    db = await openFileDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, mode);
      const store = tx.objectStore(IDB_STORE);
      let result = fallback;
      const request = action(store);
      if (request) {
        request.onsuccess = () => {
          result = request.result ?? fallback;
        };
        request.onerror = () => reject(request.error || tx.error || new Error('IndexedDB request failed'));
      }
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error || new Error('IndexedDB transaction failed'));
      tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
    });
  } catch (e) {
    console.error('Studia: attached-file storage operation failed.', e);
    return fallback;
  } finally {
    db?.close();
  }
}

export async function idbPutFile(id, file) {
  const stored = await runStoreOperation(
    'readwrite',
    (store) =>
      store.put({
        id,
        name: file.name,
        type: file.type,
        size: file.size,
        blob: file,
      }),
    false
  );
  return stored === false ? false : true;
}

export async function idbGetFile(id) {
  return runStoreOperation('readonly', (store) => store.get(id), null);
}

export async function idbDeleteFile(id) {
  const deleted = await runStoreOperation('readwrite', (store) => store.delete(id), false);
  return deleted === false ? false : true;
}

export async function idbClearAllFiles() {
  const cleared = await runStoreOperation('readwrite', (store) => store.clear(), false);
  return cleared === false ? false : true;
}
