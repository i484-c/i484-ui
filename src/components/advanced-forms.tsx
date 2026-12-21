import { Popover as BasePopover } from "@base-ui/react/popover";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { CaretDown, Check, X } from "@phosphor-icons/react";
import type { ChangeEvent, ClipboardEvent, CSSProperties, KeyboardEvent, ReactNode } from "react";
import { useId, useState } from "react";

import { cn } from "../utils/cn.ts";
import { useI484Direction, useI484I18n, useI484T } from "./i18n.tsx";

import styles from "./advanced-forms.module.css";

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/gu, "");
}

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/u;

function normalizeHex(value: string): string | null {
  const trimmed = value.trim();
  return HEX_COLOR_RE.test(trimmed) ? trimmed.toLowerCase() : null;
}

/* --- MultiSelect (有粒 trigger + Base UI Popover checkbox list) --- */
export interface MultiSelectOption {
  /** Whether this option cannot be toggled. */
  disabled?: boolean;
  /** Visible option label. */
  label: ReactNode;
  /** Form value for the option. */
  value: string;
}

export interface MultiSelectProps {
  /** Accessible name for the trigger button (defaults to the localized fallback). */
  ariaLabel?: string;
  /** Additional class name applied to the root wrapper. */
  className?: string;
  /** Initial selection for uncontrolled usage. */
  defaultValue?: string[];
  /** Disable the whole control. */
  disabled?: boolean;
  /** Maximum number of selectable values. */
  maxSelected?: number;
  /** Native form field name; renders one hidden input per selected value. */
  name?: string;
  /** Called whenever the selection changes. */
  onValueChange?: (values: string[]) => void;
  /** Available options. */
  options: MultiSelectOption[];
  /** Text shown when nothing is selected. */
  placeholder?: string;
  /** Show a selected count badge formatted with the active locale. */
  showSelectedCount?: boolean;
  /** Controlled selection. */
  value?: string[];
}

/**
 * Multi-value selector with a convex trigger summarizing the selected chips and
 * a Base UI Popover panel of checkboxes. Escape and outside click dismiss the panel.
 */
