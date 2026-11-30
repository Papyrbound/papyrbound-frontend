# Warm reference palette

The user's instruction to adopt the reference colors supersedes the earlier
request to preserve Papyrbound's palette. Dark surfaces, text hierarchy, borders
and six semantic tint families match the supplied reference. Light mode uses a
warm companion palette with darker text to maintain readability.

## Checked

1. **Settings in both themes — verified.** Rendered dark CSS values match the
   reference: shell `#131211`, surface `#1A1918`, tray `#141312`, control
   `#252422`, field `#232220`, foreground `#F2F1EE`, secondary `#B5B4AF`.
   [Dark settings](design-preview/warm-palette/settings-dark.jpg),
   [light settings](design-preview/warm-palette/settings-light.jpg).
2. **Library and menu — verified.** Sidebar selection, details, floating menu,
   radio indicators and primary action remain distinguishable.
   [Library menu](design-preview/warm-palette/library-menu-dark.jpg).
3. **Reader — verified.** EPUB Dark pages use the warm surface and text colors.
   The comic viewer also uses the reference shell for its canvas. White and
   Paper reading preferences remain independently selectable.
   [Dark EPUB](design-preview/warm-palette/reader-dark.jpg).
4. **Reading activity — verified.** The heatmap and legend use matching semantic
   intensity tokens instead of unrelated neutral utility colors.
   [Activity](design-preview/warm-palette/activity-dark.jpg).

Green/success, blue/info, yellow/warning, rose/danger, orange/attention and
purple/identity expose background, border, text and solid tokens. Toast status
icons use the semantic text colors, destructive actions use rose, and the
dictionary attribution uses the link color. Tint pair contrast was checked
numerically; this pass did not trigger every toast variant in the browser.

## Validation

- Normal UI text has at least 4.80:1 contrast in light mode and 5.50:1 in dark
  mode across the checked background, tray, popover, selection, field and control
  surfaces. Disabled text is intentionally excluded from this normal-text check.
- All six semantic text/tint-background pairs pass 4.5:1 in both themes.
- TypeScript, ESLint and all 62 model/persistence tests passed.
- Browser console errors were empty at the end of the review. Original light
  theme and Comics context were restored; opening readers records normal activity.
- This verifies shared tokens and representative rendered pages, not complete
  accessibility compliance or a packaged native installer.
