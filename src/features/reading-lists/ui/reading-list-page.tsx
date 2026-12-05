"use client";

import { ScrollArea } from "@/shared/ui/scroll-area";
import { useSearchParams } from "next/navigation";

import Link from "next/link";

import { useActiveLibrary } from "@/features/library/model/use-active-library";
import { BookDetailsPanel } from "@/features/library/ui/book-details-panel";
import { BookGallery } from "@/features/library/ui/book-gallery";
import { ShelfStatusBar } from "@/features/library/ui/shelf-status-bar";
import { useWorkspace } from "@/app-shell/workspace-store";
import { orderBooks } from "@/features/library/model/book-order";
import { Button } from "@/shared/ui/button";

export function ReadingListsPage() {
  const { books, lists, plural, noun, label } = useActiveLibrary();
  const { filter, sort, setFilter } = useWorkspace();
  const searchParams = useSearchParams();
  const selectedListId = searchParams.get("list");
  const selectedList = lists.find((list) => list.id === selectedListId);
  const total = books.filter((book) => selectedList?.bookIds?.includes(book.id)).length;
  const listBooks = orderBooks(books
    .filter((book) => selectedList?.bookIds?.includes(book.id))
    .filter((book) =>
      filter === "reading"
        ? book.progress > 0 && book.progress < 100
        : filter === "new"
          ? book.progress === 0
          : filter === "finished"
            ? book.progress >= 100
            : true,
    ), sort);

  return (
    <div className="flex h-(--content-height) min-h-0 overflow-hidden">
      <section
        className="flex min-w-0 flex-1 flex-col"
        aria-label={selectedList?.name ?? "Reading lists"}
      >
        <ScrollArea className="@container min-h-0 flex-1" viewportClassName="[&>div]:min-w-0! px-5 pt-[34px] pb-8 md:pl-9 md:pr-7">
          {selectedList ? (
            <BookGallery
              books={listBooks}
              emptyMessage={
                total > 0 ? "Try another filter to see the rest of this shelf." : selectedList.id === "completed"
                  ? `${label} you mark as read will appear here.`
                  : `Add ${plural} to this list from the ${noun} menus in your library.`
              }
              emptyTitle={total > 0 ? `No matching ${plural}` : undefined}
              emptyAction={total > 0 ? <Button variant="secondary" onClick={() => setFilter("all")}>Clear filters</Button> : undefined}
              listId={selectedList.id}
            />
          ) : (
            <div className="reading-list-directory">
              {lists.map((list) => (
                <Link
                  key={list.id}
                  href={list.url}
                  className="reading-list-directory-item"
                >
                  <span
                    className="size-6 rounded-lg"
                    style={{ background: list.color ?? "var(--muted)" }}
                    aria-hidden="true"
                  />
                  <span>{list.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {list.bookIds?.length ?? 0}{" "}
                    {list.bookIds?.length === 1 ? noun : plural}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </ScrollArea>
        <ShelfStatusBar
          label={selectedList ? `Reading lists / ${selectedList.name}` : "Reading lists / All shelves"}
          count={selectedList ? listBooks.length : lists.length}
          unit={selectedList ? noun : "shelf"}
          total={selectedList ? total : undefined}
          coverSize={!!selectedList}
        />
      </section>
      <BookDetailsPanel scope={selectedList ? listBooks : []} />
    </div>
  );
}