export function MultiSelect({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  ariaLabel,
  disabled = false,
  name,
  className,
  maxSelected,
  showSelectedCount = false,
}: MultiSelectProps) {
  const t = useI484T();
  const dir = useI484Direction();
  const { formatNumber } = useI484I18n();
  const reactId = useId();
  const baseId = `i484-multi-${sanitizeId(reactId)}`;
  const panelId = `${baseId}-panel`;
  const [open, setOpen] = useState(false);
  const [internalValue, setInternalValue] = useState<string[]>(defaultValue ?? []);
  const currentValue = value ?? internalValue;
  const selectedSet = new Set(currentValue);
  const limitReached = maxSelected !== undefined && currentValue.length >= maxSelected;
  const resolvedPlaceholder = placeholder ?? t("selectPlaceholder", "選択してください");
  const resolvedAriaLabel = ariaLabel ?? t("multiSelectAriaLabel", "複数選択");
  const selectedItems = currentValue.map((selectedValue) => {
    const matched = options.find((option) => option.value === selectedValue);
    return { label: matched?.label ?? selectedValue, value: selectedValue };
  });

  function commit(next: string[]) {
    if (value === undefined) {
      setInternalValue(next);
    }
    onValueChange?.(next);
  }

  function toggleOption(option: MultiSelectOption) {
    if (disabled || option.disabled) {
      return;
    }
    if (selectedSet.has(option.value)) {
      commit(currentValue.filter((item) => item !== option.value));
      return;
    }
    if (limitReached) {
      return;
    }
    commit([...currentValue, option.value]);
  }

  const trigger = (
    <button
      aria-controls={open ? panelId : undefined}
      aria-expanded={open}
      className={styles.multiTrigger}
      disabled={disabled}
      type="button"
    >
      <span className={styles.srOnly}>{resolvedAriaLabel}</span>
      <span className={styles.multiTriggerBody}>
        {selectedItems.length === 0 ? (
          <span className={styles.placeholder}>{resolvedPlaceholder}</span>
        ) : (
          <span className={styles.summaryChipList}>
            {selectedItems.map((item) => (
              <span className={styles.summaryChip} key={item.value}>
                {item.label}
              </span>
            ))}
          </span>
        )}
      </span>
      {showSelectedCount ? (
        <span className={styles.selectedCount}>
          {t("multiSelectSelectedCount", "{count} 件選択", {
            count: formatNumber(currentValue.length),
          })}
        </span>
      ) : null}
      <span aria-hidden="true" className={styles.triggerIcon}>
        <CaretDown size={16} weight="bold" />
      </span>
    </button>
  );

  return (
    <div className={cn(styles.multiRoot, disabled && styles.disabled, className)}>
      <BasePopover.Root
        open={open}
        onOpenChange={(nextOpen) => setOpen(disabled ? false : nextOpen)}
      >
        <BasePopover.Trigger render={trigger} />
        <BasePopover.Portal>
          <BasePopover.Positioner
            align="start"
            className={styles.panelPositioner}
            dir={dir}
            sideOffset={6}
          >
            <BasePopover.Popup
              aria-label={t("multiSelectOptionsAriaLabel", "選択肢")}
              className={styles.panel}
              dir={dir}
              id={panelId}
            >
              <div className={styles.optionList}>
                {options.map((option, index) => {
                  const checkboxId = `${baseId}-option-${index}`;
                  const selected = selectedSet.has(option.value);
                  const optionDisabled =
                    disabled || Boolean(option.disabled) || (!selected && limitReached);
                  return (
                    <label
                      className={cn(styles.optionRow, optionDisabled && styles.optionDisabled)}
                      htmlFor={checkboxId}
                      key={option.value}
                    >
                      <input
                        checked={selected}
                        className={styles.checkboxInput}
                        disabled={optionDisabled}
                        id={checkboxId}
                        onChange={() => toggleOption(option)}
                        type="checkbox"
                      />
                      <span aria-hidden="true" className={styles.checkboxBox}>
                        {selected ? <Check size={12} weight="bold" /> : null}
                      </span>
                      <span className={styles.optionLabel}>{option.label}</span>
                    </label>
                  );
                })}
              </div>
            </BasePopover.Popup>
          </BasePopover.Positioner>
        </BasePopover.Portal>
      </BasePopover.Root>
      {name
        ? currentValue.map((selectedValue, index) => (
            <input
              key={`${selectedValue}-${index}`}
              name={name}
              type="hidden"
              value={selectedValue}
            />
          ))
        : null}
    </div>
  );
}

/* --- TagInput (Enter/comma chips with validation + live error) --- */
export interface TagInputProps {
  /** Accessible name for the text field. */
  ariaLabel?: string;
  /** Additional class name applied to the field shell. */
  className?: string;
  /** Initial tags for uncontrolled usage. */
  defaultValue?: string[];
  /** Disable adding and removing tags. */
  disabled?: boolean;
  /** Maximum number of tags allowed. */
  maxTags?: number;
  /** Native form field name; renders one hidden input per tag. */
  name?: string;
  /** Called whenever the tag list changes. */
  onValueChange?: (tags: string[]) => void;
  /** Placeholder shown in the text field. */
  placeholder?: string;
  /** Return a localized error message to reject a candidate tag. */
  validate?: (tag: string) => string | null | undefined;
  /** Controlled tag list. */
  value?: string[];
}

/**
 * Tag entry control. Enter or comma adds a trimmed, deduplicated tag, Backspace
 * on an empty field removes the last tag, and a validator can reject entries.
 */
