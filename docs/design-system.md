# Papyrbound — Design System & UI/UX Context

## Purpose and scope

Papyrbound is a modern desktop reader for EPUB books and CBZ comics. It should
provide a refined, intuitive, distraction-free reading experience and feel like
a thoughtfully crafted desktop product. Prioritize simplicity, readability,
responsiveness, and purposeful interactions.

This document is the current design direction for new and revised interfaces.
Earlier design and motion documents record implementation history; where their
guidance conflicts with this direction, follow this document. Existing behavior
and user preferences should be preserved as interfaces are refined.

## Core directive

Use HeroUI for visual inspiration, Uber Base for design foundations, Apple Human
Interface Guidelines for user experience, and shadcn/ui for component
implementation. These are references rather than templates. Develop
Papyrbound's own recognizable visual identity.

Prioritize usability over decoration, clarity over complexity, consistency over
novelty, and purposeful design over visual trends.

## Visual language

Adopt a modern, refined, approachable visual language inspired by HeroUI while
retaining shadcn/ui as the component architecture.

- Use soft, intentional corner radii that suit the element's function and size.
- Differentiate surfaces subtly, with minimal reliance on visible borders.
- Keep typography clean, balanced, and readable.
- Maintain consistent component proportions and compact, comfortable controls.
- Use subtle shadows and elevation where separation is necessary.
- Treat light and dark themes as equally considered versions of the interface.
- Refine hover, focus, active, selected, and disabled states consistently.
- Give component variants a semantic purpose.

Avoid excessive rounding, unnecessary gradients, heavy shadows, decorative
effects, and animation that does not improve the experience. The interface
should feel premium without becoming visually overwhelming.

## Foundations and semantic intent

Draw on Uber Base's consistency, hierarchy, and semantic approach. Components
should communicate their purpose, with prominence reflecting action importance.

| Intent | Purpose | Existing shadcn implementation |
| --- | --- | --- |
| Primary | The main action in a context | `default` button variant |
| Secondary | A supporting action | `secondary` or `outline`, according to the shared pattern |
| Tertiary | A low-emphasis contextual action | `ghost` or `link` |
| Danger | A destructive action | `destructive` |

These intent names describe design roles; preserve the existing shadcn API unless
a shared component change requires otherwise. Avoid choosing visual variants
independently for otherwise equivalent actions.

### Typography

Use a consistent scale with defined sizes, weights, line heights, and roles for
page titles, section headings, body text, control labels, and metadata. Typography
should establish hierarchy without excessive color or decoration. Keep headings
appropriate to a desktop workspace rather than oversized dashboard displays.

Reading typography is independently configurable. Respect and preserve choices
for font, text size, line spacing, margins, themes, and other reading preferences.

### Spacing, layout, and tokens

Use a consistent spacing system with intentional alignment, predictable padding,
and sufficient whitespace. Avoid arbitrary values and inconsistent dimensions.
Prefer shared patterns over isolated adjustments for individual screens.

Centralize reusable decisions for:

- Semantic colors and light/dark surface roles.
- Typography and hierarchy.
- Spacing and component dimensions.
- Border radii.
- Elevation.
- Motion.
- Component interaction states.

The existing semantic CSS/Tailwind tokens live in
[src/app/globals.css](../src/app/globals.css). Shared component styles belong in
[src/shared/ui](../src/shared/ui). Extend these foundations when a reusable role
is missing instead of scattering hardcoded values through feature components.

## Desktop experience

Draw on Apple Human Interface Guidelines for clarity, simplicity, familiarity,
predictability, user control, and accessible desktop interactions.

- Give navigation, actions, and content an immediately recognizable purpose.
- Reduce cognitive load by removing unnecessary elements and distractions.
- Keep books, comics, and reading content as the primary focus.
- Use familiar sidebars, toolbars, context menus, keyboard shortcuts, search,
  resizable panels, preference dialogs, and native-feeling window layouts.
- Make interaction outcomes predictable.
- Expose essential functionality immediately and disclose advanced controls
  progressively without cluttering the interface.
