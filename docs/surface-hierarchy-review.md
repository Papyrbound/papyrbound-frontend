# Surface hierarchy implementation and review

Reviewed on 2026-11-29, on `devel-ui`, against the supplied layered desktop UI
references. shadcn/Base UI remains the component foundation.

## Applied design principles

- Semantic shell, content surface, grouped tray, field and control roles reuse
  Papyrbound's existing light/dark palette. No original palette values changed;
  a comparison confirmed all 53 hex/RGB color declarations were preserved.
- Dialogs use 24px corners, groups and menus 16px, controls 12px, and inner
  menu items/segments 8px. Covers, switches and avatars retain functional shapes.
- Supporting controls have subtle surfaces and borders. Primary actions retain
  solid contrast; New collection in the toolbar is secondary to Import.
- Floating menus share restrained elevation. Hover, persistent selection and
  keyboard focus have distinct treatments. Destructive colors remain semantic.
- Appearance, Reading, Library, Dictionary and Accessibility settings each use
  one shared group surface, with consistent row titles, descriptions and dividers.

## Browser review

The local frontend was inspected at 1280 × 720 and approximately 800px wide.
Saved screenshots were visually inspected. The browser contained original EPUB
and CBZ test fixtures; demo content stayed off. Light theme, Comics context and
grid view were restored. Opening readers records normal reading activity.

1. **Settings and shared controls — checked, refinements verified.** Grouped
   surfaces, descriptions, selected theme, dropdowns and off/on switches were
   reviewed in both themes. Strengthened dark segmented selections and off-state
   switch visibility without introducing new palette colors.
   [Light](design-preview/surface-review/01-settings-light.jpg),
   [dark menu](design-preview/surface-review/02-settings-dark-menu.jpg),
   [lower settings](design-preview/surface-review/18-settings-lower-light.jpg).
2. **Library, shelves and details — checked.** Grid/list views, menu elevation,
   selected rows, toolbar controls, file information and the populated Finished
   shelf remained consistent and legible.
   [Library](design-preview/surface-review/03-library-dark.jpg),
   [filter](design-preview/surface-review/04-filter-dark.jpg),
   [shelf](design-preview/surface-review/07-finished-dark.jpg).
3. **Collections and dialogs — checked, checkbox visibility fixed.** Empty
   collections and creation forms were reviewed. Unchecked boxes were too faint
   in dark dialogs; their outlines now use the existing muted foreground color.
   Forms were cancelled without creating or deleting records.
   [Dark dialog](design-preview/surface-review/06-collection-dialog-dark.jpg),
   [light dialog](design-preview/surface-review/19-collection-checkbox-light.jpg).
4. **Profile, editor, activity and reading titles — checked.** Profile surfaces,
   editor fields, avatar selection, activity tab and title rows were reviewed.
   Corrected “1 Comics” to “1 Comic” and verified after refreshing the page.
   Profile edits were cancelled.
   [Profile](design-preview/surface-review/08-profile-dark.jpg),
   [editor](design-preview/surface-review/09-profile-editor-dark.jpg),
   [titles](design-preview/surface-review/11-titles-dark.jpg).
5. **Annotations and Reading Now — checked.** Expanded annotations retained
   readable metadata, quoted passages and notes. The home view retained its
   content-focused layout and progress/details hierarchy.
   [Annotations](design-preview/surface-review/15-annotations-dark.jpg),
   [Reading Now](design-preview/surface-review/12-reading-now-dark.jpg).
6. **EPUB and comic readers — checked visually.** Both test files opened. Reader
   controls, chapter/page selectors and appearance popovers used the shared
   styling; close actions returned to the app. Book typography was preserved.
   [EPUB](design-preview/surface-review/16-epub-options-dark.jpg),
   [comic options](design-preview/surface-review/14-comic-options-dark.jpg).
7. **Compact layout and console — checked.** Settings descriptions wrapped,
   controls stayed usable and no document-level horizontal overflow appeared at
   the tested compact width (791px scroll width, 801px viewport). The viewport
   override was reset. Final captured browser console errors were empty.
   [Compact settings](design-preview/surface-review/17-settings-compact-dark.jpg).

## Verification scope

ESLint, TypeScript, all 62 model/persistence tests and the production build passed,
including generation of all 12 static pages. Shared components retain their existing behavior APIs,
event propagation, delayed tooltips and focus rings. Settings groups use named
sections and stable React IDs.

This review covers primary pages and representative controls. It does not certify
every state, screen-reader output, every reader layout, native OS file pickers or
the packaged Tauri application. Development routes sometimes compiled before
navigation completed; pending-navigation captures were excluded from the report.
