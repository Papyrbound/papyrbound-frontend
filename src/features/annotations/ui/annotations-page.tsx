"use client";
import { removeAnnotation } from "@/features/library/model/undo-actions";
import { offerUndo, reportActionError } from "@/shared/lib/undo-toast";

import { create } from "zustand";
import { Fragment, useRef, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { useFluidHover, useRegisterFluidHoverItem } from "@/shared/hooks/use-fluid-hover";
import { FluidHoverHighlight } from "@/shared/fluid-hover-highlight";
import { useLocalUIState } from "@/shared/hooks/use-local-ui-state";
import { DropdownRadioGroup } from "@/shared/ui/dropdown-radio-group";
import { ContextMenu, ContextMenuTrigger, ContextMenuContent } from "@/shared/ui/context-menu";

import { useRouter } from "next/navigation";

import {
  Search,
  ListFilter,
  MoreHorizontal,
  BookOpen,
  Copy,
  Highlighter,
  Trash2,
  StickyNote,
  NotebookPen,
  Download,
  Pencil,
} from "lucide-react";

import { useAnnotations } from "../stores/annotations-store";

import { annotationColors } from "../model/annotation";
import type { Annotation } from "../model/annotation";
import type { SampleBook } from "@/features/home/model/sample-books";
import { annotationsMarkdown, downloadAnnotations, visibleAnnotations } from "../model/annotation-view";
import { AnnotationEditor } from "./annotation-editor";
import { Card, CardContent } from "@/shared/ui/card";

import { useActiveLibrary } from "@/features/library/model/use-active-library";

import { useWorkspace } from "@/app-shell/workspace-store";

import { BookCover } from "@/features/home/ui/book-cover";

import { Button } from "@/shared/ui/button";
import { Tooltip } from "@/shared/ui/tooltip";

import { Input } from "@/shared/ui/input";
import { Popover, PopoverContent, PopoverTrigger, PopoverTitle } from "@/shared/ui/popover";


import {
  DropdownMenu,
  DropdownContent,
  DropdownTrigger,
  DropdownLabel,
  DropdownSeparator,
  DropdownSub,
  DropdownSubTrigger,
  DropdownSubContent,
} from "@/shared/ui/dropdown";
import { MenuItem } from "@/shared/ui/menu-item";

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

type Show = "all" | "highlight" | "note";
type Group = "book" | "month";

const useAnnotationUI = create<{
  query: string;
  book: string;
  sort: string;
  show: Show;
  group: Group;
  deleting: string | null;
  message: string;
  editing: Annotation | "new" | null;
  patch: (
    v: Partial<{
      query: string;
      book: string;
      sort: string;
      show: Show;
      group: Group;
      deleting: string | null;
      message: string;
      editing: Annotation | "new" | null;
    }>,
  ) => void;
}>((set) => ({
  query: "",
  book: "all",
  sort: "newest",
  show: "all",
  group: "book",
  deleting: null,
  message: "",
  editing: null,
  patch: (v) => set(v),
}));

export function AnnotationsToolbar() {
  const ui = useAnnotationUI();
  const { books } = useActiveLibrary();
  const search = (query: string) => ui.patch({ query });
  return (
    <>
      <label className="relative max-sm:hidden">
        <span className="sr-only">Search annotations</span>
        <Search aria-hidden="true" className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input type="search" placeholder="Search notes" value={ui.query} onChange={(e) => search(e.target.value)} className="h-8 w-28 pl-8 text-sm xl:w-52" />
      </label>
      {/* Phones keep the header compact, so search opens from an icon there. */}
      <Popover>
        <PopoverTrigger aria-label="Search annotations" className="sm:hidden" render={<Button variant="secondary" size="icon-sm" />}><Search /></PopoverTrigger>
        <PopoverContent align="end" className="w-72 max-w-[calc(100vw-2rem)]">
          <PopoverTitle>Search annotations</PopoverTitle>
          <Input placeholder="Search quotes and notes" aria-label="Search annotations" value={ui.query} onChange={(e) => search(e.target.value)} />
        </PopoverContent>
      </Popover>
      <Tooltip content="New note"><Button
        variant="secondary"
        size="icon-sm"
        aria-label="New note"
        disabled={!books.length}
        onClick={() => ui.patch({ editing: "new" })}
      >
        <NotebookPen />
      </Button></Tooltip>
    </>
  );
}

const showLabels: Record<Show, string> = { all: "All annotations", highlight: "Highlights", note: "Notes" };
const kindLabel = (a: Annotation) => (a.bookmark ? "Bookmark" : a.kind === "highlight" ? "Highlight" : "Note");
const shortDay = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
const monthLabel = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: "long", year: "numeric" });

