---
name: i484-ui
description: Build clean, modular React or framework-agnostic UIs using @ishibashi/i484-ui (P3 Product-Package architecture, 3 base themes × 12 Japanese matte pigments × 3 OKLCH tint densities, 2px micro-radius, and "すーっ × スポンっ" 2-vocabulary motion). Use when building or extending personal web apps, dashboards, portfolios, or design-system surfaces aligned with the i484 trilogy (i484-ui / i484-svg-art / i484-slides).
---

# i484-ui

`@ishibashi/i484-ui` を用いて、**「同じ構造に、色で違う顔を。」** を体現する P3 パッケージ骨格の UI を設計・実装するためのスキルです。

## 1. 4 つの設計原則

1. **意味のない装飾はノイズ**：Standard Products やモダニズム建築のような正直な規格品として設計し、飾りラベル・演出だけのギミック・無意味な影を排する。
2. **定位置のルール性**：「ここに必ずこれがある」という空間の一貫性を守る（ボタンの状態遷移でも骨格幅を変えない、カードフッター右端の固定幅など）。
3. **色は意味・ジャンルの伝達記号**：同じ骨格のまま、和顔料 12 色の違いだけでジャンルや役割を直感的に伝える。
4. **カードデッキの並列のワクワク感**：均質な P3 パッケージカードをローカル `[data-i484-accent]` で色分けして並列展開する。

---

## 2. 2 層アーキテクチャの使い分け

- **純 CSS トークン層（`@ishibashi/i484-ui/tokens.css`）**：フレームワーク非依存。`<html data-i484-theme="light|paper|dark" data-i484-accent="ai" data-i484-tint="minimal|standard|deep">` だけで 3 土台 × 12 和顔料 × 3 濃度、`--art-*` ブリッジ、`@media print` が完結する。
- **React コンポーネント層（`@ishibashi/i484-ui` + `@ishibashi/i484-ui/styles.css`）**：`@base-ui/react`・`motion`・`@remixicon/react`・CSS Modules による実装層。`<I484Provider>` 配下で `useI484Theme()`・`ThemeBar`・`CardDeck`・`<I484Art>`・`SpecGrid` などを利用する。

---

## 3. 3 土台 × 12 和顔料 × 3 濃度

- **3 土台（`theme`）**：`light`（`#F5F5F5 × #FFFFFF`）／`paper`（`#EFE9DC × #FAF6EE`）／`dark`（`#141413 × #1E1E1C`）
- **12 和顔料（`accent`）**：`shu` 朱 `#C23B2B`、`enji` 臙脂 `#B0334B`、`kaki` 柿 `#C9643B`、`oudo` 黄土 `#D6941E`（墨文字）、`kihada` 黄蘗 `#DFDF24`（高明度・墨文字）、`wakakusa` 若草 `#6B9938`、`fukamidori` 深緑 `#22734E`、`seiji` 青磁 `#1F7578`、`asagi` 浅葱 `#2C749E`、`ai` 藍 `#255091`（既定）、`fujizumi` 藤墨 `#5F518A`、`haicha` 灰茶 `#6B6054`
- **状態色**：成功＝深緑（`#22734E`）／警告＝黄土（`#D6941E`）／危険＝朱（`#D64937`）
- **色寄せ濃度（`tint`）**：`minimal`（帯と線のみ・色紙 0%）／`standard`（既定・15% 色紙・28% 図面線）／`deep`（23% 色紙・42% 図面線）。入力欄や画像マット（`--i484-surface`）は全モード 0% で濁らせない。
- **書体**：`M PLUS Rounded 1c`（400 / 500 / 700）を基調とし、`IBM Plex Mono`（`tabular-nums` / `"zero" 1`）は日付・番号・数値・コード・HEX などの実データのみに使用する。

---

## 4. モーション選択基準（「すーっ × スポンっ」）

詳細とコード例は [references/motion-grammar.md](references/motion-grammar.md) を参照。

- **すーっ（Glide）**：`I484_SPRING_GLIDE` / `--i484-ease`。タブ・スウォッチ移動、カード整列、ドロワー開閉、進捗バー伸縮、色面遷移。バウンスゼロで滑らかに収まる。
- **スポンっ（Pop）**：`I484_SPRING_POP` / `--i484-ease-pop`。チェック確定、スタンプ・バッジ付与、トースト出現、100% 完了アイコン。ほんの一瞬の抜け感で小気味よくハマる。
- **2 拍子（Glide → Pop）**：`I484_MOTION.combo`。親コンテナが **すーっ** と着地し、`60ms` 遅れてアクセント要素だけ **スポンっ** と収まる。
- **`prefers-reduced-motion: reduce`**：全モーションを `0ms` / 即時状態へフォールバックする。

---

## 5. 主要コンポーネントの使い分け

| 用途 | コンポーネント | ポイント |
|---|---|---|
| テーマ・和顔料切替 | `ThemeBar` / `PigmentPicker` + `useI484Theme()` | View Transitions 対応、2 拍子スウォッチ選択 |
| ジャンル並列カード | `CardDeck` + `Card(variant="package")` + `CardBand` | `autoAccentByCategory`、`keyboardNav`、フィルタ時の Glide 整列 |
| テーマ追従 SVG アート | `<I484Art>` / `EmptyState(art={...})` | Light DOM インライン展開、自動サニタイズ＆`useId()` ID 名前空間化 |
| 仕様値・KPI・数値遷移 | `SpecGrid` / `SpecRow` / `RollingValue` | `1px` 図面罫線＋等幅ロール遷移（桁幅ゼロブレ） |
| 目盛り付き進捗 | `ScaleProgress` | 10 等分目盛り＋固定幅右セル（100% で Pop 完了） |
| 色帯ナビゲーション | `IndexRail` | 横／縦対応、和顔料の色帯が `layoutId` で滑走 |
| 方形ステータス印 | `Stamp` | 1〜4 文字の微角丸 `1px` バッジ、変更時に Pop 着地 |

---

## 6. 禁止パターン（Hard Bans）

- **意味のない装飾・英語キッカー濫用**：実データでない飾りラベルに大文字英語モノスペースを貼らない。
- **`CardMedia` のホバー写真ズーム**：情報ファーストを守るため、サムネイルや `<I484Art>` をホバーで拡大させない。
- **跳ねすぎアニメーション**：`bounce > 0.25` の過剰なバウンスや、状態遷移でボタン幅が変わるレイアウトシフトを禁止する。
- **カード間の色相汚染**：ローカル `[data-i484-accent]` を使う際は必ず純粋な基底トークンから算出する（`tokens.css` の設計を維持）。

---

## 7. 3 部作連携（Trilogy Bridge）

`i484-ui` × `i484-svg-art` × `i484-slides` のトークン対応表と連携手順は [references/trilogy-bridge.md](references/trilogy-bridge.md) を参照。
