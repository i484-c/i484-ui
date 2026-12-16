# Grain Grammar — 粒立ち 4 面階層・アクション文法・色彩・書体仕様

`@ishibashi/i484-ui` の視覚文法は、透明感のあるパステルシロップの中に純白の粒がくっきり独立して並ぶ **Grain & Dense Elasticity（ナタデココ／粒立ち）** に基づいています。

---

## 1. 4 面階層（Surfaces）と形状

| 面トークン | 役割 | Light (`light`) | Dark (`dark`) |
| :--- | :--- | :--- | :--- |
| `--i484-syrup` | ページ土台（シロップ） | `#ffffff` + 10% OKLCH 和顔料（濁りのない澄んだパステル） | `#0e1014` ベース＋微かな和顔料ティント |
| `--i484-grain` | 独立カード・粒 | `#ffffff` ＋ `1px solid var(--i484-grain-outline)` ＋ `--i484-grain-shadow` | `#22252d` ＋ 繊細な明色 `1px` 外枠 ＋ 接地シャドウ |
| `--i484-well` | カード内のウェル・構造の溝 | 枠線なしの 13% OKLCH 和顔料ティント面 | 暗色リセス面（枠線なし） |
| `--i484-float` | モーダル・ドロワー・ポップオーバー・トースト | `#ffffff` ＋ `1px` 外枠 ＋ `--i484-float-shadow` | `#2c303a` ＋ `1px` 外枠 ＋ `--i484-float-shadow` |

### 形状・空間スケール
- **硬めの丸角キューブ**: カード `--i484-radius-card: 8px`、コントロール `--i484-radius-control: 6px`、小要素 `--i484-radius-sm: 4px`。対応ブラウザでは `@supports (corner-shape: squircle)` でスーパー楕円へ漸進強化。ピル型ボタンは使わない。
- **粒間余白**: `--i484-grain-gap: 20px`（粒同士の独立感を保つ基準余白）。
- **外枠と内側**: 外周のみ crisp な `1px` アウトライン（`--i484-grain-outline`）を使い、カード内部の仕切りには罫線ではなく `<CardWell>` の面差を使う。上端の白ハイライト（`--i484-sheen`）は `none`。
- **アイコン**: `@phosphor-icons/react`（`weight="bold"`）で統一。

---

## 2. 動作ベースの「有粒／無面」アクション文法

単独ボタンに常時の凹み（内影）をつけると「押し込まれて ON・継続中」と誤認されるため、**粒にする（有粒）か、粒にしない（無面）か**で操作の向きを統一します。

| 層 | 見た目・トークン | 意味・動作の向き | 主な該当コンポーネント |
| :--- | :--- | :--- | :--- |
| **有粒（前・上・確定）** | `1px solid var(--i484-grain-outline)` ＋ `--i484-control-shadow` | 前へ進める・立ち上げる・確定する・選択して浮かせる | `Button` (`primary` / `secondary` / `danger`)、選択中のタブ粒／セグメント粒／`FilterChip`、`Select` トリガー |
| **無面（戻・下・閉じる）** | 静止時は透明・影なし＋`--i484-muted`。hover で透過減光 `--i484-ghost-hover-bg`＋内周リング `--i484-ghost-hover-ring`、`:active` のみ動的凹み `--i484-press-recess-shadow`（`×` の回転は入れない） | 有粒と隣り合う撤退・閉じる・後回し・キャンセル | `Button` (`ghost`)、カード一覧・シート・トーストの `×`、ダイアログ `×`（極淡い抜き面 65%） |
| **待機スロット・単独復帰** | 未選択 `FilterChip` は破線 `1px`（`--i484-well-dash`）＋`--i484-well`。単独復帰 `soft` は `--i484-well`＋極薄 `1px` 輪郭（`:active` で `--i484-press-recess-shadow`） | 未確定の選択肢、周囲に有粒がない単独復帰 | 未選択 `FilterChip`、単独の `Button` (`soft`) |
| **構造の溝（レール）** | `--i484-well` ＋ 下端ハイライトなしの静かな彫り込み `--i484-track-shadow` | 有粒を受け止める溝・トラック | `IndexRail`、`SegmentedControl`、`Tabs`、`ToggleGroup` 外側レール、`DetentSlider` トラック |

---

## 3. 2 土台 × 24 和顔料 × 3 色軸（Trio）× 3 濃度

### 2 土台（`data-i484-theme`）
- `light`（ライト）
- `dark`（ダーク）
（※旧 `paper` テーマは廃止。必要な場合は `archive/p3-product-package` ブランチ／`v0-p3-archive` タグを参照）

