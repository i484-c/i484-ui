# Motion Spec — 「すーっ × スポンっ」2 語彙・View Transitions・Pigment Soak

`@ishibashi/i484-ui` のモーションは、**すーっ（Glide）** と **スポンっ（Pop）** の 2 語彙、および両者を `60ms` 差で繋ぐ **2 拍子コンボ（Glide → Pop）** に統一します。

## 1. 2 語彙＋2 拍子コンボ対応表

| 語彙 | 体感 | CSS トークン | Motion (JS) プリセット | 主な適用先 |
|---|---|---|---|---|
| **すーっ（Glide）** | 摩擦ゼロで滑り、余計な揺れなくピタッと収まる | `var(--i484-ease)` (`cubic-bezier(0.2, 0.9, 0.3, 1)`) / `140, 220, 260, 420ms` | `I484_SPRING_GLIDE` (`visualDuration: 0.22, bounce: 0`) | `Tabs` / `SegmentedControl` / `IndexRail` 選択帯、`CardDeck` 整列、`Drawer` / `CardDetailSheet` 開閉、`ScaleProgress` バー、色面遷移、`CameraStage` |
| **スポンっ（Pop）** | ほんの一瞬の抜け感で、小気味よくハマる・着地する | `var(--i484-ease-pop)` (`cubic-bezier(0.22, 1.24, 0.36, 1)`) / `150, 170ms` | `I484_SPRING_POP` (`visualDuration: 0.16, bounce: 0.22`) | `Button` 押下復帰、`Checkbox` / `Switch` 着地、`Stamp` 打刻、`ToastBanner` / `Popover` / `Tooltip` 出現、`ScaleProgress` 100% 完了マーク |
| **2 拍子（Glide → Pop）** | 親枠・移動体が **すーっ** と着地し、`60ms` 後にアクセントだけ **スポンっ** | 親 `220ms` Glide → 子 `delay: 60ms` + `150ms` Pop | `I484_MOTION.combo` (`parent`, `accent(0.06)`) | `PigmentPicker`（枠滑走 → チェック着地）、`ToastBanner`（バナー → 左 36px 記号）、`IndexRail` |
| **退場（Exit）** | 引っかかりなく素早く引く | `var(--i484-dur-exit)` (`110ms`) / `fade: 80ms` | `I484_TRANSITION_EXIT` | `ToastBanner` 退場、`RollingValue` 旧桁退避、ポップアップ閉じ |

### CSS / JS 定数一覧（`src/tokens/motion.ts`）
- `I484_EASE_GLIDE = [0.2, 0.9, 0.3, 1]`（別名 `I484_EASE`）
- `I484_EASE_POP = [0.22, 1.24, 0.36, 1]`
- `I484_DURATION`: `fade: 0.08`, `exit: 0.11`, `fast: 0.14`, `pop: 0.15`, `popModal: 0.17`, `base: 0.22`, `panel: 0.26`, `camera: 0.42`, `comboDelay: 0.06`
- `I484_REORDER_LAYOUT`: `{ type: "spring", visualDuration: 0.24, bounce: 0 }`
- `I484_REORDER_DROP`: `{ type: "spring", stiffness: 520, damping: 26, mass: 0.7 }`
- `I484_VARIANTS`: `glideShift`, `popSnap`, `popFloat`
- `I484_PAGE_TRANSITION`: `y: 10 → 0`（`0.22s` Glide）、退場 `y: 0 → -6`（`0.11s` Glide）
- スローモーション検証用倍率: `--i484-dur-scale: 1`（Playground Motion Lab では `4` で `0.25x` スロー再生）

---

## 2. マイクロインタラクション標準挙動

