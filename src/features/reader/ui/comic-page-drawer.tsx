"use client";
/* eslint-disable @next/next/no-img-element -- Original local comic resources are blob URLs. */

import { useEffect, useId } from "react";
import { AnimatePresence, m } from "motion/react";
import { readingEase, useReadingMotion } from "@/shared/ui/reading-motion";
import { ArrowLeft, ArrowRight, ArrowUp, X } from "lucide-react";
import { useLocalUIState } from "@/shared/hooks/use-local-ui-state";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Collapsible, CollapsibleContent } from "@/shared/ui/collapsible";
import { TooltipHint } from "@/shared/ui/tooltip";
import { comicPageNumber, comicPreviewPages } from "../model/comic-preview-pages";
import type { ReaderArchive } from "../model/reader-archive";

export function ComicPageDrawer({ archive, index, rtl, open, navigate, onClose }: {
  archive: ReaderArchive; index: number; rtl: boolean; open: boolean;
  navigate: (index: number) => void; onClose: () => void;
}) {
  const reduced = useReadingMotion();
  return <Collapsible open={open} className="shrink-0">
    <CollapsibleContent id="comic-page-previews" className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-200 ease-out data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0 motion-reduce:transition-none" style={reduced ? { transitionDuration: "0s" } : undefined}>
      <PagePreviews archive={archive} index={index} rtl={rtl} navigate={navigate} onClose={onClose} />
    </CollapsibleContent>
  </Collapsible>;
}

function PagePreviews({ archive, index, rtl, navigate, onClose }: Omit<Parameters<typeof ComicPageDrawer>[0], "open">) {
  const reduced = useReadingMotion();
  const selectionId = useId();
  const transition = { duration: reduced ? 0 : 0.2, ease: readingEase };
  const [page, setPage] = useLocalUIState(String(index + 1));
  const [invalid, setInvalid] = useLocalUIState(false);
  useEffect(() => { setPage(String(index + 1)); setInvalid(false); }, [index, setPage, setInvalid]);
  const total = archive.entries.length;
  function select(next: number) {
    if (next !== index) navigate(next);
  }
  return <section aria-label="Comic page previews" className="border-t border-soft-border bg-tray px-3 py-2 sm:px-5">
    <div className="mb-2 flex items-center justify-between gap-3">
      <h2 className="text-xs font-medium">Page previews <span className="ml-2 font-normal tabular-nums text-muted-foreground">{index + 1} / {total}</span></h2>
      <TooltipHint content="Close previews (S or Esc)"><Button size="icon-xs" variant="ghost" aria-label="Close page previews" onClick={onClose}><X /></Button></TooltipHint>
    </div>
    <div className="flex items-center justify-center gap-2 sm:gap-4">
      <TooltipHint content="Previous page"><Button size="icon-sm" variant="ghost" aria-label="Previous preview page" disabled={index === 0} onClick={() => select(index - 1)}>{rtl ? <ArrowRight /> : <ArrowLeft />}</Button></TooltipHint>
      <nav aria-label="Page thumbnails" dir={rtl ? "rtl" : "ltr"} className="relative flex min-w-0 items-center justify-center gap-2 overflow-x-auto px-1 py-1">
        <AnimatePresence initial={false} mode="popLayout">
          {comicPreviewPages(index, total).map(position => <m.div key={archive.entries[position].path} layout={reduced ? false : "position"}
            initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, scale: reduced || position === index ? 1 : 0.94 }} exit={{ opacity: 0, y: reduced ? 0 : 8 }} transition={transition} className="min-w-0 shrink">
            <Button variant="ghost" aria-label={`Read page ${position + 1}`} aria-current={position === index ? "page" : undefined}
              className={`relative h-auto min-w-0 flex-col gap-1 rounded-control p-1 transition-opacity motion-reduce:transition-none ${position === index ? "hover:bg-transparent" : "opacity-55 hover:opacity-100 focus-visible:opacity-100"}`} style={reduced ? { transitionDuration: "0s" } : undefined} onClick={() => select(position)}>
              {position === index && <m.span aria-hidden="true" layoutId={reduced ? undefined : selectionId} initial={false} transition={transition} className="absolute inset-0 rounded-control bg-selected-strong ring-2 ring-ring" />}
              <img src={archive.resource(archive.entries[position].path)} alt="" draggable={false} className="relative h-[clamp(4rem,16dvh,9rem)] w-[clamp(2.5rem,10vw,6rem)] rounded-sm object-contain" />
              <span className="relative text-[11px] tabular-nums">{position + 1}</span>
            </Button>
          </m.div>)}
        </AnimatePresence>
      </nav>
      <TooltipHint content="Next page"><Button size="icon-sm" variant="ghost" aria-label="Next preview page" disabled={index === total - 1} onClick={() => select(index + 1)}>{rtl ? <ArrowLeft /> : <ArrowRight />}</Button></TooltipHint>
    </div>
    <form className="mt-2 flex items-center justify-center gap-2" onSubmit={event => {
      event.preventDefault();
      const next = comicPageNumber(page, total);
      setInvalid(next === undefined);
      if (next !== undefined) select(next);
    }}>
      <label htmlFor="comic-preview-page" className="text-xs text-muted-foreground">Page</label>
      <Input id="comic-preview-page" inputMode="numeric" autoComplete="off" value={page} aria-invalid={invalid} aria-describedby={invalid ? "comic-page-error" : undefined} onChange={event => { setPage(event.target.value); setInvalid(false); }} className="h-7 w-16 text-center text-xs tabular-nums" />
      <Button size="icon-xs" variant="secondary" type="submit" aria-label="Go to preview page"><ArrowUp /></Button>
      {invalid && <p id="comic-page-error" role="alert" className="text-xs text-destructive">Enter 1–{total}.</p>}
    </form>
  </section>;
}