- Provide clear, timely feedback for loading, importing, saving, navigation,
  updating content, and recoverable failures.
- Preserve personalization and preferences across sessions.

The reading interface deserves particular attention: controls should support a
comfortable, immersive environment and recede when the reader focuses on content.

## Component architecture

Use shadcn/ui as the primary foundation, customized intentionally for Papyrbound.
Use HeroUI as a visual reference rather than introducing its component library.
Do not accept the default shadcn appearance without considering its fit.

Components must be reusable, composable, accessible, type-safe, consistent,
maintainable, and extensible. Reuse the components in `src/shared/ui`; add missing
shadcn components before creating custom primitives. Keep component behavior,
visual styling, and application logic clearly separated.

Retain the project's technical foundation: Tauri, Rust, Next.js, TypeScript,
Tailwind CSS, Motion/CSS transitions, semantic tokens, and reusable components.
Frontend architecture and interactions must remain compatible with the desktop
environment and packaged application.

Use publicly available references. Do not copy proprietary premium component
source code or assets.

## Motion and interaction

Motion should explain relationships, provide feedback, and improve perceived
responsiveness. Use restrained transitions for sidebars, dialogs, menus, hover
and selection states, navigation, loading, and reading controls when useful.

Avoid excessive bouncing, distracting effects, decorative motion, or transitions
that delay an action. Interaction should remain available immediately. Reuse
shared motion patterns rather than setting unrelated timings across screens.

Respect both the system's reduced-motion setting and the application's reduced
animation preference. Motion must not be required to understand state changes.

## Accessibility and states

Support keyboard navigation, predictable focus movement, visible focus
indicators, screen-reader labels and status feedback, sufficient contrast, and
reduced motion from the beginning. Make selection and active states understandable
without relying on color alone. Keep controls usable at compact window sizes and
with user-selected text sizes.

Similar elements should look and behave similarly in both themes. Loading,
empty, error, success, disabled, hover, focus, and selection states are part of
the component design rather than afterthoughts.

## Papyrbound's identity

The application should feel minimal, sophisticated, calm, modern, cohesive,
content-focused, intuitive, premium, and native to the desktop.

Avoid generic dashboard aesthetics, excessive card-based layouts, unnecessary
badges, oversized headings, heavy shadows, and visual clutter. Introduce visual
elements for a recognizable purpose rather than decoration alone.

## Decision framework

Before designing or implementing an interface, consider:

1. Does this improve the user experience?
2. Is the purpose immediately understandable?
3. Is it consistent with the existing design system?
4. Can the interaction be simplified?
5. Does it respect accessibility?
6. Does it feel appropriate for a desktop application?
7. Does it support the content rather than distract from it?
8. Is the visual treatment intentional?

## Reference sources and implementation

The November 2026 implementation pass uses these public references:

