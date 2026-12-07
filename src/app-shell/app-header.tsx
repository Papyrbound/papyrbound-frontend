"use client";

import { WindowControls } from "./window-controls";
import { LibraryKindSwitch } from "./library-kind-switch";
import { Suspense, useEffect } from "react";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutGridIcon,
  ListIcon,
  PanelRightIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useWorkspace } from "./workspace-store";
import { SidebarTrigger, useSidebar } from "@/shared/ui/sidebar";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Tooltip } from "@/shared/ui/tooltip";
import { LibraryFilter } from "@/features/library/ui/library-filter";
import { SelectionToggle } from "@/features/library/ui/bulk-selection-toolbar";
import { StorageAlert } from "@/features/library/ui/add-book-dialog";
import { CollectionToolbar } from "@/features/collections/ui/collections-page";
import { AnnotationsToolbar } from "@/features/annotations/ui/annotations-page";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/shared/ui/breadcrumb";
import { useVisibleCollections as useCollections } from "@/features/collections/stores/use-visible-collections";
import { DemoIndicator } from "@/features/library/ui/demo-indicator";
import { useActiveLibrary } from "@/features/library/model/use-active-library";

const routeLabels: Record<string, string> = {
  "/": "Reading Now",
  "/library": "Library",
  "/collections": "Collections",
  "/annotations": "Annotations",
  "/reading-lists": "Reading lists",
  "/reading-titles": "Reading titles",
  "/reading-activity": "Reading activity",
  "/settings": "Settings",
  "/profile": "Profile",
};