export function TagInput({
  value,
  defaultValue,
  onValueChange,
  placeholder,
  ariaLabel,
  maxTags,
  disabled = false,
  name,
  className,
  validate,
}: TagInputProps) {
  const t = useI484T();
  const { formatNumber } = useI484I18n();
  const reactId = useId();
  const baseId = `i484-tag-${sanitizeId(reactId)}`;
  const inputId = `${baseId}-input`;
  const errorId = `${baseId}-error`;
  const [internalTags, setInternalTags] = useState<string[]>(defaultValue ?? []);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const currentTags = value ?? internalTags;
  const resolvedPlaceholder = placeholder ?? t("tagInputPlaceholder", "タグを入力して Enter");
  const resolvedAriaLabel = ariaLabel ?? t("tagInputAriaLabel", "タグ入力");
  const maxTagsMessage =
    maxTags === undefined
      ? null
      : t("tagInputMaxReached", "タグの上限（{count} 件）に達しました", {
          count: formatNumber(maxTags),
        });

  function updateTags(next: string[]) {
    if (value === undefined) {
      setInternalTags(next);
    }
    onValueChange?.(next);
  }

  function rejectOrValidate(tag: string, activeTags: string[]): string | null {
    if (maxTags !== undefined && activeTags.length >= maxTags) {
      return maxTagsMessage;
    }
    const validationError = validate?.(tag);
    return validationError ? validationError : null;
  }

  function commitDraft() {
    if (disabled) {
      return;
    }
    const tag = draft.trim();
    if (!tag) {
      setDraft("");
      return;
    }
    if (currentTags.includes(tag)) {
      setDraft("");
      setError(null);
      return;
    }
    const rejection = rejectOrValidate(tag, currentTags);
    if (rejection) {
      setError(rejection);
      return;
    }
    updateTags([...currentTags, tag]);
    setDraft("");
    setError(null);
  }

  function removeAt(index: number) {
    if (disabled) {
      return;
    }
    updateTags(currentTags.filter((_, itemIndex) => itemIndex !== index));
    setError(null);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (disabled || event.nativeEvent.isComposing) {
      return;
    }
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      commitDraft();
      return;
    }
    if (event.key === "Backspace" && draft === "" && currentTags.length > 0) {
      event.preventDefault();
      updateTags(currentTags.slice(0, -1));
      setError(null);
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    if (disabled) {
      return;
    }
    const pasted = event.clipboardData.getData("text");
    if (!pasted || (!pasted.includes(",") && !pasted.includes("\n") && !pasted.includes("\r"))) {
      return;
    }
    event.preventDefault();
    const next = [...currentTags];
    let nextError: string | null = null;
    for (const rawTag of pasted.split(/[,\n\r]+/u)) {
      const tag = rawTag.trim();
      if (!tag || next.includes(tag)) {
        continue;
      }
      const rejection = rejectOrValidate(tag, next);
      if (rejection) {
        nextError = rejection;
        if (maxTags !== undefined && next.length >= maxTags) {
          break;
        }
        continue;
      }
      next.push(tag);
    }
    if (next.length !== currentTags.length) {
      updateTags(next);
    }
    setDraft("");
    setError(nextError);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setDraft(event.target.value);
    if (error) {
      setError(null);
    }
  }

  return (
    <div className={cn(styles.tagRoot, className)}>
      <div
        className={cn(styles.tagInput, disabled && styles.disabled)}
        data-disabled={disabled ? "" : undefined}
      >
        {currentTags.map((tag, index) => (
          <span className={styles.tagChip} key={`${tag}-${index}`}>
            <span className={styles.tagChipLabel}>{tag}</span>
            <button
              aria-label={`${t("remove", "解除")} ${tag}`}
              className={styles.tagRemove}
              disabled={disabled}
              onClick={() => removeAt(index)}
              type="button"
            >
              <X aria-hidden="true" size={12} weight="bold" />
            </button>
          </span>
        ))}
        <input
          aria-describedby={error ? errorId : undefined}
          aria-invalid={error ? true : undefined}
          aria-label={resolvedAriaLabel}
          className={styles.tagInputField}
          disabled={disabled}
          id={inputId}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder={resolvedPlaceholder}
          spellCheck={false}
          type="text"
          value={draft}
        />
      </div>
      <p
        aria-live="polite"
        className={styles.fieldError}
        id={errorId}
        role={error ? "alert" : undefined}
      >
        {error}
      </p>
      {name
        ? currentTags.map((tag, index) => (
            <input key={`${tag}-${index}`} name={name} type="hidden" value={tag} />
          ))
        : null}
    </div>
  );
}

/* --- RangeSlider (Base UI two-thumb range + dual hidden form inputs) --- */
export interface RangeSliderProps {
  /** Accessible labels for the min/max thumbs, or a single shared label. */
  ariaLabel?: [string, string] | string;
  /** Additional class name applied to the root wrapper. */
  className?: string;
  /** Initial pair for uncontrolled usage. */
  defaultValue?: [number, number];
  /** Disable both thumbs. */
  disabled?: boolean;
  /** Format displayed values (defaults to locale-aware number formatting). */
  formatValue?: (value: number) => string;
  /** Upper bound. */
  max?: number;
  /** Lower bound. */
  min?: number;
  /** Minimum step gap between the two thumbs. */
  minStepsBetweenValues?: number;
  /** Native form field name; renders two hidden inputs with the same name. */
  name?: string;
  /** Called whenever either thumb changes the pair. */
  onValueChange?: (value: [number, number]) => void;
  /** Step increment. */
  step?: number;
  /** Controlled pair. */
  value?: [number, number];
}

