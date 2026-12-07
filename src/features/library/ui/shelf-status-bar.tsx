"use client";

import { Image as ImageIcon, Images } from "lucide-react";
import { COVER_SIZES, ROW_COVER_SIZES, useWorkspace } from "@/app-shell/workspace-store";
import { Slider } from "@/shared/ui/slider";
import { Tooltip } from "@/shared/ui/tooltip";

export function ShelfStatusBar({
  label,
  count,
  unit = "book",
  total,
  coverSize = false,
}: {
  label: string;
  count: number;
  unit?: "book" | "comic" | "shelf" | "collection";
  total?: number;
  /** Shows the cover size slider for the book grid or list. */
  coverSize?: boolean;
}) {
  const { view, coverSize: gridSize, setCoverSize, rowCoverSize, setRowCoverSize } = useWorkspace();
  // The grid sizes its covers; the list sizes its row thumbnails.
  const grid = view === "grid";
  const range = grid ? COVER_SIZES : ROW_COVER_SIZES;
  return (
    <footer className="flex h-9 shrink-0 items-center justify-between gap-4 bg-background px-5 text-xs text-muted-foreground md:px-[30px]">
      <Tooltip content={label}><span className="min-w-0 truncate" tabIndex={0}>{label}</span></Tooltip>
      <span className="flex shrink-0 items-center gap-4">
        <span>{count}{total !== undefined && total !== count ? ` of ${total}` : ""} {unit}{(total ?? count) === 1 ? "" : "s"}</span>
        {coverSize && (
          <span className="hidden items-center gap-2 sm:flex">
            <Images aria-hidden="true" className="size-3.5" />
            <span className="w-28">
              <Slider
                key={view}
                label={grid ? "Cover size" : "Row size"}
                size="compact"
                showValue={false}
                min={range.min}
                max={range.max}
                step={grid ? 8 : 4}
                value={grid ? gridSize : rowCoverSize}
                onChange={(value) => (grid ? setCoverSize : setRowCoverSize)(typeof value === "number" ? value : value[0])}
              />
            </span>
            <ImageIcon aria-hidden="true" className="size-4" />
          </span>
        )}
      </span>
    </footer>
  );
}
