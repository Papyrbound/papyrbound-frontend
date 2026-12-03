/** A title's reading state in words: New, a percentage read, or Finished. */
export function readingStatus(progress: number) {
  return progress >= 100 ? "Finished" : progress > 0 ? `${progress}% read` : "New";
}