/**
 * Two-thumb range slider built on Base UI Slider, with formatted value readouts
 * and two hidden inputs so both endpoints submit under the same form name.
 */
export function RangeSlider({
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  name,
  ariaLabel,
  formatValue,
  className,
  minStepsBetweenValues = 0,
}: RangeSliderProps) {
  const t = useI484T();
  const { formatNumber } = useI484I18n();
  const [internalValue, setInternalValue] = useState<[number, number]>(
    () => defaultValue ?? [min, max],
  );
  const currentValue = value ?? internalValue;
  let minLabel: string;
  let maxLabel: string;
  if (typeof ariaLabel === "string") {
    minLabel = ariaLabel;
    maxLabel = ariaLabel;
  } else {
    minLabel = ariaLabel?.[0] ?? t("rangeMin", "最小値");
    maxLabel = ariaLabel?.[1] ?? t("rangeMax", "最大値");
  }
  const format = formatValue ?? ((numeric: number) => formatNumber(numeric));

  return (
    <div
      className={cn(styles.rangeRoot, disabled && styles.disabled, className)}
      data-disabled={disabled ? "" : undefined}
    >
      <div className={styles.rangeHeader}>
        <span className={styles.rangeValue}>{format(currentValue[0])}</span>
        <span aria-hidden="true" className={styles.rangeDash}>
          –
        </span>
        <span className={styles.rangeValue}>{format(currentValue[1])}</span>
      </div>
      <BaseSlider.Root
        className={styles.rangeSlider}
        disabled={disabled}
        max={max}
        min={min}
        minStepsBetweenValues={minStepsBetweenValues}
        onValueChange={(next) => {
          const list = Array.isArray(next) ? next : [next];
          const first = typeof list[0] === "number" ? list[0] : currentValue[0];
          const second = typeof list[1] === "number" ? list[1] : currentValue[1];
          const pair: [number, number] = [first, second];
          if (value === undefined) {
            setInternalValue(pair);
          }
          onValueChange?.(pair);
        }}
        step={step}
        value={currentValue}
      >
        <BaseSlider.Control className={styles.rangeControl}>
          <BaseSlider.Track className={styles.rangeTrack}>
            <BaseSlider.Indicator className={styles.rangeIndicator} />
            <BaseSlider.Thumb aria-label={minLabel} className={styles.rangeThumb} index={0} />
            <BaseSlider.Thumb aria-label={maxLabel} className={styles.rangeThumb} index={1} />
          </BaseSlider.Track>
        </BaseSlider.Control>
      </BaseSlider.Root>
      {name ? (
        <>
          <input name={name} type="hidden" value={String(currentValue[0])} />
          <input name={name} type="hidden" value={String(currentValue[1])} />
        </>
      ) : null}
    </div>
  );
}

/* --- ColorPicker (native swatch + validated hex input + preset swatches) --- */
export interface ColorPickerProps {
  /** Accessible name for the color controls (defaults to the localized fallback). */
  ariaLabel?: string;
  /** Additional class name applied to the root wrapper. */
  className?: string;
  /** Initial #RRGGBB color for uncontrolled usage. */
  defaultValue?: string;
  /** Disable all controls. */
  disabled?: boolean;
  /** Native form field name for the hidden hex value. */
  name?: string;
  /** Called when a valid color is committed. */
  onValueChange?: (hex: string) => void;
  /** Preset #RRGGBB swatches rendered as pressed-state buttons. */
  presets?: readonly string[];
  /** Show the editable hex text field (default true). */
  showHex?: boolean;
  /** Controlled #RRGGBB color. */
  value?: string;
}

/**
 * Color picker combining a native color input, a validated #RRGGBB text field
 * (committed on Enter or blur), and optional preset swatch buttons.
 */
