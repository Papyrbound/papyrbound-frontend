import "fake-indexeddb/auto";
import assert from "node:assert/strict";
import { test } from "node:test";
import type { SampleBook } from "@/features/home/model/sample-books";
import { deleteImportedFile, getImportedFile, loadImportedBooks, loadStoredImports, migrateImportedFiles, replaceImportedFiles, saveImportedFile, updateImportedMetadata } from "./import-storage";
import { setNativeFiles, type NativeFiles } from "./native-files";

const disk = new Map<string, Blob>();
let failing = new Set<string>();
const memoryFiles: NativeFiles = {
  async store(id, file) { if (failing.has(id)) throw new Error("disk full"); disk.set(id, file); },
  async read(id) { return disk.get(id); },
  async delete(id) { disk.delete(id); },
  async ids() { return [...disk.keys()]; },
};
const book = (id: string): SampleBook => ({ id, sourceId: id, title: id, kind: "comics", format: "CBZ", author: "Artist", genre: "Comics", pages: 2, progress: 0, paper: "#fff", ink: "#000", tone: "#ddd", art: "orbit" });

function legacyFileIds() {
  return new Promise<string[]>((resolve, reject) => {
    const request = indexedDB.open("papyrbound-imports");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result, keys = db.transaction("files").objectStore("files").getAllKeys();
      keys.onsuccess = () => { db.close(); resolve(keys.result as string[]); };
    };
  });
}

test("desktop imports keep bytes in the data folder and only metadata in web view storage", async () => {
  setNativeFiles(memoryFiles);
  await saveImportedFile(book("a"), new File(["comic a"], "a.cbz"));
  assert.deepEqual(await legacyFileIds(), []);
  assert.equal(await disk.get("a")?.text(), "comic a");
  await updateImportedMetadata({ ...book("a"), title: "Renamed" });
  assert.equal((await loadImportedBooks())[0].title, "Renamed");
  assert.equal(await (await getImportedFile("a"))?.text(), "comic a");
  assert.deepEqual((await loadStoredImports()).map((record) => [record.id, record.book.title]), [["a", "Renamed"]]);
  await deleteImportedFile("a");
  assert.equal(disk.has("a"), false);
  assert.deepEqual(await loadImportedBooks(), []);
});

test("older imports move to the data folder, and a failed move keeps the original for next launch", async () => {
  setNativeFiles(null);
  await saveImportedFile(book("old-1"), new File(["one"], "1.cbz"));
  await saveImportedFile(book("old-2"), new File(["two"], "2.cbz"));
  setNativeFiles(memoryFiles);
  failing = new Set(["old-2"]);
  assert.deepEqual(await migrateImportedFiles(), { moved: 1, failed: 1 });
  assert.deepEqual(await legacyFileIds(), ["old-2"]);
  assert.equal(await disk.get("old-1")?.text(), "one");
  assert.equal(await (await getImportedFile("old-2"))?.text(), "two");
  failing = new Set();
  assert.deepEqual(await migrateImportedFiles(), { moved: 1, failed: 0 });
  assert.deepEqual(await legacyFileIds(), []);
  assert.deepEqual((await loadStoredImports()).map((record) => record.id).sort(), ["old-1", "old-2"]);
  await deleteImportedFile("old-1");
  await deleteImportedFile("old-2");
});

test("restores write files first and roll back on failure", async () => {
  setNativeFiles(memoryFiles);
  await saveImportedFile(book("kept"), new File(["kept"], "kept.cbz"));
  const records = [{ id: "new", book: book("new"), file: new Blob(["new"]) }, { id: "broken", book: book("broken"), file: new Blob(["x"]) }];
  failing = new Set(["broken"]);
  await assert.rejects(replaceImportedFiles(records, () => assert.fail("metadata must not commit")));
  assert.deepEqual([...disk.keys()], ["kept"]);
  failing = new Set();
  await assert.rejects(replaceImportedFiles(records, () => { throw new Error("snapshot failed"); }));
  assert.deepEqual([...disk.keys()], ["kept"]);
  assert.deepEqual((await loadImportedBooks()).map((item) => item.id), ["kept"]);
  await replaceImportedFiles(records, () => undefined);
  assert.deepEqual([...disk.keys()].sort(), ["broken", "new"]);
  assert.deepEqual((await loadImportedBooks()).map((item) => item.id).sort(), ["broken", "new"]);
});
