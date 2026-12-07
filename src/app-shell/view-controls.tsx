"use client";

import { Suspense } from "react";
import { LayoutGridIcon, ListIcon, PanelRightIcon } from "lucide-react";
import { useWorkspace } from "./workspace-store";
import { Button } from "@/shared/ui/button";
import { Tooltip } from "@/shared/ui/tooltip";
import { SelectionToggle } from "@/features/library/ui/bulk-selection-toolbar";

/** Select, Grid/List and the details-panel toggle: the library's filter row
 *  carries them, and the top bar does on the other shelf pages. */
export function ViewControls() {
  const { view, setView, panelOpen, setPanelOpen } = useWorkspace();
  return (
    <div className="flex shrink-0 items-center gap-2">
      <Suspense><SelectionToggle /></Suspense>
      <div className="flex h-8 items-center gap-0.5 rounded-control bg-field p-0.5" role="group" aria-label="Library view">
        {(["grid", "list"] as const).map((v) => (
          <Tooltip key={v} content={v === "grid" ? "Grid view" : "List view"}><Button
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
      <Tooltip content={panelOpen ? "Hide details panel" : "Show details panel"}><Button
        variant={panelOpen ? "secondary" : "ghost"}
        size="icon-sm"
        aria-label={panelOpen ? "Hide details panel" : "Show details panel"}
        aria-pressed={panelOpen}
        onClick={() => setPanelOpen(!panelOpen)}
      >
        <PanelRightIcon />
      </Button></Tooltip>
    </div>
  );
}
