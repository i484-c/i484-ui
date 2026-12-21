import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import type { CSSProperties, HTMLAttributeReferrerPolicy, HTMLAttributes, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import type { I484AccentId } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import { useI484T } from "./i18n.tsx";

import styles from "./slide-stage.module.css";

/* --- SlideEmbed (P3 Framed Iframe + FULLSCREEN ↗) --- */
export type SlideEmbedRatio = "16/9" | "4/3";

export interface SlideEmbedProps extends HTMLAttributes<HTMLDivElement> {
  /** Local pigment accent for the P3 package frame */
  accent?: I484AccentId;
  /** Enable fullscreen button & iframe allowFullScreen (default: true) */
  allowFullscreen?: boolean;
  /** Left index cell code in the slim top band (default: "SL") */
  index?: string;
  /** Optional 1-based initial slide number appended as hash when not present */
  initialSlide?: number;
  /** Embed aspect ratio (default: "16/9") */
  ratio?: SlideEmbedRatio;
  /** Slide deck URL (http/https or relative path only; javascript:/data: are rejected) */
  src: string;
  /** Iframe sandbox tokens. Defaults to a safe profile without allow-same-origin. */
  sandbox?: string;
  /** Referrer policy for the embedded iframe (default: "no-referrer") */
  referrerPolicy?: HTMLAttributeReferrerPolicy;
  /** Accessible title & top band label */
  title: string;
  /** Optional total slide count shown in top band metadata */
  totalSlides?: number;
}

const DEFAULT_EMBED_SANDBOX = "allow-scripts allow-presentation allow-popups allow-forms";
const EMBED_LOAD_TIMEOUT_MS = 8000;
type EmbedLoadStatus = "loading" | "loaded" | "error";

function isSafeEmbedSrc(src: string): boolean {
  const value = src.trim();
  if (!value) {
    return false;
  }
  // Reject control characters that could disguise a URL scheme.
  for (const char of value) {
    const code = char.charCodeAt(0);
    if (code <= 0x1f || code === 0x7f) {
      return false;
    }
  }
  // Backslashes are normalized to slashes by browsers and can smuggle cross-origin hosts.
  if (value.includes("\\")) {
    return false;
  }
  // Protocol-relative URLs are ambiguous; require an explicit http(s):// URL or relative path.
  if (value.startsWith("//")) {
    return false;
  }
  const schemeMatch = value.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/u);
  if (schemeMatch) {
    const scheme = schemeMatch[1]?.toLowerCase();
    if (scheme !== "http" && scheme !== "https") {
      return false;
    }
    const remainder = value.slice(schemeMatch[0].length);
    return remainder.startsWith("//") && /^\/\/[^/?#\s]+/u.test(remainder);
  }
  return true;
}

function buildSlideSrc(src: string, initialSlide?: number): string {
  if (initialSlide === undefined || src.includes("#")) {
    return src;
  }
  return `${src}#${initialSlide}`;
}

export function SlideEmbed({
  src,
  title,
  index = "SL",
  initialSlide,
  totalSlides,
  ratio = "16/9",
  allowFullscreen = true,
  accent,
  className,
  sandbox = DEFAULT_EMBED_SANDBOX,
  referrerPolicy = "no-referrer",
  ...props
}: SlideEmbedProps) {
  const t = useI484T();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const safeSrc = isSafeEmbedSrc(src) ? src : null;
  const resolvedSrc = safeSrc ? buildSlideSrc(safeSrc, initialSlide) : null;
  const [reloadKey, setReloadKey] = useState(0);
  const loadKey = `${resolvedSrc ?? ""}::${reloadKey}`;
  const [loadState, setLoadState] = useState<{ key: string; status: EmbedLoadStatus }>(() => ({
    key: loadKey,
    status: "loading",
  }));
  const loadStatus: EmbedLoadStatus =
    resolvedSrc && loadState.key === loadKey ? loadState.status : "loading";

  useEffect(() => {
    if (!resolvedSrc || loadStatus !== "loading") {
      return;
    }
    const iframe = iframeRef.current;
    const handleLoad = () => {
      setLoadState({ key: loadKey, status: "loaded" });
    };
    const handleError = () => {
      setLoadState({ key: loadKey, status: "error" });
    };
    iframe?.addEventListener("load", handleLoad);
    iframe?.addEventListener("error", handleError);
    const timer = window.setTimeout(() => {
      setLoadState({ key: loadKey, status: "error" });
    }, EMBED_LOAD_TIMEOUT_MS);
    return () => {
      iframe?.removeEventListener("load", handleLoad);
      iframe?.removeEventListener("error", handleError);
      window.clearTimeout(timer);
    };
  }, [loadKey, loadStatus, resolvedSrc]);

  const handleRetry = useCallback(() => {
    setReloadKey((key) => key + 1);
  }, []);

  const handleFullscreen = useCallback(() => {
    if (!resolvedSrc) {
      return;
    }
    const stage = stageRef.current;
    if (stage && typeof stage.requestFullscreen === "function") {
      stage.requestFullscreen().catch(() => {
        window.open(resolvedSrc, "_blank", "noopener,noreferrer");
      });
      return;
    }
    window.open(resolvedSrc, "_blank", "noopener,noreferrer");
  }, [resolvedSrc]);

  const slideMeta =
    totalSlides === undefined
      ? undefined
      : `${String(initialSlide ?? 1).padStart(2, "0")} / ${String(totalSlides).padStart(2, "0")}`;

  return (
    <div className={cn(styles.embed, className)} data-i484-accent={accent} {...props}>
      <div className={styles.embedBand}>
        <span aria-hidden="true" className={styles.embedBandCell}>
          {index}
        </span>
        <div className={styles.embedBandMain}>
          <span className={styles.embedTitle}>{title}</span>
          {slideMeta ? <span className={styles.embedMeta}>{slideMeta}</span> : null}
        </div>
      </div>

      <div
        className={cn(styles.embedStage, ratio === "4/3" ? styles.ratio43 : styles.ratio169)}
        ref={stageRef}
      >
        {resolvedSrc ? (
          loadStatus === "error" ? (
            <div className={cn(styles.embedFallback, styles.embedFallbackError)} role="alert">
              <span aria-hidden="true">!</span>
              <span>{t("embedLoadError", "埋め込みコンテンツを読み込めませんでした")}</span>
              <button className={styles.embedRetryBtn} onClick={handleRetry} type="button">
                {t("embedRetry", "再試行")}
              </button>
            </div>
          ) : (
            <iframe
              allowFullScreen={allowFullscreen}
              className={styles.embedIframe}
              key={reloadKey}
              onError={() => setLoadState({ key: loadKey, status: "error" })}
              onLoad={() => setLoadState({ key: loadKey, status: "loaded" })}
              ref={iframeRef}
              referrerPolicy={referrerPolicy}
              sandbox={sandbox}
              src={resolvedSrc}
              title={title}
            />
          )
        ) : (
          <div className={styles.embedFallback} role="alert">
            <span aria-hidden="true">!</span>
            <span>{t("unsafeEmbed", "埋め込み URL が安全でないため表示できません")}</span>
          </div>
        )}
      </div>

      <div className={styles.embedFooter}>
        <span className={styles.embedFooterMeta}>
          {totalSlides === undefined ? `SLIDE · ${ratio}` : `SLIDES: ${totalSlides} · ${ratio}`}
        </span>
        {allowFullscreen ? (
          <button className={styles.fullscreenBtn} onClick={handleFullscreen} type="button">
            FULLSCREEN ↗
          </button>
        ) : null}
      </div>
    </div>
  );
}

/* --- CameraStage (Spatial 2D Pan/Zoom Stage with 24px Dot Grid & P3 Mini-Band HUD) --- */
export interface CameraStop {
  id: string;
  label: string;
  note?: string;
  /** Zoom scale (default: 1) */
  scale?: number;
  /** Horizontal camera translation in px (default: 0) */
  x?: number;
  /** Vertical camera translation in px (default: 0) */
  y?: number;
}

export type CameraStageRatio = "16/9" | "16/10" | "4/3" | "3/2" | "1/1";

export interface CameraStageProps extends HTMLAttributes<HTMLDivElement> {
  /** Local pigment accent */
  accent?: I484AccentId;
  /** Controlled active stop index */
  activeIndex?: number;
  children: ReactNode;
  /** Initial stop index when uncontrolled (default: 0) */
  defaultIndex?: number;
  /** Render 24px architectural dot grid backdrop (default: true) */
  dotGrid?: boolean;
  /** Callback when active stop index changes */
  onActiveIndexChange?: (index: number) => void;
  /** Stage aspect ratio (default: "16/9") */
  ratio?: CameraStageRatio;
  /** Render bottom-right P3 mini-band HUD (default: true) */
  showHud?: boolean;
  /** Ordered camera waypoints */
  stops: readonly CameraStop[];
}

function clampIndex(index: number, length: number): number {
  if (length <= 0) {
    return 0;
  }
  return Math.min(length - 1, Math.max(0, index));
}

export function CameraStage({
  stops,
  activeIndex,
  defaultIndex = 0,
  onActiveIndexChange,
  dotGrid = true,
  showHud = true,
  ratio = "16/9",
  accent,
  className,
  style,
  children,
  ...props
}: CameraStageProps) {
  const t = useI484T();
  const stageRef = useRef<HTMLElement | null>(null);
  const [uncontrolledIndex, setUncontrolledIndex] = useState(() =>
    clampIndex(defaultIndex, stops.length),
  );
  const currentIndex = clampIndex(activeIndex ?? uncontrolledIndex, stops.length);
  const currentStop = stops[currentIndex];

  const selectIndex = useCallback(
    (next: number) => {
      const clamped = clampIndex(next, stops.length);
      if (activeIndex === undefined) {
        setUncontrolledIndex(clamped);
      }
      onActiveIndexChange?.(clamped);
    },
    [activeIndex, onActiveIndexChange, stops.length],
  );

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || stops.length <= 1) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented) {
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        selectIndex(currentIndex + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        selectIndex(currentIndex - 1);
      } else if (event.key === "Home") {
        event.preventDefault();
        selectIndex(0);
      } else if (event.key === "End") {
        event.preventDefault();
        selectIndex(stops.length - 1);
      }
    }
    stage.addEventListener("keydown", handleKeyDown);
    return () => stage.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, selectIndex, stops.length]);

  const stageStyle: CSSProperties = {
    ...style,
    ["--i484-stage-ratio" as string]: ratio,
    ["--i484-cam-x" as string]: `${currentStop?.x ?? 0}px`,
    ["--i484-cam-y" as string]: `${currentStop?.y ?? 0}px`,
    ["--i484-cam-scale" as string]: String(currentStop?.scale ?? 1),
  };

  const countLabel = `${String(currentIndex + 1).padStart(2, "0")}/${String(Math.max(1, stops.length)).padStart(2, "0")}`;

  return (
    <section
      aria-label={
        currentStop
          ? t("cameraStageWith", "カメラステージ: {label}", { label: currentStop.label })
          : t("cameraStage", "カメラステージ")
      }
      aria-roledescription="camera stage"
      className={cn(styles.cameraStage, dotGrid && styles.dotGrid, className)}
      data-i484-accent={accent}
      ref={stageRef}
      style={stageStyle}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- stage supports ArrowLeft/ArrowRight keyboard navigation
      tabIndex={0}
      {...props}
    >
      <div className={styles.cameraCanvas}>{children}</div>

      {showHud && stops.length > 0 ? (
        <div className={styles.hud}>
          <span className={styles.hudIndex}>{countLabel}</span>
          <span className={styles.hudLabel}>{currentStop?.label ?? ""}</span>
          <div className={styles.hudDots} role="tablist">
            {stops.map((stop, idx) => {
              const active = idx === currentIndex;
              return (
                <button
                  aria-label={stop.label}
                  aria-selected={active}
                  className={cn(styles.hudDot, active && styles.hudDotActive)}
                  key={stop.id}
                  onClick={() => selectIndex(idx)}
                  role="tab"
                  title={stop.label}
                  type="button"
                />
              );
            })}
          </div>
          <div className={styles.hudArrows}>
            <button
              aria-label="前の視点 (←)"
              className={styles.hudBtn}
              disabled={currentIndex <= 0}
              onClick={() => selectIndex(currentIndex - 1)}
              type="button"
            >
              <CaretLeft aria-hidden="true" size={14} weight="bold" />
            </button>
            <button
              aria-label="次の視点 (→)"
              className={styles.hudBtn}
              disabled={currentIndex >= stops.length - 1}
              onClick={() => selectIndex(currentIndex + 1)}
              type="button"
            >
              <CaretRight aria-hidden="true" size={14} weight="bold" />
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
