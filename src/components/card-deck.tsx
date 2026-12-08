import { AnimatePresence, motion } from "motion/react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { Children, isValidElement, useMemo, useRef } from "react";
import {
  I484_SPRING_GLIDE,
  I484_TRANSITION_EXIT,
  I484_VARIANTS,
} from "../tokens/motion.ts";
import type { I484AccentId } from "../tokens/palette.ts";
import { I484_PALETTE } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import { useDeckNavigation } from "../utils/use-deck-navigation.ts";
import styles from "./card-deck.module.css";

export type CardDeckRhythm = "uniform" | "lead-wide" | "editorial";
export type CardDeckDensity = "airy" | "compact";
export type CardDeckPacking = "row" | "dense";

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

interface CardDeckLayoutProps {
  /** Align Band / Media / Body / Footer rows across sibling cards using CSS subgrid */
  alignRows?: boolean;
  /** Enable Glide layout position animations when items reorder/filter */
  animateLayout?: boolean;
  /** Fixed responsive column count (2 | 3 | 4); alias of maxColumns */
  columns?: 2 | 3 | 4;
  /** Grid gap density: airy (16px) or compact (12px) */
  density?: CardDeckDensity;
  /** Enable 2D geometry arrow-key navigation (↑↓←→, Space, Enter) */
  keyboardNavigation?: boolean;
  /** Maximum responsive column count (2 | 3 | 4) */
  maxColumns?: 2 | 3 | 4;
  /** Minimum width of each card column in px (default: 280) */
  minCardWidth?: number;
  /** Grid auto-flow packing strategy (default: "row") */
  packing?: CardDeckPacking;
  /** Visual span rhythm across cards (default: "uniform") */
  rhythm?: CardDeckRhythm;
}

export interface CardDeckDataProps<T extends CardDeckItemBase>
  extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect">,
    CardDeckLayoutProps {
  /** Auto-assign 12 Japanese pigments cyclically by category */
  autoAccentByCategory?: boolean;
  children?: never;
  items: readonly T[];
  /** Backwards-compatible alias for keyboardNavigation (default: true in data mode) */
  keyboardNav?: boolean;
  /** Called when Enter is pressed on a focused card (falls back to onSelect when omitted) */
  onOpen?: (id: string) => void;
  /** Called when Space toggles selection (or Enter when onOpen is omitted) */
  onSelect?: (id: string) => void;
  renderCard: (item: T, ctx: CardDeckRenderContext) => ReactNode;
  selectedId?: string | null;
}

export interface CardDeckChildrenProps
  extends HTMLAttributes<HTMLDivElement>,
    CardDeckLayoutProps {
  autoAccentByCategory?: never;
  children: ReactNode;
  items?: never;
  keyboardNav?: never;
  onOpen?: never;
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

function getRhythmClass(rhythm?: CardDeckRhythm) {
  if (rhythm === "lead-wide") {
    return styles.rhythmLeadWide;
  }
  if (rhythm === "editorial") {
    return styles.rhythmEditorial;
  }
}

function buildDeckClassName({
  columns,
  maxColumns,
  density,
  packing,
  rhythm,
  alignRows,
  className,
}: CardDeckLayoutProps & { className?: string }) {
  return cn(
    styles.deck,
    getColumnClass(maxColumns ?? columns),
    density === "compact" && styles.densityCompact,
    packing === "dense" && styles.packingDense,
    getRhythmClass(rhythm),
    alignRows && styles.alignRows,
    className
  );
}

function CardDeckChildren({
  minCardWidth = 280,
  columns,
  maxColumns,
  density = "airy",
  packing = "row",
  rhythm = "uniform",
  alignRows = false,
  animateLayout = false,
  keyboardNavigation = false,
  className,
  style,
  children,
  ...rest
}: CardDeckChildrenProps) {
  const deckRef = useRef<HTMLDivElement | null>(null);
  const { isKeyboardNav } = useDeckNavigation({
    containerRef: deckRef,
    enabled: keyboardNavigation,
  });

  const deckStyle: CSSProperties = {
    ...style,
    ["--i484-deck-min" as string]: `${minCardWidth}px`,
  };

  const content = animateLayout
    ? Children.map(children, (child, idx) => {
        if (!isValidElement(child)) {
          return child;
        }
        return (
          <motion.div
            className={styles.deckSlot}
            data-i484-deck-item="true"
            key={child.key ?? idx}
            layout="position"
            transition={{ layout: I484_SPRING_GLIDE }}
          >
            {child}
          </motion.div>
        );
      })
    : children;

  return (
    <div
      className={buildDeckClassName({
        columns,
        maxColumns,
        density,
        packing,
        rhythm,
        alignRows,
        className,
      })}
      data-kb-nav={isKeyboardNav ? "true" : undefined}
      ref={deckRef}
      style={deckStyle}
      {...rest}
    >
      {content}
    </div>
  );
}

function CardDeckData<T extends CardDeckItemBase>({
  items,
  renderCard,
  selectedId = null,
  onSelect,
  onOpen,
  columns,
  maxColumns,
  density = "airy",
  packing = "row",
  rhythm = "uniform",
  alignRows = false,
  animateLayout = true,
  autoAccentByCategory = false,
  keyboardNav,
  keyboardNavigation,
  minCardWidth = 280,
  className,
  style,
  ...rest
}: CardDeckDataProps<T>) {
  const deckRef = useRef<HTMLDivElement | null>(null);
  const kbEnabled = keyboardNavigation ?? keyboardNav ?? true;

  const { isKeyboardNav } = useDeckNavigation({
    containerRef: deckRef,
    enabled: kbEnabled,
    onToggleSelect: (id) => {
      onSelect?.(id);
    },
    onOpen: (id) => {
      (onOpen ?? onSelect)?.(id);
    },
  });

  const categoryAccentMap = useMemo(() => {
    const map = new Map<string, I484AccentId>();
    if (!autoAccentByCategory) {
      return map;
    }
    let idx = 0;
    for (const item of items) {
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
  }, [items, autoAccentByCategory]);

  const deckStyle: CSSProperties = {
    ...style,
    ["--i484-deck-min" as string]: `${minCardWidth}px`,
  };

  return (
    <div
      className={buildDeckClassName({
        columns,
        maxColumns,
        density,
        packing,
        rhythm,
        alignRows,
        className,
      })}
      data-kb-nav={isKeyboardNav ? "true" : undefined}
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
              data-i484-deck-id={item.id}
              data-i484-deck-item="true"
              exit="exit"
              initial="initial"
              key={item.id}
              layout={animateLayout ? "position" : false}
              tabIndex={kbEnabled ? 0 : undefined}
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

export function CardDeck<T extends CardDeckItemBase = CardDeckItemBase>(
  props: CardDeckProps<T>
) {
  if (Array.isArray(props.items)) {
    return <CardDeckData {...(props as CardDeckDataProps<T>)} />;
  }
  return <CardDeckChildren {...(props as CardDeckChildrenProps)} />;
}
