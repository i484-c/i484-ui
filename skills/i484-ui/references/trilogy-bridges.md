# Trilogy Bridges — `i484-ui` × `i484-svg-art` × `i484-slides` 完全対応表

3 部作（Web UI / 幾何学 SVG アート / Slidev プレゼン）で **2 土台（`light` / `dark`）× 24 和顔料 × 5 濃度（240 通り）** を疎結合 CSS ブリッジで同期させる仕様です。

---

## 1. 導入方法

```css
/* 必須: i484-ui のトークン（または styles.css） */
@import "@ishibashi/i484-ui/tokens.css";

/* 必要に応じてブリッジを追加 */
@import "@ishibashi/i484-ui/bridges/svg-art.css";
@import "@ishibashi/i484-ui/bridges/slides.css";
```

---

## 2. `tokens.css` 内蔵ネイティブ SVG ブリッジ（ゼロ設定）

`tokens.css` は `:root, [data-i484-theme], [data-i484-accent], [data-i484-tint]` に以下を標準出力します。

| `i484-svg-art` 変数  | `i484-ui` マッピング                                                        | 補足                                                                                                |
| :------------------- | :-------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------- |
| `--art-bg`           | `var(--i484-syrup)`（`.i484-art-slot` 内は `var(--i484-well)`）             | カード内のウェルに自然に溶け込む                                                                    |
| `--art-light`        | `var(--i484-grain)`                                                         | 純白／暗色粒ハイライト                                                                              |
| `--art-seed`         | `var(--i484-accent)`                                                        | Light の `kihada`・高明度色時は `color-mix(in oklch, var(--i484-accent) 78%, var(--i484-base-ink))` |
| `--art-chroma-scale` | `minimal: 0.35` / `standard: 1` / `deep: 1.25` / `rich: 1.5` / `full: 1.75` | 濃度プリセットに自動連動                                                                            |

---

## 3. `bridges/svg-art.css` — 240 通り完全同期ブリッジ（`.i484-art-slot`）

`<I484Art>` や SVG 挿入スロットに `.i484-art-slot` を付与すると、OKLCH 相対色（`@supports (color: oklch(from red l c h))` ＋ `color-mix` フォールバック）で 5 面パレットと霞・粒子を自動導出します。

| `i484-svg-art` 変数   | OKLCH 相対色導出式（`bridges/svg-art.css`）                                                    | 役割                   |
| :-------------------- | :--------------------------------------------------------------------------------------------- | :--------------------- |
| `--art-bg`            | `var(--i484-well)`                                                                             | アート背景面           |
| `--art-light`         | `var(--i484-grain)`                                                                            | 光面・白抜き           |
| `--art-1`             | `oklch(from var(--i484-accent) calc(l + 0.16) calc(c * 0.72) calc(h - 24))`                    | 淡い近傍色（空・遠景） |
| `--art-2`             | `var(--i484-accent)`                                                                           | 主和顔料（中景・主題） |
| `--art-3`             | `oklch(from var(--i484-accent) clamp(0.68, calc(l + 0.12), 0.84) calc(c * 0.85) calc(h + 38))` | 暖寄りアクセント面     |
| `--art-4`             | `oklch(from var(--i484-accent) clamp(0.56, l, 0.74) calc(c * 0.52) calc(h + 150))`             | 補色寄りの抑え面       |
| `--art-5`             | `oklch(from var(--i484-accent) max(0.3, calc(l - 0.16)) calc(c * 0.75) calc(h + 175))`         | 深影・構造面           |
| `--art-shade-ink`     | `oklch(from var(--i484-accent) 0.22 calc(c * 0.65) calc(h + 12))`                              | 濃影インキ             |
| `--art-grain-opacity` | `0.04`（`@media print` 時は `0`）                                                              | リソグラフ粒子濃度     |
| `--art-grain-blend`   | `multiply`（`dark` テーマのみ `soft-light`）                                                   | 粒子ブレンドモード     |

### 10 セル `--art-haze-opacity` マトリクス（2 土台 × 5 濃度）

| ベーステーマ | `minimal` | `standard` | `deep` | `rich` | `full` | `--art-grain-blend` |
| :----------- | :-------: | :--------: | :----: | :----: | :----: | :-----------------: |
| `light`      |  `0.12`   |   `0.18`   | `0.24` | `0.30` | `0.36` |     `multiply`      |
| `dark`       |  `0.06`   |   `0.10`   | `0.14` | `0.18` | `0.22` |    `soft-light`     |

- `<I484Art>` は Shadow DOM を使わず **Light DOM** へ展開し、`prepareI484ArtSvg()` で危険タグ除去＋`useId()` による内部 `id` / `url(#...)` の自動名前空間化を行います。
- 昼夜アートの切替は専用の `mood` プロパティではなく、`[data-i484-theme="dark"]` テーマへ自動連動します。

---

## 4. `bridges/slides.css` — `i484-slides` トークン一括ブリッジ

`:root, [data-i484-theme], [data-i484-accent]` に対して以下のマッピングを適用します。

| `i484-slides` 変数        | `i484-ui` マッピング        | 役割                                    |
| :------------------------ | :-------------------------- | :-------------------------------------- |
| `--slide-bg`              | `var(--i484-syrup)`         | スライド背景                            |
| `--slide-surface`         | `var(--i484-grain)`         | スライド面・カード面                    |
| `--slide-surface-subtle`  | `var(--i484-well)`          | 補助面・ウェル                          |
| `--slide-fg`              | `var(--i484-ink)`           | 本文文字                                |
| `--slide-fg-muted`        | `var(--i484-muted)`         | 補助文字・注釈                          |
| `--slide-accent`          | `var(--i484-accent)`        | 主アクセント（和顔料）                  |
| `--slide-accent-soft`     | `var(--i484-accent-soft)`   | 淡い強調面                              |
| `--slide-accent-contrast` | `var(--i484-accent-ink)`    | アクセント上の文字色                    |
| `--slide-border`          | `var(--i484-border)`        | 標準罫線                                |
| `--slide-border-strong`   | `var(--i484-grain-outline)` | 強調外枠（`1px`）                       |
| `--slide-success`         | `var(--i484-success)`       | 成功状態色（深緑 `#22734E`）            |
| `--slide-warning`         | `var(--i484-warning)`       | 警告状態色（黄土 `#D6941E`）            |
| `--slide-danger`          | `var(--i484-danger)`        | 危険状態色（朱 `#C23B2B`）              |
| `--slide-font-sans`       | `var(--i484-font-sans)`     | 本文書体（`MOBO Patched`）              |
| `--slide-font-display`    | `var(--i484-font-heading)`  | 見出し書体（`MOBO Patched`）            |
| `--slide-font-mono`       | `var(--i484-font-mono)`     | 実データ等幅書体（`Recursive Patched`） |
| `--slide-radius`          | `var(--i484-radius-card)`   | カード角丸（`8px`）                     |
| `--slide-radius-sm`       | `var(--i484-radius-sm)`     | 小要素角丸（`4px`）                     |
| `--slide-ease`            | `var(--i484-ease-glide)`    | Glide（すーっ）イージング               |

### レイアウト連携コンポーネント

- **`<SplitHero ratio="5-7" | "7-5" | "2-3" | "3-2" | "1-1">`**: `i484-slides` の `split-bleed.vue` と比率を完全一致させ、スライドから Web への移植コストをゼロにします。
- **`<SlideEmbed>` / `<CameraStage>`**: Slidev デッキの埋め込みと、ブラウザ空間カメラ演出を粒立ち額装のまま Web アプリへ持ち込みます。
