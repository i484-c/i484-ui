import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { Field as BaseField } from "@base-ui/react/field";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { Select as BaseSelect } from "@base-ui/react/select";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { CaretDown, Check } from "@phosphor-icons/react";
import { AnimatePresence, m } from "motion/react";
import type { CSSProperties, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { createContext, useContext, useId, useState } from "react";

import { I484_EASE_GLIDE, I484_SPRING_POP, I484_TRANSITION_FAST } from "../tokens/motion.ts";
import { cn } from "../utils/cn.ts";
import { useI484Direction, useI484T } from "./i18n.tsx";

import styles from "./forms.module.css";

interface FieldA11yContextValue {
  controlId: string;
  describedBy?: string;
  invalid: boolean;
}

const FieldA11yContext = createContext<FieldA11yContextValue | null>(null);

/* --- Field (Status Micro-Shake / Valid Pop / Counter + label/description wiring) --- */
export type FieldStatus = "idle" | "valid" | "error";

export interface FieldCounter {
  current: number;
  max: number;
}

export interface FieldProps {
  children: ReactNode;
  className?: string;
  counter?: FieldCounter;
  description?: string;
  error?: string;
  /** Explicit control id (defaults to an auto-generated id wired to Input/Textarea) */
  id?: string;
  label?: string;
  status?: FieldStatus;
}

export function Field({
  label,
  description,
  error,
  status,
  counter,
  children,
  className,
  id,
}: FieldProps) {
  const reactId = useId();
  const baseId = `i484-field-${reactId.replace(/[^a-zA-Z0-9_-]/gu, "")}`;
  const controlId = id ?? `${baseId}-control`;
  const descriptionId = description ? `${baseId}-desc` : undefined;
  const errorId = error ? `${baseId}-error` : undefined;
  const describedBy =
    [description && !error ? descriptionId : undefined, errorId].filter(Boolean).join(" ") ||
    undefined;
  const resolvedStatus: FieldStatus = error ? "error" : (status ?? "idle");
  const isError = resolvedStatus === "error";
  const isValid = resolvedStatus === "valid";
  const isOverMax = counter !== undefined && counter.current > counter.max;
  const a11yContext: FieldA11yContextValue = {
    controlId,
    describedBy,
    invalid: isError,
  };

  return (
    <BaseField.Root
      className={cn(styles.field, className)}
      data-field-status={resolvedStatus}
      invalid={isError}
    >
      {label || counter ? (
        <div className={styles.fieldHeader}>
          {label ? (
            <label className={styles.fieldLabel} htmlFor={controlId}>
              {label}
            </label>
          ) : (
            <span />
          )}
          {counter ? (
            <span className={cn(styles.fieldCounter, isOverMax && styles.fieldCounterOver)}>
              {counter.current} / {counter.max}
            </span>
          ) : null}
        </div>
      ) : null}
      <m.div
        animate={isError ? { x: [0, -5, 5, -3, 2, 0] } : { x: 0 }}
        className={styles.fieldControlWrap}
        transition={{ duration: 0.24, ease: I484_EASE_GLIDE }}
      >
        <FieldA11yContext.Provider value={a11yContext}>{children}</FieldA11yContext.Provider>
        <AnimatePresence initial={false}>
          {isValid ? (
            <m.span
              animate={{ opacity: 1, scale: 1 }}
              aria-hidden="true"
              className={styles.fieldValidMark}
              exit={{ opacity: 0, scale: 0.6 }}
              initial={{ opacity: 0, scale: 0.6 }}
              key="valid"
              transition={I484_SPRING_POP}
            >
              <svg aria-hidden="true" fill="none" height="13" viewBox="0 0 14 14" width="13">
                <m.path
                  animate={{ pathLength: 1 }}
                  d="M2.5 7.3L5.6 10.4L11.5 3.8"
                  initial={{ pathLength: 0 }}
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  transition={{ duration: 0.16, ease: I484_EASE_GLIDE }}
                />
              </svg>
            </m.span>
          ) : null}
        </AnimatePresence>
      </m.div>
      {description && !error ? (
        <p className={styles.fieldDesc} id={descriptionId}>
          {description}
        </p>
      ) : null}
      <AnimatePresence initial={false}>
        {error ? (
          <m.div
            animate={{ height: "auto", opacity: 1 }}
            className={styles.fieldErrorBand}
            exit={{ height: 0, opacity: 0 }}
            initial={{ height: 0, opacity: 0 }}
            key="error-band"
            transition={I484_TRANSITION_FAST}
          >
            <p className={styles.fieldError} id={errorId} role="alert">
              {error}
            </p>
          </m.div>
        ) : null}
      </AnimatePresence>
    </BaseField.Root>
  );
}

/* --- Input & Textarea --- */
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  controlSize?: "sm" | "md" | "lg";
}

