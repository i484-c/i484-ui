# Security

See [`SECURITY.md`](../SECURITY.md) for reporting and the full security model. This guide
summarizes what library consumers and contributors must know.

## SVG art

`<I484Art svg="..." />` and `prepareI484ArtSvg()` sanitize untrusted SVG with DOMPurify using:

- `USE_PROFILES: { svg: true, svgFilters: true }`
- forbidden tags: `script`, `style`, `foreignObject`, `iframe`, `object`, `embed`, SMIL
  animation tags, forms and media tags
- forbidden attributes: inline `style`, `src`, `srcset`, `action`, `formaction`
- non-fragment `href` / `xlink:href` references removed; backslash-escaped values dropped
- `url(...)` values matched case-insensitively and rewritten to local fragment references only
- all internal IDs namespaced per component instance (`useId`) with collision-free suffixes

`<I484Art>` renders sanitized markup only after client mount (`useSyncExternalStore` gate), so
SSR output never contains unsanitized HTML. In a non-DOM environment `prepareI484ArtSvg()`
returns `""`.

Never bypass the sanitizer. If you need raw HTML/SVG, sanitize it yourself before passing it.

## Embeds

`<SlideEmbed>` accepts only explicit `http(s)://` URLs with a host and same-origin relative
paths. Unsafe schemes (`javascript:`, `data:`, `vbscript:`, `file:`, `blob:`, `filesystem:`),
protocol-relative URLs, backslashes, control characters and scheme-without-authority forms
(`http:evil`) are rejected with an accessible fallback message.

The default iframe sandbox is `allow-scripts allow-presentation allow-popups allow-forms`
(**no** `allow-same-origin`) with `referrerPolicy="no-referrer"`. Override `sandbox` only for
decks you trust; never combine `allow-scripts` and `allow-same-origin` for untrusted content.

## Consumer hardening

- Serve your app with a restrictive CSP (`default-src 'self'; script-src 'self'; object-src 'none'`).
  Slide embeds need `frame-src` entries for the external hosts you allow.
- Keep React, `@base-ui/react`, and transitive dependencies patched; the repo runs Dependabot,
  CodeQL (`build-mode: none`) and `pnpm audit --prod --audit-level high` in CI.
- Load external content only from origins you control or trust.
- Releases use npm Trusted Publishing (OIDC) from a version-tagged workflow with a protected
  `npm` environment; no long-lived npm token is required or configured.

## Contribution stance

This is a personal library published for external use on an as-is basis. External PRs are not
actively accepted. Security reports are handled via GitHub private vulnerability reporting; see
`SECURITY.md`.
