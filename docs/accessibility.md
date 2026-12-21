# Accessibility

## Baseline

- Semantic HTML first; ARIA only where native semantics are insufficient (e.g. custom combobox
  / tree patterns).
- Every interactive control has an accessible name (visible label, `aria-label`, or
  `aria-labelledby`), is reachable by keyboard, and shows a `:focus-visible` ring using
  `--i484-accent-ui`.
- Minimum touch target ~40–44px (`--i484-ctrl-h-*`), pointer capture for drag gestures with a
  keyboard/button alternative.
- `prefers-reduced-motion: reduce` is respected by Motion (`MotionConfig`) and by CSS/WAAPI
  paths (durations collapse to 0ms).
- `prefers-contrast: more` increases structural line contrast in `tokens.css`.

## Forms

- `Field` generates a control id and wires `label`, `description`, and `error` / `aria-invalid`
  to `Input` and `Textarea` automatically. Custom controls can receive the id through their own
  props.
- Form components that submit data forward `name` (Checkbox, Switch, RadioGroup, Select,
  Combobox, Slider, NumberInput, ToggleGroup, plus newer form controls such as DateTime and
  Color inputs) so native `FormData` / reset works.

## Overlays & menus

- Dialog, AlertDialog, Drawer, Popover, Menu, Tooltip, Select, Combobox and BottomSheet /
  ThumbSnapSheet are built on `@base-ui/react`, inheriting focus trapping, Escape handling,
  outside-click dismissal and focus return.
- Context menus, menubars, navigation menus and trees implement roving focus and standard key
  bindings; see component docs in `docs/components.md`.

## Internationalization

- Labels and announcements go through the i18n layer (`useI484T`), so English and other locales
  can replace Japanese defaults without forking components.

## Verification

- `pnpm test` runs Vitest + Testing Library + axe-core (`src/test/axe.ts`) across component
  suites. Layout-dependent colour contrast is verified separately by `pnpm check:contrast`
  against the 24-pigment palette and semantic pairs.
- `pnpm test:e2e` runs Playwright smoke tests in a real browser (light/dark, kihada stress,
  mobile viewport, print media, zero console errors, zero horizontal overflow).

## Known limitations

- axe runs in jsdom with `color-contrast` disabled; real contrast verification is palette-level
  and should be spot-checked visually for custom `#RRGGBB` accents.
- Gesture-first surfaces (swipe, hold, compare curtain) provide button/keyboard alternatives,
  but screen-reader announcements for live drag progress remain minimal.
