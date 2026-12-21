import { Popover as BasePopover } from "@base-ui/react/popover";
import { CaretDown, CaretRight, X } from "@phosphor-icons/react";
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";

import { cn } from "../utils/cn.ts";
import { useI484Direction, useI484T } from "./i18n.tsx";

import styles from "./tree.module.css";

export interface TreeNode {
  children?: readonly TreeNode[];
  disabled?: boolean;
  icon?: ReactNode;
  id: string;
  label: ReactNode;
}

export interface TreeViewProps {
  ariaLabel?: string;
  className?: string;
  defaultExpandedIds?: readonly string[];
  defaultSelectedId?: string | null;
  expandedIds?: readonly string[];
  nodes: readonly TreeNode[];
  onExpandedChange?: (ids: string[]) => void;
  onSelectedChange?: (id: string | null) => void;
  selectable?: boolean;
  selectedId?: string | null;
}

interface FlatTreeNode {
  expanded: boolean;
  hasChildren: boolean;
  level: number;
  node: TreeNode;
  parentId: string | null;
}

function flattenVisibleNodes(
  nodes: readonly TreeNode[],
  expanded: ReadonlySet<string>,
  level = 1,
  parentId: string | null = null,
  out: FlatTreeNode[] = [],
): FlatTreeNode[] {
  for (const node of nodes) {
    const children = node.children ?? [];
    const hasChildren = children.length > 0;
    const isExpanded = hasChildren && expanded.has(node.id);
    out.push({ node, level, parentId, hasChildren, expanded: isExpanded });
    if (isExpanded) {
      flattenVisibleNodes(children, expanded, level + 1, node.id, out);
    }
  }
  return out;
}

function findNodeById(nodes: readonly TreeNode[], id: string): TreeNode | null {
  for (const node of nodes) {
    if (node.id === id) {
      return node;
    }
    if (node.children) {
      const found = findNodeById(node.children, id);
      if (found) {
        return found;
      }
    }
  }
  return null;
}

function findAncestorIds(nodes: readonly TreeNode[], id: string): string[] {
  function walk(items: readonly TreeNode[], trail: string[]): string[] | null {
    for (const node of items) {
      if (node.id === id) {
        return trail;
      }
      if (node.children) {
        const found = walk(node.children, [...trail, node.id]);
        if (found) {
          return found;
        }
      }
    }
    return null;
  }
  return walk(nodes, []) ?? [];
}

function renderNodeLabel(node: TreeNode) {
  return (
    <>
      {node.icon ? (
        <span aria-hidden="true" className={styles.nodeIcon}>
          {node.icon}
        </span>
      ) : null}
      <span className={styles.nodeLabel}>{node.label}</span>
    </>
  );
}

