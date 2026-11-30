import assert from "node:assert/strict";
import { test } from "node:test";
import { libraryFileSizeLimits, validateLibraryFileSize } from "./file-size-limits";

test("comics allow up to 1 GiB while EPUBs retain their 250 MiB limit", () => {
  assert.doesNotThrow(() => validateLibraryFileSize(251 * 1024 * 1024, "comics"));
  for (const kind of ["books", "comics"] as const) {
    assert.doesNotThrow(() => validateLibraryFileSize(libraryFileSizeLimits[kind], kind));
    assert.throws(() => validateLibraryFileSize(libraryFileSizeLimits[kind] + 1, kind), kind === "comics" ? /CBZ comic.*1 GiB/ : /EPUB book.*250 MiB/);
    assert.throws(() => validateLibraryFileSize(0, kind), /empty/);
  }
});
