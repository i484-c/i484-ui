import { Check, Warning } from "@phosphor-icons/react";
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactNode,
  RefObject,
} from "react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { cn } from "../utils/cn.ts";
import { sanitizeHref } from "../utils/safe-url.ts";
import { useI484Direction, useI484T } from "./i18n.tsx";

import styles from "./nav-extras.module.css";

const ENABLED_MENU_ITEM_SELECTOR = '[role="menuitem"]:not([disabled])';

function getEnabledMenuItems(popup: HTMLElement | null): HTMLButtonElement[] {
  if (!popup) {
    return [];
  }
  return Array.from(popup.querySelectorAll<HTMLButtonElement>(ENABLED_MENU_ITEM_SELECTOR));
}

interface PopupMenuProps {
  ariaLabel?: string;
  ariaLabelledBy?: string;
  id?: string;
  items: readonly ContextMenuItem[];
  onClose: (restoreFocus: boolean) => void;
  onHorizontalNavigate?: (direction: -1 | 1) => void;
  onSelect: (item: ContextMenuItem) => void;
  popupRef: RefObject<HTMLDivElement | null>;
  style: CSSProperties;
}

function PopupMenu({
  ariaLabel,
  ariaLabelledBy,
  id,
  items,
  onClose,
  onHorizontalNavigate,
  onSelect,
  popupRef,
  style,
}: PopupMenuProps) {
  const dir = useI484Direction();
  useEffect(() => {
    const first = getEnabledMenuItems(popupRef.current)[0];
    first?.focus();
  }, [popupRef]);

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const popup = popupRef.current;
    if (!popup) {
      return;
    }
    const enabled = getEnabledMenuItems(popup);
    if (enabled.length === 0) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose(true);
      }
      return;
    }

    const active = document.activeElement;
    const currentIndex = active instanceof HTMLButtonElement ? enabled.indexOf(active) : -1;

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        const nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % enabled.length;
        enabled[nextIndex]?.focus();
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        const prevIndex =
          currentIndex < 0
            ? enabled.length - 1
            : (currentIndex - 1 + enabled.length) % enabled.length;
        enabled[prevIndex]?.focus();
        break;
      }
      case "Home": {
        event.preventDefault();
        enabled[0]?.focus();
        break;
      }
      case "End": {
        event.preventDefault();
        enabled[enabled.length - 1]?.focus();
        break;
      }
      case "ArrowLeft": {
        if (onHorizontalNavigate) {
          event.preventDefault();
          onHorizontalNavigate(-1);
        }
        break;
      }
      case "ArrowRight": {
        if (onHorizontalNavigate) {
          event.preventDefault();
          onHorizontalNavigate(1);
        }
        break;
      }
      case "Enter":
      case " ": {
        if (active instanceof HTMLButtonElement && popup.contains(active) && !active.disabled) {
          event.preventDefault();
          active.click();
        }
        break;
      }
      case "Escape": {
        event.preventDefault();
        event.stopPropagation();
        onClose(true);
        break;
      }
      case "Tab": {
        onClose(false);
        break;
      }
      default:
        break;
    }
  }

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      aria-label={ariaLabelledBy ? undefined : ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className={styles.menuPopup}
      dir={dir}
      id={id}
      onKeyDown={handleKeyDown}
      ref={popupRef}
      role="menu"
      style={style}
      tabIndex={-1}
    >
      {items.map((item, index) => (
        <button
          aria-disabled={item.disabled || undefined}
          className={cn(styles.menuItem, item.danger && styles.menuItemDanger)}
          disabled={item.disabled}
          key={`${item.label}-${index}`}
          onClick={() => onSelect(item)}
          role="menuitem"
          style={{ ["--i484-i" as string]: Math.min(index, 5) }}
          type="button"
        >
          <span className={styles.menuItemLabel}>{item.label}</span>
          {item.shortcut ? (
            <span aria-hidden="true" className={styles.menuShortcut}>
              {item.shortcut}
            </span>
          ) : null}
        </button>
      ))}
    </div>,
    document.body,
  );
}

/* --- ContextMenu (right-click / ContextMenu key / Shift+F10 area) --- */
export interface ContextMenuItem {
  danger?: boolean;
  disabled?: boolean;
  label: string;
  onSelect: () => void;
  shortcut?: string;
}

export interface ContextMenuProps {
  ariaLabel?: string;
  children: ReactNode;
  className?: string;
  items: readonly ContextMenuItem[];
}

