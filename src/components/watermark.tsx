import type { CSSProperties, ReactNode } from "react";

import { cn } from "../utils/cn.ts";

import styles from "./watermark.module.css";

export interface WatermarkProps {
  children?: ReactNode;
  className?: string;
  /** Text color (default: var(--i484-ink)) */
  color?: string;
  /** Text or cycling set of texts repeated across the overlay */
  content: string | readonly string[];
  /** Gap between repeated cells in px (default: 96) */
  gap?: number;
  /** Overlay opacity from 0 to 1 (default: 0.08) */
  opacity?: number;
  /** Rotation in degrees (default: -24) */
  rotate?: number;
  zIndex?: number;
}

const MAX_COLUMNS = 6;
const MAX_ROWS = 8;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function Watermark({
  children,
  className,
  color,
  content,
  gap = 96,
  opacity = 0.08,
  rotate = -24,
  zIndex,
}: WatermarkProps) {
  const safeGap = Number.isFinite(gap) ? Math.max(0, gap) : 96;
  const safeOpacity = Number.isFinite(opacity) ? clamp(opacity, 0, 1) : 0.08;
  const safeRotate = Number.isFinite(rotate) ? rotate : -24;
  const densityGap = Math.max(safeGap, 1);
  const columns = clamp(Math.ceil(640 / densityGap), 2, MAX_COLUMNS);
  const rows = clamp(Math.ceil(480 / densityGap), 2, MAX_ROWS);

  const rawItems: readonly string[] = typeof content === "string" ? [content] : content;
  const items = rawItems.filter((item) => item.length > 0);
  const cellCount = columns * rows;
  const viewWidth = columns * densityGap;
  const viewHeight = rows * densityGap;
  const overlayStyle: CSSProperties = {
    color: color ?? "var(--i484-ink)",
    opacity: safeOpacity,
    zIndex,
    ["--i484-watermark-rotate" as string]: `${safeRotate}deg`,
  };

  return (
    <div className={cn(styles.wrapper, className)}>
      {children}
      <svg
        aria-hidden="true"
        className={styles.overlay}
        data-i484-watermark="true"
        focusable="false"
        preserveAspectRatio="xMidYMid slice"
        style={overlayStyle}
        viewBox={`0 0 ${String(viewWidth)} ${String(viewHeight)}`}
      >
        {Array.from({ length: cellCount }, (_, index) => {
          const text = items.length > 0 ? (items[index % items.length] ?? "") : "";
          const column = index % columns;
          const row = Math.floor(index / columns);
          const cx = (column + 0.5) * densityGap;
          const cy = (row + 0.5) * densityGap;
          return (
            <text
              className={styles.text}
              dominantBaseline="central"
              key={index}
              textAnchor="middle"
              transform={`rotate(${String(safeRotate)} ${String(cx)} ${String(cy)})`}
              x={cx}
              y={cy}
            >
              {text}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
