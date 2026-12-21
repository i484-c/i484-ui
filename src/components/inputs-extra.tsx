import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import {
  Check,
  CloudArrowUp,
  FileText,
  MagnifyingGlass,
  Minus,
  Plus,
  X,
} from "@phosphor-icons/react";
import type { ChangeEvent, DragEvent, ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";

import type { I484AccentId } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import { useI484T } from "./i18n.tsx";

import styles from "./inputs-extra.module.css";

/* --- FilterChip / Tag (Selectable & removable P3 chip) --- */
export interface FilterChipProps {
  accent?: I484AccentId;
  children: ReactNode;
  className?: string;
  count?: number;
  disabled?: boolean;
  dot?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
  removeLabel?: string;
  selected?: boolean;
}

export function FilterChip({
  accent,
  children,
  className,
  count,
  disabled = false,
  dot = false,
  onClick,
  onRemove,
  removeLabel,
  selected = false,
}: FilterChipProps) {
  const t = useI484T();
  const resolvedRemoveLabel = removeLabel ?? t("remove", "解除");
  const interactive = Boolean(onClick);
  return (
    <span
      className={cn(
        styles.chip,
        selected && styles.chipSelected,
        disabled && styles.chipDisabled,
        className,
      )}
      data-i484-accent={accent}
      data-selected={selected ? "" : undefined}
    >
      {interactive ? (
        <button
          aria-pressed={selected}
          className={styles.chipMainBtn}
          disabled={disabled}
          onClick={onClick}
          type="button"
        >
          {dot ? (
            <span aria-hidden="true" className={styles.chipDot} />
          ) : (
            <span
              aria-hidden="true"
              className={cn(styles.chipCheckCol, selected && styles.chipCheckColOpen)}
            >
              <span className={styles.chipCheckInner}>
                <Check size={12} weight="bold" />
              </span>
            </span>
          )}
          <span className={styles.chipLabel}>{children}</span>
          {count === undefined ? null : <span className={styles.chipCount}>{count}</span>}
        </button>
      ) : (
        <span className={styles.chipMainStatic}>
          {dot ? (
            <span aria-hidden="true" className={styles.chipDot} />
          ) : (
            <span
              aria-hidden="true"
              className={cn(styles.chipCheckCol, selected && styles.chipCheckColOpen)}
            >
              <span className={styles.chipCheckInner}>
                <Check size={12} weight="bold" />
              </span>
            </span>
          )}
          <span className={styles.chipLabel}>{children}</span>
          {count === undefined ? null : <span className={styles.chipCount}>{count}</span>}
        </span>
      )}
      {onRemove ? (
        <button
          aria-label={resolvedRemoveLabel}
          className={styles.chipRemoveBtn}
          disabled={disabled}
          onClick={onRemove}
          type="button"
        >
          <X aria-hidden="true" size={13} weight="bold" />
        </button>
      ) : null}
    </span>
  );
}

/* --- SearchInput (Icon + Clear Cell + Optional '/' Shortcut Hint) --- */
export interface SearchInputProps {
  ariaLabel?: string;
  className?: string;
  clearLabel?: string;
  disabled?: boolean;
  enableShortcut?: boolean;
  onValueChange: (value: string) => void;
  placeholder?: string;
  shortcut?: string;
  size?: "sm" | "md" | "lg";
  value: string;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

export function SearchInput({
  value,
  onValueChange,
  placeholder,
  shortcut,
  enableShortcut = false,
  size = "md",
  ariaLabel,
  clearLabel,
  disabled = false,
  className,
}: SearchInputProps) {
  const t = useI484T();
  const resolvedPlaceholder = placeholder ?? t("searchPlaceholder", "キーワードで検索...");
  const resolvedAriaLabel = ariaLabel ?? t("search", "検索");
  const resolvedClearLabel = clearLabel ?? t("searchClear", "検索語をクリア");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!(enableShortcut && shortcut)) {
      return;
    }
    const keyTarget = shortcut.toLowerCase();
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey || isEditableElement(event.target)) {
        return;
      }
      if (event.key.toLowerCase() === keyTarget) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enableShortcut, shortcut]);

  const hasValue = value.length > 0;
  let rightSlot: ReactNode = null;
  if (hasValue) {
    rightSlot = (
      <button
        aria-label={resolvedClearLabel}
        className={styles.searchClearBtn}
        disabled={disabled}
        onClick={() => {
          onValueChange("");
          inputRef.current?.focus();
        }}
        type="button"
      >
        <X aria-hidden="true" size={14} weight="bold" />
      </button>
    );
  } else if (shortcut) {
    rightSlot = (
      <span aria-hidden="true" className={styles.searchShortcut}>
        {shortcut}
      </span>
    );
  }

  return (
    <div
      className={cn(
        styles.searchWrap,
        styles[`search_${size}`],
        disabled && styles.searchDisabled,
        className,
      )}
    >
      <span aria-hidden="true" className={styles.searchIcon}>
        <MagnifyingGlass size={15} weight="bold" />
      </span>
      <input
        aria-label={resolvedAriaLabel}
        className={styles.searchField}
        disabled={disabled}
        onChange={(event) => onValueChange(event.target.value)}
        placeholder={resolvedPlaceholder}
        ref={inputRef}
        type="search"
        value={value}
      />
      {rightSlot}
    </div>
  );
}

