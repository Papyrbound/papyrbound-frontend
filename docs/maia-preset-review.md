# Maia preset implementation and browser review

Preset: `bbVJxYW`. Branch: `devel-ui`.

The official shadcn CLI decoded the preset as Maia, Inter, Lucide, default
radii, default menu surfaces and subtle menu accents. Its neutral palette and
chart colors were excluded: all 88 existing Papyrbound color declarations
remain unchanged. Official Base UI Maia component recipes were transformed
for the project's aliases and merged into the existing shared components.
The app's calendar selectors, delayed tooltips, reader bridge and focus/event
behavior were retained. No dependency versions changed.

## Review steps

Browser review used the local frontend at 1280 × 720, plus an approximately
800px-wide desktop viewport. Screenshots below were saved and inspected.
The browser contained two original EPUB test fixtures and one CBZ fixture;
demo content remained off. Light theme, Comics context and grid view were
restored at the end. Opening readers records normal reading activity.

1. **Reading Now and book/comic switching — fixed and verified.** The switcher
   opens with radio selection and updates contextual actions. A completed
   comic incorrectly said “Currently reading”; it now says “Finished reading.”
   Comics now use “Current page” instead of “Current chapter.”
   [Verified comic panel](design-preview/maia-review/24-comic-reading-fixed.jpg).
2. **Library grid, list, filters and context actions — checked.** Selected rows,
   toolbar controls, filter radio indicators and destructive menu actions use
   consistent shared styling. Escape dismisses menus. Long fixture titles fit
   through truncation or wrapping, with independently scrolling details.
   [Library filters](design-preview/maia-review/03-library-filter.jpg),
   [dark list](design-preview/maia-review/15-library-dark.jpg),
   [context menu](design-preview/maia-review/27-context-menu.jpg).
3. **Shelves and collections — fixed and verified.** Empty collection and shelf
   states, collection creation dialog, toolbar and bottom status bars were
   inspected. The Finished shelf used “Completed” in its breadcrumb/footer;
   default names now match the sidebar, including “Want to Read” capitalization.
   No user collections were created or removed during this pass.
   [Collection dialog](design-preview/maia-review/06-collection-dialog.jpg),
   [Finished shelf](design-preview/maia-review/29-finished-verified.jpg).
4. **Annotations — checked.** Group expansion, timestamps, action alignment,
   quoted passages and attached notes were inspected. At the compact desktop
   width the title truncates, notes wrap and the document does not overflow
   horizontally (scroll width 791px, viewport 801px).
   [Expanded annotations](design-preview/maia-review/22-annotations-expanded.jpg),
   [compact annotations](design-preview/maia-review/23-annotations-compact.jpg).
5. **Profile, titles, activity and settings — checked.** Profile editor, avatar
   choices, upload/banner buttons, title progress, theme controls and settings
   preview use the shared styles. Profile edits were cancelled. The activity
   calendar retained its week range and disabled dates before the account's
   creation date and after today. Light and dark surfaces were inspected.
   [Profile editor](design-preview/maia-review/10-profile-editor.jpg),
   [date picker](design-preview/maia-review/12-calendar.jpg),
   [reading titles](design-preview/maia-review/13-reading-titles.jpg),
   [settings](design-preview/maia-review/26-settings-light.jpg).
6. **EPUB and CBZ readers — checked visually.** Both original files opened;
   EPUB content stayed inside its centered column, reader appearance and
   bookmark popovers fit the viewport, and the comic previous-page button
   changed page 3 to page 2. Reader close actions returned to the app.
   [EPUB reader](design-preview/maia-review/16-epub-reader.jpg),
   [appearance popover](design-preview/maia-review/17-reader-appearance.jpg),
   [CBZ reader](design-preview/maia-review/25-comic-reader.jpg).

## Validation and limits

- TypeScript, lint and 62 model/persistence tests passed after the preset merge.
- After the review fixes, lint and all 62 tests passed again. The production
  build completed successfully, including TypeScript and all 12 static pages.
- All 88 palette declarations and the shared UI's explicit focus/event bindings
  were compared against the pre-preset revision and preserved.
- Browser console error capture was empty at the end of the review.
- This is a review of the primary pages and representative shared controls,
  not an exhaustive certification of every state. Native Tauri installer
  behavior, screen-reader output, OS file pickers, every reader layout mode,
  and every keyboard shortcut were not retested in this pass.
- First visits to several development routes spent time compiling. Screenshots
  captured during pending navigation were excluded from this report.
