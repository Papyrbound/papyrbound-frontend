"use client";

import { SurfaceProvider } from "@/shared/lib/surface-context";
import { ScrollArea } from "@/shared/ui/scroll-area";
import { removeCollection } from "@/features/library/model/undo-actions";
import { offerUndo, reportActionError } from "@/shared/lib/undo-toast";

import { create } from "zustand";
import { useIsCompactWindow } from "@/shared/hooks/use-mobile";
import { useWindowedItems } from "@/shared/hooks/use-windowed-items";

import { useRouter, useSearchParams } from "next/navigation";

import {
  Plus,
  Pin,
  PinOff,
  Pencil,
  BookPlus,
  Trash2,
  FolderOpen,
  Check,
  ListFilter,
  Folder,
  Clock,
  Languages,
  Calendar,
  ArrowUp,
  ArrowDown,
  BookOpen,
  Search,
  Grid2X2,
  List,
} from "lucide-react";

import { type Collection } from "../stores/collections-store";
import { useVisibleCollections as useCollections } from "../stores/use-visible-collections";

import { useActiveLibrary } from "@/features/library/model/use-active-library";

import { useWorkspace } from "@/app-shell/workspace-store";
import {
  detailPanelActionClassName,
  detailPanelActionsClassName,
  detailPanelHeadingClassName,
  detailPanelListClassName,
  detailPanelRowClassName,
} from "@/shared/ui/detail-panel-styles";

import { BookCover } from "@/features/home/ui/book-cover";
import type { SampleBook } from "@/features/home/model/sample-books";

import { LibraryFilter } from "@/features/library/ui/library-filter";

import { BookGallery } from "@/features/library/ui/book-gallery";

import { BookDetailsPanel } from "@/features/library/ui/book-details-panel";
import { ShelfStatusBar } from "@/features/library/ui/shelf-status-bar";
import { orderBooks } from "@/features/library/model/book-order";

import { Button } from "@/shared/ui/button";

import { Input } from "@/shared/ui/input";
import { Field, FieldLabel } from "@/shared/ui/field";
import { Card, CardContent } from "@/shared/ui/card";

import { Checkbox } from "@/shared/ui/checkbox";
import { ToggleGroup, ToggleGroupItem } from "@/shared/ui/toggle-group";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/shared/ui/dialog";

import { DropdownMenu, DropdownTrigger, DropdownContent, DropdownLabel, DropdownSeparator } from "@/shared/ui/dropdown";
import { DropdownRadioGroup } from "@/shared/ui/dropdown-radio-group";
import { MenuItem } from "@/shared/ui/menu-item";

export const useCollectionUI = create<{
  selected: string | null;
  editor: Collection | "new" | null;
  deleting: Collection | null;
  editorQuery: string;
  editorName: string;
  editorBookIds: string[];
  editorView: "grid" | "list";
  sort: string;
  order: string;
  pinned: boolean;
  patch: (
    v: Partial<{
      selected: string | null;
      editor: Collection | "new" | null;
      deleting: Collection | null;
      editorQuery: string;
      editorName: string;
      editorBookIds: string[];
      editorView: "grid" | "list";
      sort: string;
      order: string;
      pinned: boolean;
    }>,
  ) => void;
}>((set) => ({
  selected: null,
  editor: null,
  deleting: null,
  editorQuery: "",
  editorName: "",
  editorBookIds: [],
  editorView: "grid",
  sort: "added",
  order: "desc",
  pinned: false,
  patch: (v) =>
    set((state) =>
      "editor" in v && v.editor !== state.editor
        ? {
            ...v,
            editorQuery: "",
            editorName: v.editor && v.editor !== "new" ? v.editor.name : "",
            editorBookIds:
              v.editor && v.editor !== "new" ? v.editor.bookIds : [],
          }
        : v,
    ),
}));

function date(value?: string) {
  return value
    ? new Date(value).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : "Nothing added yet";
}

const collectionSorts = [
  ["added", "Last book added", Clock],
  ["name", "Collection name", Languages],
  ["created", "Date created", Calendar],
] as const;

