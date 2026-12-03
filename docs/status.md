# Papyrbound — Status

Last updated: December 2, 2026. Fast-changing state only; stable reference is in [project-context.md](project-context.md).

## Branches

- `review-fixes`: the 2 December review fixes, branched from `devel-ui`. Not pushed yet.
- `devel-ui`: active product direction (shadcn/ui, Base Maia). Its latest commit, `00bb615` (collection editor grid/list), is local only.
- Local `main` is far behind `origin/main`. Merge `devel-ui` into `main` soon after this work lands.
- Experimental, not the chosen direction: `codex/heroui-migration`, `codex/boardui-redesign`, `codex/homepage-redesign`, `codex/panels-inspired-reader`.

## Latest checks

- `npm test`: 80 passed, 0 failed
- `cargo test`: 8 passed, 1 ignored (needs a real CBZ over 250 MiB)
- TypeScript, ESLint, `cargo clippy` and `npm run build` are clean

## Next steps

- [ ] Run the Tauri app on Windows and check: an import lands in `<app data>/library`, an older library migrates on first launch, comic pages load, and nothing hits the CSP.
- [ ] Decide what happens to custom reading lists made before creation was removed. Converting them to collections would let the remaining reading-list editing code go.
- [ ] Push `devel-ui` and `review-fixes`, open the PR into `devel-ui`, then merge `devel-ui` into `main`.

## Notes

- React hydration error #418 only appears when an exported page is loaded with a trailing slash (`/library/`). The header picks its controls with `usePathname()`, so `/library/` renders differently from the pre-rendered `/library`. The app never loads those URLs, so there is nothing to fix. When testing the export with a static server, load paths without a trailing slash.

## Later

- Profile very large CBZ files.
- Virtualize very large libraries and the collection editor.
- Verify the native installer.
