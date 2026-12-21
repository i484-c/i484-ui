import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";
import { useRef, useState } from "react";

import { cn } from "../utils/cn.ts";
import { useI484Direction, useI484T } from "./i18n.tsx";

import styles from "./resizable.module.css";

export type ResizableSplitDirection = "horizontal" | "vertical";

export interface ResizableSplitProps {
  className?: string;
  /** Initial ratio (0..1) for uncontrolled use (default: 0.5) */
  defaultRatio?: number;
  /** Split axis (default: "horizontal") */
  direction?: ResizableSplitDirection;
  first: ReactNode;
  /** Accessible label for the separator (default: localized "パネルのサイズを変更") */
  handleLabel?: string;
  maxRatio?: number;
  minRatio?: number;
  onRatioChange?: (ratio: number) => void;
  /** Controlled ratio (0..1) */
  ratio?: number;
  second: ReactNode;
}

interface DragState {
  pointerId: number;
  size: number;
  startPosition: number;
  startRatio: number;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) {
    return 0.5;
  }
  return Math.min(1, Math.max(0, value));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function roundRatio(value: number): number {
  return Math.round(value * 10000) / 10000;
}

export function ResizableSplit({
  direction = "horizontal",
  defaultRatio = 0.5,
  ratio,
  onRatioChange,
  minRatio = 0.15,
  maxRatio = 0.85,
  first,
  second,
  handleLabel,
  className,
}: ResizableSplitProps) {
  const t = useI484T();
  const dir = useI484Direction();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);

  const clampedMinInput = clamp01(minRatio);
  const clampedMaxInput = clamp01(maxRatio);
  const min = Math.min(clampedMinInput, clampedMaxInput);
  const max = Math.max(clampedMinInput, clampedMaxInput);

  const controlled = ratio !== undefined;
  const [internalRatio, setInternalRatio] = useState(() => clamp(clamp01(defaultRatio), min, max));
  const currentRatio = clamp(clamp01(controlled ? ratio : internalRatio), min, max);

  function applyRatio(next: number) {
    const clamped = roundRatio(clamp(clamp01(next), min, max));
    if (clamped === currentRatio) {
      return;
    }
    if (!controlled) {
      setInternalRatio(clamped);
    }
    onRatioChange?.(clamped);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (typeof event.button === "number" && event.button !== 0) {
      return;
    }
    const container = containerRef.current;
    if (!container) {
      return;
    }
    const rect = container.getBoundingClientRect();
    const size = direction === "horizontal" ? rect.width : rect.height;
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      size,
      startPosition: direction === "horizontal" ? event.clientX : event.clientY,
      startRatio: currentRatio,
    };
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId || drag.size <= 0) {
      return;
    }
    const position = direction === "horizontal" ? event.clientX : event.clientY;
    let delta = position - drag.startPosition;
    if (direction === "horizontal" && dir === "rtl") {
      delta = -delta;
    }
    applyRatio(drag.startRatio + delta / drag.size);
  }

  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture?.(event.pointerId);
    }
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const step = event.shiftKey ? 0.05 : 0.02;
    let next: number | null = null;

    if (event.key === "Home") {
      next = min;
    } else if (event.key === "End") {
      next = max;
    } else if (direction === "horizontal") {
      const isRtl = dir === "rtl";
      if (event.key === "ArrowRight") {
        next = currentRatio + (isRtl ? -step : step);
      } else if (event.key === "ArrowLeft") {
        next = currentRatio + (isRtl ? step : -step);
      }
    } else if (event.key === "ArrowDown") {
      next = currentRatio + step;
    } else if (event.key === "ArrowUp") {
      next = currentRatio - step;
    }

    if (next === null) {
      return;
    }
    event.preventDefault();
    applyRatio(next);
  }

  const separatorOrientation = direction === "horizontal" ? "vertical" : "horizontal";
  const resolvedHandleLabel = handleLabel ?? t("resizeHandle", "パネルのサイズを変更");
  const splitStyle = {
    "--i484-split-ratio": currentRatio,
  } as CSSProperties;

  return (
    <div
      className={cn(
        styles.split,
        direction === "horizontal" ? styles.horizontal : styles.vertical,
        className,
      )}
      ref={containerRef}
      style={splitStyle}
    >
      <div className={styles.first}>{first}</div>
      <div
        aria-label={resolvedHandleLabel}
        aria-orientation={separatorOrientation}
        aria-valuemax={Math.round(max * 100)}
        aria-valuemin={Math.round(min * 100)}
        aria-valuenow={Math.round(currentRatio * 100)}
        aria-valuetext={`${Math.round(currentRatio * 100)}%`}
        className={styles.separator}
        onKeyDown={handleKeyDown}
        onPointerCancel={endDrag}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- draggable split handle needs a focusable separator with pointer and keyboard handlers
        role="separator"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- separator is a keyboard-focusable resize handle
        tabIndex={0}
      >
        <span aria-hidden="true" className={styles.grip} />
      </div>
      <div className={styles.second}>{second}</div>
    </div>
  );
}
