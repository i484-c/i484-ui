import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, MagnifyingGlass } from "@phosphor-icons/react";
import type { Dispatch, ReactNode, RefObject, SetStateAction } from "react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { cn } from "../utils/cn.ts";
import { Button } from "./button.tsx";
import { useI484I18n } from "./i18n.tsx";

import styles from "./transfer.module.css";

export interface TransferItem {
  description?: ReactNode;
  disabled?: boolean;
  key: string;
  label: ReactNode;
}

export interface TransferProps {
  ariaLabel?: string;
  className?: string;
  defaultTargetKeys?: readonly string[];
  disabled?: boolean;
  items: readonly TransferItem[];
  /** Native form field name; renders one hidden input per target key. */
  name?: string;
  onChange?: (targetKeys: string[], direction: "left" | "right") => void;
  searchPlaceholder?: string;
  searchable?: boolean;
  showCount?: boolean;
  targetKeys?: readonly string[];
  titles?: [ReactNode, ReactNode];
}

interface PanelSelection {
  keys: Set<string>;
  signature: string;
}

const EMPTY_KEYS: ReadonlySet<string> = new Set();

function updatePanelSelection(
  setter: Dispatch<SetStateAction<PanelSelection>>,
  signature: string,
  key: string,
  checked: boolean,
) {
  setter((prev) => {
    const next = new Set(prev.signature === signature ? prev.keys : []);
    if (checked) {
      next.add(key);
    } else {
      next.delete(key);
    }
    return { keys: next, signature };
  });
}

function nodeToText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number" || typeof node === "bigint") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map((child: ReactNode) => nodeToText(child)).join(" ");
  }
  return "";
}

function itemMatches(item: TransferItem, normalizedQuery: string): boolean {
  const haystack = `${nodeToText(item.label)} ${nodeToText(item.description)}`.toLowerCase();
  return haystack.includes(normalizedQuery);
}

function filterTransferItems(
  items: readonly TransferItem[],
  query: string,
  searchable: boolean,
): readonly TransferItem[] {
  if (!searchable) {
    return items;
  }
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return items;
  }
  return items.filter((item) => itemMatches(item, normalized));
}

const STACKED_LAYOUT_MAX_WIDTH = 560;

function useStackedTransferLayout(): readonly [RefObject<HTMLDivElement | null>, boolean] {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [stacked, setStacked] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === "undefined") {
      return;
    }
    const update = (width: number) => {
      if (width > 0) {
        setStacked(width <= STACKED_LAYOUT_MAX_WIDTH);
      }
    };
    const initialWidth = root.getBoundingClientRect().width;
    if (initialWidth > 0) {
      update(initialWidth);
    }
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      update(entry?.contentRect.width ?? root.getBoundingClientRect().width);
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  return [rootRef, stacked] as const;
}

interface TransferPanelProps {
  count: number;
  disabled: boolean;
  emptyText: string;
  formatNumber: (value: number) => string;
  headingId: string;
  items: readonly TransferItem[];
  onSearchChange: (value: string) => void;
  onToggle: (key: string, checked: boolean) => void;
  searchLabel: string;
  searchPlaceholder: string;
  searchValue: string;
  searchable: boolean;
  selectedKeys: ReadonlySet<string>;
  showCount: boolean;
  title: ReactNode;
}

