import assert from "node:assert/strict";
import { test } from "node:test";
import { defaultReadingLists, type ReadingList } from "@/features/reading-lists/model/reading-list";
import { convertCustomReadingLists, savedCollectionIds } from "./convert-reading-lists";

const list = (details: Partial<ReadingList> & { id: string }): ReadingList => ({ name: details.id, url: "", icon: "tag", sortOrder: 9, ...details });

test("custom reading lists become collections once, keeping their titles, colour and pin", () => {
  const lists = [...defaultReadingLists, list({ id: "summer", name: " Summer ", kind: "comics", color: "#efd0df", isPinned: true, bookIds: ["a", "b", "a"] }), list({ id: "empty", name: "" })];
  const existing = [{ id: "mine", name: "Mine", color: "#fff", bookIds: [], pinned: false }];
  const converted = convertCustomReadingLists(lists, existing, "2026-12-02T00:00:00.000Z");
  assert.deepEqual(converted.slice(1), [
    { id: "reading-list-summer", kind: "comics", name: "Summer", color: "#efd0df", bookIds: ["a", "b"], pinned: true, createdAt: "2026-12-02T00:00:00.000Z", lastBookAddedAt: "2026-12-02T00:00:00.000Z" },
    { id: "reading-list-empty", kind: "books", name: "Untitled collection", color: "#d9cae9", bookIds: [], pinned: false, createdAt: "2026-12-02T00:00:00.000Z" },
  ]);
  assert.equal(converted[0], existing[0]);
  assert.equal(convertCustomReadingLists(lists, converted, "later").length, converted.length);
});

test("only collections actually saved on the device count as converted", () => {
  const storage = (value: string | null) => ({ getItem: () => value });
  assert.deepEqual([...savedCollectionIds(storage(JSON.stringify({ version: 1, data: [{ id: "reading-list-summer" }, { name: "no id" }] })))], ["reading-list-summer"]);
  assert.equal(savedCollectionIds(storage(null)).size, 0);
  assert.equal(savedCollectionIds(storage("{broken")).size, 0);
});
