"use client";

import { ScrollArea } from "@/shared/ui/scroll-area";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { Skeleton } from "@/shared/ui/skeleton";
import { useWorkspace } from "@/app-shell/workspace-store";
import { useActiveLibrary } from "@/features/library/model/use-active-library";
import { BookCover } from "./book-cover";
import type { SampleBook } from "../model/sample-books";
import { orderBooks, nextUnreadBook } from "@/features/library/model/book-order";
import { AddBookDialog } from "@/features/library/ui/add-book-dialog";
import { Progress } from "@/shared/ui/progress";
import { GroupedList } from "@/shared/ui/grouped-list";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/shared/ui/item";
import { formatDistanceToNowStrict } from "date-fns";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/shared/ui/empty";

export function LibraryOverview() {
  const { books, lists, noun, plural, label, kind, importsReady, reading } = useActiveLibrary();
  const { selectBook, openReader } = useWorkspace();
  const lastRead = (book: SampleBook) => book.lastReadAt ?? reading.positions[book.id]?.updatedAt;
  // Most recently read first; titles without a recorded time keep their library order.
  const started = books
    .filter((book) => book.progress > 0)
    .map((book, index) => ({ book, index, at: Date.parse(lastRead(book) ?? "") || 0 }))
    .toSorted((a, b) => b.at - a.at || a.index - b.index)
    .map(({ book }) => book);
  const recent = started.slice(0, 6);
  const pickUp = started.slice(6).filter((book) => book.progress < 100).slice(0, 8);
  const finished = started.filter((book) => book.progress >= 100);
  const wantToRead = lists.find((list) => list.id === "want-to-read")?.bookIds;
  const queued = nextUnreadBook(books, wantToRead);
  const added = orderBooks(books).filter((book) => book.progress === 0 && book.id !== queued?.id).slice(0, 4);
  const open = (book: SampleBook) => { selectBook(book.id); openReader(book.id); };
  const when = (book: SampleBook, fallback?: string) => {
    const at = lastRead(book);
    return at ? formatDistanceToNowStrict(new Date(at), { addSuffix: true }) : fallback;
  };

  if (!books.length && !importsReady) {
    // Placeholders in the shape of Recent reads, so the page does not jump when titles arrive.
    return (
      <ScrollArea viewportClassName="[&>div]:min-w-0!" className="h-(--content-height) min-w-0 flex-1"><main aria-label="Reading Now" aria-busy="true" className="@container px-6 py-8 lg:px-10">
        <p role="status" className="sr-only">Loading your library…</p>
        <Skeleton className="mb-5 h-7 w-40 motion-reduce:animate-none" />
        <div aria-hidden="true" className="grid max-w-4xl grid-cols-[repeat(2,minmax(0,192px))] gap-x-6 gap-y-8 @min-[560px]:grid-cols-[repeat(3,minmax(0,192px))] @min-[750px]:grid-cols-[repeat(4,minmax(0,192px))]">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="p-2">
              <Skeleton className="aspect-[2/3] w-full rounded-[var(--radius-cover)] motion-reduce:animate-none" />
              <Skeleton className="mt-3 h-4 w-3/4 rounded-md motion-reduce:animate-none" />
              <Skeleton className="mt-2 h-3 w-1/2 rounded-md motion-reduce:animate-none" />
            </div>
          ))}
        </div>
      </main></ScrollArea>
    );
  }

  if (!books.length) {
    return (
      <ScrollArea className="h-(--content-height)" viewportClassName="[&>div]:min-w-0! [&>div]:h-full"><main aria-label="Reading Now" className="grid min-h-full place-items-center px-6 py-12">
        <Empty className="min-h-80 max-w-lg">
          <EmptyHeader>
            <EmptyMedia variant="icon" className="mb-3 size-12 rounded-2xl text-muted-foreground"><BookOpen aria-hidden="true" className="size-6" /></EmptyMedia>
            <EmptyTitle role="heading" aria-level={1}>No {plural} yet</EmptyTitle>
            <EmptyDescription>
              Import {kind === "comics" ? "a CBZ comic" : "an EPUB book"} to get started. Your recent reads and reading progress will appear here.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent><AddBookDialog /></EmptyContent>
        </Empty>
      </main></ScrollArea>
    );
  }

  const thumb = (book: SampleBook) => (
    <ItemMedia className="w-10 [&_.book-cover]:rounded-[4px] [&_.book-cover]:shadow-none"><BookCover book={book} /></ItemMedia>
  );

  return (
    <ScrollArea viewportClassName="[&>div]:min-w-0!" className="h-(--content-height) min-w-0"><main aria-label="Reading Now" className="@container px-6 py-8 lg:px-10">
      <div className="mx-auto max-w-5xl space-y-10">
        <section aria-labelledby="recent-heading">
          <h1 id="recent-heading" className="mb-4 text-ui-title">Recent</h1>
          {recent.length ? (
            <div className="-mx-6 flex snap-x scroll-px-6 gap-4 overflow-x-auto px-6 pb-2 lg:-mx-10 lg:scroll-px-10 lg:px-10">
              {recent.map((book) => (
                <button
                  key={book.id}
                  onClick={() => open(book)}
                  aria-label={`${book.progress >= 100 ? "Read again" : "Continue reading"} ${book.title}, ${book.progress}% read`}
                  className="group relative w-40 shrink-0 snap-start overflow-hidden rounded-section text-left ring-1 ring-soft-border outline-none transition-transform focus-visible:ring-2 focus-visible:ring-ring motion-safe:hover:-translate-y-0.5 @min-[560px]:w-48"
                >
                  <span className="block [&_.book-cover]:rounded-none [&_.book-cover]:shadow-none"><BookCover book={book} /></span>
                  {/* A scrim keeps the title readable over any cover art. */}
                  <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 via-black/55 to-transparent px-3 pb-3 pt-14">
                    <span className="block truncate text-sm font-semibold text-white">{book.title}</span>
                    <span className="mt-2 block h-1 overflow-hidden rounded-full bg-white/25">
                      <span className="block h-full rounded-full bg-white" style={{ width: `${book.progress}%` }} />
                    </span>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Start a {noun} from your library to see it here.</p>
          )}
        </section>

        {queued && (
          <section aria-labelledby="next-heading">
            <h2 id="next-heading" className="mb-3 text-ui-section">Next Up</h2>
            <GroupedList className="max-w-xl">
              <Item render={<button onClick={() => open(queued)} />} size="sm">
                {thumb(queued)}
                <ItemContent className="min-w-0">
                  <ItemTitle className="w-full truncate">{queued.title}</ItemTitle>
                  <ItemDescription className="line-clamp-1">{queued.author}</ItemDescription>
                </ItemContent>
                <span className="text-ui-meta text-muted-foreground">{wantToRead?.includes(queued.id) ? "From Want to Read" : "Not started"}</span>
              </Item>
            </GroupedList>
          </section>
        )}

        {pickUp.length > 0 && (
          <section aria-labelledby="pickup-heading">
            <h2 id="pickup-heading" className="mb-3 text-ui-section">Pick Up Where You Left Off</h2>
            <GroupedList className="@min-[720px]:grid @min-[720px]:grid-cols-2 @min-[720px]:gap-x-6">
              {pickUp.map((book) => (
                <Item key={book.id} render={<button onClick={() => open(book)} />} size="sm">
                  {thumb(book)}
                  <ItemContent className="min-w-0">
                    <ItemTitle className="w-full truncate">{book.title}</ItemTitle>
                    <ItemDescription className="line-clamp-1">{when(book, "In progress")}</ItemDescription>
                  </ItemContent>
                  <span className="flex w-20 items-center gap-2">
                    <Progress value={book.progress} aria-label={`${book.title} reading progress`} className="flex-1 [&_[data-slot=progress-track]]:h-1" />
                    <span className="w-8 text-right text-ui-meta tabular-nums text-muted-foreground">{book.progress}%</span>
                  </span>
                </Item>
              ))}
            </GroupedList>
          </section>
        )}

        <section aria-labelledby="finished-heading">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id="finished-heading" className="text-ui-section">Finished</h2>
            {finished.length > 0 && (
              <Link href="/reading-lists?list=completed" className="rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                View all
              </Link>
            )}
          </div>
          {finished.length ? (
            <div className="grid gap-x-6 gap-y-1 @min-[560px]:grid-cols-2 @min-[860px]:grid-cols-3">
              {finished.slice(0, 6).map((book) => (
                <Item key={book.id} render={<button onClick={() => open(book)} />} size="sm" className="-mx-3 w-[calc(100%+1.5rem)] cursor-default rounded-selection text-left hover:bg-hover">
                  {thumb(book)}
                  <ItemContent className="min-w-0">
                    <ItemTitle className="w-full truncate">{book.title}</ItemTitle>
                    <ItemDescription className="line-clamp-1">{when(book, book.completedLabel ?? "Finished")}</ItemDescription>
                  </ItemContent>
                  <span className="text-ui-meta tabular-nums text-success">100%</span>
                </Item>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{label} you finish will appear here.</p>
          )}
        </section>

        {added.length > 0 && (
          <section aria-labelledby="added-heading">
            <h2 id="added-heading" className="mb-3 text-ui-section">Recently Added</h2>
            <GroupedList className="max-w-xl">
              {added.map((book) => (
                <Item key={book.id} render={<button onClick={() => open(book)} />} size="sm">
                  {thumb(book)}
                  <ItemContent className="min-w-0">
                    <ItemTitle className="w-full truncate">{book.title}</ItemTitle>
                    <ItemDescription className="line-clamp-1">{book.author}</ItemDescription>
                  </ItemContent>
                  <span className="text-ui-meta text-muted-foreground">{book.addedLabel ?? "New"}</span>
                </Item>
              ))}
            </GroupedList>
          </section>
        )}
      </div>
    </main></ScrollArea>
  );
}
