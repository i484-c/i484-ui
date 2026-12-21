import { CaretRight } from "@phosphor-icons/react";
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

import { cn } from "../utils/cn.ts";
import { useI484T } from "./i18n.tsx";

import styles from "./cascader.module.css";

export interface CascaderOption {
  children?: readonly CascaderOption[];
  disabled?: boolean;
  label: ReactNode;
  value: string;
}

export interface CascaderProps {
  ariaLabel?: string;
  className?: string;
  defaultValue?: readonly string[];
  disabled?: boolean;
  expandTrigger?: "click";
  name?: string;
  onValueChange?: (path: string[]) => void;
  options: readonly CascaderOption[];
  placeholder?: string;
  showPath?: boolean;
  value?: readonly string[];
}

interface CascaderColumn {
  level: number;
  options: readonly CascaderOption[];
}

interface ActiveCell {
  index: number;
  level: number;
}

function resolvePath(
  options: readonly CascaderOption[],
  path: readonly string[],
): CascaderOption[] {
  const resolved: CascaderOption[] = [];
  let current: readonly CascaderOption[] = options;
  for (const value of path) {
    const found = current.find((option) => option.value === value);
    if (!found) {
      break;
    }
    resolved.push(found);
    current = found.children ?? [];
  }
  return resolved;
}

function buildColumns(
  options: readonly CascaderOption[],
  resolved: readonly CascaderOption[],
): CascaderColumn[] {
  const columns: CascaderColumn[] = [{ level: 0, options }];
  for (const option of resolved) {
    if (option.children && option.children.length > 0) {
      columns.push({ level: columns.length, options: option.children });
    } else {
      break;
    }
  }
  return columns;
}

function findEnabledIndex(options: readonly CascaderOption[], from: number, step: 1 | -1): number {
  for (let index = from; index >= 0 && index < options.length; index += step) {
    if (!options[index]?.disabled) {
      return index;
    }
  }
  return -1;
}

function findDefaultActiveCell(
  columns: readonly CascaderColumn[],
  path: readonly string[],
): ActiveCell {
  const lastLevel = columns.length - 1;
  const lastColumn = columns[lastLevel];
  if (lastColumn) {
    const selectedIndex = lastColumn.options.findIndex(
      (option) => option.value === path[lastLevel] && !option.disabled,
    );
    if (selectedIndex >= 0) {
      return { level: lastLevel, index: selectedIndex };
    }
    const firstEnabled = findEnabledIndex(lastColumn.options, 0, 1);
    if (firstEnabled >= 0) {
      return { level: lastLevel, index: firstEnabled };
    }
    if (lastColumn.options.length > 0) {
      return { level: lastLevel, index: 0 };
    }
  }
  return { level: 0, index: 0 };
}