/* --- FileDropzone (P3 Dashed Package Spec Upload Area) --- */
export interface FileDropzoneProps {
  accent?: I484AccentId;
  accept?: string;
  bandCode?: string;
  bandLabel?: string;
  className?: string;
  description?: string;
  disabled?: boolean;
  files?: File[];
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  onRemoveFile?: (index: number) => void;
  title?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileDropzone({
  onFiles,
  accept,
  accent,
  multiple = true,
  title,
  description,
  bandCode = "+",
  bandLabel,
  files,
  onRemoveFile,
  disabled = false,
  className,
}: FileDropzoneProps) {
  const t = useI484T();
  const resolvedTitle = title ?? t("dropzoneTitle", "ファイルをドロップ、またはクリックして選択");
  const resolvedDescription =
    description ?? t("dropzoneDescription", "PNG / JPG / WebP / MP4 などのローカル素材に対応");
  const resolvedBandLabel = bandLabel ?? t("dropzoneBandLabel", "ファイル登録");
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFileList = (list: FileList | null) => {
    if (!list || list.length === 0 || disabled) {
      return;
    }
    const next = Array.from(list);
    onFiles(multiple ? next : next.slice(0, 1));
  };

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleFileList(event.target.files);
    event.target.value = "";
  };

  const onDragOver = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (!disabled) {
      setDragging(true);
    }
  };

  const onDragLeave = (event: DragEvent<HTMLButtonElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setDragging(false);
    }
  };

  const onDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setDragging(false);
    handleFileList(event.dataTransfer.files);
  };

  return (
    <div
      className={cn(
        styles.dropzone,
        dragging && styles.dropzoneDragging,
        disabled && styles.dropzoneDisabled,
        className,
      )}
      data-dragging={dragging ? "" : undefined}
      data-i484-accent={accent}
    >
      <div className={styles.dropBand}>
        <span className={styles.dropBandCell}>{bandCode}</span>
        <span className={styles.dropBandLabel}>{resolvedBandLabel}</span>
      </div>
      <input
        accept={accept}
        aria-label={t("fileInput", "ファイルを選択")}
        className={styles.dropHiddenInput}
        disabled={disabled}
        id={inputId}
        multiple={multiple}
        onChange={onChange}
        ref={inputRef}
        tabIndex={-1}
        type="file"
      />
      <button
        className={styles.dropArea}
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        onDragLeave={onDragLeave}
        onDragOver={onDragOver}
        onDrop={onDrop}
        type="button"
      >
        <span aria-hidden="true" className={styles.dropIcon}>
          <CloudArrowUp size={20} weight="bold" />
        </span>
        <span className={styles.dropText}>
          <span className={styles.dropTitle}>{resolvedTitle}</span>
          {resolvedDescription ? (
            <span className={styles.dropDesc}>{resolvedDescription}</span>
          ) : null}
        </span>
      </button>
      {files && files.length > 0 ? (
        <ul className={styles.dropFileList}>
          {files.map((file, idx) => (
            <li
              className={styles.dropFileRow}
              key={`${file.name}-${file.size}-${file.lastModified}`}
            >
              <span className={styles.dropFileMain}>
                <FileText aria-hidden="true" size={14} weight="bold" />
                <span className={styles.dropFileName}>{file.name}</span>
              </span>
              <span className={styles.dropFileMeta}>
                <span className={styles.dropFileSize}>{formatBytes(file.size)}</span>
                {onRemoveFile ? (
                  <button
                    aria-label={t("removeFile", "{name} を削除", { name: file.name })}
                    className={styles.dropFileRemove}
                    onClick={() => onRemoveFile(idx)}
                    type="button"
                  >
                    <X aria-hidden="true" size={14} weight="bold" />
                  </button>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/* --- NumberInput (Base UI NumberField in P3 3-Cell Flush Rail) --- */
export interface NumberInputProps {
  ariaLabel?: string;
  className?: string;
  defaultValue?: number;
  disabled?: boolean;
  max?: number;
  min?: number;
  /** Native form field name */
  name?: string;
  onValueChange?: (value: number | null) => void;
  required?: boolean;
  step?: number;
  unit?: string;
  value?: number | null;
}

export function NumberInput({
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  name,
  required,
  step = 1,
  unit,
  ariaLabel,
  disabled = false,
  className,
}: NumberInputProps) {
  const t = useI484T();
  const resolvedAriaLabel = ariaLabel ?? t("numberInput", "数値入力");
  return (
    <BaseNumberField.Root
      className={cn(styles.numRoot, className)}
      defaultValue={defaultValue}
      disabled={disabled}
      max={max}
      min={min}
      name={name}
      onValueChange={(next) => onValueChange?.(next)}
      required={required}
      step={step}
      value={value}
    >
      <BaseNumberField.Group className={styles.numGroup}>
        <BaseNumberField.Decrement aria-label={t("decrement", "減らす")} className={styles.numBtn}>
          <Minus aria-hidden="true" size={14} weight="bold" />
        </BaseNumberField.Decrement>
        <div className={styles.numFieldWrap}>
          <BaseNumberField.Input aria-label={resolvedAriaLabel} className={styles.numInput} />
          {unit ? <span className={styles.numUnit}>{unit}</span> : null}
        </div>
        <BaseNumberField.Increment aria-label={t("increment", "増やす")} className={styles.numBtn}>
          <Plus aria-hidden="true" size={14} weight="bold" />
        </BaseNumberField.Increment>
      </BaseNumberField.Group>
    </BaseNumberField.Root>
  );
}
