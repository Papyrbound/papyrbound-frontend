"use client";

import {
  BookOpen,
  Heart,
  Check,
  FolderPlus,
  Pencil,
  Trash2,
  Plus,
} from "lucide-react";

import { useWorkspace } from "@/app-shell/workspace-store";

import { useActiveLibrary } from "@/features/library/model/use-active-library";
import { useReadingLists } from "@/features/reading-lists/stores/reading-lists-store";

import { BookCover } from "@/features/home/ui/book-cover";

import type { SampleBook } from "@/features/home/model/sample-books";

import { Button } from "@/shared/ui/button";
import { useIsCompactWindow } from "@/shared/hooks/use-mobile";
import { memo, useEffect, type CSSProperties, type ReactNode } from "react";
import { Card, CardContent } from "@/shared/ui/card";
import { useWindowedItems } from "@/shared/hooks/use-windowed-items";
import { Checkbox } from "@/shared/ui/checkbox";
import { BulkSelectionToolbar } from "./bulk-selection-toolbar";
import { readingStatus } from "../model/reading-status";

import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
} from "@/shared/ui/context-menu";

export function BookGallery({
  books,
  onAddBooks,
  emptyMessage,
  listId,
  emptyTitle,
  emptyAction,
}: {
  books: SampleBook[];
  onAddBooks?: () => void;
  emptyMessage?: string;
  listId?: string;
  emptyTitle?: string;
  emptyAction?: ReactNode;
}) {
  const { view, selectedId, coverSize, selectionMode, selectedIds } = useWorkspace();
  const { noun, plural } = useActiveLibrary();
  const compact = useIsCompactWindow();
  // Long libraries render only the rows near the viewport.
  const { ref: galleryRef, start, end, style } = useWindowedItems<HTMLDivElement>(books.length);
  const activeId = books.find((book) => book.id === selectedId)?.id ?? books[0]?.id;
  useEffect(() => {
    const visible = new Set(books.map((book) => book.id));
    if (selectedIds.some((id) => !visible.has(id))) useWorkspace.setState({ selectedIds: selectedIds.filter((id) => visible.has(id)) });
  }, [books, selectedIds]);
  const selectionBar = selectionMode && <BulkSelectionToolbar books={books} />;

  if (!books.length)
    return (
      <>{selectionBar}<Card className="mx-auto my-8 max-w-md border border-dashed border-border bg-transparent shadow-none ring-0">
      <CardContent className="py-7 text-center">
        <BookOpen className="mx-auto mb-4 size-7 text-muted-foreground" />
        <h2 className="text-base font-medium">{emptyTitle ?? `No ${plural} here yet`}</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{emptyMessage ?? `Build a place for your next read.`}</p>
        {emptyAction && <div className="mt-5 flex justify-center">{emptyAction}</div>}
        {onAddBooks && (
          <Button className="mt-5" onClick={onAddBooks}>
            <Plus />
            Add {plural}
          </Button>
        )}
      </CardContent>
      </Card></>
    );

  return (
    <>{selectionBar}<div
      ref={galleryRef}
      // Columns follow the cover size slider; phones always fit two.
      style={{ ...style, "--cover-size": `${coverSize}px` } as CSSProperties}
      className={
        view === "grid"
          ? "grid grid-cols-[repeat(auto-fill,minmax(min(var(--cover-size),calc(50%-12px)),1fr))] items-start justify-items-center gap-x-6 gap-y-8"
          : "space-y-1"
      }
    >
      {books.slice(start, end).map((book) => (
        <BookTile
          key={book.id}
          book={book}
          view={view}
          selectionMode={selectionMode}
          checked={selectedIds.includes(book.id)}
          active={activeId === book.id}
          compact={compact}
          listId={listId}
          noun={noun}
        />
      ))}
    </div></>
  );
}