interface MenuPosition {
  x: number;
  y: number;
}

function clampMenuPosition(clientX: number, clientY: number, itemCount: number): MenuPosition {
  const viewportWidth = typeof window === "undefined" ? 1024 : window.innerWidth;
  const viewportHeight = typeof window === "undefined" ? 768 : window.innerHeight;
  const menuWidth = 220;
  const menuHeight = itemCount * 36 + 16;
  const margin = 8;
  const maxX = Math.max(margin, viewportWidth - menuWidth - margin);
  const maxY = Math.max(margin, viewportHeight - menuHeight - margin);
  return {
    x: Math.max(margin, Math.min(clientX, maxX)),
    y: Math.max(margin, Math.min(clientY, maxY)),
  };
}

export function ContextMenu({ items, children, className, ariaLabel }: ContextMenuProps) {
  const t = useI484T();
  const wrapperRef = useRef<HTMLFieldSetElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<MenuPosition | null>(null);
  const [openCount, setOpenCount] = useState(0);
  const open = position !== null;

  const closeMenu = useCallback((restoreFocus: boolean) => {
    setPosition(null);
    if (restoreFocus) {
      wrapperRef.current?.focus();
    }
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }
    function handleOutsidePointerDown(event: Event) {
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }
      if (popupRef.current?.contains(target)) {
        return;
      }
      closeMenu(false);
    }
    document.addEventListener("mousedown", handleOutsidePointerDown, true);
    document.addEventListener("pointerdown", handleOutsidePointerDown, true);
    return () => {
      document.removeEventListener("mousedown", handleOutsidePointerDown, true);
      document.removeEventListener("pointerdown", handleOutsidePointerDown, true);
    };
  }, [open, closeMenu]);

  function openAt(clientX: number, clientY: number) {
    setPosition(clampMenuPosition(clientX, clientY, items.length));
    setOpenCount((count) => count + 1);
  }

  function handleContextMenu(event: ReactMouseEvent<HTMLFieldSetElement>) {
    event.preventDefault();
    openAt(event.clientX, event.clientY);
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLFieldSetElement>) {
    const target = event.target as HTMLElement | null;
    const tag = target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) {
      return;
    }
    if (event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey)) {
      event.preventDefault();
      const rect = wrapperRef.current?.getBoundingClientRect();
      openAt(rect ? rect.left + 8 : 8, rect ? rect.top + 8 : 8);
    }
  }

  return (
    <>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- focusable region wrapper must handle right-click and keyboard menu open */}
      <fieldset
        aria-label={ariaLabel ?? t("contextMenuArea", "右クリックでメニューを開く領域")}
        className={cn(styles.contextArea, className)}
        onContextMenu={handleContextMenu}
        onKeyDown={handleKeyDown}
        ref={wrapperRef}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- region wrapper must receive ContextMenu key and Shift+F10 focus
        tabIndex={0}
      >
        {children}
      </fieldset>
      {position ? (
        <PopupMenu
          ariaLabel={ariaLabel ?? t("contextMenu", "コンテキストメニュー")}
          items={items}
          key={openCount}
          onClose={closeMenu}
          onSelect={(item) => {
            item.onSelect();
            closeMenu(true);
          }}
          popupRef={popupRef}
          style={{ left: position.x, position: "fixed", top: position.y, zIndex: 70 }}
        />
      ) : null}
    </>
  );
}

/* --- Menubar (horizontal top-level menu bar with roving focus) --- */
export interface MenubarMenu {
  id: string;
  items: readonly ContextMenuItem[];
  label: string;
}

export interface MenubarProps {
  ariaLabel?: string;
  className?: string;
  menus: readonly MenubarMenu[];
}

