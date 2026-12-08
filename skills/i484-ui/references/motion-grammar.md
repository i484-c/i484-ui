# Motion Grammar — 「すーっ × スポンっ」2 語彙＋2 拍子コンボ

`@ishibashi/i484-ui` のモーションは、**すーっ（Glide）** と **スポンっ（Pop）** の 2 語彙、および両者を `60ms` 差で繋ぐ **2 拍子コンボ（Glide → Pop）** に統一します。

## 1. 語彙対応表

| 語彙 | 体感 | CSS トークン | Motion (JS) プリセット | 主な適用先 |
|---|---|---|---|---|
| **すーっ（Glide）** | 摩擦ゼロで軽く滑り、余計な揺れなくピタッと収まる | `var(--i484-ease)` (`cubic-bezier(0.2, 0.9, 0.3, 1)`), `140 / 220 / 260ms` | `I484_SPRING_GLIDE` (`visualDuration: 0.22, bounce: 0`) | `Tabs` / `IndexRail` / `ThemeBar` 選択帯、`CardDeck` 整列、`Drawer` 開閉、`ScaleProgress` バー、色面遷移 |
| **スポンっ（Pop）** | ほんの一瞬の抜け感で、小気味よくハマる・顔を出す | `var(--i484-ease-pop)` (`cubic-bezier(0.22, 1.24, 0.36, 1)`), `150 / 170ms` | `I484_SPRING_POP` (`visualDuration: 0.16, bounce: 0.22`) | `Checkbox` / `RadioGroup` 確定、`Stamp` 打刻、`ToastBanner` / `Popover` 出現、`ScaleProgress` 100% 完了マーク |
| **2 拍子（Glide → Pop）** | 枠・移動体が **すーっ** と着地し、直後にアクセントだけ **スポンっ** | 親 `220ms` → 子 `delay: 60ms` + `150ms` pop | `I484_MOTION.combo` (`parent`, `accent(0.06)`) | `PigmentPicker`（枠移動 → チェック着地）、`IndexRail`（帯移動 → 連番反応）、`Drawer` 内の主要アクション |
| **退場（Exit）** | 引っかかりなく素早く引く | `var(--i484-dur-exit)` (`110ms`) | `I484_TRANSITION_EXIT` | `ToastBanner` 退場、`RollingValue` 旧値退避、ポップアップ閉じ |

## 2. 共通バリアント（`I484_VARIANTS`）

```tsx
import {
  I484_MOTION,
  I484_SPRING_GLIDE,
  I484_SPRING_POP,
  I484_VARIANTS,
} from "@ishibashi/i484-ui";
import { motion } from "motion/react";

// 1. タブ・ページ送り（すーっ）
<motion.div
  variants={I484_VARIANTS.glideShift}
  initial="initial"
  animate="animate"
  exit="exit"
  transition={I484_SPRING_GLIDE}
/>;

// 2. スタンプ・チェック確定（スポンっ）
<motion.span
  variants={I484_VARIANTS.popSnap}
  initial="initial"
  animate="animate"
  exit="exit"
  transition={I484_SPRING_POP}
/>;

// 3. 2拍子コンボ（親 Glide → 子 60ms 後 Pop）
<motion.div transition={I484_MOTION.combo.parent}>
  <motion.span
    variants={I484_VARIANTS.popSnap}
    initial="initial"
    animate="animate"
    transition={I484_MOTION.combo.accent()}
  />
</motion.div>;
```

## 3. Reduced Motion & Print 安全ルール

- `<I484Provider>` は内部で `<MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>` を適用し、OS の `prefers-reduced-motion: reduce` または `reducedMotion={true}` 時に全 Motion アニメーションと CSS トークン（`--i484-dur-*`）を即時 `0ms` 化します。
- `@media print` では `box-shadow`・`animation`・`transition`・スクロールバーをすべて除去し、`.i484-print-hide` を非表示化、カードを `break-inside: avoid` で保護します。
