# Component Catalog — `@ishibashi/i484-ui` 全エクスポート一覧

`src/index.ts` からエクスポートされる全コンポーネント・フック・ユーティリティの用途と主要 Props です。

## 1. テーマ・プロバイダー＆操作バー

| エクスポート | 用途 | 主要 Props / API |
|---|---|---|
| `I484Provider` | ルートプロバイダー。`<html>` 同期、`MotionConfig(reducedMotion)`、View Transitions、4 段階 Pigment Soak、カスタム `#RRGGBB` 輝度判定を統括 | `theme`, `accent`, `tint`, `defaultTheme`, `defaultAccent`, `defaultTint`, `onThemeChange`, `onAccentChange`, `onTintChange`, `printMode ("default" \| "paper-safe")`, `reducedMotion`, `syncDocument` |
| `useI484Theme` / `useOptionalI484Theme` | テーマ状態と切替関数を取得するフック | `{ theme, accent, tint, reducedMotion, setTheme, setAccent, setTint, setReducedMotion, startTransition }` |
| `ThemeBar` | 1 行コンパクトなテーマ切替バー（3 土台・濃度・顔料・任意アクション） | `showTint`, `showAccent`, `compact`, `useViewTransition`, `extra` |
| `PigmentPicker` | 和顔料 12 色＋任意 `#RRGGBB` カラーピッカー（2 拍子スウォッチ選択） | `value`, `onValueChange`, `allowCustom`, `showHex`, `accents`, `size` |
| `SwatchStrip` | 12 色を `0px` 隙間連結した顔料帯（ホバー 2px 頭出し＋`layoutId` 選択枠＋和名/HEX セル） | `value`, `onValueChange`, `accents`, `showActiveName`, `size ("sm" \| "md")` |
| `ThemeControls` / `AccentPicker` | テーマ／濃度／顔料の標準コントロール群 | `theme`, `accent`, `tint`, `onThemeChange`, `onAccentChange`, `onTintChange` |

---

## 2. 空間レイアウト・カードデッキ・ショーケース

| エクスポート | 用途 | 主要 Props / API |
|---|---|---|
| `CardDeck` | 均質 P3 カードを並列展開するレスポンシブ格子（`@container i484-deck`・CSS subgrid 行整列・2D キーボードナビ・`layout="position"` 整列） | `minCardWidth (280)`, `maxColumns (2\|3\|4)`, `density ("airy"\|"compact")`, `packing ("row"\|"dense")`, `rhythm ("uniform"\|"lead-wide"\|"editorial")`, `alignRows`, `animateLayout`, `keyboardNavigation`, `items` / `renderItem` / `autoAccentByCategory` |
| `useDeckNavigation` | `getBoundingClientRect()` 中心座標による 2D `↑↓←→` / `Space` / `Enter` ナビゲーションフック（`span={2}` 混在対応） | `containerRef`, `itemCount`, `onSelect`, `onActivate` |
| `Card` | P3 パッケージ／標準カード。ローカル `accent` で色相汚染ゼロの色分けが可能 | `variant ("package" \| "default")`, `accent`, `elevated`, `span`, `transitionId`, `interactive`, `selected` |
| `CardBand` / `CardHeader` / `CardBody` / `CardFooter` / `CardSpecFooter` / `CardSplit` / `CardMedia` | `Card` の構成パーツ。`CardMedia` はホバーズーム禁止、`CardSpecFooter` は右端固定幅セル | `CardBand`: `index`, `label`, `meta`, `slim` / `CardSpecFooter`: `spec`, `action` |
| `CardDetailSheet` | カードから引き抜く詳細シート（View Transitions 対応・非対応時は `I484_SPRING_GLIDE` 右スライド・`Escape` でフォーカス復帰） | `open`, `onOpenChange`, `transitionId`, `accent`, `bandIndex`, `bandLabel`, `bandMeta`, `onPrev`, `onNext` |
| `ArtFrame` | 静止額装フレーム（ホバー拡大禁止、`<I484Art>` の `focus` 連動、図版番号プレート） | `focus` (`center`, `top-left`, `"30% 40%"` 等), `ratio`, `fit ("cover"\|"contain")`, `mat ("none"\|"thin"\|"gallery")`, `plateCode`, `caption`, `bleed`, `accent` |
| `SplitHero` | `i484-slides/split-bleed.vue` と比率完全一致の 2 分割ヒーロー | `ratio ("1-1"\|"2-3"\|"3-2"\|"5-7"\|"7-5")`, `bleedSide ("left"\|"right")`, `bleedTone ("accent"\|"ink"\|"stock"\|"subtle")`, `accent`, `lead`, `media`, `ruled`, `minHeight`, `stackOrder`, `fullBleed` |
| `SlideEmbed` | Slidev 等のスライドを P3 額装で埋め込むフレーム（下部 `FULLSCREEN ↗` 付き） | `src`, `title`, `index ("SL")`, `initialSlide`, `totalSlides`, `ratio ("16/9"\|"4/3")`, `allowFullscreen`, `accent` |
| `CameraStage` | 空間カメラパン／ズーム解説ステージ（24px ドットグリッド、右下 P3 マット HUD、`←/→` キー操作、狭幅自動スケール） | `stops: CameraStop[]`, `activeIndex`, `defaultIndex`, `onActiveIndexChange`, `dotGrid`, `showHud`, `ratio` |
| `I484Art` / `prepareI484ArtSvg` | `i484-svg-art` 文字列の Light DOM インライン展開（自動サニタイズ＋`useId()` ID 名前空間化）または内蔵 1px 線画 SVG | `svg`, `variant ("box-empty"\|"search-none"\|"inbox-zero"\|"folder-draft"\|"error-broken")`, `mood ("morning"\|"day"\|"dusk"\|"night")`, `label` |

