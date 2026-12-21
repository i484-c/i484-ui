---
name: i484-ui
description: Build clean, modular React or framework-agnostic UIs using @ishibashi/i484-ui (Grain & Dense Elasticity / ナタデココ粒立ち design system, 2 base themes × 24 Japanese matte pigments × 5 OKLCH syrup tint densities including rich/full with automatic black/white canvas ink, local accent overrides & solid matte surfaceFill, 8/6/4px rounded-cube geometry with 1px outer grain outline, Grained vs Unsurfaced action grammar, MOBO Patched + Recursive Patched, @phosphor-icons/react, and 5-vocabulary crisp blended motion: むにっ / すーっ / ぷるん / きゅぽんっ / ポロロン). Use when building or extending personal web apps, dashboards, portfolios, or design-system surfaces aligned with the i484 trilogy (i484-ui / i484-svg-art / i484-slides).
---

# i484-ui

`@ishibashi/i484-ui` を用いて、**「粒立ちで分ける。同じ構造に、色で違う顔を。」** を体現する **Grain & Dense Elasticity（ナタデココ／粒立ち）** 骨格の UI を設計・実装するためのスキルです。

> 最新のドキュメントはリポジトリの `docs/` を参照:
> [Getting Started](../../docs/getting-started.md) / [Theming](../../docs/theming.md) / [i18n & RTL](../../docs/i18n-rtl.md) / [Accessibility](../../docs/accessibility.md) / [Security](../../docs/security.md) / [Component Catalog](../../docs/components.md)

## 1. モード判定（React Mode vs Token-Only Mode）

まず対象プロジェクトのスタックを確認し、以下の判定木で導入層を決めます。

```text
対象プロジェクトは React 19+ を使っているか？
├─ YES → 【React Mode】
│        - `@ishibashi/i484-ui` + `@ishibashi/i484-ui/styles.css`
│        - 推奨フォント同梱: `@ishibashi/i484-ui/fonts.css`（`MOBO Patched` + `Recursive Patched`）
│        - ルートを `<I484Provider>` でラップ（`useI484Theme()`・`<LazyMotion features={domMax}>`・`<MotionConfig reducedMotion="user">`・View Transitions 自動有効）
│        - 必要に応じて `@ishibashi/i484-ui/bridges/svg-art.css` / `bridges/slides.css` を追加
│
└─ NO（Astro / 素の HTML / Vue / Svelte / Slidev 等）
         → 【Token-Only Mode】
         - `@ishibashi/i484-ui/tokens.css` 単体で完全動作（React / JS 非依存）
         - 必要に応じて `@ishibashi/i484-ui/fonts.css`、`@ishibashi/i484-ui/print.css`、`bridges/svg-art.css`、`bridges/slides.css` を追加
         - `<html data-i484-theme="light|dark" data-i484-accent="ai" data-i484-tint="standard">` を付与
```

---

## 2. 禁止リスト（Hard Bans）

以下のパターンは i484-ui の粒立ち・視線誘導・密度のある弾力を壊すため、例外なく禁止します。

1. **`transition: all` / `ease-in` / 回転スピナー / 5語彙外モーション禁止**：対象プロパティを `transform` / `opacity` 中心に明示する。待機表示には回転スピナーではなく `PororonLoader` を使い、バウンスは 5 語彙（`すーっ: 0` / `ぷるん: 0.07–0.14` / `きゅぽんっ: 0.24` / `ポロロン: 30ms刻み・上限6粒`）に収める。`×` ボタンのホバー回転も入れない。
2. **ピル型ボタン・多層装飾シャドウ・単独ボタンの常時凹み禁止**：角丸は硬めの丸角キューブ体系（カード `8px` / コントロール `6px` / 小要素 `4px`、対応ブラウザでは `corner-shape: squircle`）を守る。単独ボタンに常時の内影をつけない（継続・ON 状態と誤認されるため、内影は構造レールと `:active` 押下時のみ）。
3. **意図のない多色使い禁止**：複数色を使う場合は、固定テンプレートに頼らずプロダクトの性格に合わせて 24 顔料から意図的に選び、カード・セクション・バッジ単位の局所 `data-i484-accent`（または `accent` prop）で役割を分ける。
4. **`CardMedia` / `ArtFrame` のホバーズーム禁止**：情報ファーストと静止感を守るため、サムネイルや `<I484Art>` を `:hover` で拡大させない。
5. **飾りだけの ALL-CAPS 英語キッカー＆`font-feature-settings: "zero" 1` 禁止**：`Recursive Patched` は日付・連番・ID・数値・HEX・コード等の実データのみに使い、`MOBO Patched` 環境で `0` が欠落する `"zero" 1` は指定しない。
6. **Shadow DOM 封じ込め・レイアウトシフト・モバイル誤選択の放置禁止**：`<I484Art>` は Light DOM 展開。ボタンや進捗セルは状態遷移で幅を変えない。アイコンは `@phosphor-icons/react`（`weight="bold"`）に統一。操作部品はテキスト選択・長押しメニュー・タップ発光を抑止し、本文・表・コード・入力欄は選択可能のまま保つ。

