import limits from "./file-size-limits.json";
import type { LibraryKind } from "./library-kind";

/** Also consumed by the native file service; import and reading must agree. */
export const libraryFileSizeLimits = limits;

export function validateLibraryFileSize(size: number, kind: LibraryKind) {
  if (!Number.isSafeInteger(size) || size <= 0) throw new Error("This file is empty or has an invalid size.");
  if (size > limits[kind]) {
    const format = kind === "comics" ? "CBZ comic" : "EPUB book";
    const limit = kind === "comics" ? "1 GiB" : "250 MiB";
    throw new Error(`This ${format} is ${(size / (1024 * 1024)).toFixed(1)} MiB. The limit is ${limit}.`);
  }
}
