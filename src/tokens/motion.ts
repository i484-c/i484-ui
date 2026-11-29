/**
 * i484デザイン Motion Presets ("剛体・直線・ピタッと着地" — zero bounce, crisp stop)
 */
export const I484_EASE = [0.2, 0.9, 0.3, 1] as const;

export const I484_DURATION = {
  fast: 0.14,
  base: 0.22,
  panel: 0.26,
} as const;

/** Interruptible zero-bounce spring that locks cleanly onto rail stops */
export const I484_SPRING = {
  type: "spring",
  visualDuration: 0.24,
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
