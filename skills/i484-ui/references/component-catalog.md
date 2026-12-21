# Component Catalog — `@ishibashi/i484-ui` 全エクスポート一覧

> **最新の正典**: 全コンポーネントの API とキーボード仕様は [`docs/components.md`](../../../docs/components.md) を参照してください。本ファイルは既存カタログの補助資料です。v1 追加分は末尾の「v1 追加コンポーネント」を参照。

`src/index.ts` からエクスポートされる全コンポーネント・シグネチャー粒 20 種（カタログでは `BottomSheet` / `ThumbSnapSheet` をオーバーレイに分類し 18 種として表示）・フック・サブパスの一覧です。

---

## 1. テーマ・プロバイダー＆操作バー

| エクスポート                                       | 用途                                                                                                                                               | 主要 Props / API                                                                                                                                                                                                                                                       |
| :------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `I484Provider`                                     | ルートプロバイダー。`<html>` 同期、`<LazyMotion features={domMax}>`、`<MotionConfig>`、View Transitions、Pigment Soak、カスタム `#RRGGBB` 輝度判定 | `theme ("light"\|"dark")`, `accent`, `tint ("minimal"\|"standard"\|"deep"\|"rich"\|"full")`, `defaultTheme`, `defaultAccent`, `defaultTint`, `onThemeChange`, `onAccentChange`, `onTintChange`, `printMode ("default"\|"paper-safe")`, `reducedMotion`, `syncDocument` |
| `useI484Theme` / `useOptionalI484Theme`            | テーマ状態と切替関数を取得するフック                                                                                                               | `{ theme, accent, tint, reducedMotion, setTheme, setAccent, setTint, setReducedMotion, startTransition }`                                                                                                                                                              |
| `ThemeBar`                                         | 1 行コンパクトなテーマ切替バー（2 土台・24 和顔料・5 濃度・任意アクション）                                                                        | `theme`, `accent`, `tint`, `onThemeChange`, `onAccentChange`, `onTintChange`, `showTint`, `allowCustomAccent`, `useViewTransition`                                                                                                                                     |
| `PigmentPicker` / `AccentPicker` / `ThemeControls` | 和顔料 24 色＋任意 `#RRGGBB` カラーピッカー・テーマ操作群                                                                                          | `PigmentPicker`: `value`, `onChange`, `allowCustom`, `layout` / `AccentPicker`: `value`, `onValueChange`, `showHex`, `compact` / `ThemeControls`: `theme`, `accent`, `tint`, callbacks                                                                                 |
| `SwatchStrip`                                      | 24 色連結の顔料帯（`layoutId` 選択枠＋和名/HEX セル）                                                                                              | `value`, `onValueChange`, `accents`, `showActiveName`, `size ("sm"\|"md")`                                                                                                                                                                                             |

---

## 2. 空間レイアウト・カード・アート・スライド

| エクスポート                                                                                                               | 用途                                                                                                                                | 主要 Props / API                                                                                                |
| :------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------- |
| `Card` / `CardBand` / `CardHeader` / `CardBody` / `CardWell` / `CardFooter` / `CardSpecFooter` / `CardSplit` / `CardMedia` | 粒立ちカード一式。`CardWell` は内側の枠なしウェル、`CardMedia` はホバーズーム禁止                                                   | `Card`: `variant`, `accent`, `elevated`, `span`, `transitionId`, `interactive`, `selected`                      |
| `CardDeck` / `useDeckNavigation`                                                                                           | レスポンシブ並列格子（`@container i484-deck`・CSS subgrid 行整列・2D キーボードナビ）                                               | `minCardWidth`, `maxColumns`, `density`, `packing`, `rhythm`, `alignRows`, `keyboardNavigation`                 |
| `CardDetailSheet`                                                                                                          | カードから引き抜く詳細シート（View Transitions / `I484_SPRING_GLIDE` 対応）                                                         | `open`, `onOpenChange`, `transitionId`, `accent`, `onPrev`, `onNext`                                            |
| `ArtFrame` / `I484Art` / `prepareI484ArtSvg`                                                                               | 静止額装フレーム＆`i484-svg-art` Light DOM 展開（自動サニタイズ＋`useId()` 名前空間化。※`mood` 概念は廃止、ダーク対応はテーマ連動） | `I484Art`: `svg`, `variant ("box-empty"\|"search-none"\|"inbox-zero"\|"folder-draft"\|"error-broken")`, `label` |
| `SplitHero` / `SlideEmbed` / `CameraStage`                                                                                 | `i484-slides` 比率一致 2 分割ヒーロー、スライド埋め込み、空間カメラ解説ステージ                                                     | `SplitHero`: `ratio`, `bleedSide`, `bleedTone`, `lead`, `media` / `CameraStage`: `stops`, `activeIndex`         |

---

## 3. ボタン・フォーム・入力コントロール

