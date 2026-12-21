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
  non-fragment `href`s, and namespace local IDs. `<I484Art>` defers inline expansion
  until after mount so SSR never injects unsanitized markup.
- **Embeds**: `<SlideEmbed>` accepts only `http(s):` and relative URLs (no
  `javascript:`, `data:`, `vbscript:`, `file:` or protocol-relative URLs). Its default
  iframe `sandbox` omits `allow-same-origin` and sets `referrerPolicy="no-referrer"`.
  Overriding `sandbox` is an explicit trust decision.
- **No dynamic code or HTML sinks**: the library uses no `eval`, `new Function`,
  `innerHTML`, or unsanitized `dangerouslySetInnerHTML`. All remaining HTML injection is
  limited to the sanitized SVG above.
- **No telemetry / network calls** at runtime beyond the assets you explicitly embed.
- **Supply chain**: dependencies are locked by `pnpm-lock.yaml`; Dependabot, CodeQL,
  `pnpm audit --prod`, npm provenance (`--provenance`), and a least-privilege CI workflow
  are configured. Publish workflows use OIDC Trusted Publishing when configured on npm;
  `NPM_TOKEN` is only a fallback secret.
- **Consumer guidance**: serve apps with a CSP (`script-src 'self'`;
  `object-src 'none'`), keep React and Base UI patched, and only override `sandbox` or
  embed URLs you trust.

## Contribution stance

This repository is developed and maintained by the author for personal use and public
consumption on an "as-is" basis. External pull requests are not actively accepted; you
are free to use, fork, or copy the library under the MIT license (fonts under SIL OFL
1.1 — see `LICENSE` and `src/fonts/OFL-*.txt`).
