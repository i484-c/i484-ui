# AGENTS.md — i484-ui

## Purpose

Personal UI component library and framework-agnostic design tokens (`@ishibashi/i484-ui`) implementing the `Grain & Dense Elasticity` (ナタデココ／粒立ち) design system.

- Detailed design grammar, motion tokens, component catalog, and trilogy bridges live in `skills/i484-ui/references/`:
  - [grain-grammar.md](skills/i484-ui/references/grain-grammar.md)
  - [motion-spec.md](skills/i484-ui/references/motion-spec.md)
  - [component-catalog.md](skills/i484-ui/references/component-catalog.md)
  - [trilogy-bridges.md](skills/i484-ui/references/trilogy-bridges.md)

## Verification Commands

- Lint: `pnpm lint` (`oxlint && oxfmt --check`) / `pnpm lint:fix` (`oxlint --fix && oxfmt`)
- Typecheck: `pnpm typecheck` (`tsc --noEmit`)
- Library build: `pnpm build` (always runs `copy:tokens` after `vite.lib.config.ts` so `dist/tokens.css`, `dist/print.css`, `dist/bridges/`, and `dist/fonts/` are preserved)
- Playground build: `vite build` (outputs `dist-playground/` for GitHub Pages)
- Playground dev server: `pnpm dev` (`http://localhost:4320`)

## Operational Boundaries & Pitfalls

- Keep `src/tokens/tokens.css` 100% framework-agnostic (zero React/JS dependency).
- `I484Provider` uses `<LazyMotion features={domMax}>` **without** `strict` so host apps using `motion.*` do not throw while internal components use `m.*`.
- Never use `transition: all`, `ease-in`, rotating spinners (use `PororonLoader`), or ad-hoc motion vocabulary outside the 5 vocabularies (`むにっ` / `すーっ` / `ぷるん` / `きゅぽんっ` / `ポロロン` + `0ms` keyboard). Always respect `prefers-reduced-motion: reduce`.
- **Action surface grammar (有粒 / 無面)**:
  - **有粒** (`1px solid var(--i484-grain-outline)` + `--i484-control-shadow`) for forward/commit/active actions (`primary`, `secondary`, `danger`, active tab/segment/chip).
  - **無面** (`transparent` + `--i484-muted`, revealing `--i484-ghost-hover-bg` + `--i484-ghost-hover-ring` on hover, and `--i484-press-recess-shadow` only on `:active`, no close-icon rotation) for backward/dismiss/cancel actions alongside convex buttons (`ghost`, card/sheet/toast `×`).
  - Standalone revert actions use `soft` (`--i484-well` + subtle 1px ring + `--i484-press-recess-shadow` on `:active`); unselected `FilterChip` uses dashed `1px` `--i484-well-dash`; structural rails (`IndexRail`, `SegmentedControl`, `Tabs`, `ToggleGroup`, `DetentSlider`) use `--i484-track-shadow`.
- **Mobile touch hygiene**: Interactive controls and custom drag/swipe/long-press surfaces must disable accidental text selection (`@supports (user-select: none)`), iOS callouts (`-webkit-touch-callout: none`), and native tap flash (`-webkit-tap-highlight-color: transparent`), while keeping readable prose, tables, code, and inputs selectable.
- **Font rebuilds**: `scripts/build-fonts.py` requires `--optimize-chunks` for the 16-chunk `MOBO Patched` layout and emits `Recursive Patched` (`recursive-patched-latin*.woff2`).
- `DESIGN.md` is gitignored; keep personal design reference notes there.
- **Promotion rule**: Promote motion patterns into `src/components/` when frequently reused and non-trivial (touch-action, timers, keyboard, WAAPI collapse/drag); keep one-off experiments in `playground/`.
- **Git workflow**: After verification passes, commit and push changes directly to `main` (staging only files from the current task) without asking for confirmation first.