| エクスポート                                                            | 用途                                                                                                        | 主要 Props / API                                                                       |
| :---------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------- |
| `Button` / `IconButton`                                                 | 有粒（`primary` / `secondary` / `danger`）・単独復帰（`soft`）・無面（`ghost`）の 5 バリアント              | `variant`, `size ("sm"\|"md"\|"lg")`                                                   |
| `StatusButton` / `PororonLoader`                                        | 幅不変の状態遷移ボタン（`idle` / `loading` / `done` / `error`）＆3 粒カスケードローダー（回転スピナー代替） | `StatusButton`: `state` / `PororonLoader`: `size ("sm"\|"md"\|"lg")`, `label`          |
| `CopyButton`                                                            | 幅不変・その場 `きゅぽんっ` 確定 → `ぷるん` 復帰のコピーボタン                                              | `value`, `label`, `copiedLabel`                                                        |
| `SegmentedControl` / `ToggleGroup`                                      | 静かな溝（`--i484-track-shadow`）の中で有粒が `すーっ` と滑走する切替器                                     | `options`, `value`, `onValueChange`, `size`, `fullWidth`, `accent`                     |
| `Field` / `Input` / `Textarea` / `SearchInput` / `NumberInput`          | フォーム入力一式（`Field` は `status` エラーシェイク／正常チェック対応、`SearchInput` はクリア `×` 付き）   | `Field`: `label`, `hint`, `error`, `status`, `counter`                                 |
| `Checkbox` / `Switch` / `RadioGroup` / `Select` / `Combobox` / `Slider` | 日常トグル（`きゅぽんっ`）と選択系（`Menu`/`Select` は `ポロロン` 展開）                                    | `Checkbox`: `checked`, `indeterminate` / `Select`: `options`, `value`, `onValueChange` |
| `FilterChip` / `FileDropzone`                                           | `FilterChip` は未選択＝破線 `1px` スロット → 選択＝実線 `1px` 有粒へ変身                                    | `FilterChip`: `selected`, `onClick`, `onRemove`, `count`, `dot`                        |

---

## 4. ナビゲーション・オーバーレイ・データ表示

| エクスポート                                                                                                                                                                                                                     | 用途                                                                                                                    | 主要 Props / API                                                                      |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------ |
| `Tabs` / `IndexRail` / `Accordion` / `Breadcrumb` / `Pagination`                                                                                                                                                                 | 溝レール型ナビゲーション＆方向付き切替（`IndexRail` は和顔料の色帯が滑走）                                              | `Tabs`: `items`, `value`, `onValueChange` / `IndexRail`: `items`, `value`, `onChange` |
| `Dialog` / `AlertDialog` / `Drawer` / `Popover` / `Menu` / `Tooltip`                                                                                                                                                             | 浮遊粒（`--i484-float`）オーバーレイ群。`AlertDialog` のキャンセルは無面 `ghost`、閉じる `×` は回転なし＋押下時動的凹み | `Dialog`: `open`, `onOpenChange`, `title`, `description`, `footer`, `bandCode`        |
| `CommandPalette`                                                                                                                                                                                                                 | キーボード `0ms` 即応コマンドパレット（`<mark>` 一致強調・`<Kbd>` ガイド）                                              | `open`, `onOpenChange`, `items`, `recentIds`, `showFooter`                            |
| `ToastProvider` / `useToast` / `ToastBanner` / `Alert`                                                                                                                                                                           | 中央グリッド配置で連打時も横ガクつきゼロのトースト＆アラート                                                            | `ToastBanner`: `message`, `accent` / `useToast`: `toast(...)`                         |
| `SpecGrid` / `SpecRow` / `RollingValue` / `ScaleProgress` / `Progress` / `Badge` / `Stamp` / `Table` / `Avatar` / `Kbd` / `Separator` / `ScrollArea` / `SectionHeader` / `SpecList` / `Skeleton` / `CardSkeleton` / `EmptyState` | データ表示・構造・ローディング骨格一式                                                                                  | `ScaleProgress`: `value`, `max`, `ticks`, `completeStamp`                             |

---

## 5. シグネチャー粒（ライブラリ 20 / カタログ 18 コンポーネント）

5 語彙モーションとモバイル優先の「ちょいむず」インタラクションを標準装備した粒コンポーネント群です。

