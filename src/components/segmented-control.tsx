import { motion } from "motion/react";
import type { KeyboardEvent, ReactNode } from "react";
import { useId, useRef } from "react";
import { I484_SPRING_GLIDE } from "../tokens/motion.ts";
import type { I484AccentId } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import styles from "./segmented-control.module.css";

export interface SegmentedControlOption<T extends string = string> {
  badge?: string | number;
  disabled?: boolean;
  icon?: ReactNode;
  label: ReactNode;
  value: T;
}

export interface SegmentedControlProps<T extends string = string> {
  accent?: I484AccentId;
  ariaLabel?: string;
  className?: string;
  fullWidth?: boolean;
  onValueChange: (value: T) => void;
  options: readonly SegmentedControlOption<T>[];
  size?: "sm" | "md";
  value: T;
}

export function SegmentedControl<T extends string = string>({
  options,
  value,
  onValueChange,
  size = "sm",
  fullWidth = false,
  accent,
  ariaLabel,
  className,
}: SegmentedControlProps<T>) {
  const groupId = useId();
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function moveFocus(currentIndex: number, step: 1 | -1) {
    const total = options.length;
    if (total === 0) {
      return;
    }
    for (let offset = 1; offset <= total; offset += 1) {
      const nextIndex = (currentIndex + step * offset + total) % total;
      const candidate = options[nextIndex];
      if (candidate && !candidate.disabled) {
        onValueChange(candidate.value);
        buttonRefs.current[nextIndex]?.focus();
        return;
      }
    }
  }

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      moveFocus(index, 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      moveFocus(index, -1);
    }
  }

  return (
    <fieldset
      aria-label={ariaLabel}
      className={cn(
        styles.root,
        size === "md" ? styles.sizeMd : styles.sizeSm,
        fullWidth && styles.fullWidth,
        className
      )}
      data-i484-accent={accent}
    >
      {options.map((opt, idx) => {
        const isActive = opt.value === value;
        const prevOpt = idx > 0 ? options[idx - 1] : undefined;
        const prevIsActive = prevOpt !== undefined && prevOpt.value === value;
        const hideLeftDivider = idx === 0 || isActive || prevIsActive;

        return (
          <button
            aria-pressed={isActive}
            className={cn(
              styles.option,
              isActive && styles.optionActive,
              hideLeftDivider && styles.noLeftDivider
            )}
            disabled={opt.disabled}
            key={opt.value}
            onClick={() => {
              if (!(opt.disabled || isActive)) {
                onValueChange(opt.value);
              }
            }}
            onKeyDown={(event) => handleKeyDown(event, idx)}
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            tabIndex={isActive ? 0 : -1}
            type="button"
          >
            {isActive ? (
              <motion.span
                aria-hidden="true"
                className={styles.activePill}
                layoutId={`i484-seg-${groupId}`}
                transition={I484_SPRING_GLIDE}
              />
            ) : null}
            <span className={styles.content}>
              {opt.icon ? (
                <span aria-hidden="true" className={styles.icon}>
                  {opt.icon}
                </span>
              ) : null}
              <span className={styles.label}>{opt.label}</span>
              {opt.badge === undefined ? null : (
                <span className={styles.badge}>{opt.badge}</span>
              )}
            </span>
          </button>
        );
      })}
    </fieldset>
  );
}
