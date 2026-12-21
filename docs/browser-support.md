# Browser Support

## Target environments

- **Evergreen desktop & mobile**: latest two major versions of Chrome / Edge, Safari / iOS
  Safari, Firefox. No Internet Explorer support.
- **Node / SSR**: Node.js 20+ for builds; runtime is browser-oriented for React components.

## Progressive enhancement & fallbacks

| Feature used                                      | Fallback / behaviour                                                                                        |
| :------------------------------------------------ | :---------------------------------------------------------------------------------------------------------- |
| `oklch()` / `color-mix()`                         | Hex palette values in `tokens.css` provide the base; relative-colour expressions are wrapped in `@supports` |
| `corner-shape: squircle`                          | Plain `border-radius` tokens remain valid                                                                   |
| Container queries (`@container`)                  | Layout also uses grid minmax / media fallbacks where practical                                              |
| CSS `subgrid` (CardDeck alignment)                | Content still lays out without subgrid; row alignment is progressive enhancement                            |
| View Transitions (`document.startViewTransition`) | Falls back immediately to state update without transition                                                   |
| `:has()` / modern selectors                       | Used only as enhancement; core states also carry data/ARIA attributes                                       |
| Pointer Events / `setPointerCapture`              | Drag surfaces are pointer-based; keyboard/button alternatives exist                                         |
| `prefers-reduced-motion` / `prefers-contrast`     | Honoured; animations collapse to 0ms and contrast increases                                                 |
| Print                                             | `@media print` strips shadows/animations and supports `paper-safe` light fallback                           |

## Fonts

The bundled `fonts.css` uses WOFF2 `unicode-range` chunking (16 chunks × 4 weights = 64
`@font-face` for `MOBO Patched`, plus 2 for `Recursive Patched`). Browsers that do not support
WOFF2 fall back to the system Japanese sans stack declared in `--i484-font-sans`.

## Verifying changes

- Run `pnpm test` and `pnpm build` before committing.
- Run `pnpm test:e2e` (Playwright Chromium desktop + Pixel 7 viewport) and, for visual changes,
  `pnpm qa:ui --url http://localhost:4320` for light/dark × kihada / rich / full / print checks.
- Avoid raising CSS/Sass browser requirements without updating this document.
