import { motion } from "motion/react";
import type { CSSProperties } from "react";
import { useId, useMemo } from "react";
import {
  I484_EASE_GLIDE,
  I484_SPRING_POP,
  I484_TRANSITION_BASE,
} from "../tokens/motion.ts";
import { cn } from "../utils/cn.ts";
import styles from "./art.module.css";

export type I484ArtMood = "morning" | "day" | "dusk" | "night";

export type I484ArtVariant =
  | "box-empty"
  | "search-none"
  | "inbox-zero"
  | "folder-draft"
  | "error-broken";

export interface I484ArtProps {
  /** CSS aspect-ratio (e.g. "16 / 9", "4 / 3") */
  aspectRatio?: string;
  className?: string;
  /** How the SVG fills its box (default: "cover") */
  fit?: "cover" | "contain";
  /** Accessible label for screen readers (omit for decorative art) */
  label?: string;
  /** Optional time-of-day mood passed to data-art-mood */
  mood?: I484ArtMood;
  /** Glide-in reveal on mount (default: false) */
  reveal?: boolean;
  style?: CSSProperties;
  /** Inline SVG markup string (sanitized & ID-namespaced automatically) */
  svg?: string;
  /** Built-in 1px geometric line-art illustration variant */
  variant?: I484ArtVariant;
}

const FORBIDDEN_TAG_RE =
  /<\s*(?<tag>script|foreignObject|iframe|object|embed)\b[^>]*>[\s\S]*?<\s*\/\s*\k<tag>\s*>|<\s*(?:script|foreignObject|iframe|object|embed)\b[^>]*\/\s*>/giu;
const EVENT_HANDLER_RE = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/giu;
const DANGEROUS_URI_RE =
  /(?<attr>\s(?:xlink:)?href\s*=\s*["'])\s*(?:javascript:|vbscript:|data:text\/html)[^"']*(?<quote>['"])/giu;
const ID_ATTR_RE = /\bid="(?<id>[^"]+)"/gu;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}

/**
 * Sanitize inline SVG markup and namespace all internal IDs with a unique prefix
 * so multiple identical SVGs can safely coexist in Light DOM without ID collisions.
 */
export function prepareI484ArtSvg(rawSvg: string, idPrefix: string): string {
  let clean = rawSvg
    .replace(FORBIDDEN_TAG_RE, "")
    .replace(EVENT_HANDLER_RE, "")
    .replace(DANGEROUS_URI_RE, "$<attr>#$<quote>");

  const ids = new Set<string>();
  for (const match of clean.matchAll(ID_ATTR_RE)) {
    const id = match.groups?.id;
    if (id) {
      ids.add(id);
    }
  }

  for (const id of ids) {
    const namespaced = `${idPrefix}-${id}`;
    const escaped = escapeRegex(id);
    clean = clean
      .replace(new RegExp(`\\bid="${escaped}"`, "gu"), `id="${namespaced}"`)
      .replace(new RegExp(`url\\(#${escaped}\\)`, "gu"), `url(#${namespaced})`)
      .replace(
        new RegExp(`(?<href>(?:xlink:)?href=["'])#${escaped}(?<q>["'])`, "gu"),
        `$<href>#${namespaced}$<q>`
      )
      .replace(
        new RegExp(`(?<lbl>aria-labelledby=["'][^"']*)\\b${escaped}\\b`, "gu"),
        `$<lbl>${namespaced}`
      );
  }

  return clean;
}

const POP_STYLE: CSSProperties = {
  transformBox: "fill-box",
  transformOrigin: "center",
};

function drawTransition(delay = 0) {
  return {
    duration: 0.42,
    ease: I484_EASE_GLIDE,
    delay,
  } as const;
}

const ACCENT_POP_TRANSITION = {
  ...I484_SPRING_POP,
  delay: 0.24,
} as const;