export function ColorPicker({
  value,
  defaultValue,
  onValueChange,
  presets,
  ariaLabel,
  disabled = false,
  name,
  className,
  showHex = true,
}: ColorPickerProps) {
  const t = useI484T();
  const reactId = useId();
  const baseId = `i484-color-${sanitizeId(reactId)}`;
  const hexInputId = `${baseId}-hex`;
  const errorId = `${baseId}-error`;
  const initialHex = normalizeHex(defaultValue ?? "") ?? "#000000";
  const [internalValue, setInternalValue] = useState(initialHex);
  const controlledHex = value === undefined ? null : (normalizeHex(value) ?? "#000000");
  const currentHex = controlledHex ?? internalValue;
  const [editState, setEditState] = useState<{
    baseHex: string;
    draft: string;
    error: string | null;
  }>({ baseHex: currentHex, draft: currentHex, error: null });
  const isSynced = editState.baseHex === currentHex;
  const draft = isSynced ? editState.draft : currentHex;
  const error = isSynced ? editState.error : null;
  const resolvedAriaLabel = ariaLabel ?? t("colorPickerAriaLabel", "色を選択");
  const hexAriaLabel = `${resolvedAriaLabel} ${t("colorPickerHexSuffix", "HEX")}`;

  function applyColor(nextHex: string, forceNotify = false) {
    if (disabled) {
      return;
    }
    if (value === undefined) {
      setInternalValue(nextHex);
    }
    if (forceNotify || nextHex !== currentHex) {
      onValueChange?.(nextHex);
    }
  }

  function commitDraft(rawValue: string) {
    if (disabled) {
      return;
    }
    const normalized = normalizeHex(rawValue);
    if (!normalized) {
      setEditState({
        baseHex: currentHex,
        draft: rawValue,
        error: t("colorPickerInvalidHex", "#RRGGBB 形式で入力してください"),
      });
      return;
    }
    setEditState({ baseHex: normalized, draft: normalized, error: null });
    if (normalized !== currentHex) {
      applyColor(normalized);
    }
  }

  const validPresets =
    presets
      ?.map((preset, index) => ({ index, hex: normalizeHex(preset), raw: preset }))
      .filter((item): item is { index: number; hex: string; raw: string } => item.hex !== null) ??
    [];

  return (
    <div className={cn(styles.colorRoot, className)} data-disabled={disabled ? "" : undefined}>
      <div className={styles.colorRow}>
        <input
          aria-label={resolvedAriaLabel}
          className={styles.colorSwatch}
          disabled={disabled}
          onChange={(event) => {
            const normalized = normalizeHex(event.target.value);
            if (!normalized) {
              return;
            }
            setEditState({ baseHex: normalized, draft: normalized, error: null });
            applyColor(normalized);
          }}
          type="color"
          value={currentHex}
        />
        {showHex ? (
          <input
            aria-describedby={error ? errorId : undefined}
            aria-invalid={error ? true : undefined}
            aria-label={hexAriaLabel}
            className={cn(styles.hexInput, error && styles.hexInputInvalid)}
            disabled={disabled}
            id={hexInputId}
            onBlur={(event) => commitDraft(event.currentTarget.value)}
            onChange={(event) => {
              setEditState({
                baseHex: currentHex,
                draft: event.target.value,
                error: null,
              });
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                commitDraft(event.currentTarget.value);
              }
            }}
            placeholder={t("colorPickerHexPlaceholder", "#RRGGBB")}
            spellCheck={false}
            type="text"
            value={draft}
          />
        ) : null}
      </div>
      {validPresets.length > 0 ? (
        <fieldset
          aria-label={t("colorPickerPresetsAriaLabel", "プリセット")}
          className={styles.presetList}
        >
          {validPresets.map((preset) => {
            const pressed = preset.hex === currentHex;
            return (
              <button
                aria-label={t("colorPickerPresetAriaLabel", "色 {color} を選択", {
                  color: preset.hex,
                })}
                aria-pressed={pressed}
                className={styles.presetButton}
                disabled={disabled}
                key={`${preset.hex}-${preset.index}`}
                onClick={() => applyColor(preset.hex)}
                style={{ "--i484-preset-color": preset.hex } as CSSProperties}
                type="button"
              />
            );
          })}
        </fieldset>
      ) : null}
      <p
        aria-live="polite"
        className={styles.fieldError}
        id={errorId}
        role={error ? "alert" : undefined}
      >
        {error}
      </p>
      {name ? <input name={name} type="hidden" value={currentHex} /> : null}
    </div>
  );
}
