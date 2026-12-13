import { ArrowUpRight, Plus, Shuffle, Stack, X } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { useState } from "react";
import type { I484AccentId } from "../../src/index.ts";
import { Button } from "../../src/index.ts";
import styles from "../motion-catalog.module.css";

/* M-14: Hover Lift + Contact Press */
export function HoverLiftDemo({ scale }: { scale: number }) {
  return (
    <motion.button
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
    </motion.button>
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
        <motion.span
          animate={{ rotate: open ? 45 : 0 }}
          className={styles.expandPlus}
          transition={{
            type: "spring",
            visualDuration: 0.22 / scale,
            bounce: 0.15,
          }}
        >
          <Plus size={14} weight="bold" />
        </motion.span>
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
          <motion.div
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
          </motion.div>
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
            <motion.div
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
            </motion.div>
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
    <motion.button
      className={
        expanded
          ? `${styles.detailMorphCard} ${styles.detailMorphExpanded}`
          : styles.detailMorphCard
      }
      layout
      onClick={() => setExpanded((v) => !v)}
      transition={{
        layout: {
          type: "spring",
          visualDuration: 0.3 / scale,
          bounce: 0.12,
        },
      }}
      type="button"
    >
      <div className={styles.detailMorphTop}>
        <motion.span className={styles.detailMorphBadge} layout="position">
          01
        </motion.span>
        <motion.span className={styles.detailMorphTitle} layout="position">
          粒デザイン仕様
        </motion.span>
        <ArrowUpRight size={14} weight="bold" />
      </div>
      <AnimatePresence>
        {expanded ? (
          <motion.p
            animate={{ opacity: 1, y: 0 }}
            className={styles.detailMorphDesc}
            exit={{ opacity: 0, y: -4 }}
            initial={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.18 / scale }}
          >
            同じ 1px 黒線の粒のまま詳細へ広がり、元の位置へ戻ります。
          </motion.p>
        ) : null}
      </AnimatePresence>
    </motion.button>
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
            <motion.div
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
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </button>
  );
}
