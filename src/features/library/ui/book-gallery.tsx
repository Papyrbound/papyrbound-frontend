"use client";

import {
  BookOpen,
  BookHeart,
  BookCheck,
  BookDashed,
  BookMinus,
  LayersPlus,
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
import { Fragment, memo, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/shared/ui/table";
import { Card, CardContent } from "@/shared/ui/card";
import { useWindowedItems } from "@/shared/hooks/use-windowed-items";
import { Checkbox } from "@/shared/ui/checkbox";
import { BulkSelectionToolbar } from "./bulk-selection-toolbar";
import { readingStatus } from "../model/reading-status";

import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
} from "@/shared/ui/context-menu";
import { DropdownSeparator } from "@/shared/ui/dropdown";
import { MenuItem } from "@/shared/ui/menu-item";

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

  if (view === "list")
    return (
      <>{selectionBar}<BookTable books={books} listId={listId} noun={noun} selectionMode={selectionMode} selectedIds={selectedIds} activeId={activeId} compact={compact} /></>
    );

  return (
    <>{selectionBar}<div
      ref={galleryRef}
      // Columns follow the cover size slider; phones always fit two.
      style={{ ...style, "--cover-size": `${coverSize}px` } as CSSProperties}
      className="grid grid-cols-[repeat(auto-fill,minmax(min(var(--cover-size),calc(50%-12px)),1fr))] items-start justify-items-center gap-x-6 gap-y-8"
    >
      {books.slice(start, end).map((book) => (
        <BookTile
          key={book.id}
          book={book}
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
const BookTile = memo(function BookTile({ book, selectionMode, checked, active, compact, listId, noun }: {
  book: SampleBook;
  selectionMode: boolean;
  checked: boolean;
  active: boolean;
  compact: boolean;
  listId?: string;
  noun: string;
}) {
  const { selectBook, toggleSelection, openReader } = useWorkspace.getState();
  return (
    <ContextMenu
      onOpenChange={(open) => {
        if (open) useWorkspace.setState({ selectedId: book.id, ...(compact ? { panelOpen: false } : {}) });
      }}
    >
      <ContextMenuTrigger
        render={<article data-window-item="" />}
        className={`group relative min-w-0 rounded-selection ${(selectionMode ? checked : active) ? "bg-selected shadow-selection" : "hover:bg-hover"} w-full max-w-[calc(var(--cover-size)+24px)] px-3 pt-3 pb-2.5`}
      >
        {selectionMode && <Checkbox className="absolute left-4 top-4 z-10 border border-foreground/20 bg-card shadow-sm" aria-label={`Select ${book.title}`} checked={checked} onCheckedChange={() => toggleSelection(book.id)} />}
        <button
          className="block w-full min-w-0 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
          <span className="block w-full shrink-0">
            <BookCover book={book} />
          </span>
          <span className="mt-3 block">
            <span className="block h-6 truncate text-sm font-semibold leading-6">
              {book.title}
            </span>
            <span className="mt-1 block h-[18px] truncate text-xs leading-[18px] text-muted-foreground">
              {book.author}
            </span>
          </span>
        </button>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56 max-w-[calc(100vw-1rem)]">
        <BookMenuItems book={book} listId={listId} noun={noun} />
      </ContextMenuContent>
    </ContextMenu>
  );
});

/** The book's actions, shared by the cover tiles' and the table rows' context menus. */
function BookMenuItems({ book, listId, noun }: { book: SampleBook; listId?: string; noun: string }) {
  const { selectBook, setDialog, openReader } = useWorkspace.getState();
  const { toggleBook, markAsRead, markAsUnread, lists } = useReadingLists.getState();
  const favourite = lists.find((list) => list.id === "favourites")?.bookIds?.includes(book.id);
  const items = [
    { label: book.progress ? "Continue reading" : "Start reading", icon: BookOpen, onSelect: () => { selectBook(book.id); openReader(book.id); } },
    { label: favourite ? "Remove from favourites" : "Add to favourites", icon: BookHeart, onSelect: () => toggleBook("favourites", book.id) },
    { label: "Add to collection", icon: LayersPlus, onSelect: () => { selectBook(book.id); setDialog("collections"); } },
    { label: book.progress >= 100 ? "Mark as unread" : "Mark as finished", icon: book.progress >= 100 ? BookDashed : BookCheck, onSelect: () => (book.progress >= 100 ? markAsUnread(book.id) : markAsRead(book.id)) },
    { label: `Edit ${noun} details`, icon: Pencil, onSelect: () => { selectBook(book.id); setDialog("edit"); } },
    ...(listId && listId !== "completed" ? [{ label: "Remove from shelf", icon: BookMinus, onSelect: () => toggleBook(listId, book.id) }] : []),
    { label: `Delete ${noun}`, icon: Trash2, destructive: true, onSelect: () => { selectBook(book.id); setDialog("delete"); } },
  ];
  // Fluid menus number their items in order for keyboard navigation.
  return items.map((item, index) => (
    <Fragment key={item.label}>
      {index === items.length - 1 && <DropdownSeparator />}
      <MenuItem index={index} label={item.label} icon={item.icon} destructive={"destructive" in item} onSelect={item.onSelect} />
    </Fragment>
  ));
}

/**
 * The list view as Fluid's table, as in the Penpot library table: one
 * highlight glides between rows, the open or checked titles share a merged
 * selection fill, and right-clicking a row opens that title's menu.
 */
function BookTable({ books, listId, noun, selectionMode, selectedIds, activeId, compact }: {
  books: SampleBook[];
  listId?: string;
  noun: string;
  selectionMode: boolean;
  selectedIds: string[];
  activeId?: string;
  compact: boolean;
}) {
  const { selectBook, toggleSelection, openReader } = useWorkspace.getState();
  const rowCoverSize = useWorkspace((state) => state.rowCoverSize);
  const { ref, start, end, style } = useWindowedItems<HTMLTableSectionElement>(books.length);
  const [menuBook, setMenuBook] = useState<SampleBook>();
  const selected = books.flatMap((book, index) => (selectionMode ? selectedIds.includes(book.id) : book.id === activeId) ? [index] : []);
  const columns = selectionMode ? 5 : 4;
  return (
    <ContextMenu
      onOpenChange={(open) => {
        if (open && menuBook) useWorkspace.setState({ selectedId: menuBook.id, ...(compact ? { panelOpen: false } : {}) });
      }}
    >
      <Table selectedIndices={selected} className="w-full table-fixed text-[13px]" style={{ "--row-cover": `${rowCoverSize}px` } as CSSProperties}>
        {/* The column names are for screen readers only; the colgroup sizes
            the columns now the header row no longer shows. */}
        <colgroup>
          {selectionMode && <col className="w-10" />}
          <col />
          <col className="hidden w-20 @min-[640px]:table-column" />
          <col className="w-24" />
          <col className="hidden w-36 @min-[460px]:table-column" />
        </colgroup>
        <TableHeader className="sr-only">
          <TableRow>
            {selectionMode && <TableHead><span className="sr-only">Selected</span></TableHead>}
            <TableHead>Title</TableHead>
            <TableHead className="hidden @min-[640px]:table-cell">Format</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden @min-[460px]:table-cell">Progress</TableHead>
          </TableRow>
        </TableHeader>
        <ContextMenuTrigger
          render={<TableBody ref={ref} />}
          onContextMenuCapture={(event) => {
            const id = (event.target as Element).closest<HTMLElement>("[data-book-id]")?.dataset.bookId;
            setMenuBook(books.find((book) => book.id === id));
          }}
          filter={(target) => !!target.closest("[data-book-id]")}
        >
          {!!style?.paddingTop && <tr aria-hidden style={{ height: style.paddingTop }}><td colSpan={columns} /></tr>}
          {books.slice(start, end).map((book, offset) => {
            const index = start + offset;
            const checked = selectedIds.includes(book.id);
            return (
              <TableRow
                key={book.id}
                index={index}
                data-window-item=""
                data-book-id={book.id}
                tabIndex={0}
                aria-selected={selectionMode ? checked : book.id === activeId}
                className="cursor-pointer outline-none focus-visible:[&>td:first-child]:shadow-[inset_2px_0_0_var(--ring)]"
                onClick={(event) => {
                  if (selectionMode || event.ctrlKey || event.metaKey) { toggleSelection(book.id); return; }
                  selectBook(book.id);
                }}
                onDoubleClick={() => { if (!selectionMode) { selectBook(book.id); openReader(book.id); } }}
                onKeyDown={(event) => {
                  if (event.target !== event.currentTarget) return;
                  if (event.key === " ") { event.preventDefault(); if (selectionMode) toggleSelection(book.id); else selectBook(book.id); }
                  if (event.key === "Enter") { event.preventDefault(); if (selectionMode) toggleSelection(book.id); else { selectBook(book.id); openReader(book.id); } }
                }}
              >
                {selectionMode && (
                  <TableCell onClick={(event) => event.stopPropagation()}>
                    <Checkbox aria-label={`Select ${book.title}`} checked={checked} onCheckedChange={() => toggleSelection(book.id)} />
                  </TableCell>
                )}
                <TableCell>
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="w-(--row-cover) shrink-0 [&_.cover-type]:hidden [&_.cover-credit]:hidden"><BookCover book={book} /></span>
                    <span className="truncate text-foreground">{book.title}</span>
                  </span>
                </TableCell>
                <TableCell className="hidden @min-[640px]:table-cell">{book.format ?? "EPUB"}</TableCell>
                <TableCell className="truncate tabular-nums">{readingStatus(book.progress)}</TableCell>
                <TableCell className="hidden @min-[460px]:table-cell">
                  <span className="flex items-center gap-2">
                    <span role="progressbar" aria-label={`${book.title} progress`} aria-valuenow={book.progress} aria-valuemin={0} aria-valuemax={100} className="h-1 flex-1 overflow-hidden rounded-full bg-accent">
                      <span className="block h-full rounded-full bg-foreground/70" style={{ width: `${Math.min(100, book.progress)}%` }} />
                    </span>
                    <span className="w-8 text-right text-xs tabular-nums">{book.progress}%</span>
                  </span>
                </TableCell>
              </TableRow>
            );
          })}
          {!!style?.paddingBottom && <tr aria-hidden style={{ height: style.paddingBottom }}><td colSpan={columns} /></tr>}
        </ContextMenuTrigger>
      </Table>
      <ContextMenuContent className="w-56 max-w-[calc(100vw-1rem)]">
        {menuBook && <BookMenuItems book={menuBook} listId={listId} noun={noun} />}
      </ContextMenuContent>
    </ContextMenu>
  );
}