export function Cascader({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  ariaLabel,
  disabled = false,
  name,
  className,
  showPath = false,
}: CascaderProps) {
  const t = useI484T();
  const [internalPath, setInternalPath] = useState<string[]>(() => [...(defaultValue ?? [])]);
  const [activeCellState, setActiveCellState] = useState<ActiveCell | null>(null);
  const optionRefs = useRef(new Map<string, HTMLDivElement>());
  const shouldFocusRef = useRef(false);

  const selectedPath = value !== undefined ? value : internalPath;
  const resolvedPath = resolvePath(options, selectedPath);
  const columns = buildColumns(options, resolvedPath);
  const fallbackCell = findDefaultActiveCell(columns, selectedPath);
  const activeCell = (() => {
    if (!activeCellState) {
      return fallbackCell;
    }
    const column = columns[activeCellState.level];
    const option = column?.options[activeCellState.index];
    if (column && option && !option.disabled) {
      return activeCellState;
    }
    return fallbackCell;
  })();

  useEffect(() => {
    if (!shouldFocusRef.current) {
      return;
    }
    shouldFocusRef.current = false;
    optionRefs.current.get(`${activeCell.level}:${activeCell.index}`)?.focus();
  }, [activeCell.level, activeCell.index]);

  function updatePath(nextPath: string[]) {
    if (value === undefined) {
      setInternalPath(nextPath);
    }
    onValueChange?.(nextPath);
  }

  function selectOption(level: number, option: CascaderOption, index: number) {
    if (disabled || option.disabled) {
      return;
    }
    const nextPath = [...selectedPath.slice(0, level), option.value];
    updatePath(nextPath);
    setActiveCellState({ level, index });
  }

  function moveActive(level: number, index: number) {
    shouldFocusRef.current = true;
    setActiveCellState({ level, index });
  }

  function handleOptionKeyDown(
    event: ReactKeyboardEvent<HTMLDivElement>,
    level: number,
    option: CascaderOption,
    index: number,
  ) {
    if (disabled || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const column = columns[level];
    if (!column) {
      return;
    }
    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        const nextIndex = findEnabledIndex(column.options, index + 1, 1);
        if (nextIndex >= 0) {
          moveActive(level, nextIndex);
        }
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        const nextIndex = findEnabledIndex(column.options, index - 1, -1);
        if (nextIndex >= 0) {
          moveActive(level, nextIndex);
        }
        break;
      }
      case "Home": {
        event.preventDefault();
        const nextIndex = findEnabledIndex(column.options, 0, 1);
        if (nextIndex >= 0) {
          moveActive(level, nextIndex);
        }
        break;
      }
      case "End": {
        event.preventDefault();
        const nextIndex = findEnabledIndex(column.options, column.options.length - 1, -1);
        if (nextIndex >= 0) {
          moveActive(level, nextIndex);
        }
        break;
      }
      case "ArrowRight": {
        if (!option.children || option.children.length === 0) {
          break;
        }
        event.preventDefault();
        const pathChanged = selectedPath[level] !== option.value;
        if (pathChanged) {
          updatePath([...selectedPath.slice(0, level), option.value]);
        }
        const preferredChild = pathChanged ? undefined : selectedPath[level + 1];
        const selectedChildIndex =
          preferredChild === undefined
            ? -1
            : option.children.findIndex(
                (child) => child.value === preferredChild && !child.disabled,
              );
        const childIndex =
          selectedChildIndex >= 0 ? selectedChildIndex : findEnabledIndex(option.children, 0, 1);
        if (childIndex >= 0) {
          moveActive(level + 1, childIndex);
        } else {
          setActiveCellState({ level, index });
        }
        break;
      }
      case "ArrowLeft": {
        if (level === 0) {
          break;
        }
        event.preventDefault();
        const parentColumn = columns[level - 1];
        if (!parentColumn) {
          break;
        }
        const parentValue = selectedPath[level - 1];
        const selectedParentIndex = parentColumn.options.findIndex(
          (item) => item.value === parentValue && !item.disabled,
        );
        const targetIndex =
          selectedParentIndex >= 0
            ? selectedParentIndex
            : findEnabledIndex(parentColumn.options, 0, 1);
        if (targetIndex >= 0) {
          moveActive(level - 1, targetIndex);
        }
        break;
      }
      case "Enter":
      case " ": {
        event.preventDefault();
        selectOption(level, option, index);
        break;
      }
      default:
        break;
    }
  }

  const baseLabel = ariaLabel ?? t("selectAriaLabel", "選択");
  const resolvedPlaceholder = placeholder ?? t("selectPlaceholder", "選択してください");
  const hasOptions = columns.some((column) => column.options.length > 0);

  return (
    <fieldset
      aria-disabled={disabled || undefined}
      aria-label={baseLabel}
      className={cn(styles.cascader, disabled && styles.cascaderDisabled, className)}
      data-disabled={disabled ? "" : undefined}
    >
      {showPath ? (
        <div aria-live="polite" className={styles.cascaderPath}>
          {resolvedPath.length > 0 ? (
            resolvedPath.map((option, index) => (
              <span className={styles.cascaderPathItem} key={`${option.value}-${index}`}>
                {index > 0 ? (
                  <CaretRight
                    aria-hidden="true"
                    className={styles.pathSep}
                    size={12}
                    weight="bold"
                  />
                ) : null}
                <span>{option.label}</span>
              </span>
            ))
          ) : (
            <span className={styles.cascaderPlaceholder}>{resolvedPlaceholder}</span>
          )}
        </div>
      ) : null}
      <div className={styles.cascaderPanel}>
        {hasOptions ? (
          <div className={styles.cascaderColumns}>
            {columns.map((column) => (
              <div
                aria-label={`${baseLabel} ${t("cascaderColumn", "階層 {level}", {
                  level: column.level + 1,
                })}`}
                aria-orientation="vertical"
                className={styles.column}
                key={column.level}
                // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- multi-column cascader needs a custom listbox per level
                role="listbox"
              >
                {column.options.map((option, index) => {
                  const isSelected = selectedPath[column.level] === option.value;
                  const isOptionDisabled = disabled || Boolean(option.disabled);
                  const isActive =
                    !disabled && activeCell.level === column.level && activeCell.index === index;
                  const hasChildren = Boolean(option.children && option.children.length > 0);
                  const optionKey = `${column.level}:${index}`;
                  return (
                    <div
                      aria-disabled={isOptionDisabled || undefined}
                      aria-selected={isSelected}
                      className={cn(
                        styles.option,
                        isSelected && styles.optionSelected,
                        isOptionDisabled && styles.optionDisabled,
                      )}
                      key={optionKey}
                      onClick={(event) => {
                        if (isOptionDisabled) {
                          return;
                        }
                        selectOption(column.level, option, index);
                        event.currentTarget.focus();
                      }}
                      onKeyDown={(event) => handleOptionKeyDown(event, column.level, option, index)}
                      ref={(element) => {
                        if (element) {
                          optionRefs.current.set(optionKey, element);
                        } else {
                          optionRefs.current.delete(optionKey);
                        }
                      }}
                      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- cascader options are custom listbox entries across columns
                      role="option"
                      tabIndex={isActive ? 0 : -1}
                    >
                      <span className={styles.optionLabel}>{option.label}</span>
                      {hasChildren ? (
                        <CaretRight
                          aria-hidden="true"
                          className={styles.optionCaret}
                          size={12}
                          weight="bold"
                        />
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        ) : (
          <output className={styles.empty}>{t("empty", "該当する項目がありません")}</output>
        )}
      </div>
      {name ? <input name={name} type="hidden" value={selectedPath.join("/")} /> : null}
    </fieldset>
  );
}