function BuiltInVariantArt({ variant }: { variant: I484ArtVariant }) {
  switch (variant) {
    case "box-empty":
      return (
        <svg
          aria-hidden="true"
          className={styles.variantSvg}
          fill="none"
          viewBox="0 0 120 90"
        >
          <motion.rect
            animate={{ opacity: 1, scale: 1 }}
            fill="var(--i484-accent)"
            height="12"
            initial={{ opacity: 0, scale: 0.6 }}
            rx="1"
            style={POP_STYLE}
            transition={ACCENT_POP_TRANSITION}
            width="12"
            x="54"
            y="14"
          />
          <motion.path
            animate={{ opacity: 1, pathLength: 1 }}
            d="M26 38H94V74H26V38Z"
            initial={{ opacity: 0, pathLength: 0 }}
            stroke="var(--i484-stock-line-strong)"
            strokeLinecap="square"
            strokeWidth="1.25"
            transition={drawTransition(0)}
          />
          <motion.path
            animate={{ opacity: 1, pathLength: 1 }}
            d="M26 38L18 26H52L60 38M94 38L102 26H68L60 38"
            initial={{ opacity: 0, pathLength: 0 }}
            stroke="var(--i484-stock-line-strong)"
            strokeLinecap="square"
            strokeWidth="1.25"
            transition={drawTransition(0.08)}
          />
          <motion.path
            animate={{ opacity: 1, pathLength: 1 }}
            d="M44 54H76"
            initial={{ opacity: 0, pathLength: 0 }}
            stroke="var(--i484-stock-muted)"
            strokeLinecap="square"
            strokeWidth="1"
            transition={drawTransition(0.16)}
          />
        </svg>
      );

    case "search-none":
      return (
        <svg
          aria-hidden="true"
          className={styles.variantSvg}
          fill="none"
          viewBox="0 0 120 90"
        >
          <motion.circle
            animate={{ opacity: 1, scale: 1 }}
            cx="54"
            cy="40"
            fill="var(--i484-accent-soft)"
            initial={{ opacity: 0, scale: 0.6 }}
            r="14"
            style={POP_STYLE}
            transition={ACCENT_POP_TRANSITION}
          />
          <motion.circle
            animate={{ opacity: 1, pathLength: 1 }}
            cx="52"
            cy="40"
            initial={{ opacity: 0, pathLength: 0 }}
            r="20"
            stroke="var(--i484-stock-line-strong)"
            strokeWidth="1.25"
            transition={drawTransition(0)}
          />
          <motion.path
            animate={{ opacity: 1, pathLength: 1 }}
            d="M67 55L86 74"
            initial={{ opacity: 0, pathLength: 0 }}
            stroke="var(--i484-stock-line-strong)"
            strokeLinecap="square"
            strokeWidth="1.5"
            transition={drawTransition(0.1)}
          />
          <motion.path
            animate={{ opacity: 1, pathLength: 1 }}
            d="M46 40H58"
            initial={{ opacity: 0, pathLength: 0 }}
            stroke="var(--i484-accent)"
            strokeLinecap="square"
            strokeWidth="1.5"
            transition={drawTransition(0.18)}
          />
        </svg>
      );

    case "inbox-zero":
      return (
        <svg
          aria-hidden="true"
          className={styles.variantSvg}
          fill="none"
          viewBox="0 0 120 90"
        >
          <motion.rect
            animate={{ opacity: 1, scale: 1 }}
            fill="var(--i484-accent)"
            height="18"
            initial={{ opacity: 0, scale: 0.6 }}
            rx="1"
            style={POP_STYLE}
            transition={ACCENT_POP_TRANSITION}
            width="18"
            x="51"
            y="14"
          />
          <motion.path
            animate={{ opacity: 1, pathLength: 1 }}
            d="M56 23L59 26L65 20"
            initial={{ opacity: 0, pathLength: 0 }}
            stroke="var(--i484-accent-ink)"
            strokeLinecap="square"
            strokeWidth="1.5"
            transition={drawTransition(0.28)}
          />
          <motion.path
            animate={{ opacity: 1, pathLength: 1 }}
            d="M22 48L32 36H88L98 48V74H22V48Z"
            initial={{ opacity: 0, pathLength: 0 }}
            stroke="var(--i484-stock-line-strong)"
            strokeLinecap="square"
            strokeWidth="1.25"
            transition={drawTransition(0)}
          />
          <motion.path
            animate={{ opacity: 1, pathLength: 1 }}
            d="M22 48H44L49 56H71L76 48H98"
            initial={{ opacity: 0, pathLength: 0 }}
            stroke="var(--i484-stock-line-strong)"
            strokeLinecap="square"
            strokeWidth="1.25"
            transition={drawTransition(0.1)}
          />
        </svg>
      );

    case "folder-draft":
      return (
        <svg
          aria-hidden="true"
          className={styles.variantSvg}
          fill="none"
          viewBox="0 0 120 90"
        >
          <motion.path
            animate={{ opacity: 1, scale: 1 }}
            d="M24 22H48L54 30H24V22Z"
            fill="var(--i484-accent)"
            initial={{ opacity: 0, scale: 0.7 }}
            style={POP_STYLE}
            transition={ACCENT_POP_TRANSITION}
          />
          <motion.path
            animate={{ opacity: 1, pathLength: 1 }}
            d="M24 22H48L54 30H96V72H24V22Z"
            initial={{ opacity: 0, pathLength: 0 }}
            stroke="var(--i484-stock-line-strong)"
            strokeLinecap="square"
            strokeWidth="1.25"
            transition={drawTransition(0)}
          />
          <motion.path
            animate={{ opacity: 1, pathLength: 1 }}
            d="M36 44H84M36 54H70"
            initial={{ opacity: 0, pathLength: 0 }}
            stroke="var(--i484-stock-muted)"
            strokeLinecap="square"
            strokeWidth="1"
            transition={drawTransition(0.12)}
          />
        </svg>
      );

    case "error-broken":
      return (
        <svg
          aria-hidden="true"
          className={styles.variantSvg}
          fill="none"
          viewBox="0 0 120 90"
        >
          <motion.rect
            animate={{ opacity: 1, scale: 1 }}
            fill="var(--i484-danger)"
            height="10"
            initial={{ opacity: 0, scale: 0.6 }}
            rx="1"
            style={POP_STYLE}
            transition={ACCENT_POP_TRANSITION}
            width="10"
            x="80"
            y="20"
          />
          <motion.path
            animate={{ opacity: 1, pathLength: 1 }}
            d="M24 20H72L60 44L70 50L56 72H24V20Z"
            initial={{ opacity: 0, pathLength: 0 }}
            stroke="var(--i484-stock-line-strong)"
            strokeLinecap="square"
            strokeWidth="1.25"
            transition={drawTransition(0)}
          />
          <motion.path
            animate={{ opacity: 1, pathLength: 1 }}
            d="M96 34V72H66L78 52L69 46L78 34H96Z"
            initial={{ opacity: 0, pathLength: 0 }}
            stroke="var(--i484-stock-line-strong)"
            strokeLinecap="square"
            strokeWidth="1.25"
            transition={drawTransition(0.1)}
          />
        </svg>
      );

    default:
      return null;
  }
}

