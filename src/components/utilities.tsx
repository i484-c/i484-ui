import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import {
  RiAlertLine,
  RiArrowDownSLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiCheckLine,
  RiCloseLine,
  RiFileCopyLine,
  RiInformationLine,
  RiSearchLine,
} from "@remixicon/react";
import type { HTMLAttributes, KeyboardEvent, ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { cn } from "../utils/cn.ts";
import type { ButtonSize } from "./button.tsx";
import { Button } from "./button.tsx";
import { RollingValue } from "./spec-grid.tsx";
import styles from "./utilities.module.css";

/* --- Alert / Callout --- */
export type AlertTone = "neutral" | "accent" | "success" | "warning" | "danger";

export interface AlertProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  action?: ReactNode;
  description?: ReactNode;
  title: ReactNode;
  tone?: AlertTone;
}

function renderAlertIcon(tone: AlertTone) {
  switch (tone) {
    case "success":
      return <RiCheckLine aria-hidden="true" size={14} />;
    case "warning":
      return <RiAlertLine aria-hidden="true" size={14} />;
    case "danger":
      return <RiCloseLine aria-hidden="true" size={14} />;
    default:
      return <RiInformationLine aria-hidden="true" size={14} />;
  }
}

export function Alert({
  tone = "neutral",
  title,
  description,
  action,
  className,
  ...props
}: AlertProps) {
  return (
    <div
      className={cn(styles.alert, className)}
      role={tone === "danger" ? "alert" : "status"}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(styles.alertStamp, styles[`alertStamp_${tone}`])}
      >
        {renderAlertIcon(tone)}
      </span>
      <div className={styles.alertBody}>
        <strong className={styles.alertTitle}>{title}</strong>
        {description ? (
          <div className={styles.alertDesc}>{description}</div>
        ) : null}
      </div>
      {action ? <div className={styles.alertAction}>{action}</div> : null}
    </div>
  );
}

/* --- Kbd (Mechanical Keycap Badge) --- */
export function Kbd({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <kbd className={cn(styles.kbd, className)} {...props} />;
}

/* --- Avatar (Square micro-radius frame) --- */
export interface AvatarProps {
  alt: string;
  fallback?: string;
  size?: "sm" | "md" | "lg";
  src?: string;
}

const AVATAR_SIZE_PX = { sm: 28, md: 40, lg: 52 } as const;

export function Avatar({ src, alt, fallback, size = "md" }: AvatarProps) {
  const initials = (fallback ?? alt).trim().slice(0, 2).toUpperCase();
  const px = AVATAR_SIZE_PX[size];

  return (
    <span
      aria-label={alt}
      className={cn(styles.avatar, styles[`avatar_${size}`])}
      role="img"
    >
      {src ? (
        <img
          alt={alt}
          className={styles.avatarImg}
          height={px}
          src={src}
          width={px}
        />
      ) : (
        <span aria-hidden="true" className={styles.avatarFallback}>
          {initials}
        </span>
      )}
    </span>
  );
}

/* --- CopyButton (Rigid frame + One-Stroke Check feedback) --- */
export interface CopyButtonProps {
  copiedLabel?: string;
  label?: string;
  onCopied?: (value: string) => void;
  size?: ButtonSize;
  value: string;
}

export function CopyButton({
  value,
  label = "コピー",
  copiedLabel = "コピー済み",
  size = "sm",
  onCopied,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Fallback silently if clipboard API is unavailable
    }
    setCopied(true);
    onCopied?.(value);
    window.setTimeout(() => setCopied(false), 1500);
  }

  const buttonText = copied ? copiedLabel : label;

  return (
    <Button
      className={cn(styles.copyBtn, copied && styles.copyBtnDone)}
      onClick={() => void handleCopy()}
      size={size}
      variant="secondary"
    >
      <span className={styles.copySlot}>
        <span aria-hidden="true" className={styles.copySizer}>
          <RiFileCopyLine size={14} />
          <span>{label}</span>
        </span>
        <span aria-hidden="true" className={styles.copySizer}>
          <RiFileCopyLine size={14} />
          <span>{copiedLabel}</span>
        </span>
        <span className={styles.copyActive}>
          {copied ? (
            <svg
              aria-hidden="true"
              className={styles.copyCheckSvg}
              fill="none"
              height="13"
              viewBox="0 0 14 14"
              width="13"
            >
              <path
                className={styles.copyCheckPath}
                d="M2.5 7.3L5.6 10.4L11.5 3.8"
                stroke="currentColor"
                strokeLinecap="square"
                strokeWidth="2"
              />
            </svg>
          ) : (
            <RiFileCopyLine aria-hidden="true" size={14} />
          )}
          <span>{buttonText}</span>
        </span>
      </span>
    </Button>
  );
}

/* --- Pagination (Square tabular-nums buttons) --- */
export interface PaginationProps {
  onPageChange: (page: number) => void;
  page: number;
  totalPages: number;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
}: PaginationProps) {
  const pages = useMemo(() => {
    const list: number[] = [];
    const safeTotal = Math.max(1, totalPages);
    for (let i = 1; i <= safeTotal; i += 1) {
      list.push(i);
    }
    return list;
  }, [totalPages]);

  return (
    <nav aria-label="ページネーション" className={styles.pagination}>
      <button
        aria-label="前のページ"
        className={styles.pageBtn}
        disabled={page <= 1}
        onClick={() => onPageChange(Math.max(1, page - 1))}
        type="button"
      >
        <RiArrowLeftSLine aria-hidden="true" size={16} />
      </button>
      {pages.map((num) => (
        <button
          aria-current={num === page ? "page" : undefined}
          className={cn(styles.pageBtn, num === page && styles.pageBtnActive)}
          key={num}
          onClick={() => onPageChange(num)}
          type="button"
        >
          {num === page ? <RollingValue value={num} /> : <span>{num}</span>}
        </button>
      ))}
      <button
        aria-label="次のページ"
        className={styles.pageBtn}
        disabled={page >= totalPages}
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        type="button"
      >
        <RiArrowRightSLine aria-hidden="true" size={16} />
      </button>
    </nav>
  );
}

