/** The scriptless EPUB frame uses a horizontal viewport for paginated layouts. */
export function readerViewport(document: Document, window: Window) {
  const node = document.getElementById("reader-viewport");
  const size = node ? node.clientWidth : window.innerHeight;
  const extent = node ? node.scrollWidth : document.documentElement.scrollHeight;
  const position = node ? node.scrollLeft : window.scrollY;
  const max = Math.max(0, extent - size);
  const step = node ? size + 48 : size * 0.9;
  const total = Math.max(1, node ? Math.ceil((extent + 48) / step - 0.01) : Math.ceil(extent / size));
  const offset = max ? position / max : 1;
  return { node, size, extent, position, max, step, total, offset, columns: node ? Number(window.getComputedStyle(document.getElementById("reader-chapter")!).columnCount) : 1, physicalTotal: node ? Number(document.getElementById("reader-chapter")?.dataset.readerPageCount) || total : total, page: Math.min(total, Math.max(1, Math.round(offset * (total - 1)) + 1)) };
}

export function scrollReaderOffset(document: Document, window: Window, offset: number) {
  const view = readerViewport(document, window);
  if (view.node) view.node.scrollLeft = Math.round(offset * (view.total - 1)) * view.step;
  else window.scrollTo(0, view.max * offset);
}

export function measureReaderSpread(document: Document, window: Window) {
  const view = readerViewport(document, window);
  const chapter = document.getElementById("reader-chapter");
  const pad = document.getElementById("reader-page-pad");
  if (!view.node || !chapter || !pad) return;
  pad.style.display = "none";
  const columns = Number(window.getComputedStyle(chapter).columnCount);
  const columnWidth = (view.node.clientWidth + 48) / columns;
  const count = Math.round((view.node.scrollWidth + 48) / columnWidth);
  chapter.dataset.readerPageCount = String(count);
  // A final odd column occupies the left page of its own spread.
  if (columns === 2 && count % 2) pad.style.display = "block";
}

export function revealReaderNode(node: Element | null | undefined, document: Document, window: Window) {
  node?.scrollIntoView({ block: "center", inline: "center" });
  const view = readerViewport(document, window);
  if (view.node) view.node.scrollLeft = Math.round(view.node.scrollLeft / view.step) * view.step;
}
