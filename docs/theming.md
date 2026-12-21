# Theming — `@ishibashi/i484-ui`

## Model

- **2 base themes**: `light` / `dark` (`data-i484-theme`)
- **24 Japanese matte pigments**: e.g. `ai`（藍・default）, `kihada`, `shu`, `fukamidori`, `fuji`… (`data-i484-accent` / `accent` prop)
- **5 OKLCH syrup tint densities**: `minimal` / `standard` / `deep` / `rich` / `full` (`data-i484-tint`)

All 24 pigments are verified to meet WCAG AA (≥ 4.55:1) against their paired ink with
`pnpm check:contrast`. High-lightness pigments (`kihada`, `suna`, `sango`-family, etc.)
automatically switch to dark ink, including in `rich` / `full` tints.

## React

```tsx
<I484Provider theme="dark" accent="kihada" tint="deep">
  …
</I484Provider>
```

Controlled usage:

```tsx
const [theme, setTheme] = useState<I484ThemeId>("light");
const [accent, setAccent] = useState<I484AccentValue>("ai");
const [tint, setTint] = useState<I484TintStrength>("standard");

<I484Provider
  accent={accent}
  onAccentChange={setAccent}
  onThemeChange={setTheme}
  onTintChange={setTint}
  theme={theme}
  tint={tint}
>
  …
</I484Provider>;
```

Custom `#RRGGBB` accents are supported; luminance decides the ink color automatically. Prefer
local `data-i484-accent` / `<Card accent="…">` overrides for multi-colour layouts (one card =
one pigment).

## Token-Only CSS

Set the three data attributes on `<html>` (or any ancestor) and use the variables directly:

```css
.panel {
  background: var(--i484-grain);
  border: 1px solid var(--i484-grain-outline);
  border-radius: var(--i484-radius-card);
  color: var(--i484-ink);
  padding: var(--i484-space-5);
}
```

Key variable families (227 tokens in total):

- Surfaces: `--i484-syrup`, `--i484-grain`, `--i484-well`, `--i484-float`
- Ink / lines: `--i484-ink`, `--i484-muted`, `--i484-grain-outline`, `--i484-stock-line`
- Accent: `--i484-accent`, `--i484-accent-ui` (contrast-safe accent for UI controls),
  `--i484-accent-soft`, `--i484-accent-ink`
- Semantic signals: `--i484-success-*`, `--i484-warning-*`, `--i484-danger-*`
- Shape: `--i484-radius-sm` (4px), `--i484-radius-control` (6px), `--i484-radius-card` (8px)
- Spacing / type / motion: `--i484-space-*`, `--i484-text-*`, `--i484-dur-*`, `--i484-ease-*`

Full definitions live in `src/tokens/tokens.css`.

## Print

- `@media print` rules are included in `tokens.css`; `print.css` is a standalone utility layer.
- Use `printMode="paper-safe"` on `I484Provider` to force a light paper base while printing from
  dark mode. Add `.i484-print-hide` / `.i484-screen-only` to hide interactive chrome.

## Design Tokens JSON (DTCG / Figma)

`pnpm build` generates machine-readable exports:

- `dist/tokens.json` — W3C Design Tokens Community Group format (colours with pigment metadata,
  semantic colours, typography, spacing, radii, sizing, motion durations/easings; springs in
  `$extensions.com.i484.springs`).
- `dist/tokens.figma.json` — Tokens Studio (Figma plugin) single-set (`global`) format.

Import `dist/tokens.figma.json` in Tokens Studio / Figma Variables tooling when you need the
design side in sync. The CSS token layer remains the single runtime source of truth.
