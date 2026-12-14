import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import {
  ArrowCounterClockwise,
  ArrowsLeftRight,
  X,
} from "@phosphor-icons/react";
import type { PointerEvent, ReactElement, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "../utils/cn.ts";
import { KineticCounter } from "./signature-controls.tsx";
import styles from "./signature-phase-b.module.css";

/* ============================================================================
 * 1. UndoToastGrain (ぷるん + すーっ WAAPI gauge -> むにっ -> きゅぽんっ)
 * ============================================================================ */
export interface UndoToastGrainProps {
  className?: string;
  durationMs?: number;
  /** Render inline inside a container instead of fixed bottom viewport */
  inline?: boolean;
  message: string;
  onDismiss: () => void;
  onUndo: () => void;
  open: boolean;
  undoLabel?: string;
}

export function UndoToastGrain({
  open,
  message,
  undoLabel = "元に戻す",
  durationMs = 4000,
  inline = false,
  onUndo,
  onDismiss,
  className,
}: UndoToastGrainProps) {
  const toastRef = useRef<HTMLOutputElement | null>(null);
  const gaugeRef = useRef<HTMLSpanElement | null>(null);
  const animRef = useRef<Animation | null>(null);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    if (!open) {
      animRef.current?.cancel();
      animRef.current = null;
      return;
    }
    const el = gaugeRef.current;
    const host = toastRef.current;
    const pause = () => animRef.current?.pause();
    const resume = () => animRef.current?.play();
    host?.addEventListener("pointerenter", pause);
    host?.addEventListener("pointerleave", resume);
    host?.addEventListener("focusin", pause);
    host?.addEventListener("focusout", resume);

    if (!el || typeof el.animate !== "function") {
      const id = window.setTimeout(() => onDismissRef.current(), durationMs);
      return () => {
        window.clearTimeout(id);
        host?.removeEventListener("pointerenter", pause);
        host?.removeEventListener("pointerleave", resume);
        host?.removeEventListener("focusin", pause);
        host?.removeEventListener("focusout", resume);
      };
    }
    const anim = el.animate(
      [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }],
      { duration: durationMs, easing: "linear", fill: "forwards" }
    );
    animRef.current = anim;
    anim.onfinish = () => {
      onDismissRef.current();
    };
    return () => {
      anim.onfinish = null;
      anim.cancel();
      animRef.current = null;
      host?.removeEventListener("pointerenter", pause);
      host?.removeEventListener("pointerleave", resume);
      host?.removeEventListener("focusin", pause);
      host?.removeEventListener("focusout", resume);
    };
  }, [durationMs, open]);

  if (!open) {
    return null;
  }

  return (
    <output
      aria-live="polite"
      className={cn(
        styles.undoToast,
        !inline && styles.undoToastFixed,
        className
      )}
      ref={toastRef}
    >
      <span className={styles.undoToastMsg}>{message}</span>
      <button
        className={styles.undoToastBtn}
        onClick={() => {
          animRef.current?.cancel();
          onUndo();
        }}
        type="button"
      >
        <ArrowCounterClockwise aria-hidden="true" size={14} weight="bold" />
        {undoLabel}
      </button>
      <span
        aria-hidden="true"
        className={styles.undoToastGauge}
        ref={gaugeRef}
      />
    </output>
  );
}

/* ============================================================================
 * 2. CompareCurtain (すーっ + むにっ -> ぷるん + 0ms arrow keys)
 * ============================================================================ */
export interface CompareCurtainProps {
  after: ReactNode;
  afterLabel?: string;
  ariaLabel?: string;
  before: ReactNode;
  beforeLabel?: string;
  className?: string;
  defaultSplit?: number;
  onSplitChange?: (split: number) => void;
  split?: number;
}

