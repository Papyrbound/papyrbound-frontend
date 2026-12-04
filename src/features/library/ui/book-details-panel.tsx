"use client";

import type { ReactNode } from "react";
import { fileLocation } from "../model/file-location";
import Link from "next/link";

import {
  BookOpen,
  Heart,
  FolderPlus,
  Library,
  Pencil,
  Trash2,
  List,
  Bookmark,
  Highlighter,
  Check,
  ChevronRight,
} from "lucide-react";

import { useWorkspace } from "@/app-shell/workspace-store";

import { useActiveLibrary } from "@/features/library/model/use-active-library";

import { useVisibleCollections as useCollections } from "@/features/collections/stores/use-visible-collections";

import { removeBooks } from "../model/undo-actions";
import { offerUndo, reportActionError } from "@/shared/lib/undo-toast";
import { useLocalUIState } from "@/shared/hooks/use-local-ui-state";

import { BookCover } from "@/features/home/ui/book-cover";
import { ReadingStatusBadge } from "./reading-status-badge";

import { Button } from "@/shared/ui/button";
import { detailPanelActionClassName, detailPanelActionsClassName, detailPanelHeadingClassName, detailPanelListClassName, detailPanelRowClassName } from "@/shared/ui/detail-panel-styles";
import { TooltipHint } from "@/shared/ui/tooltip";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/shared/ui/dialog";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/shared/ui/alert-dialog";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/shared/ui/dropdown-menu";

import { Input } from "@/shared/ui/input";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/shared/ui/sheet";

import { useIsCompactWindow } from "@/shared/hooks/use-mobile";

import type { SampleBook } from "@/features/home/model/sample-books";