---

## 3. データ表示・インジケーター・構造パーツ

| エクスポート | 用途 | 主要 Props / API |
|---|---|---|
| `SpecGrid` / `SpecRow` | `gap: 1px`＋`--i484-stock-line-sub` による隙間ゼロの仕様・KPI 格子 | `columns (2\|3\|4)`, `items: { key, label, value, code?, mono?, rolling?, delta?, accent? }[]` |
| `RollingValue` | 変化した桁だけ縦ロールする等幅数値表示（桁幅ブレゼロ） | `value`, `prefix`, `suffix`, `directional` |
| `ScaleProgress` | 目盛り付き進捗バー（`scaleX` Glide 伸長、100% 到達時のみ右端 24px セル反転＋一筆チェック Pop） | `value`, `max (100)`, `ticks (10)`, `threshold`, `unit ("%")`, `label`, `completeStamp (true)`, `accent` |
| `Stamp` | 1〜4 文字の微角丸 1px 方形ステータス印（`popSnap` 着地） | `code`, `label`, `tone ("accent"\|"success"\|"warning"\|"danger"\|"ink")`, `rotate (0)`, `animate`, `accent` |
| `IndexRail` | 横／縦対応の色帯ナビゲーション（和顔料の色帯が `layoutId` で Glide 滑走） | `items: IndexRailItem[]`, `value`, `onValueChange`, `orientation`, `accent` |
| `SectionHeader` / `SpecList` | セクション見出し（左端マーク＋連番）とキー・バリュー縦一覧 | `SectionHeader`: `index`, `title`, `description`, `action` |
| `Badge` / `Avatar` / `Kbd` / `Separator` / `Table` / `ScrollArea` / `Breadcrumb` | 基本表示パーツ | `Badge`: `tone`, `dot` / `Avatar`: `src`, `alt`, `fallback`, `size` |
| `Skeleton` / `CardSkeleton` / `EmptyState` | ローディング骨格＆空状態（`EmptyState` は `art` で `<I484Art>` バリアント指定可） | `EmptyState`: `art`, `bandCode`, `title`, `description`, `action` |

---

## 4. ボタン・フォーム・入力コントロール

