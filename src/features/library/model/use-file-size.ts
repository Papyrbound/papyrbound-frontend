"use client";

import { useEffect, useState } from "react";
import type { SampleBook } from "@/features/home/model/sample-books";
import { getImportedFile } from "./import-storage";
import { demoFile } from "./demo-data";

/** The size in bytes of a title's stored or bundled demo file, once it is known. */
export function useFileSize(book: SampleBook | undefined) {
  const [size, setSize] = useState<{ id: string; bytes: number }>();
  const id = book?.id;
  const imported = !!book?.sourceId;
  const sample = book ? demoFile(book) : undefined;
  useEffect(() => {
    if (!id || (!imported && !sample)) return;
    let active = true;
    void (async () => {
      const bytes = imported
        ? (await getImportedFile(id))?.size
        : Number((await fetch(sample!, { method: "HEAD" })).headers.get("content-length")) || undefined;
      if (active && bytes) setSize({ id, bytes });
    })().catch(() => {});
    return () => { active = false; };
  }, [id, imported, sample]);
  return size && size.id === id ? size.bytes : undefined;
}
