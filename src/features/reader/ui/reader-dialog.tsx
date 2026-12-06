"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";
import { Minus, Plus, X, GalleryHorizontalEnd, LoaderCircle, Maximize2, Minimize2 } from "lucide-react";
import type { SampleBook } from "@/features/home/model/sample-books";
import { getImportedFile } from "@/features/library/model/import-storage";
import { demoFile } from "@/features/library/model/demo-data";
import { useReadingLists } from "@/features/reading-lists/stores/reading-lists-store";
import { useSettingsUI } from "@/features/profile/stores/settings-ui-store";
import { useLocalUIState } from "@/shared/hooks/use-local-ui-state";
import { Button } from "@/shared/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from "@/shared/ui/dialog";
import { Tooltip } from "@/shared/ui/tooltip";
import { readerSurface } from "../model/reader-preferences";
import { readerViewport, scrollReaderOffset, measureReaderSpread, revealReaderNode } from "../model/reader-viewport";
import { readerChapterHtml } from "../model/reader-document";
import { openReaderArchive, openStoredComic, resolveReaderPath, type ReaderArchive } from "../model/reader-archive";
import { activeReadingInterval, readingProgress, type ReadingPosition } from "../model/reading-state";
import { markPassage, selectionLocation } from "../model/text-location";
import { ReaderContextMenu } from "./reader-context-menu";
import { ReaderContents } from "./reader-contents";
import { ReaderAnnotations } from "./reader-annotations";
import { ReaderSearch } from "./reader-search";
import { ReaderAppearance, ReaderShortcutHelp } from "./reader-appearance";
import { readerKeyAction, readerPageScroll, type ReaderAction } from "../model/reader-shortcuts";
import { ComicPageDrawer } from "./comic-page-drawer";
import { ComicCanvas } from "./comic-canvas";
import { comicPages } from "../model/comic-pages";
import { useAnnotations } from "@/features/annotations/stores/annotations-store";
import { annotationColors, type Annotation } from "@/features/annotations/model/annotation";
import { useWorkspace } from "@/app-shell/workspace-store";

export function ReaderDialog({ book, onClose }: { book: SampleBook; onClose: () => void }) {
  const [archive, setArchive] = useLocalUIState<ReaderArchive | null>(null);
  const [error, setError] = useLocalUIState("");
  const [fullView, setFullView] = useLocalUIState(false);
  const toggleFullView = useCallback(() => setFullView((expanded) => !expanded), [setFullView]);
  const controlsHidden = fullView;
  const kind = book.kind ?? "books";
  const page = useSettingsUI(state => state.page);
  const preferences = useSettingsUI(state => state.reader);
  const surface = readerSurface(kind === "books" ? page : "Dark", preferences);
  const chromeStyle = { backgroundColor: kind === "comics" ? "var(--color-reader-canvas)" : surface.background, color: surface.foreground, "--foreground": surface.foreground, "--muted-foreground": surface.muted, "--hover": `color-mix(in srgb, ${surface.foreground} 10%, transparent)` } as CSSProperties;
  const id = book.id;
  const sample = demoFile(book);
  const imported = !!book.sourceId || !!sample;
  useEffect(() => {
    if (!imported) return;
    let active = true;
    let owned: ReaderArchive | undefined;
    void (async () => {
      // A demo title reads its bundled sample file.
      if (sample) {
        const response = await fetch(sample);
        if (!response.ok) throw new Error("The demo file could not be loaded.");
        owned = await openReaderArchive(new File([await response.blob()], sample.split("/").pop()!), kind);
      }
      if (!owned && kind === "comics") owned = await openStoredComic(id);
      if (!owned) {
        const file = await getImportedFile(id);
        if (!file) throw new Error("The original file is unavailable on this device. Restore a backup containing this title to read it again.");
        owned = await openReaderArchive(file, kind);
      }
      if (active) setArchive(owned); else owned.destroy();
    })().catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "This file could not be opened."); });
    return () => { active = false; owned?.destroy(); };
  }, [id, imported, sample, kind, setArchive, setError]);
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
    <DialogContent showCloseButton={false} className={`grid min-w-0 max-w-none grid-rows-[minmax(0,1fr)] gap-0 overflow-hidden border-0 p-0 transition-[width,height,border-radius] duration-200 sm:max-w-none ${fullView ? "h-dvh w-dvw rounded-none" : "h-[min(90dvh,960px)] w-[min(94dvw,1500px)] rounded-dialog ring-1 ring-soft-border"}`} data-reader-open="true" data-reader-full-view={fullView ? "true" : "false"} style={{ backgroundColor: chromeStyle.backgroundColor }}>
      <div className="absolute right-2 top-1 z-10 flex gap-1 rounded-control" style={chromeStyle}>
        {archive && <Tooltip content={`${fullView ? "Exit" : "Enter"} full view (Ctrl+Shift+F)`}><Button size="icon-sm" variant="ghost" aria-label={fullView ? "Exit full view" : "Enter full view"} aria-pressed={fullView} onClick={toggleFullView}>{fullView ? <Minimize2 /> : <Maximize2 />}</Button></Tooltip>}
        <Tooltip content="Close reader (Esc)"><DialogClose render={<Button size="icon-sm" variant="ghost" aria-label="Close" />}><X /></DialogClose></Tooltip>
      </div>
      <DialogHeader className="sr-only"><DialogTitle>{book.title}</DialogTitle><DialogDescription>{book.author} · {book.format ?? (kind === "comics" ? "CBZ" : "EPUB")}</DialogDescription></DialogHeader>
      {!imported ? <div className="flex flex-col items-center justify-center gap-4 p-8 text-center"><h2 className="font-medium">Import a file to start reading</h2><p className="max-w-sm text-sm text-muted-foreground">This sample title has no reading file. Import your own EPUB books or CBZ comics from the library.</p><Button variant="tertiary" onClick={onClose}>Back to library</Button></div>
        : error ? <div role="alert" className="flex flex-col items-center justify-center gap-4 p-8 text-center"><p className="max-w-md text-sm text-muted-foreground">{error}</p><Button variant="tertiary" onClick={onClose}>Close reader</Button></div>
          : archive ? <ReaderView book={book} archive={archive} onClose={onClose} controlsHidden={controlsHidden} toggleControls={toggleFullView} />
            : <p role="status" className="flex items-center justify-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Opening your file…</p>}
    </DialogContent>
  </Dialog>;
}

