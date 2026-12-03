export type ReadingListIcon = "heart" | "book-open" | "completed" | "tag"

export type ReadingList = {
  kind?: "books" | "comics"
  id: string
  name: string
  url: string
  icon: ReadingListIcon
  isDefault?: boolean
  isPinned?: boolean
  sortOrder: number
  color?: string
  bookIds?: string[]
}

export function getReadingListUrl(id: string) {
  return `/reading-lists?list=${encodeURIComponent(id)}`
}

export const defaultReadingLists: ReadingList[] = [
  {
    id: "favourites",
    name: "Favourites",
    url: getReadingListUrl("favourites"),
    icon: "heart",
    isDefault: true,
    isPinned: true,
    sortOrder: 0,
  },
  {
    id: "want-to-read",
    name: "Want to Read",
    url: getReadingListUrl("want-to-read"),
    icon: "book-open",
    isDefault: true,
    isPinned: true,
    sortOrder: 1,
  },
  {
    id: "completed",
    name: "Finished",
    url: getReadingListUrl("completed"),
    icon: "completed",
    isDefault: true,
    isPinned: true,
    sortOrder: 2,
  },
]
