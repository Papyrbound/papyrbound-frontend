"use client";
import { Suspense, type ComponentProps } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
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
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "@/shared/ui/sidebar";
import { useWorkspace } from "@/app-shell/workspace-store";
import { Tabs, TabsItem } from "@/shared/ui/tabs";
import { useActiveLibrary } from "@/features/library/model/use-active-library";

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
function Navigation() {
  const labels = useSettingsUI((s) => s.labels);
  const { kind } = useActiveLibrary();
  const path = usePathname();
  const search = useSearchParams();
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
      <SidebarGroup>
        {links(navigation.filter((item) => kind === "books" || item.href !== "/annotations"))}
      </SidebarGroup>
      <SidebarGroup>
        <SidebarGroupLabel render={<Link href="/reading-lists" onClick={() => setOpenMobile(false)} />}>Shelves</SidebarGroupLabel>
        {links(shelves)}
      </SidebarGroup>
    </>
  );
}
export function AppSidebar(props: ComponentProps<typeof Sidebar>) {
  const libraryKind = useWorkspace((state) => state.libraryKind);
  const setLibraryKind = useWorkspace((state) => state.setLibraryKind);
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader className="gap-3">
        <Link href="/" className="h-8 px-2 text-lg font-semibold leading-8">
          Papyrbound
        </Link>
        <BookSearchDialog />
        {/* Fluid's active-label tabs: the current library names itself, the other stays an icon. */}
        <Tabs
          aria-label="Library type"
          activeLabel
          selectedIndex={libraryKind === "books" ? 0 : 1}
          onSelect={(index) => setLibraryKind(index === 0 ? "books" : "comics")}
          className="-mt-1"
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
