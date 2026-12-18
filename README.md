<div align="center">

# i484-ui

### 粒立ちで分ける。同じ構造に、色で違う顔を。

澄んだ淡色シロップ、角の取れた純白の一粒、`1px` の輪郭線、密度のある弾力。<br>
日常のツールからポートフォリオまで、静かな統一感と心地よい手触りをもたらす個人用 UI コンポーネント＆デザインシステムです。

**[▶ ライブカタログ（GitHub Pages）](https://i484-c.github.io/i484-ui/)**　｜　**[モーション辞典](https://i484-c.github.io/i484-ui/?tab=motion-catalog)**　｜　**[3部作ショーケース](https://i484-c.github.io/i484-ui/?tab=showcase)**　｜　**[アプリデモ](https://i484-c.github.io/i484-ui/?tab=app-demo)**

</div>

<br>

![i484-ui ライト × 藍 コンポーネントカタログ](./docs/assets/01-components-light.png)

---

## この製品について

**「線で区切るだけだと硬すぎる。けれど、境目が曖昧なのは気持ち悪い。」**

`i484-ui` は、ナタデココのように**一粒一粒がくっきり独立していながら、触れると密度のある弾力で応えてくれる**インターフェースを目指して設計されました。

- **4面階層**：濁りのないパステルシロップ（`--i484-syrup`）の上に、純白の粒（`--i484-grain`：`1px` 外枠＋接地影＋`20px` 粒間余白）、内側の枠なしウェル（`--i484-well`）、浮遊パネル（`--i484-float`）を配置します。
- **動作ベースの「有粒／無面」文法**：前に進める・確定する操作は `1px` 枠＋接地影の**有粒**に、閉じる・戻る・後回しは静止時**無面**（ホバーで透過減光＋内周リング、押下時のみ動的凹み）に統一し、視線誘導を澄ませます。
- **待機スロットと構造の溝**：未選択の `FilterChip` は破線 `1px` スロット（選択で実線有粒へ変身）、タブやセグメントの外側レールには静かな彫り込み（`--i484-track-shadow`）を与えます。

---

## 4つの特長

### 01. 2土台 × 24和顔料 × 5段階シロップ ＋ 局所多色・ベタ面表現

ベースとなる **ライト / ダーク** の 2 土台に、WCAG AA（4.55:1 以上）で定量検証した **24 色のマットな和顔料** と **5 段階の OKLCH シロップ濃度**（ミニマル / 標準 / ディープ / 色画用紙 46% / フル 100%）を掛け合わせられます。複数色を使いたい場合は、カードやバッジ単位の局所 `accent` とベタ面（`surface="accent" surfaceFill="solid"`）でプロダクトごとに自在に配色できます。

![i484-ui ダーク × 黄蘗 コントラスト保護](./docs/assets/03-dark-kihada.png)

黄蘗（`kihada`）・砂（`suna`）・珊瑚（`sango`）など明度の高い 8 色はすべて自動で墨文字（`#161616`）と OKLCH 明度クランプが適用され、ダークテーマ時の濁りも自動補正されます。任意の `#RRGGBB` カスタムカラーや、セマンティック信号色（`--i484-danger-fg / success-fg / warning-fg`）の独立分離にも対応しています。

| 系統             | 顔料（ID / 和名）                                                                                                                                                           |
| :--------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **器・無彩寄り** | `suna` 砂 (`#C7B698`) / `nibi` 鈍 (`#525860`) / `haicha` 灰茶 (`#6B6054`)                                                                                                   |
| **赤・暖色**     | `shu` 朱 (`#C23B2B`) / `enji` 臙脂 (`#B0334B`) / `kaki` 柿 (`#B8542C`) / `koubai` 紅梅 (`#D13267`) / `toki` 鴇 (`#C44E63`) / `sango` 珊瑚 (`#C84C36`)                       |
| **土・黄**       | `oudo` 黄土 (`#D6941E`) / `kihada` 黄蘗 (`#DFDF24`)                                                                                                                         |
| **緑・草木**     | `wakakusa` 若草 (`#537D25`) / `moegi` 萌黄 (`#8CB33E`) / `wakatake` 若竹 (`#0E8568`) / `fukamidori` 深緑 (`#22734E`)                                                        |
| **青・水辺**     | `seiji` 青磁 (`#1F7578`) / `nando` 納戸 (`#164B5E`) / `asagi` 浅葱 (`#2C749E`) / `byakugun` 白群 (`#327D9E`) / `tsuyukusa` 露草 (`#1E5FD9`) / `ai` 藍 (`#255091`・**既定**) |
| **紫・夕暮れ**   | `fujizumi` 藤墨 (`#5F518A`) / `ebizome` 葡萄 (`#7A3E65`) / `fuji` 藤 (`#7D69B8`)                                                                                            |

---

### 02. 5語彙の弾力モーション＆20種のシグネチャー粒＋15レシピ

ナタデココのような密度のある弾力を、**短い時間・最大1回の跳ね・GPU合成優先**で引き締めた 5 語彙体系（＋キーボード `0ms` 即応）です。そのまま `import` できるモバイル優先の **シグネチャー粒 20 コンポーネント**と **15 種の実験レシピ**を [**モーション辞典**](https://i484-c.github.io/i484-ui/?tab=motion-catalog) で触って試せます。回転スピナーは使わず、3 粒カスケードの `PororonLoader` で待機状態を表します。

![i484-ui モーション辞典](./docs/assets/02-motion-catalog.png)

| 語彙           | 体感                                 | 代表設定                           | 主な役割                                                        |
| :------------- | :----------------------------------- | :--------------------------------- | :-------------------------------------------------------------- |
| **むにっ**     | 指に吸い付く密度のある沈み込み       | `scale: 0.98` / `80ms`             | すべての押せる粒の始点（入力の受け止め）                        |
| **すーっ**     | 摩擦ゼロで滑り、ピタッと収まる       | `bounce: 0` / 退場 `110ms`         | ドロワー・モーダル・タブ帯・骨格詰め・退場全般                  |
| **ぷるん**     | 1回だけ返って止まる歯切れのよい弾力  | `bounce: 0.07–0.14`                | ボタン復帰・カード着地・目盛り吸着着地・トースト浮上            |
| **きゅぽんっ** | 短い溜めから小気味よく抜ける2拍子    | `0.88× → 1.06×` / `bounce: 0.24`   | 日常トグル・チェック・保存完了・スワイプ閾値到達                |
| **ポロロン**   | 能動操作で複数の粒が連なる・こぼれる | `30ms` 刻み（上限 6 粒 / `150ms`） | メニュー展開・ローディング（`PororonLoader`）・レーティング波及 |

---

### 03. 専用書体とアイコンまで、そのまま同梱

外部 CDN に頼らず、オフラインでも同じ表情を再現できるようフォントとアイコンを一式揃えています。

- **見出し・本文：`MOBO Patched`**（SIL OFL 1.1）
  4ウェイト（`200 / 400 / 600 / 700`）を頻度クラスタリングされた 16 チャンクの `unicode-range` WOFF2 に分割同梱（全 10,164 文字保持）。ページで使われた文字だけを読み込みます（`ExtraLight` / `Regular` / `SemiBold` の `←` グリフも修正済み）。
- **実データ等幅：`Recursive Patched`**（SIL OFL 1.1）
  Recursive を柔らかな等幅（`MONO=1, CASL=0.4`）へ調整。数値・日付・ID・HEX コードが角丸の粒に自然に馴染みます。
- **アイコン：`@phosphor-icons/react`（`weight="bold"`）**
  太さと丸みのバランスが `MOBO Patched` と調和するボールドラインで統一しています。

---

### 04. UI・SVGアート・スライドまで、一本の色で同期

専用のブリッジ CSS（`bridges/svg-art.css` / `bridges/slides.css`）を読み込むだけで、UI のテーマや和顔料を切り替えるのと同時に、ページ内の SVG アートや 16:9 プレゼンスライドの色味まで一斉に同期します。

![i484-ui 青磁 3部作ライブショーケース](./docs/assets/04-showcase-seiji.png)

---

## 製品仕様（Spec Sheet）

| 項目                           | 仕様                                                                                                                                                                                                                                                                            |
| :----------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **パッケージ名**               | `@ishibashi/i484-ui`                                                                                                                                                                                                                                                            |
| **提供形態（2層構成）**        | **React Mode**：React 19 + TypeScript + CSS Modules（`@base-ui/react` / `motion` (`LazyMotion` + `domMax`) / `@phosphor-icons/react`）<br>**Token-Only Mode**：`@ishibashi/i484-ui/tokens.css` 単体（フレームワーク非依存・JS ゼロ）                                            |
| **4面階層**                    | `--i484-syrup`（土台） / `--i484-grain`（純白粒） / `--i484-well`（内側ウェル・溝） / `--i484-float`（浮遊パネル）                                                                                                                                                              |
| **形状規格**                   | カード `8px` / コントロール `6px` / 小要素 `4px`（対応ブラウザでは `corner-shape: squircle` 漸進強化）・粒間余白 `20px`                                                                                                                                                         |
| **モバイル＆アクセシビリティ** | `44px` タッチ領域・操作要素の誤選択／長押しメニュー／タップ発光をベース層で一括抑止（本文・表・コード・入力欄は選択可）・`prefers-reduced-motion: reduce` & `@media print` 完全対応                                                                                             |
| **同梱エントリポイント**       | `.` / `./tokens` / `./motion` / `./styles.css` / `./tokens.css` / `./fonts.css` / `./print.css` / `./bridges/svg-art.css` / `./bridges/slides.css`                                                                                                                              |
| **詳細リファレンス**           | [粒立ち＆色彩文法](./skills/i484-ui/references/grain-grammar.md) ・ [モーション仕様](./skills/i484-ui/references/motion-spec.md) ・ [全コンポーネント一覧](./skills/i484-ui/references/component-catalog.md) ・ [3部作ブリッジ](./skills/i484-ui/references/trilogy-bridges.md) |
| **旧版アーカイブ**             | リデザイン前の P3 Product-Package 版は [`archive/p3-product-package`](https://github.com/i484-c/i484-ui/tree/archive/p3-product-package) ブランチおよびタグ `v0-p3-archive` に保全                                                                                              |

---

## 同梱内容（収録コンポーネント）

- **土台・粒レイアウト**：`I484Provider`, `Card`（`CardBand` / `CardMedia` / `CardBody` / `CardWell` / `CardSpecFooter`）, `CardDeck`, `SplitHero`, `SpecGrid`, `Separator`, `ScrollArea`
- **アクション・状態**：`Button`（`primary` / `secondary` / `soft` / `ghost` / `danger`）, `IconButton`, `StatusButton`, `PororonLoader`, `CopyButton`, `ToggleGroup`, `SegmentedControl`
- **フォーム・入力**：`Field`, `Input`, `Textarea`, `SearchInput`, `NumberInput`, `Select`, `Combobox`, `Checkbox`, `RadioGroup`, `Switch`, `Slider`, `FilterChip`, `FileDropzone`
- **ナビゲーション・浮遊粒オーバーレイ**：`Tabs`, `IndexRail`, `Accordion`, `Breadcrumb`, `Pagination`, `Dialog`, `AlertDialog`, `Drawer`, `CardDetailSheet`, `Popover`, `Menu`, `Tooltip`, `CommandPalette`
- **シグネチャー粒（20種）**：`HoldConfirmButton`, `ConfirmSwapButton`, `CollapseGrain`, `BottomSheet`, `StatusPill`, `PororonStack`, `KyuponReaction`, `PororonRating`, `DetentSlider`, `FlipGrainCard`, `SwipeDismissCard`, `KineticCounter`, `ThumbBloomAction`, `PeelRevealCard`, `UndoToastGrain`, `CompareCurtain`, `ElasticOtpInput`, `BatchActionTray`, `ThumbSnapSheet`, `AutoHeightGrain`
- **テーマ・プレゼン・フィードバック**：`ThemeBar`, `ThemeControls`, `PigmentPicker`, `AccentPicker`, `SwatchStrip`, `SlideEmbed`, `CameraStage`, `ArtFrame`, `I484Art`, `Alert`, `Badge`, `Stamp`, `Table`, `Progress`, `ScaleProgress`, `RollingValue`, `Skeleton`, `EmptyState`, `Avatar`, `Kbd`, `ToastProvider` / `ToastBanner`

---

## ご使用方法

### 1. React プロジェクトで使う

```bash
pnpm add github:i484-c/i484-ui @base-ui/react @phosphor-icons/react motion
```

スタイルと推奨フォントを読み込み、ルートを `<I484Provider>` で包みます。

```tsx
import "@ishibashi/i484-ui/styles.css";
import "@ishibashi/i484-ui/fonts.css";
import { Button, Card, CardBody, CardWell, I484Provider } from "@ishibashi/i484-ui";

export function App() {
  return (
    <I484Provider theme="light" accent="ai" tint="standard">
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

### 2. HTML / Astro / Vue などで CSS トークンだけ使う

React や JavaScript を一切使わず、`tokens.css` と `fonts.css` 単体でも動作します。

```html
<html data-i484-theme="light" data-i484-accent="ai" data-i484-tint="standard">
  <head>
    <link rel="stylesheet" href="node_modules/@ishibashi/i484-ui/dist/tokens.css" />
    <link rel="stylesheet" href="node_modules/@ishibashi/i484-ui/dist/fonts/fonts.css" />
  </head>
  <body class="i484-root">
    <!-- var(--i484-syrup), var(--i484-grain), var(--i484-well), var(--i484-accent) がそのまま使えます -->
  </body>
</html>
```

---

## 開発・カタログ起動

```bash
# ローカルでカタログを起動 (http://localhost:4320)
pnpm dev

# ライブラリ＆トークン＆フォントのビルド
pnpm build

# 静的チェック・型チェック
pnpm lint
pnpm typecheck
```
