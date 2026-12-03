import assert from "node:assert/strict";
import { test } from "node:test";
import { comicPageNumber, comicPreviewPages, readingTime } from "./comic-preview-pages";

test("comic previews stay bounded and include the current page at either boundary", () => {
  assert.deepEqual(comicPreviewPages(0, 163), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(comicPreviewPages(20, 163), [16, 17, 18, 19, 20, 21, 22, 23, 24]);
  assert.deepEqual(comicPreviewPages(162, 163), [154, 155, 156, 157, 158, 159, 160, 161, 162]);
  assert.deepEqual(comicPreviewPages(8, 163, 5), [6, 7, 8, 9, 10]);
  assert.deepEqual(comicPreviewPages(1, 3), [0, 1, 2]);
  assert.deepEqual(comicPreviewPages(0, 1), [0]);
  assert.equal(comicPreviewPages(500, 10000).length, 9);
});

test("reading time reads as minutes and seconds, then hours and minutes", () => {
  assert.equal(readingTime(0), "0:00");
  assert.equal(readingTime(493.7), "8:13");
  assert.equal(readingTime(3600 + 5 * 60), "1h 05m");
  assert.equal(readingTime(-4), "0:00");
});

test("page jumps accept only whole page numbers within the comic", () => {
  assert.equal(comicPageNumber(" 9 ", 163), 8);
  assert.equal(comicPageNumber("163", 163), 162);
  for (const value of ["", "0", "-1", "1.5", "1e2", "164", "Infinity", "9007199254740993"]) {
    assert.equal(comicPageNumber(value, 163), undefined);
  }
});
