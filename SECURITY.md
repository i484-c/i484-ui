# Security Policy — `@ishibashi/i484-ui`

## Supported versions

| Version | Supported |
| :------ | :-------- |
| `0.1.x` | ✅        |

This is a personal, single-maintainer library. Security reports are prioritized, but
there is no external contribution workflow (see [Contribution stance](#contribution-stance)).

## Reporting a vulnerability

Please do **not** open a public issue for security problems. Use GitHub's private
vulnerability reporting on this repository (**Security → Report a vulnerability**), or
contact the maintainer through GitHub (`@i484-c`). Include:

- affected package version and file/component,
- minimal reproduction (HTML/TSX snippet or test case),
- impact assessment and any suggested fix.

We aim to acknowledge reports within a few days and ship a patch release for confirmed
issues.

## Security model & hardening in this repository

- **Untrusted SVG input**: `prepareI484ArtSvg()` and `<I484Art svg="...">` sanitize
  markup with DOMPurify (`USE_PROFILES: { svg, svgFilters }`), forbid scripts, styles,
  animations, forms, `foreignObject`, event handlers and inline `style`, reject
  non-fragment `href`s, reject backslash-escaped values, rewrite `url(...)` references
  case-insensitively (only local `#fragment` targets survive), enforce unique namespaced
  local IDs, and cap input size (2M characters). `<I484Art>` defers inline expansion
  until after mount so SSR never injects unsanitized markup.
- **Embeds**: `<SlideEmbed>` accepts only explicit `http(s)://` URLs with a host or
  same-origin relative paths (no `javascript:`, `data:`, `vbscript:`, `file:`,
  protocol-relative URLs, backslash-ambiguous URLs or `http:relative` forms). Its
  default iframe `sandbox` omits `allow-same-origin` and sets
  `referrerPolicy="no-referrer"`. Overriding `sandbox` is an explicit trust decision;
  never combine `allow-scripts` and `allow-same-origin` for untrusted content.
- **Links**: `Link`, `Breadcrumb` and `NavigationMenu` filter hrefs through
  `sanitizeHref()` (blocks `javascript:`, `vbscript:`, `data:`, `file:`, `filesystem:`,
  `blob:` and unknown schemes with whitespace/control obfuscation) and add
  `rel="noopener noreferrer"` whenever a link opens `_blank`.
- **No dynamic code or HTML sinks**: the library uses no `eval`, `new Function`,
  `innerHTML`, or unsanitized `dangerouslySetInnerHTML`. All remaining HTML injection is
  limited to the sanitized SVG above.
- **No telemetry / network calls** at runtime beyond the assets you explicitly embed.
- **Supply chain**: dependencies are locked by `pnpm-lock.yaml`; Dependabot (including
  GitHub Actions), CodeQL (`build-mode: none`), `pnpm audit --prod --audit-level high`
  (CI and publish), npm provenance (`--provenance`) and SHA-pinned GitHub Actions are
  configured. Workflows use least-privilege job-level permissions; publishing runs in a
  separate job with `id-token: write` and uses npm OIDC Trusted Publishing only (no
  long-lived `NPM_TOKEN`). To release, configure this repository and workflow as a
  Trusted Publisher for `@ishibashi/i484-ui` on npmjs.com and run the workflow from a
  tag matching `package.json`'s version (`vX.Y.Z`).
- **Consumer guidance**: serve apps with a CSP (`script-src 'self'`;
  `object-src 'none'`), keep React and Base UI patched, and only override `sandbox` or
  embed URLs you trust.

## Contribution stance

This repository is developed and maintained by the author for personal use and public
consumption on an "as-is" basis. External pull requests are not actively accepted; you
are free to use, fork, or copy the library under the MIT license (fonts under SIL OFL
1.1 — see `LICENSE` and `src/fonts/OFL-*.txt`).
