---
name: i484-ui
description: Build clean, modular React or framework-agnostic UIs using @ishibashi/i484-ui (P3 Product-Package architecture, 3 base themes × 12 Japanese matte pigments × 3 OKLCH tint densities, 2px micro-radius, and "すーっ × スポンっ" 2-vocabulary motion). Use when building or extending personal web apps, dashboards, portfolios, or design-system surfaces aligned with the i484 trilogy (i484-ui / i484-svg-art / i484-slides).
---

# i484-ui

`@ishibashi/i484-ui` を用いて、**「同じ構造に、色で違う顔を。」** を体現する P3 プロダクトパッケージ骨格の UI を設計・実装するためのスキルです。

## 1. モード判定（React Mode vs Token-Only Mode）

まず対象プロジェクトのスタックを確認し、以下の判定木で導入層を決めます。

```text
対象プロジェクトは React 19+ を使っているか？
├─ YES → 【React Mode】
│        - `@ishibashi/i484-ui` + `@ishibashi/i484-ui/styles.css`
│        - ルートを `<I484Provider>` でラップ（`useI484Theme()`・`<MotionConfig reducedMotion="user">`・View Transitions 自動有効）
│        - 必要に応じて `@ishibashi/i484-ui/bridges/svg-art.css` / `bridges/slides.css` を追加
│
└─ NO（Astro / 素の HTML / Vue / Svelte / Slidev 等）
         → 【Token-Only Mode】
         - `@ishibashi/i484-ui/tokens.css` 単体で完全動作（React / JS 非依存）
         - `<html data-i484-theme="light|paper|dark" data-i484-accent="ai" data-i484-tint="standard">` を付与
         - 印刷用途があれば `@ishibashi/i484-ui/print.css`、SVG 連携は `bridges/svg-art.css`、スライド連携は `bridges/slides.css` を追加
```

---

## 2. AI-slop 禁止リスト（Hard Bans）

以下のパターンは i484-ui の骨格と品格を壊すため、例外なく禁止します。

1. **`transition: all` 禁止**：必ず `background-color` / `color` / `border-color` / `transform` / `opacity` など対象プロパティを明示する。`ease-in` や跳ね続けるバウンス（`bounce > 0.25`）も禁止。
2. **過度な角丸・浮遊シャドウ禁止**：カードやボタンを `border-radius: 16px` やピル型・多層ドロップシャドウで盛らない。基本は `2px`（`--i484-radius-outer`）／内側 `1px`（`--i484-radius-inner`）＋ `1px` 図面罫線。影はモーダル・ポップオーバー等のオーバーレイ（`--i484-overlay-shadow`）に限定する。
3. **目的のない多色使い禁止**：画面やカード内で意味なく複数顔料を混ぜない。色はジャンル・役割・状態の伝達記号としてのみ使い、並列カードでは 1 カード＝1 顔料（`[data-i484-accent]`）を守る。
4. **`CardMedia` / `ArtFrame` のホバーズーム禁止**：情報ファーストと印刷物のような静止感を守るため、サムネイルや `<I484Art>` を `:hover` で `scale(...)` 拡大させない。
5. **飾りだけの ALL-CAPS 英語キッカー禁止**：`FEATURED` / `OVERVIEW` / `EXPLORE MORE` のような実データでない装飾見出しに大文字英語モノスペースを貼らない。`IBM Plex Mono` は日付・連番・ID・数値・HEX・コード等の実データのみに使う。
6. **Shadow DOM 封じ込め＆レイアウトシフト禁止**：`<I484Art>` は Light DOM に展開し CSS 変数を貫通させる。ボタンや進捗セルは状態遷移で幅を変えない。

---

## 3. 5 ステップ制作手順

1. **基盤・テーマ設計**：React Mode / Token-Only Mode を決め、3 土台（`light` / `paper` / `dark`）・既定和顔料（`ai` 等）・濃度（`minimal` / `standard` / `deep`）を確定する。詳細は [references/p3-grammar.md](references/p3-grammar.md)。
2. **P3 骨格の組み立て**：`SplitHero`、`CardDeck`（`alignRows` / `keyboardNavigation`）、`Card(variant="package")` + `CardBand` + `CardSpecFooter`、`SpecGrid`、`IndexRail` 等から目的に合う規格品を選ぶ。詳細は [references/component-catalog.md](references/component-catalog.md)。
3. **色と視認性の検証**：フォーカスリング・区切り線・エッジ強調には `--i484-accent` ではなく視認保証色 `--i484-accent-ui` を使う。`kihada`（黄蘗）やカスタム高明度色、`paper × deep`、`dark × kihada` での可読性を確認する。
4. **「すーっ × スポンっ」モーションと 3 部作連携**：移動・整列は Glide、確定・押印は Pop、親→子の 2 拍子（`60ms` 差）を適用する。`i484-svg-art` / `i484-slides` 埋め込み時はブリッジ CSS を読み込む。詳細は [references/motion-spec.md](references/motion-spec.md) および [references/trilogy-bridges.md](references/trilogy-bridges.md)。
5. **自動監査と実画面 QA**：[scripts/audit-tokens.mjs](scripts/audit-tokens.mjs) で禁止 CSS（`transition: all`・`CardMedia` ホバーズーム等）を検査し、[scripts/qa-ui.mjs](scripts/qa-ui.mjs) で `light` / `paper` / `dark` × `kihada` × `@media print` の実画面検証を行う。

---

## 4. 審美 3 問ゲート（完了前チェック）

実装を終える前に、次の 3 問にすべて YES と答えられるか確認します。

1. **「構造を 1 色に落としても情報が読めるか？」** — 色や装飾を剥がした白黒状態（`minimal` 相当）でも、1px 罫線・余白・定位置ルールだけで階層と操作対象が明確か。
2. **「すべての動きに『すーっ』か『スポンっ』の理由があるか？」** — 移動・整列・切替は Glide、確定・着地・押印は Pop に分類でき、無駄なホバーズームや跳ねが残っていないか。
3. **「`paper`・`dark`・`kihada`・`@media print` の最悪条件で崩れないか？」** — 警告色や `kihada` で文字が白飛び・カーキ濁りせず、印刷時にも影や画面専用 UI が綺麗に消えるか。

---

## 5. リファレンス＆スクリプト一覧

### References
- [references/p3-grammar.md](references/p3-grammar.md) — P3 パッケージ構造、3 土台 × 12 和顔料 × 3 濃度、`--i484-accent-ui`、`kihada` 明暗ルール、書体設計
- [references/component-catalog.md](references/component-catalog.md) — 全エクスポートコンポーネント＆フックの完全カタログ
- [references/motion-spec.md](references/motion-spec.md) — 2 語彙（Glide × Pop）＋2 拍子、View Transitions、4 段階 Pigment Soak、Reduced Motion / Print ルール
- [references/trilogy-bridges.md](references/trilogy-bridges.md) — `i484-ui` × `bridges/svg-art.css` × `bridges/slides.css` × `i484-svg-art` × `i484-slides` トークン完全対応表

### Scripts
- [scripts/audit-tokens.mjs](scripts/audit-tokens.mjs) — 依存ゼロの Node ESM 静的監査スクリプト（`transition: all`・`CardMedia` ホバーズーム等を検出）
- [scripts/qa-ui.mjs](scripts/qa-ui.mjs) — Playwright ESM 実画面 QA スクリプト（`light` / `paper` / `dark` × `kihada` × `@media print`、コンソールエラー 0・横溢れ 0 検証）
