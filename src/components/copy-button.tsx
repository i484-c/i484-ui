import { Copy } from "@phosphor-icons/react";
import { AnimatePresence, m } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { I484_SPRING_KYUPON, I484_SPRING_POP, I484_TRANSITION_EXIT } from "../tokens/motion.ts";
import { cn } from "../utils/cn.ts";
import type { ButtonSize } from "./button.tsx";
import { Button } from "./button.tsx";
import { useI484T } from "./i18n.tsx";

import styles from "./copy-button.module.css";

/* --- CopyButton (Rigid frame + One-Stroke Check feedback) --- */
export interface CopyButtonProps {
  copiedLabel?: string;
  label?: string;
  onCopied?: (value: string) => void;
  size?: ButtonSize;
  value: string;
}

export function CopyButton({ value, label, copiedLabel, size = "sm", onCopied }: CopyButtonProps) {
  const t = useI484T();
  const resolvedLabel = label ?? t("copy", "コピー");
  const resolvedCopiedLabel = copiedLabel ?? t("copied", "コピー済み");
  const [phase, setPhase] = useState<"idle" | "copied" | "returning">("idle");
  const timerRef = useRef<number | null>(null);
  const returnTimerRef = useRef<number | null>(null);
  const copied = phase === "copied";

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      if (returnTimerRef.current !== null) {
        window.clearTimeout(returnTimerRef.current);
      }
    },
    [],
  );

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Fallback silently if clipboard API is unavailable
    }
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    if (returnTimerRef.current !== null) {
      window.clearTimeout(returnTimerRef.current);
    }
    setPhase("copied");
    onCopied?.(value);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setPhase("returning");
      returnTimerRef.current = window.setTimeout(() => {
        returnTimerRef.current = null;
        setPhase("idle");
      }, 260);
    }, 1500);
  }

  const buttonText = copied ? resolvedCopiedLabel : resolvedLabel;

  return (
    <Button
      className={cn(
        styles.copyBtn,
        copied && styles.copyBtnDone,
        phase === "returning" && styles.copyBtnReturn,
      )}
      onClick={() => void handleCopy()}
      size={size}
      variant="secondary"
    >
      <span className={styles.copySlot}>
        <span aria-hidden="true" className={styles.copySizer}>
          <Copy size={14} weight="bold" />
          <span>{resolvedLabel}</span>
        </span>
        <span aria-hidden="true" className={styles.copySizer}>
          <Copy size={14} weight="bold" />
          <span>{resolvedCopiedLabel}</span>
        </span>
        <AnimatePresence initial={false} mode="popLayout">
          <m.span
            animate={{ opacity: 1, scale: 1 }}
            className={styles.copyActive}
            exit={{ opacity: 0, scale: 0.9, transition: I484_TRANSITION_EXIT }}
            initial={{ opacity: 0, scale: copied ? 0.84 : 0.88 }}
            key={copied ? "copied" : "idle"}
            transition={copied ? I484_SPRING_KYUPON : I484_SPRING_POP}
          >
            {copied ? (
              <svg
                aria-hidden="true"
                className={styles.copyCheckSvg}
                fill="none"
                height="13"
                viewBox="0 0 14 14"
                width="13"
              >
                <path
                  className={styles.copyCheckPath}
                  d="M2.5 7.3L5.6 10.4L11.5 3.8"
                  stroke="currentColor"
                  strokeLinecap="square"
                  strokeWidth="2"
                />
              </svg>
            ) : (
              <Copy aria-hidden="true" size={14} weight="bold" />
            )}
            <span>{buttonText}</span>
          </m.span>
        </AnimatePresence>
      </span>
    </Button>
  );
}
