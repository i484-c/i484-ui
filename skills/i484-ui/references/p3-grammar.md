# P3 Grammar — プロダクトパッケージ構造・色彩・書体仕様

`@ishibashi/i484-ui` の視覚文法は、日本の規格品パッケージと建築図面から抽出した **P3（Product-Package）骨格** に基づいています。

## 1. P3 パッケージ解剖（Anatomy）

カードおよび主要パネルは、以下の 4 層構造（縦トラック）で構成します。

1. **上部顔料帯（`CardBand`）**: 高さ `44px`（`--i484-band-h`、スリム `36px`）。左端 `48px`（`--i484-cell-w`）の濃色インデックスセル（`--i484-cell-bg`）＋カテゴリ名＋右端メタ情報。
2. **メディア面（`CardMedia` / `ArtFrame`）**: 純粋な `--i484-surface` マット（色寄せ 0%）の上に写真・SVG を静止配置。ホバー拡大は禁止。
3. **色紙ボディ（`CardBody`）**: 顔料を薄く含ませた `--i484-stock-bg` と 1px 図面罫線（`--i484-stock-line` / `--i484-stock-line-sub`）。
4. **仕様フッター（`CardSpecFooter`）**: 高さ `38px`（`--i484-foot-h`）、`--i484-foot-bg`。`grid-template-columns: 1fr minmax(92px, auto)` で右端アクション幅を安定確保。

### 形状・空間スケール
- **微角丸**: 外周 `--i484-radius-outer: 2px`、内側 `--i484-radius-inner: 1px`、フラット `--i484-radius-none: 0px`。
- **図面線**: 通常 `--i484-border-width: 1px`、強調 `--i484-border-strong-width: 2px`。
- **コンテナ＆余白**: `--i484-container-max: 1120px`、`--i484-section-gap: clamp(48px, 6vw, 80px)`、`--i484-gutter: clamp(16px, 3vw, 32px)`。
- **コントロール高さ**: `sm: 32px` / `md: 40px` / `lg: 46px`。

---

## 2. 3 土台 × 12 和顔料 × 3 濃度（108 通り）

### 3 土台（`data-i484-theme`）

| ID | 名称 | `--i484-base-bg` | `--i484-base-surface` | `--i484-base-ink` | `--i484-base-muted` | `--i484-surface-sheen` |
|---|---|---|---|---|---|---|
| `light` | ライト | `#F5F5F5` | `#FFFFFF` | `#121212` | `#595959` | `none` |
| `paper` | ペーパー | `#EFE9DC` | `#FAF6EE` | `#231F1A` | `#665E52` | `inset 0 1px 0 oklch(1 0 0 / 0.55)` |
| `dark` | ダーク | `#141413` | `#1E1E1C` | `#F2F1EC` | `#9E9D96` | `inset 0 1px 0 color-mix(in oklch, var(--i484-accent-ui) 24%, rgba(255,255,255,0.08))` |

- `paper` テーマでは寒色顔料（`seiji`, `asagi`, `ai`, `fujizumi`）が生成り紙に沈まないよう `--i484-stock-pct: 18%` / `--i484-stock-hover-pct: 25%` へ非対称ブーストを適用しています。
- 広色域ディスプレイ（`@media (color-gamut: p3)`）では `--i484-accent-p3` で彩度を `min(calc(c * 1.08), 0.22)` まで解放します。

### 12 和顔料（`data-i484-accent`）

| ID | 和名 | HEX | `--i484-accent-ink` | 備考 |
|---|---|---|---|---|
| `shu` | 朱 | `#C23B2B` | `#FFFFFF` | 危険状態色（`--i484-danger`）と共通（白文字 CR 5.31） |
| `enji` | 臙脂 | `#B0334B` | `#FFFFFF` | 深い赤紫系 |
| `kaki` | 柿 | `#C9643B` | `#FFFFFF` | 暖色・実験系 |
| `oudo` | 黄土 | `#D6941E` | `#161616` | 警告状態色（`--i484-warning`）と共通（墨文字 `--i484-warning-ink: #161616`） |
| `kihada` | 黄蘗 | `#DFDF24` | `#161616` | 高明度（`highLightness: true`）。明暗別ルールあり |
| `wakakusa` | 若草 | `#6B9938` | `#FFFFFF` | 黄緑系 |
| `fukamidori` | 深緑 | `#22734E` | `#FFFFFF` | 成功状態色（`--i484-success`）と共通 |
| `seiji` | 青磁 | `#1F7578` | `#FFFFFF` | 青緑系 |
| `asagi` | 浅葱 | `#2C749E` | `#FFFFFF` | 明快な青系 |
| `ai` | 藍 | `#255091` | `#FFFFFF` | 既定の基準色 |
| `fujizumi` | 藤墨 | `#5F518A` | `#FFFFFF` | 紫系 |
| `haicha` | 灰茶 | `#6B6054` | `#FFFFFF` | 無彩色寄りアースカラー |

