import { ArrowUp } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";

import { cn } from "../utils/cn.ts";
import { useI484T } from "./i18n.tsx";

import styles from "./back-top.module.css";

export interface BackTopProps {
  children?: ReactNode;
  className?: string;
  label?: string;
  onClick?: () => void;
  /** Scrollable element to track; defaults to the window when omitted or null */
  scrollContainer?: HTMLElement | null;
  /** Scroll distance in px required before the button appears (default: 400) */
  threshold?: number;
}

function readScrollTop(container: HTMLElement | null): number {
  if (container) {
    return container.scrollTop;
  }
  return window.scrollY ?? 0;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  if (
    typeof document !== "undefined" &&
    document.documentElement.getAttribute("data-i484-reduced-motion") === "true"
  ) {
    return true;
  }
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function scrollTargetToTop(container: HTMLElement | null, behavior: ScrollBehavior) {
  if (!container) {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  if (typeof container.scrollTo === "function") {
    container.scrollTo({ top: 0, behavior });
    return;
  }
  container.scrollTop = 0;
}

export function BackTop({
  children,
  className,
  label,
  onClick,
  scrollContainer,
  threshold = 400,
}: BackTopProps) {
  const t = useI484T();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const container = scrollContainer ?? null;
    const update = () => {
      setVisible(readScrollTop(container) > threshold);
    };
    update();
    if (!container) {
      window.addEventListener("scroll", update, { passive: true });
      return () => {
        window.removeEventListener("scroll", update);
      };
    }
    container.addEventListener("scroll", update, { passive: true });
    return () => {
      container.removeEventListener("scroll", update);
    };
  }, [scrollContainer, threshold]);

  if (!visible) {
    return null;
  }

  const resolvedLabel = label ?? t("backToTop", "ページの先頭へ戻る");

  function handleClick() {
    onClick?.();
    const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";
    scrollTargetToTop(scrollContainer ?? null, behavior);
  }

  return (
    <button
      aria-label={resolvedLabel}
      className={cn(styles.backTop, className)}
      onClick={handleClick}
      type="button"
    >
      <ArrowUp aria-hidden="true" size={18} weight="bold" />
      {children !== undefined && children !== null ? (
        <span className={styles.label}>{children}</span>
      ) : null}
    </button>
  );
}
