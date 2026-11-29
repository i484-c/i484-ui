/**
 * i484デザイン Motion Presets ("ゆったりスムース" — Expo-out, zero bounce)
 */
export const I484_EASE = [0.19, 1, 0.22, 1] as const;

export const I484_DURATION = {
  fast: 0.19,
  base: 0.32,
  panel: 0.4,
} as const;

/** Interruptible zero-bounce spring for layoutId tabs, floating highlights, and drawers */
export const I484_SPRING = {
  type: "spring",
  visualDuration: 0.36,
  bounce: 0,
} as const;

export const I484_TRANSITION_FAST = {
  duration: I484_DURATION.fast,
  ease: I484_EASE,
} as const;

export const I484_TRANSITION_BASE = {
  duration: I484_DURATION.base,
  ease: I484_EASE,
} as const;

export const I484_TRANSITION_PANEL = {
  duration: I484_DURATION.panel,
  ease: I484_EASE,
} as const;
