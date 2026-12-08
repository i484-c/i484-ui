import { RiCheckLine } from "@remixicon/react";
import { AnimatePresence, motion } from "motion/react";
import {
  I484_SPRING_GLIDE,
  I484_SPRING_POP,
  I484_VARIANTS,
} from "../tokens/motion.ts";
import type { I484AccentId } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import styles from "./scale-progress.module.css";

export interface ScaleProgressProps {
  accent?: I484AccentId;
  className?: string;
  label?: string;
  max?: number;
  /** Number of ruler tick divisions (default: 10) */
  ticks?: number;
  value: number;
}

export function ScaleProgress({
  value,
  max = 100,
  ticks = 10,
  label,
  accent,
  className,
}: ScaleProgressProps) {
  const clamped = Math.max(0, Math.min(max, value));
  const pct = max > 0 ? Math.round((clamped / max) * 100) : 0;
  const isComplete = pct >= 100;
  const tickCount = Math.max(2, Math.min(20, ticks));
  const tickKeys = Array.from({ length: tickCount + 1 }, (_, i) => i);

  return (
    <div className={cn(styles.wrap, className)} data-i484-accent={accent}>
      {label ? (
        <div className={styles.header}>
          <span className={styles.label}>{label}</span>
        </div>
      ) : null}
      <div
        aria-label={label ?? "進捗"}
        aria-valuemax={max}
        aria-valuemin={0}
        aria-valuenow={clamped}
        className={styles.barShell}
        role="progressbar"
      >
        <div className={styles.track}>
          <motion.div
            animate={{ width: `${pct}%` }}
            className={styles.fill}
            initial={false}
            transition={I484_SPRING_GLIDE}
          />
          <div aria-hidden="true" className={styles.ticks}>
            {tickKeys.map((tick) => (
              <span className={styles.tick} key={tick} />
            ))}
          </div>
        </div>
        <div
          className={cn(styles.valueCell, isComplete && styles.valueCellDone)}
        >
          <AnimatePresence initial={false} mode="wait">
            {isComplete ? (
              <motion.span
                animate="animate"
                className={styles.doneIcon}
                exit="exit"
                initial="initial"
                key="done"
                transition={I484_SPRING_POP}
                variants={I484_VARIANTS.popSnap}
              >
                <RiCheckLine aria-hidden="true" size={14} />
              </motion.span>
            ) : (
              <span key="pct">{pct}%</span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
