"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  BookHeart,
  Layers,
  BookMarked,
  BookCheck,
  BookOpen,
  Highlighter,
  Library,
  Search,
  Settings,
} from "lucide-react";
import { create } from "zustand";
import { useWorkspace } from "@/app-shell/workspace-store";
import { KeyCaps } from "@/shared/lib/key-cap";
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton, useSidebar } from "@/shared/ui/sidebar";
import {
  CommandMenu,
  CommandMenuDialog,
  CommandMenuEmpty,
  CommandMenuFooter,
  CommandMenuInput,
  CommandMenuItem,
  CommandMenuList,
  type CommandMenuItemData,
} from "@/shared/ui/command-menu";
import { BookCover } from "./book-cover";
import type { SampleBook } from "../model/sample-books";
import { readingStatus } from "@/features/library/model/reading-status";
import { useActiveLibrary } from "@/features/library/model/use-active-library";
import { useSettingsUI } from "@/features/profile/stores/settings-ui-store";

/**
 * Library search, built on Fluid's command menu but laid out like a shelf:
 * each title shows its cover, title and author, and how far you've read.
 * Titles you read most recently come first. Type to filter by title, author
 * or genre; Enter shows the title in your library. Places to go sit in
 * their own group below. Ctrl/⌘ K opens it from anywhere.
 *
 * The dialog is hosted at the app root (BookSearchHost) and the sidebar only
 * carries the row that opens it, so the search outlives the sidebar: it stays
 * open after the collapsed sidebar's hover card slides away, and Ctrl/⌘ K
 * still works while the sidebar is closed.
 */
export const useBookSearchUI = create<{ open: boolean; setOpen: (open: boolean) => void }>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));

/** The sidebar's Search row, on the menu rows' rhythm. */
export function BookSearchButton() {
  const { plural } = useActiveLibrary();
  const { setIsPeeking } = useSidebar();
  return (
    // Fluid's sidebar-app search row, with the shortcut chip revealed on
    // hover or focus.
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          icon={Search}
          className="text-muted-foreground"
          aria-label={`Search ${plural}`}
          aria-haspopup="dialog"
          aria-keyshortcuts="Control+k Meta+k"
          onClick={() => {
            // Opened from the collapsed sidebar's hover card, the card steps
            // aside for the search, as Notion's does.
            setIsPeeking(false);
            useBookSearchUI.getState().setOpen(true);
          }}
        >
          Search
          <span className="ml-auto inline-flex opacity-0 transition-opacity duration-80 group-hover/menu-item:opacity-100 group-focus-within/menu-item:opacity-100">
            <KeyCaps keys="Ctrl+K" aria-hidden />
          </span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

/** The search dialog itself, mounted once beside the other app-wide hosts. */
export function BookSearchHost() {
  const { books, plural, kind } = useActiveLibrary();
  const revealBook = useWorkspace((state) => state.revealBook);
  const router = useRouter();
  const { setOpenMobile } = useSidebar();
  const open = useBookSearchUI((state) => state.open);
  const setOpen = useBookSearchUI((state) => state.setOpen);
  const titles = kind === "comics" ? "Your comics" : "Your books";
  // Most recently read first; never-opened titles keep their library order.
  const shelf = useMemo(
    () => [...books].sort((a, b) => (b.lastReadAt ?? "").localeCompare(a.lastReadAt ?? "")),
    [books],
  );
  const byValue = useMemo(() => new Map(shelf.map((book) => [`book:${book.id}`, book])), [shelf]);

  const items = useMemo<CommandMenuItemData[]>(() => {
    const go = (href: string) => () => { setOpenMobile(false); router.push(href); };
    return [
      ...shelf.map((book) => ({
        value: `book:${book.id}`,
        label: book.title,
        description: book.author,
        keywords: [book.genre].filter(Boolean),
        group: titles,
        action: "Show in library",
        onSelect: () => { setOpenMobile(false); revealBook(book.id); router.push("/library"); },
      })),
      { value: "go:reading-now", label: "Reading Now", icon: BookOpen, group: "Go to", onSelect: go("/") },
      { value: "go:library", label: "Library", icon: Library, group: "Go to", onSelect: go("/library") },
      ...(kind === "books" ? [{ value: "go:annotations", label: "Annotations", icon: Highlighter, group: "Go to", onSelect: go("/annotations") }] : []),
      { value: "go:favourites", label: "Favourites", icon: BookHeart, group: "Go to", onSelect: go("/reading-lists?list=favourites") },
      { value: "go:collections", label: "Collections", icon: Layers, group: "Go to", onSelect: go("/collections") },
      { value: "go:want-to-read", label: "Want to Read", icon: BookMarked, group: "Go to", onSelect: go("/reading-lists?list=want-to-read") },
      { value: "go:finished", label: "Finished", icon: BookCheck, group: "Go to", onSelect: go("/reading-lists?list=completed") },
      { value: "go:settings", label: "Settings", icon: Settings, group: "Go to", onSelect: () => { setOpenMobile(false); useSettingsUI.getState().patch({ open: true }); } },
    ];
  }, [shelf, kind, titles, revealBook, router, setOpenMobile]);

  return (
      <CommandMenuDialog
        open={open}
        onOpenChange={setOpen}
        title={`Search ${plural}`}
        description={`Find ${plural} by title, author or genre, or go to a page.`}
      >
        <CommandMenu items={items}>
          <CommandMenuInput placeholder="Find by title, author or genre…" aria-label={`Search ${plural}`} />
          <CommandMenuList
            renderItem={(item) => {
              const book = byValue.get(item.value);
              return book ? <BookRow value={item.value} book={book} /> : <CommandMenuItem value={item.value} />;
            }}
          >
            <CommandMenuEmpty>No {plural} or pages match.</CommandMenuEmpty>
          </CommandMenuList>
          <CommandMenuFooter />
        </CommandMenu>
      </CommandMenuDialog>
  );
}

/** A title in the search: its cover, title over author, and how far you've read. */
function BookRow({ value, book }: { value: string; book: SampleBook }) {
  return (
    <CommandMenuItem value={value} className="h-auto gap-3 py-1.5">
      <span className="w-7 shrink-0 [&_.book-cover]:rounded-[3px] [&_.book-cover]:shadow-[0_1px_3px_rgb(0_0_0/0.25)] [&_.cover-credit]:hidden [&_.cover-type]:hidden">
        <BookCover book={book} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate font-medium text-foreground">{book.title}</span>
        <span className="truncate text-xs text-muted-foreground">{book.author}</span>
      </span>
      <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{readingStatus(book.progress)}</span>
    </CommandMenuItem>
  );
}
