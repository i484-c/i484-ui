import { AnimatePresence, motion } from "motion/react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { I484_SPRING, I484_TRANSITION_FAST } from "../tokens/motion.ts";
import { cn } from "../utils/cn.ts";
import styles from "./button.module.css";

export type ButtonVariant =
  | "primary"
  | "secondary"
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
  if (variant === "ink-wipe") {
    return (
      <button
        className={cn(styles.btn, styles.inkWipe, styles[size], className)}
        type={type}
        {...props}
      >
        <span className={styles.inkWipeBase}>{children}</span>
        <span aria-hidden="true" className={styles.inkWipeOverlay}>
          {children}
        </span>
      </button>
    );
  }

  return (
    <button
      className={cn(styles.btn, styles[variant], styles[size], className)}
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
 * Signature i484 Morphing Status Button:
 * Smoothly adapts its width while sliding status labels vertically (zero bounce).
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
        <svg
          aria-hidden="true"
          className={styles.checkSvg}
          fill="none"
          height="14"
          viewBox="0 0 14 14"
          width="14"
        >
          <motion.path
            animate={{ pathLength: 1 }}
            d="M2.5 7.3L5.6 10.4L11.5 3.8"
            initial={{ pathLength: 0 }}
            stroke="currentColor"
            strokeLinecap="square"
            strokeWidth="2"
            transition={I484_TRANSITION_FAST}
          />
        </svg>
        {doneLabel}
      </span>
    );
  }

  return (
    <motion.button
      className={cn(
        styles.btn,
        styles.statusBtn,
        status === "done" ? styles.statusDone : styles[variant],
        styles[size],
        className
      )}
      disabled={disabled || status === "loading"}
      layout
      transition={I484_SPRING}
      type={type}
      {...(props as Record<string, unknown>)}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          animate={{ opacity: 1, y: 0 }}
          className={styles.statusLabel}
          exit={{ opacity: 0, y: -8 }}
          initial={{ opacity: 0, y: 8 }}
          key={status}
          transition={I484_TRANSITION_FAST}
        >
          {activeContent}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
