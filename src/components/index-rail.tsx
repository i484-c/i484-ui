import { m } from "motion/react";
import { useId } from "react";

import { I484_SPRING_GLIDE, I484_SPRING_POP } from "../tokens/motion.ts";
import type { I484AccentId } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import { useI484T } from "./i18n.tsx";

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
  ariaLabel,
  className,
}: IndexRailProps) {
  const t = useI484T();
  const railId = useId();

  return (
    <nav
      aria-label={ariaLabel ?? t("sectionSwitch", "セクション切替")}
      className={cn(styles.rail, orientation === "vertical" && styles.railVertical, className)}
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
              <m.span
                aria-hidden="true"
                className={styles.activeBand}
                layoutId={`index-rail-${railId}`}
                transition={I484_SPRING_GLIDE}
              />
            ) : null}
            <m.span
              animate={active ? { scale: [0.88, 1] } : { scale: 1 }}
              className={styles.itemCode}
              key={`${item.id}-${active ? "on" : "off"}`}
              transition={I484_SPRING_POP}
            >
              {code}
            </m.span>
            <span className={styles.itemLabel}>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
