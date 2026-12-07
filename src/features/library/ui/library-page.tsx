"use client";
import { ScrollArea } from "@/shared/ui/scroll-area";
import { useWorkspace } from "@/app-shell/workspace-store";
import { ViewControls } from "@/app-shell/view-controls";
import { useActiveLibrary } from "@/features/library/model/use-active-library";
import { BookGallery } from "./book-gallery";
import { BookDetailsPanel } from "./book-details-panel";
import { ShelfStatusBar } from "./shelf-status-bar";
import { orderBooks } from "../model/book-order";
import { AddBookDialog } from "./add-book-dialog";
import { Button } from "@/shared/ui/button";
import { LibraryFilter, filterLabel } from "./library-filter";
export function LibraryPage() {
  const { books, plural, noun } = useActiveLibrary();
  const { filter, sort, setFilter } = useWorkspace();
  const visible = orderBooks(books
    .filter((b) =>
      filter === "reading"
        ? b.progress > 0 && b.progress < 100
        : filter === "new"
          ? b.progress === 0
          : filter === "finished"
            ? b.progress >= 100
            : true,
    ), sort);
  return (
    <div className="flex h-(--content-height) min-h-0 overflow-hidden">
      <main className="flex min-w-0 flex-1 flex-col" aria-label="Library">
        <ScrollArea className="@container min-h-0 flex-1" viewportClassName="[&>div]:min-w-0! px-5 pt-3 pb-8 md:pl-9 md:pr-7">
          <div className="mb-4 flex items-center justify-between gap-3"><LibraryFilter count={visible.length} /><ViewControls /></div>
          <BookGallery
            books={visible}
            emptyMessage={books.length ? `Try another filter to find your ${plural}.` : `Import your first ${noun} to keep your reading in one place.`}
            emptyTitle={books.length ? `No matching ${plural}` : `Your ${noun} library starts here`}
            emptyAction={books.length && filter !== "all" ? <Button variant="secondary" onClick={() => setFilter("all")}>Clear filters</Button> : <AddBookDialog />}
          />
        </ScrollArea>
        <ShelfStatusBar label={`Library / ${filterLabel(filter, plural)}`} count={visible.length} total={books.length} unit={noun} coverSize />
      </main>
      <BookDetailsPanel scope={visible} />
    </div>
  );
}
