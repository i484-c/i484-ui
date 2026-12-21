import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { Check, Plus, X } from "@phosphor-icons/react";
import type { PointerEvent, ReactElement, ReactNode } from "react";
import { Children, isValidElement, useCallback, useEffect, useRef, useState } from "react";

import { cn } from "../utils/cn.ts";
import { useI484Direction, useI484T } from "./i18n.tsx";

import styles from "./signature-grains.module.css";

/* ============================================================================
 * 6. PororonStack (すーっ -> ポロロン / 下向きポロロン)
 * ============================================================================ */
export interface PororonStackProps {
  children: ReactNode;
  className?: string;
  direction?: "row" | "column";
  dropping?: boolean;
  /** Increment to replay the user-triggered cascade */
  triggerKey?: number | string;
}

export function PororonStack({
  children,
  direction = "row",
  dropping = false,
  triggerKey = 0,
  className,
}: PororonStackProps) {
  const nodes = Children.toArray(children);

  return (
    <div
      className={cn(
        styles.pororonStack,
        direction === "column" && styles.pororonStackColumn,
        className,
      )}
      key={triggerKey}
    >
      {nodes.map((child, idx) => {
        const itemKey =
          isValidElement(child) && child.key !== null ? String(child.key) : `slot-${String(child)}`;
        return (
          <div
            className={dropping ? styles.pororonStackDropping : styles.pororonStackItem}
            key={itemKey}
            style={{
              ["--i484-i" as string]: dropping
                ? Math.min(nodes.length - 1 - idx, 5)
                : Math.min(idx, 5),
            }}
          >
            {child}
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * 7. FlipGrainCard (むにっ -> くるん -> ぷるん)
 * ============================================================================ */
export interface FlipGrainCardProps {
  ariaLabel?: string;
  back: ReactNode;
  className?: string;
  defaultFlipped?: boolean;
  flipped?: boolean;
  front: ReactNode;
  onFlippedChange?: (flipped: boolean) => void;
}

export function FlipGrainCard({
  front,
  back,
  flipped: controlledFlipped,
  defaultFlipped = false,
  ariaLabel,
  onFlippedChange,
  className,
}: FlipGrainCardProps) {
  const t = useI484T();
  const resolvedAriaLabel = ariaLabel ?? t("flipCardAria", "カードを表裏反転");
  const [uncontrolled, setUncontrolled] = useState(defaultFlipped);
  const isFlipped = controlledFlipped ?? uncontrolled;

  function toggle() {
    const next = !isFlipped;
    if (controlledFlipped === undefined) {
      setUncontrolled(next);
    }
    onFlippedChange?.(next);
  }

  return (
    <div className={cn(styles.flipScene, className)}>
      <button
        aria-pressed={isFlipped}
        className={cn(styles.flipCardBtn, isFlipped && styles.flipCardFlipped)}
        onClick={toggle}
        type="button"
      >
        <span className={styles.srOnly}>{resolvedAriaLabel}</span>
        <span
          aria-hidden={isFlipped}
          className={cn(styles.flipFace, isFlipped && styles.flipFaceHidden)}
        >
          {front}
        </span>
        <span
          aria-hidden={!isFlipped}
          className={cn(styles.flipFace, styles.flipFaceBack, !isFlipped && styles.flipFaceHidden)}
        >
          {back}
        </span>
      </button>
    </div>
  );
}

/* ============================================================================
 * 8. SwipeDismissCard (むにっ -> すーっ -> きゅぽんっ -> すーっ / キャンセル: ぷるん)
 * ============================================================================ */
export interface SwipeDismissCardProps {
  children: ReactNode;
  className?: string;
  dismissLabel?: string;
  onDismiss: () => void;
  thresholdPx?: number;
}

const SWIPE_RIGHT_RUBBER = 0.16;
const SWIPE_OVER_RUBBER = 0.28;
const SWIPE_DEADZONE_PX = 4;

function mapSwipeOffset(rawDx: number, thresholdPx: number): number {
  if (rawDx > 0) {
    return rawDx * SWIPE_RIGHT_RUBBER;
  }
  const abs = -rawDx;
  if (abs <= thresholdPx) {
    return rawDx;
  }
  return -(thresholdPx + (abs - thresholdPx) * SWIPE_OVER_RUBBER);
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

interface SwipeDragState {
  active: boolean;
  armed: boolean;
  engaged: boolean;
  offsetX: number;
  pointerId: number;
  startX: number;
  startY: number;
}

export function SwipeDismissCard({
  children,
  dismissLabel,
  thresholdPx = 76,
  onDismiss,
  className,
}: SwipeDismissCardProps) {
  const t = useI484T();
  const dir = useI484Direction();
  const directionFactor = dir === "rtl" ? -1 : 1;
  const resolvedDismissLabel = dismissLabel ?? t("done", "完了");
  const [armed, setArmed] = useState(false);
  const slotRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);

  const dragRef = useRef<SwipeDragState>({
    active: false,
    engaged: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    offsetX: 0,
    armed: false,
  });
  const dismissedRef = useRef<boolean>(false);
  const settleAnimRef = useRef<Animation | null>(null);
  const mountedRef = useRef<boolean>(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      settleAnimRef.current?.cancel();
    };
  }, []);

  const syncVisual = useCallback(
    (x: number, pressing: boolean) => {
      const cardEl = cardRef.current;
      if (cardEl) {
        const scale = pressing ? 0.985 : 1;
        cardEl.style.transform = `translate3d(${x}px, 0, 0) scale(${scale})`;
      }
      const pillEl = pillRef.current;
      if (pillEl) {
        const progress = Math.min(1, Math.max(0, (-x * directionFactor) / thresholdPx));
        pillEl.style.opacity = String(progress);
        if (progress < 1) {
          pillEl.style.transform = `scale(${0.82 + 0.18 * progress})`;
        } else {
          pillEl.style.transform = "";
        }
      }
    },
    [directionFactor, thresholdPx],
  );

  const settleBackPurun = useCallback(
    (fromX: number) => {
      const cardEl = cardRef.current;
      const pillEl = pillRef.current;
      if (pillEl) {
        pillEl.style.opacity = "0";
        pillEl.style.transform = "scale(0.82)";
      }
      if (!cardEl) {
        return;
      }
      settleAnimRef.current?.cancel();
      if (prefersReducedMotion() || Math.abs(fromX) < 1) {
        cardEl.style.transform = "translate3d(0, 0, 0) scale(1)";
        return;
      }
      const logicalFromX = fromX * directionFactor;
      const overshoot = (logicalFromX < 0 ? 4 : -3) * directionFactor;
      const restX = -1 * directionFactor;
      const anim = cardEl.animate(
        [
          { transform: `translate3d(${fromX}px, 0, 0) scale(0.985)` },
          {
            transform: `translate3d(${overshoot}px, 0, 0) scale(1.01)`,
            offset: 0.56,
          },
          { transform: `translate3d(${restX}px, 0, 0) scale(0.996)`, offset: 0.82 },
          { transform: "translate3d(0, 0, 0) scale(1)" },
        ],
        {
          duration: 260,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        },
      );
      settleAnimRef.current = anim;
      anim.onfinish = () => {
        cardEl.style.transform = "translate3d(0, 0, 0) scale(1)";
        if (settleAnimRef.current === anim) {
          settleAnimRef.current = null;
        }
      };
    },
    [directionFactor],
  );

  const runDismiss = useCallback(
    async (via: "swipe" | "button") => {
      if (dismissedRef.current) {
        return;
      }
      dismissedRef.current = true;
      settleAnimRef.current?.cancel();

      const slotEl = slotRef.current;
      const cardEl = cardRef.current;
      const pillEl = pillRef.current;

      if (!(slotEl && cardEl) || prefersReducedMotion()) {
        onDismiss();
        return;
      }

      const startX = dragRef.current.offsetX;
      const exitX = via === "swipe" ? startX - 44 * directionFactor : 0;

      // Phase 1: きゅぽんっ -> すーっ (粒が静かに抜ける)
      cardEl.animate(
        [
          {
            transform: `translate3d(${startX}px, 0, 0) scale(${via === "swipe" ? 0.985 : 1})`,
            opacity: 1,
          },
          {
            transform: `translate3d(${exitX}px, 0, 0) scale(0.94)`,
            opacity: 0,
          },
        ],
        {
          duration: 150,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards",
        },
      );

      if (pillEl && via === "swipe") {
        pillEl.animate(
          [
            { transform: "scale(1.08)", opacity: 1 },
            { transform: "scale(0.86)", opacity: 0 },
          ],
          {
            duration: 140,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "forwards",
          },
        );
      }

      // Phase 2: すーっ (実測高さ + 余白を1本のWAAPIで完全に0pxへ詰め、終了後にアンマウント)
      const rect = slotEl.getBoundingClientRect();
      const marginBottom = Number.parseFloat(window.getComputedStyle(slotEl).marginBottom || "0");

      slotEl.style.overflow = "hidden";
      slotEl.style.pointerEvents = "none";

      const collapseAnim = slotEl.animate(
        [
          {
            height: `${rect.height}px`,
            marginBottom: `${marginBottom}px`,
            opacity: 1,
          },
          {
            height: "0px",
            marginBottom: "0px",
            opacity: 0,
          },
        ],
        {
          delay: 65,
          duration: 210,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards",
        },
      );

      try {
        await collapseAnim.finished;
      } catch {
        // Animation cancelled on unmount
        return;
      }
      if (mountedRef.current) {
        onDismiss();
      }
    },
    [directionFactor, onDismiss],
  );

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (dismissedRef.current || e.button > 0) {
      return;
    }
    settleAnimRef.current?.cancel();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      engaged: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      offsetX: 0,
      armed: false,
    };
    syncVisual(0, true);
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) {
      return;
    }
    const rawDx = e.clientX - d.startX;
    const rawDy = e.clientY - d.startY;
    if (!d.engaged) {
      if (Math.abs(rawDx) < SWIPE_DEADZONE_PX && Math.abs(rawDy) < SWIPE_DEADZONE_PX) {
        return;
      }
      if (Math.abs(rawDy) > Math.abs(rawDx)) {
        d.active = false;
        syncVisual(0, false);
        return;
      }
      d.engaged = true;
    }
    const logicalDx = rawDx * directionFactor;
    const nextX = mapSwipeOffset(logicalDx, thresholdPx) * directionFactor;
    d.offsetX = nextX;
    syncVisual(nextX, true);

    const nextArmed = -logicalDx >= thresholdPx;
    if (nextArmed !== d.armed) {
      d.armed = nextArmed;
      setArmed(nextArmed);
    }
  }

  function finishPointer(e: PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) {
      return;
    }
    d.active = false;
    if (d.armed) {
      runDismiss("swipe");
    } else {
      const fromX = d.offsetX;
      d.offsetX = 0;
      setArmed(false);
      settleBackPurun(fromX);
    }
  }

  return (
    <div className={cn(styles.swipeSlot, className)} ref={slotRef}>
      <div className={styles.swipeShell}>
        <div aria-hidden="true" className={styles.swipeTrack}>
          <span
            className={cn(styles.swipeConfirmPill, armed && styles.swipeConfirmPillArmed)}
            ref={pillRef}
          >
            <Check size={12} weight="bold" />
            <span>{resolvedDismissLabel}</span>
          </span>
        </div>
        <div
          className={styles.swipeCard}
          onPointerCancel={finishPointer}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={finishPointer}
          ref={cardRef}
        >
          <div className={styles.swipeBody}>{children}</div>
          <button
            aria-label={resolvedDismissLabel}
            className={styles.swipeDismissBtn}
            onClick={(e) => {
              e.stopPropagation();
              runDismiss("button");
            }}
            onPointerDown={(e) => e.stopPropagation()}
            type="button"
          >
            <X size={14} weight="bold" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 9. ThumbBloomAction (むにっ -> ポロロン -> きゅぽんっ)
 * ============================================================================ */
export interface ThumbBloomItem {
  icon: ReactNode;
  id: string;
  label: string;
  onSelect: () => void;
}

export interface ThumbBloomActionProps {
  ariaLabel?: string;
  className?: string;
  items: readonly ThumbBloomItem[];
}

export function ThumbBloomAction({ items, ariaLabel, className }: ThumbBloomActionProps) {
  const t = useI484T();
  const resolvedAriaLabel = ariaLabel ?? t("bloomActionAria", "アクションを展開");
  const [open, setOpen] = useState(false);

  const count = Math.max(1, items.length);
  const spreadDeg = count <= 3 ? 110 : 136;
  const startDeg = -90 - spreadDeg / 2;
  const radius = 64;

  return (
    <div className={cn(styles.bloomAnchor, className)}>
      {open
        ? items.map((item, idx) => {
            const angleDeg = count === 1 ? -90 : startDeg + (spreadDeg / (count - 1)) * idx;
            const rad = (angleDeg * Math.PI) / 180;
            const bx = Math.round(Math.cos(rad) * radius);
            const by = Math.round(Math.sin(rad) * radius);
            return (
              <button
                aria-label={item.label}
                className={styles.bloomPetal}
                key={item.id}
                onClick={() => {
                  item.onSelect();
                  setOpen(false);
                }}
                style={{
                  ["--bx" as string]: `${bx}px`,
                  ["--by" as string]: `${by}px`,
                  ["--i484-i" as string]: idx,
                }}
                title={item.label}
                type="button"
              >
                {item.icon}
              </button>
            );
          })
        : null}

      <button
        aria-expanded={open}
        aria-label={resolvedAriaLabel}
        className={cn(styles.bloomTrigger, open && styles.bloomTriggerOpen)}
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        <span className={styles.bloomTriggerIcon}>
          <Plus size={20} weight="bold" />
        </span>
      </button>
    </div>
  );
}

/* ============================================================================
 * 10. PeelRevealCard (めくっ -> すーっ, tap & swipe friendly)
 * ============================================================================ */
export interface PeelRevealCardProps {
  className?: string;
  cover: ReactNode;
  defaultPeeled?: boolean;
  onPeeledChange?: (peeled: boolean) => void;
  peeled?: boolean;
  reveal: ReactNode;
  tabLabel?: string;
}

export function PeelRevealCard({
  cover,
  reveal,
  tabLabel,
  peeled: controlledPeeled,
  defaultPeeled = false,
  onPeeledChange,
  className,
}: PeelRevealCardProps) {
  const t = useI484T();
  const dir = useI484Direction();
  const isRtl = dir === "rtl";
  const resolvedTabLabel = tabLabel ?? t("peelTabLabel", "めくる");
  const [uncontrolled, setUncontrolled] = useState(defaultPeeled);
  const isPeeled = controlledPeeled ?? uncontrolled;
  const startX = useRef<number | null>(null);
  const suppressClickRef = useRef(false);

  function setNext(next: boolean) {
    if (controlledPeeled === undefined) {
      setUncontrolled(next);
    }
    onPeeledChange?.(next);
  }

  return (
    <div className={cn(styles.peelCard, className)}>
      <div className={styles.peelUnder}>{reveal}</div>
      <button
        aria-expanded={isPeeled}
        className={cn(styles.peelCover, isPeeled && styles.peelCoverPeeled)}
        onClick={() => {
          if (suppressClickRef.current) {
            suppressClickRef.current = false;
            return;
          }
          setNext(!isPeeled);
        }}
        onPointerCancel={() => {
          startX.current = null;
          suppressClickRef.current = false;
        }}
        onKeyDown={() => {
          suppressClickRef.current = false;
        }}
        onPointerDown={(e) => {
          startX.current = e.clientX;
          suppressClickRef.current = false;
        }}
        onPointerUp={(e) => {
          if (startX.current === null) {
            return;
          }
          const dx = (e.clientX - startX.current) * (isRtl ? -1 : 1);
          startX.current = null;
          if (dx < -36 && !isPeeled) {
            suppressClickRef.current = true;
            setNext(true);
          } else if (dx > 36 && isPeeled) {
            suppressClickRef.current = true;
            setNext(false);
          }
        }}
        type="button"
      >
        <div>{cover}</div>
        <span className={styles.peelCornerTab}>{resolvedTabLabel}</span>
      </button>
    </div>
  );
}

/* ============================================================================
 * 13. CollapseGrain (すーっ / CSS Grid 0fr <-> 1fr zero-jump container)
 * ============================================================================ */
export interface CollapseGrainProps {
  children: ReactNode;
  className?: string;
  open: boolean;
}

export function CollapseGrain({ open, children, className }: CollapseGrainProps) {
  return (
    <div
      aria-hidden={!open}
      className={cn(styles.collapseGrid, open && styles.collapseGridOpen, className)}
    >
      <div className={styles.collapseInner}>{children}</div>
    </div>
  );
}

/* ============================================================================
 * 14. BottomSheet (すーっ / mobile-first swipe-to-dismiss sheet)
 * ============================================================================ */
export interface BottomSheetProps {
  children: ReactNode;
  closeAriaLabel?: string;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  title: string;
  trigger?: ReactElement;
}

export function BottomSheet({
  trigger,
  open: controlledOpen,
  onOpenChange,
  title,
  closeAriaLabel,
  children,
}: BottomSheetProps) {
  const t = useI484T();
  const dir = useI484Direction();
  const resolvedCloseAriaLabel = closeAriaLabel ?? t("close", "閉じる");
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const popupRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<boolean>(false);
  const startYRef = useRef(0);
  const dragYRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const isOpen = controlledOpen ?? uncontrolledOpen;

  const resetPopupTransform = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    dragYRef.current = 0;
    draggingRef.current = false;
    const popup = popupRef.current;
    if (popup) {
      popup.style.transition = "";
      popup.style.transform = "";
    }
  }, []);

  useEffect(() => resetPopupTransform, [resetPopupTransform]);

  function setOpen(next: boolean) {
    if (controlledOpen === undefined) {
      setUncontrolledOpen(next);
    }
    if (!next) {
      resetPopupTransform();
    }
    onOpenChange?.(next);
  }

  function applyDragY(nextY: number) {
    dragYRef.current = nextY;
    if (rafRef.current !== null) {
      return;
    }
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const popup = popupRef.current;
      if (popup && draggingRef.current) {
        popup.style.transition = "none";
        popup.style.transform = `translate3d(0, ${dragYRef.current}px, 0)`;
      }
    });
  }

  return (
    <BaseDialog.Root onOpenChange={setOpen} open={isOpen}>
      {trigger ? <BaseDialog.Trigger render={trigger} /> : null}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={styles.sheetBackdrop} dir={dir} />
        <BaseDialog.Popup className={styles.sheetPopup} dir={dir} ref={popupRef}>
          <div
            className={styles.sheetHandleArea}
            onPointerCancel={resetPopupTransform}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              startYRef.current = e.clientY;
              dragYRef.current = 0;
              draggingRef.current = true;
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) {
                return;
              }
              applyDragY(Math.max(0, e.clientY - startYRef.current));
            }}
            onPointerUp={() => {
              if (!draggingRef.current) {
                return;
              }
              const finalY = dragYRef.current;
              resetPopupTransform();
              if (finalY > 72) {
                setOpen(false);
              }
            }}
          >
            <span aria-hidden="true" className={styles.sheetHandleBar} />
          </div>
          <div className={styles.sheetHeader}>
            <BaseDialog.Title className={styles.sheetTitle}>{title}</BaseDialog.Title>
            <BaseDialog.Close
              render={
                <button
                  aria-label={resolvedCloseAriaLabel}
                  className={styles.sheetCloseBtn}
                  type="button"
                >
                  <X aria-hidden="true" size={16} weight="bold" />
                </button>
              }
            />
          </div>
          <div className={styles.sheetBody}>{children}</div>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

