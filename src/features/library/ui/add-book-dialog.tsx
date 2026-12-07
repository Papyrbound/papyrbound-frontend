"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, LoaderCircle, Plus, UploadIcon } from "lucide-react";
import { useLocalUIState } from "@/shared/hooks/use-local-ui-state";
import { useIsCompactWindow } from "@/shared/hooks/use-mobile";
import { useWorkspace } from "@/app-shell/workspace-store";
import { Button } from "@/shared/ui/button";
import { Tooltip } from "@/shared/ui/tooltip";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/ui/dialog";
import { useActiveLibrary } from "../model/use-active-library";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/shared/ui/popover";
import { useReadingLists } from "@/features/reading-lists/stores/reading-lists-store";
import { KeyCaps } from "@/shared/lib/key-cap";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/shared/ui/sidebar";

/** Imports EPUB books or CBZ comics. `sidebar` draws it as the sidebar's
 *  leading "Add" row; otherwise it is a primary button (empty states). */
export function AddBookDialog({ variant = "button" }: { variant?: "button" | "sidebar" }) {
  const { kind, plural, accept, importBook, importsReady } = useActiveLibrary();
  const [busy, setBusy] = useLocalUIState(false);
  // The result stays set while the summary closes, so its closing animation keeps the right text.
  const [result, setResult] = useLocalUIState<{ added: number; duplicates: number; errors: string[] } | null>(null);
  const [resultOpen, setResultOpen] = useLocalUIState(false);
  const input = useRef<HTMLInputElement>(null);
  const importing = useRef(false);
  const compactWindow = useIsCompactWindow();
  const router = useRouter();
  const label = `Import ${plural}`;
  const sidebar = useSidebar();

  async function importFiles(files: File[], paths: string[] = []) {
    if (!files.length || importing.current) return;
    importing.current = true;
    setBusy(true);
    const outcome = { added: 0, duplicates: 0, errors: [] as string[] };
    let lastId: string | undefined;
    try {
      const { parseLibraryFile } = await import("../model/import-file");
      for (const [index, file] of files.entries()) {
        try {
          const book = await parseLibraryFile(file, kind, paths[index]);
          if (await importBook(book, file)) { outcome.added++; lastId = book.id; }
          else outcome.duplicates++;
        } catch (error) {
          outcome.errors.push(`${file.name}: ${error instanceof Error ? error.message : "Could not import this file."}`);
        }
      }
      if (lastId && useWorkspace.getState().libraryKind === kind) {
        useWorkspace.setState((state) => ({ selectedId: lastId, filter: "all", sort: "recent", panelOpen: compactWindow ? false : state.panelOpen }));
        router.push("/library");
      }
    } catch {
      outcome.errors.push("Could not start the importer. Please try again.");
    } finally {
      importing.current = false;
      setBusy(false);
      setResult(outcome);
      setResultOpen(true);
    }
  }

  async function chooseFiles() {
    const { isTauri, invoke } = await import("@tauri-apps/api/core");
    if (!isTauri()) { input.current?.click(); return; }
    setBusy(true);
    try {
      const paths = await invoke<string[]>("pick_library_files", { kind });
      const files: File[] = [];
      for (const path of paths) {
        const bytes = await invoke<ArrayBuffer>("read_library_file", { path });
        files.push(new File([bytes], path.split(/[/\\]/).at(-1)!));
      }
      await importFiles(files, paths);
    } catch (error) {
      setResult({ added: 0, duplicates: 0, errors: [error instanceof Error ? error.message : String(error)] });
      setResultOpen(true);
    } finally { setBusy(false); }
  }

  // Ctrl+O / ⌘O imports from anywhere, as Ctrl+K searches. Only the
  // sidebar's row listens, so the shortcut is bound once; it stands aside
  // while a dialog or menu is open (the reader included).
  const onShortcut = useEffectEvent(() => { if (!importing.current && importsReady) void chooseFiles(); });
  useEffect(() => {
    if (variant !== "sidebar") return;
    const onKey = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey || event.key.toLowerCase() !== "o") return;
      if (document.querySelector('[role="dialog"][data-open], [role="alertdialog"][data-open], [role="menu"][data-open]')) return;
      event.preventDefault();
      onShortcut();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [variant]);

  return (
    <>
      <input
        ref={input}
        type="file"
        multiple
        accept={accept}
        className="hidden"
        aria-label={label}
        onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? []);
          event.currentTarget.value = "";
          void importFiles(files);
        }}
      />
      {variant === "sidebar" ? (
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              icon={busy ? LoaderCircle : Plus}
              className={busy ? "[&_svg]:animate-spin" : undefined}
              aria-label={busy ? "Importing files" : `Add ${plural}`}
              aria-busy={busy}
              aria-keyshortcuts="Control+o Meta+o"
              disabled={busy || !importsReady}
              onClick={() => { sidebar.setIsPeeking(false); void chooseFiles(); }}
            >
              {busy ? "Importing…" : `Add ${plural}`}
              <span className="ml-auto inline-flex opacity-0 transition-opacity duration-80 group-hover/menu-item:opacity-100 group-focus-within/menu-item:opacity-100">
                <KeyCaps keys="Ctrl+O" aria-hidden />
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      ) : (
        <Button className="gap-2 px-3" aria-label={busy ? "Importing files" : label} aria-busy={busy} disabled={busy || !importsReady} onClick={() => void chooseFiles()}>
          {busy ? <LoaderCircle className="animate-spin" aria-hidden /> : <UploadIcon aria-hidden />}
          {busy ? "Importing…" : label}
        </Button>
      )}
      <Dialog open={resultOpen} onOpenChange={setResultOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{result && result.added === 0 && result.errors.length > 0 ? "Import needs attention" : "Import complete"}</DialogTitle>
            <DialogDescription>
              {result?.added ?? 0} {result?.added === 1 ? "file" : "files"} added to your library on this device.
              {!!result?.duplicates && ` ${result.duplicates} already in your library.`}
            </DialogDescription>
          </DialogHeader>
          {!!result?.errors.length && <ul className="max-h-56 space-y-2 overflow-y-auto text-sm text-destructive">{result.errors.map((error, index) => <li key={index}>{error}</li>)}</ul>}
          <DialogFooter><DialogClose render={<Button />}>Done</DialogClose></DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Shown in the top bar when the library could not be saved on this device. */
export function StorageAlert() {
  const storageError = useReadingLists((state) => state.storageError);
  if (!storageError) return null;
  return (
    <Popover>
      <span role="alert" className="sr-only">{storageError}</span>
      <Tooltip content="Changes could not be saved on this device">
        <PopoverTrigger aria-label="Device storage problem" render={<Button variant="destructive" size="icon-sm" />}><AlertCircle /></PopoverTrigger>
      </Tooltip>
      <PopoverContent align="end" className="w-72">
        <PopoverTitle>Device storage</PopoverTitle>
        <p className="text-sm leading-6 text-muted-foreground">{storageError}</p>
        <Button variant="secondary" onClick={() => useReadingLists.setState({ storageError: "" })}>Dismiss</Button>
      </PopoverContent>
    </Popover>
  );
}
