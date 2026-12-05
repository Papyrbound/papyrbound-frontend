"use client";

import type { ReactNode, RefObject } from "react";
import { BookOpen, BookmarkPlus, Copy, Eraser, Highlighter, NotebookPen, ArrowLeft, ArrowRight, List, ZoomIn, ZoomOut, RotateCcw, Columns2, MoveHorizontal, Scan, Keyboard, Image, Check, GalleryHorizontalEnd } from "lucide-react";
import { toast } from "sonner";
import { annotationColors, type Annotation } from "@/features/annotations/model/annotation";
import { Tooltip } from "@/shared/ui/tooltip";
import { cn } from "@/shared/lib/utils";
import { useAnnotations } from "@/features/annotations/stores/annotations-store";
import { useLocalUIState } from "@/shared/hooks/use-local-ui-state";
import { ContextMenu, ContextMenuTrigger, ContextMenuContent } from "@/shared/ui/context-menu";
import { DropdownSeparator } from "@/shared/ui/dropdown";
import { MenuItem } from "@/shared/ui/menu-item";
import type { IconComponent } from "@/shared/lib/icon-context";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/shared/ui/dialog";
import { Button } from "@/shared/ui/button";
import { Popover, PopoverContent } from "@/shared/ui/popover";
import { Textarea } from "@/shared/ui/textarea";
import { removeAnnotations } from "@/features/library/model/undo-actions";
import { offerUndo, reportActionError } from "@/shared/lib/undo-toast";
import { readerAnnotation, type ReaderSelection } from "../model/reader-annotation";
import { dictionaryWord } from "../model/dictionary";
import type { ReaderAction } from "../model/reader-shortcuts";
import type { ReaderPreferences } from "../model/reader-preferences";
import { ReaderDictionary } from "./reader-dictionary";

type ReaderMenuActions = { comic: boolean; previous: boolean; next: boolean; preferences: ReaderPreferences; ready: boolean; action: (action: ReaderAction) => void };

