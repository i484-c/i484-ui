/**
 * i484-ui Motion Presets — 5-Vocabulary Dense Elasticity
 * Crisp, tightly damped motion for high-density rounded-cube grains:
 * - むにっ (Press): zero-delay 0.98x uniform dip on contact (zero squash/stretch)
 * - すーっ (Glide): zero-bounce smooth glide for large surfaces, panels, and fast exits
 * - ぷるん (Purun): single-overshoot dense spring for everyday returns (bounce 0.14 / 0.07)
 * - きゅぽんっ (Kyupon): crisp two-beat tuck (0.88x) -> cork-pop release (1.06x -> 1)
 * - ポロロン (Pororon): user-triggered grain cascade (30ms stagger, capped at 6 grains / 150ms)
 */
export const I484_EASE_GLIDE = [0.2, 0.9, 0.3, 1] as const;
export const I484_EASE_PURUN = [0.22, 1.14, 0.36, 1] as const;
export const I484_EASE_KYUPON = [0.32, 1.28, 0.4, 1] as const;
export const I484_EASE_POP = I484_EASE_PURUN;
export const I484_EASE = I484_EASE_GLIDE;

export const I484_PRESS_SCALE = 0.98 as const;

export const I484_KYUPON_KEYFRAMES = {
  scale: [1, 0.88, 1.06, 1],
} as const;

export const I484_DURATION = {
  fade: 0.07,
  press: 0.08,
  exit: 0.11,
  fast: 0.14,
  pop: 0.18,
  popModal: 0.19,
  kyupon: 0.21,
  base: 0.22,
  purun: 0.24,
  panel: 0.26,
  camera: 0.4,
  comboDelay: 0.045,
  pororonStep: 0.03,
  pororonDropStep: 0.022,
} as const;

/** ぷるん (Purun): single-overshoot dense spring for buttons, chips, toasts, drops */
export const I484_SPRING_PURUN = {
  type: "spring",
  visualDuration: 0.22,
  bounce: 0.14,
} as const;

/** ぷるん・粒 (Purun Card): tighter bounce for larger grain surfaces (cards) */
export const I484_SPRING_PURUN_CARD = {
  type: "spring",
  visualDuration: 0.24,
  bounce: 0.07,
} as const;

/** きゅぽんっ (Kyupon): crisp two-beat release for toggles, checks, saves, favorites */
export const I484_SPRING_KYUPON = {
  type: "spring",
  visualDuration: 0.2,
  bounce: 0.24,
} as const;

/** すーっ (Glide): zero-bounce spring for large surfaces, dialogs, drawers, layout shifts */
export const I484_SPRING_GLIDE = {
  type: "spring",
  visualDuration: 0.22,
  bounce: 0,
} as const;

/** Backwards-compatible aliases */
export const I484_SPRING = I484_SPRING_GLIDE;
export const I484_SPRING_POP = I484_SPRING_PURUN;

/** ポロロン (Pororon): user-triggered grain arpeggio (enter) & cascade drop (exit) */
const PORORON_MAX_INDEX = 5;

export const I484_PORORON = {
  step: I484_DURATION.pororonStep,
  dropStep: I484_DURATION.pororonDropStep,
  maxIndex: PORORON_MAX_INDEX,
  delay: (index: number) =>
    Math.min(Math.max(0, index), PORORON_MAX_INDEX) * I484_DURATION.pororonStep,
  dropDelay: (index: number) =>
    Math.min(Math.max(0, index), PORORON_MAX_INDEX) *
    I484_DURATION.pororonDropStep,
  enterTransition: (index: number) =>
    ({
      ...I484_SPRING_PURUN,
      delay:
        Math.min(Math.max(0, index), PORORON_MAX_INDEX) *
        I484_DURATION.pororonStep,
    }) as const,
  exitTransition: (index: number) =>
    ({
      duration: I484_DURATION.exit,
      ease: I484_EASE_GLIDE,
      delay:
        Math.min(Math.max(0, index), PORORON_MAX_INDEX) *
        I484_DURATION.pororonDropStep,
    }) as const,
} as const;

export const I484_REORDER_LAYOUT = {
  type: "spring",
  visualDuration: 0.22,
  bounce: 0,
} as const;

export const I484_REORDER_DROP = {
  type: "spring",
  visualDuration: 0.22,
  bounce: 0.12,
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

/** Shared Motion variants for 5-Vocabulary grammar */
export const I484_VARIANTS = {
  /** Tab/page horizontal glide shift (すーっ) */
  glideShift: {
    initial: { opacity: 0, x: 8 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -8 },
  },
  /** Checkmark, badge, stamp dense snap-in (ぷるん / きゅぽんっ) */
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
  /** User-triggered grain arpeggio item (ポロロン) */
  pororonItem: {
    initial: { opacity: 0, y: -6, scale: 0.96 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 8, scale: 0.94 },
  },
} as const;

/** High-level motion grammar helpers */
export const I484_MOTION = {
  pressScale: I484_PRESS_SCALE,
  glide: I484_SPRING_GLIDE,
  purun: I484_SPRING_PURUN,
  purunCard: I484_SPRING_PURUN_CARD,
  kyupon: I484_SPRING_KYUPON,
  kyuponKeyframes: I484_KYUPON_KEYFRAMES,
  pororon: I484_PORORON,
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
