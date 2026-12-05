"use client";
import { removeAnnotation } from "@/features/library/model/undo-actions";
import { offerUndo, reportActionError } from "@/shared/lib/undo-toast";

import { create } from "zustand";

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
  ChevronsUpDown,
  NotebookPen,
  Download,
  Pencil,
} from "lucide-react";

import { useAnnotations } from "../stores/annotations-store";

import { annotationColors } from "../model/annotation";
import type { Annotation } from "../model/annotation";
import type { SampleBook } from "@/features/home/model/sample-books";
import { annotationDate, annotationsMarkdown, downloadAnnotations, visibleAnnotations } from "../model/annotation-view";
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
  Trace,
  TraceLine,
  TraceIcon,
  TraceTitle,
  TraceDescription,
  TraceCollapsible,
  TraceCollapsibleTrigger,
  TraceCollapsibleContent,
} from "@/shared/ui/trace";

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

const useAnnotationUI = create<{
  query: string;
  book: string;
  sort: string;
  expanded: string[];
  deleting: string | null;
  message: string;
  editing: Annotation | "new" | null;
  patch: (
    v: Partial<{
      query: string;
      book: string;
      sort: string;
      expanded: string[];
      deleting: string | null;
      message: string;
      editing: Annotation | "new" | null;
    }>,
  ) => void;
}>((set) => ({
  query: "",
  book: "all",
  sort: "newest",
  expanded: ["quiet"],
  deleting: null,
  message: "",
  editing: null,
  patch: (v) => set(v),
}));