export function BookDetailsPanel({
  reading = false,
  fallback,
  scope,
}: {
  reading?: boolean;
  fallback?: SampleBook;
  scope?: SampleBook[];
}) {
  const {
    books,
    lists,
    toggleBook,
    markAsRead,
    markAsUnread,
    updateBook,
    noun, kind,
    reading: readingData,
  } = useActiveLibrary();

  const { collections, setCollections } = useCollections();
  const [deleting, setDeleting] = useLocalUIState(false);

  const { selectedId, panelOpen, setPanelOpen, dialog, setDialog, openReader } =
    useWorkspace();

  const mobile = useIsCompactWindow();
  const candidates = scope ?? books;
  const book = candidates.find((b) => b.id === selectedId) ??
    (fallback && candidates.some((item) => item.id === fallback.id) ? fallback : undefined) ?? candidates[0];
  const itemLabel = kind === "comics" ? "Comic" : "Book";
  const activeCollections = collections.filter((collection) => (collection.kind ?? "books") === kind);

  if (!book) return null;

  const favourite = lists
    .find((l) => l.id === "favourites")
    ?.bookIds?.includes(book.id);

  const menuActionClass = detailPanelActionClassName;

  const position = book ? readingData.positions[book.id] : undefined;
  const lastRead = book?.lastReadAt ?? position?.updatedAt;
  const lastReadLabel = lastRead ? new Date(lastRead).toLocaleDateString() : book && book.progress > 0 ? "Not recorded" : "Not opened";
  const hasFile = !!(book?.sourcePath || book?.sourceName);

  const body = (
    <>
      <div className="mx-auto w-32 shrink-0">
        <BookCover book={book} />
      </div>
      <div className="mt-6">
        <p className="h-5 text-xs leading-5 text-muted-foreground">
          {reading ? (book.progress >= 100 ? "Finished reading" : "Currently reading") : itemLabel}
        </p>
        <h2
          className="mt-2 break-words text-xl font-semibold leading-7"
        >
          {book.title}
        </h2>
        <p className="mt-1.5 text-sm leading-5 text-muted-foreground">
          {book.author}
        </p>
      </div>

      <h3 className={detailPanelHeadingClassName}>
        {reading ? "Your progress" : "Information"}
      </h3>
      <dl className={detailPanelListClassName}>
        {((reading
          ? [
              [
                kind === "comics" ? "Current page" : "Current chapter",
                position ? `${position.index + 1} of ${position.total}` : "Not recorded",
              ],
              [
                "Pages read",
                book.pages > 0 ? `${Math.round((book.pages * book.progress) / 100)} of ${book.pages}` : "Not available",
              ],
              ["Last read", lastReadLabel],
            ]
          : [
              ["File format", book.format ?? "EPUB"],
              ["Length", book.pages ? `${book.pages} pages` : "Not available"],
              ["Progress", <ReadingStatusBadge key="progress" progress={book.progress} />],
              ["Last opened", lastReadLabel],
            ]) as [string, ReactNode][]
        ).map(([k, v]) => (
          <div key={k} className={detailPanelRowClassName}>
            <dt className="shrink-0 text-muted-foreground">{k}</dt>
            <dd className="min-w-0 break-all text-right">{v}</dd>
          </div>
        ))}
      </dl>
      {!reading && (
        <dl className={`mt-3 ${detailPanelListClassName}`}>
          <div className="space-y-1 py-2.5">
          <dt className="text-muted-foreground">File location</dt>
          <dd className="min-w-0">
            {!hasFile ? <span className="text-muted-foreground">{book.sourceId ? "Not available" : "Demo title, no file"}</span> : <TooltipHint content={fileLocation(book)}>
              <span tabIndex={0} className="block rounded-sm font-mono text-xs leading-5 [overflow-wrap:anywhere] outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {fileLocation(book)}
              </span>
            </TooltipHint>}
          </dd>
          </div>
        </dl>
      )}
      {reading && (
        <div className="mt-[13px]">
          <div className="h-1 overflow-hidden rounded-full bg-border">
            <div
              className="h-full bg-muted-foreground"
              style={{ width: `${book.progress}%` }}
            />
          </div>
          <p className="mt-3 text-xs leading-[18px] text-muted-foreground">
            {book.progress}% complete
          </p>
        </div>
      )}

      <h3 className={detailPanelHeadingClassName}>
        {reading ? "Reading actions" : "Actions"}
      </h3>
      <div className={`${detailPanelActionsClassName} text-foreground`}>
        <Button
          variant="ghost"
          className={menuActionClass}
          onClick={() => openReader(book.id)}
        >
          <BookOpen />
          {book.progress ? "Continue reading" : "Start reading"}
        </Button>
        {reading ? (
          <>
            <Button
              variant="ghost"
              className={menuActionClass}
              onClick={() => openReader(book.id)}
            >
              <List />
              {kind === "comics" ? "View pages" : "View chapters"}
            </Button>
            <Button
              variant="ghost"
              className={menuActionClass}
              onClick={() => openReader(book.id)}
            >
              <Bookmark />
              Bookmarks
            </Button>
            <Button
              variant="ghost"
              className={menuActionClass}
              nativeButton={false}
              render={<Link href="/annotations" onClick={() => setDialog(null)} />}
            >
              <Highlighter />
              Annotations
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="ghost"
              className={menuActionClass}
              onClick={() => toggleBook("favourites", book.id)}
            >
              <Heart className={favourite ? "fill-current" : ""} />
              {favourite ? "Remove from favourites" : "Add to favourites"}
            </Button>
            <Button
              variant="ghost"
              className={menuActionClass}
              onClick={() => setDialog("collections")}
            >
              <FolderPlus />
              Add to collection
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="ghost" className={menuActionClass} />}
              >
                <Library />
                Move to shelf
                <ChevronRight className="ml-auto" />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem
                  onClick={() => toggleBook("want-to-read", book.id)}
                >
                  <Bookmark />
                  Want to Read
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    book.progress >= 100
                      ? markAsUnread(book.id)
                      : markAsRead(book.id)
                  }
                >
                  <Check />
                  {book.progress >= 100 ? "Mark as unread" : "Finished"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="ghost"
              className={menuActionClass}
              onClick={() => setDialog("edit")}
            >
              <Pencil />
              Edit {noun} details
            </Button>
            <div
              role="separator"
              className="mx-2.5 my-2 h-px bg-border/60"
            />
            <Button
              variant="ghost"
              className={`${menuActionClass} text-destructive hover:text-destructive`}
              onClick={() => setDialog("delete")}
            >
              <Trash2 />
              Delete {noun}
            </Button>
          </>
        )}
      </div>
    </>
  );

  return (
    <>
      {panelOpen && (
        <aside
          aria-label={reading ? "Reading panel" : `${itemLabel} details`}
          className="hidden w-80 shrink-0 self-stretch overflow-y-auto bg-card px-6 py-8 lg:block"
        >
          <div>{body}</div>
        </aside>
      )}

      <Sheet
        open={mobile && panelOpen && dialog === null && candidates.some((item) => item.id === selectedId)}
        onOpenChange={setPanelOpen}
      >
        <SheetContent className="overflow-y-auto bg-card">
          <SheetHeader>
            <SheetTitle>
              {reading ? "Reading panel" : `${itemLabel} details`}
            </SheetTitle>
          </SheetHeader>
          <div className="px-6 pb-8">{body}</div>
        </SheetContent>
      </Sheet>

      <Dialog
        open={dialog !== null && dialog !== "delete" && dialog !== "reader"}
        onOpenChange={(o) => {
          if (!o) setDialog(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="max-h-[85dvh] overflow-y-auto rounded-3xl bg-card sm:max-w-[560px]"
        >
          <DialogHeader>
            <DialogTitle>
              {dialog === "synopsis"
                ? "Synopsis"
                : dialog === "collections"
                  ? "Add to collection"
                  : dialog === "edit"
                    ? `Edit ${noun} details`
                    : "Book details"}
            </DialogTitle>
            <DialogDescription>
              {book.title} · {book.author}
            </DialogDescription>
          </DialogHeader>

          {dialog === "synopsis" && (
            <p className="text-sm leading-7">
              {book.synopsis ?? `No synopsis available for this ${noun}.`}
            </p>
          )}

          {dialog === "collections" && (
            <div className="space-y-2">
              {activeCollections.map((c) => (
                <Button
                  key={c.id}
                  aria-pressed={c.bookIds.includes(book.id)}
                  variant="outline"
                  className="w-full justify-between"
                  onClick={() =>
                    setCollections((current) =>
                      current.map((item) =>
                        item.id === c.id
                          ? {
                              ...item,
                              bookIds: item.bookIds.includes(book.id)
                                ? item.bookIds.filter((id) => id !== book.id)
                                : [...item.bookIds, book.id],
                              lastBookAddedAt: item.bookIds.includes(book.id)
                                ? item.lastBookAddedAt
                                : new Date().toISOString(),
                            }
                          : item,
                      ),
                    )
                  }
                >
                  {c.name}
                  {c.bookIds.includes(book.id) && <Check />}
                </Button>
              ))}
              {!activeCollections.length && (
                <p className="text-sm text-muted-foreground">
                  Create a collection from the Collections page first.
                </p>
              )}
            </div>
          )}

          {dialog === "edit" && (
            <form
              id="edit-book"
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                const title = String(data.get("title") ?? "").trim(),
                  author = String(data.get("author") ?? "").trim();
                if (title && author) {
                  updateBook(book.id, { title, author });
                  setDialog(null);
                }
              }}
            >
              <label className="block space-y-2">
                Title
                <Input
                  name="title"
                  defaultValue={book.title}
                  required
                  maxLength={200}
                />
              </label>
              <label className="block space-y-2">
                Author
                <Input
                  name="author"
                  defaultValue={book.author}
                  required
                  maxLength={200}
                />
              </label>
            </form>
          )}

          <DialogFooter>
            {dialog === "edit" ? (
              <>
                <DialogClose render={<Button variant="outline" />}>
                  Cancel
                </DialogClose>
                <Button form="edit-book" type="submit">
                  Save changes
                </Button>
              </>
            ) : (
              <DialogClose render={<Button />}>Done</DialogClose>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={dialog === "delete"}
        onOpenChange={(o) => {
          if (!o) setDialog(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {noun}?</AlertDialogTitle>
            <AlertDialogDescription>
              Remove {book.title} from your library? Its annotations and reading
              progress will also be removed. You can undo this for 15 seconds.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleting}
              onClick={async () => {
                if (deleting) return;
                setDeleting(true);
                try {
                  offerUndo(await removeBooks([book.id]));
                  setDialog(null);
                  const next = candidates.find((b) => b.id !== book.id);
                  useWorkspace.setState({ selectedId: next?.id ?? null, panelOpen: mobile ? false : panelOpen });
                } catch (error) { reportActionError(error); }
                finally { setDeleting(false); }
              }}
            >
              {deleting ? "Deleting…" : `Delete ${noun}`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
