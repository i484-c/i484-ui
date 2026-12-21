import { Popover as BasePopover } from "@base-ui/react/popover";
import { CalendarBlank, CaretDown, CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import type { ChangeEvent, KeyboardEvent } from "react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { cn } from "../utils/cn.ts";
import { useI484I18n, useI484T } from "./i18n.tsx";

import styles from "./date-time.module.css";

// Native table elements provide row/header/cell structure; these props expose
// the explicit ARIA grid roles without triggering redundant-role linting.
const GRID_ROLE_PROPS = { role: "grid" } as const;
const COLUMNHEADER_ROLE_PROPS = { role: "columnheader" } as const;
const GRIDCELL_ROLE_PROPS = { role: "gridcell" } as const;

/* -------------------------------------------------------------------------- */
/* Local-time date helpers (never use UTC getters/setters to avoid off-by-one) */
/* -------------------------------------------------------------------------- */

function isValidDate(date: Date | null | undefined): date is Date {
  return date instanceof Date && !Number.isNaN(date.getTime());
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function toDateOrNull(date: Date | null | undefined): Date | null {
  return isValidDate(date) ? startOfDay(date) : null;
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function addDays(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

function addMonthsClamped(date: Date, amount: number): Date {
  const target = new Date(date.getFullYear(), date.getMonth() + amount, 1);
  const day = Math.min(date.getDate(), daysInMonth(target.getFullYear(), target.getMonth()));
  return new Date(target.getFullYear(), target.getMonth(), day);
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function startOfWeek(date: Date, weekStartsOn: number): Date {
  const offset = (date.getDay() - weekStartsOn + 7) % 7;
  return addDays(date, -offset);
}

function getWeekdayNames(locale: string, weekStartsOn: number): string[] {
  let formatter: Intl.DateTimeFormat | null = null;
  try {
    formatter = new Intl.DateTimeFormat(locale || "ja", { weekday: "short" });
  } catch {
    formatter = null;
  }
  const fallbackNames = ["日", "月", "火", "水", "木", "金", "土"];
  const names: string[] = [];
  for (let index = 0; index < 7; index += 1) {
    const dayIndex = (weekStartsOn + index) % 7;
    // 2024-01-07 was a Sunday (local time), so this walks Sun..Sat safely.
    const reference = new Date(2024, 0, 7 + dayIndex);
    let name = fallbackNames[dayIndex] ?? "";
    if (formatter) {
      try {
        name = formatter.format(reference);
      } catch {
        // Keep the Japanese fallback when Intl cannot format.
      }
    }
    names.push(name);
  }
  return names;
}

function buildMonthWeeks(monthDate: Date, weekStartsOn: number): Date[][] {
  const first = startOfMonth(monthDate);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0);
  const gridStart = startOfWeek(first, weekStartsOn);
  const gridEnd = addDays(startOfWeek(last, weekStartsOn), 6);
  const weeks: Date[][] = [];
  let cursor = gridStart;
  // Guard the loop defensively; a month grid never exceeds 6 weeks.
  for (let guard = 0; guard < 8 && cursor.getTime() <= gridEnd.getTime(); guard += 1) {
    const week: Date[] = [];
    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      week.push(addDays(cursor, dayIndex));
    }
    weeks.push(week);
    cursor = addDays(cursor, 7);
  }
  return weeks;
}

/* -------------------------------------------------------------------------- */
/* Calendar                                                                   */
/* -------------------------------------------------------------------------- */

export interface CalendarProps {
  /** Controlled selected date (`undefined` = uncontrolled; `null` = no selection). */
  value?: Date | null;
  /** Initial selected date when uncontrolled. */
  defaultValue?: Date | null;
  /** Fired with the local start-of-day Date when the user selects a day. */
  onValueChange?: (date: Date) => void;
  /** Controlled visible month (`undefined` = uncontrolled). */
  month?: Date;
  /** Fired when the visible month changes via navigation or adjacent-month selection. */
  onMonthChange?: (month: Date) => void;
  /** Earliest selectable day (inclusive, local time). */
  minDate?: Date;
  /** Latest selectable day (inclusive, local time). */
  maxDate?: Date;
  /** Custom predicate returning `true` for unselectable days. */
  disabledDate?: (date: Date) => boolean;
  /** First day of the week column: 0 = Sunday … 6 = Saturday (default 1 = Monday). */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
  /** Accessible name for the month grid (defaults to "日付を選択"). */
  ariaLabel?: string;
}

/**
 * Accessible month calendar grid with roving tabindex keyboard navigation.
 *
 * Arrow keys move by day/week (skipping disabled days), Home/End jump to the
 * edges of the visible week, PageUp/PageDown (Shift = year) move by month and
 * Enter/Space selects the focused day. Logical CSS properties keep the grid
 * RTL-friendly and all date math stays in local time.
 */
export function Calendar({
  value,
  defaultValue,
  onValueChange,
  month,
  onMonthChange,
  minDate,
  maxDate,
  disabledDate,
  weekStartsOn = 1,
  className,
  ariaLabel,
}: CalendarProps) {
  const { dir, formatDate, locale } = useI484I18n();
  const t = useI484T();
  const reactId = useId();
  const gridHintId = `i484-calendar-grid-${reactId.replace(/[^a-zA-Z0-9_-]/gu, "")}`;

  const valueControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<Date | null>(() => toDateOrNull(defaultValue));
  const selected = valueControlled ? toDateOrNull(value) : internalValue;

  const monthControlled = month !== undefined;
  const safePropMonth = toDateOrNull(month);
  const [internalMonth, setInternalMonth] = useState<Date>(() =>
    startOfMonth(selected ?? new Date()),
  );
  const displayedMonth = startOfMonth(
    monthControlled ? (safePropMonth ?? internalMonth) : internalMonth,
  );

  const minDay = toDateOrNull(minDate);
  const maxDay = toDateOrNull(maxDate);

  function isDisabledDay(day: Date): boolean {
    const time = startOfDay(day).getTime();
    if (minDay && time < minDay.getTime()) {
      return true;
    }
    if (maxDay && time > maxDay.getTime()) {
      return true;
    }
    return disabledDate ? disabledDate(startOfDay(day)) : false;
  }

  function findFirstEnabledInMonth(targetMonth: Date): Date | null {
    const year = targetMonth.getFullYear();
    const targetMonthIndex = targetMonth.getMonth();
    const total = daysInMonth(year, targetMonthIndex);
    for (let dayNumber = 1; dayNumber <= total; dayNumber += 1) {
      const candidate = new Date(year, targetMonthIndex, dayNumber);
      if (!isDisabledDay(candidate)) {
        return candidate;
      }
    }
    return null;
  }

  function findEnabledFrom(start: Date, direction: 1 | -1): Date | null {
    let candidate = startOfDay(start);
    for (let guard = 0; guard < 800; guard += 1) {
      if (minDay && candidate.getTime() < minDay.getTime() && direction < 0) {
        return null;
      }
      if (maxDay && candidate.getTime() > maxDay.getTime() && direction > 0) {
        return null;
      }
      if (minDay && candidate.getTime() < minDay.getTime()) {
        candidate = minDay;
        continue;
      }
      if (maxDay && candidate.getTime() > maxDay.getTime()) {
        return null;
      }
      if (!isDisabledDay(candidate)) {
        return candidate;
      }
      candidate = addDays(candidate, direction);
    }
    return null;
  }

  function findEnabledNearInMonth(target: Date): Date | null {
    const year = target.getFullYear();
    const targetMonthIndex = target.getMonth();
    const total = daysInMonth(year, targetMonthIndex);
    const targetDay = target.getDate();
    for (let offset = 0; offset < total; offset += 1) {
      const dayNumbers = offset === 0 ? [targetDay] : [targetDay + offset, targetDay - offset];
      for (const dayNumber of dayNumbers) {
        if (dayNumber < 1 || dayNumber > total) {
          continue;
        }
        const candidate = new Date(year, targetMonthIndex, dayNumber);
        if (!isDisabledDay(candidate)) {
          return candidate;
        }
      }
    }
    return null;
  }

  function computeInitialFocus(): Date {
    const candidates: Date[] = [];
    const today = startOfDay(new Date());
    if (selected) {
      candidates.push(selected);
    }
    candidates.push(today);
    for (const candidate of candidates) {
      if (isSameMonth(candidate, displayedMonth) && !isDisabledDay(candidate)) {
        return candidate;
      }
    }
    return findFirstEnabledInMonth(displayedMonth) ?? startOfMonth(displayedMonth);
  }

  const [focusDate, setFocusDate] = useState<Date>(() => computeInitialFocus());

  let rovingDate: Date;
  if (isSameMonth(focusDate, displayedMonth) && !isDisabledDay(focusDate)) {
    rovingDate = focusDate;
  } else if (selected && isSameMonth(selected, displayedMonth) && !isDisabledDay(selected)) {
    rovingDate = selected;
  } else {
    rovingDate = findFirstEnabledInMonth(displayedMonth) ?? startOfMonth(displayedMonth);
  }

  const gridRef = useRef<HTMLTableElement>(null);
  const pendingFocusRef = useRef(false);
  const displayedMonthStamp = displayedMonth.getFullYear() * 12 + displayedMonth.getMonth();
  const focusMonthStamp = focusDate.getFullYear() * 12 + focusDate.getMonth();

  useEffect(() => {
    if (!pendingFocusRef.current || focusMonthStamp !== displayedMonthStamp) {
      return;
    }
    const grid = gridRef.current;
    if (!grid) {
      return;
    }
    const target = grid.querySelector<HTMLButtonElement>(
      `button[data-date="${toDateKey(focusDate)}"]`,
    );
    if (target && !target.disabled) {
      target.focus();
      pendingFocusRef.current = false;
    }
  }, [focusDate, focusMonthStamp, displayedMonthStamp]);

  function setMonth(nextMonth: Date): void {
    const normalized = startOfMonth(nextMonth);
    if (!monthControlled) {
      setInternalMonth(normalized);
    }
    onMonthChange?.(normalized);
  }

  function focusTarget(target: Date | null): void {
    if (!target) {
      return;
    }
    if (!isSameMonth(target, displayedMonth)) {
      setMonth(startOfMonth(target));
    }
    setFocusDate(target);
    pendingFocusRef.current = true;
  }

  function selectDay(day: Date): void {
    if (isDisabledDay(day)) {
      return;
    }
    const normalized = startOfDay(day);
    if (!valueControlled) {
      setInternalValue(normalized);
    }
    setFocusDate(normalized);
    if (!isSameMonth(normalized, displayedMonth)) {
      setMonth(startOfMonth(normalized));
    }
    onValueChange?.(normalized);
  }

  function stepMonth(delta: number): void {
    const nextMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() + delta, 1);
    const targetDayNumber = Math.min(
      rovingDate.getDate(),
      daysInMonth(nextMonth.getFullYear(), nextMonth.getMonth()),
    );
    const clampedTarget = new Date(nextMonth.getFullYear(), nextMonth.getMonth(), targetDayNumber);
    const nextFocus = findEnabledNearInMonth(clampedTarget) ?? findFirstEnabledInMonth(nextMonth);
    setMonth(nextMonth);
    setFocusDate(nextFocus ?? nextMonth);
  }

  function handleDayKeyDown(event: KeyboardEvent<HTMLButtonElement>, day: Date): void {
    const { key, shiftKey } = event;
    if (key === "Enter" || key === " ") {
      event.preventDefault();
      selectDay(day);
      return;
    }
    let target: Date | null = null;
    if (key === "ArrowLeft") {
      const delta = dir === "rtl" ? 1 : -1;
      target = findEnabledFrom(addDays(day, delta), delta > 0 ? 1 : -1);
    } else if (key === "ArrowRight") {
      const delta = dir === "rtl" ? -1 : 1;
      target = findEnabledFrom(addDays(day, delta), delta > 0 ? 1 : -1);
    } else if (key === "ArrowUp") {
      target = findEnabledFrom(addDays(day, -7), -1);
    } else if (key === "ArrowDown") {
      target = findEnabledFrom(addDays(day, 7), 1);
    } else if (key === "Home") {
      target = findEnabledFrom(startOfWeek(day, weekStartsOn), 1);
    } else if (key === "End") {
      target = findEnabledFrom(addDays(startOfWeek(day, weekStartsOn), 6), -1);
    } else if (key === "PageUp") {
      target = findEnabledNearInMonth(addMonthsClamped(day, shiftKey ? -12 : -1));
    } else if (key === "PageDown") {
      target = findEnabledNearInMonth(addMonthsClamped(day, shiftKey ? 12 : 1));
    } else {
      return;
    }
    if (target) {
      event.preventDefault();
      focusTarget(target);
    }
  }

  const [today] = useState<Date>(() => startOfDay(new Date()));
  const todayDisabled = isDisabledDay(today);
  const weekdays = useMemo(() => getWeekdayNames(locale, weekStartsOn), [locale, weekStartsOn]);
  const weeks = buildMonthWeeks(displayedMonth, weekStartsOn);

  function selectToday(): void {
    if (todayDisabled) {
      return;
    }
    setFocusDate(today);
    if (!isSameMonth(today, displayedMonth)) {
      setMonth(startOfMonth(today));
    }
    if (!valueControlled) {
      setInternalValue(today);
    }
    onValueChange?.(today);
  }

  const prevIcon =
    dir === "rtl" ? (
      <CaretRight aria-hidden="true" size={16} weight="bold" />
    ) : (
      <CaretLeft aria-hidden="true" size={16} weight="bold" />
    );
  const nextIcon =
    dir === "rtl" ? (
      <CaretLeft aria-hidden="true" size={16} weight="bold" />
    ) : (
      <CaretRight aria-hidden="true" size={16} weight="bold" />
    );

  return (
    <div className={cn(styles.calendar, className)}>
      <div className={styles.calendarHeader}>
        <button
          aria-label={t("previousMonth", "前の月")}
          className={styles.calendarNavBtn}
          onClick={() => stepMonth(-1)}
          type="button"
        >
          {prevIcon}
        </button>
        <div aria-live="polite" className={styles.calendarTitle} id={`${gridHintId}-title`}>
          {formatDate(displayedMonth, { year: "numeric", month: "long" })}
        </div>
        <button
          aria-label={t("nextMonth", "次の月")}
          className={styles.calendarNavBtn}
          onClick={() => stepMonth(1)}
          type="button"
        >
          {nextIcon}
        </button>
      </div>
      <table
        {...GRID_ROLE_PROPS}
        aria-label={ariaLabel ?? t("selectDate", "日付を選択")}
        className={styles.calendarGrid}
        ref={gridRef}
      >
        <thead>
          <tr>
            {weekdays.map((weekday, index) => (
              <th
                {...COLUMNHEADER_ROLE_PROPS}
                className={styles.calendarWeekday}
                key={`${weekday}-${index}`}
                scope="col"
              >
                {weekday}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={toDateKey(week[0] ?? displayedMonth)}>
              {week.map((day) => {
                const dayKey = toDateKey(day);
                const isSelected = selected ? isSameDay(day, selected) : false;
                const isOutside = !isSameMonth(day, displayedMonth);
                const isToday = isSameDay(day, today);
                const isDisabled = isDisabledDay(day);
                const isRoving = isSameDay(day, rovingDate);
                const fullLabel = formatDate(day, {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  weekday: "short",
                });
                return (
                  <td
                    {...GRIDCELL_ROLE_PROPS}
                    aria-disabled={isDisabled || undefined}
                    aria-selected={isSelected}
                    className={styles.calendarCell}
                    key={dayKey}
                  >
                    <button
                      aria-current={isToday ? "date" : undefined}
                      aria-label={fullLabel}
                      className={cn(
                        styles.calendarDay,
                        isOutside && styles.calendarDayOutside,
                        isToday && !isSelected && styles.calendarDayToday,
                        isSelected && styles.calendarDaySelected,
                      )}
                      data-date={dayKey}
                      disabled={isDisabled}
                      onClick={() => selectDay(day)}
                      onKeyDown={(event) => handleDayKeyDown(event, day)}
                      tabIndex={isRoving && !isDisabled ? 0 : -1}
                      type="button"
                    >
                      {day.getDate()}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className={styles.calendarFooter}>
        <button
          className={styles.calendarToday}
          disabled={todayDisabled}
          onClick={selectToday}
          type="button"
        >
          {t("todaysDate", "今日")}
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* DatePicker                                                                 */
/* -------------------------------------------------------------------------- */

export interface DatePickerProps {
  /** Controlled selected date (`undefined` = uncontrolled; `null` = empty). */
  value?: Date | null;
  /** Initial selected date when uncontrolled. */
  defaultValue?: Date | null;
  /** Fired with the chosen local date, or `null` when cleared. */
  onValueChange?: (date: Date | null) => void;
  /** Visible empty-state text (defaults to "日付を選択"). */
  placeholder?: string;
  /** Earliest selectable day (inclusive). */
  minDate?: Date;
  /** Latest selectable day (inclusive). */
  maxDate?: Date;
  /** Custom predicate returning `true` for unselectable days. */
  disabledDate?: (date: Date) => boolean;
  disabled?: boolean;
  /** When set, renders a hidden input carrying `YYYY-MM-DD` (local time). */
  name?: string;
  className?: string;
  /** Accessible name overriding the trigger's visible text. */
  ariaLabel?: string;
  /** Show the clear button when a date is selected (default `true`). */
  clearable?: boolean;
}

/**
 * Input-like date picker trigger with an accessible popover calendar and
 * optional clear button. Works controlled or uncontrolled, closes after a day
 * is picked, and submits a local `YYYY-MM-DD` hidden input when `name` is set.
 */
export function DatePicker({
  value,
  defaultValue,
  onValueChange,
  placeholder,
  minDate,
  maxDate,
  disabledDate,
  disabled,
  name,
  className,
  ariaLabel,
  clearable = true,
}: DatePickerProps) {
  const { dir, formatDate } = useI484I18n();
  const t = useI484T();

  const valueControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<Date | null>(() => toDateOrNull(defaultValue));
  const selected = valueControlled ? toDateOrNull(value) : internalValue;
  const [open, setOpen] = useState(false);

  const resolvedPlaceholder = placeholder ?? t("selectDate", "日付を選択");
  const formatted = selected ? formatDate(selected) : "";
  const displayText = selected ? formatted || resolvedPlaceholder : resolvedPlaceholder;
  const isoValue = selected ? toDateKey(selected) : "";
  const popupLabel = ariaLabel ?? t("selectDate", "日付を選択");

  function handleSelect(date: Date): void {
    const normalized = startOfDay(date);
    if (!valueControlled) {
      setInternalValue(normalized);
    }
    onValueChange?.(normalized);
    setOpen(false);
  }

  function handleClear(): void {
    if (!valueControlled) {
      setInternalValue(null);
    }
    onValueChange?.(null);
    setOpen(false);
  }

  const trigger = (
    <button
      className={cn(styles.datePickerTrigger, clearable && styles.datePickerTriggerClear)}
      disabled={disabled}
      type="button"
    >
      {ariaLabel ? <span className={styles.srOnly}>{ariaLabel}</span> : null}
      <CalendarBlank aria-hidden="true" className={styles.datePickerIcon} size={16} weight="bold" />
      <span className={cn(styles.datePickerValue, !selected && styles.datePickerPlaceholder)}>
        {displayText}
      </span>
    </button>
  );

  return (
    <BasePopover.Root
      onOpenChange={(nextOpen) => {
        if (!disabled) {
          setOpen(nextOpen);
        }
      }}
      open={open && !disabled}
    >
      <div className={cn(styles.datePicker, className)}>
        <BasePopover.Trigger render={trigger} />
        {clearable && selected && !disabled ? (
          <button
            aria-label={t("clearSelection", "選択を解除")}
            className={styles.datePickerClear}
            onClick={handleClear}
            type="button"
          >
            <X aria-hidden="true" size={14} weight="bold" />
          </button>
        ) : null}
      </div>
      <BasePopover.Portal>
        <BasePopover.Positioner
          align="start"
          className={styles.datePickerPositioner}
          dir={dir}
          sideOffset={6}
        >
          <BasePopover.Popup aria-label={popupLabel} className={styles.datePickerPopup} dir={dir}>
            <Calendar
              ariaLabel={ariaLabel}
              disabledDate={disabledDate}
              maxDate={maxDate}
              minDate={minDate}
              onValueChange={handleSelect}
              value={selected}
            />
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
      {name ? <input disabled={disabled} name={name} type="hidden" value={isoValue} /> : null}
    </BasePopover.Root>
  );
}

/* -------------------------------------------------------------------------- */
/* TimePicker                                                                 */
/* -------------------------------------------------------------------------- */

export interface TimePickerProps {
  /** Controlled 24h time string (`"HH:mm"` or `"HH:mm:ss"`). */
  value?: string;
  /** Initial time string when uncontrolled. */
  defaultValue?: string;
  /** Fired with the formatted time string after a select changes. */
  onValueChange?: (value: string) => void;
  /** Minute option step in minutes (default 1). */
  step?: number;
  /** Show the seconds select and emit `"HH:mm:ss"` (default false). */
  showSeconds?: boolean;
  disabled?: boolean;
  /** When set, renders a hidden input carrying the current time string. */
  name?: string;
  className?: string;
  /** Accessible name for the picker group (defaults to "時刻を選択"). */
  ariaLabel?: string;
}

interface TimeParts {
  hour: number;
  minute: number;
  second: number;
}

function parseTimeParts(input: string | undefined): TimeParts | null {
  if (typeof input !== "string") {
    return null;
  }
  const match = /^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/u.exec(input.trim());
  if (!match) {
    return null;
  }
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = match[3] === undefined ? 0 : Number(match[3]);
  if (
    !Number.isFinite(hour) ||
    !Number.isFinite(minute) ||
    !Number.isFinite(second) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59 ||
    second < 0 ||
    second > 59
  ) {
    return null;
  }
  return { hour, minute, second };
}

function formatTimeParts(parts: TimeParts, showSeconds: boolean): string {
  const base = `${pad2(parts.hour)}:${pad2(parts.minute)}`;
  return showSeconds ? `${base}:${pad2(parts.second)}` : base;
}

function normalizeTimeValue(input: string | undefined, showSeconds: boolean): string {
  const parsed = parseTimeParts(input) ?? { hour: 0, minute: 0, second: 0 };
  return formatTimeParts(parsed, showSeconds);
}

/**
 * Accessible 24-hour time selector made of native `<select>` columns for
 * hours, minutes and (optionally) seconds. Keeps a local string state when
 * uncontrolled, forwards `"HH:mm"` / `"HH:mm:ss"` values, and can submit a
 * hidden input via `name`.
 */
export function TimePicker({
  value,
  defaultValue,
  onValueChange,
  step = 1,
  showSeconds = false,
  disabled,
  name,
  ariaLabel,
  className,
}: TimePickerProps) {
  const t = useI484T();
  const valueControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string>(() =>
    normalizeTimeValue(defaultValue, showSeconds),
  );
  const current = normalizeTimeValue(valueControlled ? value : internalValue, showSeconds);
  const parts: TimeParts = parseTimeParts(current) ?? {
    hour: 0,
    minute: 0,
    second: 0,
  };

  const minuteStep = Number.isFinite(step) && step >= 1 ? Math.floor(step) : 1;
  const minuteOptions: number[] = [];
  for (let minute = 0; minute < 60; minute += minuteStep) {
    minuteOptions.push(minute);
  }
  if (!minuteOptions.includes(parts.minute)) {
    minuteOptions.push(parts.minute);
    minuteOptions.sort((a, b) => a - b);
  }

  function emit(nextParts: TimeParts): void {
    const nextValue = formatTimeParts(nextParts, showSeconds);
    if (!valueControlled) {
      setInternalValue(nextValue);
    }
    onValueChange?.(nextValue);
  }

  function handleHourChange(event: ChangeEvent<HTMLSelectElement>): void {
    const hour = Number(event.target.value);
    if (Number.isFinite(hour)) {
      emit({ ...parts, hour });
    }
  }

  function handleMinuteChange(event: ChangeEvent<HTMLSelectElement>): void {
    const minute = Number(event.target.value);
    if (Number.isFinite(minute)) {
      emit({ ...parts, minute });
    }
  }

  function handleSecondChange(event: ChangeEvent<HTMLSelectElement>): void {
    const second = Number(event.target.value);
    if (Number.isFinite(second)) {
      emit({ ...parts, second });
    }
  }

  const groupLabel = ariaLabel ?? t("selectTime", "時刻を選択");
  const hourLabel = t("hours", "時");
  const minuteLabel = t("minutes", "分");
  const secondLabel = t("seconds", "秒");

  return (
    <fieldset aria-label={groupLabel} className={cn(styles.timePicker, className)}>
      <div className={styles.timeField}>
        <select
          aria-label={hourLabel}
          className={styles.timeSelect}
          disabled={disabled}
          onChange={handleHourChange}
          value={pad2(parts.hour)}
        >
          {Array.from({ length: 24 }, (_, hour) => (
            <option key={hour} value={pad2(hour)}>
              {pad2(hour)}
            </option>
          ))}
        </select>
        <CaretDown aria-hidden="true" className={styles.timeCaret} size={12} weight="bold" />
      </div>
      <span aria-hidden="true" className={styles.timeSeparator}>
        :
      </span>
      <div className={styles.timeField}>
        <select
          aria-label={minuteLabel}
          className={styles.timeSelect}
          disabled={disabled}
          onChange={handleMinuteChange}
          value={pad2(parts.minute)}
        >
          {minuteOptions.map((minute) => (
            <option key={minute} value={pad2(minute)}>
              {pad2(minute)}
            </option>
          ))}
        </select>
        <CaretDown aria-hidden="true" className={styles.timeCaret} size={12} weight="bold" />
      </div>
      {showSeconds ? (
        <>
          <span aria-hidden="true" className={styles.timeSeparator}>
            :
          </span>
          <div className={styles.timeField}>
            <select
              aria-label={secondLabel}
              className={styles.timeSelect}
              disabled={disabled}
              onChange={handleSecondChange}
              value={pad2(parts.second)}
            >
              {Array.from({ length: 60 }, (_, second) => (
                <option key={second} value={pad2(second)}>
                  {pad2(second)}
                </option>
              ))}
            </select>
            <CaretDown aria-hidden="true" className={styles.timeCaret} size={12} weight="bold" />
          </div>
        </>
      ) : null}
      {name ? <input disabled={disabled} name={name} type="hidden" value={current} /> : null}
    </fieldset>
  );
}
