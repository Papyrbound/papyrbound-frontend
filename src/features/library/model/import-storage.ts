import type { SampleBook } from "@/features/home/model/sample-books";
import { nativeFiles } from "./native-files";

export type StoredImport = { id: string; book: SampleBook; file: Blob };
// In the desktop app, file bytes live in Rust's data folder and IndexedDB keeps metadata only.
// The `files` store then only holds imports from older versions until they migrate.
const DATABASE = "papyrbound-imports";
let pending: Promise<unknown> = Promise.resolve();

function queue<T>(operation: () => Promise<T>): Promise<T> {
  const result = pending.then(operation);
  pending = result.catch(() => undefined);
  return result;
}

function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, 2);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("files")) db.createObjectStore("files", { keyPath: "id" });
      const metadata = db.createObjectStore("metadata", { keyPath: "id" });
      const cursor = request.transaction!.objectStore("files").openCursor();
      cursor.onsuccess = () => { const item = cursor.result; if (item) { metadata.put((item.value as StoredImport).book); item.continue(); } };
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error("Could not open local library storage."));
  });
}

async function transact<T>(mode: IDBTransactionMode, operation: (store: IDBObjectStore, result: (value: T) => void) => void) {
  const db = await database();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction(["files", "metadata"], mode);
      let value: T;
      transaction.oncomplete = () => resolve(value);
      transaction.onerror = () => reject(new Error("Could not save the local library. Check available disk space."));
      transaction.onabort = () => reject(new Error("The local library update was interrupted."));
      try { operation(transaction.objectStore("files"), (result) => { value = result; }); }
      catch (error) { transaction.abort(); reject(error); }
    });
  } finally {
    db.close();
  }
}

export function loadImportedBooks() {
  return queue(() => transact<SampleBook[]>("readonly", (store, result) => {
    const request = store.transaction.objectStore("metadata").getAll();
    request.onsuccess = () => result(request.result as SampleBook[]);
  }));
}

export async function saveImportedFile(book: SampleBook, file: File) {
  const native = await nativeFiles();
  if (!native) return queue(() => transact<void>("readwrite", (store) => {
    store.put({ id: book.id, book, file } satisfies StoredImport);
    store.transaction.objectStore("metadata").put(book);
  }));
  await native.store(book.id, file, book.sourcePath);
  try {
    await queue(() => transact<void>("readwrite", (store) => { store.transaction.objectStore("metadata").put(book); }));
  } catch (error) {
    await native.delete(book.id).catch(() => undefined);
    throw error;
  }
}

export function updateImportedMetadata(book: SampleBook) {
  return queue(() => transact<void>("readwrite", (store) => {
    const metadata = store.transaction.objectStore("metadata");
    const request = metadata.get(book.id);
    request.onsuccess = () => {
      if (!request.result) return;
      metadata.put(book);
      const legacy = store.get(book.id);
      legacy.onsuccess = () => { if (legacy.result) store.put({ ...(legacy.result as StoredImport), book }); };
    };
  }));
}

export async function deleteImportedFile(id: string) {
  await queue(() => transact<void>("readwrite", (store) => { store.delete(id); store.transaction.objectStore("metadata").delete(id); }));
  await (await nativeFiles())?.delete(id);
}

function legacyFile(id: string) {
  return queue(() => transact<Blob | undefined>("readonly", (store, result) => {
    const request = store.get(id);
    request.onsuccess = () => result((request.result as StoredImport | undefined)?.file);
  }));
}

export async function getImportedFile(id: string) {
  return await legacyFile(id) ?? await (await nativeFiles())?.read(id);
}

/** Returns files and metadata together, after all queued library writes finish. */
export async function loadStoredImports() {
  const [legacy, books] = await queue(() => transact<[StoredImport[], SampleBook[]]>("readonly", (store, result) => {
    const files = store.getAll();
    files.onsuccess = () => {
      const metadata = store.transaction.objectStore("metadata").getAll();
      metadata.onsuccess = () => result([files.result as StoredImport[], metadata.result as SampleBook[]]);
    };
  }));
  const native = await nativeFiles();
  if (!native) return legacy;
  const records = new Map(legacy.map((record) => [record.id, record]));
  const stored = new Set(await native.ids());
  for (const book of books) {
    if (records.has(book.id) || !stored.has(book.id)) continue;
    const file = await native.read(book.id);
    if (file) records.set(book.id, { id: book.id, book, file });
  }
  return [...records.values()];
}

function replaceRecords(records: StoredImport[], commitMetadata: () => void, keepFiles: boolean) {
  return queue(() => transact<void>("readwrite", (store) => {
    let lastRequest: IDBRequest = store.clear();
    const metadata = store.transaction.objectStore("metadata");
    lastRequest = metadata.clear();
    for (const record of records) {
      if (keepFiles) store.put(record);
      lastRequest = metadata.put(record.book);
    }
    lastRequest.onsuccess = () => {
      try { commitMetadata(); }
      catch { store.transaction.abort(); }
    };
  }));
}

/**
 * Replaces the whole library. The synchronous metadata commit runs before the file transaction can commit.
 * Native files are written first and removed again if anything fails, so the previous library stays intact.
 */
export async function replaceImportedFiles(records: StoredImport[], commitMetadata: () => void) {
  const native = await nativeFiles();
  if (!native) return replaceRecords(records, commitMetadata, true);
  const before = new Set(await native.ids());
  const written: string[] = [];
  try {
    for (const record of records) {
      // Import IDs are content hashes, so a file already on disk holds identical bytes.
      if (before.has(record.id)) continue;
      await native.store(record.id, record.file);
      written.push(record.id);
    }
    await replaceRecords(records, commitMetadata, false);
  } catch (error) {
    await Promise.all(written.map((id) => native.delete(id).catch(() => undefined)));
    throw error;
  }
  const kept = new Set(records.map((record) => record.id));
  await Promise.all([...before].filter((id) => !kept.has(id)).map((id) => native.delete(id).catch(() => undefined)));
}

/**
 * Moves file bytes saved by older versions from IndexedDB to the data folder.
 * Each original is removed only after its copy is saved and verified; failures keep it for the next launch.
 */
export async function migrateImportedFiles() {
  const native = await nativeFiles();
  if (!native) return { moved: 0, failed: 0 };
  const ids = await queue(() => transact<string[]>("readonly", (store, result) => {
    const request = store.getAllKeys();
    request.onsuccess = () => result(request.result as string[]);
  }));
  let moved = 0, failed = 0;
  for (const id of ids) {
    try {
      const file = await legacyFile(id);
      if (!file) continue;
      // Rust checks the copy against its content ID, and store() checks its size.
      await native.store(id, file);
      await queue(() => transact<void>("readwrite", (store) => { store.delete(id); }));
      moved++;
    } catch {
      failed++;
    }
  }
  return { moved, failed };
}
