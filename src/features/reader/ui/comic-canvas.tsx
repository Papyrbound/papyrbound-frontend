"use client";
/* eslint-disable @next/next/no-img-element -- Local comic images use archive blob URLs. */
import { useRef, type RefObject } from "react";
import { useLocalUIState } from "@/shared/hooks/use-local-ui-state";
import type { ReaderArchive } from "../model/reader-archive";
import type { ReaderPreferences } from "../model/reader-preferences";
export function ComicCanvas({ archive, pages, preferences, scroller, offset, onReady, onScroll, onError }: {
  archive: ReaderArchive; pages: number[]; preferences: ReaderPreferences; scroller: RefObject<HTMLDivElement | null>;
  offset: number; onReady: () => void; onScroll: () => void; onError: () => void;
}) {
  const loaded = useRef(new Set<number>());
  const [dimensions, setDimensions] = useLocalUIState<Record<number, { width: number; height: number }>>({});
  const fitPage = preferences.fit === "page";
  const original = preferences.fit === "original";
  return <div ref={scroller} tabIndex={0} aria-label="Comic pages" className="min-h-0 flex-1 overflow-auto bg-reader-canvas outline-none focus-visible:ring-2 focus-visible:ring-ring" onScroll={onScroll}>
    <div className={`mx-auto flex justify-center gap-0 ${preferences.direction === "rtl" ? "flex-row-reverse" : "flex-row"} ${fitPage ? "items-center p-3" : "min-h-full items-start"}`} style={{ width: original ? "max-content" : `${preferences.zoom * 100}%`, minWidth: original ? "100%" : undefined, height: fitPage ? `${preferences.zoom * 100}%` : undefined }}>
      {pages.map((page, position) => {
        const leftPage = preferences.direction === "rtl" ? position === pages.length - 1 : position === 0;
        const binding = pages.length === 1 ? "center" : leftPage ? "right" : "left";
        return <div key={page} className={`flex min-w-0 ${binding === "right" ? "justify-end" : binding === "left" ? "justify-start" : "justify-center"} ${original ? "shrink-0" : "flex-1"} ${fitPage ? "h-full items-center" : ""}`}>
        <img src={archive.resource(archive.entries[page].path)} alt={`Comic page ${page + 1}`} draggable={false} className={`block ${original ? "max-w-none" : "max-w-full"} ${fitPage ? "max-h-full object-contain" : "h-auto"}`} style={{ objectPosition: `${binding} center`, width: dimensions[page] ? dimensions[page].width * preferences.zoom : undefined, height: fitPage && dimensions[page] ? dimensions[page].height * preferences.zoom : undefined }} onLoad={(event) => {
          const image = event.currentTarget;
          setDimensions(current => ({ ...current, [page]: { width: image.naturalWidth, height: image.naturalHeight } }));
          loaded.current.add(page);
          if (loaded.current.size !== pages.length) return;
          const node = scroller.current;
          if (node) node.scrollTop = Math.max(0, node.scrollHeight - node.clientHeight) * offset;
          onReady();
        }} onError={onError} />
      </div>;
      })}
    </div>
  </div>;
}
