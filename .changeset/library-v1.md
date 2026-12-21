---
"@ishibashi/i484-ui": minor
---

Library v1 expansion (backward-compatible):

- Add i18n/direction support (`locale` / `dir` / `messages` on `I484Provider`, `useI484T`, `useI484I18n`, ja/en dictionaries, Intl formatters) and RTL logical CSS + interaction mirroring.
- Add quality infrastructure: Vitest + Testing Library + axe-core suites, Playwright smoke tests, CI, CodeQL, Dependabot, Changesets, package verification and SHA-pinned workflows.
- Harden security: DOMPurify-based SVG sanitizer with unique ID namespacing and strict URL rewriting, SSR-safe `I484Art`, strict `SlideEmbed` URL validation and safe iframe sandbox, shared safe href filtering across Link/Breadcrumb/NavigationMenu.
- Prepare external npm publication: MIT LICENSE, package metadata, optional peer dependencies, export map including tokens JSON / Tokens Studio JSON.
- Add DataGrid, Calendar, DatePicker, TimePicker, MultiSelect, TagInput, RangeSlider, ColorPicker, Mentions, Transfer, TreeView, TreeSelect, Cascader, Steps, Timeline, Descriptions, Statistic, Carousel, ResizableSplit, Layout/Typography primitives, ContextMenu, Menubar, NavigationMenu, Tour, ImagePreview, Watermark, BackTop and Result components with tests.
- Reorganize documentation (`docs/` guides, component catalog, README, AGENTS.md, security policy) and add DTCG / Figma Tokens Studio token exports.
- Rebuild the GitHub Pages playground as a fresh docs-style component catalog (`#/components/...`, `#/foundations/...`, `#/docs/...`) with searchable sidebar, theme/pigment/tint controls, RTL preview, per-component live examples, props tables, accessibility notes and catalog coverage checks.
