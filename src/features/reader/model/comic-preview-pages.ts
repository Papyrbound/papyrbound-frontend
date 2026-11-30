/** Keep previews bounded so opening a long comic never decodes the entire archive. */
export function comicPreviewPages(index: number, total: number) {
  const count = Math.min(5, total);
  const start = Math.max(0, Math.min(index - 2, total - count));
  return Array.from({ length: count }, (_, offset) => start + offset);
}

export function comicPageNumber(value: string, total: number) {
  if (!/^[1-9]\d*$/.test(value.trim())) return;
  const page = Number(value);
  if (Number.isSafeInteger(page) && page <= total) return page - 1;
}
