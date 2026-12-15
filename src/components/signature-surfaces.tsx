import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { Plus, X } from "@phosphor-icons/react";
import type { PointerEvent, ReactElement, ReactNode } from "react";
import {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "../utils/cn.ts";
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
        className
      )}
      key={triggerKey}
    >
      {nodes.map((child, idx) => {
        const itemKey =
          isValidElement(child) && child.key !== null
            ? String(child.key)
            : `slot-${String(child)}`;
        return (
          <div
            className={
              dropping ? styles.pororonStackDropping : styles.pororonStackItem
            }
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
  ariaLabel = "カードを表裏反転",
  onFlippedChange,
  className,
}: FlipGrainCardProps) {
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
        aria-label={ariaLabel}
        aria-pressed={isFlipped}
        className={cn(styles.flipCardBtn, isFlipped && styles.flipCardFlipped)}
        onClick={toggle}
        type="button"
      >
        <span aria-hidden={isFlipped} className={styles.flipFace}>
          {front}
        </span>
        <span
          aria-hidden={!isFlipped}
          className={cn(styles.flipFace, styles.flipFaceBack)}
        >
          {back}
        </span>
      </button>
    </div>
  );
}

/* ============================================================================
 * 8. SwipeDismissCard (すーっ -> シャッ + 0fr collapse)
 * ============================================================================ */
export interface SwipeDismissCardProps {
  children: ReactNode;
  className?: string;
  dismissLabel?: string;
  onDismiss: () => void;
  thresholdPx?: number;
}

export function SwipeDismissCard({
  children,
  dismissLabel = "完了",
  thresholdPx = 84,
  onDismiss,
  className,
}: SwipeDismissCardProps) {
  const [offsetX, setOffsetX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [dismissing, setDismissing] = useState(false);
  const [collapsing, setCollapsing] = useState(false);
  const startX = useRef(0);

  const completeDismiss = useCallback(() => {
    setDismissing(true);
    window.setTimeout(() => setCollapsing(true), 60);
    window.setTimeout(onDismiss, 300);
  }, [onDismiss]);

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (dismissing) {
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    startX.current = e.clientX;
    setDragging(true);
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!dragging) {
      return;
    }
    const delta = Math.min(0, e.clientX - startX.current);
    setOffsetX(delta);
  }

  function onPointerUp() {
    if (!dragging) {
      return;
    }
    setDragging(false);
    if (Math.abs(offsetX) >= thresholdPx) {
      completeDismiss();
    } else {
      setOffsetX(0);
    }
  }

  return (
    <div
      className={cn(
        styles.swipeCollapse,
        collapsing && styles.swipeCollapseGone,
        className
      )}
    >
      <div className={styles.swipeCollapseInner}>
        <div className={styles.swipeShell}>
          <div
            aria-hidden="true"
            className={cn(
              styles.swipeBackdrop,
              dismissing && styles.swipeBackdropGone
            )}
          >
            {dismissLabel}
          </div>
          <div
            className={cn(
              styles.swipeCard,
              !(dragging || dismissing) && styles.swipeCardSettling,
              dismissing && styles.swipeCardDismissing
            )}
            onPointerCancel={onPointerUp}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            style={{
              transform: dismissing
                ? `translate3d(${offsetX - 24}px, 0, 0) scale(0.96)`
                : `translate3d(${offsetX}px, 0, 0)`,
              opacity: dismissing ? 0 : 1,
            }}
          >
            <div>{children}</div>
            <button
              aria-label={dismissLabel}
              className={styles.swipeDismissBtn}
              onClick={(e) => {
                e.stopPropagation();
                completeDismiss();
              }}
              onPointerDown={(e) => e.stopPropagation()}
              type="button"
            >
              <X size={14} weight="bold" />
            </button>
          </div>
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

export function ThumbBloomAction({
  items,
  ariaLabel = "アクションを展開",
  className,
}: ThumbBloomActionProps) {
  const [open, setOpen] = useState(false);

  const count = Math.max(1, items.length);
  const spreadDeg = count <= 3 ? 110 : 136;
  const startDeg = -90 - spreadDeg / 2;
  const radius = 64;

  return (
    <div className={cn(styles.bloomAnchor, className)}>
      {open
        ? items.map((item, idx) => {
            const angleDeg =
              count === 1 ? -90 : startDeg + (spreadDeg / (count - 1)) * idx;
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
        aria-label={ariaLabel}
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
  tabLabel = "めくる",
  peeled: controlledPeeled,
  defaultPeeled = false,
  onPeeledChange,
  className,
}: PeelRevealCardProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultPeeled);
  const isPeeled = controlledPeeled ?? uncontrolled;
  const startX = useRef<number | null>(null);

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
        onClick={() => setNext(!isPeeled)}
        onPointerDown={(e) => {
          startX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (startX.current === null) {
            return;
          }
          const dx = e.clientX - startX.current;
          startX.current = null;
          if (dx < -36 && !isPeeled) {
            setNext(true);
          } else if (dx > 36 && isPeeled) {
            setNext(false);
          }
        }}
        type="button"
      >
        <div>{cover}</div>
        <span className={styles.peelCornerTab}>{tabLabel}</span>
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

export function CollapseGrain({
  open,
  children,
  className,
}: CollapseGrainProps) {
  return (
    <div
      aria-hidden={!open}
      className={cn(
        styles.collapseGrid,
        open && styles.collapseGridOpen,
        className
      )}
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
  closeAriaLabel = "閉じる",
  children,
}: BottomSheetProps) {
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
        <BaseDialog.Backdrop className={styles.sheetBackdrop} />
        <BaseDialog.Popup className={styles.sheetPopup} ref={popupRef}>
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
            <BaseDialog.Title className={styles.sheetTitle}>
              {title}
            </BaseDialog.Title>
            <BaseDialog.Close
              render={
                <button
                  aria-label={closeAriaLabel}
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
        className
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
