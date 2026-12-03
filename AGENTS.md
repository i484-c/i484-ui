# AGENTS.md — i484-ui

## Purpose
Personal UI component library and framework-agnostic design tokens (`@ishibashi/i484-ui`) implementing the `i484デザイン` system:
- Philosophy: Zero meaningless ornament (noise); positional consistency ("this lives here, that lives there"); color carries semantic genre/role meaning; parallel `CardDeck` layouts bring structured geometric joy
- P3 Product-Package System: 3 base themes (`light`, `paper`, `dark`) × 12 grounded Japanese pigments (`shu`..`haicha`) × OKLCH `color-mix()` (`44px` split top band / `48px` index cell + `15%` tinted stock body + same-hue `1px` diagram lines + `5%` lightness-step footer plane + diagonal rule: hover bottom-right `ink-wipe` vs selected top-left cell invert)
- Airy spacing (`40px` standard control height, `20px` card padding), crisp micro-radius (`2px` outer / `1px` inner), subtle matte overlay shadows, `@remixicon/react` sharp-ended icons, `Kiwi Maru` (300/400/500 with browser faux-bold for headings/labels) + `IBM Plex Mono` typography
- 2-track motion: Rigid Rail (`cubic-bezier(0.2, 0.9, 0.3, 1)`, `140ms / 220ms / 260ms`, `translateY(1px)` press, zero bounce) for movement/toggles + Crisp Pop (`150ms / 170ms`, `--i484-ease-pop`) for overlays + `0ms` keyboard-initiated actions (`CommandPalette`)

## Architecture
- **Layer 1 (`src/tokens/tokens.css` -> `i484-ui/tokens.css`)**: Pure CSS custom properties usable in any stack (React, Astro, plain HTML, etc.).
- **Layer 2 (`src/components/*` -> `i484-ui` + `i484-ui/styles.css`)**: React 19 + TypeScript + CSS Modules wrapping `@base-ui/react`, `motion` (`visualDuration: 0.24, bounce: 0`), and `@remixicon/react`.
- **Playground (`playground/`)**: Interactive catalog app (`pnpm dev`, port `4320`) to inspect all components across 3 themes × 12 accents × 3 tint strengths.

## Verification Commands
- Lint: `pnpm lint` (`ultracite check src/ playground/`)
- Typecheck: `pnpm typecheck` (`tsc --noEmit`)
- Library build: `pnpm build` (outputs `dist/index.js`, `dist/index.d.ts`, `dist/i484-ui.css`, `dist/tokens.css`)
- Playground dev server: `pnpm dev` (`http://localhost:4320`)

## Operational Boundaries
- `DESIGN.md` is gitignored; keep personal design reference notes there.
- Keep `tokens.css` 100% framework-agnostic (zero React/JS dependency).
- Never use `transition: all`, `ease-in`, or `bounce > 0` in UI motion. Always respect `prefers-reduced-motion: reduce`.
