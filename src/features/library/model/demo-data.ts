import { sampleBooks, type SampleBook } from "@/features/home/model/sample-books";
const demoIds = new Set(sampleBooks.map((book) => book.id));
const demoCollections = new Set(["quiet-afternoons", "far-from-home", "after-hours", "weekend-shelf"]);
export const isDemoBook = (book: Pick<SampleBook, "id" | "sourceId">) => !book.sourceId && demoIds.has(book.id);
export const isDemoCollection = (collection: { id: string; bookIds?: string[] }) => demoCollections.has(collection.id) && !collection.bookIds?.some((id) => !demoIds.has(id));
export const visibleLibraryBooks = (books: SampleBook[], showDemo: boolean) => books.filter((book) => showDemo || !isDemoBook(book));

/** Original demo reading files in public/demo, made by scripts/create-demo-files.ts. */
const demoFiles: Record<string, string> = {
  night: "/demo/light-door.epub",
  quiet: "/demo/crimson-vow.epub",
  rain: "/demo/field-notes-on-rain.epub",
  "paper-kites": "/demo/paper-kites.cbz",
};
/** The demo title's bundled reading file, if it has one. */
export const demoFile = (book: Pick<SampleBook, "id" | "sourceId">) => (isDemoBook(book) ? demoFiles[book.id] : undefined);
