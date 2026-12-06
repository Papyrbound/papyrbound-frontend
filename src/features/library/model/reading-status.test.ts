import assert from "node:assert/strict";
import { test } from "node:test";
import { readingStatus } from "./reading-status";

test("reading status reads as plain words", () => {
  assert.equal(readingStatus(0), "Not started");
  assert.equal(readingStatus(45), "45% read");
  assert.equal(readingStatus(100), "Finished");
  assert.equal(readingStatus(120), "Finished");
});
