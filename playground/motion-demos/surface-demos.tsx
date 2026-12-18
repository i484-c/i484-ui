import {
  ArrowUpRight,
  DotsSixVertical,
  Plus,
  Shuffle,
  Stack,
  X,
} from "@phosphor-icons/react";
import { AnimatePresence, m } from "motion/react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { useRef, useState } from "react";
import type { I484AccentId } from "../../src/index.ts";
import { Button } from "../../src/index.ts";
import styles from "../motion-catalog.module.css";

/* M-14: Hover Lift + Contact Press */
export function HoverLiftDemo({ scale }: { scale: number }) {
  return (
    <m.button
      className={styles.liftGrain}
      transition={{
        type: "spring",
        visualDuration: 0.24 / scale,
        bounce: 0.12,
      }}
      type="button"
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.98, y: 0 }}
    >
      <span className={styles.liftTitle}>乗せて・押す粒</span>
      <span className={styles.liftSub}>hover: -3px / tap: 0.98×</span>
    </m.button>
  );
}

/* M-15: Card Spotlight */
export function CardSpotlightDemo() {
  const [pos, setPos] = useState({ x: 50, y: 50, active: false });

  function handleMove(event: ReactPointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setPos({ x, y, active: true });
  }

  return (
    <div
      className={styles.spotlightGrain}
      onPointerLeave={() => setPos((p) => ({ ...p, active: false }))}
      onPointerMove={handleMove}
      style={{
        backgroundImage: pos.active
          ? `radial-gradient(150px circle at ${pos.x}% ${pos.y}%, color-mix(in oklch, var(--i484-accent) 18%, transparent), transparent 72%)`
          : undefined,
      }}
    >
      <span className={styles.liftTitle}>カーソルを乗せる</span>
      <span className={styles.liftSub}>1px 黒線の内側に淡い光が追従</span>
    </div>
  );
}

/* M-16: Intrinsic Height Expand (0fr -> 1fr) */
export function IntrinsicExpandDemo({ scale }: { scale: number }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={styles.expandBox}>
      <button
        aria-expanded={open}
        className={styles.expandTrigger}
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        <span>詳細をひらく（0fr → 1fr）</span>
        <m.span
          animate={{ rotate: open ? 45 : 0 }}
          className={styles.expandPlus}
          transition={{
            type: "spring",
            visualDuration: 0.22 / scale,
            bounce: 0.15,
          }}
        >
          <Plus size={14} weight="bold" />
        </m.span>
      </button>
      <div
        className={
          open
            ? `${styles.expandBodyWrap} ${styles.expandBodyOpen}`
            : styles.expandBodyWrap
        }
        style={{ transitionDuration: `${Math.round(240 / scale)}ms` }}
      >
        <div className={styles.expandBodyInner}>
          <p className={styles.expandCopy}>
            高さの数値計算なしで文字が潰れず展開します。
          </p>
        </div>
      </div>
    </div>
  );
}

/* M-17: Filter Reflow / FLIP */
const REFLOW_SEED: readonly {
  accent: I484AccentId;
  id: string;
  label: string;
}[] = [
  { id: "a", label: "藍", accent: "ai" },
  { id: "b", label: "深緑", accent: "fukamidori" },
  { id: "c", label: "柿", accent: "kaki" },
  { id: "d", label: "藤墨", accent: "fujizumi" },
];

export function FilterReflowDemo({ scale }: { scale: number }) {
  const [items, setItems] = useState([...REFLOW_SEED]);

  function shuffle() {
    setItems((prev) => {
      const next = [...prev];
      const first = next.shift();
      if (first) {
        next.push(first);
      }
      return next;
    });
  }

  return (
    <div className={styles.reflowWrap}>
      <div className={styles.reflowGrid}>
        {items.map((item) => (
          <m.div
            className={styles.reflowChip}
            data-i484-accent={item.accent}
            key={item.id}
            layout
            transition={{
              layout: {
                type: "spring",
                visualDuration: 0.28 / scale,
                bounce: 0.12,
              },
            }}
          >
            <span className={styles.reflowDot} />
            <span>{item.label}</span>
          </m.div>
        ))}
      </div>
      <Button onClick={shuffle} size="sm" variant="soft">
        <Shuffle size={14} weight="bold" />
        並び替え
      </Button>
    </div>
  );
}