export function CompareCurtain({
  before,
  after,
  beforeLabel,
  afterLabel,
  split: controlledSplit,
  defaultSplit = 50,
  ariaLabel = "2面比較スライダー",
  onSplitChange,
  className,
}: CompareCurtainProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultSplit);
  const [dragging, setDragging] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const current = controlledSplit ?? uncontrolled;

  const commit = useCallback(
    (next: number) => {
      const clamped = Math.round(Math.min(96, Math.max(4, next)));
      if (controlledSplit === undefined) {
        setUncontrolled(clamped);
      }
      onSplitChange?.(clamped);
    },
    [controlledSplit, onSplitChange]
  );

  const updateFromPointer = useCallback(
    (e: PointerEvent<HTMLElement>) => {
      const rect = wrapRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0) {
        return;
      }
      commit(((e.clientX - rect.left) / rect.width) * 100);
    },
    [commit]
  );

  return (
    <div
      className={cn(styles.curtainWrap, className)}
      ref={wrapRef}
      style={{ ["--split" as string]: `${current}%` }}
    >
      <div className={styles.curtainBase}>{after}</div>
      <div aria-hidden="true" className={styles.curtainTop}>
        {before}
      </div>
      {beforeLabel ? (
        <span className={styles.curtainLabelLeft}>{beforeLabel}</span>
      ) : null}
      {afterLabel ? (
        <span className={styles.curtainLabelRight}>{afterLabel}</span>
      ) : null}
      <div aria-hidden="true" className={styles.curtainLine} />
      <div
        aria-label={ariaLabel}
        aria-valuemax={96}
        aria-valuemin={4}
        aria-valuenow={current}
        className={cn(
          styles.curtainKnob,
          dragging && styles.curtainKnobDragging
        )}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            commit(current - 5);
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            commit(current + 5);
          } else if (e.key === "Home") {
            e.preventDefault();
            commit(10);
          } else if (e.key === "End") {
            e.preventDefault();
            commit(90);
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
        role="slider"
        tabIndex={0}
      >
        <ArrowsLeftRight aria-hidden="true" size={16} weight="bold" />
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. ElasticOtpInput (むにっ -> きゅぽんっ -> ポロロン 6粒完了)
 * ============================================================================ */
export interface ElasticOtpInputProps {
  ariaLabel?: string;
  className?: string;
  error?: boolean;
  length?: number;
  onComplete?: (code: string) => void;
  onValueChange?: (value: string) => void;
  value?: string;
}

const FULLWIDTH_DIGIT_RE = /[０-９]/gu;
const NON_DIGIT_RE = /\D+/gu;

function normalizeOtpDigits(raw: string, maxLen: number): string {
  return raw
    .replace(FULLWIDTH_DIGIT_RE, (ch) =>
      String.fromCharCode(ch.charCodeAt(0) - 0xfe_e0)
    )
    .replace(NON_DIGIT_RE, "")
    .slice(0, maxLen);
}

export function ElasticOtpInput({
  value: controlledValue,
  length = 6,
  error = false,
  ariaLabel = "認証コード",
  onValueChange,
  onComplete,
  className,
}: ElasticOtpInputProps) {
  const [uncontrolled, setUncontrolled] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const current = controlledValue ?? uncontrolled;
  const maxLen = Math.max(4, Math.min(6, length));
  const complete = current.length === maxLen && !error;

  function handleChange(raw: string) {
    const cleaned = normalizeOtpDigits(raw, maxLen);
    if (controlledValue === undefined) {
      setUncontrolled(cleaned);
    }
    onValueChange?.(cleaned);
    if (cleaned.length === maxLen) {
      onComplete?.(cleaned);
    }
  }

  const slots = Array.from({ length: maxLen }, (_, idx) => idx);

  return (
    <label
      className={cn(styles.otpWrap, error && styles.otpWrapError, className)}
    >
      <input
        aria-label={ariaLabel}
        autoComplete="one-time-code"
        className={styles.otpHiddenInput}
        inputMode="numeric"
        maxLength={maxLen}
        onBlur={() => setFocused(false)}
        onChange={(e) => handleChange(e.target.value)}
        onFocus={(e) => {
          setFocused(true);
          const len = e.currentTarget.value.length;
          e.currentTarget.setSelectionRange(len, len);
        }}
        ref={inputRef}
        type="text"
        value={current}
      />
      {slots.map((idx) => {
        const char = current[idx] ?? "";
        const isCurrent =
          focused &&
          (idx === current.length ||
            (idx === maxLen - 1 && current.length === maxLen));
        let cellContent: ReactNode = null;
        if (char !== "") {
          cellContent = char;
        } else if (isCurrent) {
          cellContent = <span className={styles.otpCaret} />;
        }
        return (
          <span
            aria-hidden="true"
            className={cn(
              styles.otpCell,
              isCurrent && styles.otpCellFocused,
              char !== "" && !complete && styles.otpCellFilled,
              complete && styles.otpCellComplete,
              error && styles.otpCellError
            )}
            key={`otp-${idx}-${char}-${complete ? "c" : "p"}`}
            style={{ ["--i484-i" as string]: idx }}
          >
            {cellContent}
          </span>
        );
      })}
    </label>
  );
}

/* ============================================================================
 * 4. BatchActionTray (きゅぽんっ -> ポロロン -> むにっ -> すーっ)
 * ============================================================================ */
export interface BatchActionItem {
  danger?: boolean;
  icon?: ReactNode;
  id: string;
  label: string;
  onSelect: () => void;
}

export interface BatchActionTrayProps {
  actions: readonly BatchActionItem[];
  className?: string;
  count: number;
  countSuffix?: string;
  /** Render inline inside a container instead of fixed bottom viewport */
  inline?: boolean;
  onClear?: () => void;
}

export function BatchActionTray({
  count,
  countSuffix = "件選択中",
  actions,
  inline = false,
  onClear,
  className,
}: BatchActionTrayProps) {
  const open = count > 0;

  return (
    <div
      aria-hidden={!open}
      className={cn(
        styles.batchTrayShell,
        open && styles.batchTrayOpen,
        !inline && styles.batchTrayFixed,
        className
      )}
    >
      <div className={styles.batchTrayInner}>
        <div className={styles.batchTrayBar} role="toolbar">
          <span className={styles.batchTrayCount}>
            <KineticCounter suffix={countSuffix} value={count} />
          </span>
          <div className={styles.batchTrayActions}>
            {actions.map((action, idx) => (
              <button
                className={cn(
                  styles.batchTrayActionBtn,
                  action.danger && styles.batchTrayActionDanger
                )}
                key={action.id}
                onClick={action.onSelect}
                style={{ ["--i484-i" as string]: Math.min(idx, 5) }}
                tabIndex={open ? 0 : -1}
                type="button"
              >
                {action.icon}
                {action.label}
              </button>
            ))}
            {onClear ? (
              <button
                aria-label="選択を解除"
                className={styles.batchTrayActionBtn}
                onClick={onClear}
                style={{ ["--i484-i" as string]: Math.min(actions.length, 5) }}
                tabIndex={open ? 0 : -1}
                type="button"
              >
                <X aria-hidden="true" size={14} weight="bold" />
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. ThumbSnapSheet (すーっ -> ぷるん 2-detent half/full -> ポロロン)
 * ============================================================================ */
export type SnapDetent = "half" | "full";

export interface ThumbSnapSheetProps {
  children: ReactNode;
  /** Extra content revealed with ポロロン only when snapped to "full" */
  fullContent?: ReactNode;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  title: string;
  trigger?: ReactElement;
}

export function ThumbSnapSheet({
  trigger,
  open: controlledOpen,
  onOpenChange,
  title,
  children,
  fullContent,
}: ThumbSnapSheetProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [detent, setDetent] = useState<SnapDetent>("half");
  const popupRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<boolean>(false);
  const startYRef = useRef(0);
  const deltaYRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const isOpen = controlledOpen ?? uncontrolledOpen;

  const clearInlineTransform = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    draggingRef.current = false;
    deltaYRef.current = 0;
    const popup = popupRef.current;
    if (popup) {
      popup.style.transition = "";
      popup.style.transform = "";
    }
  }, []);

  useEffect(() => clearInlineTransform, [clearInlineTransform]);

  function setOpen(next: boolean) {
    if (controlledOpen === undefined) {
      setUncontrolledOpen(next);
    }
    if (!next) {
      clearInlineTransform();
      setDetent("half");
    }
    onOpenChange?.(next);
  }

  function scheduleDrag(deltaY: number) {
    deltaYRef.current = deltaY;
    if (rafRef.current !== null) {
      return;
    }
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const popup = popupRef.current;
      if (!(popup && draggingRef.current)) {
        return;
      }
      const baseOffset = detent === "full" ? 0 : window.innerHeight * 0.4;
      const nextOffset = Math.max(0, baseOffset + deltaYRef.current);
      popup.style.transition = "none";
      popup.style.transform = `translate3d(0, ${nextOffset}px, 0)`;
    });
  }

  return (
    <BaseDialog.Root onOpenChange={setOpen} open={isOpen}>
      {trigger ? <BaseDialog.Trigger render={trigger} /> : null}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={styles.snapBackdrop} />
        <BaseDialog.Popup
          className={cn(
            styles.snapPopup,
            detent === "full" && styles.snapPopupFull
          )}
          ref={popupRef}
        >
          <div
            className={styles.snapHandleArea}
            onPointerCancel={clearInlineTransform}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              startYRef.current = e.clientY;
              deltaYRef.current = 0;
              draggingRef.current = true;
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) {
                return;
              }
              scheduleDrag(e.clientY - startYRef.current);
            }}
            onPointerUp={() => {
              if (!draggingRef.current) {
                return;
              }
              const dy = deltaYRef.current;
              clearInlineTransform();
              if (dy < -60) {
                setDetent("full");
              } else if (dy > 90) {
                if (detent === "full") {
                  setDetent("half");
                } else {
                  setOpen(false);
                }
              }
            }}
          >
            <span aria-hidden="true" className={styles.snapHandleBar} />
          </div>
          <div className={styles.snapHeader}>
            <BaseDialog.Title className={styles.snapTitle}>
              {title}
            </BaseDialog.Title>
            <div className={styles.snapHeaderActions}>
              <button
                className={styles.snapBtn}
                onClick={() =>
                  setDetent((prev) => (prev === "half" ? "full" : "half"))
                }
                type="button"
              >
                {detent === "half" ? "全画面" : "半開き"}
              </button>
              <BaseDialog.Close
                render={
                  <button
                    aria-label="閉じる"
                    className={styles.snapBtn}
                    type="button"
                  >
                    <X aria-hidden="true" size={16} weight="bold" />
                  </button>
                }
              />
            </div>
          </div>
          <div className={styles.snapBody}>
            {children}
            {detent === "full" && fullContent ? (
              <div className={styles.snapExtraSection}>{fullContent}</div>
            ) : null}
          </div>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
