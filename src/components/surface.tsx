import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import type { CSSProperties, HTMLAttributes, ReactNode, TableHTMLAttributes } from "react";

import type { I484AccentId } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import { sanitizeHref } from "../utils/safe-url.ts";
import { useI484T } from "./i18n.tsx";

import styles from "./surface.module.css";

/* --- Card --- */
export type CardSurface = "grain" | "accent";
export type CardSurfaceFill = "tint" | "solid";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Local pigment override (freely mix any of the 24 pigments per card/section) */
  accent?: I484AccentId;
  /** Add a crisp 3px left geometric accent bar (for plain cards) */
  accentEdge?: boolean;
  elevated?: boolean;
  /** Quiet interactive hover state (border tightens + bottom-right action cell ink-wipes) */
  interactive?: boolean;
  /** Selected state (diagonal rule: top-left index cell ink-wipes to solid ink + strong border) */
  selected?: boolean;
  /** Column span inside CardDeck (2 = 2:1 wide featured plate) */
  span?: 1 | 2;
  /** Surface mode: "grain" (default white/charcoal grain) or "accent" (tinted or solid pigment) */
  surface?: CardSurface;
  /** Surface fill density when surface="accent": "tint" (default) or "solid" (matte pigment with auto contrast inversion) */
  surfaceFill?: CardSurfaceFill;
  tone?: "surface" | "bg" | "tinted";
  /** Optional View Transitions pull-out identifier (sets view-transition-name: i484-card-${id}) */
  transitionId?: string;
  /** "package" = P3 Two-Tone Tinted Stock (15% stock + 2-tier 1px diagram lines + 5% footer); "plain" = neutral surface */
  variant?: "plain" | "package";
}

export function Card({
  accent,
  surface = "grain",
  surfaceFill = "tint",
  variant = "plain",
  tone = "surface",
  accentEdge = false,
  elevated = false,
  interactive = false,
  selected = false,
  span = 1,
  transitionId,
  className,
  style,
  ...props
}: CardProps) {
  const cardStyle: CSSProperties | undefined = transitionId
    ? ({
        ...style,
        viewTransitionName: `i484-card-${transitionId}`,
        viewTransitionClass: "i484-plate",
      } as CSSProperties)
    : style;

  const isRoleSurface = surface !== "grain";
  const isSolidSurface = isRoleSurface && surfaceFill === "solid";

  return (
    <div
      className={cn(
        styles.card,
        variant === "package" && styles.cardPackage,
        variant === "plain" && tone === "bg" && styles.cardBg,
        variant === "plain" && tone === "tinted" && styles.cardTinted,
        variant === "plain" && isRoleSurface && !isSolidSurface && styles.cardSurfaceTint,
        variant === "plain" && isSolidSurface && styles.cardSurfaceSolid,
        variant === "plain" && accentEdge && styles.cardAccentEdge,
        elevated && styles.cardElevated,
        interactive && styles.cardInteractive,
        selected && styles.cardSelected,
        span === 2 && styles.cardSpan2,
        className,
      )}
      data-i484-accent={accent}
      data-i484-surface={isRoleSurface ? surface : undefined}
      data-i484-surface-fill={isSolidSurface ? "solid" : undefined}
      data-selected={selected ? "true" : undefined}
      style={cardStyle}
      {...props}
    />
  );
}

/* --- CardBand (P3 Split Top Band: Left Index Cell with symmetric clip-path selected wipe | Right Genre & Meta) --- */
export interface CardBandProps extends HTMLAttributes<HTMLDivElement> {
  /** Left square index/code cell (e.g. "01", "DB", icon) */
  index?: ReactNode;
  /** Primary genre or section label */
  label: ReactNode;
  /** Secondary right-aligned metadata (e.g. date, count) */
  meta?: ReactNode;
  /** Content shown inside the inverted top-left cell when parent Card is selected (default: "✓") */
  selectedIndex?: ReactNode;
  /** Compact 36px height (40px index cell) for media or sidebar cards */
  slim?: boolean;
}

