import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import { AnimatePresence, m } from "motion/react";
import type { ReactElement, ReactNode } from "react";
import { useEffect, useId, useState } from "react";

import {
  I484_MOTION,
  I484_SPRING_GLIDE,
  I484_SPRING_POP,
  I484_TRANSITION_EXIT,
} from "../tokens/motion.ts";
import type { I484AccentId } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import { Button } from "./button.tsx";
import { useI484Direction, useI484T } from "./i18n.tsx";
import { RollingValue } from "./spec-grid.tsx";

import styles from "./overlays.module.css";

/* --- Dialog (Base UI + P3 Two-Tone Package Header & Stock Body) --- */
export interface DialogProps {
  /** Optional 2-char left index cell code in the 44px top band (default: "DL") */
  bandCode?: string;
  children: ReactNode;
  className?: string;
  /** Direction of deck navigation (-1 prev / 1 next) for directional slide */
  deckDirection?: -1 | 1;
  /** Unique key of current deck card to animate slide transitions */
  deckKey?: string | number;
  description?: string;
  footer?: ReactNode;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  title: string;
  trigger?: ReactElement;
}

export function Dialog({
  trigger,
  open,
  onOpenChange,
  bandCode = "DL",
  title,
  description,
  children,
  footer,
  className,
}: DialogProps) {
  const t = useI484T();
  const dir = useI484Direction();
  return (
    <BaseDialog.Root onOpenChange={onOpenChange} open={open}>
      {trigger ? <BaseDialog.Trigger render={trigger} /> : null}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={styles.backdrop} dir={dir} />
        <BaseDialog.Popup className={cn(styles.dialogPopup, className)} dir={dir}>
          <div className={styles.dialogBand}>
            <span aria-hidden="true" className={styles.dialogBandCell}>
              {bandCode}
            </span>
            <div className={styles.dialogBandMain}>
              <BaseDialog.Title className={styles.dialogTitle}>{title}</BaseDialog.Title>
              <BaseDialog.Close
                render={
                  <button
                    aria-label={t("close", "閉じる")}
                    className={styles.dialogCloseBtn}
                    type="button"
                  >
                    <X aria-hidden="true" size={16} weight="bold" />
                  </button>
                }
              />
            </div>
          </div>
          <div className={styles.dialogMain}>
            {description ? (
              <BaseDialog.Description className={styles.dialogDesc}>
                {description}
              </BaseDialog.Description>
            ) : null}
            <div className={styles.dialogBody}>{children}</div>
          </div>
          {footer ? <div className={styles.dialogFooter}>{footer}</div> : null}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

/* --- AlertDialog (Base UI + P3 Danger Band) --- */
export interface AlertDialogProps {
  cancelLabel?: string;
  className?: string;
  confirmLabel?: string;
  description: string;
  onConfirm: () => void;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  title: string;
  trigger?: ReactElement;
}

export function AlertDialog({
  trigger,
  title,
  description,
  confirmLabel = "削除する",
  cancelLabel = "キャンセル",
  onConfirm,
  className,
  open,
  onOpenChange,
}: AlertDialogProps) {
  const t = useI484T();
  const dir = useI484Direction();
  const resolvedConfirmLabel = confirmLabel ?? t("delete", "削除する");
  const resolvedCancelLabel = cancelLabel ?? t("cancel", "キャンセル");
  return (
    <BaseAlertDialog.Root onOpenChange={onOpenChange} open={open}>
      {trigger ? <BaseAlertDialog.Trigger render={trigger} /> : null}
      <BaseAlertDialog.Portal>
        <BaseAlertDialog.Backdrop className={styles.backdrop} dir={dir} />
        <BaseAlertDialog.Popup
          className={cn(styles.dialogPopup, className)}
          data-i484-accent="shu"
          dir={dir}
        >
          <div className={styles.dialogBand}>
            <span aria-hidden="true" className={styles.dialogBandCell}>
              !
            </span>
            <div className={styles.dialogBandMain}>
              <BaseAlertDialog.Title className={styles.dialogTitle}>{title}</BaseAlertDialog.Title>
            </div>
          </div>
          <div className={styles.dialogMain}>
            <BaseAlertDialog.Description className={styles.dialogDesc}>
              {description}
            </BaseAlertDialog.Description>
          </div>
          <div className={styles.dialogFooter}>
            <BaseAlertDialog.Close
              render={<Button variant="ghost">{resolvedCancelLabel}</Button>}
            />
            <BaseAlertDialog.Close
              render={
                <Button data-i484-danger-solid="true" onClick={onConfirm} variant="danger">
                  {resolvedConfirmLabel}
                </Button>
              }
            />
          </div>
        </BaseAlertDialog.Popup>
      </BaseAlertDialog.Portal>
    </BaseAlertDialog.Root>
  );
}

/* --- Drawer (Base UI Dialog styled as P3 right-edge slide panel + fixed-frame ←/→ deck flipping) --- */
export interface DrawerProps {
  /** Local pigment accent synced to both Drawer band/stock and backdrop tint */
  accent?: I484AccentId;
  /** Optional 2-char left index cell code in the 44px top band (default: "DR") */
  bandCode?: string;
  children: ReactNode;
  className?: string;
  /** Direction of deck navigation (-1 prev / 1 next) for directional slide */
  deckDirection?: -1 | 1;
  /** Unique key of current deck card to animate slide transitions */
  deckKey?: string | number;
  /** Optional deck position counter shown in the top band (e.g. "03 / 06") */
  deckPosition?: string;
  footer?: ReactNode;
  /** Optional next-card handler (bound to ArrowRight when open) */
  onNext?: () => void;
  onOpenChange?: (open: boolean) => void;
  /** Optional prev-card handler (bound to ArrowLeft when open) */
  onPrev?: () => void;
  open?: boolean;
  title: string;
  trigger?: ReactElement;
}

export function Drawer({
  trigger,
  open,
  onOpenChange,
  accent,
  bandCode = "DR",
  deckPosition,
  deckKey,
  deckDirection = 1,
  onPrev,
  onNext,
  title,
  children,
  footer,
  className,
}: DrawerProps) {
  const t = useI484T();
  const dir = useI484Direction();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isOpen = open ?? uncontrolledOpen;

  function handleOpenChange(next: boolean) {
    setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  useEffect(() => {
    if (!(isOpen && (onPrev || onNext))) {
      return;
    }
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
        return;
      }
      if (e.key === "ArrowLeft" && onPrev) {
        e.preventDefault();
        onPrev();
      } else if (e.key === "ArrowRight" && onNext) {
        e.preventDefault();
        onNext();
      }
    }
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [isOpen, onPrev, onNext]);

  return (
    <BaseDialog.Root onOpenChange={handleOpenChange} open={open}>
      {trigger ? <BaseDialog.Trigger render={trigger} /> : null}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop
          className={cn(styles.backdrop, styles.drawerBackdrop)}
          data-i484-accent={accent}
          dir={dir}
        />
        <BaseDialog.Popup
          className={cn(styles.drawerPopup, className)}
          data-i484-accent={accent}
          dir={dir}
        >
          <div className={styles.dialogBand}>
            <span aria-hidden="true" className={styles.dialogBandCell}>
              {bandCode}
            </span>
            <div className={styles.dialogBandMain}>
              <BaseDialog.Title className={styles.dialogTitle}>{title}</BaseDialog.Title>
              <div className={styles.drawerBandControls}>
                {onPrev || onNext ? (
                  <div className={styles.drawerDeckNav}>
                    {deckPosition ? (
                      <span className={styles.drawerDeckPos}>
                        <RollingValue value={deckPosition} />
                      </span>
                    ) : null}
                    <button
                      aria-label={`${t("previousCard", "前のカード")} (←)`}
                      className={styles.dialogCloseBtn}
                      disabled={!onPrev}
                      onClick={onPrev}
                      type="button"
                    >
                      <CaretLeft aria-hidden="true" size={16} weight="bold" />
                    </button>
                    <button
                      aria-label={`${t("nextCard", "次のカード")} (→)`}
                      className={styles.dialogCloseBtn}
                      disabled={!onNext}
                      onClick={onNext}
                      type="button"
                    >
                      <CaretRight aria-hidden="true" size={16} weight="bold" />
                    </button>
                  </div>
                ) : null}
                <BaseDialog.Close
                  render={
                    <button
                      aria-label={t("close", "閉じる")}
                      className={styles.dialogCloseBtn}
                      type="button"
                    >
                      <X aria-hidden="true" size={16} weight="bold" />
                    </button>
                  }
                />
              </div>
            </div>
          </div>
          <div className={styles.drawerBody}>
            {deckKey === undefined ? (
              children
            ) : (
              <m.div
                animate={{ opacity: 1, x: 0 }}
                initial={{ opacity: 0, x: deckDirection * 16 }}
                key={deckKey}
                transition={I484_SPRING_GLIDE}
              >
                {children}
              </m.div>
            )}
          </div>
          {footer ? <div className={styles.dialogFooter}>{footer}</div> : null}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

/* --- Popover (Base UI + P3 slim header band when titled) --- */
export interface PopoverProps {
  align?: "start" | "center" | "end";
  children: ReactNode;
  className?: string;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  side?: "top" | "bottom" | "left" | "right";
  title?: string;
  trigger: ReactElement;
}

export function Popover({
  trigger,
  title,
  children,
  className,
  open,
  defaultOpen,
  onOpenChange,
  side,
  align,
}: PopoverProps) {
  const dir = useI484Direction();
  return (
    <BasePopover.Root defaultOpen={defaultOpen} onOpenChange={onOpenChange} open={open}>
      <BasePopover.Trigger render={trigger} />
      <BasePopover.Portal>
        <BasePopover.Positioner
          align={align}
          className={styles.overlayPositioner}
          dir={dir}
          side={side}
          sideOffset={8}
        >
          <BasePopover.Popup className={cn(styles.popoverPopup, className)} dir={dir}>
            {title ? (
              <div className={styles.popoverBand}>
                <BasePopover.Title className={styles.popoverTitle}>{title}</BasePopover.Title>
              </div>
            ) : null}
            <div className={styles.popoverBody}>{children}</div>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}

/* --- Menu (Base UI + Signature 5: Floating Row Highlight via Motion layoutId) --- */
export interface MenuItemDef {
  danger?: boolean;
  disabled?: boolean;
  label: string;
  onSelect: () => void;
  shortcut?: string;
}

export interface MenuProps {
  align?: "start" | "center" | "end";
  className?: string;
  items: MenuItemDef[];
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  side?: "top" | "bottom" | "left" | "right";
  trigger: ReactElement;
}

export function Menu({
  trigger,
  items,
  className,
  open,
  onOpenChange,
  side,
  align = "start",
}: MenuProps) {
  const menuId = useId();
  const dir = useI484Direction();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <BaseMenu.Root
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          setHoveredIdx(null);
        }
        onOpenChange?.(nextOpen);
      }}
      open={open}
    >
      <BaseMenu.Trigger render={trigger} />
      <BaseMenu.Portal>
        <BaseMenu.Positioner
          align={align}
          className={styles.overlayPositioner}
          dir={dir}
          side={side}
          sideOffset={6}
        >
          <BaseMenu.Popup
            className={cn(styles.menuPopup, className)}
            dir={dir}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            {items.map((item, idx) => (
              <BaseMenu.Item
                className={cn(styles.menuItem, item.danger && styles.menuDanger)}
                disabled={item.disabled}
                key={item.label}
                onClick={item.onSelect}
                onMouseEnter={() => setHoveredIdx(idx)}
                style={{ ["--i484-i" as string]: Math.min(idx, 5) }}
              >
                {hoveredIdx === idx ? (
                  <m.span
                    aria-hidden="true"
                    className={styles.menuFloatBg}
                    layoutId={`i484-menu-hl-${menuId}`}
                    transition={I484_SPRING_GLIDE}
                  />
                ) : null}
                <span className={styles.menuItemLabel}>{item.label}</span>
                {item.shortcut ? (
                  <span className={styles.menuShortcut}>{item.shortcut}</span>
                ) : null}
              </BaseMenu.Item>
            ))}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}

/* --- Tooltip (Base UI + P3 Crisp 1px Box & Optional Mono Shortcut) --- */
export interface TooltipProps {
  className?: string;
  children: ReactElement;
  content: ReactNode;
  delay?: number;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  side?: "top" | "bottom" | "left" | "right";
  shortcut?: string;
}

export function Tooltip({
  content,
  shortcut,
  children,
  className,
  delay = 240,
  open,
  onOpenChange,
  side,
}: TooltipProps) {
  const tooltipId = useId();
  const dir = useI484Direction();
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = open ?? internalOpen;
  return (
    <BaseTooltip.Provider delay={delay}>
      <BaseTooltip.Root
        onOpenChange={(next) => {
          setInternalOpen(next);
          onOpenChange?.(next);
        }}
        open={open}
      >
        <BaseTooltip.Trigger aria-describedby={isOpen ? tooltipId : undefined} render={children} />
        <BaseTooltip.Portal>
          <BaseTooltip.Positioner
            className={styles.tooltipPositioner}
            dir={dir}
            side={side}
            sideOffset={8}
          >
            <BaseTooltip.Popup
              className={cn(styles.tooltipPopup, className)}
              dir={dir}
              id={tooltipId}
              role="tooltip"
            >
              <span>{content}</span>
              {shortcut ? <span className={styles.tooltipShortcut}>{shortcut}</span> : null}
            </BaseTooltip.Popup>
          </BaseTooltip.Positioner>
        </BaseTooltip.Portal>
      </BaseTooltip.Root>
    </BaseTooltip.Provider>
  );
}

/* --- Toast (P3 Mini Band Notification) --- */
export interface ToastBannerProps {
  accent?: I484AccentId;
  code?: string;
  message: string | null;
}

export function ToastBanner({ accent, code = "✓", message }: ToastBannerProps) {
  return (
    <div className={styles.toastHost}>
      <AnimatePresence>
        {message ? (
          <m.output
            animate={{ opacity: 1, y: 0, scale: 1 }}
            aria-live="polite"
            className={styles.toast}
            data-i484-accent={accent}
            exit={{
              opacity: 0,
              y: 8,
              scale: 0.96,
              transition: I484_TRANSITION_EXIT,
            }}
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            key={message}
            transition={I484_SPRING_POP}
          >
            <span aria-hidden="true" className={styles.toastCell}>
              <m.span
                animate={{ opacity: 1, scale: 1 }}
                initial={{ opacity: 0, scale: 0.5 }}
                transition={I484_MOTION.combo.accent(0.05)}
              >
                {code}
              </m.span>
            </span>
            <span className={styles.toastBody}>{message}</span>
          </m.output>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
