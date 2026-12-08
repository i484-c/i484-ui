# Trilogy Bridges — `i484-ui` × `i484-svg-art` × `i484-slides` 完全対応表

3 部作（Web UI / 幾何学 SVG アート / Slidev プレゼン）で **3 土台 × 12 和顔料 × 3 濃度（108 通り）** を疎結合 CSS ブリッジで同期させる仕様です。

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

| `i484-svg-art` 変数 | `i484-ui` マッピング | 補足 |
|---|---|---|
| `--art-bg` | `var(--i484-bg)`（`.i484-art-slot` 内は `var(--i484-stock-bg)`） | カード色紙に自然に溶け込む |
| `--art-light` | `var(--i484-surface)` | 純白／生成りハイライト |
| `--art-seed` | `var(--i484-accent)` | Light/Paper の `kihada`・高明度色時は `color-mix(in oklch, var(--i484-accent) 78%, var(--i484-base-ink))` |
| `--art-chroma-scale` | `minimal: 0.35` / `standard: 1` / `deep: 1.25` | 濃度プリセットに自動連動 |

---

## 3. `bridges/svg-art.css` — 108 通り完全同期ブリッジ（`.i484-art-slot`）

`<I484Art>` や SVG 挿入スロットに `.i484-art-slot` を付与すると、OKLCH 相対色（`@supports (color: oklch(from red l c h))` + `color-mix` フォールバック）で 5 面パレットと霞・粒子を自動導出します。

| `i484-svg-art` 変数 | OKLCH 相対色導出式（`bridges/svg-art.css`） | 役割 |
|---|---|---|
| `--art-bg` | `var(--i484-stock-bg)` | アート背景面 |
| `--art-light` | `var(--i484-surface)` | 光面・白抜き |
| `--art-1` | `oklch(from var(--i484-accent) calc(l + 0.16) calc(c * 0.72) calc(h - 24))` | 淡い近傍色（空・遠景） |
| `--art-2` | `var(--i484-accent)` | 主和顔料（中景・主題） |
| `--art-3` | `oklch(from var(--i484-accent) clamp(0.68, calc(l + 0.12), 0.84) calc(c * 0.85) calc(h + 38))` | 暖寄りアクセント面 |
| `--art-4` | `oklch(from var(--i484-accent) clamp(0.56, l, 0.74) calc(c * 0.52) calc(h + 150))` | 補色寄りの抑え面 |
| `--art-5` | `oklch(from var(--i484-accent) max(0.3, calc(l - 0.16)) calc(c * 0.75) calc(h + 175))` | 深影・構造面 |
| `--art-shade-ink` | `oklch(from var(--i484-accent) 0.22 calc(c * 0.65) calc(h + 12))` | 濃影インキ |
| `--art-grain-opacity` | `0.04`（`@media print` 時は `0`） | リソグラフ粒子濃度 |
| `--art-grain-blend` | `multiply`（`dark` テーマのみ `soft-light`） | 粒子ブレンドモード |

### 9 セル `--art-haze-opacity` マトリクス（3 土台 × 3 濃度）

| ベーステーマ | `minimal` | `standard` | `deep` | `--art-grain-blend` |
|---|---|---|---|---|
| `light` | `0.12` | `0.18` | `0.24` | `multiply` |
| `paper` | `0.16` | `0.24` | `0.30` | `multiply` |
| `dark` | `0.06` | `0.10` | `0.14` | `soft-light` |

- `<I484Art>` は Shadow DOM を使わず **Light DOM** へ展開し、`prepareI484ArtSvg()` で危険タグ除去＋`useId()` による内部 `id` / `url(#...)` の自動名前空間化を行うため、同一ページに複数 SVG を並べてもクリップパスやグラデーションが衝突しません。

---

## 4. `bridges/slides.css` — `i484-slides` トークン一括ブリッジ

`:root, [data-i484-theme], [data-i484-accent]` に対して以下のマッピングを適用します。

| `i484-slides` 変数 | `i484-ui` マッピング | 役割 |
|---|---|---|
| `--slide-bg` | `var(--i484-bg)` | スライド背景 |
| `--slide-surface` | `var(--i484-surface)` | スライド面・カード面 |
| `--slide-surface-subtle` | `var(--i484-foot-bg)` | 補助面・フッター帯 |
| `--slide-fg` | `var(--i484-ink)` | 本文文字 |
| `--slide-fg-muted` | `var(--i484-muted)` | 補助文字・注釈 |
| `--slide-accent` | `var(--i484-accent)` | 主アクセント（和顔料） |
| `--slide-accent-soft` | `var(--i484-accent-soft)` | 淡い強調面 |
| `--slide-accent-contrast` | `var(--i484-accent-ink)` | アクセント上の文字色 |
| `--slide-border` | `var(--i484-stock-line)` | 標準罫線 |
| `--slide-border-strong` | `var(--i484-stock-line-strong)` | 強調罫線 |
| `--slide-success` | `var(--i484-success)` | 成功状態色（深緑 `#22734E`） |
| `--slide-warning` | `var(--i484-warning)` | 警告状態色（黄土 `#D6941E`） |
| `--slide-danger` | `var(--i484-danger)` | 危険状態色（朱 `#C23B2B`） |
| `--slide-font-sans` | `var(--i484-font-sans)` | 本文書体（M PLUS Rounded 1c） |
| `--slide-font-display` | `var(--i484-font-heading)` | 見出し書体 |
| `--slide-font-mono` | `var(--i484-font-mono)` | 等幅書体（IBM Plex Mono） |
| `--slide-radius` | `var(--i484-radius-outer)` | 外周微角丸（`2px`） |
| `--slide-radius-sm` | `var(--i484-radius-inner)` | 内側微角丸（`1px`） |
| `--slide-ease` | `var(--i484-ease)` | Glide イージング |

### レイアウト連携コンポーネント
- **`<SplitHero ratio="5-7" | "7-5" | "2-3" | "3-2" | "1-1">`**: `i484-slides` の `split-bleed.vue` と比率を完全一致させ、スライドから Web への移植コストをゼロにします。
- **`<SlideEmbed>` / `<CameraStage>`**: Slidev デッキの埋め込みと、ブラウザ空間カメラ演出を P3 パッケージ額装のまま Web アプリへ持ち込みます。
