export type ReaderAction = "next" | "previous" | "page-down" | "page-up" | "scroll-down" | "scroll-up" | "start" | "end" | "first" | "last" | "focus" | "search" | "contents" | "bookmarks" | "annotations" | "help" | "increase" | "decrease" | "reset" | "fit-width" | "fit-page" | "fit-original" | "spread" | "direction" | "previews" | "finish";

type Key = Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey" | "shiftKey" | "repeat" | "isComposing" | "defaultPrevented">;

export function readerKeyAction(event: Key, context: { kind: "books" | "comics"; rtl: boolean; editable: boolean; button: boolean; blocked: boolean }): ReaderAction | undefined {
  if (event.defaultPrevented || event.isComposing || event.altKey || context.blocked) return;
  const key = event.key.toLowerCase();
  const command = event.ctrlKey || event.metaKey;
  if (command && event.shiftKey && key === "f") return event.repeat ? undefined : "focus";
  if (context.editable) return;
  if (command) {
    if (key === "f") return "search";
    if (key === "home") return "first";
    if (key === "end") return "last";
    if (["+", "="].includes(key)) return "increase";
    if (key === "-") return "decrease";
    if (key === "0") return "reset";
    return;
  }
  // Preserve Shift+arrow text selection and widget/button activation.
  if (event.shiftKey && key.startsWith("arrow")) return;
  if (key === "arrowright" || key === "arrowleft") {
    const forward = context.kind === "comics" && context.rtl ? "arrowleft" : "arrowright";
    return key === forward ? "next" : "previous";
  }
  if (key === "pagedown" || key === " " && !context.button && !event.shiftKey) return "page-down";
  if (key === "pageup" || key === " " && !context.button && event.shiftKey) return "page-up";
  if (key === "arrowdown") return "scroll-down";
  if (key === "arrowup") return "scroll-up";
  if (key === "home") return "start";
  if (key === "end") return "end";
  if (["+", "="].includes(key)) return "increase";
  if (key === "-") return "decrease";
  if (event.repeat) return;
  if (key === "0") return "reset";
  if (key === "g") return "contents";
  if (key === "b") return "bookmarks";
  if (key === "n" && context.kind === "books") return "annotations";
  if (key === "?" || key === "f1") return "help";
  if (context.kind === "comics") {
    if (key === "s") return "previews";
    if (key === "w") return "fit-original";
    if (key === "d") return "spread";
    if (key === "j") return "direction";
  }
}

/** Undefined means the viewport is already at the boundary. */
export function readerPageScroll(top: number, height: number, viewport: number, direction: -1 | 1) {
  const max = Math.max(0, height - viewport);
  const target = Math.max(0, Math.min(max, top + direction * Math.max(1, viewport * 0.9)));
  return Math.abs(target - top) > 2 ? target : undefined;
}

export const readerShortcutHints = [
  { label: "Previous / next page", keys: ["←", "→"] },
  { label: "Scroll a screen", keys: ["Page Up", "Page Down"] },
  { label: "Scroll forward / back", keys: ["Space", "Shift Space"] },
  { label: "First / last section", keys: ["Ctrl / ⌘", "Home / End"] },
  { label: "Search text or find a comic page", keys: ["Ctrl / ⌘", "F"] },
  { label: "Contents / bookmarks / annotations", keys: ["G", "B", "N"] },
  { label: "Zoom or text size", keys: ["+", "−", "0 reset"] },
  { label: "Hide or show reading controls", keys: ["Ctrl / ⌘", "Shift", "F"] },
  { label: "Reader shortcut help", keys: ["?"] },
];

export function readerHints(comic: boolean) {
  const hints = readerShortcutHints.map(hint => comic && hint.label === "Contents / bookmarks / annotations" ? { label: "Pages / bookmarks", keys: ["G", "B"] } : hint);
  return comic ? [...hints, { label: "Toggle page previews", keys: ["S"] }] : hints;
}
