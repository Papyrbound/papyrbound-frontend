import assert from "node:assert/strict";
import { test } from "node:test";
import { readerKeyAction, readerPageScroll, readerHints } from "./reader-shortcuts";

const key = (key: string, extra = {}) => ({ key, ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, repeat: false, isComposing: false, defaultPrevented: false, ...extra });
const context = { kind: "comics" as const, rtl: false, editable: false, button: false, blocked: false };

test("reader arrows work from the initially focused Close button and respect manga direction", () => {
  assert.equal(readerKeyAction(key("ArrowRight"), { ...context, button: true }), "next");
  assert.equal(readerKeyAction(key("ArrowLeft"), { ...context, rtl: true }), "next");
  assert.equal(readerKeyAction(key("ArrowRight"), { ...context, rtl: true }), "previous");
  assert.equal(readerKeyAction(key("ArrowRight"), { ...context, kind: "books", rtl: true }), "next");
});

test("typing, menus, composition, selection and normal button activation retain their keys", () => {
  assert.equal(readerKeyAction(key("ArrowRight"), { ...context, editable: true }), undefined);
  assert.equal(readerKeyAction(key("ArrowRight"), { ...context, blocked: true }), undefined);
  for (const extra of [{ isComposing: true }, { defaultPrevented: true }, { shiftKey: true }, { altKey: true }, { ctrlKey: true }]) {
    assert.equal(readerKeyAction(key("ArrowRight", extra), context), undefined);
  }
  assert.equal(readerKeyAction(key(" "), { ...context, button: true }), undefined);
  assert.equal(readerKeyAction(key("n"), { ...context, editable: true }), undefined);
  assert.equal(readerKeyAction(key(" ", { shiftKey: true }), context), "page-up");
});

test("reader shortcuts support both command modifiers without repeated focus toggles", () => {
  for (const modifier of [{ ctrlKey: true }, { metaKey: true }]) {
    assert.equal(readerKeyAction(key("f", modifier), context), "search");
    assert.equal(readerKeyAction(key("f", { ...modifier, shiftKey: true }), context), "focus");
    assert.equal(readerKeyAction(key("f", { ...modifier, shiftKey: true, repeat: true }), context), undefined);
    assert.equal(readerKeyAction(key("End", modifier), context), "last");
  }
  assert.equal(readerKeyAction(key("w"), context), "fit-original");
  assert.equal(readerKeyAction(key("w"), { ...context, kind: "books" }), undefined);
  assert.equal(readerKeyAction(key("?"), context), "help");
});

test("screen pagination scrolls within a chapter before crossing its boundary", () => {
  assert.equal(readerPageScroll(0, 2400, 800, 1), 720);
  assert.equal(readerPageScroll(1500, 2400, 800, 1), 1600);
  assert.equal(readerPageScroll(1600, 2400, 800, 1), undefined);
  assert.equal(readerPageScroll(0, 2400, 800, -1), undefined);
  assert.equal(readerPageScroll(0, 400, 800, 1), undefined);
});

test("comics keep bookmarks but exclude annotation shortcuts and help", () => {
  assert.equal(readerKeyAction(key("n"), context), undefined);
  assert.equal(readerKeyAction(key("n"), { ...context, kind: "books" }), "annotations");
  assert.equal(readerKeyAction(key("b"), context), "bookmarks");
  assert.equal(readerHints(true).some(hint => hint.keys.includes("N")), false);
  assert.equal(readerHints(false).some(hint => hint.keys.includes("N")), true);
});

test("page preview shortcut is comic-only and leaves text input alone", () => {
  assert.equal(readerKeyAction(key("s"), context), "previews");
  assert.equal(readerKeyAction(key("s"), { ...context, kind: "books" }), undefined);
  assert.equal(readerKeyAction(key("s"), { ...context, editable: true }), undefined);
  assert.equal(readerKeyAction(key("s"), { ...context, blocked: true }), undefined);
});
