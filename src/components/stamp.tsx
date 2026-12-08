import { motion } from "motion/react";
import type { ReactNode } from "react";
import { I484_SPRING_POP, I484_VARIANTS } from "../tokens/motion.ts";
import type { I484AccentId } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import styles from "./stamp.module.css";

export type StampTone = "accent" | "neutral" | "success" | "warning" | "danger";

export interface StampProps {
  accent?: I484AccentId;
  children: ReactNode;
  className?: string;
  tone?: StampTone;
}

export function Stamp({
  children,
  tone = "accent",
  accent,
  className,
}: StampProps) {
  const keyVal =
    typeof children === "string" || typeof children === "number"
      ? `${tone}-${children}`
      : tone;

  return (
    <motion.span
      animate="animate"
      className={cn(styles.stamp, styles[`tone_${tone}`], className)}
      data-i484-accent={accent}
      initial="initial"
      key={keyVal}
      transition={I484_SPRING_POP}
      variants={I484_VARIANTS.popSnap}
    >
      {children}
    </motion.span>
  );
}
