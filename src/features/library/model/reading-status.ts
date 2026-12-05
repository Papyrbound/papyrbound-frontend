/** A title's reading state in words: Not started, a percentage read, or
 *  Finished. The same words as the library's Show filter. */
export function readingStatus(progress: number) {
  return progress >= 100 ? "Finished" : progress > 0 ? `${progress}% read` : "Not started";
}