export function I484Art({
  svg,
  variant,
  mood,
  fit = "cover",
  aspectRatio,
  reveal = false,
  label,
  className,
  style,
}: I484ArtProps) {
  const reactId = useId();
  const safePrefix = useMemo(
    () => `i484art-${reactId.replace(/[^a-zA-Z0-9_-]/gu, "")}`,
    [reactId]
  );

  const sanitizedSvg = useMemo(
    () => (svg ? prepareI484ArtSvg(svg, safePrefix) : ""),
    [svg, safePrefix]
  );

  const frameStyle: CSSProperties = {
    ...style,
    aspectRatio,
  };

  if (!svg && variant) {
    return (
      <motion.div
        animate={reveal ? { opacity: 1, y: 0 } : undefined}
        aria-hidden={label ? undefined : true}
        aria-label={label}
        className={cn(
          styles.artFrame,
          styles.artVariant,
          fit === "contain" ? styles.fitContain : styles.fitCover,
          className
        )}
        data-art-mood={mood}
        initial={reveal ? { opacity: 0, y: 6 } : false}
        role={label ? "img" : undefined}
        style={frameStyle}
        transition={reveal ? I484_TRANSITION_BASE : undefined}
      >
        <BuiltInVariantArt variant={variant} />
      </motion.div>
    );
  }

  return (
    <motion.div
      animate={reveal ? { opacity: 1, y: 0 } : undefined}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      className={cn(
        styles.artFrame,
        fit === "contain" ? styles.fitContain : styles.fitCover,
        className
      )}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: SVG is sanitized via prepareI484ArtSvg and rendered in Light DOM for CSS variable reactivity
      dangerouslySetInnerHTML={{ __html: sanitizedSvg }}
      data-art-mood={mood}
      initial={reveal ? { opacity: 0, y: 6 } : false}
      role={label ? "img" : undefined}
      style={frameStyle}
      transition={reveal ? I484_TRANSITION_BASE : undefined}
    />
  );
}