---

## 3. 5 ステップ制作手順

1. **基盤・テーマ設計**：React Mode / Token-Only Mode を決め、2 土台（`light` / `dark`）・24 和顔料・5 段階シロップ濃度（`minimal` / `standard` / `deep` / `rich` / `full`）を確定する。複数色が必要な場面はカード／セクション／バッジ単位の局所 `accent` と `surface="accent" surfaceFill="solid"` で自在に構成する。詳細は [references/grain-grammar.md](references/grain-grammar.md)。
2. **粒立ち骨格の組み立て**：`Card` + `CardWell`、`CardDeck`、`Button`（`primary` / `secondary` / `soft` / `ghost` / `danger`）、`StatusButton`、`PororonLoader`、`SegmentedControl`、浮遊粒パネル型の `Dialog` / `Drawer` / `CardDetailSheet`、およびシグネチャー粒（ライブラリ 20 種／カタログではオーバーレイ 2 種を除く 18 種をギャラリー表示）から目的に合う規格品を選ぶ。詳細は [references/component-catalog.md](references/component-catalog.md)。
3. **色と視認性の検証**：フォーカスリング・エッジ強調には `--i484-accent` ではなく視認保証色 `--i484-accent-ui` を使う。`kihada`（黄蘗）や `oudo`（黄土）、`dark` テーマ、選択中カード（`--i484-grain-selected`）上でのホバー視認性（`--i484-ghost-hover-bg`）を確認する。
4. **5 語彙モーションと 3 部作連携**：1 つの操作の中で「触れる（**むにっ**）→ 運ぶ（**すーっ**）→ 収まる（**ぷるん**）／決まる（**きゅぽんっ**）／連なる（**ポロロン**）」を組み合わせる。ドラッグ・スワイプ・骨格詰めは DOM ref + WAAPI で 60fps+ ゼロジャンクに保つ。詳細は [references/motion-spec.md](references/motion-spec.md) および [references/trilogy-bridges.md](references/trilogy-bridges.md)。
5. **自動監査と実画面 QA**：[scripts/audit-tokens.mjs](scripts/audit-tokens.mjs) で禁止 CSS を検査し、[scripts/qa-ui.mjs](scripts/qa-ui.mjs) で `light` / `dark` × `kihada` × `@media print` × モバイル `390px` 幅の実画面検証を行う。

---

## 4. 審美 3 問ゲート（完了前チェック）

実装を終える前に、次の 3 問にすべて YES と答えられるか確認します。

1. **「白黒＋ぼかしにしても粒の独立と主従が読めるか？」** — 色を剥がしても、`--i484-syrup` と純白 `--i484-grain`、`1px` 外枠、接地シャドウ、`20px` の粒間余白、および有粒（前・確定）vs 無面（戻・閉じる）のコントラストだけで階層と視線誘導が明確か。
2. **「動きが 5 語彙の歯切れよい連鎖になっており、重さやカクツキがないか？」** — 輪郭を崩さず、最大 1 回の跳ねと GPU 合成（＋WAAPI）で 120fps の軽快さを保っているか。
3. **「`dark`・`kihada`・モバイル `390px`・`@media print` の最悪条件で崩れないか？」** — 高明度顔料で文字が白飛び・カーキ濁りせず、長いラベルや狭幅カードでも横溢れせず、操作部品でモバイル誤選択やタップ発光が起きず、印刷時にも影や画面専用 UI が綺麗に消えるか。

---

## 5. リファレンス＆スクリプト一覧

### References

- [references/grain-grammar.md](references/grain-grammar.md) — 粒立ち 4 面階層、2 土台 × 24 和顔料 × 5 段階シロップ（`rich`/`full` 黒白自動文字色切替）、局所 `accent`・ベタ面 `surfaceFill="solid"`、3 層セマンティック衝突ガード、有粒／無面アクション文法、`MOBO Patched` + `Recursive Patched` 書体設計、モバイルタッチ衛生
- [references/component-catalog.md](references/component-catalog.md) — 全エクスポートコンポーネント（基本部品＋シグネチャー粒 20 種／カタログ 18 種）・フック・サブパス一覧
- [references/motion-spec.md](references/motion-spec.md) — 5 語彙ブレンド（むにっ / すーっ / ぷるん / きゅぽんっ / ポロロン）、WAAPI ドラッグ／スワイプ／吸着パターン、`PororonLoader`、View Transitions、Pigment Soak、Reduced Motion / Print
- [references/trilogy-bridges.md](references/trilogy-bridges.md) — `i484-ui` × `bridges/svg-art.css` × `bridges/slides.css` × `i484-svg-art` × `i484-slides` 240 通り同期ブリッジ仕様

### Scripts

- [scripts/audit-tokens.mjs](scripts/audit-tokens.mjs) — 依存ゼロの Node ESM 静的監査スクリプト
- [scripts/qa-ui.mjs](scripts/qa-ui.mjs) — Playwright ESM 実画面 QA スクリプト（`light` / `dark` × `kihada` × `@media print`、コンソールエラー 0・横溢れ 0 検証）
