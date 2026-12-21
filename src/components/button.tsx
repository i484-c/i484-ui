import { Check } from "@phosphor-icons/react";
import type { Transition } from "motion/react";
import { AnimatePresence, m } from "motion/react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

import {
  I484_SPRING_KYUPON,
  I484_SPRING_POP,
  I484_TRANSITION_EXIT,
  I484_TRANSITION_FAST,
} from "../tokens/motion.ts";
import { cn } from "../utils/cn.ts";
import { useI484T } from "./i18n.tsx";

import styles from "./button.module.css";

export type ButtonVariant = "primary" | "secondary" | "soft" | "ghost" | "danger" | "ink-wipe";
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
      className={cn(styles.btn, styles[resolvedVariant], styles[size], className)}
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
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
      className={cn(styles.btn, styles.iconOnly, styles[variant], styles[size], className)}
      type={type}
      {...props}
    />
  );
}

export interface PororonLoaderProps {
  className?: string;
  label?: string;
  size?: "sm" | "md" | "lg";
}

/**
 * 3 rounded-cube grains cascading in a crisp ポロロン wave (replaces generic spinners).
 */
export function PororonLoader({ size = "md", label, className }: PororonLoaderProps) {
  const loaderClass = cn(
    styles.pororonLoader,
    size === "sm" && styles.pororonLoaderSm,
    size === "lg" && styles.pororonLoaderLg,
    className,
  );
  const grains = (
    <>
      <span className={styles.pororonGrain} style={{ ["--i484-i" as string]: 0 }} />
      <span className={styles.pororonGrain} style={{ ["--i484-i" as string]: 1 }} />
      <span className={styles.pororonGrain} style={{ ["--i484-i" as string]: 2 }} />
    </>
  );

  if (label) {
    return (
      <output aria-label={label} className={loaderClass}>
        {grains}
      </output>
    );
  }

  return (
    <span aria-hidden="true" className={loaderClass}>
      {grains}
    </span>
  );
}

export type StatusButtonState = "idle" | "loading" | "done";

export interface StatusButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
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
  loadingLabel,
  doneLabel,
  variant = "primary",
  size = "md",
  className,
  type = "button",
  disabled,
  ...props
}: StatusButtonProps) {
  const t = useI484T();
  const resolvedLoadingLabel = loadingLabel ?? t("loading", "処理中...");
  const resolvedDoneLabel = doneLabel ?? t("done", "完了");
  let activeContent: ReactNode = idleLabel;
  if (status === "loading") {
    activeContent = (
      <span className={styles.statusInner}>
        <PororonLoader size="sm" />
        {resolvedLoadingLabel}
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
        {resolvedDoneLabel}
      </span>
    );
  }

  let statusTransition: Transition = I484_TRANSITION_FAST;
  if (status === "done") {
    statusTransition = I484_SPRING_KYUPON;
  } else if (status === "idle") {
    statusTransition = I484_SPRING_POP;
  }

  return (
    <button
      className={cn(
        styles.btn,
        styles.statusBtn,
        styles[variant],
        styles[size],
        status === "done" && styles.statusDoneActive,
        className,
      )}
      disabled={disabled || status === "loading"}
      type={type}
      {...props}
      aria-busy={status === "loading" ? true : props["aria-busy"]}
    >
      <span className={styles.statusSlot}>
        <span aria-hidden="true" className={styles.statusSizer}>
          {idleLabel}
        </span>
        <span aria-hidden="true" className={styles.statusSizer}>
          <span className={styles.statusInner}>
            <PororonLoader size="sm" />
            {resolvedLoadingLabel}
          </span>
        </span>
        <span aria-hidden="true" className={styles.statusSizer}>
          <span className={styles.statusInner}>
            <span className={styles.checkSpacer} />
            {resolvedDoneLabel}
          </span>
        </span>
        <AnimatePresence initial={false} mode="popLayout">
          <m.span
            animate={{ opacity: 1, scale: 1 }}
            className={styles.statusLabel}
            exit={{ opacity: 0, scale: 0.9, transition: I484_TRANSITION_EXIT }}
            initial={{ opacity: 0, scale: status === "loading" ? 0.94 : 0.86 }}
            key={status}
            transition={statusTransition}
          >
            {activeContent}
          </m.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
