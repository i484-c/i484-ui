# Trilogy Bridge — `i484-ui` × `i484-svg-art` × `i484-slides`

3 部作（Web UI / 幾何学 SVG アート / Slidev プレゼン）で同一の 3 土台 × 12 和顔料 × 3 濃度をゼロ設定で共有するためのトークン対応表です。

## 1. ベーステーマ対応（3 土台）

| 土台 | `i484-ui` (`data-i484-theme`) | `i484-svg-art`（自動ブリッジ） | `i484-slides` 推奨設定 |
|---|---|---|---|
| **ライト** | `light`（`bg: #F5F5F5`, `surface: #FFFFFF`, `ink: #121212`） | `--art-bg: var(--i484-bg)`, `--art-light: var(--i484-surface)` | `--slide-bg: #F5F5F5`, `--slide-surface: #FFFFFF`, `--slide-fg: #121212` |
| **ペーパー** | `paper`（`bg: #EFE9DC`, `surface: #FAF6EE`, `ink: #231F1A`） | `--art-bg: var(--i484-bg)`, `--art-light: var(--i484-surface)` | `--slide-bg: #EFE9DC`, `--slide-surface: #FAF6EE`, `--slide-fg: #231F1A` |
| **ダーク** | `dark`（`bg: #141413`, `surface: #1E1E1C`, `ink: #F2F1EC`） | `--art-bg: var(--i484-bg)`, `--art-light: var(--i484-surface)` + `.art-mood-night-only` 点灯 | `colorSchema: dark`, `--slide-bg: #141413`, `--slide-surface: #1E1E1C`, `--slide-fg: #F2F1EC` |

## 2. `i484-ui` → `i484-svg-art` 自動ブリッジ（`tokens.css` 内蔵）

`tokens.css` は `:root, [data-i484-theme], [data-i484-accent], [data-i484-tint]` に以下の CSS 変数を自動出力します。`<I484Art>` を置けば、親やローカルカードの `[data-i484-accent]` へゼロ設定で追従します。

| `i484-svg-art` 変数 | `i484-ui` からのマッピング | 備考 |
|---|---|---|
| `--art-bg` | `var(--i484-bg)`（`.cardPackage` 配下では `var(--i484-stock-bg)`） | カード色紙に自然に溶け込む |
| `--art-light` | `var(--i484-surface)` | 純白／純生成りのハイライト |
| `--art-seed` | `var(--i484-accent)` | `kihada` / 高明度アクセントの明背景時は `color-mix(in oklch, var(--i484-accent) 78%, var(--i484-base-ink))` で白飛び防止 |
| `--art-chroma-scale` | `minimal: 0.35` / `standard: 1` / `deep: 1.25` | 濃度プリセットに連動 |

## 3. `i484-ui` ↔ `i484-slides` トークン対応

| 役割 | `i484-ui` | `i484-slides` |
|---|---|---|
| 背景 | `--i484-bg` | `--slide-bg` |
| サーフェス | `--i484-surface` | `--slide-surface` |
| 本文インキ | `--i484-ink` | `--slide-fg` |
| 補助テキスト | `--i484-muted` | `--slide-fg-muted` |
| アクセント | `--i484-accent` | `--slide-accent` |
| アクセント上文字 | `--i484-accent-ink` | `--slide-accent-contrast` |
| 罫線 | `--i484-stock-line` / `--i484-border` | `--slide-border` / `--slide-border-strong` |
| 見出し／本文書体 | `--i484-font-heading` / `--i484-font-sans` | `--slide-font-display` / `--slide-font-sans` |
| 等幅書体 | `--i484-font-mono` | `--slide-font-mono` |

## 4. 和顔料 12 色マッピング表（3 部作共通）

| ID | 和名 | HEX | 上文字インキ | 主なジャンル割当例 |
|---|---|---|---|---|
| `shu` | 朱 | `#C23B2B` | `#FFFFFF` | 制作・アニメーション・危険 |
| `enji` | 臙脂 | `#B0334B` | `#FFFFFF` | 好きなもの・アーカイブ |
| `kaki` | 柿 | `#C9643B` | `#FFFFFF` | 実験・プロトタイプ |
| `oudo` | 黄土 | `#D6941E` | `#161616` | アイデア・素材・警告 |
| `kihada` | 黄蘗 | `#DFDF24` | `#161616` | 注目・ハイライト（高明度抑制あり） |
| `wakakusa` | 若草 | `#6B9938` | `#FFFFFF` | 成長・学習メモ |
| `fukamidori` | 深緑 | `#22734E` | `#FFFFFF` | 記事・フォント・成功 |
| `seiji` | 青磁 | `#1F7578` | `#FFFFFF` | UI ライブラリ・設計メモ |
| `asagi` | 浅葱 | `#2C749E` | `#FFFFFF` | ガイド・チュートリアル |
| `ai` | 藍 | `#255091` | `#FFFFFF` | 既定・リサーチ・参考サイト |
| `fujizumi` | 藤墨 | `#5F518A` | `#FFFFFF` | 思想・抽象設計 |
| `haicha` | 灰茶 | `#6B6054` | `#FFFFFF` | その他・控えめな基準 |
