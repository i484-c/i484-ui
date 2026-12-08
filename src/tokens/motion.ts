/**
 * i484デザイン Motion Presets — 2-Vocabulary System + 2-Beat Combo
 * - すーっ (Glide): frictionless slide, alignment, drawer, color shift (zero bounce)
 * - スポンっ (Pop): crisp snap-in for confirmations, badges, stamps, tooltips
 * - 2拍子 (Glide -> Pop): container glides in, then accent pops 60ms later
 */
export const I484_EASE_GLIDE = [0.2, 0.9, 0.3, 1] as const;
export const I484_EASE_POP = [0.22, 1.24, 0.36, 1] as const;
export const I484_EASE = I484_EASE_GLIDE;

export const I484_DURATION = {
  fade: 0.08,
  exit: 0.11,
  fast: 0.14,
  pop: 0.15,
  popModal: 0.17,
  base: 0.22,
  panel: 0.26,
  camera: 0.42,
  comboDelay: 0.06,
} as const;

/** すーっ (Glide): interruptible zero-bounce spring for rails, tabs, layout alignment */
export const I484_SPRING_GLIDE = {
  type: "spring",
  visualDuration: 0.22,
  bounce: 0,
} as const;

/** Backwards-compatible alias for I484_SPRING_GLIDE */
export const I484_SPRING = I484_SPRING_GLIDE;

/** スポンっ (Pop): crisp tactile snap-in for stamps, checks, chips, toasts */
export const I484_SPRING_POP = {
  type: "spring",
  visualDuration: 0.16,
  bounce: 0.22,
} as const;

export const I484_REORDER_LAYOUT = {
  type: "spring",
  visualDuration: 0.24,
  bounce: 0,
} as const;

export const I484_REORDER_DROP = {
  type: "spring",
  stiffness: 520,
  damping: 26,
  mass: 0.7,
} as const;

export const I484_PAGE_TRANSITION = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.22, ease: I484_EASE_GLIDE },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: 0.11, ease: I484_EASE_GLIDE },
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

/** Shared Motion variants for Glide & Pop vocabularies */
export const I484_VARIANTS = {
  /** Tab/page horizontal glide shift (すーっ) */
  glideShift: {
    initial: { opacity: 0, x: 8 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -8 },
  },
  /** Checkmark, badge, stamp crisp snap-in (スポンっ) */
  popSnap: {
    initial: { opacity: 0, scale: 0.86 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.92 },
  },
  /** Toast, popover, newly added card float-in (スポンっ) */
  popFloat: {
    initial: { opacity: 0, y: 5, scale: 0.96 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 3, scale: 0.97 },
  },
} as const;

/** High-level motion grammar helpers including 2-beat (Glide -> Pop) combo */
export const I484_MOTION = {
  glide: I484_SPRING_GLIDE,
  pop: I484_SPRING_POP,
  exit: I484_TRANSITION_EXIT,
  combo: {
    parent: I484_SPRING_GLIDE,
    accent: (delay: number = I484_DURATION.comboDelay) =>
      ({
        ...I484_SPRING_POP,
        delay,
      }) as const,
  },
} as const;
