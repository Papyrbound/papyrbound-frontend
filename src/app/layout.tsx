import { ScrollArea } from "@/shared/ui/scroll-area";
import { SettingsHost } from "@/features/profile/ui/settings-host";
import { BookSearchHost } from "@/features/home/ui/book-search-dialog";
import type { Metadata } from "next";
import { AppHeader } from "@/app-shell/app-header";
import { AppSidebar } from "@/app-shell/app-sidebar";
import { NativeContextMenuGuard } from "@/app-shell/native-context-menu-guard";
import { ReadingListsProvider } from "@/features/reading-lists/stores/reading-lists-store";
import { CollectionsProvider } from "@/features/collections/stores/collections-store";
import { AnnotationsProvider } from "@/features/annotations/stores/annotations-store";
import { AppearanceProvider } from "@/features/profile/ui/appearance-provider";
import { ReadingMotionProvider } from "@/shared/ui/reading-motion";
import { TooltipProvider } from "@/shared/ui/tooltip";
import { Toaster } from "@/shared/ui/sonner";
import { ReaderHost } from "@/features/reader/ui/reader-host";
import { FileImportHost } from "@/features/library/ui/file-import-host";
import { SidebarInset, SidebarProvider } from "@/shared/ui/sidebar";
import { cn } from "@/shared/lib/utils";
import { FluidProvider } from "@/shared/lib/fluid-provider";
import localFont from "next/font/local";
import "./globals.css";

const inter = localFont({
  src: "./font/InterVariable.woff2",
  display: "swap",
  weight: "100 900",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Papyrbound",
  description: "A desktop reader for EPUB books and CBZ comics.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // Pill is the default corner shape; Settings → Appearance can change it.
      data-shape="pill"
      className={cn("h-full", "antialiased", "font-sans", inter.variable)}
    >
      <body className="min-h-full flex flex-col">
        <NativeContextMenuGuard />
        {/* Fluid Functionalism settings for every component: pill corners, default size, Lucide icons. */}
        <FluidProvider shape="pill">
        <AppearanceProvider>
          <ReadingMotionProvider>
            <ReadingListsProvider>
              <CollectionsProvider>
                <AnnotationsProvider>
                  <TooltipProvider>
                    {/* The top bar spans the window; the sidebar and the page sit side by side below it.
                        Collapsed, the sidebar floats back out as a card when you rest on the left edge or the sidebar icon. */}
                    <SidebarProvider peek="hover" className="h-svh min-h-0 w-full flex-col overflow-hidden">
                      <AppHeader />
                      <div className="flex min-h-0 flex-1">
                      <AppSidebar className="h-full" />
                      <SidebarInset className="min-w-0 bg-shell">
                        {/* Pages sit flush in the window, square-cornered, below the top bar's hairline. */}
                        <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-background">
                          {/* Pages that don't scroll a region of their own scroll here, under the same quiet Fluid scrollbar.
                              Every vertical ScrollArea pins its content to the viewport's width ([&>div]:min-w-0!):
                              Base UI sizes it to fit-content, so one long unbroken line (a file path) would widen
                              the whole region instead of truncating. */}
                          <ScrollArea viewportClassName="[&>div]:min-w-0!" className="min-h-0 flex-1 md:h-(--content-height) md:flex-none">{children}</ScrollArea>
                        </div>
                      </SidebarInset>
                      </div>
                      <Toaster />
                      <ReaderHost />
                      <SettingsHost />
                      <BookSearchHost />
                      <FileImportHost />
                    </SidebarProvider>
                  </TooltipProvider>
                </AnnotationsProvider>
              </CollectionsProvider>
            </ReadingListsProvider>
          </ReadingMotionProvider>
        </AppearanceProvider>
        </FluidProvider>
      </body>
    </html>
  );
}
