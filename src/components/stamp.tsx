import { motion } from "motion/react";
import type { ReactNode } from "react";
import { I484_SPRING_POP } from "../tokens/motion.ts";
import type { I484AccentId } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import styles from "./stamp.module.css";

export type StampTone =
  | "accent"
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "ink";

export interface StampProps {
  accent?: I484AccentId;
  /** Play crisp 1.35 -> 1 Pop landing animation on mount/change (default: true) */
  animate?: boolean;
  children?: ReactNode;
  className?: string;
  /** Optional short index/code cell before label (e.g. "01", "OK") */
  code?: string;
  /** Shorthand label content (falls back to children when omitted) */
  label?: ReactNode;
  /** Optional tilt angle in degrees (default: 0, e.g. -2) */
  rotate?: number;
  tone?: StampTone;
}

export function Stamp({
  code,
  label,
  children,
  tone = "accent",
  rotate = 0,
  animate = true,
  accent,
  className,
}: StampProps) {
  const body = label ?? children;
  const bodyKey =
    typeof body === "string" || typeof body === "number" ? String(body) : "";
  const keyVal = `${tone}-${code ?? ""}-${bodyKey}`;

  return (
    <motion.span
      animate={{ opacity: 1, rotate, scale: 1 }}
      className={cn(styles.stamp, styles[`tone_${tone}`], className)}
      data-i484-accent={accent}
      initial={animate ? { opacity: 0, rotate, scale: 1.35 } : false}
      key={animate ? keyVal : undefined}
      transition={I484_SPRING_POP}
    >
      <span className={styles.inner}>
        {code ? <span className={styles.code}>{code}</span> : null}
        {body !== undefined && body !== null ? (
          <span className={styles.label}>{body}</span>
        ) : null}
      </span>
    </motion.span>
  );
}
