"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  BookOpen,
  BookCopy,
  CircleCheck,
  Folder,
  Heart,
  Highlighter,
  Library,
  PanelsTopLeft,
  Search,
  Settings,
} from "lucide-react";
import { useLocalUIState } from "@/shared/hooks/use-local-ui-state";
import { useWorkspace } from "@/app-shell/workspace-store";
import { KeyCaps } from "@/shared/lib/key-cap";
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton, useSidebar } from "@/shared/ui/sidebar";
import {
  CommandMenu,
  CommandMenuDialog,
  CommandMenuEmpty,
  CommandMenuFooter,
  CommandMenuInput,
  CommandMenuList,
  type CommandMenuItemData,
} from "@/shared/ui/command-menu";
import { useActiveLibrary } from "@/features/library/model/use-active-library";
import { useSettingsUI } from "@/features/profile/stores/settings-ui-store";

/**
 * Library search, built on Fluid's command menu: type to filter your titles
 * by title, author or genre, arrows move the highlight, Enter shows the
 * title in your library. Places to go sit in their own group below.
 * Ctrl/⌘ K opens it from anywhere; the sidebar's Search row does too.
 */
export function BookSearchDialog() {
  const { books, plural, kind } = useActiveLibrary();
  const revealBook = useWorkspace((state) => state.revealBook);
  const router = useRouter();
  const { setOpenMobile } = useSidebar();
  const [open, setOpen] = useLocalUIState(false);
  const titles = kind === "comics" ? "Comics" : "Books";

  const items = useMemo<CommandMenuItemData[]>(() => {
    const go = (href: string) => () => { setOpenMobile(false); router.push(href); };
    return [
      ...books.map((book) => ({
        value: `book:${book.id}`,
        label: book.title,
        description: book.author,
        keywords: [book.author, book.genre].filter(Boolean),
        icon: kind === "comics" ? PanelsTopLeft : BookCopy,
        group: titles,
        action: "Show in library",
        onSelect: () => { setOpenMobile(false); revealBook(book.id); router.push("/library"); },
      })),
      { value: "go:reading-now", label: "Reading Now", icon: BookOpen, group: "Go to", onSelect: go("/") },
      { value: "go:library", label: "Library", icon: Library, group: "Go to", onSelect: go("/library") },
      ...(kind === "books" ? [{ value: "go:annotations", label: "Annotations", icon: Highlighter, group: "Go to", onSelect: go("/annotations") }] : []),
      { value: "go:favourites", label: "Favourites", icon: Heart, group: "Go to", onSelect: go("/reading-lists?list=favourites") },
      { value: "go:collections", label: "Collections", icon: Folder, group: "Go to", onSelect: go("/collections") },
      { value: "go:want-to-read", label: "Want to Read", icon: Bookmark, group: "Go to", onSelect: go("/reading-lists?list=want-to-read") },
      { value: "go:finished", label: "Finished", icon: CircleCheck, group: "Go to", onSelect: go("/reading-lists?list=completed") },
      { value: "go:settings", label: "Settings", icon: Settings, group: "Go to", onSelect: () => { setOpenMobile(false); useSettingsUI.getState().patch({ open: true }); } },
    ];
  }, [books, kind, titles, revealBook, router, setOpenMobile]);

  return (
    <>
      {/* Fluid's sidebar-app search row: on the menu rows' rhythm, with the
          shortcut chip revealed on hover or focus. */}
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            icon={Search}
            className="text-muted-foreground"
            aria-label={`Search ${plural}`}
            aria-haspopup="dialog"
            aria-keyshortcuts="Control+k Meta+k"
            onClick={() => setOpen(true)}
          >
            Search
            <span className="ml-auto inline-flex opacity-0 transition-opacity duration-80 group-hover/menu-item:opacity-100 group-focus-within/menu-item:opacity-100">
              <KeyCaps keys="Ctrl+K" aria-hidden />
            </span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>

      <CommandMenuDialog
        open={open}
        onOpenChange={setOpen}
        title={`Search ${plural}`}
        description={`Find ${plural} by title, author or genre, or go to a page.`}
      >
        <CommandMenu items={items}>
          <CommandMenuInput placeholder={`Search ${plural} or go to…`} aria-label={`Search ${plural}`} />
          <CommandMenuList>
            <CommandMenuEmpty>No {plural} or pages match.</CommandMenuEmpty>
          </CommandMenuList>
          <CommandMenuFooter />
        </CommandMenu>
      </CommandMenuDialog>
    </>
  );
}