export function Input({
  controlSize = "md",
  className,
  id,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: InputProps) {
  const field = useContext(FieldA11yContext);
  const resolvedId = id ?? field?.controlId;
  const describedBy = [ariaDescribedBy, field?.describedBy].filter(Boolean).join(" ") || undefined;
  return (
    <input
      aria-describedby={describedBy}
      aria-invalid={ariaInvalid ?? (field?.invalid ? true : undefined)}
      className={cn(styles.input, styles[`input_${controlSize}`], className)}
      id={resolvedId}
      {...props}
    />
  );
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  className?: string;
}

export function Textarea({
  className,
  rows = 3,
  id,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: TextareaProps) {
  const field = useContext(FieldA11yContext);
  const resolvedId = id ?? field?.controlId;
  const describedBy = [ariaDescribedBy, field?.describedBy].filter(Boolean).join(" ") || undefined;
  return (
    <textarea
      aria-describedby={describedBy}
      aria-invalid={ariaInvalid ?? (field?.invalid ? true : undefined)}
      className={cn(styles.textarea, className)}
      id={resolvedId}
      rows={rows}
      {...props}
    />
  );
}

/* --- Checkbox (Base UI + Signature 2: One-Stroke SVG Draw) --- */
export interface CheckboxProps {
  checked?: boolean;
  className?: string;
  defaultChecked?: boolean;
  disabled?: boolean;
  /** Native form field name */
  name?: string;
  indeterminate?: boolean;
  label?: ReactNode;
  onCheckedChange?: (checked: boolean) => void;
  required?: boolean;
  value?: string;
}

export function Checkbox({
  checked,
  className,
  defaultChecked,
  disabled,
  name,
  indeterminate,
  label,
  onCheckedChange,
  required,
  value,
}: CheckboxProps) {
  const id = useId();
  return (
    <label className={cn(styles.checkRow, disabled && styles.disabledRow, className)} htmlFor={id}>
      <BaseCheckbox.Root
        checked={checked}
        className={styles.checkboxRoot}
        defaultChecked={defaultChecked}
        disabled={disabled}
        id={id}
        indeterminate={indeterminate}
        name={name}
        onCheckedChange={onCheckedChange}
        required={required}
        value={value}
      >
        <BaseCheckbox.Indicator className={styles.checkboxIndicator} keepMounted>
          <svg
            aria-hidden="true"
            className={styles.checkDrawSvg}
            fill="none"
            height="12"
            viewBox="0 0 12 12"
            width="12"
          >
            <path
              className={styles.checkDrawPath}
              d={indeterminate ? "M2.5 6H9.5" : "M2 6.3L4.8 9.1L10.2 3.1"}
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
            />
          </svg>
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      {label ? <span className={styles.controlText}>{label}</span> : null}
    </label>
  );
}

/* --- Switch (Base UI + Signature 4: Precision Thumb Stretch) --- */
export interface SwitchProps {
  checked?: boolean;
  className?: string;
  defaultChecked?: boolean;
  disabled?: boolean;
  name?: string;
  label?: ReactNode;
  onCheckedChange?: (checked: boolean) => void;
  required?: boolean;
  value?: string;
}

export function Switch({
  checked,
  className,
  defaultChecked,
  disabled,
  name,
  label,
  onCheckedChange,
  required,
  value,
}: SwitchProps) {
  const id = useId();
  return (
    <label className={cn(styles.checkRow, disabled && styles.disabledRow, className)} htmlFor={id}>
      <BaseSwitch.Root
        checked={checked}
        className={styles.switchRoot}
        defaultChecked={defaultChecked}
        disabled={disabled}
        id={id}
        name={name}
        onCheckedChange={onCheckedChange}
        required={required}
        value={value}
      >
        <BaseSwitch.Thumb className={styles.switchThumb} />
      </BaseSwitch.Root>
      {label ? <span className={styles.controlText}>{label}</span> : null}
    </label>
  );
}

/* --- RadioGroup (Base UI) --- */
export interface RadioOption {
  disabled?: boolean;
  label: ReactNode;
  value: string;
}

export interface RadioGroupProps {
  className?: string;
  defaultValue?: string;
  disabled?: boolean;
  name?: string;
  onValueChange?: (value: string) => void;
  options: RadioOption[];
  orientation?: "horizontal" | "vertical";
  required?: boolean;
  value?: string;
}

export function RadioGroup({
  options,
  value,
  defaultValue,
  orientation = "vertical",
  onValueChange,
  className,
  name,
  disabled,
  required,
}: RadioGroupProps) {
  const groupId = useId();
  return (
    <BaseRadioGroup
      className={cn(
        styles.radioGroup,
        orientation === "horizontal" && styles.radioGroupRow,
        className,
      )}
      defaultValue={defaultValue}
      disabled={disabled}
      name={name}
      onValueChange={(next) => {
        if (typeof next === "string") {
          onValueChange?.(next);
        }
      }}
      required={required}
      value={value}
    >
      {options.map((opt) => {
        const itemId = `${groupId}-${opt.value}`;
        return (
          <label
            className={cn(styles.checkRow, opt.disabled && styles.disabledRow)}
            htmlFor={itemId}
            key={opt.value}
          >
            <BaseRadio.Root
              className={styles.radioRoot}
              disabled={opt.disabled}
              id={itemId}
              value={opt.value}
            >
              <BaseRadio.Indicator className={styles.radioIndicator} />
            </BaseRadio.Root>
            <span className={styles.controlText}>{opt.label}</span>
          </label>
        );
      })}
    </BaseRadioGroup>
  );
}

/* --- Slider (Base UI) --- */
export interface SliderProps {
  ariaLabel?: string;
  className?: string;
  defaultValue?: number;
  disabled?: boolean;
  max?: number;
  min?: number;
  name?: string;
  onValueChange?: (value: number) => void;
  orientation?: "horizontal" | "vertical";
  step?: number;
  value?: number;
}

export function Slider({
  ariaLabel,
  className,
  value,
  defaultValue = 50,
  min = 0,
  max = 100,
  step = 1,
  onValueChange,
  name,
  disabled,
  orientation = "horizontal",
}: SliderProps) {
  const t = useI484T();
  return (
    <BaseSlider.Root
      className={cn(styles.sliderRoot, className)}
      defaultValue={defaultValue}
      disabled={disabled}
      max={max}
      min={min}
      name={name}
      onValueChange={(next) => {
        const num = Array.isArray(next) ? next[0] : next;
        if (typeof num === "number") {
          onValueChange?.(num);
        }
      }}
      orientation={orientation}
      step={step}
      value={value}
    >
      <BaseSlider.Control className={styles.sliderControl}>
        <BaseSlider.Track className={styles.sliderTrack}>
          <BaseSlider.Indicator className={styles.sliderIndicator} />
          <BaseSlider.Thumb
            aria-label={ariaLabel ?? t("sliderValue", "値")}
            className={styles.sliderThumb}
          />
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}

/* --- ToggleGroup (Base UI) --- */
export interface ToggleGroupOption {
  disabled?: boolean;
  label: ReactNode;
  value: string;
}

export interface ToggleGroupProps {
  ariaLabel?: string;
  className?: string;
  defaultValue?: string[];
  disabled?: boolean;
  multiple?: boolean;
  name?: string;
  onValueChange?: (value: string[]) => void;
  options: ToggleGroupOption[];
  value?: string[];
}

export function ToggleGroup({
  options,
  value,
  defaultValue,
  multiple = false,
  onValueChange,
  className,
  ariaLabel,
  disabled,
  name,
}: ToggleGroupProps) {
  const [internalValue, setInternalValue] = useState<string[]>(defaultValue ?? []);
  const currentValue = value ?? internalValue;

  function handleValueChange(next: string[]) {
    if (value === undefined) {
      setInternalValue(next);
    }
    onValueChange?.(next);
  }

  return (
    <>
      <BaseToggleGroup
        aria-label={ariaLabel}
        className={cn(styles.toggleGroup, className)}
        disabled={disabled}
        multiple={multiple}
        onValueChange={(next) => handleValueChange(next.map(String))}
        value={currentValue}
      >
        {options.map((opt) => (
          <BaseToggle
            className={styles.toggleItem}
            disabled={opt.disabled}
            key={opt.value}
            value={opt.value}
          >
            {opt.label}
          </BaseToggle>
        ))}
      </BaseToggleGroup>
      {name
        ? currentValue.map((selected) => (
            <input key={selected} name={name} type="hidden" value={selected} />
          ))
        : null}
    </>
  );
}

/* --- Select (Base UI) --- */
export interface SelectOption {
  label: string;
  style?: CSSProperties;
  value: string;
}

export interface SelectProps {
  ariaLabel?: string;
  className?: string;
  defaultValue?: string;
  disabled?: boolean;
  name?: string;
  onValueChange?: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  required?: boolean;
  value?: string;
}

export function Select({
  options,
  value,
  defaultValue,
  placeholder,
  ariaLabel,
  onValueChange,
  className,
  disabled,
  name,
  required,
}: SelectProps) {
  const t = useI484T();
  const dir = useI484Direction();
  const [internalValue, setInternalValue] = useState<string | undefined>(defaultValue);
  const currentValue = value ?? internalValue;
  const activeOption = options.find((opt) => opt.value === currentValue);
  const resolvedPlaceholder = placeholder ?? t("selectPlaceholder", "選択してください");
  return (
    <BaseSelect.Root
      disabled={disabled}
      name={name}
      onValueChange={(next) => {
        if (typeof next === "string") {
          if (value === undefined) {
            setInternalValue(next);
          }
          onValueChange?.(next);
        }
      }}
      required={required}
      value={currentValue}
    >
      <BaseSelect.Trigger aria-label={ariaLabel} className={cn(styles.selectTrigger, className)}>
        <BaseSelect.Value className={styles.selectValue} style={activeOption?.style}>
          {activeOption?.label ?? resolvedPlaceholder}
        </BaseSelect.Value>
        <BaseSelect.Icon className={styles.selectIcon}>
          <CaretDown aria-hidden="true" size={16} weight="bold" />
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner
          alignItemWithTrigger={false}
          className={styles.selectPositioner}
          dir={dir}
          sideOffset={6}
        >
          <BaseSelect.Popup className={styles.selectPopup} dir={dir}>
            {options.map((opt, idx) => (
              <BaseSelect.Item
                className={styles.selectItem}
                key={opt.value}
                style={{
                  ...opt.style,
                  ["--i484-i" as string]: Math.min(idx, 5),
                }}
                value={opt.value}
              >
                <BaseSelect.ItemText>{opt.label}</BaseSelect.ItemText>
                <BaseSelect.ItemIndicator className={styles.selectCheck}>
                  <Check aria-hidden="true" size={15} weight="bold" />
                </BaseSelect.ItemIndicator>
              </BaseSelect.Item>
            ))}
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