export function CardBand({
  index,
  selectedIndex = "✓",
  label,
  meta,
  slim = false,
  className,
  ...props
}: CardBandProps) {
  return (
    <div
      className={cn(
        styles.cardBand,
        slim && styles.cardBandSlim,
        index === undefined && styles.cardBandNoCell,
        className,
      )}
      {...props}
    >
      {index === undefined ? null : (
        <div className={styles.cardBandCell}>
          <span className={styles.cardBandCellBase}>{index}</span>
          <span aria-hidden="true" className={styles.cardBandCellWipe}>
            {selectedIndex}
          </span>
        </div>
      )}
      <div className={styles.cardBandMeta}>
        <span className={styles.cardBandLabel}>{label}</span>
        {meta === undefined ? null : <span className={styles.cardBandSub}>{meta}</span>}
      </div>
    </div>
  );
}

/* --- CardSplit (2:1 wide card internal 2-column split separated by 1px auxiliary hairline) --- */
export function CardSplit({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(styles.cardSplit, className)} {...props} />;
}

/* --- CardMedia (Information-first achromatic photo frame; zero hover zoom) --- */
export function CardMedia({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(styles.cardMedia, className)} {...props} />;
}

/* --- CardWell (Recessed inner well for distinct media/data inside a grain card) --- */
export function CardWell({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(styles.cardWell, className)} {...props} />;
}

/* --- CardSpecFooter (P3 5% Lightness-Step Footer + Ink-Wipe Action Cell) --- */
export interface CardSpecFooterProps extends HTMLAttributes<HTMLDivElement> {
  /** Right action label (e.g. "OPEN →", "VIEW →"); receives ink-wipe on interactive Card hover */
  action?: ReactNode;
  /** Left metadata slot (e.g. "ITEMS: 12 件") */
  meta?: ReactNode;
}

export function CardSpecFooter({ meta, action, className, ...props }: CardSpecFooterProps) {
  return (
    <div
      className={cn(
        styles.cardSpecFooter,
        action === undefined && styles.cardSpecFooterSingle,
        className,
      )}
      {...props}
    >
      <span className={styles.cardSpecMeta}>{meta}</span>
      {action === undefined ? null : (
        <span className={styles.cardSpecAction}>
          <span className={styles.cardSpecActionBase}>{action}</span>
          <span aria-hidden="true" className={styles.cardSpecActionWipe}>
            {action}
          </span>
        </span>
      )}
    </div>
  );
}

/* --- CardDeck (Uniform parallel grid for genre-coded cards) --- */
export interface CardDeckProps extends HTMLAttributes<HTMLDivElement> {
  /** Minimum width of each card column in px (default: 280) */
  minCardWidth?: number;
}

export function CardDeck({ minCardWidth = 280, className, style, ...props }: CardDeckProps) {
  const deckStyle: CSSProperties = {
    ...style,
    ["--i484-deck-min" as string]: `${minCardWidth}px`,
  };
  return <div className={cn(styles.cardDeck, className)} style={deckStyle} {...props} />;
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(styles.cardHeader, className)} {...props} />;
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(styles.cardBody, className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(styles.cardFooter, className)} {...props} />;
}

/* --- Separator --- */
export interface SeparatorProps extends HTMLAttributes<HTMLHRElement> {
  orientation?: "horizontal" | "vertical";
}

export function Separator({ orientation = "horizontal", className, ...props }: SeparatorProps) {
  if (orientation === "vertical") {
    return (
      <hr aria-orientation="vertical" className={cn(styles.sepVertical, className)} {...props} />
    );
  }
  return <hr className={cn(styles.sepHorizontal, className)} {...props} />;
}

/* --- Badge --- */
export type BadgeTone = "neutral" | "soft" | "accent" | "success" | "warning" | "danger";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Optional local semantic genre color for standalone badges */
  accent?: I484AccentId;
  /** Show a crisp 6px geometric square marker (defaults to true for semantic status tones) */
  dot?: boolean;
  tone?: BadgeTone;
}

