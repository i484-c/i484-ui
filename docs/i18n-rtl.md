# Internationalization & RTL

## Locale, direction, messages

Pass `locale`, `dir`, and optional `messages` to `I484Provider`:

```tsx
<I484Provider locale="en" dir="ltr" messages={{ close: "Dismiss" }}>
  …
</I484Provider>
```

- Default locale is `ja`; built-in message dictionaries exist for `ja` and `en`, and unknown
  locales fall back to Japanese defaults.
- `dir` accepts `"ltr" | "rtl" | "auto"`. `"auto"` (or omitted) resolves from the locale
  (`ar`, `fa`, `he`, `ur`, … → `rtl`). The resolved direction is applied to the provider root
  and to `<html>` when `syncDocument` is enabled.
- `messages` overrides individual keys on top of the locale dictionary. Components use
  `t(key, fallback, vars?)` from `useI484T()` or `useI484I18n().t`; unknown keys fall back to the
  Japanese string passed at the call site.
- `lang` is synchronized to `<html>` alongside `dir`.

## Formatting

```tsx
function Price({ value }: { value: number }) {
  const { formatNumber, formatDate, locale } = useI484I18n();
  return (
    <p>
      {formatNumber(value, { style: "currency", currency: "JPY" })} /{" "}
      {formatDate(new Date(), { year: "numeric", month: "short", day: "numeric" })}
    </p>
  );
}
```

`formatNumber` and `formatDate` wrap `Intl.NumberFormat` / `Intl.DateTimeFormat` with the
provider locale and guard against invalid input/runtime errors.

## Hooks

| Hook                                      | Returns                                                                |
| :---------------------------------------- | :--------------------------------------------------------------------- |
| `useI484I18n()`                           | `{ locale, dir, t, formatNumber, formatDate }` (safe outside provider) |
| `useI484T()`                              | translator function only                                               |
| `useI484Locale()`                         | locale string                                                          |
| `useI484Direction()`                      | resolved `"ltr" \| "rtl"`                                              |
| `createI484I18n(locale, dir?, messages?)` | imperative helper for non-React code                                   |

## Right-to-left support

- New styles must use CSS logical properties (`margin-inline`, `padding-inline`,
  `inset-inline-start`, `border-inline-start`, `text-align: start`).
- Existing styles are progressively converted; report any physical-property regressions.
- Direction-sensitive interactions (e.g. horizontal split drag, swipe dismiss) read
  `useI484Direction()` to invert horizontal deltas where appropriate.
- Date/calendar grids keep natural numbering but accept `weekStartsOn` for locale preferences.

## Adding a string

1. Call `t("yourKey", "日本語の既定値")` in the component (or allow a prop override).
2. Add both `ja` and `en` entries to `src/components/i18n.tsx` (`I484_JA_MESSAGES` /
   `I484_EN_MESSAGES`).
3. Keep fallback text identical to the `ja` entry so non-provider usage is stable.
