import { CaretDown, CaretUp } from "@phosphor-icons/react";
import type { ReactNode } from "react";

import { cn } from "../utils/cn.ts";
import { useI484I18n } from "./i18n.tsx";

import styles from "./data-display.module.css";

/* --- Descriptions (Key-Value Description List; container-responsive) --- */
export interface DescriptionItem {
  key: string;
  label: ReactNode;
  mono?: boolean;
  span?: 1 | 2;
  value: ReactNode;
}

export interface DescriptionsProps {
  /** Accessible label for the description list */
  ariaLabel?: string;
  /** Render the 1px lattice spec-sheet border (default: false) */
  bordered?: boolean;
  className?: string;
  /** Column count on wide containers; collapses via @container queries (default: 1) */
  columns?: 1 | 2 | 3;
  items: readonly DescriptionItem[];
  /** Label beside value ("horizontal", default) or above value ("vertical") */
  orientation?: "horizontal" | "vertical";
}

export function Descriptions({
  items,
  columns = 1,
  bordered = false,
  orientation = "horizontal",
  className,
  ariaLabel,
}: DescriptionsProps) {
  const isVertical = orientation === "vertical";
  const columnsClass =
    columns === 3 ? styles.descriptionsCols3 : columns === 2 ? styles.descriptionsCols2 : undefined;

  return (
    <div className={cn(styles.descriptionsRoot, className)}>
      <dl
        aria-label={ariaLabel}
        className={cn(styles.descriptions, columnsClass, bordered && styles.descriptionsBordered)}
      >
        {items.map((item) => (
          <div
            className={cn(
              styles.descItem,
              isVertical && styles.descItemVertical,
              columns > 1 && item.span === 2 && styles.descItemSpan2,
            )}
            key={item.key}
          >
            <dt className={styles.descLabel}>{item.label}</dt>
            <dd className={cn(styles.descValue, item.mono && styles.descValueMono)}>
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* --- Statistic (Numeric KPI Display; Intl-formatted & tabular monospace) --- */
export type StatisticFormat = "number" | "currency" | "percent" | "date" | "none";
export type StatisticSize = "sm" | "md" | "lg";

export interface StatisticTrend {
  direction?: "up" | "down";
  label?: string;
  value: number;
}

export interface StatisticProps {
  className?: string;
  /** ISO 4217 currency code used when format="currency" (default: "JPY") */
  currency?: string;
  /** Display format; defaults to number/date/none based on the value type */
  format?: StatisticFormat;
  label: ReactNode;
  /** Fraction digit count applied to numeric formats */
  precision?: number;
  prefix?: ReactNode;
  size?: StatisticSize;
  suffix?: ReactNode;
  trend?: StatisticTrend;
  value: number | string | Date;
}

function resolveStatisticFormat(
  value: number | string | Date,
  format: StatisticFormat | undefined,
): StatisticFormat {
  if (format) {
    return format;
  }
  if (value instanceof Date) {
    return "date";
  }
  if (typeof value === "number") {
    return "number";
  }
  return "none";
}

function formatStatisticValue(
  value: number | string | Date,
  format: StatisticFormat,
  options: {
    currency: string;
    formatDate: ReturnType<typeof useI484I18n>["formatDate"];
    formatNumber: ReturnType<typeof useI484I18n>["formatNumber"];
    precision?: number;
  },
): string {
  if (format === "none") {
    return value instanceof Date ? options.formatDate(value) : String(value);
  }
  if (format === "date") {
    if (value instanceof Date) {
      return options.formatDate(value) || value.toISOString().slice(0, 10);
    }
    if (typeof value === "number") {
      return options.formatDate(value) || String(value);
    }
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return options.formatDate(parsed) || value;
    }
    return value;
  }

  const numeric =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : Number.NaN;
  if (!Number.isFinite(numeric)) {
    return value instanceof Date ? options.formatDate(value) : String(value);
  }

  const fraction =
    options.precision === undefined
      ? {}
      : {
          minimumFractionDigits: options.precision,
          maximumFractionDigits: options.precision,
        };

  if (format === "currency") {
    try {
      return options.formatNumber(numeric, {
        style: "currency",
        currency: options.currency,
        ...fraction,
      });
    } catch {
      return options.formatNumber(numeric, fraction);
    }
  }
  if (format === "percent") {
    return options.formatNumber(numeric, { style: "percent", ...fraction });
  }
  return options.formatNumber(numeric, fraction);
}

export function Statistic({
  label,
  value,
  format,
  currency = "JPY",
  precision,
  prefix,
  suffix,
  trend,
  size = "md",
  className,
}: StatisticProps) {
  const { formatNumber, formatDate, t } = useI484I18n();
  const resolvedFormat = resolveStatisticFormat(value, format);
  const formattedValue = formatStatisticValue(value, resolvedFormat, {
    currency,
    formatDate,
    formatNumber,
    precision,
  });

  let trendNode: ReactNode = null;
  if (trend) {
    const direction = trend.direction ?? (trend.value < 0 ? "down" : "up");
    const directionLabel = direction === "up" ? t("trendUp", "上昇") : t("trendDown", "下降");
    const magnitude = formatNumber(Math.abs(trend.value), { maximumFractionDigits: 1 });
    const signed = `${direction === "up" ? "+" : "-"}${magnitude}`;
    const ariaLabel = trend.label
      ? `${trend.label}: ${directionLabel} ${signed}`
      : `${directionLabel} ${signed}`;
    trendNode = (
      <span
        aria-label={ariaLabel}
        className={cn(styles.statTrend, direction === "up" ? styles.trend_up : styles.trend_down)}
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- role="img" groups the arrow glyph and signed value into one labelled trend indicator
        role="img"
      >
        {direction === "up" ? (
          <CaretUp aria-hidden="true" size={12} weight="bold" />
        ) : (
          <CaretDown aria-hidden="true" size={12} weight="bold" />
        )}
        <span aria-hidden="true" className={styles.statTrendText}>
          {trend.label ? <span className={styles.statTrendLabel}>{trend.label}</span> : null}
          {signed}
        </span>
      </span>
    );
  }

  return (
    <div className={cn(styles.stat, styles[`stat_${size}`], className)}>
      <span className={styles.statLabel}>{label}</span>
      <span className={styles.statValueRow}>
        {prefix != null ? <span className={styles.statAffix}>{prefix}</span> : null}
        <span className={styles.statValue}>{formattedValue}</span>
        {suffix != null ? <span className={styles.statAffix}>{suffix}</span> : null}
        {trendNode}
      </span>
    </div>
  );
}

/* --- Timeline (Vertical / Horizontal Event List with 1px Connector Line) --- */
export type TimelineTone = "neutral" | "success" | "warning" | "danger" | "accent";

export interface TimelineItem {
  description?: ReactNode;
  icon?: ReactNode;
  id: string;
  time?: ReactNode;
  timestamp?: Date | string | number;
  title: ReactNode;
  tone?: TimelineTone;
}

export interface TimelineProps {
  ariaLabel?: string;
  className?: string;
  items: readonly TimelineItem[];
  orientation?: "vertical" | "horizontal";
}

const TIMELINE_TIMESTAMP_OPTIONS: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
};

export function Timeline({ items, orientation = "vertical", className, ariaLabel }: TimelineProps) {
  const { formatDate } = useI484I18n();
  const isHorizontal = orientation === "horizontal";

  return (
    <ol
      aria-label={ariaLabel}
      className={cn(
        styles.timeline,
        isHorizontal ? styles.timelineHorizontal : styles.timelineVertical,
        className,
      )}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- horizontal timelines scroll and need keyboard focus
      tabIndex={isHorizontal ? 0 : undefined}
    >
      {items.map((item) => {
        const tone = item.tone ?? "neutral";
        let timeNode: ReactNode = null;
        if (item.time != null) {
          timeNode = item.time;
        } else if (item.timestamp != null) {
          timeNode =
            typeof item.timestamp === "string"
              ? item.timestamp
              : formatDate(item.timestamp, TIMELINE_TIMESTAMP_OPTIONS) || null;
        }

        return (
          <li className={styles.tlItem} key={item.id}>
            <span aria-hidden="true" className={styles.tlMarkerSlot}>
              {item.icon ? (
                <span className={styles.tlIcon} data-tone={tone}>
                  {item.icon}
                </span>
              ) : (
                <span className={styles.tlDot} data-tone={tone} />
              )}
            </span>
            <div className={styles.tlContent}>
              {timeNode != null && timeNode !== "" ? (
                <span className={styles.tlTime}>{timeNode}</span>
              ) : null}
              <span className={styles.tlTitle}>{item.title}</span>
              {item.description ? <p className={styles.tlDesc}>{item.description}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