|  #   | コンポーネント      | モーション連句                 | 用途・特徴                                                                        |
| :--: | :------------------ | :----------------------------- | :-------------------------------------------------------------------------------- |
| S-01 | `HoldConfirmButton` | むにっ → すーっ → きゅぽんっ   | 破壊的操作の長押し確定（iOS/Android 選択・コールアウト完全抑止）                  |
| S-02 | `ConfirmSwapButton` | むにっ → ぷるん                | 2 段階安全確認（キャンセル列展開・自動リセット）                                  |
| S-03 | `CollapseGrain`     | すーっ                         | CSS Grid `0fr ↔ 1fr` による滑らかな折りたたみ                                     |
| S-04 | `BottomSheet`       | すーっ                         | モバイル親指操作向けボトムシート                                                  |
| S-05 | `StatusPill`        | すーっ + きゅぽんっ            | 待機時はコンパクト粒、進行・完了・エラー時だけ横へ伸長                            |
| S-06 | `PororonStack`      | すーっ → ポロロン              | 上限 6 粒のアルペジオ展開＆下向き粒こぼれコンテナ                                 |
| S-07 | `KyuponReaction`    | むにっ → きゅぽんっ            | 4 粒スパーク＋桁ズレなしカウンター付きリアクション粒                              |
| S-08 | `PororonRating`     | ポロロン → きゅぽんっ          | `44px` 粒が左から波打って点灯するレーティング                                     |
| S-09 | `DetentSlider`      | すーっ → ぷるん                | 連続磁気追従ドラッグ＋離して `ぷるん` 弾性着地する目盛りスライダー                |
| S-10 | `FlipGrainCard`     | むにっ → すーっ → ぷるん       | `1px` 枠キューブのまま表裏反転する 3D カード                                      |
| S-11 | `SwipeDismissCard`  | むにっ → きゅぽんっ → すーっ   | DOM ref 追従スワイプ＋閾値完了粒 `きゅぽんっ`＋WAAPI 実測高さ詰め（0px ジャンプ） |
| S-12 | `KineticCounter`    | すーっ + ぷるん                | `Recursive Patched` 等幅数字の桁独立縦ロールカウンター                            |
| S-13 | `ThumbBloomAction`  | むにっ → ポロロン → きゅぽんっ | 親指タップで扇状に展開するアクション粒                                            |
| S-14 | `PeelRevealCard`    | むにっ → すーっ                | タップ／左スワイプでめくれるリビール粒                                            |
| S-15 | `UndoToastGrain`    | ぷるん + すーっ → きゅぽんっ   | WAAPI `scaleX` 残時間ゲージ付き取り消しトースト（ホバー停止なし）                 |
| S-16 | `CompareCurtain`    | すーっ + むにっ → ぷるん       | `clip-path`＋`pan-y` 対応の 2 面スライド比較カーテン                              |
| S-17 | `ElasticOtpInput`   | むにっ → きゅぽんっ → ポロロン | 透過単一 `input`＋レスポンシブ 6 粒キューブ（完了時ポロロン点灯）                 |
| S-18 | `BatchActionTray`   | きゅぽんっ → ポロロン → すーっ | 複数選択で浮上する一括操作トレイ                                                  |
| S-19 | `ThumbSnapSheet`    | すーっ → ぷるん → ポロロン     | 2 段階デテント吸着ボトムシート                                                    |
| S-20 | `AutoHeightGrain`   | すーっ                         | `ResizeObserver` で中身サイズ変化に滑らか追従するコンテナ                         |

---

## 6. サブパスエクスポート（`package.json`）

- `@ishibashi/i484-ui` — React コンポーネント・フック・トークン・モーション一式
- `@ishibashi/i484-ui/tokens` — `I484_PALETTE`, `I484_THEMES`, `getRelativeLuminance`, `isI484AccentId`
- `@ishibashi/i484-ui/motion` — 5 語彙モーション定数・スプリング・`I484_PORORON`・`I484_VARIANTS`
- `@ishibashi/i484-ui/styles.css` — React コンポーネント用スタイル一式（`tokens.css` 内包）
- `@ishibashi/i484-ui/tokens.css` — フレームワーク非依存トークン層単体
- `@ishibashi/i484-ui/fonts.css` — 同梱フォント（`MOBO Patched` 16 チャンク＋`Recursive Patched`）
- `@ishibashi/i484-ui/print.css` — 印刷専用ユーティリティ層単体
- `@ishibashi/i484-ui/bridges/svg-art.css` — `i484-svg-art` 240 通り完全同期ブリッジ（2 土台 × 24 和顔料 × 5 濃度）
- `@ishibashi/i484-ui/bridges/slides.css` — `i484-slides` トークン一括ブリッジ

---

## 7. v1 追加コンポーネント（2025〜）

| 分類                         | エクスポート                                                                                                                                                                  |
| :--------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| レイアウト・タイポグラフィ   | `Container`, `Stack`, `HStack`, `VStack`, `Grid`, `VisuallyHidden`, `Heading`, `Text`, `Link`, `Code`, `ResizableSplit`                                                       |
| ボタン・フィードバック       | `BackTop`, `Result`                                                                                                                                                           |
| フォーム・入力               | `MultiSelect`, `TagInput`, `RangeSlider`, `ColorPicker`, `Mentions`, `Transfer`                                                                                               |
| 日付・時刻                   | `Calendar`, `DatePicker`, `TimePicker`                                                                                                                                        |
| データ表示                   | `DataGrid`, `Descriptions`, `Statistic`, `Timeline`, `TreeView`, `TreeSelect`, `Cascader`, `Carousel`, `Watermark`, `ImagePreview`                                            |
| ナビゲーション・オーバーレイ | `ContextMenu`, `Menubar`, `NavigationMenu`, `Steps`, `Tour`                                                                                                                   |
| i18n / ユーティリティ        | `I484Provider` の `locale` / `dir` / `messages`, `useI484T`, `useI484I18n`, `useI484Locale`, `useI484Direction`, `createI484I18n`, `sanitizeImageSrc`, `sanitizeHref`（内部） |
