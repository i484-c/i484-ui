import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { RiCloseLine } from "@remixicon/react";
import { motion } from "motion/react";
import type { ReactElement, ReactNode } from "react";
import { useId, useState } from "react";
import { I484_SPRING } from "../tokens/motion.ts";
import { cn } from "../utils/cn.ts";
import { Button } from "./button.tsx";
import styles from "./overlays.module.css";

/* --- Dialog (Base UI + P3 Two-Tone Package Header & Stock Body) --- */
export interface DialogProps {
  /** Optional 2-char left index cell code in the 44px top band (default: "DL") */
  bandCode?: string;
  children: ReactNode;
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
}: DialogProps) {
  return (
    <BaseDialog.Root onOpenChange={onOpenChange} open={open}>
      {trigger ? <BaseDialog.Trigger render={trigger} /> : null}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={styles.backdrop} />
        <BaseDialog.Popup className={styles.dialogPopup}>
          <div className={styles.dialogBand}>
            <span aria-hidden="true" className={styles.dialogBandCell}>
              {bandCode}
            </span>
            <div className={styles.dialogBandMain}>
              <BaseDialog.Title className={styles.dialogTitle}>
                {title}
              </BaseDialog.Title>
              <BaseDialog.Close
                render={
                  <button
                    aria-label="閉じる"
                    className={styles.dialogCloseBtn}
                    type="button"
                  >
                    <RiCloseLine aria-hidden="true" size={16} />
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
  confirmLabel?: string;
  description: string;
  onConfirm: () => void;
  title: string;
  trigger: ReactElement;
}

export function AlertDialog({
  trigger,
  title,
  description,
  confirmLabel = "削除する",
  cancelLabel = "キャンセル",
  onConfirm,
}: AlertDialogProps) {
  return (
    <BaseAlertDialog.Root>
      <BaseAlertDialog.Trigger render={trigger} />
      <BaseAlertDialog.Portal>
        <BaseAlertDialog.Backdrop className={styles.backdrop} />
        <BaseAlertDialog.Popup
          className={styles.dialogPopup}
          data-i484-accent="shu"
        >
          <div className={styles.dialogBand}>
            <span aria-hidden="true" className={styles.dialogBandCell}>
              !
            </span>
            <div className={styles.dialogBandMain}>
              <BaseAlertDialog.Title className={styles.dialogTitle}>
                {title}
              </BaseAlertDialog.Title>
            </div>
          </div>
          <div className={styles.dialogMain}>
            <BaseAlertDialog.Description className={styles.dialogDesc}>
              {description}
            </BaseAlertDialog.Description>
          </div>
          <div className={styles.dialogFooter}>
            <BaseAlertDialog.Close
              render={<Button variant="secondary">{cancelLabel}</Button>}
            />
            <BaseAlertDialog.Close
              render={
                <Button onClick={onConfirm} variant="danger">
                  {confirmLabel}
                </Button>
              }
            />
          </div>
        </BaseAlertDialog.Popup>
      </BaseAlertDialog.Portal>
    </BaseAlertDialog.Root>
  );
}

/* --- Drawer (Base UI Dialog styled as P3 right-edge slide panel) --- */
export interface DrawerProps {
  /** Optional 2-char left index cell code in the 44px top band (default: "DR") */
  bandCode?: string;
  children: ReactNode;
  footer?: ReactNode;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  title: string;
  trigger?: ReactElement;
}

export function Drawer({
  trigger,
  open,
  onOpenChange,
  bandCode = "DR",
  title,
  children,
  footer,
}: DrawerProps) {
  return (
    <BaseDialog.Root onOpenChange={onOpenChange} open={open}>
      {trigger ? <BaseDialog.Trigger render={trigger} /> : null}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={styles.backdrop} />
        <BaseDialog.Popup className={styles.drawerPopup}>
          <div className={styles.dialogBand}>
            <span aria-hidden="true" className={styles.dialogBandCell}>
              {bandCode}
            </span>
            <div className={styles.dialogBandMain}>
              <BaseDialog.Title className={styles.dialogTitle}>
                {title}
              </BaseDialog.Title>
              <BaseDialog.Close
                render={
                  <button
                    aria-label="閉じる"
                    className={styles.dialogCloseBtn}
                    type="button"
                  >
                    <RiCloseLine aria-hidden="true" size={16} />
                  </button>
                }
              />
            </div>
          </div>
          <div className={styles.drawerBody}>{children}</div>
          {footer ? <div className={styles.dialogFooter}>{footer}</div> : null}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

/* --- Popover (Base UI + P3 slim header band when titled) --- */
export interface PopoverProps {
  children: ReactNode;
  title?: string;
  trigger: ReactElement;
}

export function Popover({ trigger, title, children }: PopoverProps) {
  return (
    <BasePopover.Root>
      <BasePopover.Trigger render={trigger} />
      <BasePopover.Portal>
        <BasePopover.Positioner sideOffset={8}>
          <BasePopover.Popup className={styles.popoverPopup}>
            {title ? (
              <div className={styles.popoverBand}>
                <BasePopover.Title className={styles.popoverTitle}>
                  {title}
                </BasePopover.Title>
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
  label: string;
  onSelect: () => void;
  shortcut?: string;
}

export interface MenuProps {
  items: MenuItemDef[];
  trigger: ReactElement;
}

export function Menu({ trigger, items }: MenuProps) {
  const menuId = useId();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <BaseMenu.Root onOpenChange={(open) => !open && setHoveredIdx(null)}>
      <BaseMenu.Trigger render={trigger} />
      <BaseMenu.Portal>
        <BaseMenu.Positioner align="start" sideOffset={6}>
          <BaseMenu.Popup
            className={styles.menuPopup}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            {items.map((item, idx) => (
              <BaseMenu.Item
                className={cn(
                  styles.menuItem,
                  item.danger && styles.menuDanger
                )}
                key={item.label}
                onClick={item.onSelect}
                onMouseEnter={() => setHoveredIdx(idx)}
              >
                {hoveredIdx === idx ? (
                  <motion.span
                    aria-hidden="true"
                    className={styles.menuFloatBg}
                    layoutId={`i484-menu-hl-${menuId}`}
                    transition={I484_SPRING}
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

/* --- Tooltip (Base UI) --- */
export interface TooltipProps {
  children: ReactElement;
  content: ReactNode;
}

export function Tooltip({ content, children }: TooltipProps) {
  return (
    <BaseTooltip.Provider delay={260}>
      <BaseTooltip.Root>
        <BaseTooltip.Trigger render={children} />
        <BaseTooltip.Portal>
          <BaseTooltip.Positioner sideOffset={8}>
            <BaseTooltip.Popup className={styles.tooltipPopup}>
              {content}
            </BaseTooltip.Popup>
          </BaseTooltip.Positioner>
        </BaseTooltip.Portal>
      </BaseTooltip.Root>
    </BaseTooltip.Provider>
  );
}

/* --- Toast (Lightweight fixed bottom notification) --- */
export interface ToastBannerProps {
  message: string | null;
}

export function ToastBanner({ message }: ToastBannerProps) {
  if (!message) {
    return null;
  }
  return (
    <output aria-live="polite" className={styles.toast}>
      {message}
    </output>
  );
}
