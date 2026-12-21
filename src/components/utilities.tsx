import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import {
  CaretDown,
  CaretLeft,
  CaretRight,
  Check,
  Copy,
  Info,
  MagnifyingGlass,
  Warning,
  X,
} from "@phosphor-icons/react";
import { AnimatePresence, m } from "motion/react";
import type { HTMLAttributes, KeyboardEvent, ReactNode } from "react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import {
  I484_SPRING_GLIDE,
  I484_SPRING_KYUPON,
  I484_SPRING_POP,
  I484_TRANSITION_EXIT,
} from "../tokens/motion.ts";
import { cn } from "../utils/cn.ts";
import type { ButtonSize } from "./button.tsx";
import { Button } from "./button.tsx";
import { useI484Direction, useI484T } from "./i18n.tsx";
import { RollingValue } from "./spec-grid.tsx";

import styles from "./utilities.module.css";

/* --- Alert / Callout --- */
export type AlertTone = "neutral" | "accent" | "success" | "warning" | "danger";

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  action?: ReactNode;
  description?: ReactNode;
  title: ReactNode;
  tone?: AlertTone;
}

function renderAlertIcon(tone: AlertTone) {
  switch (tone) {
    case "success":
      return <Check aria-hidden="true" size={14} weight="bold" />;
    case "warning":
      return <Warning aria-hidden="true" size={14} weight="bold" />;
    case "danger":
      return <X aria-hidden="true" size={14} weight="bold" />;
    default:
      return <Info aria-hidden="true" size={14} weight="bold" />;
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
      <span aria-hidden="true" className={cn(styles.alertStamp, styles[`alertStamp_${tone}`])}>
        {renderAlertIcon(tone)}
      </span>
      <div className={styles.alertBody}>
        <strong className={styles.alertTitle}>{title}</strong>
        {description ? <div className={styles.alertDesc}>{description}</div> : null}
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
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- Avatar renders initials fallback span when src is absent
      role="img"
    >
      {src ? (
        <img alt={alt} className={styles.avatarImg} height={px} src={src} width={px} />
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

export function CopyButton({ value, label, copiedLabel, size = "sm", onCopied }: CopyButtonProps) {
  const t = useI484T();
  const resolvedLabel = label ?? t("copy", "コピー");
  const resolvedCopiedLabel = copiedLabel ?? t("copied", "コピー済み");
  const [phase, setPhase] = useState<"idle" | "copied" | "returning">("idle");
  const timerRef = useRef<number | null>(null);
  const returnTimerRef = useRef<number | null>(null);
  const copied = phase === "copied";

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      if (returnTimerRef.current !== null) {
        window.clearTimeout(returnTimerRef.current);
      }
    },
    [],
  );

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Fallback silently if clipboard API is unavailable
    }
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    if (returnTimerRef.current !== null) {
      window.clearTimeout(returnTimerRef.current);
    }
    setPhase("copied");
    onCopied?.(value);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setPhase("returning");
      returnTimerRef.current = window.setTimeout(() => {
        returnTimerRef.current = null;
        setPhase("idle");
      }, 260);
    }, 1500);
  }

  const buttonText = copied ? resolvedCopiedLabel : resolvedLabel;

  return (
    <Button
      className={cn(
        styles.copyBtn,
        copied && styles.copyBtnDone,
        phase === "returning" && styles.copyBtnReturn,
      )}
      onClick={() => void handleCopy()}
      size={size}
      variant="secondary"
    >
      <span className={styles.copySlot}>
        <span aria-hidden="true" className={styles.copySizer}>
          <Copy size={14} weight="bold" />
          <span>{resolvedLabel}</span>
        </span>
        <span aria-hidden="true" className={styles.copySizer}>
          <Copy size={14} weight="bold" />
          <span>{resolvedCopiedLabel}</span>
        </span>
        <AnimatePresence initial={false} mode="popLayout">
          <m.span
            animate={{ opacity: 1, scale: 1 }}
            className={styles.copyActive}
            exit={{ opacity: 0, scale: 0.9, transition: I484_TRANSITION_EXIT }}
            initial={{ opacity: 0, scale: copied ? 0.84 : 0.88 }}
            key={copied ? "copied" : "idle"}
            transition={copied ? I484_SPRING_KYUPON : I484_SPRING_POP}
          >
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
              <Copy aria-hidden="true" size={14} weight="bold" />
            )}
            <span>{buttonText}</span>
          </m.span>
        </AnimatePresence>
      </span>
    </Button>
  );
}

