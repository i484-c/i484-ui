import type { ChangeEvent, KeyboardEvent } from "react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { cn } from "../utils/cn.ts";
import { useI484T } from "./i18n.tsx";

import styles from "./mentions.module.css";

export interface MentionOption {
  description?: string;
  id: string;
  label: string;
  /** Prefix inserted before the label; defaults to the trigger character. */
  prefix?: string;
}

export interface MentionsProps {
  ariaLabel?: string;
  className?: string;
  defaultValue?: string;
  disabled?: boolean;
  /** Maximum number of suggestions shown at once (default: 6) */
  maxSuggestions?: number;
  /** Native textarea name for form submission */
  name?: string;
  onSelect?: (item: MentionOption, value: string) => void;
  onValueChange?: (value: string) => void;
  options: MentionOption[];
  placeholder?: string;
  rows?: number;
  /** Single-character trigger that opens mention suggestions (default: "@") */
  trigger?: string;
  value?: string;
}

interface TriggerToken {
  query: string;
  start: number;
}

function isTokenBoundary(char: string | undefined): boolean {
  return char === undefined || /[\s([{"'`]/u.test(char);
}

function detectTriggerToken(text: string, caret: number, trigger: string): TriggerToken | null {
  if (!trigger) {
    return null;
  }
  const safeCaret = Math.max(0, Math.min(caret, text.length));
  const before = text.slice(0, safeCaret);
  const triggerIndex = before.lastIndexOf(trigger);
  if (triggerIndex === -1) {
    return null;
  }
  if (!isTokenBoundary(triggerIndex === 0 ? undefined : before[triggerIndex - 1])) {
    return null;
  }
  const query = before.slice(triggerIndex + trigger.length);
  if (/\s/u.test(query)) {
    return null;
  }
  return { query, start: triggerIndex };
}

function filterMentionOptions(
  options: readonly MentionOption[],
  query: string,
  maxSuggestions: number,
): MentionOption[] {
  const normalized = query.toLowerCase();
  const limit = Math.max(0, maxSuggestions);
  if (limit === 0) {
    return [];
  }
  const result: MentionOption[] = [];
  for (const option of options) {
    const labelMatches = option.label.toLowerCase().startsWith(normalized);
    const descriptionMatches = option.description?.toLowerCase().startsWith(normalized) ?? false;
    if (labelMatches || descriptionMatches) {
      result.push(option);
      if (result.length >= limit) {
        break;
      }
    }
  }
  return result;
}

export function Mentions({
  value,
  defaultValue,
  onValueChange,
  onSelect,
  options,
  placeholder,
  ariaLabel,
  rows = 3,
  disabled = false,
  name,
  className,
  trigger = "@",
  maxSuggestions = 6,
}: MentionsProps) {
  const t = useI484T();
  const reactId = useId();
  const baseId = `i484-mentions-${reactId.replace(/[^a-zA-Z0-9_-]/gu, "")}`;
  const listboxId = `${baseId}-listbox`;

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const pendingCaretRef = useRef<{ expected: string; position: number } | null>(null);

  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue ?? "");
  const currentValue = value ?? uncontrolledValue;
  const [token, setToken] = useState<TriggerToken | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const suggestions = useMemo(
    () => filterMentionOptions(options, token?.query ?? "", maxSuggestions),
    [options, token?.query, maxSuggestions],
  );
  const isOpen = !disabled && token !== null && !dismissed;
  const safeIndex = suggestions.length > 0 ? Math.min(activeIndex, suggestions.length - 1) : -1;

  const resolvedPlaceholder = placeholder ?? t("mentionPlaceholder", "@ でメンションを検索...");
  const resolvedAriaLabel = ariaLabel ?? t("mentionAriaLabel", "メンション入力");
  const noMentionsText = t("noMentions", "一致する候補がありません");
  const listboxLabel = t("mentionSuggestions", "メンション候補");

  useEffect(() => {
    const pending = pendingCaretRef.current;
    if (!pending) {
      return;
    }
    const textarea = textareaRef.current;
    if (!textarea || textarea.value !== pending.expected || currentValue !== pending.expected) {
      return;
    }
    pendingCaretRef.current = null;
    textarea.focus();
    textarea.setSelectionRange(pending.position, pending.position);
  }, [currentValue]);

  function commitValue(next: string) {
    if (value === undefined) {
      setUncontrolledValue(next);
    }
    onValueChange?.(next);
  }

  function syncTokenFromTextarea(resetActive = true) {
    const textarea = textareaRef.current;
    if (!textarea) {
      return;
    }
    const detected = detectTriggerToken(
      textarea.value,
      textarea.selectionStart ?? textarea.value.length,
      trigger,
    );
    setToken(detected);
    setDismissed(false);
    if (resetActive) {
      setActiveIndex(0);
    }
  }

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    const next = event.target.value;
    if (pendingCaretRef.current && pendingCaretRef.current.expected !== next) {
      pendingCaretRef.current = null;
    }
    commitValue(next);
    const caret = event.target.selectionStart ?? next.length;
    setToken(detectTriggerToken(next, caret, trigger));
    setDismissed(false);
    setActiveIndex(0);
  }

  function acceptSuggestion(item: MentionOption) {
    const textarea = textareaRef.current;
    const base = textarea?.value ?? currentValue;
    const caret = textarea?.selectionStart ?? base.length;
    const tokenStart = token?.start ?? caret;
    const safeStart = Math.max(0, Math.min(tokenStart, caret));
    const insertion = `${item.prefix ?? trigger}${item.label} `;
    const nextValue = base.slice(0, safeStart) + insertion + base.slice(caret);
    const nextCaret = safeStart + insertion.length;
    pendingCaretRef.current = { expected: nextValue, position: nextCaret };
    commitValue(nextValue);
    setToken(null);
    setDismissed(true);
    setActiveIndex(0);
    onSelect?.(item, nextValue);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (!isOpen) {
      return;
    }
    if (event.nativeEvent.isComposing) {
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setDismissed(true);
      setActiveIndex(0);
      return;
    }
    if (suggestions.length === 0) {
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (Math.min(prev, suggestions.length - 1) + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => {
        const clamped = Math.min(prev, suggestions.length - 1);
        return (clamped - 1 + suggestions.length) % suggestions.length;
      });
    } else if (event.key === "Enter" || event.key === "Tab") {
      const item = suggestions[safeIndex];
      if (!item) {
        return;
      }
      event.preventDefault();
      acceptSuggestion(item);
    }
  }

  function handleKeyUp(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === "Escape" ||
      event.key === "ArrowDown" ||
      event.key === "ArrowUp" ||
      event.key === "Enter" ||
      event.key === "Tab"
    ) {
      return;
    }
    syncTokenFromTextarea(false);
  }

  return (
    <div
      aria-controls={isOpen && suggestions.length > 0 ? listboxId : undefined}
      aria-expanded={isOpen}
      aria-haspopup="listbox"
      aria-label={resolvedAriaLabel}
      className={cn(styles.root, disabled && styles.disabled, className)}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- textarea cannot take role="combobox"; the wrapper exposes expanded state
      role="combobox"
    >
      <textarea
        aria-activedescendant={
          isOpen && safeIndex >= 0 ? `${baseId}-option-${safeIndex}` : undefined
        }
        aria-autocomplete="list"
        aria-controls={isOpen && suggestions.length > 0 ? listboxId : undefined}
        aria-haspopup="listbox"
        aria-label={resolvedAriaLabel}
        className={styles.textarea}
        disabled={disabled}
        name={name}
        onBlur={() => setDismissed(true)}
        onChange={handleChange}
        onClick={() => syncTokenFromTextarea()}
        onFocus={() => syncTokenFromTextarea()}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onSelect={() => syncTokenFromTextarea(false)}
        placeholder={resolvedPlaceholder}
        ref={textareaRef}
        rows={rows}
        value={currentValue}
      />
      {isOpen ? (
        <div className={styles.popup}>
          {suggestions.length === 0 ? (
            <output className={styles.empty}>{noMentionsText}</output>
          ) : (
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- custom ARIA listbox for mention suggestions
            <div aria-label={listboxLabel} className={styles.list} id={listboxId} role="listbox">
              {suggestions.map((item, index) => {
                const isActive = index === safeIndex;
                return (
                  <button
                    aria-selected={isActive}
                    className={cn(styles.option, isActive && styles.optionActive)}
                    id={`${baseId}-option-${index}`}
                    key={item.id}
                    onClick={() => acceptSuggestion(item)}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActiveIndex(index)}
                    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- option is a combobox suggestion, not a native select option
                    role="option"
                    tabIndex={-1}
                    type="button"
                  >
                    <span
                      className={styles.optionLabel}
                    >{`${item.prefix ?? trigger}${item.label}`}</span>
                    {item.description ? (
                      <span className={styles.optionDesc}>{item.description}</span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
