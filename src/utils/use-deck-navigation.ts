import type { RefObject } from "react";
import { useEffect, useRef, useState } from "react";

export type DeckNavDirection = "up" | "down" | "left" | "right";

export interface UseDeckNavigationOptions {
  /** Container element holding the deck cards/slots */
  containerRef: RefObject<HTMLElement | null>;
  /** Enable 2D arrow-key, Space, and Enter navigation (default: true) */
  enabled?: boolean;
  /** Selector for navigable items within the container (default: "[data-i484-deck-item='true']") */
  itemSelector?: string;
  /** Called when Enter is pressed on a focused deck item */
  onOpen?: (id: string, element: HTMLElement) => void;
  /** Called when Space is pressed on a focused deck item */
  onToggleSelect?: (id: string, element: HTMLElement) => void;
}

export interface UseDeckNavigationResult {
  /** True while the user is navigating with keyboard arrows */
  isKeyboardNav: boolean;
}

const DEFAULT_ITEM_SELECTOR = '[data-i484-deck-item="true"]';
const INTERACTIVE_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT", "OPTION"]);

function isFormControl(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  return INTERACTIVE_TAGS.has(target.tagName) || target.isContentEditable;
}

function getDeckItems(container: HTMLElement, selector: string): HTMLElement[] {
  const matched = Array.from(container.querySelectorAll<HTMLElement>(selector));
  if (matched.length > 0) {
    return matched;
  }
  return Array.from(container.children).filter(
    (child): child is HTMLElement =>
      child instanceof HTMLElement && child.tabIndex >= 0
  );
}

function getCenter(rect: DOMRect): { x: number; y: number } {
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  };
}

function isInDirection(
  dx: number,
  dy: number,
  direction: DeckNavDirection
): boolean {
  if (direction === "right") {
    return dx > 2;
  }
  if (direction === "left") {
    return dx < -2;
  }
  if (direction === "down") {
    return dy > 2;
  }
  return dy < -2;
}

function evaluateCandidate(
  curRect: DOMRect,
  rect: DOMRect,
  dx: number,
  dy: number,
  direction: DeckNavDirection
): { primary: boolean; score: number } {
  if (direction === "left" || direction === "right") {
    const overlapsVertically =
      rect.top < curRect.bottom - 4 && rect.bottom > curRect.top + 4;
    return {
      primary: overlapsVertically,
      score: Math.abs(dx) + Math.abs(dy) * 4,
    };
  }
  const strictlyBeyond =
    direction === "down"
      ? rect.top >= curRect.bottom - 8
      : rect.bottom <= curRect.top + 8;
  return {
    primary: strictlyBeyond,
    score: Math.abs(dy) + Math.abs(dx) * 1.5,
  };
}

function findEdgeWrapFallback(
  items: readonly HTMLElement[],
  currentIndex: number,
  direction: DeckNavDirection
): HTMLElement | null {
  if (direction === "right" && currentIndex >= 0) {
    return items[currentIndex + 1] ?? null;
  }
  if (direction === "left" && currentIndex > 0) {
    return items[currentIndex - 1] ?? null;
  }
  return null;
}

function findNearestInDirection(
  current: HTMLElement,
  items: readonly HTMLElement[],
  direction: DeckNavDirection
): HTMLElement | null {
  const curRect = current.getBoundingClientRect();
  const curCenter = getCenter(curRect);
  let bestPrimary: { el: HTMLElement; score: number } | null = null;
  let bestSecondary: { el: HTMLElement; score: number } | null = null;

  for (const candidate of items) {
    if (candidate === current) {
      continue;
    }
    const rect = candidate.getBoundingClientRect();
    const center = getCenter(rect);
    const dx = center.x - curCenter.x;
    const dy = center.y - curCenter.y;
    if (!isInDirection(dx, dy, direction)) {
      continue;
    }
    const { primary, score } = evaluateCandidate(
      curRect,
      rect,
      dx,
      dy,
      direction
    );
    if (primary) {
      if (!bestPrimary || score < bestPrimary.score) {
        bestPrimary = { el: candidate, score };
      }
    } else if (!bestSecondary || score < bestSecondary.score) {
      bestSecondary = { el: candidate, score };
    }
  }

  if (bestPrimary) {
    return bestPrimary.el;
  }
  const wrapTarget = findEdgeWrapFallback(
    items,
    items.indexOf(current),
    direction
  );
  return wrapTarget ?? bestSecondary?.el ?? null;
}

