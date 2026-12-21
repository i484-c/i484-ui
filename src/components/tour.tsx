import { X } from "@phosphor-icons/react";
import type { CSSProperties, ReactNode } from "react";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";

import { cn } from "../utils/cn.ts";
import { Button, IconButton } from "./button.tsx";
import { useI484T } from "./i18n.tsx";

import styles from "./tour.module.css";

export type TourPlacement = "top" | "bottom" | "left" | "right" | "center";

export interface TourStep {
  target: string;
  title: ReactNode;
  content: ReactNode;
  placement?: TourPlacement;
}

export interface TourProps {
  steps: readonly TourStep[];
  open: boolean;
  current?: number;
  defaultCurrent?: number;
  onCurrentChange?: (index: number) => void;
  onClose?: () => void;
  onFinish?: () => void;
  closeOnEscape?: boolean;
  showSkip?: boolean;
  className?: string;
  ariaLabel?: string;
}

interface Box {
  bottom: number;
  height: number;
  left: number;
  right: number;
  top: number;
  width: number;
}

interface TourLayout {
  card: { left: number; top: number };
  highlight: Box | null;
}

const VIEWPORT_MARGIN = 12;
const TARGET_GAP = 12;
const FALLBACK_CARD_WIDTH = 320;
const FALLBACK_CARD_HEIGHT = 180;

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function clampIndex(value: number, total: number): number {
  if (total <= 0 || !Number.isFinite(value)) {
    return 0;
  }
  return Math.min(total - 1, Math.max(0, Math.trunc(value)));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

function toBox(rect: DOMRect): Box {
  return {
    bottom: rect.bottom,
    height: rect.height,
    left: rect.left,
    right: rect.right,
    top: rect.top,
    width: rect.width,
  };
}

function readTargetBox(target: string): Box | null {
  if (!target) {
    return null;
  }
  let element: Element | null = null;
  try {
    element = document.querySelector(target);
  } catch {
    return null;
  }
  if (!element) {
    return null;
  }
  const rect = element.getBoundingClientRect();
  if (!Number.isFinite(rect.width) || !Number.isFinite(rect.height)) {
    return null;
  }
  if (rect.width <= 0 && rect.height <= 0) {
    return null;
  }
  return toBox(rect);
}

function sameBox(a: Box | null, b: Box | null): boolean {
  if (a === b) {
    return true;
  }
  if (!a || !b) {
    return false;
  }
  return (
    a.top === b.top &&
    a.left === b.left &&
    a.width === b.width &&
    a.height === b.height &&
    a.right === b.right &&
    a.bottom === b.bottom
  );
}

function sameLayout(a: TourLayout | null, b: TourLayout): boolean {
  if (!a) {
    return false;
  }
  return (
    a.card.left === b.card.left && a.card.top === b.card.top && sameBox(a.highlight, b.highlight)
  );
}

function computeLayout(
  target: Box | null,
  placement: TourPlacement,
  viewportWidth: number,
  viewportHeight: number,
  cardWidth: number,
  cardHeight: number,
): TourLayout {
  const maxLeft = Math.max(VIEWPORT_MARGIN, viewportWidth - VIEWPORT_MARGIN - cardWidth);
  const maxTop = Math.max(VIEWPORT_MARGIN, viewportHeight - VIEWPORT_MARGIN - cardHeight);

  if (!target || placement === "center") {
    return {
      card: {
        left: clamp((viewportWidth - cardWidth) / 2, VIEWPORT_MARGIN, maxLeft),
        top: clamp((viewportHeight - cardHeight) / 2, VIEWPORT_MARGIN, maxTop),
      },
      highlight: target,
    };
  }

  let left = target.left + target.width / 2 - cardWidth / 2;
  let top = target.bottom + TARGET_GAP;

  if (placement === "top") {
    top = target.top - TARGET_GAP - cardHeight;
  } else if (placement === "left") {
    left = target.left - TARGET_GAP - cardWidth;
    top = target.top + target.height / 2 - cardHeight / 2;
  } else if (placement === "right") {
    left = target.right + TARGET_GAP;
    top = target.top + target.height / 2 - cardHeight / 2;
  }

  return {
    card: {
      left: clamp(left, VIEWPORT_MARGIN, maxLeft),
      top: clamp(top, VIEWPORT_MARGIN, maxTop),
    },
    highlight: target,
  };
}

/**
 * Multi-step guided overlay anchored to target elements.
 * Renders a non-modal dialog card with a pointer-events-none highlight outline and no scroll lock.
 */
export function Tour({
  steps,
  open,
  current,
  defaultCurrent,
  onCurrentChange,
  onClose,
  onFinish,
  closeOnEscape = true,
  showSkip = true,
  className,
  ariaLabel,
}: TourProps) {
  const t = useI484T();
  const reactId = useId().replace(/:/gu, "");
  const titleId = `i484-tour-title-${reactId}`;
  const contentId = `i484-tour-content-${reactId}`;
  const total = steps.length;

  const [uncontrolledIndex, setUncontrolledIndex] = useState(() =>
    clampIndex(defaultCurrent ?? 0, total),
  );
  const requestedIndex = current ?? uncontrolledIndex;
  const safeIndex = clampIndex(requestedIndex, total);
  const step = total > 0 ? steps[safeIndex] : undefined;

  const cardRef = useRef<HTMLDivElement | null>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const lastFocusedStepRef = useRef<string | null>(null);
  const [layout, setLayout] = useState<TourLayout | null>(null);

  const commitIndex = useCallback(
    (next: number) => {
      if (total <= 0) {
        return;
      }
      const resolved = clampIndex(next, total);
      if (resolved === safeIndex) {
        return;
      }
      if (current === undefined) {
        setUncontrolledIndex(resolved);
      }
      onCurrentChange?.(resolved);
    },
    [current, onCurrentChange, safeIndex, total],
  );

  const goNext = useCallback(() => {
    commitIndex(safeIndex + 1);
  }, [commitIndex, safeIndex]);

  const goPrev = useCallback(() => {
    commitIndex(safeIndex - 1);
  }, [commitIndex, safeIndex]);

  const handleFinish = useCallback(() => {
    onFinish?.();
    onClose?.();
  }, [onClose, onFinish]);

  // Remember the previously focused element while open and restore it on close/unmount.
  useEffect(() => {
    if (!open) {
      return;
    }
    const active = document.activeElement;
    previouslyFocusedRef.current =
      active instanceof HTMLElement && active !== document.body ? active : null;
    return () => {
      const previous = previouslyFocusedRef.current;
      previouslyFocusedRef.current = null;
      if (previous && previous.isConnected && typeof previous.focus === "function") {
        previous.focus({ preventScroll: true });
      }
    };
  }, [open]);

  // Move focus into the card on open and whenever the step changes.
  useEffect(() => {
    if (!open || total <= 0) {
      lastFocusedStepRef.current = null;
      return;
    }
    const focusKey = `${safeIndex}`;
    if (lastFocusedStepRef.current === focusKey) {
      return;
    }
    lastFocusedStepRef.current = focusKey;
    const card = cardRef.current;
    if (card && typeof card.focus === "function") {
      card.focus({ preventScroll: true });
    }
  }, [open, safeIndex, total]);

  const targetSelector = step?.target;
  const placement = step?.placement ?? "bottom";
  const updateLayout = useCallback(() => {
    if (!open || !targetSelector) {
      return;
    }
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 1024;
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 768;
    const targetBox = readTargetBox(targetSelector);
    const cardEl = cardRef.current;
    let cardWidth = 0;
    let cardHeight = 0;
    if (cardEl) {
      const cardRect = cardEl.getBoundingClientRect();
      cardWidth = cardRect.width;
      cardHeight = cardRect.height;
      if (!cardWidth) {
        cardWidth = cardEl.offsetWidth;
      }
      if (!cardHeight) {
        cardHeight = cardEl.offsetHeight;
      }
    }
    if (!cardWidth) {
      cardWidth = FALLBACK_CARD_WIDTH;
    }
    if (!cardHeight) {
      cardHeight = FALLBACK_CARD_HEIGHT;
    }
    const next = computeLayout(
      targetBox,
      placement,
      viewportWidth,
      viewportHeight,
      Math.min(cardWidth, Math.max(0, viewportWidth - VIEWPORT_MARGIN * 2)),
      Math.min(cardHeight, Math.max(0, viewportHeight - VIEWPORT_MARGIN * 2)),
    );
    setLayout((previous) => (sameLayout(previous, next) ? previous : next));
  }, [open, placement, targetSelector]);

  useIsomorphicLayoutEffect(() => {
    if (!open || total <= 0) {
      return;
    }
    updateLayout();
    window.addEventListener("resize", updateLayout);
    window.addEventListener("scroll", updateLayout, { capture: true, passive: true });
    return () => {
      window.removeEventListener("resize", updateLayout);
      window.removeEventListener("scroll", updateLayout, { capture: true });
    };
  }, [open, safeIndex, total, updateLayout]);

  useEffect(() => {
    if (!open || total <= 0) {
      return;
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }
      if (event.key === "Escape") {
        if (closeOnEscape) {
          event.preventDefault();
          onClose?.();
        }
        return;
      }
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") {
        return;
      }
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest("input, textarea, select, [contenteditable='true']")
      ) {
        return;
      }
      event.preventDefault();
      if (event.key === "ArrowRight") {
        goNext();
      } else {
        goPrev();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeOnEscape, goNext, goPrev, onClose, open, total]);

  if (!open || total <= 0 || !step) {
    return null;
  }

  const highlightStyle: CSSProperties | undefined = layout?.highlight
    ? {
        height: `${layout.highlight.height}px`,
        left: `${layout.highlight.left}px`,
        top: `${layout.highlight.top}px`,
        width: `${layout.highlight.width}px`,
      }
    : undefined;
  const cardStyle: CSSProperties = layout
    ? { left: `${layout.card.left}px`, top: `${layout.card.top}px` }
    : { left: `${VIEWPORT_MARGIN}px`, top: `${VIEWPORT_MARGIN}px`, visibility: "hidden" };

  const previousLabel = t("previous", "前へ");
  const skipLabel = t("skip", "スキップ");
  const nextLabel = t("next", "次へ");
  const finishLabel = t("finish", "完了");
  const closeLabel = t("close", "閉じる");
  const progressLabel = t("stepProgress", "{current} / {total}", {
    current: safeIndex + 1,
    total,
  });
  const isFirst = safeIndex <= 0;
  const isLast = safeIndex >= total - 1;

  return (
    <>
      {highlightStyle ? (
        <div
          aria-hidden="true"
          className={styles.highlight}
          data-i484-tour-highlight="true"
          style={highlightStyle}
        />
      ) : null}
      <div
        aria-describedby={contentId}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabel ? undefined : titleId}
        aria-modal="false"
        className={cn(styles.card, className)}
        data-i484-tour-card="true"
        ref={cardRef}
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- non-modal guided overlay card; native <dialog> would introduce modal/top-layer behavior and a default backdrop
        role="dialog"
        style={cardStyle}
        tabIndex={-1}
      >
        <div className={styles.header}>
          <h2 className={styles.title} id={titleId}>
            {step.title}
          </h2>
          <IconButton
            aria-label={closeLabel}
            className={styles.closeBtn}
            onClick={() => onClose?.()}
            size="sm"
            variant="ghost"
          >
            <X aria-hidden="true" size={15} weight="bold" />
          </IconButton>
        </div>
        <div className={styles.content} id={contentId}>
          {step.content}
        </div>
        <div className={styles.footer}>
          <span className={styles.counter}>{progressLabel}</span>
          <div className={styles.actions}>
            {showSkip ? (
              <Button onClick={() => onClose?.()} size="sm" variant="ghost">
                {skipLabel}
              </Button>
            ) : null}
            <Button disabled={isFirst} onClick={goPrev} size="sm" variant="ghost">
              {previousLabel}
            </Button>
            {isLast ? (
              <Button onClick={handleFinish} size="sm" variant="primary">
                {finishLabel}
              </Button>
            ) : (
              <Button onClick={goNext} size="sm" variant="primary">
                {nextLabel}
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
