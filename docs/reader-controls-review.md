# Reader controls review

## Follow-up: minimal reader chrome

Removed the contrasting header/footer surfaces, title/author block, chapter
dropdown styling, progress track and large Previous/Next buttons. Contents,
annotations (books only) and bookmarks are compact icons on the left; reading
tools remain on the right. Small section/chapter/percentage labels sit directly
on the reading surface. Finish reading moved into the context menu.

Browser verification covered both readers, white/dark EPUB surfaces, contents,
arrow-key scrolling/page navigation, focus mode and the completion menu entry.
TypeScript, targeted ESLint and all 74 tests passed.

Screenshots: [white reader](design-preview/reader-controls/minimal-reader-white.jpg),
[dark reader](design-preview/reader-controls/minimal-reader-dark.jpg).

## Follow-up: comic page previews

Added a compact bottom drawer inspired by the supplied YACReader page-flow
reference. The penultimate comic toolbar button, the context menu's Page previews
action, and S toggle it. It resizes the canvas instead of covering the page.
Click a thumbnail, use the drawer's previous/next buttons, or enter a page number
and press Enter to navigate. Escape closes previews before closing the reader.

Browser checks confirmed thumbnail selection, page-number validation, direct
jumps, S toggling, Escape dismissal, context-menu access and right-to-left order.
Only five nearby resources are requested, including at archive boundaries; unit
tests cover that bound and reject invalid or out-of-range page numbers.

[Page preview drawer screenshot](design-preview/reader-controls/comic-page-drawer.jpg).

The drawer now uses a 200 ms height/opacity transition, with thumbnail position
transitions and a shared selection outline. It reuses the reading motion easing
and reduced-motion context. Browser verification confirmed selection, closing,
reopening with S, and an immediate (0 s) transition with Reduce animations enabled.
The application's motion preference was restored after checking.

Comic annotations were subsequently removed from the reader, its context menu,
shortcut help and sidebar. Bookmarks remain available; book annotations retain
their existing behavior. The initial review below records the earlier layout pass.

## Scope

Reviewed the EPUB and CBZ readers against the supplied YACReader references.
Retained Papyrbound's shadcn components, warm surfaces and existing reading
preferences. The reader now fills the window with one compact toolbar and a
small progress/navigation footer. Focus mode hides both bars.

## Findings addressed

- Arrow navigation was skipped when a button had focus, including the Close
  button focused on opening. Reader keys now have a shared policy and work from
  toolbar buttons, while typing, text selection and open overlays retain their
  own keyboard behavior.
- EPUB arrows previously skipped entire chapters. They now scroll a screen
  within the current chapter, crossing to the adjacent chapter at its boundary.
  Iframe handlers use the latest reader state, including after preference changes.
- Contents were duplicated between a popup and a chapter selector. One searchable
  contents/page picker replaces both. Choosing the current entry only dismisses
  the picker rather than resetting the reader's loading state.
- Tool popovers now share one open state. Search and saved-passage navigation
  dismiss their panels after choosing a result.
- The comic context menu now groups navigation, fit modes, original size, spreads,
  reading direction, zoom, notes, bookmarks and keyboard help. EPUB selection
  actions retain dictionary lookup, highlighting, notes and copying.
- Comic images retain their original resource and native dimensions. Default
  fitting avoids enlarging small images; Original size displays native pixels.
  Explicit zoom remains available. This does not improve a low-resolution source.

## Browser verification

Used the locally imported three-page CBZ and two-section Paper Boat EPUB fixtures.

| Check | Result |
| --- | --- |
| Comic arrows from focused Close | Advanced and returned between pages |
| Manga direction shortcut J | Left arrow advanced with right-to-left enabled |
| G and typing in the page picker | Opened picker; typing/arrows did not turn pages |
| W, +, 0, D | Native 720px width, 125% zoom, reset and two-image spread observed |
| Fit page | Complete page centered within the reading canvas |
| Ctrl+Shift+F and ? | Hid controls; help restored controls and opened |
| Comic right-click | Custom grouped menu with shortcut labels observed |
| EPUB arrows | Scroll position advanced within the chapter |
| Ctrl+Home / Ctrl+End | Selected first / last section |
| Ctrl+F and typing | Search opened; input arrows did not navigate chapters |
| Escape from EPUB content | Closed the reader |
| Compact 768px window | Toolbar fit; document width equaled viewport width |

Screenshots: [before](design-preview/reader-controls/before.jpg),
[comic fit page](design-preview/reader-controls/comic-fit-page.jpg),
[comic context menu](design-preview/reader-controls/comic-context-menu.jpg),
[EPUB](design-preview/reader-controls/epub-after.jpg),
[compact window](design-preview/reader-controls/reader-compact.jpg).

## Automated checks

All 70 tests passed, including the new key-policy and screen-pagination
regressions and Original-size preference persistence. TypeScript, targeted ESLint,
`git diff --check` and the production build passed.

## Limits

These checks cover the browser frontend with original generated fixtures, not a
new native Tauri build. Native archive extraction, background decoding and large
comic performance remain separate backend work. Mac Command shortcuts are
covered by the shared key-policy tests, not a physical Mac keyboard session.
