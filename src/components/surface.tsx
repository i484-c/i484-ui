import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import type { HTMLAttributes, ReactNode, TableHTMLAttributes } from "react";
import { cn } from "../utils/cn.ts";
import styles from "./surface.module.css";

/* --- Card --- */
export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  tone?: "surface" | "bg";
}

export function Card({ tone = "surface", className, ...props }: CardProps) {
  return (
    <div
      className={cn(styles.card, tone === "bg" && styles.cardBg, className)}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(styles.cardHeader, className)} {...props} />;
}

export function CardBody({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(styles.cardBody, className)} {...props} />;
}

export function CardFooter({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(styles.cardFooter, className)} {...props} />;
}

/* --- Separator --- */
export interface SeparatorProps extends HTMLAttributes<HTMLHRElement> {
  orientation?: "horizontal" | "vertical";
}

export function Separator({
  orientation = "horizontal",
  className,
  ...props
}: SeparatorProps) {
  if (orientation === "vertical") {
    return (
      <hr
        aria-orientation="vertical"
        className={cn(styles.sepVertical, className)}
        {...props}
      />
    );
  }
  return <hr className={cn(styles.sepHorizontal, className)} {...props} />;
}

/* --- Badge --- */
export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(styles.badge, styles[`badge_${tone}`], className)}
      {...props}
    />
  );
}

/* --- Skeleton --- */
export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  height?: number | string;
  width?: number | string;
}

export function Skeleton({
  width = "100%",
  height = 16,
  className,
  style,
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(styles.skeleton, className)}
      style={{ width, height, ...style }}
      {...props}
    />
  );
}

/* --- EmptyState --- */
export interface EmptyStateProps {
  action?: ReactNode;
  description?: string;
  title: string;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className={styles.emptyState}>
      <p className={styles.emptyTitle}>{title}</p>
      {description ? <p className={styles.emptyDesc}>{description}</p> : null}
      {action ? <div className={styles.emptyAction}>{action}</div> : null}
    </div>
  );
}

/* --- Breadcrumb --- */
export interface BreadcrumbItem {
  href?: string;
  label: string;
  onClick?: () => void;
}

function renderBreadcrumbEntry(item: BreadcrumbItem, isLast: boolean) {
  if (isLast) {
    return (
      <span aria-current="page" className={styles.breadcrumbCurrent}>
        {item.label}
      </span>
    );
  }
  if (item.href) {
    return (
      <a className={styles.breadcrumbLink} href={item.href}>
        {item.label}
      </a>
    );
  }
  return (
    <button
      className={styles.breadcrumbBtn}
      onClick={item.onClick}
      type="button"
    >
      {item.label}
    </button>
  );
}

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="パンくずリスト" className={styles.breadcrumb}>
      <ol className={styles.breadcrumbList}>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li
              className={styles.breadcrumbItem}
              key={`${item.href ?? "crumb"}-${item.label}`}
            >
              {idx > 0 ? (
                <span aria-hidden="true" className={styles.breadcrumbSep}>
                  /
                </span>
              ) : null}
              {renderBreadcrumbEntry(item, isLast)}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* --- Table --- */
export function Table({
  className,
  ...props
}: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className={styles.tableWrap}>
      <table className={cn(styles.table, className)} {...props} />
    </div>
  );
}

/* --- ScrollArea (Base UI) --- */
export interface ScrollAreaProps {
  children: ReactNode;
  className?: string;
  maxHeight?: number | string;
}

export function ScrollArea({
  children,
  className,
  maxHeight = 240,
}: ScrollAreaProps) {
  return (
    <BaseScrollArea.Root className={cn(styles.scrollRoot, className)}>
      <BaseScrollArea.Viewport
        className={styles.scrollViewport}
        style={{ maxHeight }}
      >
        <BaseScrollArea.Content>{children}</BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      <BaseScrollArea.Scrollbar className={styles.scrollbar}>
        <BaseScrollArea.Thumb className={styles.scrollThumb} />
      </BaseScrollArea.Scrollbar>
    </BaseScrollArea.Root>
  );
}