### 3 色軸（器 Ground / 主 Accent / 差 Spark）— 単方向 CSS DAG
`tokens.css` は `@layer i484.catalog, i484.theme, i484.roles, i484.derived, i484.surface;` の単方向 DAG で構築されています。
- **`data-i484-ground`（第 1 色：器）**：背景シロップ（`--i484-syrup`）・ウェル（`--i484-well`）・枠線・インクティントを担う。省略時は `--i484-accent` にフォールバック（既存単色 API と 100% 互換）。
- **`data-i484-accent`（第 2 色：主）**：主操作（`Button primary`）・選択状態・フォーカスリングを担う。
- **`data-i484-spark`（第 3 色：差）**：注目バッジ（`Badge tone="spark"`）・新着ドット・`I484Art` 焦点を担う。操作階層の純度を守るため `Button variant="spark"` は設けない。

### 24 和顔料（全色 WCAG AA >= 4.5:1 検証済み）
`ink === "#161616"` の 8 色はすべて `highLightness: true` として機械統一され、`oklch(from ...)` による明度クランプとダーク時 Ground 彩度抑制（$C \le 0.015$）が自動適用されます。

| ID | 和名 | HEX | Ink | 主な適性ロール | ID | 和名 | HEX | Ink | 主な適性ロール |
| :--- | :--- | :---: | :---: | :--- | :--- | :--- | :---: | :---: | :--- |
| `shu` | 朱 | `#C23B2B` | `#FFFFFF` | 主・差（Danger 近接） | `suna` | 砂 | `#C7B698` | `#161616` | 器（高明度） |
| `enji` | 臙脂 | `#B0334B` | `#FFFFFF` | 主・差 | `nibi` | 鈍 | `#525860` | `#FFFFFF` | 器・主 |
| `kaki` | 柿 | `#B8542C` | `#FFFFFF` | 主・差 | `tsuyukusa` | 露草 | `#1E5FD9` | `#FFFFFF` | 主・差（鮮青） |
| `oudo` | 黄土 | `#D6941E` | `#161616` | 差（Warning 近接） | `koubai` | 紅梅 | `#D13267` | `#FFFFFF` | 主・差（鮮ピンク） |
| `kihada` | 黄蘗 | `#DFDF24` | `#161616` | 差（高明度） | `toki` | 鴇 | `#C44E63` | `#FFFFFF` | 主・差（桜ピンク） |
| `wakakusa` | 若草 | `#537D25` | `#FFFFFF` | 主・差 | `sango` | 珊瑚 | `#C84C36` | `#FFFFFF` | 主・差（コーラル） |
| `fukamidori` | 深緑 | `#22734E` | `#FFFFFF` | 主・器（Success 近接） | `moegi` | 萌黄 | `#8CB33E` | `#161616` | 差（高明度） |
| `seiji` | 青磁 | `#1F7578` | `#FFFFFF` | 主・器 | `wakatake` | 若竹 | `#0E8568` | `#FFFFFF` | 主・差（鮮緑） |
| `asagi` | 浅葱 | `#2C749E` | `#FFFFFF` | 主・差 | `nando` | 納戸 | `#164B5E` | `#FFFFFF` | 主・器 |
| `ai` | 藍 | `#255091` | `#FFFFFF` | **既定の主色** | `byakugun` | 白群 | `#327D9E` | `#FFFFFF` | 器・差（水色） |
| `fujizumi` | 藤墨 | `#5F518A` | `#FFFFFF` | 主・器 | `ebizome` | 葡萄 | `#7A3E65` | `#FFFFFF` | 主・差 |
| `haicha` | 灰茶 | `#6B6054` | `#FFFFFF` | 器・主 | `fuji` | 藤 | `#7D69B8` | `#FFFFFF` | 器・差（藤紫） |

### 公式 Trio プリセット（`I484_TRIO_PRESETS`）
和の顔料パレットで現代グラフィックを描く 9 組：
`acid-botanical`（毒と森: `fukamidori/koubai/kihada`）・`riso-zine`（重ね刷りZINE: `byakugun/ebizome/sango`）・`terracotta-club`（テラコッタ倶楽部: `fuji/kaki/nando`）・`midnight-vinyl`（深夜のレコード屋: `seiji/enji/kihada`）・`pop-bauhaus`（三原色ポスター: `oudo/tsuyukusa/shu`）・`cyber-moss`（電脳と苔: `fujizumi/wakatake/sango`）・`retro-diner`（レトロダイナー: `suna/nando/shu`）・`neon-concrete`（ネオン・コンクリート: `nibi/tsuyukusa/kihada`）・`fuji-sakura`（富士と桜: `ai/toki/kihada`）。

