"use client";

import { Image as ImageIcon, Images } from "lucide-react";
import { COVER_SIZES, useWorkspace } from "@/app-shell/workspace-store";
import { Slider } from "@/shared/ui/slider";
import { TooltipHint } from "@/shared/ui/tooltip";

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
  /** Shows the cover size slider while the book grid is visible. */
  coverSize?: boolean;
}) {
  const { view, coverSize: size, setCoverSize } = useWorkspace();
  return (
    <footer className="flex h-9 shrink-0 items-center justify-between gap-4 bg-background px-5 text-xs text-muted-foreground md:px-[30px]">
      <TooltipHint content={label}><span className="min-w-0 truncate" tabIndex={0}>{label}</span></TooltipHint>
      <span className="flex shrink-0 items-center gap-4">
        <span>{count}{total !== undefined && total !== count ? ` of ${total}` : ""} {unit}{(total ?? count) === 1 ? "" : "s"}</span>
        {coverSize && view === "grid" && (
          <span className="hidden items-center gap-2 sm:flex">
            <Images aria-hidden="true" className="size-3.5" />
            <span className="w-24 [&_[data-slot=slider-thumb]]:size-3.5 [&_[data-slot=slider-track]]:h-1">
              <Slider
                aria-label="Cover size"
                thumbProps={{ "aria-label": "Cover size" }}
                min={COVER_SIZES.min}
                max={COVER_SIZES.max}
                step={8}
                value={[size]}
                onValueChange={(value) => setCoverSize(Array.isArray(value) ? value[0] : value)}
              />
            </span>
            <ImageIcon aria-hidden="true" className="size-4" />
          </span>
        )}
      </span>
    </footer>
  );
}
