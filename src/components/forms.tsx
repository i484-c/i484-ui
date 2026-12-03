import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { Field as BaseField } from "@base-ui/react/field";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { Select as BaseSelect } from "@base-ui/react/select";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { RiArrowDownSLine, RiCheckLine } from "@remixicon/react";
import type {
  CSSProperties,
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from "react";
import { useId } from "react";
import { cn } from "../utils/cn.ts";
import styles from "./forms.module.css";

/* --- Field (Base UI) --- */
export interface FieldProps {
  children: ReactNode;
  description?: string;
  error?: string;
  label?: string;
}

export function Field({ label, description, error, children }: FieldProps) {
  return (
    <BaseField.Root className={styles.field} invalid={Boolean(error)}>
      {label ? (
        <BaseField.Label className={styles.fieldLabel}>{label}</BaseField.Label>
      ) : null}
      {children}
      {description && !error ? (
        <BaseField.Description className={styles.fieldDesc}>
          {description}
        </BaseField.Description>
      ) : null}
      {error ? (
        <BaseField.Error className={styles.fieldError} match>
          {error}
        </BaseField.Error>
      ) : null}
    </BaseField.Root>
  );
}

/* --- Input & Textarea --- */
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  controlSize?: "sm" | "md" | "lg";
}

export function Input({ controlSize = "md", className, ...props }: InputProps) {
  return (
    <input
      className={cn(styles.input, styles[`input_${controlSize}`], className)}
      {...props}
    />
  );
}

export function Textarea({
  className,
  rows = 3,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(styles.textarea, className)}
      rows={rows}
      {...props}
    />
  );
}

/* --- Checkbox (Base UI + Signature 2: One-Stroke SVG Draw) --- */
export interface CheckboxProps {
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  label?: ReactNode;
  onCheckedChange?: (checked: boolean) => void;
}

export function Checkbox({
  checked,
  defaultChecked,
  disabled,
  label,
  onCheckedChange,
}: CheckboxProps) {
  const id = useId();
  return (
    <label
      className={cn(styles.checkRow, disabled && styles.disabledRow)}
      htmlFor={id}
    >
      <BaseCheckbox.Root
        checked={checked}
        className={styles.checkboxRoot}
        defaultChecked={defaultChecked}
        disabled={disabled}
        id={id}
        onCheckedChange={onCheckedChange}
      >
        <BaseCheckbox.Indicator
          className={styles.checkboxIndicator}
          keepMounted
        >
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
              d="M2 6.3L4.8 9.1L10.2 3.1"
              stroke="currentColor"
              strokeLinecap="square"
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
  defaultChecked?: boolean;
  disabled?: boolean;
  label?: ReactNode;
  onCheckedChange?: (checked: boolean) => void;
}

export function Switch({
  checked,
  defaultChecked,
  disabled,
  label,
  onCheckedChange,
}: SwitchProps) {
  const id = useId();
  return (
    <label
      className={cn(styles.checkRow, disabled && styles.disabledRow)}
      htmlFor={id}
    >
      <BaseSwitch.Root
        checked={checked}
        className={styles.switchRoot}
        defaultChecked={defaultChecked}
        disabled={disabled}
        id={id}
        onCheckedChange={onCheckedChange}
      >
        <BaseSwitch.Thumb className={styles.switchThumb} />
      </BaseSwitch.Root>
      {label ? <span className={styles.controlText}>{label}</span> : null}
    </label>
  );
}

/* --- RadioGroup (Base UI) --- */
export interface RadioOption {
  label: string;
  value: string;
}

export interface RadioGroupProps {
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  options: RadioOption[];
  orientation?: "horizontal" | "vertical";
  value?: string;
}

export function RadioGroup({
  options,
  value,
  defaultValue,
  orientation = "vertical",
  onValueChange,
}: RadioGroupProps) {
  const groupId = useId();
  return (
    <BaseRadioGroup
      className={cn(
        styles.radioGroup,
        orientation === "horizontal" && styles.radioGroupRow
      )}
      defaultValue={defaultValue}
      onValueChange={(next) => {
        if (typeof next === "string") {
          onValueChange?.(next);
        }
      }}
      value={value}
    >
      {options.map((opt) => {
        const itemId = `${groupId}-${opt.value}`;
        return (
          <label className={styles.checkRow} htmlFor={itemId} key={opt.value}>
            <BaseRadio.Root
              className={styles.radioRoot}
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
  defaultValue?: number;
  max?: number;
  min?: number;
  onValueChange?: (value: number) => void;
  step?: number;
  value?: number;
}

export function Slider({
  value,
  defaultValue = 50,
  min = 0,
  max = 100,
  step = 1,
  onValueChange,
}: SliderProps) {
  return (
    <BaseSlider.Root
      className={styles.sliderRoot}
      defaultValue={defaultValue}
      max={max}
      min={min}
      onValueChange={(next) => {
        const num = Array.isArray(next) ? next[0] : next;
        if (typeof num === "number") {
          onValueChange?.(num);
        }
      }}
      step={step}
      value={value}
    >
      <BaseSlider.Control className={styles.sliderControl}>
        <BaseSlider.Track className={styles.sliderTrack}>
          <BaseSlider.Indicator className={styles.sliderIndicator} />
          <BaseSlider.Thumb className={styles.sliderThumb} />
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}

/* --- ToggleGroup (Base UI) --- */
export interface ToggleGroupOption {
  label: ReactNode;
  value: string;
}

export interface ToggleGroupProps {
  defaultValue?: string[];
  multiple?: boolean;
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
}: ToggleGroupProps) {
  return (
    <BaseToggleGroup
      className={styles.toggleGroup}
      defaultValue={defaultValue}
      multiple={multiple}
      onValueChange={(next) => onValueChange?.(next.map(String))}
      value={value}
    >
      {options.map((opt) => (
        <BaseToggle
          className={styles.toggleItem}
          key={opt.value}
          value={opt.value}
        >
          {opt.label}
        </BaseToggle>
      ))}
    </BaseToggleGroup>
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
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  value?: string;
}

export function Select({
  options,
  value,
  defaultValue,
  placeholder = "選択してください",
  ariaLabel,
  onValueChange,
}: SelectProps) {
  const activeOption = options.find(
    (opt) => opt.value === (value ?? defaultValue)
  );
  return (
    <BaseSelect.Root
      defaultValue={defaultValue}
      onValueChange={(next) => {
        if (typeof next === "string") {
          onValueChange?.(next);
        }
      }}
      value={value}
    >
      <BaseSelect.Trigger
        aria-label={ariaLabel}
        className={styles.selectTrigger}
      >
        <BaseSelect.Value
          className={styles.selectValue}
          style={activeOption?.style}
        >
          {activeOption?.label ?? placeholder}
        </BaseSelect.Value>
        <BaseSelect.Icon className={styles.selectIcon}>
          <RiArrowDownSLine aria-hidden="true" size={16} />
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner
          alignItemWithTrigger={false}
          className={styles.selectPositioner}
          sideOffset={6}
        >
          <BaseSelect.Popup className={styles.selectPopup}>
            {options.map((opt) => (
              <BaseSelect.Item
                className={styles.selectItem}
                key={opt.value}
                style={opt.style}
                value={opt.value}
              >
                <BaseSelect.ItemText>{opt.label}</BaseSelect.ItemText>
                <BaseSelect.ItemIndicator className={styles.selectCheck}>
                  <RiCheckLine aria-hidden="true" size={15} />
                </BaseSelect.ItemIndicator>
              </BaseSelect.Item>
            ))}
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