- **Button**: `:active` は `translateY(1.5px) scale(var(--i484-press-scale))` を `70ms` Glide で沈め、離して `180ms` Pop で復帰。ホバーは `@media (hover: hover) and (pointer: fine)` に限定。
- **Input / Textarea / Combobox**: フォーカス時に下辺 `2px`（`var(--i484-accent-ui)`）を `scaleX(0 → 1)`（`transform-origin: left center`, `200ms` Glide）で滑らせる。
- **Checkbox / Switch**: `Checkbox` は `scale(1 → 0.88 → 1)`（`160ms` Pop）＋チェック線 `delay: 30ms` 描画。`Switch` は押下中サム幅 `21px` に伸縮（ON 時は右端基準 `translateX(15px)` 維持）し、離して `200ms` Pop 着地。
- **Field エラー／正常**: `status="error"` 時は入力枠に `x: [0, -5, 5, -3, 2, 0]`（`240ms`）マイクロシェイク、`status="valid"` 時は右端に一筆チェック Pop。

---

## 3. View Transitions（クリック起点波紋＆版画ワイプ）

`<I484Provider>` が提供する `startTransition(kind, updater, origin?)` は、クリック座標 `--i484-vt-x` / `--i484-vt-y` と画面最遠端半径 `--i484-vt-r` を `<html>` へ設定し、`document.startViewTransition(() => flushSync(updater))` を実行します。

| `kind` (`data-i484-transition`) | アニメーション | 速度・カーブ | 用途 |
|---|---|---|---|
| `"pigment"` | `i484-vt-circle`: `clip-path: circle(0px at var(--i484-vt-x) var(--i484-vt-y))` → `circle(var(--i484-vt-r) ...)` | `calc(420ms * var(--i484-dur-scale)) var(--i484-ease)` | 和顔料スウォッチ切替（インク波紋） |
| `"base"` | `i484-vt-wipe`: `clip-path: inset(0 0 100% 0)` → `inset(0 0 0 0)` | `calc(320ms * var(--i484-dur-scale)) var(--i484-ease)` | 3 土台（`light` / `paper` / `dark`）切替（版画ワイプ） |
| `"tint"` | 標準クロスフェード／Pigment Soak | `220ms var(--i484-ease)` | 濃度（`minimal` / `standard` / `deep`）切替 |

- `document.startViewTransition` 非対応ブラウザや `prefers-reduced-motion: reduce` 環境では即座に `updater()` へフォールバックします。
- カード引き抜き遷移（`Card(transitionId)` ↔ `CardDetailSheet(transitionId)`）では `view-transition-name: i484-card-${id}` + `view-transition-class: i484-plate` を用います。

---

## 4. 4 段階「色面染み込みディレイ（Pigment Soak）」

テーマ・顔料切替直後の **`400ms` のみ** `<html>` に `data-i484-soaking="true"` を一時付与し、インクが紙へ染み込む順に色遷移をずらします。通常時のホバー応答遅延はゼロを維持します。

1. **0ms**: 顔料帯（`CardBand`・アクセント面）
2. **45ms**: 1px 図面罫線・テキスト色（`color`, `border-color`）
3. **90ms**: 色紙面（`--i484-stock-bg`）
4. **135ms**: ページ背景（`.i484-root` の `background-color`）

---

## 5. Reduced Motion & Print ルール

### `prefers-reduced-motion: reduce` / `data-i484-reduced-motion="true"`
- `<I484Provider>` は内部で `<MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>` を適用します。
- CSS では全 `--i484-dur-*` を `0ms`、`--i484-press-y` を `0px` に落とし、`data-i484-reduced-motion="true"` 指定時は全要素の `transition-duration` / `animation-duration` を `0ms !important` に強制します。
- ローディングスピナー等の連続回転は完全停止ではなく減速（`animation-duration: 2.4s`）で進行中であることを伝えます。

### `@media print`（`tokens.css` 内蔵 & `print.css` 単体提供）
- `print-color-adjust: exact`（`-webkit-print-color-adjust: exact`）で和顔料帯の印刷発色を保持。
- 全要素の `box-shadow` / `transition` / `animation` / スクロールバーを除去。
- `.i484-print-hide` / `.i484-screen-only` / `.art-grain` を `display: none !important` で非表示化。
- `.i484-print-avoid-break`（およびカード）に `break-inside: avoid` を適用。
- `printMode="paper-safe"`（`data-i484-print="paper-safe"`）時は、`dark` テーマ表示中でも印刷時のみ白紙ベース（`#FFFFFF` / `#121212`）へ自動フォールバックします。