export function AnnotationsToolbar() {
  const ui = useAnnotationUI();
  const { annotations } = useAnnotations();
  const { books, plural, noun, kind } = useActiveLibrary();
  const selectedBook = books.some((book) => book.id === ui.book) ? ui.book : "all";
  const visible = visibleAnnotations(annotations, books, ui.book, ui.query, ui.sort);
  const groups = books.filter((book) => visible.some((item) => item.bookId === book.id));
  const filteredBooks = books.filter((b) => annotations.some((a) => a.bookId === b.id));
  const search = (query: string) => ui.patch({
    query,
    expanded: query ? books.filter((book) => annotations.some((a) =>
      a.bookId === book.id && `${a.content} ${a.note}`.toLowerCase().includes(query.toLowerCase()),
    )).map((book) => book.id) : ui.expanded,
  });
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
        <DropdownMenu>
          <Tooltip content={`Show annotations from one ${noun}`}><DropdownTrigger
            aria-label={`Filter annotations by ${noun}`}
            render={<Button variant="secondary" size="sm" className="max-xl:size-8 max-xl:px-0 xl:max-w-44" />}
          >
            <BookOpen />
            <span className="truncate max-xl:sr-only">{books.find((b) => b.id === selectedBook)?.title ?? `All ${plural}`}</span>
          </DropdownTrigger></Tooltip>
          <DropdownContent align="end" checkedIndex={selectedBook === "all" ? 0 : 1 + filteredBooks.findIndex((b) => b.id === selectedBook)}>
            <MenuItem index={0} label={`All ${plural}`} checked={selectedBook === "all"} onSelect={() => ui.patch({ book: "all" })} />
            {filteredBooks.map((b, index) => (
              <MenuItem key={b.id} index={index + 1} label={b.title} checked={b.id === selectedBook} onSelect={() => ui.patch({ book: b.id })} />
            ))}
          </DropdownContent>
        </DropdownMenu>
        <DropdownMenu>
          <Tooltip content="Sort, group and export"><DropdownTrigger
            render={<Button variant="secondary" size="icon-sm" aria-label="Annotation view and export options" />}
          >
            <ListFilter />
          </DropdownTrigger></Tooltip>
          <DropdownContent align="end" checkedIndex={ui.sort === "newest" ? 0 : 1}>
            <DropdownLabel>Sort by</DropdownLabel>
            <MenuItem index={0} label="Newest first" checked={ui.sort === "newest"} onSelect={() => ui.patch({ sort: "newest" })} />
            <MenuItem index={1} label="Oldest first" checked={ui.sort === "oldest"} onSelect={() => ui.patch({ sort: "oldest" })} />
            <DropdownSeparator />
            <MenuItem
              index={2}
              icon={ChevronsUpDown}
              label={groups.length && groups.every((book) => ui.expanded.includes(book.id)) ? "Collapse all" : "Expand all"}
              onSelect={() => ui.patch({ expanded: groups.every((book) => ui.expanded.includes(book.id)) ? [] : groups.map((book) => book.id) })}
            />
            <MenuItem index={3} icon={Download} label="Export visible annotations" disabled={!visible.length} onSelect={() => {
              downloadAnnotations(annotationsMarkdown(visible, books), kind);
              ui.patch({ message: "Annotations exported as Markdown." });
            }} />
          </DropdownContent>
        </DropdownMenu>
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

export function AnnotationsPage() {
  const { annotations, setAnnotations } = useAnnotations();
  const { books, noun, plural } = useActiveLibrary();
  const selectBook = useWorkspace((state) => state.revealBook);
  const ui = useAnnotationUI();
  const router = useRouter();
  const selectedBook = books.some((book) => book.id === ui.book) ? ui.book : "all";
  const visible = visibleAnnotations(annotations, books, ui.book, ui.query, ui.sort);
  const groups = books.filter((b) => visible.some((a) => a.bookId === b.id));
  const expanded = ui.expanded;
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

  return (
    <main aria-label="Annotations" className="px-5 pt-[34px] pb-8 md:pl-9 md:pr-7">
      <Trace className="gap-6">
        {groups.map((book) => (
          <TraceCollapsible
            key={book.id}
            open={expanded.includes(book.id)}
            onOpenChange={(open) => ui.patch({
              expanded: open
                ? [...new Set([...ui.expanded, book.id])]
                : ui.expanded.filter((id) => id !== book.id),
            })}
          >
            <TraceCollapsibleTrigger className="w-full gap-3 px-3 py-3 hover:bg-hover">
              <TraceLine className="w-full gap-3 text-foreground">
                <TraceIcon className="h-12 w-8 [&_.book-cover]:rounded-sm [&_.cover-type]:hidden [&_.cover-credit]:hidden">
                  <BookCover book={book} />
                </TraceIcon>
                <TraceTitle className="flex-1">
                  <span className="block truncate text-base font-medium">{book.title}</span>
                  <span className="mt-1 block truncate text-xs text-muted-foreground">{book.author}</span>
                </TraceTitle>
                <TraceDescription className="text-xs">
                  {visible.filter((a) => a.bookId === book.id).length} annotations
                </TraceDescription>
              </TraceLine>
            </TraceCollapsibleTrigger>
            <TraceCollapsibleContent className="ml-7 pr-1 pl-5">
              <Trace className="gap-0 divide-y divide-border">
                {visible
                  .filter((a) => a.bookId === book.id)
                  .map((a) => (
                    <article
                      key={a.id}
                      className="py-5"
                    >
                      <header className="mb-3">
                        <TraceLine className="w-full flex-wrap text-xs">
                          <TraceIcon style={{ color: annotationColors[a.color] }}>
                            {a.kind === "highlight" ? <Highlighter /> : <StickyNote />}
                          </TraceIcon>
                          <TraceTitle className="flex-1 whitespace-normal">
                          {a.chapter ? `${a.chapter} · ` : ""}Page{" "}
                          {a.page ?? "—"}
                          </TraceTitle>
                          <span className="ml-auto inline-flex shrink-0 items-center gap-2">
                          <TraceDescription className="text-xs">
                        <time dateTime={a.createdAt}>
                          {annotationDate(a.createdAt)}
                        </time>
                          </TraceDescription>
                      <DropdownMenu>
                        <DropdownTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon-sm"
                            />
                          }
                          aria-label="Annotation options"
                        >
                          <MoreHorizontal />
                        </DropdownTrigger>
                        <DropdownContent align="end">
                          {annotationActions(a, book).map((action, index) => <MenuItem key={action.label} index={index} {...action} />)}
                          <DropdownSub>
                            <DropdownSubTrigger index={annotationActions(a, book).length} icon={Highlighter} label="Change highlight colour" />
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
                          <MenuItem index={annotationActions(a, book).length + 1} icon={Trash2} label="Delete annotation" destructive onSelect={() => ui.patch({ deleting: a.id })} />
                        </DropdownContent>
                      </DropdownMenu>
                          </span>
                        </TraceLine>
                      </header>
                      <p
                        className="border-l-2 py-1 pl-4 text-base leading-7 text-foreground"
                        style={{ borderColor: annotationColors[a.color] }}
                      >
                        {a.kind === "highlight" ? `“${a.content}”` : a.content}
                      </p>
                      {a.note && (
                        <div className="mt-4 flex items-center gap-3 text-sm leading-[22px] text-muted-foreground">
                          <StickyNote className="size-3.5 shrink-0" />
                          <p>
                            <span className="sr-only">Your note: </span>
                            {a.note}
                          </p>
                        </div>
                      )}


                    </article>
                  ))}
              </Trace>
            </TraceCollapsibleContent>
          </TraceCollapsible>
        ))}
      </Trace>
      {!groups.length && (
        <Card className="mx-auto my-8 max-w-md border border-dashed border-border bg-transparent shadow-none ring-0">
          <CardContent className="py-6 text-center">
            <NotebookPen className="mx-auto mb-4 size-7 text-muted-foreground" />
            <h2 className="text-base font-medium">{ui.query.trim() || selectedBook !== "all" ? "No matching annotations" : "Your thoughts belong here"}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {ui.query.trim() || selectedBook !== "all" ? "Try another search or clear the filters." : `Save notes alongside your ${plural}, then find or export them here.`}
            </p>
            {ui.query.trim() || selectedBook !== "all" ? (
              <Button className="mt-5" variant="secondary" onClick={() => ui.patch({ query: "", book: "all" })}>Clear filters</Button>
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
            ui.patch({ editing: null, query: "", book: details.bookId, expanded: [...new Set([...ui.expanded, details.bookId])] });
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
