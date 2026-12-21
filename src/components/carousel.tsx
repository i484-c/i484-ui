import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import type { CSSProperties, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "../utils/cn.ts";
import { useI484I18n } from "./i18n.tsx";

import styles from "./carousel.module.css";

/* --- Carousel (Accessible Slide Carousel; keyboard, loop, optional autoplay) --- */
export interface CarouselSlide {
  content: ReactNode;
  id: string;
  /** Optional slide label; rendered with the position suffix ("label 1 / 3") */
  label?: string;
}

export interface CarouselProps {
  ariaLabel?: string;
  /** Auto-advance interval in ms; pauses on hover/focus and disabled by reduced motion */
  autoPlay?: number;
  className?: string;
  initialIndex?: number;
  /** Wrap around at both ends (default: false) */
  loop?: boolean;
  onIndexChange?: (index: number) => void;
  showControls?: boolean;
  showDots?: boolean;
  slides: readonly CarouselSlide[];
}

function clampSlideIndex(value: number, length: number): number {
  if (length <= 0 || !Number.isFinite(value)) {
    return 0;
  }
  return Math.min(length - 1, Math.max(0, Math.trunc(value)));
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = () => setReduced(query.matches);
    query.addEventListener?.("change", handleChange);
    return () => query.removeEventListener?.("change", handleChange);
  }, []);

  return reduced;
}

