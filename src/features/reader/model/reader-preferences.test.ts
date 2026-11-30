import assert from "node:assert/strict";
import { test } from "node:test";
import { defaultReaderPreferences, readerSurface, validReaderPreferences } from "./reader-preferences";

test("new page settings validate while older reader settings stay compatible", () => {
  const value = { ...defaultReaderPreferences, layout: "spread", footer: "none", readingWidth: 90, customBackground: "#001122", customForeground: "#ffffff" };
  assert.equal(validReaderPreferences(value), true);
  for (const changes of [{ layout: "unknown" }, { footer: "unknown" }, { readingWidth: 101 }, { readingWidth: 0 }, { readingWidth: 75.5 }, { customBackground: "url(https://example.com)" }, { customForeground: "red" }]) {
    assert.equal(validReaderPreferences({ ...value, ...changes }), false);
  }
  assert.equal(validReaderPreferences({ fontSize: 20, zoom: 1, fit: "page", spread: false, direction: "ltr" }), true);
});

test("page themes and custom colors resolve independently of the app theme", () => {
  assert.equal(readerSurface("Silver").background, "#e4e4e7");
  assert.equal(readerSurface("Solarized").background, "#002b36");
  assert.equal(readerSurface("Custom", { customBackground: "#123456", customForeground: "#ffffff" }).foreground, "#ffffff");
  assert.equal(readerSurface("Dark").foreground, "#F2F1EE");
});
