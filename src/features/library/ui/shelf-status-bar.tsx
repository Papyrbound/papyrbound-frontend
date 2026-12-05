"use client";

import { Image as ImageIcon, Images } from "lucide-react";
import { COVER_SIZES, useWorkspace } from "@/app-shell/workspace-store";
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
  /** Shows the cover size slider while the book grid is visible. */
  coverSize?: boolean;
}) {
  const { view, coverSize: size, setCoverSize } = useWorkspace();
  return (
    <footer className="flex h-9 shrink-0 items-center justify-between gap-4 bg-background px-5 text-xs text-muted-foreground md:px-[30px]">
      <Tooltip content={label}><span className="min-w-0 truncate" tabIndex={0}>{label}</span></Tooltip>
      <span className="flex shrink-0 items-center gap-4">
        <span>{count}{total !== undefined && total !== count ? ` of ${total}` : ""} {unit}{(total ?? count) === 1 ? "" : "s"}</span>
        {coverSize && view === "grid" && (
          <span className="hidden items-center gap-2 sm:flex">
            <Images aria-hidden="true" className="size-3.5" />
            <span className="w-28">
              <Slider
                label="Cover size"
                size="compact"
                showValue={false}
                min={COVER_SIZES.min}
                max={COVER_SIZES.max}
                step={8}
                value={size}
                onChange={(value) => setCoverSize(typeof value === "number" ? value : value[0])}
              />
            </span>
            <ImageIcon aria-hidden="true" className="size-4" />
          </span>
        )}
      </span>
    </footer>
  );
}
