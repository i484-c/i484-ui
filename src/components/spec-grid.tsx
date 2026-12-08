import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { I484_SPRING_POP, I484_TRANSITION_EXIT } from "../tokens/motion.ts";
import type { I484AccentId } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import styles from "./spec-grid.module.css";

/* --- RollingValue (Tabular Numeric Glide-Out -> Pop-In, Zero Jitter) --- */
export interface RollingValueProps {
  className?: string;
  /** Optional minimum character width (e.g. "4ch") to lock column width */
  minWidth?: string;
  value: string | number;
}

export function RollingValue({
  value,
  minWidth,
  className,
}: RollingValueProps) {
  const display = String(value);
  return (
    <span
      className={cn(styles.rollingWrap, className)}
      style={minWidth ? { minWidth } : undefined}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          animate={{ opacity: 1, y: 0 }}
          className={styles.rollingItem}
          exit={{ opacity: 0, y: -6, transition: I484_TRANSITION_EXIT }}
          initial={{ opacity: 0, y: 6 }}
          key={display}
          transition={I484_SPRING_POP}
        >
          {display}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* --- SpecRow --- */
export interface SpecRowProps {
  /** Animate value changes with RollingValue (default: true for string/number) */
  animateValue?: boolean;
  className?: string;
  label: string;
  minValueWidth?: string;
  unit?: string;
  value: ReactNode;
}

export function SpecRow({
  label,
  value,
  unit,
  animateValue = true,
  minValueWidth,
  className,
}: SpecRowProps) {
  const isPrimitive = typeof value === "string" || typeof value === "number";
  return (
    <div className={cn(styles.row, className)}>
      <dt className={styles.rowLabel}>{label}</dt>
      <dd className={styles.rowValue} style={{ margin: 0 }}>
        {animateValue && isPrimitive ? (
          <RollingValue minWidth={minValueWidth} value={value} />
        ) : (
          value
        )}
        {unit ? <span className={styles.rowUnit}>{unit}</span> : null}
      </dd>
    </div>
  );
}

/* --- SpecGrid --- */
export interface SpecGridProps {
  accent?: I484AccentId;
  children: ReactNode;
  className?: string;
  columns?: 1 | 2 | 3;
}

export function SpecGrid({
  accent,
  columns = 1,
  className,
  children,
}: SpecGridProps) {
  let colClass: string | undefined;
  if (columns === 2) {
    colClass = styles.gridCols2;
  } else if (columns === 3) {
    colClass = styles.gridCols3;
  }

  return (
    <dl
      className={cn(styles.grid, colClass, className)}
      data-i484-accent={accent}
      style={{ margin: 0 }}
    >
      {children}
    </dl>
  );
}
