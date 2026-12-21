import { CaretDown, CaretUp } from "@phosphor-icons/react";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";

import { cn } from "../utils/cn.ts";
import { useI484T } from "./i18n.tsx";
import { Skeleton } from "./surface.tsx";
import { Pagination } from "./utilities.tsx";

import styles from "./data-grid.module.css";

/* --- DataGrid (Generic sortable / selectable / paginated data table) --- */
export interface DataGridColumn<T> {
  id: string;
  header: ReactNode;
  cell?: (row: T, rowIndex: number) => ReactNode;
  accessor?: (row: T) => ReactNode;
  sortable?: boolean;
  sortValue?: (row: T) => string | number | Date | null | undefined;
  align?: "start" | "center" | "end";
  width?: number | string;
  className?: string;
}

export interface DataGridSort {
  columnId: string;
  direction: "asc" | "desc";
}

export interface DataGridProps<T> {
  columns: readonly DataGridColumn<T>[];
  rows: readonly T[];
  getRowId: (row: T, index: number) => string;
  caption?: string;
  ariaLabel?: string;
  emptyText?: string;
  loading?: boolean;
  loadingRows?: number;
  selectable?: boolean;
  selectedIds?: readonly string[];
  defaultSelectedIds?: readonly string[];
  onSelectionChange?: (ids: string[]) => void;
  getRowLabel?: (row: T, index: number) => string;
  sort?: DataGridSort | null;
  defaultSort?: DataGridSort | null;
  onSortChange?: (sort: DataGridSort | null) => void;
  pageSize?: number;
  stickyHeader?: boolean;
  dense?: boolean;
  className?: string;
  rowClassName?: (row: T, index: number) => string | undefined;
}

type SortValue = string | number | Date | null | undefined;
type Comparable = string | number | null;

interface GridEntry<T> {
  id: string;
  index: number;
  row: T;
}

const ALIGN_CLASS = {
  start: styles.alignStart,
  center: styles.alignCenter,
  end: styles.alignEnd,
} as const;

const SKELETON_WIDTHS = ["72%", "56%", "64%", "48%", "60%"] as const;

function toComparable(value: SortValue): Comparable {
  if (value === null || value === undefined) {
    return null;
  }
  if (value instanceof Date) {
    const time = value.getTime();
    return Number.isNaN(time) ? null : time;
  }
  if (typeof value === "number") {
    return Number.isNaN(value) ? null : value;
  }
  return value;
}

function compareComparable(left: string | number, right: string | number): number {
  if (typeof left === "number" && typeof right === "number") {
    return left - right;
  }
  if (typeof left === "string" && typeof right === "string") {
    return left.localeCompare(right);
  }
  return String(left).localeCompare(String(right));
}

interface GridCheckboxProps {
  ariaLabel: string;
  checked: boolean;
  disabled?: boolean;
  indeterminate?: boolean;
  onChange: () => void;
}

function GridCheckbox({
  ariaLabel,
  checked,
  disabled = false,
  indeterminate = false,
  onChange,
}: GridCheckboxProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <label className={styles.checkHit}>
      <input
        aria-label={ariaLabel}
        checked={checked}
        className={styles.checkbox}
        disabled={disabled}
        onChange={onChange}
        ref={inputRef}
        type="checkbox"
      />
    </label>
  );
}

