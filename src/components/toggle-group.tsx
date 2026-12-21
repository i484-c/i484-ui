import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import type { ReactNode } from "react";
import { useState } from "react";

import { cn } from "../utils/cn.ts";

import styles from "./toggle-group.module.css";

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