/* --- Combobox (Base UI searchable select with linear shutter popup) --- */
export interface ComboboxOption {
  label: string;
  value: string;
}

export interface ComboboxProps {
  emptyText?: string;
  onValueChange?: (value: string | null) => void;
  options: ComboboxOption[];
  placeholder?: string;
  value?: string | null;
}

export function Combobox({
  options,
  value,
  placeholder = "検索して選択...",
  emptyText = "該当する候補がありません",
  onValueChange,
}: ComboboxProps) {
  const selectedItem = options.find((opt) => opt.value === value) ?? null;

  return (
    <BaseCombobox.Root
      items={options}
      itemToStringLabel={(item) => item?.label ?? ""}
      onValueChange={(next) => onValueChange?.(next ? next.value : null)}
      value={selectedItem}
    >
      <div className={styles.comboInputWrap}>
        <BaseCombobox.Input
          className={styles.comboInput}
          placeholder={placeholder}
        />
        <BaseCombobox.Trigger
          aria-label="候補を開く"
          className={styles.comboTrigger}
        >
          <RiArrowDownSLine aria-hidden="true" size={16} />
        </BaseCombobox.Trigger>
      </div>
      <BaseCombobox.Portal>
        <BaseCombobox.Positioner
          className={styles.comboPositioner}
          sideOffset={6}
        >
          <BaseCombobox.Popup className={styles.comboPopup}>
            <BaseCombobox.Empty className={styles.comboEmpty}>
              {emptyText}
            </BaseCombobox.Empty>
            <BaseCombobox.List className={styles.comboList}>
              {(item: ComboboxOption) => (
                <BaseCombobox.Item
                  className={styles.comboItem}
                  key={item.value}
                  value={item}
                >
                  <span>{item.label}</span>
                  <BaseCombobox.ItemIndicator className={styles.comboCheck}>
                    <RiCheckLine aria-hidden="true" size={15} />
                  </BaseCombobox.ItemIndicator>
                </BaseCombobox.Item>
              )}
            </BaseCombobox.List>
          </BaseCombobox.Popup>
        </BaseCombobox.Positioner>
      </BaseCombobox.Portal>
    </BaseCombobox.Root>
  );
}

/* --- CommandPalette (0ms keyboard-instant ⌘K palette) --- */
export interface CommandItem {
  group?: string;
  id: string;
  keywords?: string;
  label: string;
  onSelect: () => void;
  shortcut?: string;
}

export interface CommandPaletteProps {
  /** Register global ⌘K / Ctrl+K listener (default: true) */
  enableShortcut?: boolean;
  items: CommandItem[];
  onOpenChange: (open: boolean) => void;
  open: boolean;
  placeholder?: string;
}

export function CommandPalette({
  open,
  onOpenChange,
  items,
  placeholder = "コマンドを検索...",
  enableShortcut = true,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!enableShortcut) {
      return;
    }
    const handleGlobalKey = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, [enableShortcut, open, onOpenChange]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return items;
    }
    return items.filter((item) => {
      const hay =
        `${item.label} ${item.group ?? ""} ${item.keywords ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [items, query]);

  const safeIndex =
    filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (filtered.length === 0) {
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = filtered[safeIndex];
      if (target) {
        target.onSelect();
        onOpenChange(false);
      }
    }
  }

  return (
    <BaseDialog.Root onOpenChange={onOpenChange} open={open}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={styles.cmdBackdrop} />
        <BaseDialog.Popup
          aria-label="コマンドパレット"
          className={styles.cmdPopup}
        >
          <div className={styles.cmdSearchRow}>
            <RiSearchLine
              aria-hidden="true"
              className={styles.cmdSearchIcon}
              size={16}
            />
            <input
              autoFocus
              className={styles.cmdInput}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              type="text"
              value={query}
            />
            <Kbd>ESC</Kbd>
          </div>
          <div className={styles.cmdList} role="listbox">
            {filtered.length === 0 ? (
              <p className={styles.cmdEmpty}>一致するコマンドがありません</p>
            ) : (
              filtered.map((item, idx) => (
                <button
                  aria-selected={idx === safeIndex}
                  className={cn(
                    styles.cmdItem,
                    idx === safeIndex && styles.cmdItemActive
                  )}
                  key={item.id}
                  onClick={() => {
                    item.onSelect();
                    onOpenChange(false);
                  }}
                  onMouseEnter={() => setActiveIndex(idx)}
                  role="option"
                  type="button"
                >
                  <span className={styles.cmdItemMain}>
                    {item.group ? (
                      <span className={styles.cmdGroup}>{item.group}</span>
                    ) : null}
                    <span>{item.label}</span>
                  </span>
                  {item.shortcut ? <Kbd>{item.shortcut}</Kbd> : null}
                </button>
              ))
            )}
          </div>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