export function DataGrid<T>({
  columns,
  rows,
  getRowId,
  caption,
  ariaLabel,
  emptyText,
  loading = false,
  loadingRows = 3,
  selectable = false,
  selectedIds,
  defaultSelectedIds,
  onSelectionChange,
  getRowLabel,
  sort,
  defaultSort,
  onSortChange,
  pageSize,
  stickyHeader = false,
  dense = false,
  className,
  rowClassName,
}: DataGridProps<T>) {
  const t = useI484T();

  const [internalSort, setInternalSort] = useState<DataGridSort | null>(defaultSort ?? null);
  const activeSort = sort !== undefined ? sort : internalSort;

  const [internalSelectedIds, setInternalSelectedIds] = useState<string[]>(() => [
    ...new Set(defaultSelectedIds ?? []),
  ]);
  const currentSelectedIds: readonly string[] = selectedIds ?? internalSelectedIds;
  const selectedSet = useMemo(() => new Set(currentSelectedIds), [currentSelectedIds]);

  const [page, setPage] = useState(1);

  const entries = useMemo<GridEntry<T>[]>(
    () => rows.map((row, index) => ({ id: getRowId(row, index), index, row })),
    [rows, getRowId],
  );

  const sortedEntries = useMemo<GridEntry<T>[]>(() => {
    if (!activeSort) {
      return [...entries];
    }
    const sortColumn = columns.find((column) => column.id === activeSort.columnId);
    const sortValue = sortColumn?.sortValue;
    if (!sortValue) {
      return [...entries];
    }
    const direction = activeSort.direction === "desc" ? -1 : 1;
    return entries.toSorted((left, right) => {
      const leftValue = toComparable(sortValue(left.row));
      const rightValue = toComparable(sortValue(right.row));
      if (leftValue === null && rightValue === null) {
        return left.index - right.index;
      }
      if (leftValue === null) {
        return 1;
      }
      if (rightValue === null) {
        return -1;
      }
      const compared = compareComparable(leftValue, rightValue);
      if (compared !== 0) {
        return compared * direction;
      }
      return left.index - right.index;
    });
  }, [entries, columns, activeSort]);

  const effectivePageSize =
    pageSize !== undefined && Number.isFinite(pageSize) && pageSize >= 1
      ? Math.floor(pageSize)
      : undefined;
  const totalPages =
    effectivePageSize !== undefined
      ? Math.max(1, Math.ceil(sortedEntries.length / effectivePageSize))
      : 1;
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const paginated = effectivePageSize !== undefined && totalPages > 1;

  const visibleEntries = useMemo<GridEntry<T>[]>(() => {
    if (!paginated || effectivePageSize === undefined) {
      return sortedEntries;
    }
    const start = (currentPage - 1) * effectivePageSize;
    return sortedEntries.slice(start, start + effectivePageSize);
  }, [sortedEntries, paginated, effectivePageSize, currentPage]);

  const selectedCount = useMemo(
    () => entries.reduce((count, entry) => (selectedSet.has(entry.id) ? count + 1 : count), 0),
    [entries, selectedSet],
  );
  const allSelected = entries.length > 0 && selectedCount === entries.length;
  const someSelected = selectedCount > 0 && !allSelected;

  const isSelectionControlled = selectedIds !== undefined;

  function orderSelection(nextSet: Set<string>): string[] {
    const ordered: string[] = [];
    const seen = new Set<string>();
    for (const entry of entries) {
      if (nextSet.has(entry.id) && !seen.has(entry.id)) {
        ordered.push(entry.id);
        seen.add(entry.id);
      }
    }
    for (const id of currentSelectedIds) {
      if (nextSet.has(id) && !seen.has(id)) {
        ordered.push(id);
        seen.add(id);
      }
    }
    return ordered;
  }

  function emitSelection(nextIds: string[]) {
    if (!isSelectionControlled) {
      setInternalSelectedIds(nextIds);
    }
    onSelectionChange?.(nextIds);
  }

  function toggleRow(rowId: string) {
    const next = new Set(currentSelectedIds);
    if (next.has(rowId)) {
      next.delete(rowId);
    } else {
      next.add(rowId);
    }
    emitSelection(orderSelection(next));
  }

  function toggleAll() {
    if (entries.length === 0) {
      return;
    }
    const next = new Set(currentSelectedIds);
    if (allSelected) {
      for (const entry of entries) {
        next.delete(entry.id);
      }
    } else {
      for (const entry of entries) {
        next.add(entry.id);
      }
    }
    emitSelection(orderSelection(next));
  }

  function handleSortClick(column: DataGridColumn<T>) {
    const current = activeSort;
    let next: DataGridSort | null;
    if (current?.columnId !== column.id) {
      next = { columnId: column.id, direction: "asc" };
    } else if (current.direction === "asc") {
      next = { columnId: column.id, direction: "desc" };
    } else {
      next = null;
    }
    if (sort === undefined) {
      setInternalSort(next);
    }
    onSortChange?.(next);
    if (effectivePageSize !== undefined) {
      setPage(1);
    }
  }

  const skeletonRowCount = Math.max(1, Math.floor(loadingRows));
  const columnCount = columns.length + (selectable ? 1 : 0);
  const tableAriaLabel = ariaLabel ?? (caption ? undefined : t("dataGrid", "データグリッド"));
  const loadingLabel = t("loading", "処理中...");
  const emptyLabel = emptyText ?? t("noData", "データがありません");

  return (
    <div className={cn(styles.root, className)}>
      {loading ? <output className={styles.srOnly}>{loadingLabel}</output> : null}
      <div className={styles.scroller}>
        <table
          aria-busy={loading ? "true" : undefined}
          aria-label={tableAriaLabel}
          className={cn(
            styles.table,
            dense && styles.tableDense,
            stickyHeader && styles.stickyHeader,
          )}
        >
          {caption ? <caption className={styles.caption}>{caption}</caption> : null}
          <thead>
            <tr>
              {selectable ? (
                <th className={cn(styles.headerCell, styles.selectCell)} scope="col">
                  <GridCheckbox
                    ariaLabel={t("selectAll", "すべて選択")}
                    checked={allSelected}
                    disabled={entries.length === 0 || loading}
                    indeterminate={someSelected}
                    onChange={toggleAll}
                  />
                </th>
              ) : null}
              {columns.map((column) => {
                const align = column.align ?? "start";
                const style: CSSProperties | undefined =
                  column.width !== undefined ? { width: column.width } : undefined;
                const isActive = activeSort?.columnId === column.id;
                const direction = isActive ? activeSort.direction : null;
                const ariaSort = column.sortable
                  ? direction === "asc"
                    ? "ascending"
                    : direction === "desc"
                      ? "descending"
                      : "none"
                  : undefined;
                const sortLabel =
                  direction === "asc"
                    ? t("sortAscending", "昇順")
                    : direction === "desc"
                      ? t("sortDescending", "降順")
                      : t("sortBy", "並び替え");
                return (
                  <th
                    aria-sort={ariaSort}
                    className={cn(styles.headerCell, ALIGN_CLASS[align], column.className)}
                    key={column.id}
                    scope="col"
                    style={style}
                  >
                    {column.sortable ? (
                      <button
                        className={styles.sortButton}
                        onClick={() => handleSortClick(column)}
                        type="button"
                      >
                        <span className={styles.headerLabel}>{column.header}</span>
                        {direction === "asc" ? (
                          <CaretUp
                            aria-hidden="true"
                            className={styles.sortIcon}
                            size={12}
                            weight="bold"
                          />
                        ) : null}
                        {direction === "desc" ? (
                          <CaretDown
                            aria-hidden="true"
                            className={styles.sortIcon}
                            size={12}
                            weight="bold"
                          />
                        ) : null}
                        <span className={styles.srOnly}>{sortLabel}</span>
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: skeletonRowCount }, (_, rowIndex) => (
                <tr className={styles.skeletonRow} key={`i484-grid-skeleton-${rowIndex}`}>
                  {selectable ? (
                    <td className={cn(styles.cell, styles.selectCell)}>
                      <Skeleton height={16} width={16} />
                    </td>
                  ) : null}
                  {columns.map((column, columnIndex) => (
                    <td className={cn(styles.cell, column.className)} key={column.id}>
                      <Skeleton
                        height={dense ? 10 : 12}
                        width={SKELETON_WIDTHS[(rowIndex + columnIndex) % SKELETON_WIDTHS.length]}
                      />
                    </td>
                  ))}
                </tr>
              ))
            ) : visibleEntries.length === 0 ? (
              <tr>
                <td
                  className={cn(styles.cell, styles.emptyCell)}
                  colSpan={Math.max(1, columnCount)}
                >
                  {emptyLabel}
                </td>
              </tr>
            ) : (
              visibleEntries.map((entry) => {
                const rowLabel = getRowLabel ? getRowLabel(entry.row, entry.index) : entry.id;
                const rowSelected = selectedSet.has(entry.id);
                return (
                  <tr
                    className={cn(
                      styles.row,
                      rowSelected && styles.rowSelected,
                      rowClassName?.(entry.row, entry.index),
                    )}
                    key={entry.id}
                  >
                    {selectable ? (
                      <td className={cn(styles.cell, styles.selectCell)}>
                        <GridCheckbox
                          ariaLabel={t("selectRow", "{label} を選択", { label: rowLabel })}
                          checked={rowSelected}
                          onChange={() => toggleRow(entry.id)}
                        />
                      </td>
                    ) : null}
                    {columns.map((column) => {
                      const style: CSSProperties | undefined =
                        column.width !== undefined ? { width: column.width } : undefined;
                      return (
                        <td
                          className={cn(
                            styles.cell,
                            ALIGN_CLASS[column.align ?? "start"],
                            column.className,
                          )}
                          key={column.id}
                          style={style}
                        >
                          {column.cell
                            ? column.cell(entry.row, entry.index)
                            : column.accessor
                              ? column.accessor(entry.row)
                              : null}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {paginated ? (
        <div className={styles.footer}>
          <Pagination onPageChange={setPage} page={currentPage} totalPages={totalPages} />
        </div>
      ) : null}
    </div>
  );
}
