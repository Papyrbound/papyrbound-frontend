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
  function links(items: typeof navigation) {
    return (
      <SidebarMenu>
        {items.map(({ label, href, icon: Icon }) => (
          <SidebarMenuItem key={href}>
            <SidebarMenuButton
              className={`h-9 gap-3 rounded-lg px-2 text-sm leading-5 ${labels ? "" : "[&>span]:sr-only"}`}
              isActive={
                href.includes("?")
                  ? path + "?" + search.toString() === href
                  : path === href
              }
              render={<Link href={href} onClick={() => setOpenMobile(false)} />}
            >
              <Icon
                className="size-[18px] text-current"
                strokeWidth={1.75}
              />
              <span>{label}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    );
  }
  return (
    <>
      <div className="px-3">{links(navigation.filter(item => kind === "books" || item.href !== "/annotations"))}</div>
      <div className="mt-6 px-3">
        <div className="mb-1 flex h-7 items-center px-2">
          <Link
            href="/reading-lists"
            className="text-xs font-medium leading-5 text-muted-foreground hover:text-foreground"
          >
            Shelves
          </Link>
        </div>
        {links(shelves)}
      </div>
    </>
  );
}
export function AppSidebar(props: ComponentProps<typeof Sidebar>) {
  const libraryKind = useWorkspace((state) => state.libraryKind);
  const setLibraryKind = useWorkspace((state) => state.setLibraryKind);
  return (
    <Sidebar collapsible="offcanvas" className="group-data-[side=left]:border-r-0" {...props}>
      <SidebarHeader className="gap-4 px-3 pb-0 pt-4">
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
      <SidebarContent className="gap-0 pt-4">
        <Suspense>
          <Navigation />
        </Suspense>
      </SidebarContent>
      <SidebarFooter className="px-5 pb-5 pt-3">
        <NavProfile />
      </SidebarFooter>
    </Sidebar>
  );
}