// Memoized so selecting one title re-renders only the tiles whose state changed.
const BookTile = memo(function BookTile({ book, view, selectionMode, checked, active, compact, listId, noun }: {
  book: SampleBook;
  view: "grid" | "list";
  selectionMode: boolean;
  checked: boolean;
  active: boolean;
  compact: boolean;
  listId?: string;
  noun: string;
}) {
  const { selectBook, setDialog, toggleSelection, openReader } = useWorkspace.getState();
  const { toggleBook, markAsRead, markAsUnread } = useReadingLists.getState();
  return (
    <ContextMenu
      onOpenChange={(open) => {
        if (open) useWorkspace.setState({ selectedId: book.id, ...(compact ? { panelOpen: false } : {}) });
      }}
    >
      <ContextMenuTrigger
        render={<article data-window-item="" />}
        className={`group relative min-w-0 rounded-selection ${(selectionMode ? checked : active) ? "bg-selected shadow-selection" : "hover:bg-hover"} ${view === "list" ? "flex items-center pr-3" : "w-full max-w-[calc(var(--cover-size)+24px)] px-3 pt-3 pb-2.5"}`}
      >
        {selectionMode && <Checkbox className={view === "list" ? "ml-3" : "absolute left-4 top-4 z-10 border border-foreground/20 bg-card shadow-sm"} aria-label={`Select ${book.title}`} checked={checked} onCheckedChange={() => toggleSelection(book.id)} />}
        <button
          className={`min-w-0 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring ${view === "list" ? "flex flex-1 items-center gap-4 rounded-xl px-3 py-2" : "block w-full"}`}
          onClick={(event) => {
            if (selectionMode || event.ctrlKey || event.metaKey) { toggleSelection(book.id); return; }
            selectBook(book.id);
          }}
          onDoubleClick={() => {
            if (selectionMode) return;
            selectBook(book.id);
            openReader(book.id);
          }}
          aria-label={`${selectionMode ? "Select" : "View"} ${book.title}`}
          aria-pressed={selectionMode ? checked : active}
        >
          <span
            className={`block shrink-0 ${view === "list" ? "w-8 [&_.cover-type]:hidden [&_.cover-credit]:hidden" : "w-full"}`}
          >
            <BookCover book={book} />
          </span>
          <span
            className={view === "list" ? "min-w-0 flex-1" : "mt-3 block"}
          >
            <span className="block h-6 truncate text-sm font-semibold leading-6">
              {book.title}
            </span>
            <span className="mt-1 block h-[18px] truncate text-xs leading-[18px] text-muted-foreground">
              {book.author}
            </span>
          </span>
          {view === "list" && (
            <span className="hidden shrink-0 gap-4 text-xs tabular-nums text-muted-foreground sm:flex">
              <span>{book.format ?? "EPUB"}</span>
              {/* A fixed column keeps the format aligned whatever the status says. */}
              <span className="w-16 text-right">{readingStatus(book.progress)}</span>
            </span>
          )}
        </button>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56 max-w-[calc(100vw-1rem)]">
        <ContextMenuItem
          onClick={() => {
            selectBook(book.id);
            openReader(book.id);
          }}
        >
          <BookOpen />
          {book.progress ? "Continue reading" : "Start reading"}
        </ContextMenuItem>
        <ContextMenuItem onClick={() => toggleBook("favourites", book.id)}>
          <Heart />
          Toggle favourite
        </ContextMenuItem>
        <ContextMenuItem
          onClick={() => {
            selectBook(book.id);
            setDialog("collections");
          }}
        >
          <FolderPlus />
          Add to collection
        </ContextMenuItem>
        <ContextMenuItem
          onClick={() =>
            book.progress >= 100
              ? markAsUnread(book.id)
              : markAsRead(book.id)
          }
        >
          <Check />
          {book.progress >= 100 ? "Mark as unread" : "Mark as finished"}
        </ContextMenuItem>
        <ContextMenuItem
          onClick={() => {
            selectBook(book.id);
            setDialog("edit");
          }}
        >
          <Pencil />
          Edit {noun} details
        </ContextMenuItem>
        {listId && listId !== "completed" && (
          <ContextMenuItem onClick={() => toggleBook(listId, book.id)}>
            Remove from shelf
          </ContextMenuItem>
        )}
        <ContextMenuSeparator />
        <ContextMenuItem
          variant="destructive"
          onClick={() => {
            selectBook(book.id);
            setDialog("delete");
          }}
        >
          <Trash2 />
          Delete {noun}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
});
