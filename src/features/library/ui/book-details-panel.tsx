"use client";

import { SurfaceProvider } from "@/shared/lib/surface-context";
import { ScrollArea } from "@/shared/ui/scroll-area";
import type { ReactNode } from "react";
import { fileLocation } from "../model/file-location";
import { demoFile } from "../model/demo-data";

import { BookOpen, BookHeart, LayersPlus, Pencil, Trash2, BookMarked, BookCheck, BookDashed, Copy, Check, MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import { useAnnotations } from "@/features/annotations/stores/annotations-store";
import { Badge } from "@/shared/ui/badge";
import { readingTotals, relativeDay, shortDate } from "../model/book-facts";

import { useWorkspace } from "@/app-shell/workspace-store";

import { useActiveLibrary } from "@/features/library/model/use-active-library";

import { useVisibleCollections as useCollections } from "@/features/collections/stores/use-visible-collections";

import { removeBooks } from "../model/undo-actions";
import { offerUndo, reportActionError } from "@/shared/lib/undo-toast";
import { useLocalUIState } from "@/shared/hooks/use-local-ui-state";

import { BookCover } from "@/features/home/ui/book-cover";

import { Button } from "@/shared/ui/button";
import { detailPanelHeadingClassName, detailPanelListClassName, detailPanelRowClassName } from "@/shared/ui/detail-panel-styles";
import { Tooltip } from "@/shared/ui/tooltip";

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

import { DropdownMenu, DropdownTrigger, DropdownContent, DropdownSeparator } from "@/shared/ui/dropdown";
import { MenuItem } from "@/shared/ui/menu-item";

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
  fallback,
  scope,
}: {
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
  const annotations = useAnnotations((state) => state.annotations);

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

  const position = readingData.positions[book.id];
  const lastRead = book.lastReadAt ?? position?.updatedAt;
  const totals = readingTotals(readingData.sessions, book.id);
  const notes = annotations.filter((item) => item.bookId === book.id);
  const highlightCount = notes.filter((item) => item.kind === "highlight").length;
  const noteCount = notes.filter((item) => item.note.trim()).length;
  const sample = demoFile(book);
  const hasFile = !!(book.sourcePath || book.sourceName);
  const shelves = [
    ...lists.filter((list) => list.bookIds?.includes(book.id)).map((list) => ({ id: list.id, name: list.id === "favourites" ? "Favourite" : list.name })),
    ...activeCollections.filter((collection) => collection.bookIds.includes(book.id)).map((collection) => ({ id: collection.id, name: collection.name })),
  ];
  const where = position ? `${kind === "comics" ? "Page" : "Ch."} ${position.index + 1} of ${position.total}` : undefined;
  const rows = (items: [string, ReactNode][]) => (
    <dl className={detailPanelListClassName}>
      {items.map(([label, value]) => (
        <div key={label} className={detailPanelRowClassName}>
          <dt className="shrink-0 text-muted-foreground">{label}</dt>
          <dd className="min-w-0 text-right font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );

  const body = (
    <>
      <div className="mx-auto w-40 shrink-0">
        <BookCover book={book} />
      </div>
      <h2 className="mt-6 break-words text-lg font-semibold leading-6">{book.title}</h2>
      <p className="mt-0.5 text-[13px] leading-5 text-muted-foreground">{book.author}</p>

      <div className="mt-4 flex gap-2">
        <Button className="flex-1" onClick={() => openReader(book.id)}>
          <BookOpen />
          {book.progress >= 100 ? "Read again" : book.progress ? "Continue reading" : "Start reading"}
        </Button>
        <DropdownMenu>
          <Tooltip content="More actions">
            <DropdownTrigger render={<Button variant="tertiary" size="icon" aria-label={`More actions for ${book.title}`} />}>
              <MoreHorizontal />
            </DropdownTrigger>
          </Tooltip>
          <DropdownContent align="end">
            <MenuItem index={0} icon={BookHeart} label={favourite ? "Remove from favourites" : "Add to favourites"} onSelect={() => toggleBook("favourites", book.id)} />
            <MenuItem index={1} icon={LayersPlus} label="Add to collection" onSelect={() => setDialog("collections")} />
            <MenuItem index={2} icon={BookMarked} label={lists.find((list) => list.id === "want-to-read")?.bookIds?.includes(book.id) ? "Remove from Want to Read" : "Want to Read"} onSelect={() => toggleBook("want-to-read", book.id)} />
            <MenuItem index={3} icon={book.progress >= 100 ? BookDashed : BookCheck} label={book.progress >= 100 ? "Mark as unread" : "Mark as finished"} onSelect={() => (book.progress >= 100 ? markAsUnread(book.id) : markAsRead(book.id))} />
            <MenuItem index={4} icon={Pencil} label={`Edit ${noun} details`} onSelect={() => setDialog("edit")} />
            <DropdownSeparator />
            <MenuItem index={5} icon={Trash2} label={`Delete ${noun}`} destructive onSelect={() => setDialog("delete")} />
          </DropdownContent>
        </DropdownMenu>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <div role="progressbar" aria-label="Reading progress" aria-valuenow={book.progress} aria-valuemin={0} aria-valuemax={100} className="h-1 flex-1 overflow-hidden rounded-full bg-accent">
          <div className="h-full rounded-full bg-muted-foreground" style={{ width: `${Math.min(100, book.progress)}%` }} />
        </div>
        <p className="shrink-0 text-xs leading-4 tabular-nums text-muted-foreground">
          {book.progress >= 100 ? "Finished" : book.progress ? `${book.progress}%` : "Not started"}
          {where && book.progress < 100 ? ` · ${where}` : ""}
        </p>
      </div>

      <h3 className={detailPanelHeadingClassName}>Reading</h3>
      {rows([
        ["Last read", lastRead ? relativeDay(lastRead) : "Not opened"],
        ["Started", totals.started ? shortDate(totals.started) : "—"],
        [kind === "comics" ? "Bookmarks" : "Highlights", highlightCount || noteCount ? `${highlightCount}${noteCount ? ` · ${noteCount} note${noteCount === 1 ? "" : "s"}` : ""}` : "None"],
      ])}

      <h3 className={detailPanelHeadingClassName}>File</h3>
      {rows([
        ["Format", book.format ?? (kind === "comics" ? "CBZ" : "EPUB")],
        ["Pages", book.pages ? book.pages.toLocaleString() : "—"],
        ["Added", book.addedAt ? shortDate(book.addedAt) : "—"],
        ["Location", hasFile ? (
          <span className="flex min-w-0 items-center justify-end gap-1">
            <Tooltip content={fileLocation(book)}>
              <span tabIndex={0} className="truncate rounded-sm outline-none focus-visible:ring-1 focus-visible:ring-ring">{fileLocation(book)}</span>
            </Tooltip>
            <Tooltip content="Copy location">
              <Button
                variant="ghost"
                size="icon-sm"
                className="size-6 shrink-0 text-muted-foreground"
                aria-label="Copy file location"
                onClick={async () => {
                  try { await navigator.clipboard.writeText(fileLocation(book)); toast.success("File location copied"); }
                  catch { toast.error("The location could not be copied."); }
                }}
              >
                <Copy className="size-3.5" />
              </Button>
            </Tooltip>
          </span>
        ) : book.sourceId ? "Not available" : sample ? "Demo file" : "No file"],
      ])}

      <h3 className={detailPanelHeadingClassName}>Shelves &amp; collections</h3>
      {shelves.length ? (
        <ul className="flex flex-wrap gap-1.5">
          {shelves.map((shelf) => <li key={shelf.id} className="min-w-0"><Badge variant="dot" size="compact">{shelf.name}</Badge></li>)}
        </ul>
      ) : (
        <p className="text-[13px] leading-5 text-muted-foreground">Not on a shelf yet.</p>
      )}
    </>
  );

  return (
    <>
      {panelOpen && (
        <SurfaceProvider value={3}>
          {/* The panel is Fluid's surface 3 (the card colour); saying so lets
              its menus rise two steps above it instead of matching it. */}
          <aside aria-label={`${itemLabel} details`} className="hidden w-80 shrink-0 self-stretch bg-surface-3 lg:block">
          <ScrollArea className="h-full" viewportClassName="[&>div]:min-w-0! px-6 pb-8 pt-10">{body}</ScrollArea>
        </aside>
        </SurfaceProvider>
      )}

      <Sheet
        open={mobile && panelOpen && dialog === null && candidates.some((item) => item.id === selectedId)}
        onOpenChange={setPanelOpen}
      >
        <SheetContent className="overflow-y-auto bg-card">
          <SheetHeader>
            <SheetTitle>
              {`${itemLabel} details`}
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
                  variant="tertiary"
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
                <DialogClose render={<Button variant="tertiary" />}>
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
