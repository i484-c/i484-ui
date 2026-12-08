import { motion } from "motion/react";
import { useId } from "react";
import { I484_SPRING_GLIDE, I484_SPRING_POP } from "../tokens/motion.ts";
import type { I484AccentId } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import styles from "./index-rail.module.css";

export interface IndexRailItem {
  accent?: I484AccentId;
  code?: string;
  id: string;
  label: string;
}

export interface IndexRailProps {
  ariaLabel?: string;
  className?: string;
  items: readonly IndexRailItem[];
  onChange: (id: string) => void;
  orientation?: "horizontal" | "vertical";
  value: string;
}

export function IndexRail({
  items,
  value,
  onChange,
  orientation = "horizontal",
  ariaLabel = "セクション切替",
  className,
}: IndexRailProps) {
  const railId = useId();

  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        styles.rail,
        orientation === "vertical" && styles.railVertical,
        className
      )}
    >
      {items.map((item, idx) => {
        const active = item.id === value;
        const code = item.code ?? String(idx + 1).padStart(2, "0");
        return (
          <button
            aria-current={active ? "page" : undefined}
            className={cn(styles.item, active && styles.itemActive)}
            data-i484-accent={item.accent}
            key={item.id}
            onClick={() => onChange(item.id)}
            type="button"
          >
            {active ? (
              <motion.span
                aria-hidden="true"
                className={styles.activeBand}
                layoutId={`index-rail-${railId}`}
                transition={I484_SPRING_GLIDE}
              />
            ) : null}
            <motion.span
              animate={active ? { scale: [0.88, 1] } : { scale: 1 }}
              className={styles.itemCode}
              key={`${item.id}-${active ? "on" : "off"}`}
              transition={I484_SPRING_POP}
            >
              {code}
            </motion.span>
            <span className={styles.itemLabel}>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