export function TreeView({
  nodes,
  expandedIds,
  defaultExpandedIds,
  onExpandedChange,
  selectedId,
  defaultSelectedId,
  onSelectedChange,
  selectable = true,
  ariaLabel,
  className,
}: TreeViewProps) {
  const t = useI484T();
  const [internalExpanded, setInternalExpanded] = useState<string[]>(() => [
    ...(defaultExpandedIds ?? []),
  ]);
  const [internalSelected, setInternalSelected] = useState<string | null>(
    defaultSelectedId ?? null,
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const itemRefs = useRef(new Map<string, HTMLLIElement>());

  const currentExpanded = expandedIds !== undefined ? expandedIds : internalExpanded;
  const currentSelected = selectedId !== undefined ? selectedId : internalSelected;
  const expandedSet = new Set(currentExpanded);
  const flatNodes = flattenVisibleNodes(nodes, expandedSet);
  const enabledNodes = flatNodes.filter((item) => !item.node.disabled);

  const activeExists = activeId !== null && enabledNodes.some((item) => item.node.id === activeId);
  const selectedIsVisible =
    currentSelected !== null && enabledNodes.some((item) => item.node.id === currentSelected);
  const effectiveActiveId = activeExists
    ? activeId
    : selectedIsVisible
      ? currentSelected
      : (enabledNodes[0]?.node.id ?? flatNodes[0]?.node.id ?? null);

  function updateExpanded(next: string[]) {
    if (expandedIds === undefined) {
      setInternalExpanded(next);
    }
    onExpandedChange?.(next);
  }

  function toggleExpansion(id: string) {
    const next = currentExpanded.includes(id)
      ? currentExpanded.filter((item) => item !== id)
      : [...currentExpanded, id];
    updateExpanded([...next]);
  }

  function selectNode(node: TreeNode) {
    if (!selectable || node.disabled) {
      return;
    }
    if (currentSelected !== node.id) {
      if (selectedId === undefined) {
        setInternalSelected(node.id);
      }
      onSelectedChange?.(node.id);
    }
  }

  function moveActive(id: string | undefined) {
    if (!id) {
      return;
    }
    setActiveId(id);
    itemRefs.current.get(id)?.focus();
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLUListElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const activeIndex = enabledNodes.findIndex((item) => item.node.id === effectiveActiveId);
    const activeItem = enabledNodes[activeIndex];

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        const next = enabledNodes[activeIndex < 0 ? 0 : activeIndex + 1];
        if (next) {
          moveActive(next.node.id);
        }
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        if (activeIndex > 0) {
          moveActive(enabledNodes[activeIndex - 1]?.node.id);
        }
        break;
      }
      case "Home": {
        event.preventDefault();
        moveActive(enabledNodes[0]?.node.id);
        break;
      }
      case "End": {
        event.preventDefault();
        moveActive(enabledNodes[enabledNodes.length - 1]?.node.id);
        break;
      }
      case "ArrowRight": {
        if (!activeItem) {
          break;
        }
        event.preventDefault();
        if (!activeItem.hasChildren) {
          break;
        }
        if (!activeItem.expanded) {
          toggleExpansion(activeItem.node.id);
          break;
        }
        const next = flatNodes
          .slice(flatNodes.indexOf(activeItem) + 1)
          .find((item) => item.level > activeItem.level && !item.node.disabled);
        if (next) {
          moveActive(next.node.id);
        }
        break;
      }
      case "ArrowLeft": {
        if (!activeItem) {
          break;
        }
        event.preventDefault();
        if (activeItem.hasChildren && activeItem.expanded) {
          toggleExpansion(activeItem.node.id);
        } else if (activeItem.parentId) {
          const parent = enabledNodes.find((item) => item.node.id === activeItem.parentId);
          if (parent) {
            moveActive(parent.node.id);
          }
        }
        break;
      }
      case "Enter":
      case " ": {
        event.preventDefault();
        if (activeItem) {
          selectNode(activeItem.node);
        }
        break;
      }
      default:
        break;
    }
  }

  function renderNodes(items: readonly TreeNode[], level: number): ReactNode {
    return items.map((node) => {
      const children = node.children ?? [];
      const hasChildren = children.length > 0;
      const expanded = hasChildren && expandedSet.has(node.id);
      const selected = selectable && currentSelected === node.id;
      const isDisabled = Boolean(node.disabled);
      const isActive = effectiveActiveId === node.id;
      return (
        <li
          aria-disabled={isDisabled || undefined}
          aria-expanded={hasChildren ? expanded : undefined}
          aria-level={level}
          aria-selected={selectable ? selected : undefined}
          className={cn(
            styles.treeitem,
            selected && styles.treeitemSelected,
            isDisabled && styles.treeitemDisabled,
          )}
          key={node.id}
          ref={(element) => {
            if (element) {
              itemRefs.current.set(node.id, element);
            } else {
              itemRefs.current.delete(node.id);
            }
          }}
          role="treeitem"
          tabIndex={isActive ? 0 : -1}
        >
          <div className={styles.row} data-selected={selected ? "" : undefined}>
            {hasChildren ? (
              <button
                aria-expanded={expanded}
                aria-label={expanded ? t("collapse", "折りたたむ") : t("expand", "展開")}
                className={styles.toggleBtn}
                disabled={isDisabled}
                onClick={() => {
                  setActiveId(node.id);
                  toggleExpansion(node.id);
                }}
                tabIndex={-1}
                type="button"
              >
                <CaretRight
                  aria-hidden="true"
                  className={cn(styles.caret, expanded && styles.caretExpanded)}
                  size={14}
                  weight="bold"
                />
              </button>
            ) : (
              <span aria-hidden="true" className={styles.toggleSpacer} />
            )}
            {selectable ? (
              <button
                className={styles.nodeBtn}
                disabled={isDisabled}
                onClick={() => {
                  setActiveId(node.id);
                  selectNode(node);
                }}
                tabIndex={-1}
                type="button"
              >
                {renderNodeLabel(node)}
              </button>
            ) : (
              <span className={styles.nodeLabelWrap}>{renderNodeLabel(node)}</span>
            )}
          </div>
          {hasChildren && expanded ? (
            <ul
              className={styles.group}
              // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- nested ARIA tree groups must be role="group"
              role="group"
            >
              {renderNodes(children, level + 1)}
            </ul>
          ) : null}
        </li>
      );
    });
  }

  if (nodes.length === 0) {
    return (
      <output className={cn(styles.empty, className)}>
        {t("empty", "該当する項目がありません")}
      </output>
    );
  }

  return (
    <ul
      aria-label={ariaLabel ?? t("selectAriaLabel", "選択")}
      className={cn(styles.tree, className)}
      onKeyDown={handleKeyDown}
      role="tree"
    >
      {renderNodes(nodes, 1)}
    </ul>
  );
}

