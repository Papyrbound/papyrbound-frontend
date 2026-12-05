"use client";

import type { ReactNode, RefObject } from "react";
import { BookOpen, BookmarkPlus, Copy, Highlighter, NotebookPen, ArrowLeft, ArrowRight, List, ZoomIn, ZoomOut, RotateCcw, Columns2, MoveHorizontal, Scan, Keyboard, Image, Check, GalleryHorizontalEnd } from "lucide-react";
import { toast } from "sonner";
import type { Annotation } from "@/features/annotations/model/annotation";
import { useAnnotations } from "@/features/annotations/stores/annotations-store";
import { useLocalUIState } from "@/shared/hooks/use-local-ui-state";
import { ContextMenu, ContextMenuTrigger, ContextMenuContent } from "@/shared/ui/context-menu";
import { DropdownSeparator } from "@/shared/ui/dropdown";
import { MenuItem } from "@/shared/ui/menu-item";
import type { IconComponent } from "@/shared/lib/icon-context";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/shared/ui/dialog";
import { Button } from "@/shared/ui/button";
import { Textarea } from "@/shared/ui/textarea";
import { readerAnnotation, type ReaderSelection } from "../model/reader-annotation";
import { dictionaryWord } from "../model/dictionary";
import type { ReaderAction } from "../model/reader-shortcuts";
import type { ReaderPreferences } from "../model/reader-preferences";
import { ReaderDictionary } from "./reader-dictionary";

type ReaderMenuActions = { comic: boolean; previous: boolean; next: boolean; preferences: ReaderPreferences; ready: boolean; action: (action: ReaderAction) => void };

export function ReaderContextMenu({ children, triggerRef, bookId, chapter, location, selection, reader, onMenuOpen }: {
  children: ReactNode; triggerRef: RefObject<HTMLDivElement | null>;
  bookId: string; chapter: string; location: NonNullable<Annotation["location"]>; selection?: ReaderSelection;
  reader: ReaderMenuActions;
  onMenuOpen: () => void;
}) {
  const [noteOpen, setNoteOpen] = useLocalUIState(false);
  const [note, setNote] = useLocalUIState("");
  const [passage, setPassage] = useLocalUIState<ReaderSelection>();
  const [point, setPoint] = useLocalUIState({ x: 0, y: 0 });
  const [lookup, setLookup] = useLocalUIState("");
  const word = dictionaryWord(selection?.quote ?? "");
  function save(bookmark = false, selected = selection, text = "") {
    useAnnotations.getState().setAnnotations((items) => [...items, readerAnnotation({ bookId, chapter, location, selection: selected, note: text, bookmark })]);
    toast.success(bookmark ? "Bookmark saved" : selected ? "Highlight saved" : "Note saved");
  }
  return <>
    <ContextMenu>
      <ContextMenuTrigger render={<div ref={triggerRef} tabIndex={-1} onContextMenuCapture={(event) => { setPoint({ x: event.clientX, y: event.clientY }); onMenuOpen(); }} />} className="flex min-h-0 min-w-0 flex-1 flex-col outline-none">
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent aria-label="Reading actions" className="w-64">
        {/* Fluid menus number their items in order; "separator" entries split the groups. */}
        {readerMenu(reader, selection, word, {
          lookUp: () => setLookup(word),
          highlight: () => save(),
          addNote: () => { setPassage(selection); setNote(""); setNoteOpen(true); },
          bookmark: () => save(true),
          copy: async () => {
            if (!selection) return;
            try { await navigator.clipboard.writeText(selection.quote); toast.success("Text copied"); }
            catch { toast.error("Text could not be copied. Select it and press Ctrl+C."); }
          },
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

function readerMenu(reader: ReaderMenuActions, selection: ReaderSelection | undefined, word: string, run: { lookUp: () => void; highlight: () => void; addNote: () => void; bookmark: () => void; copy: () => void }): ReaderMenuEntry[] {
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
