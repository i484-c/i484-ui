import { motion } from "motion/react";
import type { CSSProperties } from "react";
import { useId, useMemo } from "react";
import { I484_TRANSITION_BASE } from "../tokens/motion.ts";
import { cn } from "../utils/cn.ts";
import styles from "./art.module.css";

export type I484ArtMood = "morning" | "day" | "dusk" | "night";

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
  svg: string;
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

export function I484Art({
  svg,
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
    () => prepareI484ArtSvg(svg, safePrefix),
    [svg, safePrefix]
  );

  const frameStyle: CSSProperties = {
    ...style,
    aspectRatio,
  };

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
