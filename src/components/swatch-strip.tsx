import { m } from "motion/react";
import type { KeyboardEvent, MouseEvent } from "react";
import { useId, useMemo, useRef } from "react";

import { I484_SPRING_GLIDE } from "../tokens/motion.ts";
import type { I484AccentDef, I484AccentId } from "../tokens/palette.ts";
import { I484_PALETTE } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import { useI484T } from "./i18n.tsx";

import styles from "./swatch-strip.module.css";

export interface SwatchStripProps {
  accents?: readonly I484AccentId[];
  ariaLabel?: string;
  className?: string;
  onValueChange: (accent: I484AccentId, event?: MouseEvent<HTMLButtonElement>) => void;
  showActiveName?: boolean;
  size?: "sm" | "md";
  value: I484AccentId;
}

export function SwatchStrip({
  value,
  onValueChange,
  accents,
  showActiveName = true,
  size = "md",
  ariaLabel,
  className,
}: SwatchStripProps) {
  const t = useI484T();
  const stripId = useId();
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const items = useMemo<readonly I484AccentDef[]>(() => {
    if (!accents || accents.length === 0) {
      return I484_PALETTE;
    }
    const map = new Map(I484_PALETTE.map((def) => [def.id, def]));
    const picked: I484AccentDef[] = [];
    for (const id of accents) {
      const found = map.get(id);
      if (found) {
        picked.push(found);
      }
    }
    return picked;
  }, [accents]);

  const activeDef =
    items.find((item) => item.id === value) ??
    I484_PALETTE.find((item) => item.id === value) ??
    items[0];

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (items.length === 0) {
      return;
    }
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      nextIndex = (index + 1) % items.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      nextIndex = (index - 1 + items.length) % items.length;
    }
    if (nextIndex !== null) {
      const nextItem = items[nextIndex];
      if (nextItem) {
        onValueChange(nextItem.id);
        btnRefs.current[nextIndex]?.focus();
      }
    }
  }

  return (
    <div className={cn(styles.wrap, size === "sm" ? styles.sizeSm : styles.sizeMd, className)}>
      <fieldset
        aria-label={ariaLabel ?? t("swatchStripAria", "和顔料パレット")}
        className={styles.strip}
      >
        {items.map((item, idx) => {
          const isActive = item.id === value;
          return (
            <button
              aria-label={`${item.name} (${item.hex})`}
              aria-pressed={isActive}
              className={cn(styles.swatch, isActive && styles.swatchActive)}
              key={item.id}
              onClick={(event) => onValueChange(item.id, event)}
              onKeyDown={(event) => handleKeyDown(event, idx)}
              ref={(el) => {
                btnRefs.current[idx] = el;
              }}
              style={{
                backgroundColor: item.hex,
                color: item.ink,
              }}
              tabIndex={isActive ? 0 : -1}
              title={`${item.name} ${item.hex}`}
              type="button"
            >
              {isActive ? (
                <m.span
                  aria-hidden="true"
                  className={styles.activeRing}
                  layoutId={`i484-swatch-ring-${stripId}`}
                  transition={I484_SPRING_GLIDE}
                />
              ) : null}
            </button>
          );
        })}
      </fieldset>
      {showActiveName && activeDef ? (
        <div className={styles.infoCell}>
          <span
            aria-hidden="true"
            className={styles.infoChip}
            style={{ backgroundColor: activeDef.hex }}
          />
          <span className={styles.infoName}>{activeDef.name}</span>
          <span className={styles.infoHex}>{activeDef.hex}</span>
        </div>
      ) : null}
    </div>
  );
}
