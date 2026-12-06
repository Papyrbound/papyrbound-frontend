"use client";
/* eslint-disable @next/next/no-img-element -- Original local comic resources are blob URLs. */

import { useEffect, useId } from "react";
import { AnimatePresence, m } from "motion/react";
import { readingEase, useReadingMotion } from "@/shared/ui/reading-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useLocalUIState } from "@/shared/hooks/use-local-ui-state";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Collapsible, CollapsibleContent } from "@/shared/ui/collapsible";
import { Tooltip } from "@/shared/ui/tooltip";
import { comicPageNumber, comicPreviewPages, readingTime } from "../model/comic-preview-pages";
import type { ReaderArchive } from "../model/reader-archive";

export function ComicPageDrawer({ archive, index, rtl, open, readingSeconds, navigate, onClose }: {
  archive: ReaderArchive; index: number; rtl: boolean; open: boolean; readingSeconds: number;
  navigate: (index: number) => void; onClose: () => void;
}) {
  const reduced = useReadingMotion();
  return <Collapsible open={open} className="shrink-0">
    <CollapsibleContent id="comic-page-previews" className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-200 ease-out data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0 motion-reduce:transition-none" style={reduced ? { transitionDuration: "0s" } : undefined}>
      <PagePreviews archive={archive} index={index} rtl={rtl} readingSeconds={readingSeconds} navigate={navigate} onClose={onClose} />
    </CollapsibleContent>
  </Collapsible>;
}

function PagePreviews({ archive, index, rtl, readingSeconds, navigate, onClose }: Omit<Parameters<typeof ComicPageDrawer>[0], "open">) {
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
  return <section aria-label="Comic page previews" className="border-t border-soft-border bg-tray px-3 pb-2.5 pt-3 sm:px-5">
    <div className="flex items-center justify-center gap-1 sm:gap-3">
      <Tooltip content="Previous page"><Button size="icon-sm" variant="ghost" aria-label="Previous preview page" disabled={index === 0} onClick={() => select(index - 1)}>{rtl ? <ArrowRight /> : <ArrowLeft />}</Button></Tooltip>
      <nav aria-label="Page thumbnails" dir={rtl ? "rtl" : "ltr"} className="relative flex min-w-0 items-end justify-center gap-1.5 overflow-x-auto px-1 py-1 sm:gap-2.5">
        <AnimatePresence initial={false} mode="popLayout">
          {comicPreviewPages(index, total).map(position => <m.div key={archive.entries[position].path} layout={reduced ? false : "position"}
            initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, scale: reduced || position === index ? 1 : 0.9 }} exit={{ opacity: 0, y: reduced ? 0 : 8 }} transition={transition} className="min-w-0 shrink">
            {/* A thumbnail, not a button-shaped control: the page, its number
                centred underneath, and no hover fill. */}
            <button type="button" aria-label={`Read page ${position + 1}`} aria-current={position === index ? "page" : undefined}
              className={`relative flex min-w-0 cursor-pointer flex-col items-center gap-1.5 rounded-control p-1 outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none ${position === index ? "" : "opacity-60 hover:opacity-100 focus-visible:opacity-100"}`} style={reduced ? { transitionDuration: "0s" } : undefined} onClick={() => select(position)}>
              <span className="relative block">
                {position === index && <m.span aria-hidden="true" layoutId={reduced ? undefined : selectionId} initial={false} transition={transition} className="absolute -inset-[3px] rounded-[7px] ring-2 ring-foreground/85" />}
                <img src={archive.resource(archive.entries[position].path)} alt="" draggable={false} className="relative block h-[clamp(3.5rem,11dvh,6.5rem)] w-[clamp(2.25rem,7vw,4.5rem)] rounded-[4px] bg-shade-1 object-cover shadow-sm" />
              </span>
              <span className={`relative text-[11px] tabular-nums ${position === index ? "font-medium text-foreground" : "text-muted-foreground"}`}>{position + 1}</span>
            </button>
          </m.div>)}
        </AnimatePresence>
      </nav>
      <Tooltip content="Next page"><Button size="icon-sm" variant="ghost" aria-label="Next preview page" disabled={index === total - 1} onClick={() => select(index + 1)}>{rtl ? <ArrowLeft /> : <ArrowRight />}</Button></Tooltip>
    </div>
    <div className="mt-2 flex items-center gap-3 text-[11px] tabular-nums text-muted-foreground">
      <span className="hidden shrink-0 sm:inline">Time reading {readingTime(readingSeconds)}</span>
      <div role="progressbar" aria-label="Pages read" aria-valuemin={1} aria-valuemax={total} aria-valuenow={index + 1} aria-valuetext={`Page ${index + 1} of ${total}`} className="h-1 min-w-12 flex-1 overflow-hidden rounded-full bg-shade-2" dir={rtl ? "rtl" : "ltr"}>
        <div className="h-full rounded-full bg-foreground/80 transition-[width] duration-200 motion-reduce:transition-none" style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>
      <form className="flex shrink-0 items-center gap-1.5" onSubmit={event => {
        event.preventDefault();
        const next = comicPageNumber(page, total);
        setInvalid(next === undefined);
        if (next !== undefined) select(next);
      }}>
        <label htmlFor="comic-preview-page">Page</label>
        <Input id="comic-preview-page" inputMode="numeric" autoComplete="off" value={page} aria-invalid={invalid} aria-describedby={invalid ? "comic-page-error" : undefined} onChange={event => { setPage(event.target.value); setInvalid(false); }} className="h-6 w-12 px-1 text-center text-[11px] tabular-nums" />
        <span>of {total}</span>
        <button type="submit" className="sr-only">Go to page</button>
      </form>
      <Tooltip content="Close previews (S or Esc)"><Button size="icon-compact" variant="ghost" aria-label="Close page previews" onClick={onClose}><X /></Button></Tooltip>
    </div>
    {invalid && <p id="comic-page-error" role="alert" className="mt-1 text-right text-[11px] text-destructive">Enter a page from 1 to {total}.</p>}
  </section>;
}