export function CollectionToolbar() {
  const ui = useCollectionUI();
  const search = useSearchParams();
  const { collections } = useCollections();
  const { kind, plural } = useActiveLibrary();
  const opened = collections.find(
    (c) => c.id === search.get("collection") && (c.kind ?? "books") === kind,
  );
  if (opened)
    return (
      <>
        <LibraryFilter iconOnly />
        <Button
          size="sm"
          variant="secondary"
          onClick={() => ui.patch({ editor: opened })}
        >
          <BookPlus />
          Add {plural}
        </Button>
      </>
    );
  return (
    <>
      <DropdownMenu>
        <DropdownTrigger
          aria-label="Filter collections"
          render={
            <Button
              variant={ui.pinned ? "secondary" : "ghost"}
              size="icon-sm"
            />
          }
        >
          <ListFilter />
        </DropdownTrigger>
        <DropdownContent align="end">
          <DropdownLabel>Show</DropdownLabel>
          <DropdownRadioGroup value={ui.pinned ? 1 : 0}>
            <MenuItem index={0} icon={Folder} label="All collections" checked={!ui.pinned} onSelect={() => ui.patch({ pinned: false })} />
            <MenuItem index={1} icon={Pin} label="Pinned only" checked={ui.pinned} onSelect={() => ui.patch({ pinned: true })} />
          </DropdownRadioGroup>
          <DropdownSeparator />
          <DropdownLabel>Sort by</DropdownLabel>
          <DropdownRadioGroup value={2 + collectionSorts.findIndex(([v]) => v === ui.sort)}>
            {collectionSorts.map(([v, l, Icon], index) => (
              <MenuItem key={v} index={2 + index} icon={Icon} label={l} checked={ui.sort === v} onSelect={() => ui.patch({ sort: v })} />
            ))}
          </DropdownRadioGroup>
          <DropdownSeparator />
          <DropdownLabel>Order</DropdownLabel>
          <DropdownRadioGroup value={ui.order === "asc" ? 5 : 6}>
            <MenuItem index={5} icon={ArrowUp} label="Ascending" checked={ui.order === "asc"} onSelect={() => ui.patch({ order: "asc" })} />
            <MenuItem index={6} icon={ArrowDown} label="Descending" checked={ui.order === "desc"} onSelect={() => ui.patch({ order: "desc" })} />
          </DropdownRadioGroup>
        </DropdownContent>
      </DropdownMenu>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => ui.patch({ editor: "new" })}
      >
        <Plus />
        <span className="hidden sm:inline">New collection</span>
        <span className="sr-only sm:hidden">New collection</span>
      </Button>
    </>
  );
}

export function CollectionStack({
  collection,
  small = false,
  panel = false,
}: {
  collection: Collection;
  small?: boolean;
  panel?: boolean;
}) {
  const { books } = useActiveLibrary();
  const covers = collection.bookIds
    .map((id) => books.find((b) => b.id === id))
    .filter((b) => b !== undefined)
    .slice(0, 3);
  return (
    <span
      className={`relative block ${small ? "h-12 w-8 [&_.cover-type]:hidden [&_.cover-credit]:hidden" : panel ? "h-[208px] w-[140px]" : "h-[280px] w-[180px]"}`}
    >
      {(small ? covers.slice(0, 1) : covers.slice().reverse()).map(
        (book, i) => (
          <span
            key={book.id}
            className={`absolute left-0 top-0 block [&_.book-cover]:rounded-[7px] ${small ? "w-8" : panel ? "w-32" : "w-[172.8px]"}`}
            style={{
              transform: small
                ? "none"
                : `translate(${i === 0 ? 6 : i === 1 ? 0 : 0}px,${i === 1 ? -7 : 0}px) rotate(${i === 0 ? 3 : -3}deg)`,
            }}
          >
            <BookCover book={book} />
          </span>
        ),
      )}
      {!covers.length && (
        <span className="flex h-full items-center justify-center rounded-xl bg-muted">
          <BookOpen className="size-8 text-muted-foreground" />
        </span>
      )}
    </span>
  );
}