export function Menubar({ menus, ariaLabel, className }: MenubarProps) {
  const t = useI484T();
  const baseId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [position, setPosition] = useState<MenuPosition | null>(null);
  const open = openIndex !== null && position !== null;

  const closeMenu = useCallback(
    (restoreFocus: boolean) => {
      const previous = openIndex;
      setOpenIndex(null);
      setPosition(null);
      if (restoreFocus && previous !== null) {
        triggerRefs.current[previous]?.focus();
      }
    },
    [openIndex],
  );

  const openMenu = useCallback((index: number) => {
    const trigger = triggerRefs.current[index];
    const rect = trigger?.getBoundingClientRect();
    const viewportWidth = typeof window === "undefined" ? 1024 : window.innerWidth;
    const left = rect?.left ?? 0;
    const top = (rect?.bottom ?? 0) + 4;
    setOpenIndex(index);
    setPosition({
      x: Math.max(8, Math.min(left, Math.max(8, viewportWidth - 228))),
      y: top,
    });
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }
    function handleOutsidePointerDown(event: Event) {
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }
      if (popupRef.current?.contains(target)) {
        return;
      }
      if (rootRef.current?.contains(target)) {
        return;
      }
      closeMenu(false);
    }
    document.addEventListener("mousedown", handleOutsidePointerDown, true);
    document.addEventListener("pointerdown", handleOutsidePointerDown, true);
    return () => {
      document.removeEventListener("mousedown", handleOutsidePointerDown, true);
      document.removeEventListener("pointerdown", handleOutsidePointerDown, true);
    };
  }, [open, closeMenu]);

  function handleTriggerKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>, index: number) {
    if (menus.length === 0) {
      return;
    }
    switch (event.key) {
      case "ArrowRight": {
        event.preventDefault();
        const nextIndex = (index + 1) % menus.length;
        if (openIndex !== null) {
          openMenu(nextIndex);
        } else {
          triggerRefs.current[nextIndex]?.focus();
        }
        break;
      }
      case "ArrowLeft": {
        event.preventDefault();
        const prevIndex = (index - 1 + menus.length) % menus.length;
        if (openIndex !== null) {
          openMenu(prevIndex);
        } else {
          triggerRefs.current[prevIndex]?.focus();
        }
        break;
      }
      case "ArrowDown": {
        event.preventDefault();
        openMenu(index);
        break;
      }
      case "Enter":
      case " ": {
        event.preventDefault();
        if (openIndex === index) {
          closeMenu(false);
        } else {
          openMenu(index);
        }
        break;
      }
      case "Escape": {
        if (openIndex !== null) {
          event.preventDefault();
          closeMenu(true);
        }
        break;
      }
      default:
        break;
    }
  }

  function handleHorizontalNavigate(direction: -1 | 1) {
    if (openIndex === null || menus.length === 0) {
      return;
    }
    const nextIndex = (openIndex + direction + menus.length) % menus.length;
    openMenu(nextIndex);
  }

  const activeMenu = openIndex !== null ? menus[openIndex] : undefined;

  return (
    <>
      <div
        aria-label={ariaLabel ?? t("menubar", "メニューバー")}
        className={cn(styles.menubar, className)}
        ref={rootRef}
        role="menubar"
      >
        {menus.map((menu, index) => {
          const expanded = openIndex === index;
          const triggerId = `${baseId}-trigger-${index}`;
          return (
            <button
              aria-controls={expanded ? `${baseId}-menu-${index}` : undefined}
              aria-expanded={expanded}
              aria-haspopup="menu"
              className={styles.menubarTrigger}
              id={triggerId}
              key={menu.id}
              onClick={() => {
                if (expanded) {
                  closeMenu(false);
                } else {
                  openMenu(index);
                }
              }}
              onKeyDown={(event) => handleTriggerKeyDown(event, index)}
              ref={(node) => {
                triggerRefs.current[index] = node;
              }}
              role="menuitem"
              type="button"
            >
              {menu.label}
            </button>
          );
        })}
      </div>
      {open && openIndex !== null && activeMenu && position ? (
        <PopupMenu
          ariaLabelledBy={`${baseId}-trigger-${openIndex}`}
          id={`${baseId}-menu-${openIndex}`}
          items={activeMenu.items}
          key={openIndex}
          onClose={closeMenu}
          onHorizontalNavigate={handleHorizontalNavigate}
          onSelect={(item) => {
            item.onSelect();
            closeMenu(true);
          }}
          popupRef={popupRef}
          style={{ left: position.x, position: "fixed", top: position.y, zIndex: 70 }}
        />
      ) : null}
    </>
  );
}

/* --- NavigationMenu (horizontal or vertical navigation list) --- */
export interface NavigationMenuItem {
  active?: boolean;
  disabled?: boolean;
  href?: string;
  icon?: ReactNode;
  id: string;
  label: ReactNode;
}

export interface NavigationMenuProps {
  ariaLabel?: string;
  className?: string;
  items: readonly NavigationMenuItem[];
  onValueChange?: (id: string) => void;
  orientation?: "horizontal" | "vertical";
  value?: string;
}

