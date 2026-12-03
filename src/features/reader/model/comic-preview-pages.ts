/** Keep previews bounded so opening a long comic never decodes the entire archive. */
export function comicPreviewPages(index: number, total: number, limit = 9) {
  const count = Math.min(limit, total);
  const start = Math.max(0, Math.min(index - Math.floor(count / 2), total - count));
  return Array.from({ length: count }, (_, offset) => start + offset);
}

/** Reading time as m:ss under an hour, then hours and minutes. */
export function readingTime(seconds: number) {
  const total = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(total / 3600), minutes = Math.floor((total % 3600) / 60);
  return hours ? `${hours}h ${String(minutes).padStart(2, "0")}m` : `${minutes}:${String(total % 60).padStart(2, "0")}`;
}

export function comicPageNumber(value: string, total: number) {
  if (!/^[1-9]\d*$/.test(value.trim())) return;
  const page = Number(value);
  if (Number.isSafeInteger(page) && page <= total) return page - 1;
}