export function Badge({
  accent,
  tone = "neutral",
  dot,
  className,
  children,
  ...props
}: BadgeProps) {
  const isSemantic = tone === "success" || tone === "warning" || tone === "danger";
  const showDot = dot ?? isSemantic;

  return (
    <span
      className={cn(styles.badge, styles[`badge_${tone}`], className)}
      data-i484-accent={accent}
      {...props}
    >
      {showDot ? <span aria-hidden="true" className={styles.badgeDot} /> : null}
      {children}
    </span>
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

/* --- CardSkeleton (P3 silhouette skeleton with zero layout shift) --- */
export interface CardSkeletonProps {
  accent?: I484AccentId;
  className?: string;
  slim?: boolean;
}

export function CardSkeleton({ accent, slim = false, className }: CardSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(styles.card, styles.cardPackage, styles.cardSkeleton, className)}
      data-i484-accent={accent}
    >
      <div className={cn(styles.cardBand, slim && styles.cardBandSlim, styles.cardSkelBand)}>
        <div className={cn(styles.cardBandCell, styles.cardSkelCell)} />
        <div className={styles.cardBandMeta}>
          <Skeleton height={12} width="42%" />
          <Skeleton height={10} width="24%" />
        </div>
      </div>
      <div className={styles.cardBody}>
        <Skeleton height={18} width="78%" />
        <Skeleton height={13} width="100%" />
        <Skeleton height={13} width="64%" />
      </div>
      <div className={styles.cardSpecFooter}>
        <span className={styles.cardSpecMeta}>
          <Skeleton height={10} width={72} />
        </span>
        <span className={styles.cardSpecAction}>
          <Skeleton height={10} width={44} />
        </span>
      </div>
    </div>
  );
}

/* --- EmptyState (P3 Dashed Package Spec) --- */
export interface EmptyStateProps {
  accent?: I484AccentId;
  action?: ReactNode;
  /** Optional SVG art slot (e.g. <I484Art />) */
  art?: ReactNode;
  bandLabel?: string;
  description?: string;
  title: string;
}

export function EmptyState({
  accent,
  art,
  bandLabel = "EMPTY / 00",
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className={styles.emptyState} data-i484-accent={accent}>
      <div className={styles.emptyBand}>
        <span className={styles.emptyBandCell}>00</span>
        <span className={styles.emptyBandLabel}>{bandLabel}</span>
      </div>
      <div className={styles.emptyBody}>
        {art ? <div className={styles.emptyArt}>{art}</div> : null}
        <p className={styles.emptyTitle}>{title}</p>
        {description ? <p className={styles.emptyDesc}>{description}</p> : null}
        {action ? <div className={styles.emptyAction}>{action}</div> : null}
      </div>
    </div>
  );
}

/* --- Breadcrumb --- */
export interface BreadcrumbItem {
  href?: string;
  label: string;
  onClick?: () => void;
}

export interface BreadcrumbProps {
  /** Accessible name for the navigation landmark. */
  ariaLabel?: string;
  className?: string;
  items: BreadcrumbItem[];
}

function renderBreadcrumbEntry(item: BreadcrumbItem, isLast: boolean) {
  if (isLast) {
    return (
      <span aria-current="page" className={styles.breadcrumbCurrent}>
        {item.label}
      </span>
    );
  }
  const safeHref = sanitizeHref(item.href);
  if (safeHref !== undefined) {
    return (
      <a className={styles.breadcrumbLink} href={safeHref}>
        {item.label}
      </a>
    );
  }
  if (item.onClick) {
    return (
      <button className={styles.breadcrumbBtn} onClick={item.onClick} type="button">
        {item.label}
      </button>
    );
  }
  return <span className={styles.breadcrumbCurrent}>{item.label}</span>;
}

export function Breadcrumb({ items, ariaLabel, className }: BreadcrumbProps) {
  const t = useI484T();
  return (
    <nav
      aria-label={ariaLabel ?? t("breadcrumb", "パンくずリスト")}
      className={cn(styles.breadcrumb, className)}
    >
      <ol className={styles.breadcrumbList}>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li className={styles.breadcrumbItem} key={`${item.href ?? "crumb"}-${item.label}`}>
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
export function Table({ className, ...props }: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className={styles.tableWrap}>
      <div className={styles.tableScroller}>
        <table className={cn(styles.table, className)} {...props} />
      </div>
    </div>
  );
}

/* --- ScrollArea (Base UI) --- */
export interface ScrollAreaProps {
  children: ReactNode;
  className?: string;
  maxHeight?: number | string;
}

export function ScrollArea({ children, className, maxHeight = 240 }: ScrollAreaProps) {
  return (
    <BaseScrollArea.Root className={cn(styles.scrollRoot, className)}>
      <BaseScrollArea.Viewport className={styles.scrollViewport} style={{ maxHeight }}>
        <BaseScrollArea.Content>{children}</BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      <BaseScrollArea.Scrollbar className={styles.scrollbar}>
        <BaseScrollArea.Thumb className={styles.scrollThumb} />
      </BaseScrollArea.Scrollbar>
    </BaseScrollArea.Root>
  );
}