export function ReaderContextMenu({ children, triggerRef, bookId, chapter, location, selection, selectionAnchor, marked = [], onSelectionDone, reader, onMenuOpen }: {
  children: ReactNode; triggerRef: RefObject<HTMLDivElement | null>;
  bookId: string; chapter: string; location: NonNullable<Annotation["location"]>; selection?: ReaderSelection;
  /** Where the selected text sits on screen; shows the selection bar above it. */
  selectionAnchor?: DOMRect; onSelectionDone: () => void;
  /** Saved highlights or notes under the click, selection or right-click. */
  marked?: Annotation[];
  reader: ReaderMenuActions;
  onMenuOpen: () => void;
}) {
  const [noteOpen, setNoteOpen] = useLocalUIState(false);
  const [note, setNote] = useLocalUIState("");
  const [passage, setPassage] = useLocalUIState<ReaderSelection>();
  const [point, setPoint] = useLocalUIState<{ x: number; y: number; width?: number; height?: number }>({ x: 0, y: 0 });
  const [lookup, setLookup] = useLocalUIState("");
  const word = dictionaryWord(selection?.quote ?? "");
  function save(bookmark = false, selected = selection, text = "") {
    useAnnotations.getState().setAnnotations((items) => [...items, readerAnnotation({ bookId, chapter, location, selection: selected, note: text, bookmark })]);
    toast.success(bookmark ? "Bookmark saved" : selected ? "Highlight saved" : "Note saved");
  }
  const copy = async () => {
    if (!selection) return;
    try { await navigator.clipboard.writeText(selection.quote); toast.success("Text copied"); }
    catch { toast.error("Text could not be copied. Select it and press Ctrl+C."); }
  };
  const addNote = () => { setPassage(selection); setNote(""); setNoteOpen(true); };
  // Removing takes the highlight and any note on it; the toast can undo it.
  const removal = removalLabel(marked);
  // Recolouring repaints the page at once; the bar stays so you can try another.
  const markedColor = marked.length && marked.every((item) => item.color === marked[0].color) ? marked[0].color : undefined;
  const recolor = (color: Annotation["color"]) => {
    const ids = new Set(marked.map((item) => item.id));
    useAnnotations.getState().setAnnotations((items) => items.map((item) => ids.has(item.id) ? { ...item, color } : item));
  };
  const remove = () => {
    try { offerUndo(removeAnnotations(marked.map((item) => item.id), removal.done)); }
    catch (error) { reportActionError(error); }
  };
  // Each selection action closes the bar once it has run.
  const done = (run: () => void) => () => { run(); onSelectionDone(); };
  return <>
    {/* The selection bar: appears above text you select, with what you'd do
        with a passage. No shield, so the page stays live: a press on the page,
        a scroll or a new selection closes or moves it, and focus stays in the
        text so Ctrl+C still copies. */}
    {!reader.comic && <Popover shield={false} open={!!selectionAnchor && (!!selection || marked.length > 0)} onOpenChange={(open) => { if (!open) onSelectionDone(); }}>
      <PopoverContent
        aria-label="Selection actions"
        anchor={{ getBoundingClientRect: () => selectionAnchor ?? new DOMRect() }}
        side="top"
        sideOffset={8}
        initialFocus={false}
        finalFocus={false}
        className="w-auto flex-row items-center gap-0.5 p-1"
      >
        {/* Clicking a saved highlight (nothing selected) offers only to remove it. */}
        {selection && <>
        <Button size="sm" variant="ghost" leadingIcon={Highlighter} onClick={done(() => save())}>Highlight</Button>
        <Button size="sm" variant="ghost" leadingIcon={NotebookPen} onClick={done(addNote)}>Note</Button>
        </>}
        {marked.length > 0 && <>
          {/* The colours of a saved highlight, its own one ringed. */}
          {selection && <span aria-hidden="true" className="mx-1 h-5 w-px bg-soft-border" />}
          <div role="group" aria-label="Highlight colour" className="flex items-center gap-1.5 px-1.5">
            {(Object.keys(annotationColors) as Annotation["color"][]).map((color) => (
              <Tooltip key={color} content={color.charAt(0).toUpperCase() + color.slice(1)}>
                <button
                  type="button"
                  aria-label={color}
                  aria-pressed={markedColor === color}
                  onClick={() => recolor(color)}
                  className={cn(
                    "size-5 shrink-0 cursor-pointer rounded-full outline-none ring-offset-2 ring-offset-popover transition-shadow duration-80",
                    "shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)] hover:ring-2 hover:ring-foreground/30 focus-visible:ring-2 focus-visible:ring-ring",
                    markedColor === color && "ring-2 ring-foreground hover:ring-foreground",
                  )}
                  style={{ backgroundColor: annotationColors[color] }}
                />
              </Tooltip>
            ))}
          </div>
          <span aria-hidden="true" className="mx-1 h-5 w-px bg-soft-border" />
          <Button size="sm" variant="ghost" leadingIcon={Eraser} onClick={done(remove)}>{removal.label}</Button>
          {selection && <span aria-hidden="true" className="mx-1 h-5 w-px bg-soft-border" />}
        </>}
        {selection && word && <Button size="sm" variant="ghost" leadingIcon={BookOpen} onClick={done(() => {
          // The definition opens beside the word (below it, or above when
          // there's no room), not where the last right-click was.
          if (selectionAnchor) setPoint({ x: selectionAnchor.left, y: selectionAnchor.top, width: selectionAnchor.width, height: selectionAnchor.height });
          setLookup(word);
        })}>Look up</Button>}
        {selection && <Button size="sm" variant="ghost" leadingIcon={Copy} onClick={done(() => void copy())}>Copy</Button>}
      </PopoverContent>
    </Popover>}
    <ContextMenu>
      <ContextMenuTrigger render={<div ref={triggerRef} tabIndex={-1} onContextMenuCapture={(event) => { setPoint({ x: event.clientX, y: event.clientY }); onMenuOpen(); }} />} className="flex min-h-0 min-w-0 flex-1 flex-col outline-none">
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent aria-label="Reading actions" className="w-64">
        {/* Fluid menus number their items in order; "separator" entries split the groups. */}
        {readerMenu(reader, selection, word, {
          lookUp: () => setLookup(word),
          highlight: () => save(),
          addNote,
          bookmark: () => save(true),
          copy: () => void copy(),
          remove: marked.length ? { label: removal.label, onSelect: remove } : undefined,
        }).reduce<{ nodes: ReactNode[]; index: number }>((acc, entry, position) => {
          if (entry === "separator") acc.nodes.push(<DropdownSeparator key={`separator-${position}`} />);
          else acc.nodes.push(<MenuItem key={entry.label} index={acc.index++} {...entry} />);
          return acc;
        }, { nodes: [], index: 0 }).nodes}
      </ContextMenuContent>
    </ContextMenu>
    {lookup && <ReaderDictionary word={lookup} point={point} returnFocus={triggerRef} onClose={() => setLookup("")} />}
    <Dialog open={noteOpen} onOpenChange={setNoteOpen}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogHeader><DialogTitle>Add note</DialogTitle><DialogDescription>{chapter}</DialogDescription></DialogHeader>
        {passage && <blockquote className="max-h-32 overflow-auto border-l-2 border-primary/30 pl-3 text-sm text-muted-foreground">{passage.quote}</blockquote>}
        <Textarea aria-label="Note" placeholder="Add your thoughts…" value={note} onChange={(event) => setNote(event.target.value)} maxLength={5000} autoFocus />
        <DialogFooter>
          <Button variant="ghost" onClick={() => setNoteOpen(false)}>Cancel</Button>
          <Button disabled={!note.trim()} onClick={() => { save(false, passage, note); setNoteOpen(false); }}>Save note</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </>;
}