function RouteBreadcrumbs({ pathname }: { pathname: string }) {
  const searchParams = useSearchParams();
  const { collections: allCollections } = useCollections();
  const { books, lists, kind } = useActiveLibrary();
  const collections = allCollections.filter((collection) => (collection.kind ?? "books") === kind);
  const segments = pathname.split("/").filter(Boolean);
  const items =
    segments.length === 0
      ? [{ label: "Reading Now", href: "/" }]
      : segments.map((segment, index) => {
          const href = `/${segments.slice(0, index + 1).join("/")}`;
          const label =
            routeLabels[href] ??
            collections.find((collection) => collection.id === segment)?.name ??
            lists.find((list) => list.id === segment)?.name ??
            books.find((book) => book.id === segment)?.title ??
            decodeURIComponent(segment)
              .replace(/[-_]/g, " ")
              .replace(/\b\w/g, (letter) => letter.toUpperCase());
          return { label, href };
        });
  const selectedCollection =
    pathname === "/collections"
      ? collections.find(
          (collection) => collection.id === searchParams.get("collection"),
        )
      : undefined;
  const selectedList =
    pathname === "/reading-lists"
      ? lists.find((list) => list.id === searchParams.get("list"))
      : undefined;
  const selectedName = selectedCollection?.name ?? selectedList?.name;
  if (selectedName)
    items.push({
      label: selectedName,
      href: `${pathname}?${searchParams.toString()}`,
    });

  return (
    <Breadcrumb className="min-w-0 flex-1">
      <BreadcrumbList className="flex-nowrap overflow-hidden text-sm">
        {items.map((item, index) => (
            <BreadcrumbItem key={item.href} className="min-w-0">
              {index === items.length - 1 ? (
                <Tooltip content={item.label}>
                <BreadcrumbPage className="truncate" tabIndex={0}>
                  {item.label}
                </BreadcrumbPage>
                </Tooltip>
              ) : (
                <Tooltip content={item.label}>
                <BreadcrumbLink
                  render={<Link href={item.href} />}
                  className="truncate"
                >
                  {item.label}
                </BreadcrumbLink>
                </Tooltip>
              )}
            </BreadcrumbItem>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { open: sidebarOpen } = useSidebar();
  useEffect(() => { useWorkspace.setState({ dialog: null }); }, [pathname]);
  const { view, setView, panelOpen, setPanelOpen } = useWorkspace();
  const gallery =
    pathname === "/library" ||
    pathname === "/reading-lists" ||
    pathname === "/collections";
  const hasPanel = gallery;
  return (
    // The desktop window has no native title bar: this bar is it. Its empty
    // space drags the window (double-click maximises) and the window's
    // buttons sit at its right edge.
    <header data-tauri-drag-region className="sticky top-0 z-30 flex h-11 shrink-0 items-center border-b border-soft-border bg-shell px-4">
      {/* Sits over the sidebar while it's open (as wide as it, less the bar's
          padding), so the breadcrumbs start where the page does. */}
      <div
        className={cn(
          "mr-3 flex shrink-0 items-center gap-1 transition-[width] duration-160 ease-out md:mr-0",
          sidebarOpen ? "md:w-[calc(var(--sidebar-width)-1rem)]" : "md:w-auto md:pr-3",
        )}
      >
      <SidebarTrigger size="icon-sm" className="text-muted-foreground [&_svg]:size-[17px]" />
      <div className="hidden items-center gap-1 md:flex">
        <Tooltip content="Go back"><Button
          size="icon-sm"
          variant="ghost"
          aria-label="Go back"
          onClick={() => router.back()}
        >
          <ChevronLeft className="size-[17px] text-muted-foreground" />
        </Button></Tooltip>
        <Tooltip content="Go forward"><Button
          size="icon-sm"
          variant="ghost"
          aria-label="Go forward"
          onClick={() => router.forward()}
        >
          <ChevronRight className="size-[17px] text-muted-foreground" />
        </Button></Tooltip>
      </div>
      {/* Right-aligned to the sidebar's edge, inset like its rows. */}
      <LibraryKindSwitch className={cn("ml-2", sidebarOpen && "md:mr-2 md:ml-auto")} />
      </div>
      <Suspense fallback={<span className="flex-1 text-sm">Papyrbound</span>}>
        <RouteBreadcrumbs pathname={pathname} />
      </Suspense>
      <div className="ml-auto flex shrink-0 items-center gap-2">
        <DemoIndicator />
        <Suspense><SelectionToggle /></Suspense>
        {pathname === "/annotations" && <AnnotationsToolbar />}
        {pathname === "/reading-lists" && (
          <LibraryFilter iconOnly />
        )}
        {pathname === "/collections" && (
          <Suspense>
            <CollectionToolbar />
          </Suspense>
        )}
        <StorageAlert />
        {gallery && (
          <div
            className="flex h-8 items-center gap-0.5 rounded-control bg-field p-0.5"
            role="group"
            aria-label="Library view"
          >
            {(["grid", "list"] as const).map((v) => (
              <Tooltip key={v} content={v === "grid" ? "Grid view" : "List view"}><Button
                key={v}
                variant="ghost"
                size="icon-sm"
                className={
                  view === v
                    ? "size-7 rounded-lg bg-popover text-foreground shadow-soft hover:bg-popover dark:bg-selected-strong dark:hover:bg-selected-strong"
                    : "size-7 rounded-lg text-text-secondary hover:text-foreground"
                }
                aria-label={`${v} view`}
                aria-pressed={view === v}
                onClick={() => setView(v)}
              >
                {v === "grid" ? <LayoutGridIcon /> : <ListIcon />}
              </Button></Tooltip>
            ))}
          </div>
        )}
        {hasPanel && (
          <Tooltip content={panelOpen ? "Hide details panel" : "Show details panel"}><Button
            variant={panelOpen ? "secondary" : "ghost"}
            size="icon-sm"
            aria-label={panelOpen ? "Hide details panel" : "Show details panel"}
            aria-pressed={panelOpen}
            onClick={() => setPanelOpen(!panelOpen)}
          >
            <PanelRightIcon />
          </Button></Tooltip>
        )}
      </div>
      <WindowControls className="-mr-4 ml-3 self-stretch" />
    </header>
  );
}
