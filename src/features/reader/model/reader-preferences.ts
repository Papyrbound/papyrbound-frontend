export const readerThemes = [
  { value: "White", label: "White" }, { value: "Silver", label: "Silver" },
  { value: "Paper", label: "Sepia" }, { value: "Dark", label: "Night" },
  { value: "Solarized", label: "Solarized" }, { value: "Custom", label: "Custom" },
];
export const readerFooters = [
  { value: "chapter-title-progress", label: "Chapter pages · Chapter · Progress" },
  { value: "chapter-title-book", label: "Chapter pages · Chapter · Book pages" },
  { value: "book-title-progress", label: "Book pages · Chapter · Progress" },
  { value: "title-book", label: "Chapter · Book pages" },
  { value: "none", label: "No footer" },
] as const;
export type ReaderPreferences = { layout?: "scroll" | "single" | "spread"; readingWidth?: number; footer?: typeof readerFooters[number]["value"]; customBackground?: string; customForeground?: string; fontSize: number; zoom: number; fit: "width" | "page" | "original"; spread: boolean; direction: "ltr" | "rtl"; measure?: "Narrow" | "Comfortable" | "Wide"; margins?: "Narrow" | "Comfortable" | "Wide" };
export const defaultReaderPreferences: ReaderPreferences = { fontSize: 20, zoom: 1, fit: "width", spread: false, direction: "ltr", measure: "Comfortable", margins: "Comfortable", layout: "scroll", footer: "chapter-title-progress" };

/** Reading surfaces are independent of the surrounding application's theme. */
export function readerSurface(page: string, preferences?: Pick<ReaderPreferences, "customBackground" | "customForeground">) {
  if (page === "Silver") return { background: "#e4e4e7", foreground: "#27272a", muted: "#52525b" };
  if (page === "Solarized") return { background: "#002b36", foreground: "#93a1a1", muted: "#839496" };
  if (page === "Custom") return { background: preferences?.customBackground ?? "#f3f0e7", foreground: preferences?.customForeground ?? "#343434", muted: preferences?.customForeground ?? "#69665f" };
  if (page === "Dark") return { background: "#1A1918", foreground: "#F2F1EE", muted: "#B5B4AF" };
  if (page === "White") return { background: "#ffffff", foreground: "#343434", muted: "#6b6b6b" };
  return { background: "#f3f0e7", foreground: "#343434", muted: "#69665f" };
}
export function validReaderPreferences(value: unknown): value is ReaderPreferences {
  if (!value || typeof value !== "object") return false;
  const item = value as ReaderPreferences;
  return Number.isInteger(item.fontSize) && item.fontSize >= 14 && item.fontSize <= 32 &&
    Number.isFinite(item.zoom) && item.zoom >= 0.5 && item.zoom <= 2 && (item.fit === "width" || item.fit === "page" || item.fit === "original") &&
    typeof item.spread === "boolean" && (item.direction === "ltr" || item.direction === "rtl") &&
    (item.measure === undefined || ["Narrow", "Comfortable", "Wide"].includes(item.measure)) &&
    (item.margins === undefined || ["Narrow", "Comfortable", "Wide"].includes(item.margins)) &&
    (item.layout === undefined || ["scroll", "single", "spread"].includes(item.layout)) &&
    (item.readingWidth === undefined || Number.isInteger(item.readingWidth) && item.readingWidth >= 40 && item.readingWidth <= 100) &&
    (item.footer === undefined || readerFooters.some(footer => footer.value === item.footer)) &&
    (item.customBackground === undefined || /^#[0-9a-f]{6}$/i.test(item.customBackground)) &&
    (item.customForeground === undefined || /^#[0-9a-f]{6}$/i.test(item.customForeground));
}
