"use client";

import type { ReactNode, RefObject } from "react";
import { BookOpen, BookmarkPlus, Copy, Highlighter, NotebookPen, ArrowLeft, ArrowRight, List, ZoomIn, ZoomOut, RotateCcw, Columns2, MoveHorizontal, Scan, Keyboard, Image, Check, GalleryHorizontalEnd } from "lucide-react";
import { toast } from "sonner";
import type { Annotation } from "@/features/annotations/model/annotation";
import { useAnnotations } from "@/features/annotations/stores/annotations-store";
import { useLocalUIState } from "@/shared/hooks/use-local-ui-state";
import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, ContextMenuSeparator } from "@/shared/ui/context-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/shared/ui/dialog";
import { Button } from "@/shared/ui/button";
import { Textarea } from "@/shared/ui/textarea";
import { readerAnnotation, type ReaderSelection } from "../model/reader-annotation";
import { dictionaryWord } from "../model/dictionary";
import type { ReaderAction } from "../model/reader-shortcuts";
import type { ReaderPreferences } from "../model/reader-preferences";
import { DropdownMenuShortcut } from "@/shared/ui/dropdown-menu";
import { ReaderDictionary } from "./reader-dictionary";

export function ReaderContextMenu({ children, triggerRef, bookId, chapter, location, selection, reader, onMenuOpen }: {
  children: ReactNode; triggerRef: RefObject<HTMLDivElement | null>;
  bookId: string; chapter: string; location: NonNullable<Annotation["location"]>; selection?: ReaderSelection;
  reader: { comic: boolean; previous: boolean; next: boolean; preferences: ReaderPreferences; ready: boolean; action: (action: ReaderAction) => void };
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
      <ContextMenuTrigger ref={triggerRef} tabIndex={-1} onContextMenuCapture={(event) => { setPoint({ x: event.clientX, y: event.clientY }); onMenuOpen(); }} className="flex min-h-0 min-w-0 flex-1 flex-col outline-none">
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent aria-label="Reading actions" className="w-64">
        <ContextMenuItem disabled={!reader.previous} onClick={() => reader.action("previous")}><ArrowLeft />Previous<DropdownMenuShortcut>{reader.comic && reader.preferences.direction === "rtl" ? "→" : "←"}</DropdownMenuShortcut></ContextMenuItem>
        <ContextMenuItem disabled={!reader.next} onClick={() => reader.action("next")}><ArrowRight />Next<DropdownMenuShortcut>{reader.comic && reader.preferences.direction === "rtl" ? "←" : "→"}</DropdownMenuShortcut></ContextMenuItem>
        <ContextMenuItem onClick={() => reader.action("contents")}><List />{reader.comic ? "Go to page" : "Contents"}<DropdownMenuShortcut>G</DropdownMenuShortcut></ContextMenuItem>
        <ContextMenuSeparator />
        {reader.comic && <>
          {([ ["width", "Fit width", MoveHorizontal], ["page", "Fit page", Scan], ["original", "Original size", Image] ] as const).map(([fit, label, Icon]) => <ContextMenuItem key={fit} onClick={() => reader.action(`fit-${fit}`)}><Icon />{label}{reader.preferences.fit === fit && <Check className="ml-auto size-3" />}{fit === "original" && <DropdownMenuShortcut>W</DropdownMenuShortcut>}</ContextMenuItem>)}
          <ContextMenuItem onClick={() => reader.action("spread")}><Columns2 />Two-page spreads{reader.preferences.spread && <Check className="ml-auto size-3" />}<DropdownMenuShortcut>D</DropdownMenuShortcut></ContextMenuItem>
          <ContextMenuItem onClick={() => reader.action("direction")}><MoveHorizontal />Read right to left{reader.preferences.direction === "rtl" && <Check className="ml-auto size-3" />}<DropdownMenuShortcut>J</DropdownMenuShortcut></ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem onClick={() => reader.action("increase")}><ZoomIn />Zoom in<DropdownMenuShortcut>+</DropdownMenuShortcut></ContextMenuItem>
          <ContextMenuItem onClick={() => reader.action("decrease")}><ZoomOut />Zoom out<DropdownMenuShortcut>−</DropdownMenuShortcut></ContextMenuItem>
          <ContextMenuItem onClick={() => reader.action("reset")}><RotateCcw />Reset zoom<DropdownMenuShortcut>0</DropdownMenuShortcut></ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem onClick={() => reader.action("previews")}><GalleryHorizontalEnd />Page previews<DropdownMenuShortcut>S</DropdownMenuShortcut></ContextMenuItem>
          <ContextMenuSeparator />
        </>}
        {!reader.comic && <><ContextMenuItem disabled={!word} onClick={() => setLookup(word)}><BookOpen />Look up</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem disabled={!selection} onClick={() => save()}><Highlighter />Highlight</ContextMenuItem></>}
        {!reader.comic && <ContextMenuItem onClick={() => { setPassage(selection); setNote(""); setNoteOpen(true); }}><NotebookPen />Add note</ContextMenuItem>}
        <ContextMenuItem onClick={() => save(true)}><BookmarkPlus />Bookmark this position</ContextMenuItem>
        <ContextMenuSeparator />
        {!reader.comic && <ContextMenuItem disabled={!selection} onClick={async () => {
          if (!selection) return;
          try { await navigator.clipboard.writeText(selection.quote); toast.success("Text copied"); }
          catch { toast.error("Text could not be copied. Select it and press Ctrl+C."); }
        }}><Copy />Copy selected text</ContextMenuItem>}
        <ContextMenuItem disabled={!reader.ready} onClick={() => reader.action("finish")}><Check />Finish reading</ContextMenuItem>
        <ContextMenuItem onClick={() => reader.action("help")}><Keyboard />Keyboard shortcuts<DropdownMenuShortcut>?</DropdownMenuShortcut></ContextMenuItem>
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