/* --- Pagination (Square tabular-nums buttons + Ellipsis + Glide Active Cell) --- */
export interface PaginationProps {
  /** Accessible name for the navigation landmark (defaults to the localized fallback). */
  ariaLabel?: string;
  onPageChange: (page: number) => void;
  page: number;
  totalPages: number;
}

type PaginationToken = number | "ellipsis-left" | "ellipsis-right";

function buildPaginationTokens(page: number, totalPages: number): PaginationToken[] {
  const safeTotal = Math.max(1, totalPages);
  if (safeTotal <= 7) {
    return Array.from({ length: safeTotal }, (_, i) => i + 1);
  }
  const safePage = Math.max(1, Math.min(safeTotal, page));
  if (safePage <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis-right", safeTotal];
  }
  if (safePage >= safeTotal - 3) {
    return [
      1,
      "ellipsis-left",
      safeTotal - 4,
      safeTotal - 3,
      safeTotal - 2,
      safeTotal - 1,
      safeTotal,
    ];
  }
  return [1, "ellipsis-left", safePage - 1, safePage, safePage + 1, "ellipsis-right", safeTotal];
}

export function Pagination({ page, totalPages, onPageChange, ariaLabel }: PaginationProps) {
  const t = useI484T();
  const navId = useId();
  const tokens = useMemo(() => buildPaginationTokens(page, totalPages), [page, totalPages]);

  return (
    <nav
      aria-label={ariaLabel ?? t("pagination", "ページネーション")}
      className={styles.pagination}
    >
      <button
        aria-label={t("previousPage", "前のページ")}
        className={styles.pageBtn}
        disabled={page <= 1}
        onClick={() => onPageChange(Math.max(1, page - 1))}
        type="button"
      >
        <CaretLeft aria-hidden="true" size={16} weight="bold" />
      </button>
      {tokens.map((token) => {
        if (typeof token !== "number") {
          return (
            <span aria-hidden="true" className={styles.pageEllipsis} key={token}>
              …
            </span>
          );
        }
        const isActive = token === page;
        return (
          <button
            aria-current={isActive ? "page" : undefined}
            className={cn(styles.pageBtn, isActive && styles.pageBtnActive)}
            key={token}
            onClick={() => onPageChange(token)}
            type="button"
          >
            {isActive ? (
              <m.span
                aria-hidden="true"
                className={styles.pageActiveBg}
                layoutId={`i484-page-${navId}`}
                transition={I484_SPRING_GLIDE}
              />
            ) : null}
            <span className={styles.pageLabel}>{token}</span>
          </button>
        );
      })}
      <button
        aria-label={t("nextPage", "次のページ")}
        className={styles.pageBtn}
        disabled={page >= totalPages}
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        type="button"
      >
        <CaretRight aria-hidden="true" size={16} weight="bold" />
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
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
  emptyText?: string;
  /** Native form field name */
  name?: string;
  onValueChange?: (value: string | null) => void;
  options: ComboboxOption[];
  placeholder?: string;
  value?: string | null;
}

export function Combobox({
  options,
  value,
  placeholder,
  emptyText,
  onValueChange,
  ariaLabel,
  className,
  disabled = false,
  name,
}: ComboboxProps) {
  const t = useI484T();
  const dir = useI484Direction();
  const resolvedPlaceholder = placeholder ?? t("comboboxPlaceholder", "検索して選択...");
  const resolvedEmptyText = emptyText ?? t("comboboxEmpty", "該当する候補がありません");
  const selectedItem = options.find((opt) => opt.value === value) ?? null;

  return (
    <BaseCombobox.Root
      disabled={disabled}
      items={options}
      itemToStringLabel={(item) => item?.label ?? ""}
      name={name}
      onValueChange={(next) => onValueChange?.(next ? next.value : null)}
      value={selectedItem}
    >
      <div className={cn(styles.comboInputWrap, className)}>
        <BaseCombobox.Input
          aria-label={ariaLabel ?? resolvedPlaceholder}
          className={styles.comboInput}
          disabled={disabled}
          placeholder={resolvedPlaceholder}
        />
        <BaseCombobox.Trigger
          aria-label={t("openSuggestions", "候補を開く")}
          className={styles.comboTrigger}
          disabled={disabled}
        >
          <CaretDown aria-hidden="true" size={16} weight="bold" />
        </BaseCombobox.Trigger>
      </div>
      <BaseCombobox.Portal>
        <BaseCombobox.Positioner className={styles.comboPositioner} dir={dir} sideOffset={6}>
          <BaseCombobox.Popup className={styles.comboPopup} dir={dir}>
            <BaseCombobox.Empty className={styles.comboEmpty}>
              {resolvedEmptyText}
            </BaseCombobox.Empty>
            <BaseCombobox.List className={styles.comboList}>
              {(item: ComboboxOption) => (
                <BaseCombobox.Item className={styles.comboItem} key={item.value} value={item}>
                  <span>{item.label}</span>
                  <BaseCombobox.ItemIndicator className={styles.comboCheck}>
                    <Check aria-hidden="true" size={15} weight="bold" />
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
  description?: string;
  group?: string;
  icon?: ReactNode;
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
  /** Optional list of recently used command IDs shown first when query is empty */
  recentIds?: readonly string[];
  /** Show bottom keyboard guide & hit counter footer (default: true) */
  showFooter?: boolean;
}

interface CommandGroupBucket {
  entries: { flatIndex: number; item: CommandItem }[];
  heading: string;
}

function renderHighlightedText(text: string, query: string): ReactNode {
  const q = query.trim();
  if (!q) {
    return text;
  }
  const lowerText = text.toLowerCase();
  const lowerQuery = q.toLowerCase();
  const parts: ReactNode[] = [];
  let cursor = 0;
  let matchIdx = lowerText.indexOf(lowerQuery, cursor);

  while (matchIdx !== -1) {
    if (matchIdx > cursor) {
      parts.push(text.slice(cursor, matchIdx));
    }
    const end = matchIdx + q.length;
    parts.push(
      <mark className={styles.cmdMark} key={`m-${matchIdx}`}>
        {text.slice(matchIdx, end)}
      </mark>,
    );
    cursor = end;
    matchIdx = lowerText.indexOf(lowerQuery, cursor);
  }

  if (cursor < text.length) {
    parts.push(text.slice(cursor));
  }
  return parts.length > 0 ? parts : text;
}

function collectRecentItems(
  items: CommandItem[],
  recentIds: readonly string[] | undefined,
): { recentList: CommandItem[]; recentSet: Set<string> } {
  const recentSet = new Set<string>();
  const recentList: CommandItem[] = [];
  if (!recentIds || recentIds.length === 0) {
    return { recentList, recentSet };
  }
  const itemById = new Map(items.map((item) => [item.id, item]));
  for (const id of recentIds) {
    const found = itemById.get(id);
    if (found && !recentSet.has(id)) {
      recentSet.add(id);
      recentList.push(found);
    }
  }
  return { recentList, recentSet };
}

function scoreCommandMatch(item: CommandItem, query: string): number {
  const label = item.label.toLowerCase();
  if (label === query) {
    return 0;
  }
  if (label.startsWith(query)) {
    return 1;
  }
  if (label.includes(query)) {
    return 2;
  }
  if ((item.description ?? "").toLowerCase().includes(query)) {
    return 3;
  }
  const secondary = `${item.keywords ?? ""} ${item.group ?? ""}`.toLowerCase();
  if (secondary.includes(query)) {
    return 4;
  }
  return -1;
}

function buildCommandGroups(
  items: CommandItem[],
  query: string,
  recentIds: readonly string[] | undefined,
  recentHeading: string,
): { flatItems: CommandItem[]; groups: CommandGroupBucket[] } {
  const q = query.trim().toLowerCase();
  const matched = q
    ? items
        .map((item, index) => ({ index, item, score: scoreCommandMatch(item, q) }))
        .filter((entry) => entry.score >= 0)
        .toSorted((a, b) => a.score - b.score || a.index - b.index)
        .map((entry) => entry.item)
    : items;

  const bucketMap = new Map<string, CommandItem[]>();
  const { recentList, recentSet } = q
    ? { recentList: [] as CommandItem[], recentSet: new Set<string>() }
    : collectRecentItems(matched, recentIds);

  if (recentList.length > 0) {
    bucketMap.set(recentHeading, recentList);
  }

  for (const item of matched) {
    if (recentSet.has(item.id)) {
      continue;
    }
    const heading = item.group ?? "";
    const existing = bucketMap.get(heading);
    if (existing) {
      existing.push(item);
    } else {
      bucketMap.set(heading, [item]);
    }
  }

  const flatItems: CommandItem[] = [];
  const groups: CommandGroupBucket[] = [];

  for (const [heading, list] of bucketMap.entries()) {
    const entries = list.map((item) => {
      const flatIndex = flatItems.length;
      flatItems.push(item);
      return { flatIndex, item };
    });
    groups.push({ entries, heading });
  }

  return { flatItems, groups };
}

function CommandListbox(props: HTMLAttributes<HTMLDivElement>) {
  // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- grouped ARIA listbox for the custom command palette
  return <div role="listbox" {...props} />;
}

export function CommandPalette({
  open,
  onOpenChange,
  items,
  placeholder,
  enableShortcut = true,
  recentIds,
  showFooter = true,
}: CommandPaletteProps) {
  const t = useI484T();
  const dir = useI484Direction();
  const resolvedPlaceholder = placeholder ?? t("commandPlaceholder", "コマンドを検索...");
  const recentHeading = t("recentCommands", "最近使用");
  const paletteId = useId();
  const [prevOpen, setPrevOpen] = useState(open);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setQuery("");
      setActiveIndex(0);
    }
  }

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
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }
    function handleTabKey(event: globalThis.KeyboardEvent) {
      if (event.key !== "Tab") {
        return;
      }
      const popup = popupRef.current;
      if (!popup) {
        return;
      }
      const focusables = Array.from(
        popup.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]",
        ),
      ).filter(
        (element) =>
          element.tabIndex >= 0 && !element.closest("[hidden], [inert], [aria-hidden='true']"),
      );
      if (focusables.length === 0) {
        event.preventDefault();
        popup.focus();
        return;
      }
      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      const active = document.activeElement;
      const outside = !popup.contains(active);
      if (event.shiftKey) {
        if (outside || active === first) {
          event.preventDefault();
          last.focus();
        }
      } else if (outside || active === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", handleTabKey, true);
    return () => document.removeEventListener("keydown", handleTabKey, true);
  }, [open]);

  const { flatItems, groups } = useMemo(
    () => buildCommandGroups(items, query, recentIds, recentHeading),
    [items, query, recentIds, recentHeading],
  );

  const safeIndex = flatItems.length > 0 ? Math.min(activeIndex, flatItems.length - 1) : 0;
  const hasItems = flatItems.length > 0;
  const listboxId = `i484-cmd-listbox-${paletteId}`;

  useEffect(() => {
    if (!open) {
      return;
    }
    const targetEl = itemRefs.current[safeIndex];
    targetEl?.scrollIntoView({ block: "nearest" });
  }, [open, safeIndex]);

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (flatItems.length === 0) {
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatItems.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = flatItems[safeIndex];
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
          aria-label={t("commandPalette", "コマンドパレット")}
          className={styles.cmdPopup}
          dir={dir}
          ref={popupRef}
          tabIndex={-1}
        >
          <div className={styles.cmdSearchRow}>
            <MagnifyingGlass
              aria-hidden="true"
              className={styles.cmdSearchIcon}
              size={16}
              weight="bold"
            />
            <input
              aria-activedescendant={
                hasItems ? `i484-cmd-option-${paletteId}-${safeIndex}` : undefined
              }
              aria-autocomplete="list"
              aria-controls={hasItems ? listboxId : undefined}
              aria-expanded={hasItems}
              aria-label={t("commandSearchLabel", "コマンドを検索")}
              className={styles.cmdInput}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleKeyDown}
              placeholder={resolvedPlaceholder}
              ref={inputRef}
              role="combobox"
              type="text"
              value={query}
            />
            <Kbd>ESC</Kbd>
          </div>
          {hasItems ? (
            <CommandListbox
              aria-label={t("commandCandidates", "コマンド候補")}
              className={styles.cmdList}
              id={listboxId}
            >
              {groups.map((bucket) => (
                <fieldset
                  aria-label={bucket.heading || undefined}
                  className={styles.cmdGroupSection}
                  key={bucket.heading || "__ungrouped"}
                >
                  {bucket.heading ? (
                    <div aria-hidden="true" className={styles.cmdGroupBand}>
                      {bucket.heading}
                    </div>
                  ) : null}
                  {bucket.entries.map(({ item, flatIndex }) => {
                    const isActive = flatIndex === safeIndex;
                    return (
                      <button
                        aria-selected={isActive}
                        className={cn(styles.cmdItem, isActive && styles.cmdItemActive)}
                        id={`i484-cmd-option-${paletteId}-${flatIndex}`}
                        key={item.id}
                        onClick={() => {
                          item.onSelect();
                          onOpenChange(false);
                        }}
                        onMouseDown={(event) => event.preventDefault()}
                        onMouseEnter={() => setActiveIndex(flatIndex)}
                        ref={(el) => {
                          itemRefs.current[flatIndex] = el;
                        }}
                        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- CommandPalette option uses button for rich layout and keyboard selection
                        role="option"
                        tabIndex={-1}
                        type="button"
                      >
                        {isActive ? (
                          <m.span
                            aria-hidden="true"
                            className={styles.cmdActiveBg}
                            layoutId={`i484-cmd-active-${paletteId}`}
                            transition={I484_SPRING_GLIDE}
                          />
                        ) : null}
                        <span className={styles.cmdItemMain}>
                          {item.icon ? (
                            <span aria-hidden="true" className={styles.cmdItemIcon}>
                              {item.icon}
                            </span>
                          ) : null}
                          <span className={styles.cmdItemText}>
                            <span className={styles.cmdItemLabel}>
                              {renderHighlightedText(item.label, query)}
                            </span>
                            {item.description ? (
                              <span className={styles.cmdItemDesc}>
                                {renderHighlightedText(item.description, query)}
                              </span>
                            ) : null}
                          </span>
                        </span>
                        {item.shortcut ? (
                          <span className={styles.cmdItemShortcut}>
                            <Kbd>{item.shortcut}</Kbd>
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </fieldset>
              ))}
            </CommandListbox>
          ) : (
            <output aria-live="polite" className={styles.cmdEmpty}>
              {t("noCommands", "一致するコマンドがありません")}
            </output>
          )}
          {showFooter ? (
            <div className={styles.cmdFooter}>
              <div className={styles.cmdFooterHints}>
                <span className={styles.cmdHint}>
                  <Kbd>↑↓</Kbd>
                  <span>{t("commandMove", "移動")}</span>
                </span>
                <span className={styles.cmdHint}>
                  <Kbd>Enter</Kbd>
                  <span>{t("commandRun", "実行")}</span>
                </span>
                <span className={styles.cmdHint}>
                  <Kbd>ESC</Kbd>
                  <span>{t("commandClose", "閉じる")}</span>
                </span>
              </div>
              <span className={styles.cmdFooterCount}>
                <RollingValue value={flatItems.length} />
                <span>{t("commandCountSuffix", "件")}</span>
              </span>
            </div>
          ) : null}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