- [HeroUI theming](https://heroui.com/en/docs/react/getting-started/theming):
  semantic surface and foreground variables, coordinated themes, and reusable
  component styling. Papyrbound retains its shadcn/Base UI behavior and neutral
  palette; HeroUI is not a runtime dependency.
- [Uber Base dimensions](https://base.uber.com/6d2425e9f/p/598458-dimensions):
  consistent spacing in increments of four. Revised screens use the shared
  Tailwind spacing scale instead of fractional layout measurements.
- [Apple toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars):
  prioritize useful commands, disclose secondary options progressively, and
  provide a reliable way to restore hidden reading controls.
- [Apple accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility):
  keyboard operation, readable text, contrast in both themes, and state indicators
  that include labels or icons.

### Shared defaults

| Role | Default |
| --- | --- |
| Page title | 24px / 32px, semibold |
| Section title | 18px / 24px, semibold |
| Control label | 13px / 20px |
| Metadata | 12px / 18px |
| Standard control height | 32px; existing compact variants remain available |
| Button radius | Pill-shaped; icon-only buttons are circular |
| Field / menu / dialog radius | 12px / 16px / 24px |
| Section and selection radius | 24px and 12px |
| Book cover radius | 4–6px |
| Fast / normal / panel transition | 120ms / 180ms / 220ms |

Floating controls use the popover surface and restrained elevation. Shared
controls follow [HeroUI's softer radius direction](https://heroui.com/en/docs/react/migration/styling)
through shared semantic tokens. Segmented controls and menu rows retain inset
corners that fit their parent surface. Control heights and sidebar spacing remain
unchanged.

Content sections use subtle fills or separators; nested profile activity sections use
separators instead of additional cards. Book artwork keeps its own proportions
and small corner radius. Search and the library switcher keep their existing
dimensions.

Reading Now places captions and progress outside cover artwork. Reading titles
use a list with explicit Selected, Available, and Locked states. Activity charts
start at the first available account week. Settings separate appearance, reading,
and library preferences, and their preview shares the reader's surface palette.

The EPUB reader exposes text width and margins alongside its existing appearance
settings. These preferences persist and remain compatible with older settings
and backups. Both readers offer a distraction-free view; the visible restore
button and Ctrl/Command+Shift+F restore controls, including from EPUB content.

### Verification for this pass

- 52 model and persistence tests pass, including older preferences and responsive
  EPUB layout rendering. ESLint, TypeScript, and the production build pass.
- Browser checks cover light and dark themes, 900px and 1280px desktop widths,
  Reading Now, reading titles, settings, profile activity, and original EPUB/CBZ
  test files. Reading preferences were changed and verified after reload.
- The muted text token has at least 4.5:1 contrast on the default and selected
  surfaces in both themes. This is a token check, not a complete accessibility
  certification.
- This pass verifies the frontend in the browser. It does not replace testing
  the newly styled interface in a fresh native installer.


## Active shadcn preset

Preset `bbVJxYW` uses Maia, Inter with inherited heading typography, Lucide,
default radii, default menu surfaces, and subtle menu highlights. The existing
Papyrbound light/dark colors and chart colors remain authoritative instead of
installing the preset's neutral color values.

Shared controls use the official Base UI Maia style recipes. Preserve the
app-specific calendar dropdowns, tooltip delay, reader context-menu bridge,
focus restoration and dismissal behavior when updating these components.
Book-cover rounding remains a content-specific choice; cards, dialogs and
controls follow the Maia surface and control shapes.

## Surface and hierarchy refinement

The supplied layered desktop UI references refine the Maia foundation, with
semantic surface roles: `shell` for app chrome,
`surface` for the content canvas, `tray` for grouped content, `field` for inputs,
`control` for supporting actions, and `popover` for floating surfaces. Their
theme-specific values come from the shared color tokens.

Use 24px dialog corners, 16px group/menu corners, 12px controls and 8px menu items
or segmented-control interiors. This proportional scale overrides the preset's
blanket pill rounding. Book covers retain their separate 6px token; switches,
avatars and progress tracks retain their functional shapes.

Group related content with whitespace and type hierarchy, not containers (see "Whitespace over
containers" below). Use compact semibold section labels, medium-weight row titles, and readable
secondary descriptions. Reserve solid primary buttons for the main action;
supporting actions use secondary or ghost variants. Status colors convey actual
meaning, with labels and icons accompanying color. Selection uses a persistent
surface change, hover uses a separate transient surface, and keyboard focus
retains a visible ring. Floating surfaces use the shared restrained menu shadow.

### Warm reference palette

The user's later instruction to adopt the reference colors supersedes the earlier
palette-preservation constraint. Dark mode uses the reference's exact warm values:
shell `#131211`, surface `#1A1918`, tray `#141312`, raised `#1F1E1C`, control
`#252422`, field `#232220`, selected `#262523`, strong selection `#2A2927`,
solid/text `#F2F1EE`, secondary text `#B5B4AF`, tertiary `#9C9B96`, disabled
`#6E6D69`, and link `#7FB2F5`. Hairline, control and strong borders use
`#2A2927`, `#33322F` and `#45443F` respectively. Light mode is described under
"Light mode, elevation and colour meaning" below.

Green/success, blue/info, yellow/warning, rose/danger, orange/attention and
purple/identity expose background, border, text and solid tokens. Dark values
match the reference. Use these colors only where their status meaning applies.
The Dark reading page uses the same warm surface/text colors; White and Paper
remain independently selectable reading themes.

## Light mode, elevation and colour meaning

December 2026. Sources: the user's issue-tracker reference, Uber Base Elevation 2.0, Apple HIG Color,
Rauno Freiberg's "Invisible Details of Interaction Design" and Cloudflare's Kumo.

- **All-white light mode.** Pages sit on a white canvas (`#FFFFFF`) raised from a neutral grey shell
  (`#F2F2F1`) that holds the sidebar and header. Dark mode keeps the warm palette above.
- **Status in words.** Reading state is plain muted text ("New", "45% read", "Finished") in a fixed,
  right-aligned column, not coloured chips. Tints are kept for the rare place where colour itself is
  the message, always with a label (HIG).
- **One meaning per colour.** Blue is reserved for focus rings, links and interactive emphasis (HIG).
- **Contrast is checked, not guessed.** Every light text and tint pair meets WCAG AA, and focus rings
  are at least 3:1. `prefers-contrast: more` strengthens secondary text and edges in both modes.
- **Elevation only for interactive layers.** The canvas (content) and the current sidebar item are the
  only lifted surfaces; menus and dialogs keep the menu shadow. Elevated surfaces get their edge from
  the shadow, without an extra stroke (Base).
- **Motion never makes people wait.** Interactions stay interruptible, frequent actions get little or
  no motion, and transitions keep spatial consistency (Rauno).
- **Hairline controls, one accent.** Controls use hairline edges and a single accent colour, as in
  Kumo; status colour stays in pills and progress.

## Whitespace over containers

Groups of related content do not get boxes. A section is a heading, then its rows, then generous space
before the next heading, as in Panels and the issue-tracker reference.

- Hierarchy comes from type: small muted label, then a large semibold title, then semibold section
  headings, then rows with muted keys and regular values.
- Space separates sections (about 32px before a heading); rows sit close (about 4px apart).
- Interactive rows show a rounded hover surface instead of a permanent outline.
- Keep containers for things that are genuinely separate surfaces: the page canvas, menus, dialogs,
  popovers, covers, and previews that stand in for an object, such as the reading page preview.
- Controls and states look different from each other. The current page is raised (a white pill with a
  soft shadow). Text fields are recessed (a grey field, no shadow). Switchers are plain labels with a
  chevron that only highlight on hover. Nothing else in the sidebar should look like the current page.

## Fluid Functionalism foundation

Shared primitives come from Fluid Functionalism's Base UI registry (`@fluid` in `components.json`, MIT): button, dialog, select, tabs, switch, slider, tooltip, context menu, dropdown, checkbox, input, textarea, card and breadcrumb. Install or refresh one with `npx shadcn@latest add @fluid/base/<name>`, then move it into `src/shared/ui`. The remaining shadcn pieces (sheet, popover, alert dialog, sidebar, calendar) take the same radius and colour tokens.

- **Shape.** `FluidProvider shape="rounded"` in the root layout: controls and rows 8px, menus and sections 12px, dialogs 16px.
- **Size.** Two control heights: default 36px, compact 28px for dense rows and toolbars.
- **Type.** Display 28/34, section 16/22, body 13/20, caption 12/16.
- **Colour.** Fluid's neutral palette, with four values darkened to meet WCAG AA: muted text, selected rows, the focus ring and destructive text.
- **Buttons.** Primary is reserved for the one main action on a screen. Use tertiary (outlined) for secondary actions and ghost inside toolbars and rows.
- **Settings pattern.** A section nav on the left (group labels, icon items, a filled pill for the current section). On the right, a section title and description over label/description rows, each with its control on the right, split by hairlines. Use it wherever a screen groups many preferences.
- **Motion.** Fluid renders full `motion` elements, so `LazyMotion` is not strict.
