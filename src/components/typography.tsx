import { ArrowUpRight } from "@phosphor-icons/react";
import type {
  AnchorHTMLAttributes,
  ComponentPropsWithoutRef,
  CSSProperties,
  ElementType,
  HTMLAttributes,
  Ref,
} from "react";
import { createElement } from "react";

import { cn } from "../utils/cn.ts";

import styles from "./typography.module.css";

/* --- Heading --- */
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
export type HeadingTone = "default" | "muted";
export type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

export interface HeadingProps extends Omit<HTMLAttributes<HTMLHeadingElement>, "color"> {
  /** Override the rendered element; non-heading tags receive role="heading" and aria-level */
  as?: ElementType;
  /** Semantic heading level (default: 2) */
  level?: HeadingLevel;
  ref?: Ref<HTMLHeadingElement>;
  /** Visual size step (default: "lg") */
  size?: HeadingSize;
  tone?: HeadingTone;
}

const HEADING_TAG: Record<HeadingLevel, HeadingTag> = {
  1: "h1",
  2: "h2",
  3: "h3",
  4: "h4",
  5: "h5",
  6: "h6",
};

const HEADING_TAG_RE = /^h[1-6]$/u;

const HEADING_SIZE_CLASS: Record<HeadingSize, string | undefined> = {
  sm: styles.headingSm,
  md: styles.headingMd,
  lg: styles.headingLg,
  xl: styles.headingXl,
  "2xl": styles.heading2xl,
  "3xl": styles.heading3xl,
};

export function Heading({
  as,
  level = 2,
  size = "lg",
  tone = "default",
  className,
  children,
  ref,
  ...rest
}: HeadingProps) {
  const Tag: ElementType = as ?? HEADING_TAG[level];
  const isHeadingTag = typeof Tag === "string" && HEADING_TAG_RE.test(Tag);
  const headingSemantics = isHeadingTag
    ? {}
    : {
        "aria-level": rest["aria-level"] ?? level,
        role: rest.role ?? "heading",
      };

  return createElement(
    Tag,
    {
      ...rest,
      ...headingSemantics,
      ref,
      className: cn(
        styles.heading,
        HEADING_SIZE_CLASS[size],
        tone === "muted" && styles.headingMuted,
        className,
      ),
    },
    children,
  );
}

/* --- Text --- */
export type TextElement = "p" | "span" | "div" | "small" | "strong" | "em" | "label";
export type TextSize = "xs" | "sm" | "md" | "lg" | "xl";
export type TextTone = "default" | "muted" | "accent" | "success" | "warning" | "danger";
export type TextWeight = "body" | "medium" | "bold";

export interface TextOwnProps {
  className?: string;
  mono?: boolean;
  /** Visual size step (default: "md") */
  size?: TextSize;
  style?: CSSProperties;
  tone?: TextTone;
  truncate?: boolean;
  weight?: TextWeight;
}

export type TextProps<C extends TextElement = "p"> = TextOwnProps & {
  as?: C;
} & Omit<ComponentPropsWithoutRef<C>, keyof TextOwnProps | "as">;

const TEXT_SIZE_CLASS: Record<TextSize, string | undefined> = {
  xs: styles.textXs,
  sm: styles.textSm,
  md: styles.textMd,
  lg: styles.textLg,
  xl: styles.textXl,
};

const TEXT_TONE_CLASS: Record<TextTone, string | undefined> = {
  default: styles.toneDefault,
  muted: styles.toneMuted,
  accent: styles.toneAccent,
  success: styles.toneSuccess,
  warning: styles.toneWarning,
  danger: styles.toneDanger,
};

const TEXT_WEIGHT_CLASS: Record<TextWeight, string | undefined> = {
  body: styles.weightBody,
  medium: styles.weightMedium,
  bold: styles.weightBold,
};

export function Text<C extends TextElement = "p">({
  as,
  size = "md",
  tone = "default",
  weight,
  mono = false,
  truncate = false,
  className,
  children,
  ...rest
}: TextProps<C>) {
  const Component: ElementType = as ?? "p";
  return createElement(
    Component,
    {
      ...rest,
      className: cn(
        styles.text,
        TEXT_SIZE_CLASS[size],
        TEXT_TONE_CLASS[tone],
        weight && TEXT_WEIGHT_CLASS[weight],
        mono && styles.mono,
        truncate && styles.truncate,
        className,
      ),
    },
    children,
  );
}

/* --- Link --- */
export type LinkTone = "accent" | "muted" | "inherit";
export type LinkUnderline = "always" | "hover" | "none";

export interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "color"> {
  /** Open in a new tab with safe rel attributes and an aria-hidden external icon */
  external?: boolean;
  href?: string;
  tone?: LinkTone;
  /** Underline behavior (default: "hover") */
  underline?: LinkUnderline;
}

const UNSAFE_HREF_RE = /^(?:javascript|data|vbscript):/iu;

function stripControlAndSpace(value: string): string {
  let compact = "";
  for (const char of value) {
    const code = char.charCodeAt(0);
    if (code > 0x20 && code !== 0x7f) {
      compact += char;
    }
  }
  return compact;
}

function sanitizeHref(href: string | undefined): string | undefined {
  if (href === undefined) {
    return undefined;
  }
  const compact = stripControlAndSpace(href);
  if (UNSAFE_HREF_RE.test(compact)) {
    return undefined;
  }
  return href;
}

const LINK_TONE_CLASS: Record<LinkTone, string | undefined> = {
  accent: styles.linkToneAccent,
  muted: styles.linkToneMuted,
  inherit: styles.linkToneInherit,
};

const LINK_UNDERLINE_CLASS: Record<LinkUnderline, string | undefined> = {
  always: styles.underlineAlways,
  hover: styles.underlineHover,
  none: styles.underlineNone,
};

export function Link({
  href,
  external = false,
  tone = "accent",
  underline = "hover",
  className,
  children,
  target,
  rel,
  ...rest
}: LinkProps) {
  const safeHref = sanitizeHref(href);
  return (
    <a
      {...rest}
      className={cn(styles.link, LINK_TONE_CLASS[tone], LINK_UNDERLINE_CLASS[underline], className)}
      href={safeHref}
      rel={external ? "noopener noreferrer" : rel}
      target={external ? "_blank" : target}
    >
      {children}
      {external ? (
        <ArrowUpRight aria-hidden="true" className={styles.externalIcon} size={14} weight="bold" />
      ) : null}
    </a>
  );
}

/* --- Code --- */
export type CodeProps = HTMLAttributes<HTMLElement>;

export function Code({ className, ...props }: CodeProps) {
  return <code className={cn(styles.code, className)} {...props} />;
}
