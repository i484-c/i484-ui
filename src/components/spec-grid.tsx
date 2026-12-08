import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { useState } from "react";
import { I484_SPRING_GLIDE, I484_TRANSITION_EXIT } from "../tokens/motion.ts";
import type { I484AccentId } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import styles from "./spec-grid.module.css";

/* --- RollingValue (Per-Digit Vertical Glide Roll, Zero Jitter) --- */
export interface RollingValueProps {
  className?: string;
  /** Roll up when increasing, down when decreasing (default: false) */
  directional?: boolean;
  /** Optional minimum character width (e.g. "4ch") to lock column width */
  minWidth?: string;
  prefix?: string;
  suffix?: string;
  value: string | number;
}

function parseNumeric(value: string | number): number | null {
  if (typeof value === "number") {
    return Number.isNaN(value) ? null : value;
  }
  const cleaned = value.replace(/,/gu, "").trim();
  if (!cleaned) {
    return null;
  }
  const parsed = Number(cleaned);
  return Number.isNaN(parsed) ? null : parsed;
}

export function RollingValue({
  value,
  prefix,
  suffix,
  directional = false,
  minWidth,
  className,
}: RollingValueProps) {
  const numericVal = parseNumeric(value);
  const [track, setTrack] = useState<{ dir: 1 | -1; prev: number | null }>({
    dir: 1,
    prev: numericVal,
  });

  if (directional && numericVal !== null && track.prev !== numericVal) {
    const nextDir: 1 | -1 =
      track.prev !== null && numericVal < track.prev ? -1 : 1;
    setTrack({ dir: nextDir, prev: numericVal });
  }

  const dir: 1 | -1 = directional ? track.dir : 1;
  const display = String(value);
  const chars = Array.from(display);

  return (
    <span
      className={cn(styles.rollingWrap, className)}
      style={minWidth ? { minWidth } : undefined}
    >
      {prefix ? <span className={styles.rollingAffix}>{prefix}</span> : null}
      <span className={styles.rollingDigits}>
        {chars.map((ch, idx) => {
          const slotIndex = chars.length - 1 - idx;
          return (
            <span className={styles.rollingSlot} key={`slot-${slotIndex}`}>
              <AnimatePresence custom={dir} initial={false} mode="popLayout">
                <motion.span
                  animate={{ opacity: 1, y: "0%" }}
                  className={styles.rollingChar}
                  exit={{
                    opacity: 0,
                    y: dir > 0 ? "-100%" : "100%",
                    transition: I484_TRANSITION_EXIT,
                  }}
                  initial={{
                    opacity: 0,
                    y: dir > 0 ? "100%" : "-100%",
                  }}
                  key={`${slotIndex}-${ch}`}
                  transition={I484_SPRING_GLIDE}
                >
                  {ch}
                </motion.span>
              </AnimatePresence>
            </span>
          );
        })}
      </span>
      {suffix ? <span className={styles.rollingAffix}>{suffix}</span> : null}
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
export type SpecGridDeltaTone = "neutral" | "positive" | "negative" | "accent";

export interface SpecGridDelta {
  label: string;
  tone?: SpecGridDeltaTone;
}

export interface SpecGridItem {
  accent?: I484AccentId;
  code?: string;
  delta?: SpecGridDelta;
  key: string;
  label: ReactNode;
  mono?: boolean;
  rolling?: boolean;
  value: ReactNode;
}

export interface SpecGridProps {
  accent?: I484AccentId;
  children?: ReactNode;
  className?: string;
  columns?: 1 | 2 | 3 | 4;
  items?: readonly SpecGridItem[];
}

function getColumnClass(columns: 1 | 2 | 3 | 4): string | undefined {
  switch (columns) {
    case 2:
      return styles.gridCols2;
    case 3:
      return styles.gridCols3;
    case 4:
      return styles.gridCols4;
    default:
      return undefined;
  }
}

export function SpecGrid({
  accent,
  columns,
  items,
  className,
  children,
}: SpecGridProps) {
  const resolvedColumns = columns ?? (items ? 3 : 1);
  const colClass = getColumnClass(resolvedColumns);

  if (items) {
    return (
      <dl
        className={cn(styles.grid, styles.gridItems, colClass, className)}
        data-i484-accent={accent}
        style={{ margin: 0 }}
      >
        {items.map((item) => {
          const isPrimitive =
            typeof item.value === "string" || typeof item.value === "number";
          const useMono = item.mono ?? isPrimitive;
          const useRolling = item.rolling !== false && isPrimitive;
          const deltaTone = item.delta?.tone ?? "neutral";

          return (
            <div
              className={styles.itemCell}
              data-i484-accent={item.accent}
              key={item.key}
            >
              <dt className={styles.itemHeader}>
                {item.code ? (
                  <span className={styles.itemCode}>{item.code}</span>
                ) : null}
                <span className={styles.itemLabel}>{item.label}</span>
              </dt>
              <dd
                className={cn(
                  styles.itemValueRow,
                  useMono && styles.itemValueMono
                )}
                style={{ margin: 0 }}
              >
                <span className={styles.itemValue}>
                  {useRolling ? (
                    <RollingValue
                      directional
                      value={item.value as string | number}
                    />
                  ) : (
                    item.value
                  )}
                </span>
                {item.delta ? (
                  <span
                    className={cn(
                      styles.itemDelta,
                      styles[`delta_${deltaTone}`]
                    )}
                  >
                    {item.delta.label}
                  </span>
                ) : null}
              </dd>
            </div>
          );
        })}
      </dl>
    );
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
