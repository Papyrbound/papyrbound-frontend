"use client";

import { BookCopy, PanelsTopLeft } from "lucide-react";
import { useWorkspace } from "./workspace-store";
import { Tabs, TabsItem } from "@/shared/ui/tabs";

/** The Books/Comics switch. It lives in the top bar, at the sidebar's edge,
 *  the way desktop apps put their mode toggle. It keeps Fluid's active-label
 *  tabs. */
export function LibraryKindSwitch({ className }: { className?: string }) {
  const libraryKind = useWorkspace((state) => state.libraryKind);
  const setLibraryKind = useWorkspace((state) => state.setLibraryKind);
  return (
    <Tabs
      aria-label="Library type"
      activeLabel
      size="compact"
      selectedIndex={libraryKind === "books" ? 0 : 1}
      onSelect={(index) => setLibraryKind(index === 0 ? "books" : "comics")}
      className={className}
    >
      <TabsItem index={0} icon={BookCopy} label="Books" />
      <TabsItem index={1} icon={PanelsTopLeft} label="Comics" />
    </Tabs>
  );
}
