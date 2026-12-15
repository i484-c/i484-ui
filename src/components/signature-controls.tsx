import { Check, Heart, Star, X } from "@phosphor-icons/react";
import type { PointerEvent, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "../utils/cn.ts";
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

export function KineticCounter({
  value,
  prefix,
  suffix,
  className,
}: KineticCounterProps) {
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
  holdingLabel = "そのまま長押し...",
  confirmedLabel = "確定しました",
  holdMs = 700,
  tone = "accent",
  disabled = false,
  onConfirm,
  className,
}: HoldConfirmButtonProps) {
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
    activeLabel = holdingLabel;
  } else if (phase === "confirmed") {
    activeLabel = confirmedLabel;
  }

  return (
    <button
      aria-busy={phase === "holding"}
      className={cn(
        styles.holdBtn,
        tone === "danger" && styles.holdBtnDanger,
        phase === "holding" && styles.holdBtnHolding,
        phase === "confirmed" && styles.holdBtnConfirmed,
        className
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
            {holdingLabel}
          </span>
          <span aria-hidden="true" className={styles.stableSizer}>
            <span className={styles.holdConfirmedRow}>
              <Check size={15} weight="bold" />
              {confirmedLabel}
            </span>
          </span>
          <span className={styles.stableActive}>
            <span className={styles.holdConfirmedRow}>
              {phase === "confirmed" ? <Check size={15} weight="bold" /> : null}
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
  label = "いいね",
  icon,
  onActiveChange,
  className,
}: KyuponReactionProps) {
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
      aria-label={label}
      aria-pressed={isActive}
      className={cn(
        styles.reactionBtn,
        isActive && styles.reactionBtnActive,
        className
      )}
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

function playRatingWave(
  buttons: readonly (HTMLButtonElement | null)[],
  resolved: number
) {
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
      }
    );
  }
}

export function PororonRating({
  value: controlledValue,
  defaultValue = 0,
  max = 5,
  ariaLabel = "評価",
  onValueChange,
  className,
}: PororonRatingProps) {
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
    [controlledValue, current, max, onValueChange]
  );

  const items = Array.from({ length: max }, (_, idx) => idx + 1);

  return (
    <fieldset
      aria-label={ariaLabel}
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
 * 5. DetentSlider (カチッ -> ぷるん, touch-friendly floating readout)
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
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const [dragging, setDragging] = useState(false);
  const [popping, setPopping] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const popTimer = useRef<number | null>(null);
  const current = controlledValue ?? uncontrolled;

  useEffect(
    () => () => {
      if (popTimer.current !== null) {
        window.clearTimeout(popTimer.current);
      }
    },
    []
  );

  const commitValue = useCallback(
    (next: number) => {
      const snapped =
        Math.round((Math.min(max, Math.max(min, next)) - min) / step) * step +
        min;
      if (snapped === current) {
        return;
      }
      if (controlledValue === undefined) {
        setUncontrolled(snapped);
      }
      setPopping(true);
      if (popTimer.current !== null) {
        window.clearTimeout(popTimer.current);
      }
      popTimer.current = window.setTimeout(() => setPopping(false), 160);
      onValueChange?.(snapped);
    },
    [controlledValue, current, max, min, onValueChange, step]
  );

  const updateFromPointer = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      const rect = trackRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0) {
        return;
      }
      const ratio = Math.min(
        1,
        Math.max(0, (e.clientX - rect.left) / rect.width)
      );
      commitValue(min + ratio * (max - min));
    },
    [commitValue, max, min]
  );

  const pct = max > min ? ((current - min) / (max - min)) * 100 : 0;
  const tickCount = Math.min(
    9,
    Math.max(2, Math.floor((max - min) / step) + 1)
  );
  const ticks = Array.from({ length: tickCount }, (_, i) => i);

  return (
    <div className={cn(styles.detentWrap, className)}>
      {label ? (
        <div className={styles.detentHead}>
          <span className={styles.detentLabel}>{label}</span>
          <KineticCounter suffix={unit} value={current} />
        </div>
      ) : null}
      <div
        aria-label={label ?? "刻みスライダー"}
        aria-valuemax={max}
        aria-valuemin={min}
        aria-valuenow={current}
        className={cn(styles.detentTrack, dragging && styles.detentTrackActive)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowUp") {
            e.preventDefault();
            commitValue(current + step);
          } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
            e.preventDefault();
            commitValue(current - step);
          }
        }}
        onPointerCancel={() => setDragging(false)}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
          updateFromPointer(e);
        }}
        onPointerMove={(e) => {
          if (dragging) {
            updateFromPointer(e);
          }
        }}
        onPointerUp={() => setDragging(false)}
        ref={trackRef}
        role="slider"
        tabIndex={0}
      >
        <div className={styles.detentRail}>
          <div
            className={styles.detentFill}
            style={{ transform: `scaleX(${pct / 100})` }}
          />
          <div className={styles.detentTicks}>
            {ticks.map((idx) => {
              const tickPct = (idx / (tickCount - 1)) * 100;
              return (
                <span
                  className={cn(
                    styles.detentTick,
                    tickPct <= pct + 0.5 && styles.detentTickActive
                  )}
                  key={idx}
                />
              );
            })}
          </div>
          <div
            className={cn(styles.detentThumb, popping && styles.detentThumbPop)}
            style={{ left: `${pct}%` }}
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
  confirmLabel = "本当に実行",
  cancelAriaLabel = "キャンセル",
  autoResetMs = 4000,
  onConfirm,
  className,
}: ConfirmSwapButtonProps) {
  const [armed, setArmed] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    },
    []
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
        timerRef.current = window.setTimeout(
          () => setArmed(false),
          autoResetMs
        );
      }
      return;
    }
    disarm();
    onConfirm();
  }

  const activeLabel = armed ? confirmLabel : idleLabel;

  return (
    <div className={cn(styles.confirmSwapWrap, className)}>
      <button
        className={cn(styles.confirmSwapBtn, armed && styles.confirmSwapArmed)}
        onClick={handlePrimary}
        type="button"
      >
        <span className={styles.stableLabel}>
          {[idleLabel, confirmLabel].map((text) => (
            <span aria-hidden="true" className={styles.stableSizer} key={text}>
              {text}
            </span>
          ))}
          <span className={styles.stableActive}>{activeLabel}</span>
        </span>
      </button>
      <div
        className={cn(
          styles.confirmCancelCol,
          armed && styles.confirmCancelColOpen
        )}
      >
        <div className={styles.confirmCancelInner}>
          <button
            aria-label={cancelAriaLabel}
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

export function StatusPill({
  label,
  detail,
  tone = "idle",
  className,
}: StatusPillProps) {
  const expanded = Boolean(detail) && tone !== "idle";

  return (
    <output
      aria-live="polite"
      className={cn(
        styles.statusPill,
        tone === "done" && styles.statusPillDone,
        tone === "error" && styles.statusPillError,
        className
      )}
    >
      <span aria-hidden="true" className={styles.statusDot} />
      <span>{label}</span>
      <span
        className={cn(
          styles.statusDetailCol,
          expanded && styles.statusDetailColOpen
        )}
      >
        <span className={styles.statusDetailInner}>
          {detail ? `— ${detail}` : ""}
        </span>
      </span>
    </output>
  );
}