| エクスポート | 用途 | 主要 Props / API |
|---|---|---|
| `Button` / `IconButton` / `StatusButton` | 2 拍子押下（70ms 沈み → 180ms Pop 復帰）。`StatusButton` は `idle`/`loading`/`done` で幅不変 | `variant ("primary"\|"secondary"\|"ghost"\|"danger")`, `size ("sm"\|"md"\|"lg")` / `StatusButton`: `state` |
| `SegmentedControl` | 選択セル背面の `layoutId` 帯が滑走する切替器（隣接区切り線のみ透過） | `options`, `value`, `onValueChange`, `size ("sm"\|"md")`, `fullWidth`, `accent` |
| `Field` | ラベル・補助文・エラー帯・文字数カウンタ・状態表示付きフォーム枠 | `label`, `hint`, `error`, `status ("idle"\|"valid"\|"error")`（エラー時マイクロシェイク、valid 時一筆チェック Pop）, `counter: { current, max }` |
| `Input` / `Textarea` / `SearchInput` / `NumberInput` | 下辺 2px フォーカスラインが左から滑る入力群。`NumberInput` は左右ドラッグ増減＋壁反発対応 | `Input`: `controlSize` / `SearchInput`: `onClear` / `NumberInput`: `min`, `max`, `step`, `scrub` |
| `Checkbox` / `Switch` / `RadioGroup` / `ToggleGroup` | `Checkbox` は 2 拍子＋`indeterminate`、`Switch` は ON/OFF 両側 `21px` 伸縮（Precision Thumb Stretch） | `Checkbox`: `checked`, `indeterminate`, `onCheckedChange` / `Switch`: `checked`, `onCheckedChange` |
| `Select` / `Combobox` / `Slider` | `Select`/`Combobox` はシェブロン 180° Pop、`Slider` は掴み `scale(0.94)`＋`showValueBubble`＋`ticks` | `Slider`: `value`, `min`, `max`, `ticks`, `showValueBubble` |
| `FilterChip` / `FileDropzone` | 絞り込みチップ＆サムネイル・入退場アニメ付きドロップゾーン | `FileDropzone`: `accept`, `multiple`, `files`, `onFilesChange` |

---

## 5. ナビゲーション・オーバーレイ・ユーティリティ

| エクスポート | 用途 | 主要 Props / API |
|---|---|---|
| `Tabs` / `Accordion` / `Progress` / `Pagination` | `Tabs` は方向付き横 Glide 遷移、`Pagination` は過多ページ省略記号（`…`）＋`layoutId` 滑走 | `Tabs`: `items`, `value`, `onValueChange` / `Pagination`: `page`, `totalPages`, `onPageChange` |
| `Dialog` / `AlertDialog` / `Drawer` / `Popover` / `Menu` / `Tooltip` | `Drawer` は `deckKey`/`deckDirection` でデッキめくり対応、`Menu` はキーボード `↑/↓` 連動 `layoutId` ハイライト | `Drawer`: `open`, `onOpenChange`, `deckKey`, `deckDirection`, `deckPosition` |
| `ToastProvider` / `useToast` / `ToastBanner` / `Alert` | Pop 出現＋左 36px 顔料セル記号 Pop＋残時間バー（ホバー一時停止）＋右スワイプ消去 | `ToastInput`: `title`, `description`, `tone`, `action`, `showProgress`, `duration` |
| `CommandPalette` | グループ見出し帯・一致文字 `<mark>`・キーボード/マウス両対応 `layoutId`・下部 `<Kbd>` ガイド＋件数 `RollingValue`・`scrollIntoView` | `open`, `onOpenChange`, `items: CommandItem[]` (`icon`, `description`, `group`), `recentIds`, `showFooter` |
| `CopyButton` | 連打時タイマー安全クリア＋ラベル切替ロール付きコピーボタン | `value`, `label`, `copiedLabel` |

---

## 6. サブパスエクスポート（`package.json`）

- `@ishibashi/i484-ui` — React コンポーネント・フック・トークン・モーション一式
- `@ishibashi/i484-ui/tokens` — `I484_PALETTE`, `I484_THEMES`, `getRelativeLuminance`, `isI484AccentId`
- `@ishibashi/i484-ui/motion` — `I484_EASE_GLIDE`, `I484_EASE_POP`, `I484_SPRING_GLIDE`, `I484_SPRING_POP`, `I484_MOTION`, `I484_VARIANTS` 等
- `@ishibashi/i484-ui/styles.css` — React コンポーネント用スタイル一式（`tokens.css` 内包）
- `@ishibashi/i484-ui/tokens.css` — フレームワーク非依存トークン層単体
- `@ishibashi/i484-ui/print.css` — 印刷専用ユーティリティ層単体
- `@ishibashi/i484-ui/bridges/svg-art.css` — `i484-svg-art` 108 通り完全同期ブリッジ
- `@ishibashi/i484-ui/bridges/slides.css` — `i484-slides` トークン一括ブリッジ
