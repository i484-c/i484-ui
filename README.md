<div align="center">

# i484-ui

### 粒立ちで分ける。同じ構造に、色で違う顔を。

澄んだ淡色シロップ、角の取れた純白の一粒、1px の輪郭線、密度のある弾力。<br>
日常のツールからポートフォリオまで、静かな統一感と心地よい手触りをもたらす個人用 UI コンポーネント＆デザインシステムです。

**[▶ ライブカタログを見る（GitHub Pages）](https://i484-c.github.io/i484-ui/)**　｜　**[シグネチャー粒＆モーション辞典](https://i484-c.github.io/i484-ui/?tab=motion-catalog)**　｜　**[3部作ショーケース](https://i484-c.github.io/i484-ui/?tab=showcase)**

</div>

<br>

![i484-ui ライト × 藍 コンポーネントカタログ](./docs/assets/01-components-light.png)

---

## この製品について

**「線で区切るだけだと硬すぎる。けれど、境目が曖昧なのは気持ち悪い。」**

`i484-ui` は、ナタデココのように**一粒一粒がくっきり独立していながら、触れると密度のある弾力で応えてくれる**インターフェースを目指して設計されました。

- ページ全体の土台は、濁りのない澄んだパステルシロップ（`--i484-syrup`）。
- 情報のかたまりは、純白の粒（`--i484-grain`）に crisp な `1px` の輪郭線と接地シャドウ、そして `20px` の粒間余白。
- 粒の内側は、罫線で切り刻まずに**枠線なしの凹みウェル（`--i484-well`）**の面差だけでやさしく仕切る。

色や装飾をすべて剥がしても構造がひと目で伝わり、和顔料をひとしずく流すだけで、まったく違う表情に仕立て上がります。

---

## 4つの特長

### 01. 2土台 × 12和顔料 × 3濃度 — 72通りの表情

ベースとなる **ライト / ダーク** の2つの土台に、日本の伝統色から選んだ **12色のマットな和顔料** と **3段階の OKLCH 色寄せ濃度**（ミニマル / スタンダード / ディープ）を掛け合わせられます。

![i484-ui ダーク × 黄蘗 コントラスト保護](./docs/assets/03-dark-kihada.png)

黄蘗（`kihada`）や黄土（`oudo`）のように明度の高い色を選んでも、相対輝度から自動で墨文字（`#161616`）へ切り替わり、ダークテーマ時のにごりも自動補正されます。任意の `#RRGGBB` カスタムカラーにも対応しています。

| ID | 和名 | HEX | 想定ロール | ID | 和名 | HEX | 想定ロール |
| :--- | :--- | :---: | :--- | :--- | :--- | :---: | :--- |
| `shu` | 朱 | `#C23B2B` | 危険・強調 | `fukamidori` | 深緑 | `#22734E` | 成功・完了 |
| `enji` | 臙脂 | `#B0334B` | 創作・モーション | `seiji` | 青磁 | `#1F7578` | 整理・設計 |
| `kaki` | 柿 | `#B8542C` | 実験・ノート | `asagi` | 浅葱 | `#2C749E` | 情報・軽快 |
| `oudo` | 黄土 | `#D6941E` | 警告・注意 | `ai` | 藍 | `#255091` | **既定の基準色** |
| `kihada` | 黄蘗 | `#DFDF24` | 高明度アクセント | `fujizumi` | 藤墨 | `#5F518A` | 表現・深み |
| `wakakusa` | 若草 | `#537D25` | フレッシュ | `haicha` | 灰茶 | `#6B6054` | ニュートラル |

---

### 02. 5語彙が溶け合う、締まりのある弾力モーション＆20種のシグネチャー粒

ナタデココのような密度のある弾力を、**短い時間・最大1回の跳ね・GPU合成専用**で引き締めた5語彙体系です。そのまま `import` できるモバイル優先の **シグネチャー粒 20 コンポーネント**（`AutoHeightGrain`, `BottomSheet`, `ThumbSnapSheet`, `ConfirmSwapButton`, `HoldConfirmButton`, `CollapseGrain`, `StatusPill`, `UndoToastGrain`, `CompareCurtain`, `ElasticOtpInput`, `BatchActionTray`, `PororonStack`, `KyuponReaction`, `PororonRating`, `DetentSlider`, `FlipGrainCard`, `SwipeDismissCard`, `KineticCounter`, `ThumbBloomAction`, `PeelRevealCard`）と、14 種の実験レシピを [**モーション辞典**](https://i484-c.github.io/i484-ui/?tab=motion-catalog) で触って試せます。

![i484-ui モーション辞典（5語彙・20シグネチャー粒＋14レシピ）](./docs/assets/02-motion-catalog.png)

| 語彙 | 体感 | 物理設定（代表値） | 役割 |
| :--- | :--- | :--- | :--- |
| **むにっ** | 指に吸い付く密度のある沈み込み | `scale: 0.98` / `80ms ease-out` | すべての押せる粒の始点（入力の受け止め） |
| **すーっ** | 摩擦ゼロで滑り、ピタッと収まる | `bounce: 0` / 退場 `110ms` | ドロワー・モーダル・タブ選択帯・退場全般 |
| **ぷるん** | 1回だけ返って止まる歯切れのよい弾力 | `bounce: 0.07–0.14` | 通常ボタン復帰・カード着地・トースト浮上 |
| **きゅぽんっ** | 短い溜めから小気味よく抜ける2拍子 | `0.88× → 1.06×` / `bounce: 0.24` | 日常トグル（スイッチ・チェック）＋保存完了・スター |
| **ポロロン** | 能動操作で複数の粒が連なる・こぼれる | `30ms` 刻み（上限6粒 / `150ms`） | メニュー展開・フィルタ切替・レーティング波及・一括クリア |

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

| 項目 | 仕様 |
| :--- | :--- |
| **パッケージ名** | `@ishibashi/i484-ui` |
| **提供形態（2層構成）** | **React Mode**：React 19 + TypeScript + CSS Modules（`@base-ui/react` / `motion` / `@phosphor-icons/react`）<br>**Token-Only Mode**：`@ishibashi/i484-ui/tokens.css` 単体（フレームワーク非依存・JS ゼロ） |
| **4面階層** | `--i484-syrup`（土台） / `--i484-grain`（純白粒） / `--i484-well`（枠なし凹み面） / `--i484-float`（浮遊パネル） |
| **形状規格** | カード `14px` / コントロール `10px` / 小要素 `6px`（対応ブラウザでは `corner-shape: squircle` 漸進強化）・粒間余白 `20px` |
| **アクセシビリティ＆印刷** | `prefers-reduced-motion: reduce` 完全対応・`@media print` 自動最適化（`printMode="paper-safe"` 搭載） |
| **同梱エントリポイント** | `.` / `./tokens` / `./motion` / `./styles.css` / `./tokens.css` / `./fonts.css` / `./print.css` / `./bridges/svg-art.css` / `./bridges/slides.css` |
| **旧版アーカイブ** | リデザイン前の P3 Product-Package 版は [`archive/p3-product-package`](https://github.com/i484-c/i484-ui/tree/archive/p3-product-package) ブランチおよびタグ `v0-p3-archive` に保全 |

---

## 同梱内容（収録コンポーネント）

- **土台・粒レイアウト**：`I484Provider`, `Card`（`CardBand` / `CardMedia` / `CardBody` / `CardWell` / `CardSpecFooter`）, `CardDeck`, `SplitHero`, `SpecGrid`, `Separator`, `ScrollArea`
- **アクション・状態**：`Button`（`primary` / `secondary` / `soft` / `ghost` / `danger`）, `IconButton`, `StatusButton`, `CopyButton`, `ToggleGroup`, `SegmentedControl`
- **フォーム**：`Field`, `Input`, `Textarea`, `Select`, `Combobox`, `Checkbox`, `RadioGroup`, `Switch`, `Slider`
- **ナビゲーション・浮遊粒オーバーレイ**：`Tabs`, `IndexRail`, `Accordion`, `Breadcrumb`, `Pagination`, `Dialog`, `AlertDialog`, `Drawer`, `CardDetailSheet`, `Popover`, `Menu`, `Tooltip`, `CommandPalette`
- **テーマ・プレゼン・フィードバック**：`ThemeControls`, `SwatchStrip`, `PersistentSlideStage`（全画面 16:9 プレゼン対応）, `ArtFrame`, `Alert`, `Badge`, `Stamp`, `Table`, `Progress`, `Skeleton`, `EmptyState`, `Avatar`, `Kbd`, `ToastProvider` / `ToastBanner`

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
import {
  Button,
  Card,
  CardBody,
  CardWell,
  I484Provider,
} from "@ishibashi/i484-ui";

export function App() {
  return (
    <I484Provider theme="light" accent="ai" tint="standard">
      <Card>
        <CardBody>
          <CardWell>枠線なしの凹み面で、粒の中をやさしく整えます。</CardWell>
          <Button variant="primary">保存する</Button>
          <Button variant="soft">下書き</Button>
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
