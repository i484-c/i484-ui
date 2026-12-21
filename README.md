<div align="center">

# i484-ui

### 粒立ちで分ける。同じ構造に、色で違う顔を。

澄んだ淡色シロップ、角の取れた純白の一粒、`1px` の輪郭線、密度のある弾力。<br>
日常のツールからポートフォリオまで、静かな統一感と心地よい手触りをもたらす個人用 UI コンポーネント＆デザインシステムです。

**[▶ コンポーネントカタログ（GitHub Pages）](https://i484-c.github.io/i484-ui/)**　｜　**[はじめかた](https://i484-c.github.io/i484-ui/#/docs/introduction)**　｜　**[テーマと色](https://i484-c.github.io/i484-ui/#/foundations/colors)**　｜　**[フォーム](https://i484-c.github.io/i484-ui/#/components/field)**

![i484-ui コンポーネントカタログ（モノクロ × Button）](./docs/assets/01-components-light.webp)

</div>

---

## 概要

`@ishibashi/i484-ui` は、**Grain & Dense Elasticity（ナタデココ／粒立ち）** の設計文法を実装した React コンポーネントライブラリと、フレームワーク非依存のデザイントークンです。外部からインストールして使える OSS パッケージとして整備しています（コードは MIT、同梱フォントは SIL OFL 1.1）。

- **React Mode**：React 19 + TypeScript + CSS Modules（`@base-ui/react` / `motion` / `@phosphor-icons/react`）
- **Token-Only Mode**：`@ishibashi/i484-ui/tokens.css` 単体で動作（React / JS 非依存、Astro / 素の HTML / Vue / Svelte / Slidev 等）

## 主な特長

### 01. 2土台 × 24和顔料 × 5段階シロップ ＋ 局所多色・ベタ面表現

ベースとなる **ライト / ダーク** の 2 土台に、WCAG AA（4.55:1 以上）で定量検証した **24 色のマットな和顔料** と **5 段階の OKLCH シロップ濃度**（`minimal` / `standard` / `deep` / `rich` / `full`）を掛け合わせられます。複数色を使いたい場合は、カードやバッジ単位の局所 `accent` とベタ面（`surface="accent" surfaceFill="solid"`）で自在に構成します。

高輝度の顔料（`kihada` / `suna` など）には自動で墨文字と明度クランプが適用され、`rich` / `full` でも白飛びしません。WCAG 検証は `pnpm check:contrast` で常時実行できます。

![i484-ui ダーク × 黄蘗（Card コンポーネント）](./docs/assets/03-dark-kihada.webp)

### 02. 5語彙の弾力モーション＆シグネチャー＋豊富なライブラリ部品

ナタデココのような密度のある弾力を、短い時間・最大1回の跳ね・GPU 合成優先で引き締めた 5 語彙体系（むにっ / すーっ / ぷるん / きゅぽんっ / ポロロン ＋ キーボード `0ms` 即応）です。回転スピナーは使わず、3 粒カスケードの `PororonLoader` で待機を表します。シグネチャー 18 種（`#/components/signature` のギャラリーで一覧表示。`BottomSheet` と `ThumbSnapSheet` はオーバーレイ系に分類）に加え、DataGrid / DatePicker / Calendar / TimePicker / MultiSelect / TagInput / RangeSlider / ColorPicker / TreeView / TreeSelect / Cascader / CommandPalette / Transfer / Mentions / Tour / Carousel / ResizableSplit / Steps / Timeline / Descriptions / Statistic / Result など、実務で使う部品を揃えています（全一覧は [docs/components.md](./docs/components.md)）。

![i484-ui シグネチャーギャラリー](./docs/assets/02-motion-catalog.webp)

### 03. 国際化・RTL・アクセシビリティ・セキュリティを標準装備

- **i18n / RTL**：`I484Provider` の `locale` / `dir` / `messages`、`useI484T()` / `useI484I18n()`、日本語・英語辞書、`Intl` 数値/日付フォーマット、CSS 論理プロパティ対応。
- **A11y**：`@base-ui/react` の Dialog / Select / Combobox / Menu / Tooltip 等を土台に、フォーカス管理・Escape・矢印キー操作・`aria-*` を整備。`Field` は label / description / error / `aria-invalid` を自動配線します。
- **Security**：`<I484Art>` の SVG は DOMPurify + 許可リスト + ID 名前空間化でサニタイズし、SSR 時は展開を遅延。<`SlideEmbed`> は `http(s)`・相対 URL のみ許可し、デフォルト sandbox から `allow-same-origin` を外しています。詳細は [SECURITY.md](./SECURITY.md)。
- **モーション配慮**：`prefers-reduced-motion`、`prefers-contrast: more`、`@media print`、モバイルタッチ衛生（誤選択・コールアウト・タップ発光抑止）に対応。
- **テスト**：Vitest + Testing Library + axe-core のユニット/A11y テスト、Playwright の実ブラウザ E2E、CodeQL / Dependabot / `pnpm audit` を CI に組み込み。

### 04. デザイントークンの機械可読エクスポート

`pnpm build` で W3C DTCG 形式の `dist/tokens.json` と、Tokens Studio（Figma）取り込み用の `dist/tokens.figma.json` を生成します（← `./tokens.json` / `./tokens.figma.json` で参照可能）。デザインとコードの色・余白・モーションを同じ単一ソースから同期できます。

![i484-ui テーマと色（青磁を選択）](./docs/assets/04-showcase-seiji.webp)

---

- **カタログのフォント**：カタログは Source Han Sans JP を改変・改名した **`i484 Catalog Sans JP`**（SIL OFL 1.1、`playground/catalog/fonts/SourceHanSans-LICENSE.txt`）をサブセット同梱しています。パッケージ既定トークンのフォントは従来の `MOBO Patched` / `Recursive Patched` のままです。

## インストールと使い方

```bash
pnpm add @ishibashi/i484-ui @base-ui/react @phosphor-icons/react motion react react-dom
```

Peer 依存はすべて optional として宣言しているため、Token-Only 利用時は CSS だけをインストールできます。

### React Mode

```tsx
import "@ishibashi/i484-ui/styles.css";
import "@ishibashi/i484-ui/fonts.css";
import { Button, Card, CardBody, CardWell, I484Provider } from "@ishibashi/i484-ui";

export function App() {
  return (
    <I484Provider accent="ai" locale="ja" theme="light" tint="standard">
      <Card>
        <CardBody>
          <CardWell>枠線なしのウェルで、粒の中をやさしく整えます。</CardWell>
          <Button variant="ghost">キャンセル</Button>
          <Button variant="primary">保存する</Button>
        </CardBody>
      </Card>
    </I484Provider>
  );
}
```

英語や RTL 言語を使う場合は `locale="en"` / `dir="rtl"` と `messages` を指定します。Next.js App Router でも使えるよう、React エントリには `"use client"` バナーを付与しています。

### Token-Only Mode（HTML / Astro / Vue / Svelte / Slidev）

```html
<html lang="ja" data-i484-theme="light" data-i484-accent="ai" data-i484-tint="standard">
  <head>
    <link rel="stylesheet" href="node_modules/@ishibashi/i484-ui/dist/tokens.css" />
    <link rel="stylesheet" href="node_modules/@ishibashi/i484-ui/dist/fonts/fonts.css" />
  </head>
  <body class="i484-root">
    <!-- var(--i484-syrup), var(--i484-grain), var(--i484-well), var(--i484-accent) がそのまま使えます -->
  </body>
</html>
```

### ドキュメント

| ガイド                                                                        | 内容                                                             |
| :---------------------------------------------------------------------------- | :--------------------------------------------------------------- |
| [Getting Started](./docs/getting-started.md)                                  | インストール、2 モード、エントリポイント、はじめての利用         |
| [Theming](./docs/theming.md)                                                  | 2 土台 × 24 顔料 × 5 濃度、トークン一覧、印刷、DTCG / Figma 出力 |
| [i18n & RTL](./docs/i18n-rtl.md)                                              | locale / dir / messages、Intl フォーマット、論理 CSS ルール      |
| [Accessibility](./docs/accessibility.md)                                      | フォーム配線、オーバーレイ、キーボード、検証方法                 |
| [Security](./docs/security.md)                                                | SVG サニタイズ、iframe sandbox、CSP、サプライチェーン            |
| [Browser Support](./docs/browser-support.md)                                  | 対象ブラウザ、プログレッシブエンハンスメント、フォント           |
| [Component Catalog](./docs/components.md)                                     | 全コンポーネントの分類・Props・キーボード仕様                    |
| [SECURITY.md](./SECURITY.md) / [CONTRIBUTING 方針](#コントリビューション方針) | 脆弱性報告、外部 PR 非受付のスタンス                             |

開発者向けの設計文法は [skills/i484-ui/](./skills/i484-ui/SKILL.md) と [references/](./skills/i484-ui/references/) にあります。

---

## 同梱コンポーネント（概要）

- **土台・レイアウト**：`I484Provider`, `Container`, `Stack` / `HStack` / `VStack`, `Grid`, `VisuallyHidden`, `Card` 一式, `CardDeck`, `SplitHero`, `ResizableSplit`, `ScrollArea`, `Separator`
- **タイポグラフィ**：`Heading`, `Text`, `Link`, `Code`, `Kbd`
- **アクション・状態**：`Button`, `IconButton`, `StatusButton`, `PororonLoader`, `CopyButton`, `ToggleGroup`, `SegmentedControl`, `BackTop`, `Result`
- **フォーム・入力**：`Field`, `Input`, `Textarea`, `SearchInput`, `NumberInput`, `Select`, `Combobox`, `MultiSelect`, `Checkbox`, `RadioGroup`, `Switch`, `Slider`, `RangeSlider`, `ColorPicker`, `FilterChip`, `FileDropzone`, `TagInput`, `Mentions`, `Transfer`
- **日付・時刻**：`Calendar`, `DatePicker`, `TimePicker`
- **データ表示**：`DataGrid`, `Table`, `Descriptions`, `Statistic`, `Timeline`, `TreeView`, `TreeSelect`, `Cascader`, `Badge`, `Avatar`, `Stamp`, `Alert`, `EmptyState`, `Skeleton`, `CardSkeleton`, `Progress`, `ScaleProgress`, `RollingValue`, `SpecGrid`, `SpecRow`, `SpecList`
- **ナビゲーション**：`Tabs`, `IndexRail`, `Accordion`, `Breadcrumb`, `Pagination`, `ContextMenu`, `Menubar`, `NavigationMenu`, `Steps`, `Menu`, `CommandPalette`
- **オーバーレイ・フィードバック**：`Dialog`, `AlertDialog`, `Drawer`, `CardDetailSheet`, `BottomSheet`, `ThumbSnapSheet`, `Popover`, `Tooltip`, `ToastProvider` / `useToast` / `ToastBanner`, `ImagePreview`, `Tour`
- **シグネチャー（カタログ 18 種）**：`HoldConfirmButton`, `ConfirmSwapButton`, `CollapseGrain`, `StatusPill`, `PororonStack`, `KyuponReaction`, `PororonRating`, `DetentSlider`, `FlipGrainCard`, `SwipeDismissCard`, `KineticCounter`, `ThumbBloomAction`, `PeelRevealCard`, `UndoToastGrain`, `CompareCurtain`, `ElasticOtpInput`, `BatchActionTray`, `AutoHeightGrain`（`BottomSheet` / `ThumbSnapSheet` はオーバーレイ系として掲載）
- **テーマ・プレゼン**：`ThemeBar`, `ThemeControls`, `PigmentPicker`, `AccentPicker`, `SwatchStrip`, `SlideEmbed`, `CameraStage`, `ArtFrame`, `I484Art`, `Watermark`, `Carousel`, `ToastProvider`

---

## パッケージ仕様

| 項目             | 内容                                                                                                                                                                                                            |
| :--------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| パッケージ名     | `@ishibashi/i484-ui`                                                                                                                                                                                            |
| ライセンス       | コード：MIT（[LICENSE](./LICENSE)） / 同梱フォント：SIL OFL 1.1                                                                                                                                                 |
| 提供形態         | React Mode / Token-Only Mode                                                                                                                                                                                    |
| エントリポイント | `.` / `./tokens` / `./motion` / `./styles.css` / `./tokens.css` / `./print.css` / `./fonts.css` / `./tokens.json` / `./tokens.figma.json` / `./bridges/svg-art.css` / `./bridges/slides.css` / `./package.json` |
| デザイントークン | 227 変数・2 土台 × 24 顔料 × 5 濃度・CSS レイヤー（`@layer`）・論理プロパティ対応                                                                                                                               |
| モーション       | 5 語彙 + `0ms` キーボード即応 / `prefers-reduced-motion` / View Transitions / print 0ms                                                                                                                         |
| テスト・CI       | Vitest + Testing Library + axe-core、Playwright E2E、CodeQL、Dependabot、`pnpm audit`、npm provenance 公開ワークフロー                                                                                          |
| 旧版アーカイブ   | [`archive/p3-product-package`](https://github.com/i484-c/i484-ui/tree/archive/p3-product-package) ブランチ / タグ `v0-p3-archive`                                                                               |

## 開発コマンド

```bash
# ローカルで新カタログを起動 (http://localhost:4320)
pnpm dev

# 品質ゲート（lint + typecheck + unit/a11y tests + catalog coverage + contrast + token audit）
pnpm check

# カタログカバレッジ検証（全エクスポート UI コンポーネントの掲載確認）
pnpm check:catalog

# テストのみ / ブラウザ E2E / リアルブラウザ QA
pnpm test
pnpm test:e2e
pnpm qa:ui --url http://localhost:4320

# ライブラリ・トークン JSON・フォントのビルド
pnpm build

# カタログの静的ビルド（GitHub Pages 用）
pnpm build:playground
```

テストやセキュリティ要件、API 規約の詳細は [AGENTS.md](./AGENTS.md) を参照してください。

## コントリビューション方針

このリポジトリは作者が個人で開発・公開しているライブラリです。外部からの Pull Request は積極的には受け付けていません（MIT ライセンスの範囲で自由に利用・フォーク・コピーできます）。セキュリティ上の問題は公開 Issue ではなく GitHub の非公開脆弱性報告（Private Vulnerability Reporting）でご連絡ください。詳細は [SECURITY.md](./SECURITY.md) を参照してください。