export function CollectionsPage() {
  const compact = useIsCompactWindow();
  const { collections: allCollections, setCollections } = useCollections();
  const { books, markAsRead, kind, plural, noun, label } = useActiveLibrary();
  const collections = allCollections.filter(
    (collection) => (collection.kind ?? "books") === kind,
  );
  const { view, panelOpen, filter, sort, setFilter } = useWorkspace();
  const ui = useCollectionUI();
  const router = useRouter();
  const search = useSearchParams();
  const opened = collections.find((c) => c.id === search.get("collection"));
  // Title order, counting numbers as numbers, so a series reads Vol. 1, 2 … 10.
  const editorBooks = books
    .filter((book) => {
      const query = ui.editorQuery.trim().toLocaleLowerCase();
      return (
        !query ||
        `${book.title} ${book.author}`.toLocaleLowerCase().includes(query)
      );
    })
    .toSorted((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: "base" }));
  const visible = collections
    .filter((c) => !ui.pinned || c.pinned)
    .toSorted((a, b) => {
      const result =
        ui.sort === "name"
          ? a.name.localeCompare(b.name)
          : new Date(
              (ui.sort === "created" ? a.createdAt : a.lastBookAddedAt) ?? 0,
            ).getTime() -
            new Date(
              (ui.sort === "created" ? b.createdAt : b.lastBookAddedAt) ?? 0,
            ).getTime();
      return result * (ui.order === "desc" ? -1 : 1);
    });
  const collectionBooks = opened
    ? orderBooks(
        books
          .filter((book) => opened.bookIds.includes(book.id))
          .filter((book) =>
            filter === "reading"
              ? book.progress > 0 && book.progress < 100
              : filter === "new"
                ? book.progress === 0
                : filter === "finished"
                  ? book.progress >= 100
                  : true,
          ),
        sort,
      )
    : [];
  const selected = visible.find((c) => c.id === ui.selected) ?? visible[0];
  function edit(c: Collection) {
    ui.patch({ editor: c });
  }
  function pin(c: Collection) {
    setCollections((cs) =>
      cs.map((v) => (v.id === c.id ? { ...v, pinned: !v.pinned } : v)),
    );
  }
  const menuActionClass = detailPanelActionClassName;
  const actions = selected && (
    <div className={detailPanelActionsClassName}>
      <Button
        variant="ghost"
        className={menuActionClass}
        onClick={() => router.push(`/collections?collection=${selected.id}`)}
      >
        <FolderOpen />
        Open collection
      </Button>
      {[
        [`Add ${plural}`, BookPlus, () => edit(selected)],
        ["Rename collection", Pencil, () => edit(selected)],
        [
          selected.pinned ? "Unpin collection" : "Pin collection",
          selected.pinned ? PinOff : Pin,
          () => pin(selected),
        ],
        [
          "Mark all as finished",
          Check,
          () => selected.bookIds.forEach(markAsRead),
        ],
      ].map(([label, Icon, action]) => {
        const I = Icon as typeof Pin;
        return (
          <Button
            key={String(label)}
            variant="ghost"
            className={menuActionClass}
            onClick={action as () => void}
          >
            <I />
            {String(label)}
          </Button>
        );
      })}
      <div role="separator" className="mx-2.5 my-2 h-px bg-border/60" />
      <Button
        variant="ghost"
        className={`${menuActionClass} text-destructive hover:text-destructive`}
        onClick={() => ui.patch({ deleting: selected })}
      >
        <Trash2 />
        Delete collection
      </Button>
    </div>
  );

  return (
    <>
      <div className="flex h-(--content-height) min-h-0 overflow-hidden">
        <main className="flex min-w-0 flex-1 flex-col">
          <ScrollArea className="@container min-h-0 flex-1" viewportClassName="[&>div]:min-w-0! px-5 pt-[34px] pb-8 md:pl-9 md:pr-7">
            {opened ? (
              <>
                <BookGallery
                  books={collectionBooks}
                  onAddBooks={
                    filter !== "all" &&
                    books.some((book) => opened.bookIds.includes(book.id))
                      ? undefined
                      : () => edit(opened)
                  }
                  emptyTitle={
                    filter !== "all" ? `No matching ${plural}` : undefined
                  }
                  emptyAction={
                    filter !== "all" &&
                    books.some((book) => opened.bookIds.includes(book.id)) ? (
                      <Button
                        variant="secondary"
                        onClick={() => setFilter("all")}
                      >
                        Clear filters
                      </Button>
                    ) : undefined
                  }
                />
              </>
            ) : (
              <>
                <div
                  className={
                    view === "grid"
                      ? panelOpen
                        ? "grid grid-cols-1 gap-x-6 gap-y-8 @min-[420px]:grid-cols-2 @min-[580px]:grid-cols-3 @min-[800px]:grid-cols-4"
                        : "grid grid-cols-[repeat(auto-fill,minmax(min(100%,212px),212px))] gap-x-24 gap-y-8"
                      : "space-y-1"
                  }
                >
                  {visible.map((c) => (
                    <button
                      key={c.id}
                      className={`min-w-0 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring ${selected?.id === c.id ? "bg-selected shadow-selection" : "hover:bg-hover"} ${view === "grid" ? "w-full max-w-[212px] rounded-2xl p-4 pb-2" : "flex w-full items-center gap-4 rounded-selection px-3 py-2 pr-6"}`}
                      onClick={() => {
                        ui.patch({ selected: c.id });
                        if (compact || !panelOpen)
                          router.push(`/collections?collection=${c.id}`);
                      }}
                      onDoubleClick={() =>
                        router.push(`/collections?collection=${c.id}`)
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          router.push(`/collections?collection=${c.id}`);
                        }
                      }}
                      aria-label={`Select ${c.name}. Press Enter or double click to open.`}
                      aria-pressed={selected?.id === c.id}
                    >
                      <CollectionStack collection={c} small={view === "list"} />
                      <span
                        className={
                          view === "grid"
                            ? "mt-4 block max-w-48"
                            : "min-w-0 flex-1"
                        }
                      >
                        <span
                          className={`flex items-center gap-2 ${view === "grid" ? "text-lg font-medium leading-7" : "h-6 text-sm font-semibold leading-6"}`}
                        >
                          <span className="truncate">{c.name}</span>
                          {c.pinned && (
                            <Pin className="size-3 text-muted-foreground" />
                          )}
                        </span>
                        <span
                          className={`mt-1 block text-xs text-muted-foreground ${view === "grid" ? "leading-5" : "h-[18px] leading-[18px]"}`}
                        >
                          {c.bookIds.length}{" "}
                          {c.bookIds.length === 1 ? noun : plural}
                        </span>
                      </span>
                      {view === "list" && (
                        <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">
                          Added {date(c.lastBookAddedAt)}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                {!visible.length && (
                  <Card className="mx-auto my-8 max-w-md border border-dashed border-border bg-transparent shadow-none ring-0">
                    <CardContent className="py-7 text-center">
                      <Folder className="mx-auto mb-4 size-7 text-muted-foreground" />
                      <h2 className="text-base font-medium">
                        {ui.pinned
                          ? "No pinned collections"
                          : "Make room for a collection"}
                      </h2>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {ui.pinned
                          ? "Pin a collection to keep it close, or show all collections."
                          : `Bring your ${plural} together by theme, mood, or whatever you like.`}
                      </p>
                      <Button
                        className="mt-5"
                        variant="secondary"
                        onClick={() =>
                          ui.pinned
                            ? ui.patch({ pinned: false })
                            : ui.patch({ editor: "new" })
                        }
                      >
                        {ui.pinned ? "Show all collections" : "New collection"}
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </ScrollArea>
          <ShelfStatusBar
            label={
              opened
                ? `Collections / ${opened.name}`
                : "Collections / All collections"
            }
            count={opened ? collectionBooks.length : visible.length}
            unit={opened ? noun : "collection"}
            coverSize={!!opened}
            total={
              opened
                ? books.filter((book) => opened.bookIds.includes(book.id))
                    .length
                : collections.length
            }
          />
        </main>
        {opened ? (
          <BookDetailsPanel scope={collectionBooks} />
        ) : (
          panelOpen &&
          selected && (
            <SurfaceProvider value={3}>
              {/* The panel is Fluid's surface 3 (the card colour); saying so lets
                  its menus rise two steps above it instead of matching it. */}
              <aside className="hidden w-80 shrink-0 bg-surface-3 lg:block">
              <ScrollArea className="h-full" viewportClassName="[&>div]:min-w-0! px-6 pb-10 pt-8">
              <div className="mx-auto w-fit">
                <CollectionStack collection={selected} panel />
              </div>
              <p className="mt-3 text-xs leading-5 text-muted-foreground">
                Collection
              </p>
              <h2 className="mt-2 break-words text-xl font-semibold leading-7">
                {selected.name}
              </h2>
              <h3 className={detailPanelHeadingClassName}>Information</h3>
              <dl className={detailPanelListClassName}>
                {[
                  ["Created", date(selected.createdAt)],
                  [`Last ${noun} added`, date(selected.lastBookAddedAt)],
                  ["Location", "My library"],
                  [
                    "Contents",
                    `${selected.bookIds.length} ${selected.bookIds.length === 1 ? noun : plural}`,
                  ],
                ].map(([k, v]) => (
                  <div key={k} className={detailPanelRowClassName}>
                    <dt className="shrink-0 text-muted-foreground">{k}</dt>
                    <dd className="min-w-0 break-words text-right">{v}</dd>
                  </div>
                ))}
              </dl>
              <h3 className={detailPanelHeadingClassName}>Actions</h3>
              {actions}
              </ScrollArea>
            </aside>
            </SurfaceProvider>
          )
        )}
      </div>

      <Dialog
        open={ui.editor !== null}
        onOpenChange={(o) => {
          if (!o) ui.patch({ editor: null });
        }}
      >
        {/* Sized to its content (up to 760px tall): the name, a toolbar for
            the books, then the books, which scroll on their own. */}
        <DialogContent className="flex max-h-[min(88dvh,760px)] w-[min(94vw,920px)] max-w-none flex-col gap-0 overflow-hidden p-0 sm:max-w-none">
          <DialogHeader className="shrink-0 px-6 pb-4 pt-6">
            <DialogTitle>
              {ui.editor === "new" ? "New collection" : "Edit collection"}
            </DialogTitle>
            <DialogDescription>Bring your {plural} together.</DialogDescription>
          </DialogHeader>
          {ui.editor && (
            <form
              key={ui.editor === "new" ? "new" : ui.editor.id}
              id="collection-form"
              className="flex min-h-0 flex-1 flex-col gap-5 px-6 pb-4"
              onSubmit={(e) => {
                e.preventDefault();
                const name = ui.editorName.trim(),
                  bookIds = ui.editorBookIds;
                if (!name) return;
                const current = ui.editor !== "new" ? ui.editor : null;
                const at = new Date().toISOString();
                setCollections((cs) =>
                  current
                    ? cs.map((c) =>
                        c.id === current.id
                          ? {
                              ...c,
                              name,
                              bookIds,
                              lastBookAddedAt: bookIds.some(
                                (id) => !c.bookIds.includes(id),
                              )
                                ? at
                                : c.lastBookAddedAt,
                            }
                          : c,
                      )
                    : [
                        ...cs,
                        {
                          id: crypto.randomUUID(),
                          kind,
                          name,
                          bookIds,
                          color: "#d9cae9",
                          pinned: false,
                          createdAt: at,
                          lastBookAddedAt: bookIds.length ? at : undefined,
                        },
                      ],
                );
                ui.patch({ editor: null });
              }}
            >
              <Field className="shrink-0">
                <FieldLabel htmlFor="collection-name">Name</FieldLabel>
                <Input
                  id="collection-name"
                  name="name"
                  value={ui.editorName}
                  onChange={(event) =>
                    ui.patch({ editorName: event.target.value })
                  }
                  placeholder="e.g. Summer reads"
                  autoComplete="off"
                  required
                  maxLength={80}
                />
              </Field>
              <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2">
                <p className="mr-auto flex items-baseline gap-2">
                  <span className="text-sm font-medium">{label}</span>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {ui.editorBookIds.length ? `${ui.editorBookIds.length} selected` : "None selected"}
                  </span>
                </p>
                <label className="relative w-full min-w-0 sm:w-64">
                  <span className="sr-only">Search {plural}</span>
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    type="search"
                    size="compact"
                    value={ui.editorQuery}
                    onChange={(event) =>
                      ui.patch({ editorQuery: event.target.value })
                    }
                    placeholder={`Search ${plural}`}
                    className="pl-8"
                  />
                </label>
                <ToggleGroup
                  value={[ui.editorView]}
                  onValueChange={(value) => {
                    if (value[0] === "grid" || value[0] === "list")
                      ui.patch({ editorView: value[0] });
                  }}
                  variant="outline"
                  spacing={0}
                  aria-label="Collection editor view"
                  className="h-7 rounded-control bg-control p-0.5"
                >
                  <ToggleGroupItem
                    value="grid"
                    size="sm"
                    aria-label="Grid view"
                    title="Grid view"
                    className="size-6 px-0 [&_svg]:size-3.5"
                  >
                    <Grid2X2 aria-hidden="true" />
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="list"
                    size="sm"
                    aria-label="List view"
                    title="List view"
                    className="size-6 px-0 [&_svg]:size-3.5"
                  >
                    <List aria-hidden="true" />
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>
              {/* The books scroll on their own under the quiet Fluid scrollbar;
                  the rest of the dialog stays put. */}
              <ScrollArea className="-mx-2 min-h-0 flex-1" viewportClassName="[&>div]:min-w-0!">
              <fieldset className="min-w-0 px-2 pb-2">
                <legend className="sr-only">Choose {plural}</legend>
                {editorBooks.length ? (
                  <EditorBookGrid books={editorBooks} />
                ) : (
                  <div className="flex h-full min-h-48 flex-col items-center justify-center px-6 text-center">
                    <BookOpen className="mb-3 size-6 text-muted-foreground" />
                    <p className="text-sm font-medium">
                      {books.length
                        ? `No ${plural} match your search`
                        : `No ${plural} in your library`}
                    </p>
                    <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                      {books.length
                        ? "Try another title or author."
                        : `Import ${plural} before adding them to a collection.`}
                    </p>
                  </div>
                )}
              </fieldset>
              </ScrollArea>
            </form>
          )}
          <DialogFooter className="shrink-0 border-t border-soft-border px-6 py-4">
            <DialogClose render={<Button variant="tertiary" />}>
              Cancel
            </DialogClose>
            <Button
              form="collection-form"
              type="submit"
              disabled={!ui.editorName.trim()}
            >
              {ui.editor === "new" ? "Create" : "Save changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!ui.deleting}
        onOpenChange={(o) => {
          if (!o) ui.patch({ deleting: null });
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete collection?</DialogTitle>
            <DialogDescription>
              Delete {ui.deleting?.name}? Its {plural} will stay in your
              library.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="tertiary" />}>
              Cancel
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                if (!ui.deleting) return;
                try {
                  offerUndo(removeCollection(ui.deleting.id));
                } catch (error) {
                  reportActionError(error);
                  return;
                }
                ui.patch({ deleting: null, selected: null });
              }}
            >
              Delete collection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// Mounted with the editor dialog so long libraries render only the covers near the viewport.
function EditorBookGrid({ books }: { books: SampleBook[] }) {
  const ui = useCollectionUI();
  const { ref: gridRef, start, end, style } = useWindowedItems<HTMLDivElement>(books.length);
  const grid = ui.editorView === "grid";
  return (
    <div
      ref={gridRef}
      style={style}
      className={
        grid
          ? "grid grid-cols-[repeat(auto-fill,minmax(128px,1fr))] gap-x-2 gap-y-3"
          : "grid gap-0.5"
      }
    >
      {books.slice(start, end).map((b) => {
        const checked = ui.editorBookIds.includes(b.id);
        const box = (
          <Checkbox
            name="books"
            value={b.id}
            checked={checked}
            onCheckedChange={(next) =>
              ui.patch({
                editorBookIds: next
                  ? [...new Set([...ui.editorBookIds, b.id])]
                  : ui.editorBookIds.filter((id) => id !== b.id),
              })
            }
            aria-label={`${checked ? "Remove" : "Add"} ${b.title}`}
            // Over cover art the box needs its own ground: card-filled when
            // empty, the app blue with a white tick when chosen.
            className={grid ? "absolute right-1.5 top-1.5 z-10 bg-card shadow-sm data-checked:bg-fluid-accent data-checked:[&_svg]:text-white" : "shrink-0"}
          />
        );
        // Titles take two lines so volumes of one series stay distinct; an
        // unknown author (a file with no metadata) is left out, not shown.
        const author = b.author && b.author !== "Unknown author" ? b.author : "";
        const text = (
          <span className="block min-w-0 flex-1">
            <span className="line-clamp-2 text-sm font-medium leading-5 break-words" title={b.title}>{b.title}</span>
            {author && <span className="mt-0.5 block truncate text-xs text-muted-foreground" title={author}>{author}</span>}
          </span>
        );
        return grid ? (
          // A tile: the cover (tick box in its corner, an accent outline
          // when chosen), then title and author, all on one column.
          <label
            key={b.id}
            data-window-item=""
            className="group flex min-w-0 cursor-pointer flex-col gap-2 rounded-selection p-2 outline-none transition-colors duration-80 hover:bg-hover has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/50"
          >
            <span className="relative block">
              <span
                className={`block rounded-[var(--radius-cover)] outline-2 outline-offset-2 transition-[outline-color] duration-80 ${checked ? "outline-(--fluid-accent)" : "outline-transparent"}`}
              >
                <BookCover book={b} />
              </span>
              {box}
            </span>
            {text}
          </label>
        ) : (
          <label
            key={b.id}
            data-window-item=""
            className={`flex min-w-0 cursor-pointer items-center gap-3 rounded-selection px-2 py-1.5 outline-none transition-colors duration-80 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/50 ${checked ? "bg-selected/60" : "hover:bg-hover"}`}
          >
            <span className="block w-9 shrink-0 [&_.book-cover]:rounded-[3px] [&_.book-cover]:shadow-none [&_.cover-credit]:hidden [&_.cover-type]:hidden">
              <BookCover book={b} />
            </span>
            {text}
            {box}
          </label>
        );
      })}
    </div>
  );
}