/* M-18: Grain Add & Remove Gap Close */
export function GrainAddRemoveDemo({ scale }: { scale: number }) {
  const [list, setList] = useState([
    { id: 1, label: "粒 01" },
    { id: 2, label: "粒 02" },
    { id: 3, label: "粒 03" },
  ]);
  const [seq, setSeq] = useState(4);

  function addItem() {
    if (list.length >= 4) {
      return;
    }
    setList((prev) => [
      ...prev,
      { id: seq, label: `粒 ${String(seq).padStart(2, "0")}` },
    ]);
    setSeq((n) => n + 1);
  }

  function removeItem(id: number) {
    setList((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <div className={styles.addRemoveWrap}>
      <div className={styles.addRemoveRow}>
        <AnimatePresence initial={false} mode="popLayout">
          {list.map((item) => (
            <m.div
              animate={{ opacity: 1, scale: 1 }}
              className={styles.addRemovePill}
              exit={{ opacity: 0, scale: 0.72 }}
              initial={{ opacity: 0, scale: 0.72 }}
              key={item.id}
              layout
              transition={{
                type: "spring",
                visualDuration: 0.24 / scale,
                bounce: 0.16,
              }}
            >
              <span>{item.label}</span>
              <button
                aria-label={`${item.label}を削除`}
                className={styles.addRemoveX}
                onClick={() => removeItem(item.id)}
                type="button"
              >
                <X size={11} weight="bold" />
              </button>
            </m.div>
          ))}
        </AnimatePresence>
      </div>
      <Button
        disabled={list.length >= 4}
        onClick={addItem}
        size="sm"
        variant="soft"
      >
        <Plus size={13} weight="bold" />
        粒を追加
      </Button>
    </div>
  );
}

/* M-19: Shared Element List -> Detail Morph */
export function SharedDetailMorphDemo({ scale }: { scale: number }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <button
      aria-expanded={expanded}
      className={
        expanded
          ? `${styles.detailMorphCard} ${styles.detailMorphExpanded}`
          : styles.detailMorphCard
      }
      onClick={() => setExpanded((v) => !v)}
      style={
        {
          "--morph-dur": `${Math.round(300 / scale)}ms`,
          "--morph-fade-dur": `${Math.round(130 / scale)}ms`,
        } as CSSProperties
      }
      type="button"
    >
      <div className={styles.detailMorphTop}>
        <span className={styles.detailMorphBadge}>01</span>
        <span className={styles.detailMorphTitle}>粒デザイン仕様</span>
        <span
          aria-hidden="true"
          className={
            expanded
              ? `${styles.detailMorphIcon} ${styles.detailMorphIconOpen}`
              : styles.detailMorphIcon
          }
        >
          <ArrowUpRight size={14} weight="bold" />
        </span>
      </div>
      <div
        aria-hidden={!expanded}
        className={
          expanded
            ? `${styles.detailMorphBody} ${styles.detailMorphBodyOpen}`
            : styles.detailMorphBody
        }
      >
        <div className={styles.detailMorphBodyInner}>
          <p className={styles.detailMorphDesc}>
            同じ 1px 黒線の粒のまま詳細へ広がり、元の位置へ戻ります。
          </p>
        </div>
      </div>
    </button>
  );
}

/* M-20: Stacked Grain Deck Flip */
const DECK_CARDS = [
  { id: "d1", title: "1枚目 · 藍の粒", accent: "ai" as const },
  { id: "d2", title: "2枚目 · 深緑の粒", accent: "fukamidori" as const },
  { id: "d3", title: "3枚目 · 柿の粒", accent: "kaki" as const },
];

export function StackedDeckDemo({ scale }: { scale: number }) {
  const [order, setOrder] = useState(DECK_CARDS);

  function nextCard() {
    setOrder((prev) => {
      const [head, ...rest] = prev;
      return head ? [...rest, head] : prev;
    });
  }

  return (
    <button
      aria-label="重なったカードをめくる"
      className={styles.deckStageBtn}
      onClick={nextCard}
      type="button"
    >
      <div className={styles.deckStack}>
        <AnimatePresence initial={false} mode="popLayout">
          {order.map((card, idx) => (
            <m.div
              animate={{
                y: idx * 6,
                scale: 1 - idx * 0.05,
                opacity: 1 - idx * 0.22,
                zIndex: order.length - idx,
              }}
              className={styles.deckCard}
              data-i484-accent={card.accent}
              exit={{ x: 64, opacity: 0, rotate: 4 }}
              initial={{ y: 12, scale: 0.9, opacity: 0 }}
              key={card.id}
              transition={{
                type: "spring",
                visualDuration: 0.28 / scale,
                bounce: 0.14,
              }}
            >
              <span className={styles.reflowDot} />
              <span>{card.title}</span>
              <Stack size={13} weight="bold" />
            </m.div>
          ))}
        </AnimatePresence>
      </div>
    </button>
  );
}

/* R-15: Drag & Drop Reorder Grain (むにっ -> 1:1 すーっ -> きゅぽんっ) */
interface DndGrainItem {
  accent: I484AccentId;
  id: string;
  label: string;
}

const INITIAL_DND_ITEMS: readonly DndGrainItem[] = [
  { id: "dnd-1", label: "藍の粒", accent: "ai" },
  { id: "dnd-2", label: "深緑の粒", accent: "fukamidori" },
  { id: "dnd-3", label: "朱の粒", accent: "shu" },
];

const DND_SLOT = 50; // 44px height + 6px gap

function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  const [moved] = next.splice(from, 1);
  if (moved !== undefined) {
    next.splice(to, 0, moved);
  }
  return next;
}

