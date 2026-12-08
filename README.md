# @ishibashi/i484-ui

**「意味のない装飾はノイズ」「定位置のルール性」「色＝意味・ジャンルの伝達」「カードデッキのような並列のワクワク」** を軸にした個人用デザインシステム＆UIコンポーネントライブラリです。

## 特徴

- **2層構造**
  - **`@ishibashi/i484-ui/tokens.css`**：フレームワーク非依存の純 CSS トークン。Astro / 素の HTML / Vue など React 以外の案件でもそのまま利用可能。
  - **`@ishibashi/i484-ui`**：React 19 + TypeScript + CSS Modules によるコンポーネント集（`@base-ui/react`・`motion`・`@remixicon/react` を内包）。
- **3土台 × 実用12色和顔料 × P3 パッケージ仕様（OKLCH 15% 色紙 × 5% 2段面フッター）**
  - 土台：`light`（ライト・無彩色）/ `paper`（ペーパー・生成り）/ `dark`（ダーク・墨）
  - 差し色：和顔料12色（`shu` 朱, `enji` 臙脂, `kaki` 柿, `oudo` 黄土, `kihada` 黄蘗, `wakakusa` 若草, `fukamidori` 深緑, `seiji` 青磁, `asagi` 浅葱, `ai` 藍, `fujizumi` 藤墨, `haicha` 灰茶）または任意 `#RRGGBB`（高明度時は自動でコントラスト抑制）
  - **P3 パッケージカード（`Card variant="package"`）**：`44px` 天帯分割（`48px` 左連番セル | ジャンル・メタ）＋ `15%` OKLCH 色紙本文＋同色相 `1px` 図面罫線＋ `5%` 明度抜き 2 段面フッター（`CardSpecFooter`）
  - **対角線ルール＆インク幕引き**：ホバーで右下 `OPEN →` セルが `clip-path` インク幕引き反転、選択中（`selected`）は左上連番セルが黒塗り反転。写真枠（`CardMedia`）は無彩色マット抜き・ホバー無ズームで情報ファーストを徹底。
  - **P3 統一骨格**：`CardSkeleton` / `EmptyState` / `Alert`（左 `36px` 顔料セル）/ `Table`（天塗りヘッダー＋内罫線）/ `Dialog` & `AlertDialog`（天帯分割＋色紙本文＋2段面フッター）まで一本の文法で統一。
  - 色寄せ：`minimal` / `standard` / `deep`（`color-mix(in oklch, ...)`）
- **骨格・書体・アイコン**
  - 密度：ゆったり（標準高さ `40px` / 小 `32px` / 大 `46px`、カード余白 `20px`）
  - 角丸：微角丸（外側 `2px` / 内側 `1px`）
  - 書体：`M PLUS Rounded 1c`（400 / 500 / 700）＋ `IBM Plex Mono`（`:root` の `--i484-font-sans` / `--i484-font-heading` / `--i484-font-mono` で上書き可能）
  - アイコン：`@remixicon/react`（直角のキレ＋Line/Fill）
- **2系統モーション（`prefers-reduced-motion` 対応）**
  - 移動・切替系（剛体レール）：`cubic-bezier(0.2, 0.9, 0.3, 1)`（`140 / 220 / 260ms`・`translateY(1px)` 押下・跳ねゼロ）
  - 出現系（ポンッ）：`Menu` / `Popover` / `Select` / `Combobox`（`150ms`）・`Dialog` / `AlertDialog`（`170ms`）
  - キーボード起点：`CommandPalette`（`⌘K`）は `0ms` 即応

---

## 使い方

### 1. React プロジェクトでの利用

```bash
pnpm add github:ishibashi-c/i484-ui @base-ui/react @remixicon/react motion
```

エントリポイントでスタイルを読み込み、ルートを `I484Provider` で包みます（`I484Provider` はポータル先の `Dialog` / `Menu` / `Select` 等にもテーマを伝播させるため、デフォルトで `<html>` へ属性を同期します）。

```tsx
import "@ishibashi/i484-ui/styles.css";
import { Button, Card, CardBody, I484Provider } from "@ishibashi/i484-ui";

export function App() {
  return (
    <I484Provider theme="light" accent="ai" tint="standard">
      <Card>
        <CardBody>
          <Button variant="primary">保存する</Button>
          <Button variant="ink-wipe">インク幕引き</Button>
        </CardBody>
      </Card>
    </I484Provider>
  );
}
```

### 2. 非 React プロジェクトでの利用（`tokens.css` 単体）

```html
<html data-i484-theme="light" data-i484-accent="ai" data-i484-tint="standard">
  <head>
    <link rel="stylesheet" href="node_modules/@ishibashi/i484-ui/dist/tokens.css" />
  </head>
  <body class="i484-root">
    <!-- var(--i484-bg), var(--i484-surface), var(--i484-border), var(--i484-ink), var(--i484-accent) 等がそのまま利用可能 -->
  </body>
</html>
```

### 推奨 Web フォントの読み込み

ライブラリ本体には重い日本語フォントファイルを同梱していません。使う側の HTML 等で以下を読み込むと標準書体が適用されます：

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=M+PLUS+Rounded+1c:wght@400;500;700&display=swap"
  rel="stylesheet"
/>
```

---

## 収録コンポーネント

- **土台・レイアウト**：`I484Provider`, `Card` (`CardHeader` / `CardBody` / `CardFooter`), `Separator`, `ScrollArea`
- **アクション**：`Button` (`primary` / `secondary` / `ghost` / `danger` / `ink-wipe`), `IconButton`, `StatusButton`, `CopyButton`, `ToggleGroup`
- **フォーム**：`Field`, `Input`, `Textarea`, `Select`, `Combobox`, `Checkbox`, `RadioGroup`, `Switch`, `Slider`
- **ナビゲーション・開閉・オーバーレイ**：`Tabs`, `Accordion`, `Breadcrumb`, `Pagination`, `Dialog`, `AlertDialog`, `Drawer`, `Popover`, `Menu`, `Tooltip`, `CommandPalette`
- **表示・フィードバック**：`Alert`, `Badge`, `Table`, `Progress`, `Skeleton`, `EmptyState`, `Avatar`, `Kbd`, `ToastBanner`

---

## 開発コマンド

```bash
# Playground カタログ起動 (http://localhost:4320)
pnpm dev

# ライブラリビルド (dist/index.js, dist/index.d.ts, dist/i484-ui.css, dist/tokens.css)
pnpm build

# Lint / Format / Typecheck
pnpm lint
pnpm format
pnpm typecheck
```