function resolveMoveTarget(
  key: string,
  activeItem: HTMLElement,
  items: readonly HTMLElement[]
): HTMLElement | null {
  if (key === "Home") {
    return items[0] ?? null;
  }
  if (key === "End") {
    return items.at(-1) ?? null;
  }
  const map: Record<string, DeckNavDirection | undefined> = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
  };
  const direction = map[key];
  return direction
    ? findNearestInDirection(activeItem, items, direction)
    : null;
}

function resolveActiveItem(
  items: readonly HTMLElement[],
  target: HTMLElement | null
): HTMLElement | null {
  if (!target) {
    return null;
  }
  return items.find((item) => item === target || item.contains(target)) ?? null;
}

function resolveItemId(
  activeItem: HTMLElement,
  items: readonly HTMLElement[]
): string {
  return (
    activeItem.dataset.i484DeckId ??
    activeItem.id ??
    String(items.indexOf(activeItem))
  );
}

function handleActionKey(
  event: KeyboardEvent,
  activeItem: HTMLElement,
  items: readonly HTMLElement[],
  callbacks: {
    onOpen?: (id: string, element: HTMLElement) => void;
    onToggleSelect?: (id: string, element: HTMLElement) => void;
  }
): boolean {
  if (event.target !== activeItem) {
    return false;
  }
  if (event.key === " ") {
    event.preventDefault();
    callbacks.onToggleSelect?.(resolveItemId(activeItem, items), activeItem);
    return true;
  }
  if (event.key === "Enter") {
    event.preventDefault();
    callbacks.onOpen?.(resolveItemId(activeItem, items), activeItem);
    return true;
  }
  return false;
}

export function useDeckNavigation({
  containerRef,
  enabled = true,
  itemSelector = DEFAULT_ITEM_SELECTOR,
  onToggleSelect,
  onOpen,
}: UseDeckNavigationOptions): UseDeckNavigationResult {
  const [isKeyboardNav, setIsKeyboardNav] = useState(false);
  const callbacksRef = useRef({ onOpen, onToggleSelect });
  callbacksRef.current = { onOpen, onToggleSelect };

  useEffect(() => {
    const container = containerRef.current;
    if (!(enabled && container)) {
      return;
    }

    function markKeyboard() {
      setIsKeyboardNav(true);
      if (container) {
        container.dataset.kbNav = "true";
      }
    }

    function handlePointerDown() {
      setIsKeyboardNav(false);
      if (container) {
        delete container.dataset.kbNav;
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (!container || isFormControl(event.target)) {
        return;
      }
      const items = getDeckItems(container, itemSelector);
      const target = event.target instanceof HTMLElement ? event.target : null;
      const activeItem = resolveActiveItem(items, target);
      if (!activeItem) {
        return;
      }

      if (handleActionKey(event, activeItem, items, callbacksRef.current)) {
        markKeyboard();
        return;
      }

      const nextEl = resolveMoveTarget(event.key, activeItem, items);
      if (nextEl && nextEl !== activeItem) {
        event.preventDefault();
        markKeyboard();
        nextEl.focus();
      }
    }

    container.addEventListener("keydown", handleKeyDown);
    container.addEventListener("pointerdown", handlePointerDown);
    return () => {
      container.removeEventListener("keydown", handleKeyDown);
      container.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [containerRef, enabled, itemSelector]);

  return { isKeyboardNav };
}