type ReaderMenuEntry = "separator" | { label: string; icon: IconComponent; onSelect: () => void; disabled?: boolean; checked?: boolean; shortcut?: string };

/** What removing the marked annotations is called, and what the toast says after. */
function removalLabel(marked: Annotation[]) {
  if (marked.length > 1) return { label: "Remove highlights", done: `${marked.length} highlights removed` };
  return marked[0]?.note || marked[0]?.kind === "note"
    ? { label: "Remove note", done: "Note removed" }
    : { label: "Remove highlight", done: "Highlight removed" };
}

function readerMenu(reader: ReaderMenuActions, selection: ReaderSelection | undefined, word: string, run: { lookUp: () => void; highlight: () => void; addNote: () => void; bookmark: () => void; copy: () => void; remove?: { label: string; onSelect: () => void } }): ReaderMenuEntry[] {
  const rtl = reader.comic && reader.preferences.direction === "rtl";
  const comic: ReaderMenuEntry[] = reader.comic ? [
    ...([["width", "Fit width", MoveHorizontal], ["page", "Fit page", Scan], ["original", "Original size", Image]] as const).map(([fit, label, icon]) => ({ label, icon, checked: reader.preferences.fit === fit, shortcut: fit === "original" ? "W" : undefined, onSelect: () => reader.action(`fit-${fit}`) })),
    { label: "Two-page spreads", icon: Columns2, checked: reader.preferences.spread, shortcut: "D", onSelect: () => reader.action("spread") },
    { label: "Read right to left", icon: MoveHorizontal, checked: reader.preferences.direction === "rtl", shortcut: "J", onSelect: () => reader.action("direction") },
    "separator",
    { label: "Zoom in", icon: ZoomIn, shortcut: "+", onSelect: () => reader.action("increase") },
    { label: "Zoom out", icon: ZoomOut, shortcut: "−", onSelect: () => reader.action("decrease") },
    { label: "Reset zoom", icon: RotateCcw, shortcut: "0", onSelect: () => reader.action("reset") },
    "separator",
    { label: "Page previews", icon: GalleryHorizontalEnd, shortcut: "S", onSelect: () => reader.action("previews") },
    "separator",
  ] : [
    { label: "Look up", icon: BookOpen, disabled: !word, onSelect: run.lookUp },
    "separator",
    { label: "Highlight", icon: Highlighter, disabled: !selection, onSelect: run.highlight },
    { label: "Add note", icon: NotebookPen, onSelect: run.addNote },
    ...(run.remove ? [{ label: run.remove.label, icon: Eraser, onSelect: run.remove.onSelect }] : []),
  ];
  return [
    { label: "Previous", icon: ArrowLeft, disabled: !reader.previous, shortcut: rtl ? "→" : "←", onSelect: () => reader.action("previous") },
    { label: "Next", icon: ArrowRight, disabled: !reader.next, shortcut: rtl ? "←" : "→", onSelect: () => reader.action("next") },
    { label: reader.comic ? "Go to page" : "Contents", icon: List, shortcut: "G", onSelect: () => reader.action("contents") },
    "separator",
    ...comic,
    { label: "Bookmark this position", icon: BookmarkPlus, onSelect: run.bookmark },
    "separator",
    ...(reader.comic ? [] : [{ label: "Copy selected text", icon: Copy, disabled: !selection, onSelect: run.copy }]),
    { label: "Finish reading", icon: Check, disabled: !reader.ready, onSelect: () => reader.action("finish") },
    { label: "Keyboard shortcuts", icon: Keyboard, shortcut: "?", onSelect: () => reader.action("help") },
  ];
}