export function NavigationMenu({
  items,
  value,
  onValueChange,
  orientation = "horizontal",
  ariaLabel,
  className,
}: NavigationMenuProps) {
  const t = useI484T();

  return (
    <nav
      aria-label={ariaLabel ?? t("navigation", "ナビゲーション")}
      className={cn(
        styles.navRoot,
        orientation === "vertical" ? styles.navVertical : styles.navHorizontal,
        className,
      )}
    >
      <ul className={styles.navList}>
        {items.map((item) => {
          const active = value !== undefined ? item.id === value : Boolean(item.active);
          const content = (
            <>
              {active ? <span aria-hidden="true" className={styles.navInk} /> : null}
              {item.icon ? (
                <span aria-hidden="true" className={styles.navIcon}>
                  {item.icon}
                </span>
              ) : null}
              <span className={styles.navLabel}>{item.label}</span>
            </>
          );
          const itemClassName = cn(
            styles.navItem,
            active && styles.navItemActive,
            item.disabled && styles.navItemDisabled,
          );

          return (
            <li className={styles.navListItem} key={item.id}>
              {item.href !== undefined ? (
                <a
                  aria-current={active ? "page" : undefined}
                  aria-disabled={item.disabled || undefined}
                  className={itemClassName}
                  href={sanitizeHref(item.href)}
                  onClick={(event) => {
                    if (item.disabled) {
                      event.preventDefault();
                      return;
                    }
                    onValueChange?.(item.id);
                  }}
                  tabIndex={item.disabled ? -1 : undefined}
                >
                  {content}
                </a>
              ) : (
                <button
                  aria-current={active ? "page" : undefined}
                  className={itemClassName}
                  disabled={item.disabled}
                  onClick={() => {
                    if (!item.disabled) {
                      onValueChange?.(item.id);
                    }
                  }}
                  type="button"
                >
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* --- Steps (ordered step indicator) --- */
export type StepStatus = "complete" | "current" | "upcoming" | "error";

export interface StepItem {
  description?: ReactNode;
  id: string;
  status?: StepStatus;
  title: ReactNode;
}

export interface StepsProps {
  ariaLabel?: string;
  className?: string;
  clickable?: boolean;
  current?: number;
  items: readonly StepItem[];
  onStepClick?: (index: number) => void;
  orientation?: "horizontal" | "vertical";
}

export function Steps({
  items,
  current,
  orientation = "horizontal",
  onStepClick,
  clickable = false,
  ariaLabel,
  className,
}: StepsProps) {
  const t = useI484T();
  const total = items.length;
  const currentIndex = current ?? items.findIndex((item) => item.status === "current");
  const showStepOf = total > 0 && currentIndex >= 0 && currentIndex < total;

  return (
    <div className={cn(styles.stepsRoot, className)}>
      {showStepOf ? (
        <span aria-live="polite" className={styles.srOnly}>
          {t("stepOf", "ステップ {current} / {total}", { current: currentIndex + 1, total })}
        </span>
      ) : null}
      <ol
        aria-label={ariaLabel ?? t("steps", "ステップ")}
        className={cn(
          styles.steps,
          orientation === "vertical" ? styles.stepsVertical : styles.stepsHorizontal,
        )}
      >
        {items.map((item, index) => {
          let status: StepStatus = "upcoming";
          if (item.status !== undefined) {
            status = item.status;
          } else if (current !== undefined) {
            if (index < current) {
              status = "complete";
            } else if (index === current) {
              status = "current";
            }
          }
          const isCurrent = status === "current";
          const indicator = (
            <span aria-hidden="true" className={styles.stepIndicator}>
              {status === "complete" ? (
                <Check aria-hidden="true" size={15} weight="bold" />
              ) : status === "error" ? (
                <Warning aria-hidden="true" size={15} weight="bold" />
              ) : (
                <span className={styles.stepNumber}>{String(index + 1).padStart(2, "0")}</span>
              )}
            </span>
          );
          const body = (
            <span className={styles.stepBody}>
              <span className={styles.stepTitle}>{item.title}</span>
              {item.description ? (
                <span className={styles.stepDescription}>{item.description}</span>
              ) : null}
            </span>
          );

          return (
            <li
              aria-current={isCurrent ? "step" : undefined}
              className={styles.step}
              data-status={status}
              key={item.id}
            >
              {clickable ? (
                <button
                  aria-current={isCurrent ? "step" : undefined}
                  className={styles.stepButton}
                  onClick={() => onStepClick?.(index)}
                  type="button"
                >
                  {indicator}
                  {body}
                </button>
              ) : (
                <div className={styles.stepStatic}>
                  {indicator}
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
