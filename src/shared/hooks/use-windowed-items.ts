"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";

/** Lists shorter than this render every item, so ordinary libraries behave exactly as before. */
export const WINDOWING_THRESHOLD = 200;
const INITIAL_ITEMS = 60;
const OVERSCAN_ROWS = 3;

type Range = { start: number; end: number; before: number; after: number };

function scrollParent(element: HTMLElement): HTMLElement | undefined {
  for (let node = element.parentElement; node; node = node.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(node).overflowY)) return node;
  }
}

/**
 * Renders only the rows of a long list or CSS grid that are near the viewport.
 * Columns come from the grid's computed style and the row stride from rendered items,
 * so the container keeps its own responsive layout. Items must carry `data-window-item`
 * and share one row height.
 */
export function useWindowedItems<T extends HTMLElement>(count: number) {
  const ref = useRef<T>(null);
  const enabled = count > WINDOWING_THRESHOLD;
  const [range, setRange] = useState<Range>({ start: 0, end: INITIAL_ITEMS, before: 0, after: 0 });
  const current = useRef(range);

  useLayoutEffect(() => {
    const container = ref.current;
    if (!enabled || !container) return;
    const scroller = scrollParent(container);
    // Scroll events and resize observations already arrive at most once per frame.
    const update = () => {
      const items = container.querySelectorAll<HTMLElement>(":scope > [data-window-item]");
      if (!items.length) return;
      const style = getComputedStyle(container);
      const columns = Math.max(1, style.display === "grid" ? style.gridTemplateColumns.split(" ").filter(Boolean).length : 1);
      const stride = items.length > columns
        ? items[columns].offsetTop - items[0].offsetTop
        : items[0].offsetHeight + (parseFloat(style.rowGap) || 0);
      if (stride <= 0) return;
      const rows = Math.ceil(count / columns);
      // Distance from the top of the viewport to the first row, as if every row were rendered.
      // Screen distances are divided by the container's scale, such as a dialog's opening zoom.
      const box = container.getBoundingClientRect();
      const scale = container.offsetHeight ? box.height / container.offsetHeight : 1;
      const viewportTop = scroller ? scroller.getBoundingClientRect().top : 0;
      const height = scroller ? scroller.clientHeight : window.innerHeight;
      const offset = (box.top - viewportTop) / (scale || 1) + (parseFloat(style.paddingTop) || 0) - current.current.before;
      const firstRow = Math.min(rows, Math.max(0, Math.floor(-offset / stride) - OVERSCAN_ROWS));
      const lastRow = Math.min(rows, Math.max(firstRow + 1, Math.ceil((height - offset) / stride) + OVERSCAN_ROWS));
      const next = { start: firstRow * columns, end: Math.min(count, lastRow * columns), before: firstRow * stride, after: (rows - lastRow) * stride };
      const previous = current.current;
      if (next.start !== previous.start || next.end !== previous.end || next.before !== previous.before || next.after !== previous.after) {
        current.current = next;
        setRange(next);
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);
    if (scroller) observer.observe(scroller);
    const target = scroller ?? window;
    target.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      target.removeEventListener("scroll", update);
    };
  }, [count, enabled]);

  if (!enabled) return { ref, start: 0, end: count, style: undefined };
  // Scroll anchoring would shift the scroll position whenever the top padding changes.
  const style: CSSProperties = { paddingTop: range.before, paddingBottom: range.after, overflowAnchor: "none" };
  return { ref, start: range.start, end: Math.min(count, range.end), style };
}
