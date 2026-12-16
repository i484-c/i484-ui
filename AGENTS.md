# AGENTS.md — i484-ui

## Purpose
Personal UI component library and framework-agnostic design tokens (`@ishibashi/i484-ui`) implementing the `i484デザイン` system:
- Concept: 「粒立ちで分ける」— clear pastel syrup (`--i484-syrup`) × pure white grains (`--i484-grain`, `1px` crisp outer outline `--i484-grain-outline`, grounded contact shadow, `20px` gap) × recessed borderless wells (`--i484-well`) × floating overlays (`--i484-float`, `--i484-float-shadow`)
- Themes & Color: 2 base themes (`light`, `dark`) × 12 Japanese matte pigments (`shu`..`haicha`) × 3 OKLCH tint densities (`minimal`, `standard`, `deep`)
- Shape & Typography: Firm rounded cube geometry (`8px` card / `6px` control / `4px` small, progressive `corner-shape: squircle`, no pill buttons), `@phosphor-icons/react` (`weight="bold"`), `MOBO Patched` (200/400/600/700 unicode-range chunked WOFF2, modified from MOBO) + `Recursive Patched` (Recursive instanced `MONO=1, CASL=0.4`)
- Motion: 5-vocabulary crisp dense elasticity (GPU-composited first) — むにっ (`0.98x` zero-delay press, zero squash/stretch) / すーっ (`bounce: 0` glide for large surfaces & fast `110ms` exits) / ぷるん (single-overshoot return: `bounce: 0.14` controls, `0.07` cards) / きゅぽんっ (crisp two-beat tuck `0.88x` -> release `1.06x`, `bounce: 0.24` for daily toggles & confirmations) / ポロロン (user-triggered grain arpeggio & drop cascade: `30ms` / `22ms` stagger capped at 6 grains / `150ms`) + `0ms` keyboard-initiated actions (`CommandPalette`)

## Architecture
- **Layer 1 (`src/tokens/tokens.css` -> `i484-ui/tokens.css`)**: Pure CSS custom properties usable in any stack (React, Astro, plain HTML, etc.).
- **Optional Fonts (`src/fonts/fonts.css` -> `i484-ui/fonts.css`)**: Self-hosted `MOBO Patched` + `Recursive Patched` WOFF2 assets (generated via `scripts/build-fonts.py`).
- **Layer 2 (`src/components/*` -> `i484-ui` + `i484-ui/styles.css`)**: React 19 + TypeScript + CSS Modules wrapping `@base-ui/react`, `motion`, and `@phosphor-icons/react`.
- **Playground (`playground/`)**: Interactive catalog app (`pnpm dev`, port `4320`) to inspect all components across 2 themes × 12 accents × 3 tint strengths.

## Verification Commands
- Lint: `pnpm lint` (`ultracite check src/ playground/`)
- Typecheck: `pnpm typecheck` (`tsc --noEmit`)
- Library build: `pnpm build` (outputs `dist/index.js`, `dist/index.d.ts`, `dist/i484-ui.css`, `dist/tokens.css`, `dist/fonts/`)
- Playground dev server: `pnpm dev` (`http://localhost:4320`)

## Operational Boundaries
- `DESIGN.md` is gitignored; keep personal design reference notes there.
- Keep `tokens.css` 100% framework-agnostic (zero React/JS dependency).
- Never use `transition: all` or `ease-in` in UI motion. Always respect `prefers-reduced-motion: reduce`.
- Mobile touch hygiene: Interactive controls and custom drag/swipe/long-press surfaces must disable accidental text selection (`user-select: none` inside `@supports (user-select: none)`), iOS callouts (`-webkit-touch-callout: none`), and native tap flash (`-webkit-tap-highlight-color: transparent`), while keeping readable prose, tables, code, and inputs selectable.
- Action surface grammar (有粒 / 無面): Use **有粒 (`1px solid var(--i484-grain-outline)` + `--i484-control-shadow`)** for forward/upward/commit/active actions (`primary`, `secondary`, `danger`, active tab/segment/chip, independent triggers); use **無面 (`transparent` + `--i484-muted`, revealing `--i484-well` + subtle 1px ring on hover, and dynamic `--i484-press-recess-shadow` only on `:active`)** for backward/dismiss/cancel actions alongside convex buttons (`ghost`, card `×`); use `soft` (flat `--i484-well` + subtle 1px ring, `--i484-press-recess-shadow` on `:active`) for standalone reset/revert actions; use dashed `1px` `--i484-well-dash` for unselected `FilterChip` slots and `--i484-track-shadow` exclusively for structural grooves (`SegmentedControl`, `Tabs`, `ToggleGroup`, `DetentSlider`).
- Git workflow: After verification passes, you may commit and push changes directly to `main` (staging only files from the current task) without asking for confirmation first.
- Promotion rule: Promote motion patterns into `src/components/` (or absorb into existing components) when they are both frequently reused and non-trivial ("ちょいむず" edge cases: touch-action, timers, keyboard, 0fr collapse, width locking); keep one-off experiments in `playground/`.