/* ============================================================================
 * 15. AutoHeightGrain (すーっ / ResizeObserver smooth height container)
 * ============================================================================ */
export interface AutoHeightGrainProps {
  children: ReactNode;
  className?: string;
}

export function AutoHeightGrain({ children, className }: AutoHeightGrainProps) {
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [height, setHeight] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    const el = innerRef.current;
    if (!el || typeof ResizeObserver === "undefined") {
      return;
    }

    let measuredOnce = false;
    const observer = new ResizeObserver(() => {
      const next = Math.ceil(el.getBoundingClientRect().height);
      if (!measuredOnce) {
        measuredOnce = true;
        setHeight(next);
        window.requestAnimationFrame(() => setReady(true));
        return;
      }
      setHeight((prev) => {
        if (prev !== null && Math.abs(prev - next) < 1) {
          return prev;
        }
        setAnimating(true);
        return next;
      });
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={cn(
        styles.autoHeightWrap,
        !ready && styles.autoHeightNoTransition,
        animating && styles.autoHeightClip,
        className,
      )}
      onTransitionEnd={(e) => {
        if (e.propertyName === "height") {
          setAnimating(false);
        }
      }}
      style={height === null ? undefined : { height: `${height}px` }}
    >
      <div className={styles.autoHeightInner} ref={innerRef}>
        {children}
      </div>
    </div>
  );
}