function TransferPanel({
  count,
  disabled,
  emptyText,
  formatNumber,
  headingId,
  items,
  onSearchChange,
  onToggle,
  searchLabel,
  searchPlaceholder,
  searchValue,
  searchable,
  selectedKeys,
  showCount,
  title,
}: TransferPanelProps) {
  return (
    <section aria-labelledby={headingId} className={styles.panel}>
      <div className={styles.panelHeader}>
        <h3 className={styles.panelTitle} id={headingId}>
          {title}
        </h3>
        {showCount ? <span className={styles.panelCount}>{formatNumber(count)}</span> : null}
      </div>
      {searchable ? (
        <div className={styles.searchWrap}>
          <MagnifyingGlass
            aria-hidden="true"
            className={styles.searchIcon}
            size={14}
            weight="bold"
          />
          <input
            aria-label={searchLabel}
            className={styles.searchInput}
            disabled={disabled}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            type="search"
            value={searchValue}
          />
        </div>
      ) : null}
      {items.length === 0 ? (
        <p className={styles.empty}>{emptyText}</p>
      ) : (
        <ul className={styles.list}>
          {items.map((item) => {
            const itemDisabled = disabled || Boolean(item.disabled);
            return (
              <li className={styles.itemRow} key={item.key}>
                <label className={cn(styles.itemLabel, itemDisabled && styles.itemDisabled)}>
                  <input
                    checked={selectedKeys.has(item.key)}
                    className={styles.checkbox}
                    disabled={itemDisabled}
                    onChange={(event) => onToggle(item.key, event.target.checked)}
                    type="checkbox"
                  />
                  <span className={styles.itemText}>
                    <span className={styles.itemTitle}>{item.label}</span>
                    {item.description ? (
                      <span className={styles.itemDesc}>{item.description}</span>
                    ) : null}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export function Transfer({
  items,
  targetKeys,
  defaultTargetKeys,
  onChange,
  titles,
  searchable = true,
  searchPlaceholder,
  ariaLabel,
  disabled = false,
  name,
  className,
  showCount = true,
}: TransferProps) {
  const { t, formatNumber } = useI484I18n();
  const [rootRef, isStacked] = useStackedTransferLayout();
  const reactId = useId();
  const baseId = `i484-transfer-${reactId.replace(/[^a-zA-Z0-9_-]/gu, "")}`;
  const leftHeadingId = `${baseId}-source-title`;
  const rightHeadingId = `${baseId}-target-title`;

  const controlled = targetKeys !== undefined;
  const [internalTargetKeys, setInternalTargetKeys] = useState<string[]>(() => [
    ...(defaultTargetKeys ?? []),
  ]);
  const rawTargetKeys = controlled ? targetKeys : internalTargetKeys;

  const orderedItemKeys = useMemo(() => items.map((item) => item.key), [items]);

  const currentKeys = useMemo(() => {
    const wanted = new Set(rawTargetKeys);
    const result: string[] = [];
    for (const key of orderedItemKeys) {
      if (wanted.has(key)) {
        result.push(key);
      }
    }
    return result;
  }, [orderedItemKeys, rawTargetKeys]);

  const currentKeySet = useMemo(() => new Set(currentKeys), [currentKeys]);
  const sourceItems = useMemo(
    () => items.filter((item) => !currentKeySet.has(item.key)),
    [items, currentKeySet],
  );
  const targetItems = useMemo(
    () => items.filter((item) => currentKeySet.has(item.key)),
    [items, currentKeySet],
  );

  const [searchLeft, setSearchLeft] = useState("");
  const [searchRight, setSearchRight] = useState("");

  const sourceSignature = sourceItems.map((item) => item.key).join("\u0000");
  const targetSignature = targetItems.map((item) => item.key).join("\u0000");

  const [sourceSelection, setSourceSelection] = useState<PanelSelection>(() => ({
    keys: new Set(),
    signature: sourceSignature,
  }));
  const [targetSelection, setTargetSelection] = useState<PanelSelection>(() => ({
    keys: new Set(),
    signature: targetSignature,
  }));
  const selectedSource =
    sourceSelection.signature === sourceSignature ? sourceSelection.keys : EMPTY_KEYS;
  const selectedTarget =
    targetSelection.signature === targetSignature ? targetSelection.keys : EMPTY_KEYS;

  const visibleSource = filterTransferItems(sourceItems, searchLeft, searchable);
  const visibleTarget = filterTransferItems(targetItems, searchRight, searchable);

  const movableSourceKeys = visibleSource
    .filter((item) => !item.disabled && selectedSource.has(item.key))
    .map((item) => item.key);
  const movableTargetKeys = visibleTarget
    .filter((item) => !item.disabled && selectedTarget.has(item.key))
    .map((item) => item.key);

  const leftTitle = titles?.[0] ?? t("transferSource", "移動元");
  const rightTitle = titles?.[1] ?? t("transferTarget", "移動先");
  const moveLabel = t("transferMove", "移動");
  const toTargetLabel = isStacked
    ? t("moveToTargetStacked", "選択項目を移動先へ")
    : t("moveToTarget", "選択を右へ移動");
  const toSourceLabel = isStacked
    ? t("moveToSourceStacked", "選択項目を移動元へ")
    : t("moveToSource", "選択を左へ移動");
  const MoveToTargetIcon = isStacked ? ArrowDown : ArrowRight;
  const MoveToSourceIcon = isStacked ? ArrowUp : ArrowLeft;
  const resolvedSearchPlaceholder =
    searchPlaceholder ?? t("transferSearchPlaceholder", "項目を検索...");
  const sourceSearchLabel = t("transferSearchSource", "移動元を検索");
  const targetSearchLabel = t("transferSearchTarget", "移動先を検索");
  const emptyText = t("empty", "該当する項目がありません");

  function applyMove(direction: "left" | "right", movingKeys: string[]) {
    if (disabled || movingKeys.length === 0) {
      return;
    }
    const moving = new Set(movingKeys);
    const baseKeys =
      direction === "right"
        ? [...currentKeys.filter((key) => !moving.has(key)), ...movingKeys]
        : currentKeys.filter((key) => !moving.has(key));
    const nextTargetSet = new Set(baseKeys);
    const nextKeys = orderedItemKeys.filter((key) => nextTargetSet.has(key));
    if (!controlled) {
      setInternalTargetKeys(nextKeys);
    }
    setSourceSelection({
      keys: new Set([...selectedSource].filter((key) => !moving.has(key))),
      signature: sourceSignature,
    });
    setTargetSelection({
      keys: new Set([...selectedTarget].filter((key) => !moving.has(key))),
      signature: targetSignature,
    });
    onChange?.(nextKeys, direction);
  }

  return (
    <div
      className={cn(styles.root, className)}
      data-layout={isStacked ? "stacked" : "horizontal"}
      ref={rootRef}
    >
      <fieldset aria-label={ariaLabel} className={styles.layout}>
        <TransferPanel
          count={visibleSource.length}
          disabled={disabled}
          emptyText={emptyText}
          formatNumber={formatNumber}
          headingId={leftHeadingId}
          items={visibleSource}
          onSearchChange={setSearchLeft}
          onToggle={(key, checked) =>
            updatePanelSelection(setSourceSelection, sourceSignature, key, checked)
          }
          searchLabel={sourceSearchLabel}
          searchPlaceholder={resolvedSearchPlaceholder}
          searchValue={searchLeft}
          searchable={searchable}
          selectedKeys={selectedSource}
          showCount={showCount}
          title={leftTitle}
        />
        <div className={styles.actions}>
          <Button
            aria-label={toTargetLabel}
            className={styles.actionButton}
            disabled={disabled || movableSourceKeys.length === 0}
            onClick={() => applyMove("right", movableSourceKeys)}
            variant="secondary"
          >
            <MoveToTargetIcon aria-hidden="true" size={16} weight="bold" />
            <span>{moveLabel}</span>
          </Button>
          <Button
            aria-label={toSourceLabel}
            className={styles.actionButton}
            disabled={disabled || movableTargetKeys.length === 0}
            onClick={() => applyMove("left", movableTargetKeys)}
            variant="secondary"
          >
            <MoveToSourceIcon aria-hidden="true" size={16} weight="bold" />
            <span>{moveLabel}</span>
          </Button>
        </div>
        <TransferPanel
          count={visibleTarget.length}
          disabled={disabled}
          emptyText={emptyText}
          formatNumber={formatNumber}
          headingId={rightHeadingId}
          items={visibleTarget}
          onSearchChange={setSearchRight}
          onToggle={(key, checked) =>
            updatePanelSelection(setTargetSelection, targetSignature, key, checked)
          }
          searchLabel={targetSearchLabel}
          searchPlaceholder={resolvedSearchPlaceholder}
          searchValue={searchRight}
          searchable={searchable}
          selectedKeys={selectedTarget}
          showCount={showCount}
          title={rightTitle}
        />
      </fieldset>
      {name
        ? currentKeys.map((key) => <input key={key} name={name} type="hidden" value={key} />)
        : null}
    </div>
  );
}
