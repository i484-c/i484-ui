import { Check } from "@phosphor-icons/react";
import { AnimatePresence, m } from "motion/react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import {
  I484_SPRING_KYUPON,
  I484_TRANSITION_EXIT,
  I484_TRANSITION_FAST,
} from "../tokens/motion.ts";
import { cn } from "../utils/cn.ts";
import styles from "./button.module.css";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "soft"
  | "ghost"
  | "danger"
  | "ink-wipe";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  size?: ButtonSize;
  variant?: ButtonVariant;
}

export function Button({
  variant = "secondary",
  size = "md",
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  const resolvedVariant = variant === "ink-wipe" ? "primary" : variant;

  return (
    <button
      className={cn(
        styles.btn,
        styles[resolvedVariant],
        styles[size],
        className
      )}
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}

export interface IconButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  "aria-label": string;
  size?: ButtonSize;
  variant?: Exclude<ButtonVariant, "ink-wipe">;
}

export function IconButton({
  variant = "secondary",
  size = "md",
  className,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      className={cn(
        styles.btn,
        styles.iconOnly,
        styles[variant],
        styles[size],
        className
      )}
      type={type}
      {...props}
    />
  );
}

export type StatusButtonState = "idle" | "loading" | "done";

export interface StatusButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  doneLabel?: ReactNode;
  idleLabel: ReactNode;
  loadingLabel?: ReactNode;
  size?: ButtonSize;
  status: StatusButtonState;
  variant?: Exclude<ButtonVariant, "ink-wipe">;
}

/**
 * Fixed-width Status Button:
 * Width stays locked to the widest label; state flips cleanly with dense elasticity on done.
 */
export function StatusButton({
  status,
  idleLabel,
  loadingLabel = "処理中...",
  doneLabel = "完了",
  variant = "primary",
  size = "md",
  className,
  type = "button",
  disabled,
  ...props
}: StatusButtonProps) {
  let activeContent: ReactNode = idleLabel;
  if (status === "loading") {
    activeContent = (
      <span className={styles.statusInner}>
        <span aria-hidden="true" className={styles.spinner} />
        {loadingLabel}
      </span>
    );
  } else if (status === "done") {
    activeContent = (
      <span className={styles.statusInner}>
        <m.span
          animate={{ opacity: 1, scale: 1 }}
          aria-hidden="true"
          className={styles.checkWrap}
          initial={{ opacity: 0, scale: 0.64 }}
          transition={I484_SPRING_KYUPON}
        >
          <Check size={14} weight="bold" />
        </m.span>
        {doneLabel}
      </span>
    );
  }

  return (
    <button
      className={cn(
        styles.btn,
        styles.statusBtn,
        styles[variant],
        styles[size],
        status === "done" && styles.statusDoneActive,
        className
      )}
      disabled={disabled || status === "loading"}
      type={type}
      {...props}
    >
      <span className={styles.statusSlot}>
        <span aria-hidden="true" className={styles.statusSizer}>
          {idleLabel}
        </span>
        <span aria-hidden="true" className={styles.statusSizer}>
          <span className={styles.statusInner}>
            <span className={styles.spinner} />
            {loadingLabel}
          </span>
        </span>
        <span aria-hidden="true" className={styles.statusSizer}>
          <span className={styles.statusInner}>
            <span className={styles.checkSpacer} />
            {doneLabel}
          </span>
        </span>
        <AnimatePresence initial={false} mode="popLayout">
          <m.span
            animate={{ opacity: 1, scale: 1 }}
            className={styles.statusLabel}
            exit={{ opacity: 0, scale: 0.92, transition: I484_TRANSITION_EXIT }}
            initial={{ opacity: 0, scale: status === "done" ? 0.86 : 0.94 }}
            key={status}
            transition={
              status === "done" ? I484_SPRING_KYUPON : I484_TRANSITION_FAST
            }
          >
            {activeContent}
          </m.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
