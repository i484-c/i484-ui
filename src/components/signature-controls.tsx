import { Check, Heart, Star, X } from "@phosphor-icons/react";
import type { PointerEvent, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "../utils/cn.ts";
import { useI484Direction, useI484T } from "./i18n.tsx";

import styles from "./signature-grains.module.css";

/* ============================================================================
 * 1. KineticCounter (すーっ + ぷるん, zero width shift)
 * ============================================================================ */
export interface KineticCounterProps {
  className?: string;
  prefix?: string;
  suffix?: string;
  value: number;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export function KineticCounter({ value, prefix, suffix, className }: KineticCounterProps) {
  const chars = String(value).split("");

  return (
    <span className={cn(styles.counterWrap, className)}>
      {prefix ? <span className={styles.counterStatic}>{prefix}</span> : null}
      {chars.map((ch, idx) => {
        const digit = Number(ch);
        const posKey = `pos-${chars.length - idx}`;
        if (Number.isNaN(digit)) {
          return (
            <span className={styles.counterStatic} key={posKey}>
              {ch}
            </span>
          );
        }
        return (
          <span className={styles.counterDigitMask} key={posKey}>
            <span
              className={styles.counterDigitTrack}
              style={{ transform: `translate3d(0, -${digit * 10}%, 0)` }}
            >
              {DIGITS.map((d) => (
                <span className={styles.counterDigitCell} key={d}>
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
      {suffix ? <span className={styles.counterStatic}>{suffix}</span> : null}
    </span>
  );
}

/* ============================================================================
 * 2. HoldConfirmButton (ぐーっ -> きゅぽんっ)
 * ============================================================================ */
export interface HoldConfirmButtonProps {
  className?: string;
  confirmedLabel?: string;
  disabled?: boolean;
  holdingLabel?: string;
  holdMs?: number;
  idleLabel: string;
  onConfirm: () => void;
  tone?: "accent" | "danger";
}

export function HoldConfirmButton({
  idleLabel,
  holdingLabel,
  confirmedLabel,
  holdMs = 700,
  tone = "accent",
  disabled = false,
  onConfirm,
  className,
}: HoldConfirmButtonProps) {
  const t = useI484T();
  const resolvedHoldingLabel = holdingLabel ?? t("holdConfirmHolding", "そのまま長押し...");
  const resolvedConfirmedLabel = confirmedLabel ?? t("holdConfirmConfirmed", "確定しました");
  const [phase, setPhase] = useState<"idle" | "holding" | "confirmed">("idle");
  const holdTimer = useRef<number | null>(null);
  const resetTimer = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (holdTimer.current !== null) {
      window.clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
    if (resetTimer.current !== null) {
      window.clearTimeout(resetTimer.current);
      resetTimer.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const startHold = useCallback(() => {
    if (disabled || phase === "confirmed") {
      return;
    }
    clearTimers();
    setPhase("holding");
    holdTimer.current = window.setTimeout(() => {
      setPhase("confirmed");
      onConfirm();
      resetTimer.current = window.setTimeout(() => {
        setPhase("idle");
      }, 1300);
    }, holdMs);
  }, [clearTimers, disabled, holdMs, onConfirm, phase]);

  const cancelHold = useCallback(() => {
    if (phase === "holding") {
      clearTimers();
      setPhase("idle");
    }
  }, [clearTimers, phase]);

  let activeLabel = idleLabel;
  if (phase === "holding") {
    activeLabel = resolvedHoldingLabel;
  } else if (phase === "confirmed") {
    activeLabel = resolvedConfirmedLabel;
  }

  return (
    <button
      aria-busy={phase === "holding"}
      aria-label={activeLabel}
      aria-live="polite"
      className={cn(
        styles.holdBtn,
        tone === "danger" && styles.holdBtnDanger,
        phase === "holding" && styles.holdBtnHolding,
        phase === "confirmed" && styles.holdBtnConfirmed,
        className,
      )}
      disabled={disabled}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") {
          cancelHold();
        }
      }}
      onPointerCancel={cancelHold}
      onPointerDown={(e) => {
        if (e.pointerType === "touch") {
          e.preventDefault();
        }
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer events without active pointerId
        }
        startHold();
      }}
      onPointerUp={cancelHold}
      style={{ ["--hold-ms" as string]: `${holdMs}ms` }}
      type="button"
    >
      <span aria-hidden="true" className={styles.holdGauge} />
      <span className={styles.holdContent}>
        <span className={styles.stableLabel}>
          <span aria-hidden="true" className={styles.stableSizer}>
            {idleLabel}
          </span>
          <span aria-hidden="true" className={styles.stableSizer}>
            {resolvedHoldingLabel}
          </span>
          <span aria-hidden="true" className={styles.stableSizer}>
            <span className={styles.holdConfirmedRow}>
              <Check aria-hidden="true" size={15} weight="bold" />
              {resolvedConfirmedLabel}
            </span>
          </span>
          <span className={styles.stableActive}>
            <span className={styles.holdConfirmedRow}>
              {phase === "confirmed" ? <Check aria-hidden="true" size={15} weight="bold" /> : null}
              {activeLabel}
            </span>
          </span>
        </span>
      </span>
    </button>
  );
}

/* ============================================================================
 * 3. KyuponReaction (むにっ -> きゅぽんっ + 4 sparks + KineticCounter)
 * ============================================================================ */
export interface KyuponReactionProps {
  active?: boolean;
  className?: string;
  count?: number;
  defaultActive?: boolean;
  icon?: ReactNode;
  label?: string;
  onActiveChange?: (active: boolean) => void;
}

const SPARKS = [
  { id: "tl", sx: "-14px", sy: "-12px" },
  { id: "tr", sx: "14px", sy: "-12px" },
  { id: "bl", sx: "-12px", sy: "12px" },
  { id: "br", sx: "12px", sy: "12px" },
] as const;

export function KyuponReaction({
  active: controlledActive,
  defaultActive = false,
  count,
  label,
  icon,
  onActiveChange,
  className,
}: KyuponReactionProps) {
  const t = useI484T();
  const resolvedLabel = label ?? t("reactionLike", "いいね");
  const resolvedAriaLabel =
    count === undefined ? resolvedLabel : `${resolvedLabel} ${String(count)}`;
  const [uncontrolled, setUncontrolled] = useState(defaultActive);
  const [sparkEpoch, setSparkEpoch] = useState(0);
  const isActive = controlledActive ?? uncontrolled;

  function toggle() {
    const next = !isActive;
    if (controlledActive === undefined) {
      setUncontrolled(next);
    }
    if (next) {
      setSparkEpoch((n) => n + 1);
    }
    onActiveChange?.(next);
  }

  return (
    <button
      aria-label={resolvedAriaLabel}
      aria-pressed={isActive}
      className={cn(styles.reactionBtn, isActive && styles.reactionBtnActive, className)}
      onClick={toggle}
      type="button"
    >
      <span className={styles.reactionIconWrap}>
        {icon ?? <Heart size={16} weight={isActive ? "fill" : "bold"} />}
        {isActive && sparkEpoch > 0
          ? SPARKS.map((sp) => (
              <span
                aria-hidden="true"
                className={styles.reactionSpark}
                key={`${sp.id}-${sparkEpoch}`}
                style={{
                  ["--sx" as string]: sp.sx,
                  ["--sy" as string]: sp.sy,
                }}
              />
            ))
          : null}
      </span>
      {count === undefined ? null : <KineticCounter value={count} />}
    </button>
  );
}

/* ============================================================================
 * 4. PororonRating (ポロロン -> きゅぽんっ)
 * ============================================================================ */
export interface PororonRatingProps {
  ariaLabel?: string;
  className?: string;
  defaultValue?: number;
  max?: number;
  onValueChange?: (value: number) => void;
  value?: number;
}

function playRatingWave(buttons: readonly (HTMLButtonElement | null)[], resolved: number) {
  if (
    resolved <= 0 ||
    typeof window === "undefined" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }
  for (let i = 0; i < resolved; i += 1) {
    const btn = buttons[i];
    if (!btn || typeof btn.animate !== "function") {
      continue;
    }
    for (const anim of btn.getAnimations()) {
      anim.cancel();
    }
    const isLead = i === resolved - 1;
    btn.animate(
      isLead
        ? [
            { transform: "scale(1)" },
            { transform: "scale(0.86)", offset: 0.28 },
            { transform: "scale(1.08)", offset: 0.68 },
            { transform: "scale(1)" },
          ]
        : [
            { opacity: 0.6, transform: "translate3d(0, -8px, 0) scale(0.9)" },
            {
              opacity: 1,
              transform: "translate3d(0, 1px, 0) scale(1.02)",
              offset: 0.68,
            },
            { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
          ],
      {
        duration: isLead ? 210 : 200,
        delay: i * 30,
        easing: "cubic-bezier(0.2, 0.9, 0.3, 1)",
        fill: "both",
      },
    );
  }
}

export function PororonRating({
  value: controlledValue,
  defaultValue = 0,
  max = 5,
  ariaLabel,
  onValueChange,
  className,
}: PororonRatingProps) {
  const t = useI484T();
  const resolvedAriaLabel = ariaLabel ?? t("ratingLabel", "評価");
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = controlledValue ?? uncontrolled;

  const select = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(max, next));
      const resolved = clamped === current ? 0 : clamped;
      if (controlledValue === undefined) {
        setUncontrolled(resolved);
      }
      playRatingWave(btnRefs.current, resolved);
      onValueChange?.(resolved);
    },
    [controlledValue, current, max, onValueChange],
  );

  const items = Array.from({ length: max }, (_, idx) => idx + 1);

  return (
    <fieldset
      aria-label={resolvedAriaLabel}
      className={cn(styles.ratingGroup, className)}
      style={{ border: 0, margin: 0, padding: 0 }}
    >
      {items.map((n, idx) => {
        const lit = n <= current;
        return (
          <button
            aria-label={`${n} / ${max}`}
            aria-pressed={lit}
            className={cn(styles.ratingBtn, lit && styles.ratingBtnLit)}
            key={n}
            onClick={() => select(n)}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            type="button"
          >
            <Star size={18} weight={lit ? "fill" : "bold"} />
          </button>
        );
      })}
    </fieldset>
  );
}

/* ============================================================================
 * 5. DetentSlider (すーっ -> ぷるん, continuous magnetic drag + elastic settle)
 * ============================================================================ */
export interface DetentSliderProps {
  className?: string;
  defaultValue?: number;
  label?: string;
  max?: number;
  min?: number;
  onValueChange?: (value: number) => void;
  step?: number;
  unit?: string;
  value?: number;
}

function magneticDetentPct(rawRatio: number, tickCount: number): number {
  const segments = Math.max(1, tickCount - 1);
  const pos = rawRatio * segments;
  const pulled = pos - Math.sin(pos * Math.PI * 2) * 0.08;
  return Math.min(100, Math.max(0, (pulled / segments) * 100));
}

function playThumbPurun(el: HTMLDivElement | null, strong: boolean) {
  if (!el || typeof el.animate !== "function") {
    return;
  }
  if (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }
  const sx = strong ? 1.15 : 1.09;
  const sy = strong ? 0.88 : 0.93;
  el.animate(
    [
      { transform: "translateY(-50%) scale(1, 1)" },
      { transform: `translateY(-50%) scale(${sx}, ${sy})`, offset: 0.32 },
      { transform: "translateY(-50%) scale(0.96, 1.05)", offset: 0.68 },
      { transform: "translateY(-50%) scale(1, 1)" },
    ],
    {
      duration: 260,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    },
  );
}

export function DetentSlider({
  value: controlledValue,
  defaultValue = 50,
  min = 0,
  max = 100,
  step = 25,
  label,
  unit = "",
  onValueChange,
  className,
}: DetentSliderProps) {
  const t = useI484T();
  const dir = useI484Direction();
  const isRtl = dir === "rtl";
  const resolvedAriaLabel = label ?? t("detentSliderLabel", "刻みスライダー");
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const [dragging, setDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<boolean>(false);
  const [dragPct, setDragPct] = useState<number>(0);
  const current = controlledValue ?? uncontrolled;

  const pct = max > min ? ((current - min) / (max - min)) * 100 : 0;
  const shownPct = dragging ? dragPct : pct;
  const tickCount = Math.min(9, Math.max(2, Math.floor((max - min) / step) + 1));
  const ticks = Array.from({ length: tickCount }, (_, i) => i);

  const commitValue = useCallback(
    (next: number, strongPurun = true) => {
      const snapped = Math.round((Math.min(max, Math.max(min, next)) - min) / step) * step + min;
      if (snapped === current) {
        return;
      }
      if (controlledValue === undefined) {
        setUncontrolled(snapped);
      }
      playThumbPurun(thumbRef.current, strongPurun);
      onValueChange?.(snapped);
    },
    [controlledValue, current, max, min, onValueChange, step],
  );

  const applyVisualPct = useCallback((visualPct: number) => {
    setDragPct(visualPct);
    if (thumbRef.current) {
      thumbRef.current.style.insetInlineStart = `${visualPct}%`;
    }
    if (fillRef.current) {
      fillRef.current.style.transform = `scaleX(${visualPct / 100})`;
    }
  }, []);

  const updateFromPointer = useCallback(
    (e: PointerEvent<HTMLDivElement>, continuous: boolean) => {
      const rect = (railRef.current ?? trackRef.current)?.getBoundingClientRect();
      if (!rect || rect.width <= 0) {
        return;
      }
      const physicalRatio = (e.clientX - rect.left) / rect.width;
      const ratio = Math.min(1, Math.max(0, isRtl ? 1 - physicalRatio : physicalRatio));
      const nextSnapped = Math.round((min + ratio * (max - min) - min) / step) * step + min;
      const snappedPct = max > min ? ((nextSnapped - min) / (max - min)) * 100 : 0;
      if (continuous) {
        applyVisualPct(magneticDetentPct(ratio, tickCount));
      } else {
        setDragPct(snappedPct);
      }
      commitValue(min + ratio * (max - min), !continuous);
    },
    [applyVisualPct, commitValue, isRtl, max, min, step, tickCount],
  );

  const endDrag = useCallback(() => {
    if (!draggingRef.current) {
      return;
    }
    draggingRef.current = false;
    setDragging(false);
    applyVisualPct(pct);
    playThumbPurun(thumbRef.current, true);
  }, [applyVisualPct, pct]);

  return (
    <div className={cn(styles.detentWrap, className)}>
      {label ? (
        <div className={styles.detentHead}>
          <span className={styles.detentLabel}>{label}</span>
          <KineticCounter suffix={unit} value={current} />
        </div>
      ) : null}
      <div
        aria-label={resolvedAriaLabel}
        aria-valuemax={max}
        aria-valuemin={min}
        aria-valuenow={current}
        className={cn(
          styles.detentTrack,
          dragging && styles.detentTrackActive,
          dragging && styles.detentTrackDragging,
        )}
        onKeyDown={(e) => {
          let delta = 0;
          const horizontalSign = isRtl ? -1 : 1;
          if (e.key === "ArrowRight") {
            delta = step * horizontalSign;
          } else if (e.key === "ArrowLeft") {
            delta = -step * horizontalSign;
          } else if (e.key === "ArrowUp") {
            delta = step;
          } else if (e.key === "ArrowDown") {
            delta = -step;
          }
          if (delta !== 0) {
            e.preventDefault();
            commitValue(current + delta, true);
          }
        }}
        onPointerCancel={endDrag}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          draggingRef.current = true;
          setDragging(true);
          updateFromPointer(e, false);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current) {
            updateFromPointer(e, true);
          }
        }}
        onPointerUp={endDrag}
        ref={trackRef}
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- magnetic detent track uses custom pointer geometry with ARIA slider semantics
        role="slider"
        tabIndex={0}
      >
        <div className={styles.detentRail} ref={railRef}>
          <div
            className={styles.detentFill}
            ref={fillRef}
            style={{ transform: `scaleX(${shownPct / 100})` }}
          />
          <div className={styles.detentTicks}>
            {ticks.map((idx) => {
              const tickPct = (idx / (tickCount - 1)) * 100;
              return (
                <span
                  className={cn(styles.detentTick, tickPct <= pct + 0.5 && styles.detentTickActive)}
                  key={idx}
                />
              );
            })}
          </div>
          <div
            className={styles.detentThumb}
            ref={thumbRef}
            style={{ insetInlineStart: `${shownPct}%` }}
          >
            <span className={styles.detentFloatingVal}>
              {current}
              {unit}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 11. ConfirmSwapButton (むにっ -> ぷるん / 2-step safe confirm)
 * ============================================================================ */
export interface ConfirmSwapButtonProps {
  autoResetMs?: number;
  cancelAriaLabel?: string;
  className?: string;
  confirmLabel?: string;
  idleLabel: string;
  onConfirm: () => void;
}

export function ConfirmSwapButton({
  idleLabel,
  confirmLabel,
  cancelAriaLabel,
  autoResetMs = 4000,
  onConfirm,
  className,
}: ConfirmSwapButtonProps) {
  const t = useI484T();
  const resolvedConfirmLabel = confirmLabel ?? t("confirmSwapConfirm", "本当に実行");
  const resolvedCancelAriaLabel = cancelAriaLabel ?? t("cancel", "キャンセル");
  const [armed, setArmed] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    },
    [],
  );

  function disarm() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setArmed(false);
  }

  function handlePrimary() {
    if (!armed) {
      setArmed(true);
      if (autoResetMs > 0) {
        timerRef.current = window.setTimeout(() => setArmed(false), autoResetMs);
      }
      return;
    }
    disarm();
    onConfirm();
  }

  const activeLabel = armed ? resolvedConfirmLabel : idleLabel;

  return (
    <div className={cn(styles.confirmSwapWrap, className)}>
      <button
        className={cn(styles.confirmSwapBtn, armed && styles.confirmSwapArmed)}
        onClick={handlePrimary}
        type="button"
      >
        <span className={styles.stableLabel}>
          {[idleLabel, resolvedConfirmLabel].map((text) => (
            <span aria-hidden="true" className={styles.stableSizer} key={text}>
              {text}
            </span>
          ))}
          <span className={styles.stableActive}>{activeLabel}</span>
        </span>
      </button>
      <div className={cn(styles.confirmCancelCol, armed && styles.confirmCancelColOpen)}>
        <div className={styles.confirmCancelInner}>
          <button
            aria-label={resolvedCancelAriaLabel}
            className={styles.confirmCancelBtn}
            onClick={disarm}
            tabIndex={armed ? 0 : -1}
            type="button"
          >
            <X size={16} weight="bold" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 12. StatusPill (すーっ + ぷるん / expanding dynamic status grain)
 * ============================================================================ */
export type StatusPillTone = "idle" | "active" | "done" | "error";

export interface StatusPillProps {
  className?: string;
  detail?: string;
  label: string;
  tone?: StatusPillTone;
}

export function StatusPill({ label, detail, tone = "idle", className }: StatusPillProps) {
  const expanded = Boolean(detail) && tone !== "idle";

  return (
    <output
      aria-live="polite"
      className={cn(
        styles.statusPill,
        tone === "done" && styles.statusPillDone,
        tone === "error" && styles.statusPillError,
        className,
      )}
    >
      <span aria-hidden="true" className={styles.statusDot} />
      <span>{label}</span>
      <span className={cn(styles.statusDetailCol, expanded && styles.statusDetailColOpen)}>
        <span className={styles.statusDetailInner}>{detail ? `— ${detail}` : ""}</span>
      </span>
    </output>
  );
}
