"use client";
import { Suspense, type ComponentProps } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BookOpen,
  BookCopy,
  PanelsTopLeft,
  Library,
  Highlighter,
  Heart,
  Folder,
  Bookmark,
  CircleCheck,
  Plus,
} from "lucide-react";
import { useSettingsUI } from "@/features/profile/stores/settings-ui-store";
import { NavProfile } from "@/features/profile/ui/nav-profile";
import { BookSearchDialog } from "@/features/home/ui/book-search-dialog";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupActions,
  SidebarGroupAction,
  SidebarMenuBadge,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "@/shared/ui/sidebar";
import { useWorkspace } from "@/app-shell/workspace-store";
import { Tabs, TabsItem } from "@/shared/ui/tabs";
import { useActiveLibrary } from "@/features/library/model/use-active-library";
import { useAnnotations } from "@/features/annotations/stores/annotations-store";
import { useCollections } from "@/features/collections/stores/collections-store";
import { useCollectionUI } from "@/features/collections/ui/collections-page";
import { WorkspaceTile } from "@/shared/ui/sidebar-workspace-header";
import { Tooltip } from "@/shared/ui/tooltip";

const navigation = [
  { label: "Reading Now", href: "/", icon: BookOpen },
  { label: "Library", href: "/library", icon: Library },
  { label: "Annotations", href: "/annotations", icon: Highlighter },
];
const shelves = [
  { label: "Favourites", href: "/reading-lists?list=favourites", icon: Heart },
  { label: "Collections", href: "/collections", icon: Folder },
  {
    label: "Want to Read",
    href: "/reading-lists?list=want-to-read",
    icon: Bookmark,
  },
  {
    label: "Finished",
    href: "/reading-lists?list=completed",
    icon: CircleCheck,
  },
];
/** Counts for the rows' badges, scoped to the active library like the pages they open. */
function useCounts() {
  const { books, lists, kind } = useActiveLibrary();
  const annotations = useAnnotations((state) => state.annotations);
  const collections = useCollections((state) => state.collections);
  const ids = new Set(books.map((book) => book.id));
  const inList = (id: string) => books.filter((book) => lists.find((list) => list.id === id)?.bookIds?.includes(book.id)).length;
  return {
    "/library": books.length,
    "/annotations": annotations.filter((a) => ids.has(a.bookId)).length,
    "/reading-lists?list=favourites": inList("favourites"),
    "/collections": collections.filter((c) => (c.kind ?? "books") === kind).length,
    "/reading-lists?list=want-to-read": inList("want-to-read"),
    "/reading-lists?list=completed": inList("completed"),
  } as Record<string, number>;
}

function Navigation() {
  const labels = useSettingsUI((s) => s.labels);
  const { kind } = useActiveLibrary();
  const counts = useCounts();
  const path = usePathname();
  const search = useSearchParams();
  const router = useRouter();
  const { setOpenMobile } = useSidebar();
  // Fluid's menu: one highlight slides between rows on hover, and the
  // current page's row keeps its own background. Counts ride as badges.
  function links(items: typeof navigation) {
    return (
      <SidebarMenu>
        {items.map(({ label, href, icon }) => (
          <SidebarMenuItem key={href}>
            <SidebarMenuButton
              icon={icon}
              isActive={href.includes("?") ? path + "?" + search.toString() === href : path === href}
              render={<Link href={href} onClick={() => setOpenMobile(false)} />}
            >
              {labels ? label : <span className="sr-only">{label}</span>}
            </SidebarMenuButton>
            {labels && !!counts[href] && <SidebarMenuBadge>{counts[href]}</SidebarMenuBadge>}
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    );
  }
  return (
    <>
      {/* Fluid's sidebar-app sections: each collapses from its label. */}
      <SidebarGroup collapsible>
        <SidebarGroupLabel>Read</SidebarGroupLabel>
        {links(navigation.filter((item) => kind === "books" || item.href !== "/annotations"))}
      </SidebarGroup>
      <SidebarGroup collapsible>
        <SidebarGroupLabel>Shelves</SidebarGroupLabel>
        <SidebarGroupActions>
          <Tooltip content="New collection" side="top">
            <SidebarGroupAction
              aria-label="New collection"
              onClick={() => {
                setOpenMobile(false);
                router.push("/collections");
                useCollectionUI.getState().patch({ editor: "new" });
              }}
            >
              <Plus />
            </SidebarGroupAction>
          </Tooltip>
        </SidebarGroupActions>
        {links(shelves)}
      </SidebarGroup>
    </>
  );
}
export function AppSidebar(props: ComponentProps<typeof Sidebar>) {
  const libraryKind = useWorkspace((state) => state.libraryKind);
  const setLibraryKind = useWorkspace((state) => state.setLibraryKind);
  return (
    <Sidebar collapsible="offcanvas" rail={false} {...props}>
      {/* Part of the window's title bar: its empty space drags the window. */}
      <SidebarHeader data-tauri-drag-region>
        {/* Fluid's sidebar-app header: the brand row, then search as the list's first row. */}
        <SidebarMenu aria-label="Papyrbound">
          <SidebarMenuItem>
            <SidebarMenuButton render={<Link href="/" />} className="relative pl-8">
              <span aria-hidden className="absolute left-1.5 top-1/2 -translate-y-1/2"><WorkspaceTile>P</WorkspaceTile></span>
              <span className="truncate font-semibold">Papyrbound</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <BookSearchDialog />
        {/* Changed a bit: your Books/Comics switch keeps Fluid's active-label tabs. */}
        <Tabs
          aria-label="Library type"
          activeLabel
          size="compact"
          selectedIndex={libraryKind === "books" ? 0 : 1}
          onSelect={(index) => setLibraryKind(index === 0 ? "books" : "comics")}
          className="mt-1"
        >
          <TabsItem index={0} icon={BookCopy} label="Books" />
          <TabsItem index={1} icon={PanelsTopLeft} label="Comics" />
        </Tabs>
      </SidebarHeader>
      <SidebarContent>
        <Suspense>
          <Navigation />
        </Suspense>
      </SidebarContent>
      <SidebarFooter>
        <NavProfile />
      </SidebarFooter>
    </Sidebar>
  );
}
