import type { ReadingSession } from "@/features/reader/model/reading-state";

const DAY = 24 * 60 * 60 * 1000;

/** "Today", "Yesterday", "3 days ago", then a short date ("Nov 28"). */
export function relativeDay(iso: string, now = new Date()) {
  const date = new Date(iso);
  const start = (value: Date) => new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
  const days = Math.round((start(now) - start(date)) / DAY);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return shortDate(iso, now);
}

/** "Nov 28", with the year only when it isn't this one ("Aug 3, 2025"). */
export function shortDate(iso: string, now = new Date()) {
  const date = new Date(iso);
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", ...(date.getFullYear() !== now.getFullYear() ? { year: "numeric" } : {}) });
}

/** "3h 12m", "45m", or "Under a minute". */
export function duration(seconds: number) {
  const minutes = Math.round(seconds / 60);
  if (minutes < 1) return "Under a minute";
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

/** "2.4 MB", "640 KB". */
export function fileSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** A title's total reading time and the day its first session began. */
export function readingTotals(sessions: ReadingSession[], bookId: string) {
  const own = sessions.filter((session) => session.bookId === bookId);
  return {
    seconds: own.reduce((total, session) => total + session.seconds, 0),
    started: own.map((session) => session.date).sort()[0],
  };
}
