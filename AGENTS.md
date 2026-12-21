# AGENTS.md — i484-ui

## Purpose

Publicly consumable UI component library and framework-agnostic design tokens (`@ishibashi/i484-ui`) implementing the `Grain & Dense Elasticity` (ナタデココ／粒立ち) design system. Code is MIT licensed; bundled fonts are SIL OFL 1.1. External pull requests are not actively accepted (see `SECURITY.md`), but the package is meant to be installed and used externally.

- User-facing guides live in `docs/` (`getting-started.md`, `theming.md`, `i18n-rtl.md`, `accessibility.md`, `security.md`, `browser-support.md`, `components.md`).
- Detailed design grammar, motion tokens, component catalog, and trilogy bridges live in `skills/i484-ui/references/`:
  - [grain-grammar.md](skills/i484-ui/references/grain-grammar.md)
  - [motion-spec.md](skills/i484-ui/references/motion-spec.md)
  - [component-catalog.md](skills/i484-ui/references/component-catalog.md)
  - [trilogy-bridges.md](skills/i484-ui/references/trilogy-bridges.md)

## Verification Commands

- Lint: `pnpm lint` (`oxlint && oxfmt --check`) / `pnpm lint:fix` (`oxlint --fix && oxfmt`)
- Typecheck: `pnpm typecheck` (`tsc --noEmit`)
- Unit / a11y tests: `pnpm test` (Vitest + Testing Library + axe-core in jsdom; single file: `pnpm exec vitest run src/components/foo.test.tsx`)
- E2E / browser QA: `pnpm test:e2e` (Playwright) and `pnpm qa:ui --url http://localhost:4320`
- Contrast verification: `pnpm check:contrast`
- Design token audit: `pnpm audit:tokens`
- Catalog coverage: `pnpm check:catalog` (every PascalCase component export from `src/components/*.tsx` must be listed in a `components` array of a CLI `playground/catalog/pages/*.tsx` page, with unique slugs and typed group ids)
- Combined gate: `pnpm check` (lint + typecheck + test + catalog coverage + contrast + token audit)
- Library build: `pnpm build` (runs `vite.lib.config.ts`, `copy:tokens`, and `build:tokens` which emits `dist/tokens.json` and `dist/tokens.figma.json` in addition to CSS/fonts)
- Catalog build: `pnpm build:playground` (`vite build` outputs `dist-playground/` for GitHub Pages)
- Catalog dev server: `pnpm dev` (`http://localhost:4320`; hash routes such as `#/components/button`, `#/foundations/colors`, `#/docs/introduction`)
- Catalog structure: shell in `playground/catalog/{App,HomePage,PageView,SignatureGallery,ui}.tsx` plus `registry.ts` and `docs.css`; content pages are `CatalogPage` objects in `playground/catalog/pages/*.tsx` grouped by `groups.ts`. Lightweight navigation metadata is generated into `playground/catalog/pages-meta.ts` by `scripts/generate-catalog-meta.mjs` (run automatically by `pnpm dev`, `pnpm build:playground` and `pnpm check:catalog`), while page demo modules are lazily imported per route. New/updated UI must add a page (or extend `components` on an existing page) and pass `pnpm check:catalog`. The catalog shell is monochrome with `i484 Catalog Sans JP` (renamed subset of Source Han Sans JP in `playground/catalog/fonts/`, OFL 1.1; license copied to `public/catalog-fonts/`) while the package tokens keep MOBO; demos stay monochrome by default and take color via the catalog theme popover. The signature category routes directly to the `SignatureGallery` overview (`#/components/signature`) instead of expanding 18 detail links. Use existing `docs-*` classes and `../ui.tsx` helpers; keep demo styles token-based. Old catalog files were removed in library v1.
- CI: `.github/workflows/ci.yml` runs lint, typecheck, tests, check:catalog, contrast, token audit, library & catalog builds, package verification and prod dependency audit. CodeQL, Dependabot and npm provenance publish workflows live under `.github/`.

## Operational Boundaries & Pitfalls

- Keep `src/tokens/tokens.css` 100% framework-agnostic (zero React/JS dependency).
- **Security**: never add raw HTML sinks (`dangerouslySetInnerHTML`, `innerHTML`) without a documented, tested sanitizer. `<I484Art>` must route SVG through `src/utils/svg-sanitizer.ts` (DOMPurify allowlist + ID namespacing) and defer client-only expansion so SSR never injects unsanitized markup. `<SlideEmbed>` must keep its safe default `sandbox` (no `allow-same-origin`) and URL protocol validation; never relax these defaults without an explicit prop and a security test. Do not add `eval`, `new Function`, or dynamic script injection. Avoid raw hex colors in CSS (`pnpm audit:tokens`).
- **Internationalization & RTL**: all user-facing default strings in components go through `useI484T()` / `useI484I18n()` from `src/components/i18n.tsx` (provide a Japanese fallback in `t(key, "日本語")`, allow prop overrides, and keep `I484_JA_MESSAGES` / `I484_EN_MESSAGES` in sync). Use CSS logical properties (`margin-inline`, `padding-inline`, `inset-inline-start`, `text-align: start`, etc.) for new styles so `dir="rtl"` works. Use `formatNumber` / `formatDate` from the i18n hook for locale-sensitive values.
- **API conventions**: new components export their prop interfaces, accept `className` and relevant native HTML props, support controlled/uncontrolled state where natural, forward form `name` for native submission, and use `@base-ui/react` primitives where available. Keep existing v0.1 APIs backward compatible; prefer additive props/deprecation over removals.
- **Tests**: every new component needs Vitest coverage (render, interaction/keyboard, controlled/uncontrolled, form name if relevant) and an axe check via `expectNoAxeViolations` from `src/test/axe.ts` for its main render. Security fixes need regression tests (see `src/utils/svg-sanitizer.test.ts`).
- **Localization keys**: tests may rely on Japanese defaults; when adding messages, add both `ja` and `en` entries in `src/components/i18n.tsx`.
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
- **Git workflow**: During the library v1 effort, work on `feat/library-v1` and push that branch after verification passes (staging only files from the current task). Only merge/push `main` when the user asks.
