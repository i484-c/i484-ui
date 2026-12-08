import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { useEffect, useRef } from "react";
import type { I484AccentId } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import styles from "./art-frame.module.css";

export type ArtFrameFocus =
  | "center"
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | `${number}% ${number}%`;

export type ArtFrameRatio =
  | "auto"
  | "16/9"
  | "16/10"
  | "4/3"
  | "3/2"
  | "1/1"
  | "4/5";

export type ArtFrameMat = "none" | "thin" | "gallery";

export interface ArtFrameProps extends HTMLAttributes<HTMLDivElement> {
  /** Local pigment accent synced to frame hairline and nested SVG art */
  accent?: I484AccentId;
  /** Remove outer border & radius to bleed edge-to-edge inside parent slots */
  bleed?: boolean;
  /** Optional caption shown below the plate */
  caption?: ReactNode;
  /** Media fit behavior (default: "cover"; strictly zero hover zoom) */
  fit?: "cover" | "contain";
  /** Focal point for object-position and responsive inline SVG viewBox cropping */
  focus?: ArtFrameFocus;
  /** Surrounding achromatic mat thickness (0px / 12px / 24px; auto-compresses on narrow containers) */
  mat?: ArtFrameMat;
  /** Monospace plate code displayed beside caption (e.g. "FIG.01") */
  plateCode?: string;
  /** Frame aspect ratio (default: "auto") */
  ratio?: ArtFrameRatio;
}

const FOCUS_COORDS: Record<string, [number, number]> = {
  center: [0.5, 0.5],
  top: [0.5, 0],
  bottom: [0.5, 1],
  left: [0, 0.5],
  right: [1, 0.5],
  "top-left": [0, 0],
  "top-right": [1, 0],
  "bottom-left": [0, 1],
  "bottom-right": [1, 1],
};

const PERCENT_PAIR_RE = /^\s*(?<x>\d+(?:\.\d+)?)%\s+(?<y>\d+(?:\.\d+)?)%\s*$/u;
const VIEWBOX_SPLIT_RE = /[\s,]+/u;

function parseFocusPoint(focus: ArtFrameFocus): {
  cssPosition: string;
  fx: number;
  fy: number;
} {
  const preset = FOCUS_COORDS[focus];
  if (preset) {
    return {
      cssPosition: `${preset[0] * 100}% ${preset[1] * 100}%`,
      fx: preset[0],
      fy: preset[1],
    };
  }
  const match = PERCENT_PAIR_RE.exec(focus);
  if (match?.groups) {
    const px = Math.min(100, Math.max(0, Number(match.groups.x)));
    const py = Math.min(100, Math.max(0, Number(match.groups.y)));
    return {
      cssPosition: `${px}% ${py}%`,
      fx: px / 100,
      fy: py / 100,
    };
  }
  return { cssPosition: "50% 50%", fx: 0.5, fy: 0.5 };
}

function parseViewBox(raw: string): [number, number, number, number] | null {
  const parts = raw.trim().split(VIEWBOX_SPLIT_RE).map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) {
    return null;
  }
  const [x, y, w, h] = parts as [number, number, number, number];
  if (w <= 0 || h <= 0) {
    return null;
  }
  return [x, y, w, h];
}

function syncInlineSvgViewBox(
  viewport: HTMLElement,
  fit: "cover" | "contain",
  fx: number,
  fy: number
) {
  const svg = viewport.querySelector<SVGSVGElement>("svg");
  if (!svg) {
    return;
  }
  let origRaw = svg.dataset.i484OrigViewbox;
  if (!origRaw) {
    const current = svg.getAttribute("viewBox");
    if (!current) {
      return;
    }
    svg.dataset.i484OrigViewbox = current;
    origRaw = current;
  }

  if (fit === "contain") {
    svg.setAttribute("viewBox", origRaw);
    return;
  }

  const parsed = parseViewBox(origRaw);
  if (!parsed) {
    return;
  }
  const [vx, vy, vw, vh] = parsed;
  const rect = viewport.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    return;
  }

  const origAspect = vw / vh;
  const boxAspect = rect.width / rect.height;

  if (Math.abs(origAspect - boxAspect) < 0.01) {
    svg.setAttribute("viewBox", origRaw);
    return;
  }

  if (boxAspect > origAspect) {
    const newH = vw / boxAspect;
    const newY = vy + (vh - newH) * fy;
    svg.setAttribute(
      "viewBox",
      `${vx.toFixed(2)} ${newY.toFixed(2)} ${vw.toFixed(2)} ${newH.toFixed(2)}`
    );
  } else {
    const newW = vh * boxAspect;
    const newX = vx + (vw - newW) * fx;
    svg.setAttribute(
      "viewBox",
      `${newX.toFixed(2)} ${vy.toFixed(2)} ${newW.toFixed(2)} ${vh.toFixed(2)}`
    );
  }
}

export function ArtFrame({
  focus = "center",
  ratio = "auto",
  fit = "cover",
  mat = "none",
  plateCode,
  caption,
  bleed = false,
  accent,
  className,
  style,
  children,
  ...props
}: ArtFrameProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const { cssPosition, fx, fy } = parseFocusPoint(focus);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || typeof ResizeObserver === "undefined") {
      return;
    }
    const update = () => syncInlineSvgViewBox(viewport, fit, fx, fy);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [fit, fx, fy]);

  const frameStyle: CSSProperties = {
    ...style,
    ["--i484-art-focus" as string]: cssPosition,
    ["--i484-art-ratio" as string]: ratio === "auto" ? "auto" : ratio,
  };

  const hasCaption = plateCode !== undefined || caption !== undefined;

  return (
    <div
      className={cn(
        "i484-art-slot",
        styles.frame,
        mat === "thin" && styles.matThin,
        mat === "gallery" && styles.matGallery,
        bleed && styles.bleed,
        className
      )}
      data-i484-accent={accent}
      style={frameStyle}
      {...props}
    >
      <div className={styles.matStage}>
        <div
          className={cn(
            styles.viewport,
            ratio !== "auto" && styles.viewportFixed,
            fit === "contain" ? styles.fitContain : styles.fitCover
          )}
          ref={viewportRef}
        >
          {children}
        </div>
      </div>
      {hasCaption ? (
        <div className={styles.captionBar}>
          {plateCode === undefined ? null : (
            <span className={styles.plateCode}>{plateCode}</span>
          )}
          {caption === undefined ? null : (
            <span className={styles.captionText}>{caption}</span>
          )}
        </div>
      ) : null}
    </div>
  );
}