### Quiet / Block 面積比レシピとベタ面トークン反転（`surfaceFill="solid"`）
- **Quiet レシピ（70:20:7:3）**: `Card surface="ground | accent | spark"`（既定 `surfaceFill="tint"`）の淡ティント面＋白粒中心。ツール・管理画面向き。
- **Block レシピ（55:25:15:5）**: ヒーローや強調ブロックに `surfaceFill="solid"` を適用。コンテナ内部で `--i484-ink / --i484-muted / --i484-grain-outline / --i484-ghost-hover-bg` を `--i484-surface-ink` ベースへ極性独立で自動反転し、`surface="accent" | "spark"` ベタ面上の `.primary` は面インクベタ粒・`.secondary` は半透明ティント粒へ 3 段シフトする。

### 3 層セマンティック衝突ガード
- **専用信号トークン分離**: `--i484-danger-fg` (`#C8232C`) / `--i484-success-fg` (`#166E43`) / `--i484-warning-fg` (`#9A5B00`) と対応 `*-bg` を装飾顔料から独立定義。
- **非色覚構造区別**: `Button variant="danger"` は既定を **白粒＋赤枠＋赤文字** とし、`AlertDialog` の最終確定ボタンのみ赤ベタ面（`data-i484-danger-solid="true"`）。状態 `Badge`（`success / warning / danger`）は先頭 6px ドットを既定表示。
- **検証スクリプト**: `pnpm run check:contrast`（`scripts/check-contrast.mjs`）で全 24 色・8 Trio・信号色の WCAG AA を自動検査。

### 5 段階の OKLCH 色寄せ濃度（`data-i484-tint`）
- `minimal`: シロップ 4%、ウェル 7% の極淡ニュートラル。
- `standard`（既定）: シロップ 10%、ウェル 13% の澄んだパステル。
- `deep`: シロップ 18%、ウェル 19% の豊かなパステル。
- `rich`（色画用紙）: シロップ 46%（ダーク 22%）。しっかり色付いた画用紙キャンバス上に真っ白な粒が浮かぶ。
- `full`（フル顔料）: シロップ 100%（ダーク 48%）。器のマット顔料そのものを背景に敷き、シロップ直置き文字は `--i484-syrup-ink` / `--i484-syrup-muted` へ自動反転しつつ、粒（カード）内は白地＋墨文字＋`1px` 外枠で独立させる。

### 視認保証色 `--i484-accent-ui` と高明度保護
- フォーカスリングや文字強調・アイコンには `--i484-accent` ではなく必ず **`--i484-accent-ui`**（器は `--i484-ground-ui`、差は `--i484-spark-ui`）を使う。
- 任意の `#RRGGBB` カスタムカラー指定時、`I484Provider` が相対輝度 `getRelativeLuminance()` から高明度フラグと対インクを自動判定する。

---

## 4. 書体設計（`MOBO Patched` × `Recursive Patched`）

`@ishibashi/i484-ui/fonts.css` でセルフホスト WOFF2 を同梱（外部 CDN 不要）。

- **見出し・本文：`MOBO Patched`**（SIL OFL 1.1、`scripts/build-fonts.py --optimize-chunks` で生成）
  - 4 ウェイト（`200 / 400 / 600 / 700`）× 頻度クラスタリング 16 チャンク（全 10,164 文字保持）。初期ロードのフォントリクエストを最小化。
  - `ExtraLight` / `Regular` / `SemiBold` の `←`（`U+2190`）グリフ崩れを修正済み。
  - **注意**: `font-feature-settings: "zero" 1` は `0` グリフ欠落を引き起こすため指定禁止。ウェイト `500` は存在しないため `400` または `600`（`--i484-weight-semibold`）を使う。
- **実データ等幅：`Recursive Patched`**（SIL OFL 1.1）
  - Recursive を `MONO=1, CASL=0.4, slnt=0, CRSV=0` でインスタンス化。数値・日付・ID・HEX・コードなど実データのみに使用し、飾りだけの ALL-CAPS 見出しには使わない。

---

## 5. モバイルタッチ衛生（Mobile-First Touch Hygiene）

- **タッチ領域**: `@media (pointer: coarse)` で `--i484-ctrl-h-md: 44px` を保証。
- **誤選択・長押し・タップ発光の抑止**: `tokens.css` の `[data-i484-theme]` スコープで全セマンティック操作要素（`button`, `[role="button"]`, `[role="tab"]`, `[role="switch"]`, `[role="checkbox"]`, `[role="radio"]`, `[role="menuitem"]`, `[role="option"]`, `[role="slider"]`, `summary`）に `-webkit-touch-callout: none`、`-webkit-tap-highlight-color: transparent`、`@supports (user-select: none)` 内の `user-select: none` を標準適用。
- カスタムドラッグ／スワイプ／長押し面（`HoldConfirmButton`, `SwipeDismissCard`, `CompareCurtain`, `DetentSlider`, `<label>` ラッパー等）にも個別に同ガードを適用する一方、**本文・テーブル・コード・入力欄・トースト本文は選択可能のまま保つ**。
