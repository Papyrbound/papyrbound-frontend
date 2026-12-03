import type { Collection } from "../stores/collections-store";
import { defaultReadingLists, type ReadingList } from "@/features/reading-lists/model/reading-list";

const defaultColor = "#d9cae9";
const shelfIds = new Set(defaultReadingLists.map((list) => list.id));

export const isCustomReadingList = (list: ReadingList) => !shelfIds.has(list.id);

/**
 * Custom reading lists made before Collections owned custom grouping become collections.
 * A list already converted on an earlier launch is not added twice.
 */
export function convertCustomReadingLists(lists: ReadingList[], collections: Collection[], at: string) {
  const custom = lists.filter(isCustomReadingList);
  const taken = new Set(collections.map((collection) => collection.id));
  const added: Collection[] = [];
  for (const list of custom) {
    const id = `reading-list-${list.id}`;
    if (taken.has(id)) continue;
    taken.add(id);
    const bookIds = [...new Set(list.bookIds ?? [])];
    added.push({
      id, kind: list.kind ?? "books", name: list.name.trim() || "Untitled collection", color: list.color ?? defaultColor,
      bookIds, pinned: list.isPinned ?? false, createdAt: at, ...(bookIds.length ? { lastBookAddedAt: at } : {}),
    });
  }
  return [...collections, ...added];
}

/** Collection IDs actually saved on this device, so lists are dropped only once their collection is safe. */
export function savedCollectionIds(storage: Pick<Storage, "getItem"> = window.localStorage) {
  try {
    const saved: unknown = JSON.parse(storage.getItem("papyrbound-collections-v1") ?? "null");
    const data = (saved as { data?: unknown } | null)?.data;
    return new Set(Array.isArray(data) ? data.flatMap((item) => typeof item?.id === "string" ? [item.id as string] : []) : []);
  } catch {
    return new Set<string>();
  }
}
