/**
 * i484-ui Motion Presets — 4-Vocabulary Dense Elasticity
 * - むにっ (Press): uniform 0.98x compression on touch/press (zero squash/stretch)
 * - ぷるん (Purun): single-overshoot dense spring (bounce 0.15 controls / 0.08 cards)
 * - すーっ (Glide): zero-bounce smooth motion for large surfaces (dialogs, drawers, pages)
 * - きゅぽんっ (Kyupon): quick tuck/anticipation (0.86x) -> crisp cork-pop release (1.07x -> 1)
 */
export const I484_EASE_GLIDE = [0.2, 0.9, 0.3, 1] as const;
export const I484_EASE_PURUN = [0.22, 1.14, 0.36, 1] as const;
export const I484_EASE_KYUPON = [0.34, 1.32, 0.42, 1] as const;
export const I484_EASE_POP = I484_EASE_PURUN;
export const I484_EASE = I484_EASE_GLIDE;

export const I484_PRESS_SCALE = 0.98 as const;

export const I484_KYUPON_KEYFRAMES = {
  scale: [1, 0.86, 1.07, 1],
} as const;

export const I484_DURATION = {
  fade: 0.08,
  press: 0.08,
  exit: 0.12,
  fast: 0.15,
  pop: 0.18,
  popModal: 0.2,
  base: 0.24,
  purun: 0.26,
  panel: 0.28,
  camera: 0.42,
  comboDelay: 0.05,
} as const;

/** ぷるん (Purun): dense single-overshoot spring for buttons, chips, toggles, toasts */
export const I484_SPRING_PURUN = {
  type: "spring",
  visualDuration: 0.24,
  bounce: 0.15,
} as const;

/** ぷるん・粒 (Purun Card): subtler bounce for larger grain surfaces (cards) */
export const I484_SPRING_PURUN_CARD = {
  type: "spring",
  visualDuration: 0.26,
  bounce: 0.08,
} as const;

/** きゅぽんっ (Kyupon): crisp cork-pop release after brief tuck (bookmarks, unlocks, completions) */
export const I484_SPRING_KYUPON = {
  type: "spring",
  visualDuration: 0.22,
  bounce: 0.28,
} as const;

/** すーっ (Glide): zero-bounce spring for large surfaces, dialogs, drawers, layout shifts */
export const I484_SPRING_GLIDE = {
  type: "spring",
  visualDuration: 0.24,
  bounce: 0,
} as const;

/** Backwards-compatible aliases */
export const I484_SPRING = I484_SPRING_GLIDE;
export const I484_SPRING_POP = I484_SPRING_PURUN;

export const I484_REORDER_LAYOUT = {
  type: "spring",
  visualDuration: 0.24,
  bounce: 0,
} as const;

export const I484_REORDER_DROP = {
  type: "spring",
  visualDuration: 0.24,
  bounce: 0.12,
} as const;

export const I484_PAGE_TRANSITION = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.24, ease: I484_EASE_GLIDE },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: 0.12, ease: I484_EASE_GLIDE },
  },
} as const;

export const I484_TRANSITION_FAST = {
  duration: I484_DURATION.fast,
  ease: I484_EASE_GLIDE,
} as const;

export const I484_TRANSITION_BASE = {
  duration: I484_DURATION.base,
  ease: I484_EASE_GLIDE,
} as const;

export const I484_TRANSITION_PANEL = {
  duration: I484_DURATION.panel,
  ease: I484_EASE_GLIDE,
} as const;

export const I484_TRANSITION_EXIT = {
  duration: I484_DURATION.exit,
  ease: I484_EASE_GLIDE,
} as const;

/** Shared Motion variants for Purun & Glide vocabularies */
export const I484_VARIANTS = {
  /** Tab/page horizontal glide shift (すーっ) */
  glideShift: {
    initial: { opacity: 0, x: 8 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -8 },
  },
  /** Checkmark, badge, stamp dense snap-in (ぷるん) */
  popSnap: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.94 },
  },
  /** Toast, popover, newly added grain float-in (ぷるん) */
  popFloat: {
    initial: { opacity: 0, y: 8, scale: 0.96 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 4, scale: 0.97 },
  },
} as const;

/** High-level motion grammar helpers */
export const I484_MOTION = {
  pressScale: I484_PRESS_SCALE,
  purun: I484_SPRING_PURUN,
  purunCard: I484_SPRING_PURUN_CARD,
  kyupon: I484_SPRING_KYUPON,
  kyuponKeyframes: I484_KYUPON_KEYFRAMES,
  glide: I484_SPRING_GLIDE,
  pop: I484_SPRING_PURUN,
  exit: I484_TRANSITION_EXIT,
  combo: {
    parent: I484_SPRING_GLIDE,
    accent: (delay: number = I484_DURATION.comboDelay) =>
      ({
        ...I484_SPRING_PURUN,
        delay,
      }) as const,
  },
} as const;
