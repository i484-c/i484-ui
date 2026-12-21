import type { ComponentPropsWithoutRef, CSSProperties, ElementType } from "react";
import { createElement } from "react";

import { cn } from "../utils/cn.ts";

import styles from "./layout.module.css";

type PolymorphicProps<C extends ElementType, OwnProps> = OwnProps & {
  as?: C;
} & Omit<ComponentPropsWithoutRef<C>, keyof OwnProps | "as">;

/* --- Container --- */
export type ContainerSize = "sm" | "md" | "lg" | "xl" | "full";

export interface ContainerOwnProps {
  className?: string;
  /** Horizontal gutter padding (default: true) */
  padding?: boolean;
  /** Max-width step; "xl" uses --i484-container-max (default: "lg") */
  size?: ContainerSize;
  style?: CSSProperties;
}

export type ContainerProps<C extends ElementType = "div"> = PolymorphicProps<C, ContainerOwnProps>;

const CONTAINER_SIZE_CLASS: Record<ContainerSize, string | undefined> = {
  sm: styles.containerSm,
  md: styles.containerMd,
  lg: styles.containerLg,
  xl: styles.containerXl,
  full: styles.containerFull,
};

export function Container<C extends ElementType = "div">({
  as,
  size = "lg",
  padding = true,
  className,
  style,
  children,
  ...rest
}: ContainerProps<C>) {
  const Component: ElementType = as ?? "div";
  return createElement(
    Component,
    {
      ...rest,
      className: cn(
        styles.container,
        CONTAINER_SIZE_CLASS[size],
        padding && styles.padding,
        className,
      ),
      style,
    },
    children,
  );
}

/* --- Stack / HStack / VStack --- */
export type StackDirection = "row" | "column" | "row-reverse" | "column-reverse";
export type StackGap = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 8;
export type StackAlign = "start" | "center" | "end" | "stretch" | "baseline";
export type StackJustify = "start" | "center" | "end" | "between" | "around";

export interface StackOwnProps {
  align?: StackAlign;
  className?: string;
  /** Flex direction (default: "column") */
  direction?: StackDirection;
  /** Spacing step mapped to --i484-space-* (default: 4) */
  gap?: StackGap;
  justify?: StackJustify;
  style?: CSSProperties;
  /** Allow children to wrap onto multiple lines */
  wrap?: boolean;
}

export type StackProps<C extends ElementType = "div"> = PolymorphicProps<C, StackOwnProps>;

const STACK_GAP_VALUE: Record<StackGap, string> = {
  0: "0px",
  1: "var(--i484-space-1)",
  2: "var(--i484-space-2)",
  3: "var(--i484-space-3)",
  4: "var(--i484-space-4)",
  5: "var(--i484-space-5)",
  6: "var(--i484-space-6)",
  8: "var(--i484-space-8)",
};

const STACK_DIRECTION_CLASS: Record<StackDirection, string | undefined> = {
  row: styles.directionRow,
  column: styles.directionColumn,
  "row-reverse": styles.directionRowReverse,
  "column-reverse": styles.directionColumnReverse,
};

const STACK_ALIGN_CLASS: Record<StackAlign, string | undefined> = {
  start: styles.alignStart,
  center: styles.alignCenter,
  end: styles.alignEnd,
  stretch: styles.alignStretch,
  baseline: styles.alignBaseline,
};

const STACK_JUSTIFY_CLASS: Record<StackJustify, string | undefined> = {
  start: styles.justifyStart,
  center: styles.justifyCenter,
  end: styles.justifyEnd,
  between: styles.justifyBetween,
  around: styles.justifyAround,
};

function gapStyle(gap: StackGap): string {
  return STACK_GAP_VALUE[gap];
}

export function Stack<C extends ElementType = "div">({
  as,
  direction = "column",
  gap = 4,
  align,
  justify,
  wrap = false,
  className,
  style,
  children,
  ...rest
}: StackProps<C>) {
  const Component: ElementType = as ?? "div";
  const stackStyle = {
    ...style,
    "--i484-stack-gap": gapStyle(gap),
  } as CSSProperties;

  return createElement(
    Component,
    {
      ...rest,
      className: cn(
        styles.stack,
        STACK_DIRECTION_CLASS[direction],
        align && STACK_ALIGN_CLASS[align],
        justify && STACK_JUSTIFY_CLASS[justify],
        wrap && styles.wrap,
        className,
      ),
      style: stackStyle,
    },
    children,
  );
}

type DirectionlessStackProps<C extends ElementType> = Omit<StackOwnProps, "direction"> & {
  as?: C;
} & Omit<ComponentPropsWithoutRef<C>, keyof StackOwnProps | "as">;

export type HStackProps<C extends ElementType = "div"> = DirectionlessStackProps<C>;

export function HStack<C extends ElementType = "div">(props: HStackProps<C>) {
  return <Stack<C> direction="row" {...props} />;
}

export type VStackProps<C extends ElementType = "div"> = DirectionlessStackProps<C>;

export function VStack<C extends ElementType = "div">(props: VStackProps<C>) {
  return <Stack<C> direction="column" {...props} />;
}

/* --- Grid --- */
export type GridGap = StackGap;

export interface GridOwnProps {
  className?: string;
  /** Fixed column count (repeat count) or raw CSS grid-template-columns (default: 1 column) */
  columns?: number | string;
  /** Spacing step mapped to --i484-space-* (default: 4) */
  gap?: GridGap;
  /** Responsive auto-fit minmax item width (number = px); takes precedence over columns */
  minItemWidth?: number | string;
  style?: CSSProperties;
}

export type GridProps<C extends ElementType = "div"> = PolymorphicProps<C, GridOwnProps>;

function toCssLength(value: number | string): string {
  return typeof value === "number" ? `${value}px` : value;
}

function resolveGridColumns(
  columns: number | string | undefined,
  minItemWidth: number | string | undefined,
): string | undefined {
  if (minItemWidth !== undefined) {
    return `repeat(auto-fit, minmax(min(${toCssLength(minItemWidth)}, 100%), 1fr))`;
  }
  if (columns === undefined) {
    return undefined;
  }
  if (typeof columns === "number") {
    const count = Number.isFinite(columns) ? Math.max(1, Math.floor(columns)) : 1;
    return `repeat(${count}, minmax(0, 1fr))`;
  }
  return columns;
}

export function Grid<C extends ElementType = "div">({
  as,
  columns,
  minItemWidth,
  gap = 4,
  className,
  style,
  children,
  ...rest
}: GridProps<C>) {
  const Component: ElementType = as ?? "div";
  const resolvedColumns = resolveGridColumns(columns, minItemWidth);
  const gridStyle = {
    ...style,
    "--i484-grid-gap": gapStyle(gap),
    ...(resolvedColumns !== undefined ? { "--i484-grid-columns": resolvedColumns } : {}),
  } as CSSProperties;

  return createElement(
    Component,
    {
      ...rest,
      className: cn(styles.grid, className),
      style: gridStyle,
    },
    children,
  );
}

/* --- VisuallyHidden --- */
export interface VisuallyHiddenOwnProps {
  className?: string;
  style?: CSSProperties;
}

export type VisuallyHiddenProps<C extends ElementType = "span"> = PolymorphicProps<
  C,
  VisuallyHiddenOwnProps
>;

export function VisuallyHidden<C extends ElementType = "span">({
  as,
  className,
  children,
  ...rest
}: VisuallyHiddenProps<C>) {
  const Component: ElementType = as ?? "span";
  return createElement(
    Component,
    {
      ...rest,
      className: cn(styles.visuallyHidden, className),
    },
    children,
  );
}