export interface TreeSelectProps {
  ariaLabel?: string;
  className?: string;
  clearable?: boolean;
  defaultValue?: string | null;
  disabled?: boolean;
  name?: string;
  nodes: readonly TreeNode[];
  onValueChange?: (id: string | null) => void;
  placeholder?: string;
  value?: string | null;
}

export function TreeSelect({
  nodes,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  ariaLabel,
  disabled = false,
  name,
  className,
  clearable = true,
}: TreeSelectProps) {
  const t = useI484T();
  const dir = useI484Direction();
  const [internalValue, setInternalValue] = useState<string | null>(defaultValue ?? null);
  const [open, setOpen] = useState(false);
  const triggerId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);

  const currentValue = value !== undefined ? value : internalValue;
  const selectedNode = currentValue ? findNodeById(nodes, currentValue) : null;
  const resolvedPlaceholder = placeholder ?? t("selectPlaceholder", "選択してください");
  const ancestorIds = currentValue ? findAncestorIds(nodes, currentValue) : [];
  const labelId = `${triggerId}-label`;
  const valueId = `${triggerId}-value`;

  useEffect(() => {
    if (!open) {
      return;
    }
    const target = popupRef.current?.querySelector<HTMLElement>('[role="treeitem"][tabindex="0"]');
    target?.focus();
  }, [open]);

  function commitValue(next: string | null) {
    if (value === undefined) {
      setInternalValue(next);
    }
    onValueChange?.(next);
  }

  function handleSelect(id: string | null) {
    if (id === null) {
      return;
    }
    commitValue(id);
    setOpen(false);
  }

  function handleClear() {
    if (disabled) {
      return;
    }
    commitValue(null);
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <div
      className={cn(styles.selectWrap, disabled && styles.selectDisabled, className)}
      data-disabled={disabled ? "" : undefined}
    >
      <BasePopover.Root
        onOpenChange={(nextOpen) => {
          if (!disabled) {
            setOpen(nextOpen);
          }
        }}
        open={open}
      >
        <div className={styles.selectControl}>
          <BasePopover.Trigger
            aria-haspopup="tree"
            aria-labelledby={ariaLabel ? `${labelId} ${valueId}` : undefined}
            className={styles.selectTrigger}
            disabled={disabled}
            id={triggerId}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" && !disabled) {
                event.preventDefault();
                setOpen(true);
              }
            }}
            ref={triggerRef}
            type="button"
          >
            {ariaLabel ? (
              <span className={styles.srOnly} id={labelId}>
                {ariaLabel}
              </span>
            ) : null}
            <span
              className={cn(
                styles.selectValue,
                selectedNode ? styles.selectValueFilled : styles.selectPlaceholder,
              )}
              id={valueId}
            >
              {selectedNode ? (
                <>
                  {selectedNode.icon ? (
                    <span aria-hidden="true" className={styles.nodeIcon}>
                      {selectedNode.icon}
                    </span>
                  ) : null}
                  <span className={styles.selectValueText}>{selectedNode.label}</span>
                </>
              ) : (
                resolvedPlaceholder
              )}
            </span>
            <CaretDown aria-hidden="true" className={styles.selectCaret} size={16} weight="bold" />
          </BasePopover.Trigger>
          {clearable && currentValue !== null && !disabled ? (
            <button
              aria-label={t("clearSelection", "選択を解除")}
              className={styles.clearBtn}
              onClick={handleClear}
              type="button"
            >
              <X aria-hidden="true" size={14} weight="bold" />
            </button>
          ) : null}
          {name ? <input name={name} type="hidden" value={currentValue ?? ""} /> : null}
        </div>
        <BasePopover.Portal>
          <BasePopover.Positioner
            align="start"
            className={styles.positioner}
            dir={dir}
            sideOffset={6}
          >
            <BasePopover.Popup
              aria-labelledby={ariaLabel ? labelId : triggerId}
              className={styles.popup}
              dir={dir}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  setOpen(false);
                  triggerRef.current?.focus();
                }
              }}
              ref={popupRef}
            >
              <TreeView
                ariaLabel={ariaLabel ?? t("selectAriaLabel", "選択")}
                className={styles.selectTree}
                defaultExpandedIds={ancestorIds}
                nodes={nodes}
                onSelectedChange={handleSelect}
                selectedId={currentValue}
              />
            </BasePopover.Popup>
          </BasePopover.Positioner>
        </BasePopover.Portal>
      </BasePopover.Root>
    </div>
  );
}