interface DndDragState {
  fromIdx: number;
  id: string;
  toIdx: number;
}

function computeDndSlotVisual(
  idx: number,
  isDragging: boolean,
  dragState: DndDragState | null
): { displayNum: number; shiftPx: number } {
  if (!dragState) {
    return { shiftPx: 0, displayNum: idx + 1 };
  }
  if (isDragging) {
    return { shiftPx: 0, displayNum: dragState.toIdx + 1 };
  }
  const movingDown =
    dragState.fromIdx < dragState.toIdx &&
    idx > dragState.fromIdx &&
    idx <= dragState.toIdx;
  if (movingDown) {
    return { shiftPx: -DND_SLOT, displayNum: idx };
  }
  const movingUp =
    dragState.fromIdx > dragState.toIdx &&
    idx >= dragState.toIdx &&
    idx < dragState.fromIdx;
  if (movingUp) {
    return { shiftPx: DND_SLOT, displayNum: idx + 2 };
  }
  return { shiftPx: 0, displayNum: idx + 1 };
}

export function DragReorderGrainDemo({ scale }: { scale: number }) {
  const [items, setItems] =
    useState<readonly DndGrainItem[]>(INITIAL_DND_ITEMS);
  const [dragState, setDragState] = useState<DndDragState | null>(null);
  const dragRef = useRef<{
    dy: number;
    el: HTMLButtonElement | null;
    fromIdx: number;
    id: string;
    startY: number;
    toIdx: number;
  } | null>(null);
  const rowRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  function animateSettle(
    el: HTMLButtonElement | undefined,
    fromY: number,
    fromScale: number
  ) {
    if (!el || typeof el.animate !== "function") {
      return;
    }
    const reduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.i484ReducedMotion === "true";
    if (reduced) {
      return;
    }
    el.animate(
      [
        {
          transform: `translate3d(0, ${fromY}px, 0) scale(${fromScale})`,
        },
        {
          transform: "translate3d(0, 1.5px, 0) scale(0.99)",
          offset: 0.66,
        },
        {
          transform: "translate3d(0, 0, 0) scale(1)",
        },
      ],
      {
        duration: Math.round(220 / scale),
        easing: "cubic-bezier(0.2, 0.9, 0.3, 1)",
      }
    );
  }

  function handlePointerDown(
    e: ReactPointerEvent<HTMLButtonElement>,
    id: string,
    idx: number
  ) {
    if (e.button !== 0 && e.pointerType === "mouse") {
      return;
    }
    if (e.pointerType === "touch") {
      e.preventDefault();
    }
    const el = e.currentTarget;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
    dragRef.current = {
      id,
      fromIdx: idx,
      toIdx: idx,
      startY: e.clientY,
      dy: 0,
      el,
    };
    setDragState({ id, fromIdx: idx, toIdx: idx });
    el.style.transform = "translate3d(0, 0, 0) scale(1.03)";
  }

  function handlePointerMove(e: ReactPointerEvent<HTMLButtonElement>) {
    const d = dragRef.current;
    if (!d?.el) {
      return;
    }
    let dy = e.clientY - d.startY;
    const maxUp = -d.fromIdx * DND_SLOT;
    const maxDown = (items.length - 1 - d.fromIdx) * DND_SLOT;

    // Rubber-band past top/bottom edges
    if (dy < maxUp) {
      dy = maxUp + (dy - maxUp) * 0.22;
    } else if (dy > maxDown) {
      dy = maxDown + (dy - maxDown) * 0.22;
    }

    d.dy = dy;
    d.el.style.transform = `translate3d(0, ${dy}px, 0) scale(1.03)`;

    const nextToIdx = Math.max(
      0,
      Math.min(items.length - 1, Math.round(d.fromIdx + dy / DND_SLOT))
    );
    if (nextToIdx !== d.toIdx) {
      d.toIdx = nextToIdx;
      setDragState({ id: d.id, fromIdx: d.fromIdx, toIdx: nextToIdx });
    }
  }

  function handlePointerUp() {
    const d = dragRef.current;
    if (!d) {
      return;
    }
    const { id, fromIdx, toIdx, dy, el } = d;
    dragRef.current = null;
    if (el) {
      el.style.transform = "";
    }
    setDragState(null);

    const residualY = dy - (toIdx - fromIdx) * DND_SLOT;
    if (fromIdx !== toIdx) {
      setItems((prev) => moveItem(prev, fromIdx, toIdx));
    }
    window.requestAnimationFrame(() => {
      animateSettle(rowRefs.current.get(id), residualY, 1.03);
    });
  }

  function handleKeyDown(e: React.KeyboardEvent, idx: number, id: string) {
    if (e.key === "ArrowUp" && idx > 0) {
      e.preventDefault();
      setItems((prev) => moveItem(prev, idx, idx - 1));
      window.requestAnimationFrame(() => {
        animateSettle(rowRefs.current.get(id), DND_SLOT, 1);
      });
    } else if (e.key === "ArrowDown" && idx < items.length - 1) {
      e.preventDefault();
      setItems((prev) => moveItem(prev, idx, idx + 1));
      window.requestAnimationFrame(() => {
        animateSettle(rowRefs.current.get(id), -DND_SLOT, 1);
      });
    }
  }

  return (
    <ul aria-label="ドラッグ並び替えデモ" className={styles.dndList}>
      {items.map((item, idx) => {
        const isDragging = dragState?.id === item.id;
        const { shiftPx, displayNum } = computeDndSlotVisual(
          idx,
          isDragging,
          dragState
        );

        return (
          <li
            className={styles.dndSlot}
            key={item.id}
            style={{
              zIndex: isDragging ? 10 : 1,
              transform:
                shiftPx === 0 ? undefined : `translate3d(0, ${shiftPx}px, 0)`,
              transition:
                dragState && !isDragging
                  ? `transform ${Math.round(220 / scale)}ms cubic-bezier(0.2, 0.9, 0.3, 1)`
                  : "none",
            }}
          >
            <button
              className={`${styles.dndRow} ${isDragging ? styles.dndRowDragging : ""}`}
              data-i484-accent={item.accent}
              onContextMenu={(e) => e.preventDefault()}
              onKeyDown={(e) => handleKeyDown(e, idx, item.id)}
              onPointerCancel={handlePointerUp}
              onPointerDown={(e) => handlePointerDown(e, item.id, idx)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              ref={(node) => {
                if (node) {
                  rowRefs.current.set(item.id, node);
                } else {
                  rowRefs.current.delete(item.id);
                }
              }}
              type="button"
            >
              <DotsSixVertical
                aria-hidden="true"
                className={styles.dndGrip}
                size={16}
                weight="bold"
              />
              <span aria-hidden="true" className={styles.dndDot} />
              <span className={styles.dndLabel}>{item.label}</span>
              <span className={styles.dndIndex}>0{displayNum}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
