import { AnimatePresence, motion } from "motion/react";
import type {
  CSSProperties,
  HTMLAttributes,
  KeyboardEvent,
  ReactNode,
} from "react";
import { useMemo, useRef } from "react";
import {
  I484_SPRING_GLIDE,
  I484_TRANSITION_EXIT,
  I484_VARIANTS,
} from "../tokens/motion.ts";
import type { I484AccentId } from "../tokens/palette.ts";
import { I484_PALETTE } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import styles from "./card-deck.module.css";

export interface CardDeckItemBase {
  accent?: I484AccentId;
  category?: string;
  id: string;
}

export interface CardDeckRenderContext {
  accent: I484AccentId;
  index: number;
  selected: boolean;
}

export interface CardDeckDataProps<T extends CardDeckItemBase>
  extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  /** Auto-assign 12 Japanese pigments cyclically by category */
  autoAccentByCategory?: boolean;
  children?: never;
  /** Fixed responsive column count (2 | 3 | 4) */
  columns?: 2 | 3 | 4;
  items: readonly T[];
  /** Enable arrow-key navigation + Enter/Space selection (default: true) */
  keyboardNav?: boolean;
  minCardWidth?: number;
  onSelect?: (id: string) => void;
  renderCard: (item: T, ctx: CardDeckRenderContext) => ReactNode;
  selectedId?: string | null;
}

export interface CardDeckChildrenProps extends HTMLAttributes<HTMLDivElement> {
  autoAccentByCategory?: never;
  children: ReactNode;
  columns?: 2 | 3 | 4;
  items?: never;
  keyboardNav?: never;
  /** Minimum width of each card column in px (default: 280) */
  minCardWidth?: number;
  onSelect?: never;
  renderCard?: never;
  selectedId?: never;
}

export type CardDeckProps<T extends CardDeckItemBase = CardDeckItemBase> =
  | CardDeckDataProps<T>
  | CardDeckChildrenProps;

function getColumnClass(columns?: 2 | 3 | 4) {
  if (columns === 2) {
    return styles.deckCols2;
  }
  if (columns === 3) {
    return styles.deckCols3;
  }
  if (columns === 4) {
    return styles.deckCols4;
  }
}

function getEffectiveColumns(
  container: HTMLElement | null,
  fallback?: 2 | 3 | 4
): number {
  if (!container || typeof window === "undefined") {
    return fallback ?? 3;
  }
  const tpl = window.getComputedStyle(container).gridTemplateColumns;
  if (!tpl) {
    return fallback ?? 3;
  }
  const cols = tpl.split(" ").filter(Boolean).length;
  return Math.max(1, cols);
}

function computeNextDeckIndex(
  key: string,
  index: number,
  length: number,
  cols: number
): number | null {
  switch (key) {
    case "ArrowRight":
      return Math.min(length - 1, index + 1);
    case "ArrowLeft":
      return Math.max(0, index - 1);
    case "ArrowDown":
      return Math.min(length - 1, index + cols);
    case "ArrowUp":
      return Math.max(0, index - cols);
    case "Home":
      return 0;
    case "End":
      return length - 1;
    default:
      return null;
  }
}

export function CardDeck<T extends CardDeckItemBase = CardDeckItemBase>(
  props: CardDeckProps<T>
) {
  const deckRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<Array<HTMLDivElement | null>>([]);

  const isDataMode = Array.isArray(props.items);
  const dataItems = isDataMode ? props.items : undefined;
  const autoAccent = isDataMode ? (props.autoAccentByCategory ?? false) : false;

  const categoryAccentMap = useMemo(() => {
    const map = new Map<string, I484AccentId>();
    if (!(dataItems && autoAccent)) {
      return map;
    }
    let idx = 0;
    for (const item of dataItems) {
      const cat = item.category;
      if (cat && !map.has(cat)) {
        const swatch = I484_PALETTE[idx % I484_PALETTE.length];
        if (swatch) {
          map.set(cat, swatch.id);
        }
        idx += 1;
      }
    }
    return map;
  }, [dataItems, autoAccent]);

  if (!isDataMode) {
    const {
      minCardWidth = 280,
      columns,
      className,
      style,
      children,
      ...rest
    } = props as CardDeckChildrenProps;
    const deckStyle: CSSProperties = {
      ...style,
      ["--i484-deck-min" as string]: `${minCardWidth}px`,
    };
    return (
      <div
        className={cn(styles.deck, getColumnClass(columns), className)}
        style={deckStyle}
        {...rest}
      >
        {children}
      </div>
    );
  }

  const {
    items,
    renderCard,
    selectedId = null,
    onSelect,
    columns,
    autoAccentByCategory: _autoAccent,
    keyboardNav = true,
    minCardWidth = 280,
    className,
    style,
    ...rest
  } = props as CardDeckDataProps<T>;

  const deckStyle: CSSProperties = {
    ...style,
    ["--i484-deck-min" as string]: `${minCardWidth}px`,
  };

  function handleSlotKeyDown(
    index: number,
    itemId: string,
    event: KeyboardEvent<HTMLDivElement>
  ) {
    if (!keyboardNav) {
      return;
    }
    if (
      (event.key === "Enter" || event.key === " ") &&
      event.target === event.currentTarget
    ) {
      event.preventDefault();
      onSelect?.(itemId);
      return;
    }
    const cols = getEffectiveColumns(deckRef.current, columns);
    const targetIdx = computeNextDeckIndex(
      event.key,
      index,
      items.length,
      cols
    );
    if (targetIdx !== null && targetIdx !== index) {
      event.preventDefault();
      slotRefs.current[targetIdx]?.focus();
    }
  }

  return (
    <div
      className={cn(styles.deck, getColumnClass(columns), className)}
      ref={deckRef}
      style={deckStyle}
      {...rest}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {items.map((item, index) => {
          const fallbackSwatch = I484_PALETTE[index % I484_PALETTE.length];
          const resolvedAccent: I484AccentId =
            item.accent ??
            (item.category
              ? categoryAccentMap.get(item.category)
              : undefined) ??
            fallbackSwatch?.id ??
            "ai";
          const selected = selectedId === item.id;
          return (
            <motion.div
              animate="animate"
              className={styles.deckSlot}
              data-i484-accent={resolvedAccent}
              data-i484-deck-item="true"
              exit="exit"
              initial="initial"
              key={item.id}
              layout
              onKeyDown={(e) => handleSlotKeyDown(index, item.id, e)}
              ref={(el) => {
                slotRefs.current[index] = el;
              }}
              tabIndex={keyboardNav ? 0 : undefined}
              transition={{
                layout: I484_SPRING_GLIDE,
                opacity: I484_TRANSITION_EXIT,
                y: I484_SPRING_GLIDE,
                scale: I484_SPRING_GLIDE,
              }}
              variants={I484_VARIANTS.popFloat}
            >
              {renderCard(item, {
                index,
                selected,
                accent: resolvedAccent,
              })}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
