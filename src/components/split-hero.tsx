import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { I484AccentId } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import styles from "./split-hero.module.css";

export type SplitHeroRatio = "1-1" | "2-3" | "3-2" | "5-7" | "7-5";
export type SplitHeroBleedTone = "accent" | "ink" | "stock" | "subtle";

export interface SplitHeroProps extends HTMLAttributes<HTMLElement> {
  /** Local pigment accent applied to the hero and its bleed plane */
  accent?: I484AccentId;
  /** Which side receives the bleed tone & media pane (default: "right") */
  bleedSide?: "left" | "right";
  /** Surface tone for the bleed pane (default: "stock") */
  bleedTone?: SplitHeroBleedTone;
  /** Remove outer border & radius to span edge-to-edge */
  fullBleed?: boolean;
  /** Primary editorial lead content (title, copy, actions) */
  lead: ReactNode;
  /** Visual / art / interactive media pane */
  media: ReactNode;
  /** Optional minimum height (e.g. "360px", "52vh") */
  minHeight?: string;
  /** Column ratio matching i484-slides/split-bleed.vue (default: "5-7") */
  ratio?: SplitHeroRatio;
  /** Render crisp 1px architectural hairline between panes and outer frame (default: true) */
  ruled?: boolean;
  /** Stacking order when container collapses to 1 column (default: "natural") */
  stackOrder?: "natural" | "media-first";
}

function getRatioClass(ratio: SplitHeroRatio) {
  switch (ratio) {
    case "1-1":
      return styles.ratio11;
    case "2-3":
      return styles.ratio23;
    case "3-2":
      return styles.ratio32;
    case "5-7":
      return styles.ratio57;
    case "7-5":
      return styles.ratio75;
    default:
      return styles.ratio57;
  }
}

function getToneClass(tone: SplitHeroBleedTone) {
  switch (tone) {
    case "accent":
      return styles.toneAccent;
    case "ink":
      return styles.toneInk;
    case "stock":
      return styles.toneStock;
    case "subtle":
      return styles.toneSubtle;
    default:
      return styles.toneStock;
  }
}

export function SplitHero({
  ratio = "5-7",
  bleedSide = "right",
  bleedTone = "stock",
  accent,
  lead,
  media,
  ruled = true,
  minHeight,
  stackOrder = "natural",
  fullBleed = false,
  className,
  style,
  ...props
}: SplitHeroProps) {
  const heroStyle: CSSProperties = {
    ...style,
    ...(minHeight ? { ["--i484-hero-min-h" as string]: minHeight } : null),
  };

  const leadPane = <div className={styles.leadPane}>{lead}</div>;
  const mediaPane = (
    <div
      className={cn(
        "i484-art-slot",
        styles.mediaPane,
        getToneClass(bleedTone),
        stackOrder === "media-first" && styles.mediaFirst
      )}
    >
      {media}
    </div>
  );

  return (
    <section
      className={cn(
        styles.hero,
        ruled && styles.ruled,
        fullBleed && styles.fullBleed,
        className
      )}
      data-i484-accent={accent}
      style={heroStyle}
      {...props}
    >
      <div
        className={cn(
          styles.grid,
          getRatioClass(ratio),
          bleedSide === "left" && styles.bleedLeft
        )}
      >
        {bleedSide === "left" ? (
          <>
            {mediaPane}
            {leadPane}
          </>
        ) : (
          <>
            {leadPane}
            {mediaPane}
          </>
        )}
      </div>
    </section>
  );
}