/** One annotation: the quote beside its colour bar, the note under it, then
 *  what it is, where it is and when. Registers with the list's fluid hover. */
function AnnotationRow({ annotation: a, book, index, registerItem, showBook, onMenu, menu }: {
  annotation: Annotation;
  book: SampleBook;
  index: number;
  registerItem: (index: number, element: HTMLElement | null) => void;
  showBook: boolean;
  onMenu: () => void;
  menu: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useRegisterFluidHoverItem(registerItem, index, ref);
  const where = a.chapter ?? (a.page ? `Page ${a.page}` : undefined);
  return (
    <article
      ref={ref}
      data-annotation-id={a.id}
      onContextMenuCapture={onMenu}
      onDoubleClick={() => { if (a.location && book.sourceId) useWorkspace.getState().openReader(book.id, a.location); }}
      className="group/annotation relative z-10 flex gap-3 rounded-xl px-3 py-2.5"
    >
      <div className="min-w-0 flex-1">
        <p className="flex gap-3 text-[13px] leading-5 text-foreground">
          <span aria-hidden="true" className="my-0.5 w-0.5 shrink-0 self-stretch rounded-full" style={{ background: annotationColors[a.color] }} />
          <span className="min-w-0">{a.content}</span>
        </p>
        {a.note && a.kind === "highlight" && (
          <p className="mt-1.5 flex items-start gap-2 pl-[14px] text-[13px] leading-5 text-muted-foreground">
            <StickyNote aria-hidden="true" className="mt-[3px] size-3.5 shrink-0" />
            <span><span className="sr-only">Your note: </span>{a.note}</span>
          </p>
        )}
        <p className="mt-1 pl-[14px] text-xs leading-4 text-muted-foreground">
          {[kindLabel(a), showBook ? book.title : undefined, where, shortDay(a.createdAt)].filter(Boolean).join(" · ")}
        </p>
      </div>
      <div className="shrink-0 opacity-0 transition-opacity duration-80 group-hover/annotation:opacity-100 focus-within:opacity-100 has-[[aria-expanded=true]]:opacity-100 max-md:opacity-100">
        {menu}
      </div>
    </article>
  );
}

export function AnnotationsPage() {
  const { annotations, setAnnotations } = useAnnotations();
  const { books, noun, plural, kind } = useActiveLibrary();
  const selectBook = useWorkspace((state) => state.revealBook);
  const ui = useAnnotationUI();
  const router = useRouter();
  const selectedBook = books.some((book) => book.id === ui.book) ? ui.book : "all";
  const visible = visibleAnnotations(annotations, books, ui.book, ui.query, ui.sort);
  const groups = books.filter((b) => visible.some((a) => a.bookId === b.id));
  const listRef = useRef<HTMLDivElement>(null);
  const hover = useFluidHover(listRef, { followScroll: true });
  const [menuId, setMenuId] = useLocalUIState<string>();
  // The annotation menu's plain actions, numbered in order for Fluid's menu.
  const annotationActions = (a: Annotation, book: SampleBook) => [
    ...(a.location && book.sourceId ? [{ label: "Go to passage", icon: BookOpen, onSelect: () => useWorkspace.getState().openReader(book.id, a.location) }] : []),
    { label: a.kind === "highlight" ? "Edit highlight note" : "Edit note", icon: Pencil, onSelect: () => ui.patch({ editing: a }) },
    { label: `Open ${noun} details`, icon: BookOpen, onSelect: () => { selectBook(book.id); router.push("/library"); } },
    { label: "Copy quote", icon: Copy, onSelect: async () => {
      try {
        await navigator.clipboard.writeText(a.content);
        ui.patch({ message: "Quote copied." });
      } catch {
        ui.patch({ message: "Clipboard is unavailable in this window." });
      }
    } },
  ];

  const filtered = visible.filter((a) => ui.show === "all" || a.kind === ui.show);
  const sections = ui.group === "book"
    ? groups.map((book) => ({ key: book.id, book, items: filtered.filter((a) => a.bookId === book.id) })).filter((section) => section.items.length)
    : [...new Set(filtered.map((a) => monthLabel(a.createdAt)))].map((month) => ({ key: month, book: undefined, items: filtered.filter((a) => monthLabel(a.createdAt) === month) }));
  const filteredBooks = books.filter((b) => annotations.some((a) => a.bookId === b.id));
  const bookOf = (a: Annotation) => books.find((b) => b.id === a.bookId)!;
  let rowIndex = 0;

  const menuFor = (a: Annotation) => {
    const book = bookOf(a);
    const actions = annotationActions(a, book);
    return (
      <DropdownMenu>
        <DropdownTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Annotation options" />}>
          <MoreHorizontal />
        </DropdownTrigger>
        <DropdownContent align="end">
          {actions.map((action, index) => <MenuItem key={action.label} index={index} {...action} />)}
          <DropdownSub>
            <DropdownSubTrigger index={actions.length} icon={Highlighter} label="Change highlight colour" />
            <DropdownSubContent checkedIndex={Object.keys(annotationColors).indexOf(a.color ?? "")}>
              {Object.entries(annotationColors).map(([name, color], index) => (
                <MenuItem
                  key={name}
                  index={index}
                  label={name}
                  checked={a.color === name}
                  leading={<span aria-hidden="true" className="size-3 rounded-full" style={{ background: color }} />}
                  onSelect={() => setAnnotations((items) => items.map((item) => item.id === a.id ? { ...item, color: name as keyof typeof annotationColors } : item))}
                />
              ))}
            </DropdownSubContent>
          </DropdownSub>
          <DropdownSeparator />
          <MenuItem index={actions.length + 1} icon={Trash2} label="Delete annotation" destructive onSelect={() => ui.patch({ deleting: a.id })} />
        </DropdownContent>
      </DropdownMenu>
    );
  };
  const menuAnnotation = filtered.find((a) => a.id === menuId);

  return (
    <main aria-label="Annotations" className="px-5 pb-8 pt-3 md:pl-7 md:pr-7">
      {/* As in the Fluid design: what is shown on the left, how it is grouped on the right. */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <DropdownMenu>
          <DropdownTrigger render={<Button variant="ghost" size="compact" className="-ml-2 gap-1.5 font-medium" aria-label={`Showing ${showLabels[ui.show].toLowerCase()}, ${filtered.length}`} />}>
            <ListFilter />
            {selectedBook === "all" ? showLabels[ui.show] : `${showLabels[ui.show]} · ${books.find((b) => b.id === selectedBook)?.title}`}
            <span className="tabular-nums text-muted-foreground">{filtered.length}</span>
            <ChevronDown className="text-muted-foreground" />
          </DropdownTrigger>
          <DropdownContent align="start">
            <DropdownLabel>Show</DropdownLabel>
            <DropdownRadioGroup value={(["all", "highlight", "note"] as Show[]).indexOf(ui.show)}>
              {(["all", "highlight", "note"] as Show[]).map((show, index) => (
                <MenuItem key={show} index={index} label={showLabels[show]} checked={ui.show === show} onSelect={() => ui.patch({ show })} />
              ))}
            </DropdownRadioGroup>
            <DropdownSeparator />
            <DropdownLabel>{noun === "comic" ? "Comic" : "Book"}</DropdownLabel>
            <DropdownRadioGroup value={selectedBook === "all" ? 3 : 4 + filteredBooks.findIndex((b) => b.id === selectedBook)}>
              <MenuItem index={3} label={`All ${plural}`} checked={selectedBook === "all"} onSelect={() => ui.patch({ book: "all" })} />
              {filteredBooks.map((b, index) => (
                <MenuItem key={b.id} index={4 + index} label={b.title} checked={b.id === selectedBook} onSelect={() => ui.patch({ book: b.id })} />
              ))}
            </DropdownRadioGroup>
          </DropdownContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownTrigger render={<Button variant="ghost" size="compact" className="-mr-2 font-medium" />}>
            Group: {ui.group === "book" ? (noun === "comic" ? "Comic" : "Book") : "Month"}
          </DropdownTrigger>
          <DropdownContent align="end">
            <DropdownLabel>Group by</DropdownLabel>
            <DropdownRadioGroup value={ui.group === "book" ? 0 : 1}>
              <MenuItem index={0} label={noun === "comic" ? "Comic" : "Book"} checked={ui.group === "book"} onSelect={() => ui.patch({ group: "book" })} />
              <MenuItem index={1} label="Month" checked={ui.group === "month"} onSelect={() => ui.patch({ group: "month" })} />
            </DropdownRadioGroup>
            <DropdownSeparator />
            <DropdownLabel>Order</DropdownLabel>
            <DropdownRadioGroup value={ui.sort === "newest" ? 2 : 3}>
              <MenuItem index={2} label="Newest first" checked={ui.sort === "newest"} onSelect={() => ui.patch({ sort: "newest" })} />
              <MenuItem index={3} label="Oldest first" checked={ui.sort === "oldest"} onSelect={() => ui.patch({ sort: "oldest" })} />
            </DropdownRadioGroup>
            <DropdownSeparator />
            <MenuItem index={4} icon={Download} label="Export as Markdown" disabled={!filtered.length} onSelect={() => {
              downloadAnnotations(annotationsMarkdown(filtered, books), kind);
              ui.patch({ message: "Annotations exported as Markdown." });
            }} />
          </DropdownContent>
        </DropdownMenu>
      </div>

      <ContextMenu>
        <ContextMenuTrigger
          filter={(target) => !!target.closest("[data-annotation-id]")}
          className="relative"
          render={<div ref={listRef} onMouseEnter={hover.handlers.onMouseEnter} onMouseMove={hover.handlers.onMouseMove} onMouseLeave={hover.handlers.onMouseLeave} />}
        >
          <FluidHoverHighlight hover={hover} className="rounded-xl" />
          {sections.map((section) => (
            <section key={section.key} aria-label={section.book?.title ?? section.key} className="mb-6">
              <header className="flex items-center gap-2.5 px-0 pb-1.5 pt-1">
                {section.book && (
                  <span className="w-5 shrink-0 [&_.book-cover]:rounded-[3px] [&_.cover-type]:hidden [&_.cover-credit]:hidden"><BookCover book={section.book} /></span>
                )}
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-semibold leading-5">{section.book?.title ?? section.key}</span>
                  <span className="block truncate text-xs leading-4 text-muted-foreground">
                    {section.book ? `${section.book.author} · ` : ""}{section.items.length} annotation{section.items.length === 1 ? "" : "s"}
                  </span>
                </span>
              </header>
              {section.items.map((a) => (
                <AnnotationRow
                  key={a.id}
                  annotation={a}
                  book={bookOf(a)}
                  index={rowIndex++}
                  registerItem={hover.registerItem}
                  showBook={ui.group === "month"}
                  onMenu={() => setMenuId(a.id)}
                  menu={menuFor(a)}
                />
              ))}
            </section>
          ))}
        </ContextMenuTrigger>
        <ContextMenuContent className="w-60">
          {menuAnnotation && annotationActions(menuAnnotation, bookOf(menuAnnotation)).concat([{ label: "Delete annotation", icon: Trash2, onSelect: () => ui.patch({ deleting: menuAnnotation.id }) }]).map((action, index, all) => (
            <Fragment key={action.label}>
              {index === all.length - 1 && <DropdownSeparator />}
              <MenuItem index={index} label={action.label} icon={action.icon} destructive={index === all.length - 1} onSelect={action.onSelect} />
            </Fragment>
          ))}
        </ContextMenuContent>
      </ContextMenu>
      {!sections.length && (
        <Card className="mx-auto my-8 max-w-md border border-dashed border-border bg-transparent shadow-none ring-0">
          <CardContent className="py-6 text-center">
            <NotebookPen className="mx-auto mb-4 size-7 text-muted-foreground" />
            <h2 className="text-base font-medium">{ui.query.trim() || selectedBook !== "all" || ui.show !== "all" ? "No matching annotations" : "Your thoughts belong here"}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {ui.query.trim() || selectedBook !== "all" || ui.show !== "all" ? "Try another search or clear the filters." : `Save notes alongside your ${plural}, then find or export them here.`}
            </p>
            {ui.query.trim() || selectedBook !== "all" || ui.show !== "all" ? (
              <Button className="mt-5" variant="secondary" onClick={() => ui.patch({ query: "", book: "all", show: "all" })}>Clear filters</Button>
            ) : books.length ? (
              <Button className="mt-5" variant="secondary" onClick={() => ui.patch({ editing: "new" })}><NotebookPen /> Add your first note</Button>
            ) : <p className="mt-4 text-xs text-muted-foreground">Import a {noun} to get started.</p>}
          </CardContent>
        </Card>
      )}
      <p className="sr-only" role="status">
        {ui.message}
      </p>
      {ui.editing && books.length > 0 && (
        <AnnotationEditor
          key={ui.editing === "new" ? "new" : ui.editing.id}
          annotation={ui.editing === "new" ? undefined : ui.editing}
          books={books}
          noun={noun}
          defaultBookId={selectedBook !== "all" ? selectedBook : books[0].id}
          onClose={() => ui.patch({ editing: null })}
          onSave={(details) => {
            const editing = ui.editing;
            setAnnotations((items) => editing && editing !== "new"
              ? items.map((item) => item.id === editing.id ? { ...item, ...details } : item)
              : [{ ...details, id: crypto.randomUUID(), createdAt: new Date().toISOString(), starred: false }, ...items]);
            ui.patch({ editing: null, query: "", book: details.bookId });
          }}
        />
      )}

      <AlertDialog
        open={!!ui.deleting}
        onOpenChange={(o) => {
          if (!o) ui.patch({ deleting: null });
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete annotation?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the saved quote and its note.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (!ui.deleting) return;
                try { offerUndo(removeAnnotation(ui.deleting)); }
                catch (error) { reportActionError(error); return; }
                ui.patch({ deleting: null });
              }}
            >
              Delete annotation
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
