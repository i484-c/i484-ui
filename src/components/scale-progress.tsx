import { AnimatePresence, m } from "motion/react";

import {
  I484_EASE_GLIDE,
  I484_SPRING_GLIDE,
  I484_SPRING_POP,
  I484_VARIANTS,
} from "../tokens/motion.ts";
import type { I484AccentId } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import { useI484T } from "./i18n.tsx";

import styles from "./scale-progress.module.css";

export interface ScaleProgressProps {
  accent?: I484AccentId;
  className?: string;
  /** Flip the right cell to a Pop checkmark stamp upon reaching 100% (default: true) */
  completeStamp?: boolean;
  label?: string;
  max?: number;
  /** Optional target threshold marker rendered along the track */
  threshold?: number;
  /** Number of ruler tick divisions (default: 10) */
  ticks?: number;
  /** Value unit suffix (default: "%") */
  unit?: string;
  value: number;
}

export function ScaleProgress({
  value,
  max = 100,
  ticks = 10,
  threshold,
  unit = "%",
  label,
  completeStamp = true,
  accent,
  className,
}: ScaleProgressProps) {
  const t = useI484T();
  const clamped = Math.max(0, Math.min(max, value));
  const ratio = max > 0 ? clamped / max : 0;
  const pct = Math.round(ratio * 100);
  const isComplete = pct >= 100;
  const showStamp = isComplete && completeStamp;
  const tickCount = Math.max(2, Math.min(20, ticks));
  const tickKeys = Array.from({ length: tickCount + 1 }, (_, i) => i);

  const thresholdPct =
    threshold !== undefined && max > 0 ? Math.max(0, Math.min(100, (threshold / max) * 100)) : null;

  const displayValue = unit === "%" ? `${pct}%` : `${clamped}${unit}`;

  return (
    <div className={cn(styles.wrap, className)} data-i484-accent={accent}>
      {label ? (
        <div className={styles.header}>
          <span className={styles.label}>{label}</span>
        </div>
      ) : null}
      <div
        aria-label={label ?? t("progress", "進捗")}
        aria-valuemax={max}
        aria-valuemin={0}
        aria-valuenow={clamped}
        className={styles.barShell}
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- custom animated track with ticks requires ARIA progressbar semantics
        role="progressbar"
      >
        <div className={styles.track}>
          <m.div
            animate={{ scaleX: ratio }}
            className={styles.fill}
            initial={false}
            transition={I484_SPRING_GLIDE}
          />
          <div aria-hidden="true" className={styles.ticks}>
            {tickKeys.map((tick) => (
              <span className={styles.tick} key={tick} />
            ))}
          </div>
          {thresholdPct === null ? null : (
            <span
              aria-hidden="true"
              className={styles.threshold}
              style={{ insetInlineStart: `${thresholdPct}%` }}
            />
          )}
        </div>
        <div className={cn(styles.valueCell, showStamp && styles.valueCellDone)}>
          <AnimatePresence initial={false} mode="wait">
            {showStamp ? (
              <m.span
                animate="animate"
                className={styles.doneIcon}
                exit="exit"
                initial="initial"
                key="done"
                transition={I484_SPRING_POP}
                variants={I484_VARIANTS.popSnap}
              >
                <svg
                  aria-hidden="true"
                  className={styles.doneCheckSvg}
                  fill="none"
                  height="14"
                  viewBox="0 0 14 14"
                  width="14"
                >
                  <m.path
                    animate={{ pathLength: 1 }}
                    d="M2.5 7.4L5.6 10.5L11.5 3.8"
                    initial={{ pathLength: 0 }}
                    stroke="currentColor"
                    strokeLinecap="square"
                    strokeWidth="2"
                    transition={{ duration: 0.18, ease: I484_EASE_GLIDE }}
                  />
                </svg>
              </m.span>
            ) : (
              <span className={styles.valueText} key="val">
                {displayValue}
              </span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
