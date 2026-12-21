# Getting Started — `@ishibashi/i484-ui`

`@ishibashi/i484-ui` is a personal UI component library and framework-agnostic design token
package built around the **Grain & Dense Elasticity（粒立ち）** design system. It ships in
two modes from the same package:

| Mode            | What you import                                                       | Requirements                            |
| :-------------- | :-------------------------------------------------------------------- | :-------------------------------------- |
| React Mode      | `@ishibashi/i484-ui` + `@ishibashi/i484-ui/styles.css`                | React 19+, TypeScript recommended       |
| Token-Only Mode | `@ishibashi/i484-ui/tokens.css` (+ `print.css`, `fonts.css`, bridges) | None — plain CSS, zero JavaScript/React |

Code is MIT licensed; bundled fonts are SIL OFL 1.1 (see `LICENSE` and `src/fonts/OFL-*.txt`).

## Install

```bash
pnpm add @ishibashi/i484-ui @base-ui/react @phosphor-icons/react motion react react-dom
# npm / yarn / bun work the same way
```

Peer dependencies (`react`, `react-dom`, `@base-ui/react`, `@phosphor-icons/react`, `motion`)
are declared **optional** so Token-Only consumers can install the package without React.
React Mode consumers install them alongside the library. Pin `react`/`react-dom` to your app's
version.

Fonts are bundled: `@ishibashi/i484-ui/fonts.css` loads `MOBO Patched` (16 `unicode-range`
chunks × 4 weights = 64 `@font-face`) and `Recursive Patched` (2 `@font-face`) locally, with no
external CDN requests.

## React Mode

```tsx
import "@ishibashi/i484-ui/styles.css";
import "@ishibashi/i484-ui/fonts.css";
import { Button, Card, CardBody, CardWell, I484Provider } from "@ishibashi/i484-ui";

export function App() {
  return (
    <I484Provider theme="light" accent="ai" tint="standard" locale="ja" dir="ltr">
      <Card>
        <CardBody>
          <CardWell>枠線なしのウェルで、粒の中をやさしく整えます。</CardWell>
          <Button variant="ghost">キャンセル</Button>
          <Button variant="primary">保存する</Button>
        </CardBody>
      </Card>
    </I484Provider>
  );
}
```

`I484Provider` wires:

- theme state (`theme` / `accent` / `tint`, controlled or uncontrolled),
- `LazyMotion features={domMax}` and `MotionConfig reducedMotion`,
- View Transitions (`startTransition`),
- i18n (`locale`, `dir`, `messages`) and `lang`/`dir` synchronization on `<html>`,
- optional document-level theme syncing (`syncDocument`, default `true`) so portals inherit
  tokens and direction.

For Next.js App Router, the package entry carries a `"use client"` banner; `tokens`,
`motion`, and CSS subpaths remain server-safe.

## Token-Only Mode (Astro / plain HTML / Vue / Svelte / Slidev)

```html
<html lang="ja" data-i484-theme="light" data-i484-accent="ai" data-i484-tint="standard">
  <head>
    <link rel="stylesheet" href="node_modules/@ishibashi/i484-ui/dist/tokens.css" />
    <link rel="stylesheet" href="node_modules/@ishibashi/i484-ui/dist/fonts/fonts.css" />
  </head>
  <body class="i484-root">
    <!-- var(--i484-syrup), var(--i484-grain), var(--i484-well), var(--i484-accent) work as-is -->
  </body>
</html>
```

Region-scoped overrides work without JavaScript:

```html
<section data-i484-accent="toki" data-i484-tint="deep">…</section>
<div data-i484-accent="fukamidori" data-i484-surface="accent" data-i484-surface-fill="solid">…</div>
```

## Entry points

| Subpath                                  | Contents                                                         |
| :--------------------------------------- | :--------------------------------------------------------------- |
| `@ishibashi/i484-ui`                     | React components, hooks, tokens, motion constants, types         |
| `@ishibashi/i484-ui/tokens`              | Palette, theme definitions, WCAG contrast helpers, accent guards |
| `@ishibashi/i484-ui/motion`              | Motion vocabulary springs, transitions, variants                 |
| `@ishibashi/i484-ui/styles.css`          | All component styles + bundled `tokens.css`                      |
| `@ishibashi/i484-ui/tokens.css`          | Framework-agnostic token layer                                   |
| `@ishibashi/i484-ui/print.css`           | Print utilities                                                  |
| `@ishibashi/i484-ui/fonts.css`           | Bundled font faces (`MOBO Patched` / `Recursive Patched`)        |
| `@ishibashi/i484-ui/tokens.json`         | W3C DTCG token export                                            |
| `@ishibashi/i484-ui/tokens.figma.json`   | Tokens Studio (Figma plugin) single-set export                   |
| `@ishibashi/i484-ui/bridges/svg-art.css` | `i484-svg-art` colour bridge                                     |
| `@ishibashi/i484-ui/bridges/slides.css`  | `i484-slides` colour bridge                                      |

## Scripts (contributors)

```bash
pnpm dev              # component catalog & docs at http://localhost:4320
pnpm check            # lint + typecheck + tests + catalog coverage + contrast + token audit
pnpm test             # Vitest unit/a11y tests
pnpm test:e2e         # Playwright browser smoke tests
pnpm build            # lib + CSS + tokens JSON + fonts
pnpm build:playground # static catalog build for GitHub Pages (dist-playground/)
pnpm check:catalog    # verify every exported UI component appears in the catalog
```

Further guides: [theming](./theming.md), [i18n & RTL](./i18n-rtl.md),
[accessibility](./accessibility.md), [security](./security.md),
[browser support](./browser-support.md), [component catalog](./components.md).
