# Motion Spec — 5 語彙ブレンドモーション・WAAPI パターン・View Transitions

`@ishibashi/i484-ui` のモーションは、**むにっ / すーっ / ぷるん / きゅぽんっ / ポロロン** の **5 語彙**（＋キーボード起点の `0ms` 即応）に厳格に限定します。これ以外の場当たり的なオノマトペや回転スピナーは使いません。

---

## 1. 5 語彙対応表（`src/tokens/motion.ts` / `src/tokens/tokens.css`）

| 語彙                     | 体感                                                   | CSS トークン                                                                          | Motion (JS) プリセット                                                                       | 主な適用先                                                                                       |
| :----------------------- | :----------------------------------------------------- | :------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------- |
| **むにっ（Press）**      | 遅延ゼロで指に吸い付く均一な沈み込み（潰れ・伸びなし） | `--i484-press-scale: 0.98` / `--i484-dur-press: 80ms`                                 | `I484_PRESS_SCALE = 0.98`                                                                    | 全ボタン・カード・チップ・スワイプ開始の押下受け止め                                             |
| **すーっ（Glide）**      | 摩擦ゼロで滑り、揺れずに収まる                         | `--i484-ease-glide: cubic-bezier(0.2, 0.9, 0.3, 1)` / 退場 `110ms`                    | `I484_SPRING_GLIDE` (`visualDuration: 0.22, bounce: 0`)                                      | `Dialog` / `Drawer` / `BottomSheet` / タブ帯 / `AutoHeightGrain` / 骨格詰め / 退場全般           |
| **ぷるん（Purun）**      | 1 回だけ返って止まる歯切れのよい弾力                   | `--i484-ease-purun: cubic-bezier(0.22, 1.14, 0.36, 1)` / `240ms`                      | `I484_SPRING_PURUN` (`0.22, bounce: 0.14`) / `I484_SPRING_PURUN_CARD` (`0.24, bounce: 0.07`) | ボタン復帰・キャンセル戻り・`DetentSlider` 着地・トースト浮上・`CopyButton` 復帰                 |
| **きゅぽんっ（Kyupon）** | 短い溜めから小気味よく抜ける 2 拍子                    | `--i484-ease-kyupon: cubic-bezier(0.32, 1.28, 0.4, 1)` / `210ms`                      | `I484_SPRING_KYUPON` (`0.2, bounce: 0.24`) / `I484_KYUPON_KEYFRAMES` (`[1, 0.88, 1.06, 1]`)  | `Switch` / `Checkbox` / `KyuponReaction` / 保存完了 / `SwipeDismissCard` 閾値到達                |
| **ポロロン（Pororon）**  | 能動操作を起点に複数の粒が連なる・こぼれる             | `--i484-pororon-step: 30ms` / `--i484-pororon-drop-step: 22ms`（上限 6 粒 / `150ms`） | `I484_PORORON` (`delay`, `dropDelay`, `enterTransition`, `exitTransition`)                   | `Menu` / `Select` 展開・`PororonStack`・`PororonRating`・`PororonLoader`・`ElasticOtpInput` 完了 |
| **無音（`0ms`）**        | 思考を遮らない即応                                     | `0ms`                                                                                 | —                                                                                            | `CommandPalette`（`⌘K`）、キーボード矢印での 2D ナビ・微調整                                     |

---

## 2. 高速化と 60fps+ ゼロジャンク実装原則

- **`LazyMotion` + `m.*`**: `I484Provider` は `<LazyMotion features={domMax}>`（`strict` なし）を提供し、内部コンポーネントはすべて `m.*` を使用してバンドルサイズを最小化します。
- **GPU 合成優先**: `transform` と `opacity` のみをアニメーション対象とし、`transition: all`・`ease-in` は禁止します。
- **ドラッグ・スワイプ中の React 再レンダリング禁止**:
  - **`SwipeDismissCard`**: ドラッグ中は DOM ref 直接更新で 1:1 追従し、離した後のキャンセルは WAAPI で `ぷるん` 復帰、確定時は実測 `height` ＋ `marginBottom` を 1 本の WAAPI で `0px` まで縮め、`collapseAnim.finished` 後に `onDismiss()` を呼ぶことでアンマウント時のジャンプを 0px にします。
  - **`DetentSlider`**: ドラッグ中は連続磁気カーブ（`magneticDetentPct`）で指に `すーっ` と追従し、離した瞬間に `var(--i484-dur-purun)` × `var(--i484-ease-purun)`＋ツマミの WAAPI `ぷるん` で柔らかく着地します。
  - **ドラッグ並べ替え（R-15）**: ドラッグ中は DOM 順序を動かさず兄弟要素だけ CSS `transform` で退避させ、ドロップ時に順序確定＋ドラッグ対象のみ WAAPI で残差オフセットを吸収して入れ替え時の 1 フレーム跳ねを防ぎます。
- **ローディング表現（`PororonLoader`）**: 回転スピナーは使用禁止。3 つの丸角キューブ粒が `95ms` 刻みで弾む `PororonLoader`（`sm` / `md` / `lg`）を `StatusButton` 等で使用します。
- **ボタン内テキスト切替**: 下からスライドして入れ替える動きは 5 語彙外のため禁止。`CopyButton`・`StatusButton` は固定幅スロット内でその場 `きゅぽんっ` 確定 → `ぷるん` 復帰します。

---

## 3. View Transitions & Pigment Soak

### View Transitions（`<I484Provider>`）

`startTransition(kind, updater, origin?)` がクリック座標 `--i484-vt-x` / `--i484-vt-y` と最遠端半径 `--i484-vt-r` を設定して `document.startViewTransition` を実行します。

| `kind`      | アニメーション                          | 用途                                                            |
| :---------- | :-------------------------------------- | :-------------------------------------------------------------- |
| `"pigment"` | クリック起点の円形波紋（`420ms`）       | 24 和顔料スウォッチ切替                                         |
| `"base"`    | 上下版画ワイプ（`320ms`）               | 2 土台（`light` / `dark`）切替                                  |
| `"tint"`    | クロスフェード／Pigment Soak（`220ms`） | 5 濃度（`minimal` / `standard` / `deep` / `rich` / `full`）切替 |

### 4 段階 Pigment Soak

テーマ・顔料切替直後の `400ms` のみ `data-i484-soaking="true"` を付与し、`0ms`（顔料帯）→ `45ms`（枠・文字）→ `90ms`（ウェル）→ `135ms`（シロップ背景）の順で色を染み込ませます。

---

## 4. Reduced Motion & Print

- **`prefers-reduced-motion: reduce` / `data-i484-reduced-motion="true"`**:
  - `<MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>` を適用。
  - CSS の全 `--i484-dur-*` と `--i484-pororon-*` を `0ms` に落とし、WAAPI を使うコンポーネント（`SwipeDismissCard` / `DetentSlider` / `UndoToastGrain` 等）も `matchMedia("(prefers-reduced-motion: reduce)")` を参照して安全にフォールバックします。
- **`@media print`（`tokens.css` 内蔵 & `print.css` 単体）**:
  - `print-color-adjust: exact` で和顔料発色を保持しつつ、全 `box-shadow`・`transition`・`animation` と `.i484-print-hide` を除去。`printMode="paper-safe"` 時はダーク表示中でも白紙ベースへフォールバックします。