function ReaderView({ book, archive, onClose, controlsHidden, toggleControls }: { book: SampleBook; archive: ReaderArchive; onClose: () => void; controlsHidden: boolean; toggleControls: () => void }) {
  const ui = useSettingsUI();
  const surface = readerSurface(archive.kind === "books" ? ui.page : "Dark", ui.reader);
  const chromeStyle = { backgroundColor: archive.kind === "comics" ? "var(--color-reader-canvas)" : surface.background, color: surface.foreground, "--foreground": surface.foreground, "--muted-foreground": surface.muted, "--hover": `color-mix(in srgb, ${surface.foreground} 10%, transparent)` } as CSSProperties;
  const annotations = useAnnotations((state) => state.annotations);
  const [initialLocation] = useLocalUIState(() => useWorkspace.getState().readerLocation);
  const pendingPassage = useRef(initialLocation);
  const [selection, setSelection] = useLocalUIState<{ start: number; end: number; quote: string }>();
  const [selectionAnchor, setSelectionAnchor] = useLocalUIState<DOMRect>();
  /** Saved highlights or notes under the click, selection or right-click. */
  const [markedIds, setMarkedIds] = useLocalUIState<string[]>([]);
  const marked = annotations.filter((item) => markedIds.includes(item.id));
  const storageError = useReadingLists((state) => state.storageError);
  const readingSeconds = useReadingLists((state) => state.reading.sessions.reduce((sum, session) => session.bookId === book.id ? sum + session.seconds : sum, 0));
  const [saved] = useLocalUIState(() => ui.resume ? useReadingLists.getState().reading.positions[book.id] : undefined);
  const [index, setIndex] = useLocalUIState(Math.min(initialLocation?.index ?? saved?.index ?? 0, archive.entries.length - 1));
  const { fontSize, zoom } = ui.reader;
  const setZoom = (zoom: number) => ui.patch({ reader: { ...ui.reader, zoom } });
  const [previewsOpen, setPreviewsOpen] = useLocalUIState(false);
  const previewsTrigger = useRef<HTMLButtonElement>(null);
  const closePreviews = () => { setPreviewsOpen(false); previewsTrigger.current?.focus(); };
  const [tool, setTool] = useLocalUIState<"contents" | "annotations" | "bookmarks" | "search" | "appearance" | "help" | null>(null);
  const [source, setSource] = useLocalUIState("");
  const [error, setError] = useLocalUIState("");
  const [ready, setReady] = useLocalUIState(false);
  const [chapterPages, setChapterPages] = useLocalUIState({ page: 1, end: 1, total: 1 });
  const [progress, setProgress] = useLocalUIState(saved?.progress ?? 0);
  const [offset, setOffset] = useLocalUIState(initialLocation?.offset ?? saved?.offset ?? 0);
  const frame = useRef<HTMLIFrameElement>(null);
  const contextTrigger = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const restoreOffset = useRef(initialLocation?.offset ?? saved?.offset ?? 0);
  const pendingFragment = useRef("");
  const current = useRef<Omit<ReadingPosition, "updatedAt"> | null>(null);
  const pendingSave = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cleanFrame = useRef<(() => void) | null>(null);
  const lastInteraction = useRef(0);
  const sessionId = useRef<string | null>(null);
  const visited = useRef(new Set<string>());
  const pendingPages = useRef(0);
  const touch = useCallback(() => { lastInteraction.current = Date.now(); }, []);
  const entry = archive.entries[index];
  const chapterLabel = `Chapter ${index + 1}`;
  const spread = archive.kind === "comics" && ui.reader.spread;
  const group = comicPages(index, archive.entries.length, spread);
  const previousIndex = archive.kind === "comics" ? group.previous : index - 1;
  const nextIndex = archive.kind === "comics" ? group.next : index + 1 < archive.entries.length ? index + 1 : -1;
  const persist = useCallback(() => {
    if (pendingSave.current) clearTimeout(pendingSave.current);
    pendingSave.current = null;
    if (current.current) useReadingLists.getState().savePosition(book.id, current.current);
  }, [book.id]);
  const observe = useCallback((position: number, offset: number) => {
    const bounded = Math.max(0, Math.min(1, offset));
    setOffset(bounded);
    restoreOffset.current = bounded;
    const page = `${position}:${Math.floor(bounded * Math.max(0, archive.entries[position].pages - 1))}`;
    if (!visited.current.has(page)) { visited.current.add(page); pendingPages.current += 1; }
    const visiblePages = comicPages(position, archive.entries.length, spread).pages;
    if (archive.kind === "comics") for (const visible of visiblePages) {
      const key = `${visible}:0`;
      if (!visited.current.has(key)) { visited.current.add(key); pendingPages.current++; }
    }
    const nextProgress = readingProgress(archive.entries.map((item) => item.pages), archive.kind === "comics" ? visiblePages.at(-1)! : position, archive.kind === "comics" ? 1 : bounded);
    if (current.current?.progress !== nextProgress) setProgress(nextProgress);
    current.current = { index: position, total: archive.entries.length, offset: bounded, progress: nextProgress };
    if (pendingSave.current) clearTimeout(pendingSave.current);
    pendingSave.current = setTimeout(persist, 500);
  }, [archive, persist, setProgress, setOffset, spread]);
  const navigate = useCallback((position: number, offset = 0, fragment = "") => {
    if (position < 0 || position >= archive.entries.length) return;
    persist(); touch(); setReady(false); setError(""); setSelection(undefined); setSelectionAnchor(undefined); setMarkedIds([]); setOffset(offset); pendingFragment.current = fragment; restoreOffset.current = offset; setIndex(position);
  }, [archive.entries.length, persist, setIndex, setReady, setError, setSelection, setSelectionAnchor, setMarkedIds, setOffset, touch]);
  useEffect(() => () => { cleanFrame.current?.(); persist(); }, [persist]);
  useEffect(() => {
    if (archive.kind === "comics") return;
    setReady(false); setError("");
    try { setSource(readerChapterHtml(archive, index, { page: ui.page, font: ui.font, spacing: ui.spacing, fontSize, measure: ui.reader.measure, margins: ui.reader.margins, layout: ui.reader.layout, readingWidth: ui.reader.readingWidth, customBackground: ui.reader.customBackground, customForeground: ui.reader.customForeground })); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "This chapter could not be displayed."); }
  }, [archive, index, ui.page, ui.font, ui.spacing, fontSize, ui.reader.measure, ui.reader.margins, ui.reader.layout, ui.reader.readingWidth, ui.reader.customBackground, ui.reader.customForeground, setReady, setSource, setError]);

  // Flush on close, blur, backgrounding, and before the next local day begins.
  useEffect(() => {
    if (!ready) return;
    sessionId.current ??= crypto.randomUUID();
    let previous = Date.now();
    const foreground = () => document.visibilityState === "visible" && document.hasFocus() && !!root.current?.closest('[role="dialog"]')?.contains(document.activeElement);
    let active = foreground();
    const sample = (flush = false) => {
      const now = Date.now();
      const parts = activeReadingInterval(previous, now, lastInteraction.current, active && (flush || foreground()));
      previous = now;
      for (const [partIndex, part] of parts.entries()) {
        const pages = partIndex === parts.length - 1 ? pendingPages.current : 0;
        if (part.seconds >= 0.25) {
          useReadingLists.getState().recordReading(book.id, sessionId.current!, part.date, part.seconds, pages);
          if (pages) pendingPages.current = 0;
        }
      }
    };
    const focusChanged = () => { sample(true); active = foreground(); };
    const leave = () => sample(true);
    const timer = window.setInterval(sample, 5000);
    window.addEventListener("focus", focusChanged); window.addEventListener("blur", focusChanged);
    document.addEventListener("focusin", focusChanged); document.addEventListener("visibilitychange", focusChanged);
    window.addEventListener("pagehide", leave);
    return () => {
      sample(true); window.clearInterval(timer);
      window.removeEventListener("focus", focusChanged); window.removeEventListener("blur", focusChanged);
      document.removeEventListener("focusin", focusChanged); document.removeEventListener("visibilitychange", focusChanged);
      window.removeEventListener("pagehide", leave);
    };
  }, [ready, book.id]);

  const scrollPage = (direction: -1 | 1) => {
    const win = frame.current?.contentWindow;
    const doc = frame.current?.contentDocument;
    const node = scroller.current;
    const view = doc && win ? readerViewport(doc, win) : undefined;
    const top = view?.position ?? node?.scrollTop ?? 0;
    const height = view?.extent ?? node?.scrollHeight ?? 0;
    const viewport = view?.size ?? node?.clientHeight ?? 0;
    const target = view?.node ? (direction > 0 ? top >= view.max - 2 : top <= 2) ? undefined : Math.max(0, Math.min(view.max, (Math.round(top / view.step) + direction) * view.step)) : readerPageScroll(top, height, viewport, direction);
    if (target !== undefined) {
      if (view?.node) view.node.scrollLeft = target;
      else if (doc && win) win.scrollTo(0, target); else node?.scrollTo(0, target);
    } else {
      const next = direction > 0 ? nextIndex : previousIndex;
      if (next >= 0) navigate(next, direction > 0 ? 0 : 1);
    }
  };
  const scrollEdge = (end: boolean) => {
    const win = frame.current?.contentWindow;
    const doc = frame.current?.contentDocument;
    if (win && doc) scrollReaderOffset(doc, win, end ? 1 : 0);
    else scroller.current?.scrollTo(0, end ? scroller.current.scrollHeight : 0);
  };
  const action = (command: ReaderAction) => {
    touch();
    const state = useSettingsUI.getState();
    const patch = (value: Partial<typeof state.reader>) => state.patch({ reader: { ...state.reader, ...value } });
    const openTool = (value: typeof tool) => { if (controlsHidden) toggleControls(); setTool(value); };
    switch (command) {
      case "next": case "previous": {
        const direction = command === "next" ? 1 : -1;
        if (archive.kind === "books") scrollPage(direction);
        else { const next = direction > 0 ? nextIndex : previousIndex; if (next >= 0) navigate(next); }
        break;
      }
      case "page-down": scrollPage(1); break;
      case "page-up": scrollPage(-1); break;
      case "scroll-down": case "scroll-up": {
        const amount = command === "scroll-down" ? 48 : -48;
        if (ui.reader.layout && ui.reader.layout !== "scroll" && archive.kind === "books") scrollPage(amount > 0 ? 1 : -1);
        else if (frame.current?.contentWindow) frame.current.contentWindow.scrollBy(0, amount);
        else scroller.current?.scrollBy(0, amount);
        break;
      }
      case "start": scrollEdge(false); break;
      case "end": scrollEdge(true); break;
      case "first": case "last": {
        const next = command === "first" ? 0 : archive.entries.length - 1;
        if (next === index) scrollEdge(command === "last"); else navigate(next, command === "last" ? 1 : 0);
        break;
      }
      case "finish":
        if (ready) {
          if (pendingSave.current) clearTimeout(pendingSave.current);
          current.current = { index, total: archive.entries.length, offset: restoreOffset.current, progress: 100 };
          persist(); onClose();
        }
        break;
      case "focus": setTool(null); setPreviewsOpen(false); toggleControls(); break;
      case "previews": if (archive.kind === "comics") { setTool(null); if (controlsHidden) toggleControls(); setPreviewsOpen(open => !open); } break;
      case "search": openTool(archive.kind === "books" ? "search" : "contents"); break;
      case "annotations": if (archive.kind === "books") openTool(command); break;
      case "contents": case "bookmarks": case "help": openTool(command); break;
      case "increase": case "decrease": case "reset": {
        const step = command === "increase" ? 1 : -1;
        if (archive.kind === "comics") patch({ zoom: command === "reset" ? 1 : Math.max(0.5, Math.min(2, state.reader.zoom + step * 0.25)) });
        else patch({ fontSize: command === "reset" ? 20 : Math.max(14, Math.min(32, state.reader.fontSize + step * 2)) });
        break;
      }
      case "fit-width": case "fit-page": case "fit-original": patch({ fit: command === "fit-width" ? "width" : command === "fit-page" ? "page" : "original", zoom: 1 }); break;
      case "spread": patch({ spread: !state.reader.spread }); break;
      case "direction": patch({ direction: state.reader.direction === "rtl" ? "ltr" : "rtl" }); break;
    }
  };
  const keyboard = (event: KeyboardEvent) => {

    const target = event.target as Element | null;
    const dialog = root.current?.closest('[role="dialog"]');
    const blocked = Array.from(document.querySelectorAll('[role="menu"],[role="listbox"],[data-slot="popover-content"],[role="dialog"]')).some(node => node !== dialog && node.getClientRects().length > 0);
    if (event.key === "Escape") {
      if (previewsOpen && !blocked) { event.preventDefault(); event.stopPropagation(); closePreviews(); }
      return; // Shared overlays dismiss the topmost surface first.
    }
    const command = readerKeyAction(event, { kind: archive.kind, rtl: ui.reader.direction === "rtl", blocked,
      editable: !!target?.closest?.('input,textarea,select,[contenteditable="true"],[role="textbox"],[role="combobox"],[role="slider"],[role="tablist"]'),
      button: !!target?.closest?.('button,[role="button"]') });
    if (command) { event.preventDefault(); event.stopPropagation(); action(command); }
  };
  const keyboardRef = useRef(keyboard);
  useLayoutEffect(() => { keyboardRef.current = keyboard; });
  useEffect(() => {
    const handle = (event: KeyboardEvent) => keyboardRef.current(event);
    window.addEventListener("keydown", handle, true);
    return () => window.removeEventListener("keydown", handle, true);
  }, []);

  const applyAnnotations = useCallback((document: Document) => {
    for (const mark of document.querySelectorAll("mark[data-annotation-id]")) mark.replaceWith(...mark.childNodes);
    document.body.normalize();
    for (const item of annotations) {
      const location = item.location;
      if (item.bookId === book.id && location?.path === entry.path && location.start !== undefined && location.end !== undefined) {
        markPassage(document.body, location.start, location.end, annotationColors[item.color], item.id);
      }
    }
  }, [annotations, book.id, entry.path]);
  useEffect(() => {
    const document = frame.current?.contentDocument;
    if (document?.documentElement.getAttribute("data-reader-path") === entry.path) applyAnnotations(document);
  }, [applyAnnotations, entry.path]);

  function loadFrame() {
    cleanFrame.current?.();
    const document = frame.current?.contentDocument;
    const window = frame.current?.contentWindow;
    if (!document || !window) { setError("This chapter could not be displayed."); return; }
    if (document.documentElement.getAttribute("data-reader-path") !== entry.path) return;
    applyAnnotations(document);
    const captureSelection = () => setSelection(selectionLocation(document.body, window.getSelection()));
    // A rect inside the frame, in the parent's coordinates (the frame can be scaled).
    const toParent = (rect: DOMRect) => {
      const node = frame.current!;
      const box = node.getBoundingClientRect();
      const scale = box.width / node.clientWidth;
      return new DOMRect(box.left + rect.left * scale, box.top + rect.top * scale, rect.width * scale, rect.height * scale);
    };
    // The saved highlight a press landed on, if any.
    const markAt = (target: EventTarget | null) =>
      (target as Element | null)?.closest?.("mark[data-annotation-id]")?.getAttribute("data-annotation-id") ?? undefined;
    // Saved highlights and notes that share any text with a selection.
    const overlapping = (start: number, end: number) => useAnnotations.getState().annotations
      .filter((item) => item.bookId === book.id && !item.bookmark && item.location?.path === entry.path &&
        item.location.start !== undefined && item.location.end !== undefined && item.location.start < end && item.location.end > start)
      .map((item) => item.id);
    let pressedMark: string | undefined;
    // The selection bar sits over the selected text. With nothing selected, a
    // click on a saved highlight shows the bar over that highlight instead, to
    // remove it; anywhere else hides the bar.
    const placeSelectionBar = () => {
      const selected = window.getSelection();
      if (!frame.current) return;
      if (!selected?.rangeCount || selected.isCollapsed || !selected.toString().trim()) {
        const pieces = pressedMark ? [...document.querySelectorAll<HTMLElement>(`mark[data-annotation-id="${CSS.escape(pressedMark)}"]`)] : [];
        if (!pieces.length) { setSelectionAnchor(undefined); setMarkedIds([]); return; }
        const rects = pieces.map((piece) => piece.getBoundingClientRect());
        const left = Math.min(...rects.map((r) => r.left)), top = Math.min(...rects.map((r) => r.top));
        setMarkedIds([pressedMark!]);
        setSelectionAnchor(toParent(new DOMRect(left, top, Math.max(...rects.map((r) => r.right)) - left, Math.max(...rects.map((r) => r.bottom)) - top)));
        return;
      }
      const location = selectionLocation(document.body, selected);
      setMarkedIds(location ? overlapping(location.start, location.end) : []);
      setSelectionAnchor(toParent(selected.getRangeAt(0).getBoundingClientRect()));
    };
    // After the press ends, once the browser has settled the selection
    // (a click on selected text collapses it only after mouseup).
    const selectionEnded = (event: MouseEvent | KeyboardEvent) => {
      if ("button" in event ? event.button !== 0 : !event.shiftKey) return;
      pressedMark = "button" in event ? markAt(event.target) : undefined;
      setTimeout(placeSelectionBar, 0);
    };
    const hideSelectionBar = () => setSelectionAnchor(undefined);
    // Native events stop at the iframe boundary. Forward presses onto the frame
    // element so shared menus/popovers receive their normal outside-press events.
    const bridgePress = (event: MouseEvent) => {
      const node = frame.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const options = { bubbles: true, cancelable: true, button: event.button, buttons: event.buttons,
        clientX: rect.left + event.clientX * rect.width / node.clientWidth,
        clientY: rect.top + event.clientY * rect.height / node.clientHeight };
      node.dispatchEvent(event.type.startsWith("pointer")
        ? new PointerEvent(event.type, { ...options, pointerType: "pointerType" in event ? String(event.pointerType) : "mouse" })
        : new MouseEvent(event.type, options));
    };
    const pressEvents = ["pointerdown", "pointerup", "mousedown", "mouseup", "click"] as const;
    for (const type of pressEvents) document.addEventListener(type, bridgePress);

    // Events inside the scriptless EPUB frame do not bubble to the React tree.
    // Translate its pointer position into the parent viewport for shadcn's menu.
    const contextMenu = (event: MouseEvent | KeyboardEvent) => {
      event.preventDefault();
      captureSelection(); touch(); hideSelectionBar();
      // Right-clicking a saved highlight, or selected text over one, offers to remove it.
      const pressed = markAt(event.target);
      const location = selectionLocation(document.body, window.getSelection());
      setMarkedIds(pressed ? [pressed] : location ? overlapping(location.start, location.end) : []);
      const rect = frame.current?.getBoundingClientRect();
      if (!rect || !contextTrigger.current) return;
      const range = window.getSelection()?.rangeCount ? window.getSelection()!.getRangeAt(0).getBoundingClientRect() : undefined;
      const point = "clientX" in event && (event.clientX || event.clientY)
        ? { x: event.clientX, y: event.clientY }
        : { x: Math.max(16, range?.left ?? 24), y: Math.max(16, Math.min(window.innerHeight - 16, range?.bottom ?? 24)) };
      contextTrigger.current.dispatchEvent(new MouseEvent("contextmenu", {
        bubbles: true, cancelable: true, button: 2,
        clientX: rect.left + point.x * rect.width / frame.current!.clientWidth,
        clientY: rect.top + point.y * rect.height / frame.current!.clientHeight,
      }));
    };
    const frameKeyboard = (event: KeyboardEvent) => {
      if (event.key === "ContextMenu" || event.shiftKey && event.key === "F10") { contextMenu(event); return; }
      if (event.key === "Escape") {
        event.preventDefault();
        frame.current?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
        return;
      }
      keyboardRef.current(event);
    };
    const offset = restoreOffset.current;
    const scroll = () => {
      touch(); hideSelectionBar();
      const view = readerViewport(document, window);
      setChapterPages({ page: (view.page - 1) * view.columns + 1, end: Math.min(view.physicalTotal, view.page * view.columns), total: view.physicalTotal });
      observe(index, view.offset);
    };
    const click = (event: MouseEvent) => {
      touch();
      const anchor = (event.target as Element)?.closest?.("a");
      if (!anchor) return;
      event.preventDefault();
      const href = anchor.getAttribute("data-reader-href");
      const target = href && resolveReaderPath(entry.path, href);
      if (!target) return;
      const next = archive.entries.findIndex((item) => item.path === target.path);
      if (next !== index) { if (next >= 0) navigate(next, 0, target.fragment); return; }
      let fragment = target.fragment;
      try { fragment = decodeURIComponent(fragment); } catch { /* Keep the original ID. */ }
      revealReaderNode(document.getElementById(fragment), document, window);
    };
    measureReaderSpread(document, window);
    scrollReaderOffset(document, window, offset);
    const passage = pendingPassage.current;
    if (passage?.path === entry.path) {
      pendingPassage.current = undefined;
      if (passage.start !== undefined && passage.end !== undefined) revealReaderNode(markPassage(document.body, passage.start, passage.end, "#eee0a6"), document, window);
    }
    if (pendingFragment.current) {
      let fragment = pendingFragment.current;
      pendingFragment.current = "";
      try { fragment = decodeURIComponent(fragment); } catch { /* Keep the original ID. */ }
      revealReaderNode(document.getElementById(fragment), document, window);
    }
    scroll(); touch(); setReady(true);
    let alive = true;
    const refresh = () => { if (!alive) return; measureReaderSpread(document, window); scrollReaderOffset(document, window, restoreOffset.current); scroll(); };
    const viewportNode = document.getElementById("reader-viewport");
    const resize = new ResizeObserver(refresh);
    resize.observe(viewportNode ?? document.documentElement);
    void document.fonts?.ready.then(refresh);
    viewportNode?.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("load", refresh, true);
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("click", click); document.addEventListener("keydown", frameKeyboard);
    document.addEventListener("contextmenu", contextMenu);
    document.addEventListener("mouseup", captureSelection); document.addEventListener("keyup", captureSelection);
    document.addEventListener("mouseup", selectionEnded); document.addEventListener("keyup", selectionEnded);
    document.addEventListener("pointerdown", hideSelectionBar);
    for (const event of ["pointerdown", "pointermove", "wheel", "touchstart"] as const) document.addEventListener(event, touch, { passive: true });
    cleanFrame.current = () => {
      alive = false; resize.disconnect();
      viewportNode?.removeEventListener("scroll", scroll);
      document.removeEventListener("load", refresh, true);
      for (const type of pressEvents) document.removeEventListener(type, bridgePress);
      window.removeEventListener("scroll", scroll); document.removeEventListener("click", click); document.removeEventListener("keydown", frameKeyboard);
      document.removeEventListener("contextmenu", contextMenu);
      document.removeEventListener("mouseup", captureSelection); document.removeEventListener("keyup", captureSelection);
      document.removeEventListener("mouseup", selectionEnded); document.removeEventListener("keyup", selectionEnded);
      document.removeEventListener("pointerdown", hideSelectionBar);
      for (const event of ["pointerdown", "pointermove", "wheel", "touchstart"] as const) document.removeEventListener(event, touch);
    };
  }

  function jump(location: NonNullable<Annotation["location"]>) {
    const target = archive.entries.findIndex((item) => item.path === location.path);
    if (target < 0) return;
    if (target === index) {
      const doc = frame.current?.contentDocument;
      if (doc && frame.current?.contentWindow && location.start !== undefined && location.end !== undefined) revealReaderNode(markPassage(doc.body, location.start, location.end, "#eee0a6"), doc, frame.current.contentWindow);
      else {
        if (doc && frame.current?.contentWindow) scrollReaderOffset(doc, frame.current.contentWindow, location.offset ?? 0);
        const node = scroller.current;
        if (node) node.scrollTop = (node.scrollHeight - node.clientHeight) * (location.offset ?? 0);
      }
    } else { pendingPassage.current = location; navigate(target, location.offset ?? 0); }
  }
  return <div ref={root} className="flex min-h-0 min-w-0 flex-col" onPointerMove={touch} onPointerDown={touch} onKeyDown={touch}>
    <div className={controlsHidden ? "hidden" : "flex shrink-0 flex-wrap items-center gap-1 py-1 pl-3 pr-24"} style={chromeStyle}>
      <div className="flex items-center gap-1" role="group" aria-label="Contents and saved passages">
        <ReaderContents entries={archive.entries} index={index} navigate={navigate} comic={archive.kind === "comics"} open={tool === "contents"} onOpenChange={open => setTool(open ? "contents" : null)} />
        {archive.kind === "books" && <ReaderAnnotations bookId={book.id} chapter={entry.label} location={{ index, path: entry.path, offset }} selection={selection} jump={jump} comic={false} open={tool === "annotations"} onOpenChange={open => setTool(open ? "annotations" : null)} />}
        <ReaderAnnotations bookId={book.id} chapter={entry.label} location={{ index, path: entry.path, offset }} jump={jump} mode="bookmarks" comic={archive.kind === "comics"} open={tool === "bookmarks"} onOpenChange={open => setTool(open ? "bookmarks" : null)} />
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-1" role="group" aria-label="Reading tools">
        {archive.kind === "books" && <ReaderSearch archive={archive} jump={jump} open={tool === "search"} onOpenChange={open => setTool(open ? "search" : null)} />}
        <ReaderAppearance comic={archive.kind === "comics"} open={tool === "appearance"} onOpenChange={open => setTool(open ? "appearance" : null)} />
        {archive.kind === "comics" && <div className="flex items-center border-l border-soft-border pl-1"><Tooltip content="Zoom out (−)"><Button size="icon-sm" variant="ghost" aria-label="Zoom out" disabled={zoom <= 0.5} onClick={() => setZoom(Math.max(0.5, zoom - 0.25))}><Minus /></Button></Tooltip><Button size="sm" variant="ghost" className="w-14 px-1 text-xs tabular-nums" aria-label="Reset zoom" onClick={() => setZoom(1)}>{Math.round(zoom * 100)}%</Button><Tooltip content="Zoom in (+)"><Button size="icon-sm" variant="ghost" aria-label="Zoom in" disabled={zoom >= 2} onClick={() => setZoom(Math.min(2, zoom + 0.25))}><Plus /></Button></Tooltip></div>}
        {archive.kind === "comics" && <Tooltip content="Page previews (S)"><Button ref={previewsTrigger} size="icon-sm" variant="ghost" aria-label="Page previews" aria-expanded={previewsOpen} aria-controls="comic-page-previews" onClick={() => action("previews")}><GalleryHorizontalEnd /></Button></Tooltip>}
        <ReaderShortcutHelp comic={archive.kind === "comics"} open={tool === "help"} onOpenChange={open => setTool(open ? "help" : null)} />
      </div>
    </div>
    <ReaderContextMenu reader={{ comic: archive.kind === "comics", previous: previousIndex >= 0 || archive.kind === "books" && offset > 0, next: nextIndex >= 0 || archive.kind === "books" && offset < 0.999, preferences: ui.reader, ready, action }} onMenuOpen={() => setTool(null)} triggerRef={contextTrigger} bookId={book.id} chapter={entry.label} location={{ index, path: entry.path, offset }} selection={selection} selectionAnchor={selectionAnchor} marked={marked} onSelectionDone={() => setSelectionAnchor(undefined)}>
    {error ? <p role="alert" className="m-auto p-6 text-sm text-destructive">{error}</p> : archive.kind === "books" ? source ? <iframe ref={frame} title={`${book.title} — ${entry.label}`} sandbox="allow-same-origin" srcDoc={source} className="block min-h-0 w-full min-w-0 flex-1 border-0" style={{ backgroundColor: surface.background }} onLoad={loadFrame} /> : <p role="status" className="m-auto text-sm text-muted-foreground">Loading chapter…</p>
      : <ComicCanvas key={group.pages.join(":")} archive={archive} pages={group.pages} preferences={ui.reader} scroller={scroller} offset={offset} onScroll={() => {
        touch(); const node = scroller.current; if (node && ready) observe(index, node.scrollTop / Math.max(1, node.scrollHeight - node.clientHeight));
      }} onReady={() => {
        observe(index, restoreOffset.current); touch(); setReady(true);
      }} onError={() => { setReady(false); setError("This comic page could not be decoded."); }} />}
    </ReaderContextMenu>
    {archive.kind === "comics" && <ComicPageDrawer archive={archive} index={index} rtl={ui.reader.direction === "rtl"} open={previewsOpen && !controlsHidden} readingSeconds={readingSeconds} navigate={navigate} onClose={closePreviews} />}
    {(archive.kind === "comics" || ui.reader.footer !== "none") && <div className="grid shrink-0 grid-cols-[1fr_minmax(0,3fr)_1fr] items-center gap-3 px-5 py-2 text-[11px] tabular-nums" style={{ backgroundColor: chromeStyle.backgroundColor, color: surface.muted }} aria-label="Reading position">
      <span>{ui.reader.footer === "title-book" && archive.kind === "books" ? "" : ui.reader.footer === "book-title-progress" && archive.kind === "books" ? `≈ ${Math.max(1, Math.ceil(progress / 100 * archive.totalPages))} / ${archive.totalPages}` : archive.kind === "comics" ? `${index + 1} / ${archive.entries.length}` : `${chapterPages.page} / ${chapterPages.total}`}</span>
      <span className="truncate text-center">{/* A comic page is only ever "Page N", which the counter beside it already says; the comic's title is more use. */}{archive.kind === "books" ? chapterLabel : book.title}</span>
      <span className="text-right">{archive.kind === "books" && ["chapter-title-book", "title-book"].includes(ui.reader.footer ?? "") ? `≈ ${Math.max(1, Math.ceil(progress / 100 * archive.totalPages))} / ${archive.totalPages}` : `${Math.round(progress)}%`}</span>
    </div>}
    {storageError && <p role="status" className="sr-only">Position kept for this session. {storageError}</p>}
  </div>;
}