- カスタム `#RRGGBB` 指定時は `getRelativeLuminance(hex)`（線形化閾値 `0.04045`）で自動判定し、`lum >= 0.197` で墨文字 `#161616`、`lum >= 0.55` で `data-i484-high-lightness="true"` を付与します。

### 3 濃度（`data-i484-tint`）

| 濃度 | ライト色紙 (`stock-pct`) | ライト図面線 (`stock-line-pct`) | ダーク `tint-surface` | 用途 |
|---|---|---|---|---|
| `minimal` | `0%` | `18%` | `0%` | 帯と 1px 罫線のみ。白紙・無彩色寄り |
| `standard`（既定） | `15%` | `28%` | `8%` | P3 基準。色紙の質感と可読性の均衡 |
| `deep` | `23%` | `42%` | `10%` | 濃い色紙と強い図面線。`paper × deep` は補助文字コントラスト保護値（`tint-border: 14%`, `tint-muted: 12%`, `tint-ink: 10%`）を明示 |

- **入力欄・画像マット保護**: ライト・ペーパーでは全濃度で `--i484-tint-surface: 0%` を維持し、入力欄やアート面を濁らせません。
- **色相非汚染**: `--i484-bg`〜`--i484-stock-*` はすべて純粋な `--i484-base-*` から `color-mix(in oklch, ...)` で再計算されるため、ローカル `[data-i484-accent]` をネストしても親顔料と濁りません。

---

## 3. 視認保証色 `--i484-accent-ui` と `kihada` 明暗ルール

### `--i484-accent-ui` と `--i484-accent-companion`
- フォーカスリング（`outline`）、カード強調辺、セクションマーク、アクティブ枠線には生色 `--i484-accent` ではなく **`--i484-accent-ui`** を使用します。
  - **Light / Paper**: `oklch(from var(--i484-accent) min(l, 0.56) c h)`（高明度色でも白背景上で十分なコントラストを確保）
  - **Dark**: `oklch(from var(--i484-accent) clamp(0.7, calc(l + 0.18), 0.86) clamp(0.05, calc(c * 1.15), 0.2) h)`（暗背景上で沈まない明度へ自動持ち上げ）
- 補助調和色として `--i484-accent-companion: oklch(from var(--i484-accent) l calc(c * 0.88) calc(h + 22))` を提供します。

### `kihada`（黄蘗）と高明度色の明暗ルール
1. **Light / Paper 時（高明度抑制）**:
   - `[data-i484-accent="kihada"]:not([data-i484-theme="dark"])` および `[data-i484-high-lightness="true"]:not([data-i484-theme="dark"])` で、`--i484-tint-border: 10%`、`--i484-tint-muted: 8%`、`--i484-tint-ink: 5%`、`--i484-stock-ink-mix: 16%` に抑え、文字と罫線の白飛びを防ぎます。
   - `--art-seed` も `color-mix(in oklch, var(--i484-accent) 78%, var(--i484-base-ink))` で沈めて白飛びを防止します。
2. **Dark 時（カーキ濁り防止＆子孫誤爆防止）**:
   - `[data-i484-theme="dark"][data-i484-accent="kihada"]` および子孫 `[data-i484-theme="dark"] [data-i484-accent="kihada"]` で、`--i484-stock-tint-source: oklch(from var(--i484-accent) l calc(c * 0.72) calc(h - 18))` とし、暗色面上で黄蘗がくすんだカーキに濁るのを防ぎます。
   - 同時に、Light 用抑制ルールがダーク配下の子孫カードへ誤爆しないよう、ダーク用の `--i484-tint-*`・`--art-seed: var(--i484-accent)` を再宣言しています。

---

## 4. タイポグラフィ（`M PLUS Rounded 1c` + `IBM Plex Mono`）

- **見出し・本文（`--i484-font-sans` / `--i484-font-heading`）**: `"M PLUS Rounded 1c", "Hiragino Kaku Gothic ProN", "Hiragino Sans", "Yu Gothic UI", sans-serif`（ウェイト `400 / 500 / 700`）。丸ゴシックの親しみやすさと 2px 微角丸の緊張感を両立させます。
- **実データ等幅（`--i484-font-mono`）**: `"IBM Plex Mono", SFMono-Regular, Menlo, Monaco, Consolas, monospace`。`font-variant-numeric: tabular-nums` / `font-feature-settings: "zero" 1` と組み合わせ、**日付・連番・ID・数値・HEX・コード・キーボード表記**などの実データにのみ使用します。
- **文字サイズ尺度**: `--i484-text-xs (0.75rem)` / `sm (0.8125rem)` / `md (0.875rem)` / `lg (1rem)` / `xl (1.25rem)` / `2xl (1.5rem)`。