export function Carousel({
  slides,
  initialIndex = 0,
  loop = false,
  showControls = true,
  showDots = true,
  ariaLabel,
  className,
  onIndexChange,
  autoPlay,
}: CarouselProps) {
  const { dir, t } = useI484I18n();
  const count = slides.length;
  const [index, setIndex] = useState(() => clampSlideIndex(initialIndex, count));
  const indexRef = useRef(index);
  const regionRef = useRef<HTMLElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const clamped = clampSlideIndex(indexRef.current, count);
    if (clamped !== indexRef.current) {
      indexRef.current = clamped;
      setIndex(clamped);
      onIndexChange?.(clamped);
    }
  }, [count, onIndexChange]);

  const commitIndex = useCallback(
    (next: number) => {
      if (count <= 0) {
        return;
      }
      const resolved = loop ? ((next % count) + count) % count : clampSlideIndex(next, count);
      if (resolved === indexRef.current) {
        return;
      }
      indexRef.current = resolved;
      setIndex(resolved);
      onIndexChange?.(resolved);
    },
    [count, loop, onIndexChange],
  );

  const goNext = useCallback(() => {
    if (count <= 1) {
      return;
    }
    commitIndex(indexRef.current + 1);
  }, [commitIndex, count]);

  const goPrev = useCallback(() => {
    if (count <= 1) {
      return;
    }
    commitIndex(indexRef.current - 1);
  }, [commitIndex, count]);

  const paused = hovered || focused;

  useEffect(() => {
    if (!autoPlay || autoPlay <= 0 || reducedMotion || paused || count <= 1) {
      return;
    }
    if (!loop && index >= count - 1) {
      return;
    }
    const timer = window.setTimeout(() => {
      goNext();
    }, autoPlay);
    return () => window.clearTimeout(timer);
  }, [autoPlay, count, goNext, index, loop, paused, reducedMotion]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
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
      const forward = event.key === "ArrowRight" ? dir !== "rtl" : dir === "rtl";
      if (forward) {
        goNext();
      } else {
        goPrev();
      }
    },
    [dir, goNext, goPrev],
  );

  useEffect(() => {
    const region = regionRef.current;
    if (!region) {
      return;
    }
    function handleFocusIn() {
      setFocused(true);
    }
    function handleFocusOut(event: FocusEvent) {
      const nextTarget = event.relatedTarget as Node | null;
      if (!nextTarget || !region?.contains(nextTarget)) {
        setFocused(false);
      }
    }
    function handleMouseEnter() {
      setHovered(true);
    }
    function handleMouseLeave() {
      setHovered(false);
    }
    region.addEventListener("keydown", handleKeyDown);
    region.addEventListener("focusin", handleFocusIn);
    region.addEventListener("focusout", handleFocusOut);
    region.addEventListener("mouseenter", handleMouseEnter);
    region.addEventListener("mouseleave", handleMouseLeave);
    return () => {
      region.removeEventListener("keydown", handleKeyDown);
      region.removeEventListener("focusin", handleFocusIn);
      region.removeEventListener("focusout", handleFocusOut);
      region.removeEventListener("mouseenter", handleMouseEnter);
      region.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [handleKeyDown]);

  if (count === 0) {
    return null;
  }

  const safeIndex = clampSlideIndex(index, count);
  const activeSlide = slides[safeIndex];
  const resolvedLabel = ariaLabel ?? t("carousel", "カルーセル");
  const prevLabel = t("previousSlide", "前のスライド");
  const nextLabel = t("nextSlide", "次のスライド");
  const isRtl = dir === "rtl";
  const offset = safeIndex * 100 * (isRtl ? 1 : -1);
  const trackStyle: CSSProperties = {
    transform: `translate3d(${offset}%, 0, 0)`,
  };
  const canPrev = loop || safeIndex > 0;
  const canNext = loop || safeIndex < count - 1;
  const PrevIcon = isRtl ? CaretRight : CaretLeft;
  const NextIcon = isRtl ? CaretLeft : CaretRight;

  return (
    <section
      aria-label={resolvedLabel}
      aria-roledescription="carousel"
      className={cn(styles.carousel, className)}
      ref={regionRef}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- carousel region supports ArrowLeft/ArrowRight keyboard navigation
      tabIndex={0}
    >
      <div className={styles.viewport}>
        <div className={styles.track} style={trackStyle}>
          {slides.map((slide, i) => {
            const active = i === safeIndex;
            const slideLabel = slide.label
              ? `${slide.label} ${i + 1} / ${count}`
              : `${i + 1} / ${count}`;
            return (
              <div
                aria-hidden={active ? undefined : true}
                aria-label={slideLabel}
                aria-roledescription="slide"
                className={styles.slide}
                inert={!active}
                key={slide.id}
                // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- WAI-ARIA carousel slides use role="group" with aria-roledescription="slide"
                role="group"
              >
                {slide.content}
              </div>
            );
          })}
        </div>
      </div>

      {showControls || showDots ? (
        <div className={styles.footer}>
          {showControls ? (
            <button
              aria-label={prevLabel}
              className={styles.navBtn}
              disabled={!canPrev}
              onClick={goPrev}
              type="button"
            >
              <PrevIcon aria-hidden="true" size={16} weight="bold" />
            </button>
          ) : null}

          {showDots ? (
            <div className={styles.dots}>
              {slides.map((slide, i) => {
                const active = i === safeIndex;
                return (
                  <button
                    aria-current={active ? "true" : undefined}
                    aria-label={`${t("slideLabel", "スライド")} ${i + 1} / ${count}`}
                    className={cn(styles.dot, active && styles.dotActive)}
                    key={slide.id}
                    onClick={() => commitIndex(i)}
                    type="button"
                  >
                    <span aria-hidden="true" className={styles.dotMark} />
                  </button>
                );
              })}
            </div>
          ) : null}

          {showControls ? (
            <button
              aria-label={nextLabel}
              className={styles.navBtn}
              disabled={!canNext}
              onClick={goNext}
              type="button"
            >
              <NextIcon aria-hidden="true" size={16} weight="bold" />
            </button>
          ) : null}
        </div>
      ) : (
        <span className={styles.srOnly} aria-live="polite">
          {activeSlide?.label ? `${activeSlide.label} ` : ""}
          {`${safeIndex + 1} / ${count}`}
        </span>
      )}
    </section>
  );
}
