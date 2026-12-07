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
  BookHeart,
  Layers,
  BookMarked,
  BookCheck,
  Plus,
} from "lucide-react";
import { useSettingsUI } from "@/features/profile/stores/settings-ui-store";
import { NavProfile } from "@/features/profile/ui/nav-profile";
import { BookSearchButton } from "@/features/home/ui/book-search-dialog";
import { AddBookDialog } from "@/features/library/ui/add-book-dialog";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupActions,
  SidebarGroupAction,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "@/shared/ui/sidebar";
import { useWorkspace } from "@/app-shell/workspace-store";
import { Tabs, TabsItem } from "@/shared/ui/tabs";
import { useActiveLibrary } from "@/features/library/model/use-active-library";
import { useCollectionUI } from "@/features/collections/ui/collections-page";
import { Tooltip } from "@/shared/ui/tooltip";

const navigation = [
  { label: "Reading Now", href: "/", icon: BookOpen },
  { label: "Library", href: "/library", icon: Library },
  { label: "Annotations", href: "/annotations", icon: Highlighter },
];
const shelves = [
  { label: "Favourites", href: "/reading-lists?list=favourites", icon: BookHeart },
  { label: "Collections", href: "/collections", icon: Layers },
  {
    label: "Want to Read",
    href: "/reading-lists?list=want-to-read",
    icon: BookMarked,
  },
  {
    label: "Finished",
    href: "/reading-lists?list=completed",
    icon: BookCheck,
  },
];
function Navigation() {
  const labels = useSettingsUI((s) => s.labels);
  const { kind } = useActiveLibrary();
  const path = usePathname();
  const search = useSearchParams();
  const router = useRouter();
  const { setOpenMobile } = useSidebar();
  // Fluid's menu: one highlight slides between rows on hover, and the
  // current page's row keeps its own background.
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
      <SidebarHeader className="gap-0.5">
        {/* Add and Search lead the sidebar, then the Books/Comics switch. */}
        <AddBookDialog variant="sidebar" />
        <BookSearchButton />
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
