import { Check } from "@phosphor-icons/react";
import { AnimatePresence, m } from "motion/react";
import type { CSSProperties } from "react";
import { useId } from "react";
import {
  I484_MOTION,
  I484_SPRING_GLIDE,
  I484_VARIANTS,
} from "../tokens/motion.ts";
import type {
  I484PigmentRole,
  I484ThemeId,
  I484TintStrength,
  I484TrioPresetId,
} from "../tokens/palette.ts";
import {
  getI484AccentDef,
  getRelativeLuminance,
  I484_PALETTE,
  I484_THEMES,
  I484_TRIO_PRESETS,
  isI484AccentId,
} from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import type { I484AccentValue } from "./provider.tsx";
import { useOptionalI484Theme } from "./provider.tsx";
import styles from "./theme-controls.module.css";

const TINT_PRESETS: Array<{ id: I484TintStrength; label: string }> = [
  { id: "minimal", label: "ミニマル" },
  { id: "standard", label: "標準" },
  { id: "deep", label: "ディープ" },
  { id: "rich", label: "色画用紙" },
  { id: "full", label: "フル" },
];

function runWithViewTransition(enabled: boolean, update: () => void) {
  if (
    !enabled ||
    typeof document === "undefined" ||
    typeof window === "undefined"
  ) {
    update();
    return;
  }
  const prefersReduced =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.dataset.i484ReducedMotion === "true";
  const docWithVT = document as Document & {
    startViewTransition?: (cb: () => void) => unknown;
  };
  if (!prefersReduced && typeof docWithVT.startViewTransition === "function") {
    docWithVT.startViewTransition(update);
    return;
  }
  update();
}

/* --- PigmentPicker (24 Japanese Matte Pigments with Glide Ring + Pop Check 2-Beat) --- */
export interface PigmentPickerProps {
  /** Allow picking an arbitrary custom #RRGGBB color */
  allowCustom?: boolean;
  ariaLabel?: string;
  className?: string;
  /** Display as horizontal row or 6-column grid (default: "row") */
  layout?: "row" | "grid";
  onChange?: (
    accent: I484AccentValue,
    origin?: { clientX: number; clientY: number }
  ) => void;
  /** Optional role filter hint: puts role-recommended pigments first */
  role?: I484PigmentRole;
  value?: I484AccentValue;
}

export function PigmentPicker({
  value,
  onChange,
  layout = "row",
  role,
  allowCustom = false,
  ariaLabel = "和顔料アクセント選択",
  className,
}: PigmentPickerProps) {
  const ctx = useOptionalI484Theme();
  const ringId = useId();
  const activeAccent = value ?? ctx?.accent ?? "ai";
  const handleSelect = onChange ?? ctx?.setAccent;
  const isCustomActive = !isI484AccentId(activeAccent);
  let customBorderColor: string | undefined;
  if (isCustomActive) {
    customBorderColor =
      getRelativeLuminance(activeAccent) >= 0.42 ? "#161616" : "#ffffff";
  }

  const orderedPalette = role
    ? [
        ...I484_PALETTE.filter((s) => s.roles.includes(role)),
        ...I484_PALETTE.filter((s) => !s.roles.includes(role)),
      ]
    : I484_PALETTE;

  return (
    <fieldset
      aria-label={ariaLabel}
      className={cn(
        layout === "grid" ? styles.pigmentPickerGrid : styles.pigmentPicker,
        className
      )}
    >
      {orderedPalette.map((swatch) => {
        const active = activeAccent === swatch.id;
        const isRecommended = role ? swatch.roles.includes(role) : true;
        const chipStyle: CSSProperties = {
          ["--chip-hex" as string]: swatch.hex,
          ["--chip-ink" as string]: swatch.ink,
        };
        return (
          <button
            aria-label={`${swatch.name}（${swatch.hex}）`}
            aria-pressed={active}
            className={cn(
              styles.pigmentChip,
              !isRecommended && styles.pigmentChipMuted
            )}
            key={swatch.id}
            onClick={(e) => {
              const origin = { clientX: e.clientX, clientY: e.clientY };
              if (onChange) {
                onChange(swatch.id, origin);
              } else if (ctx) {
                ctx.startTransition(
                  "pigment",
                  () => ctx.setAccent(swatch.id),
                  origin
                );
              }
            }}
            style={chipStyle}
            title={`${swatch.name} ${swatch.hex}`}
            type="button"
          >
            {active ? (
              <m.span
                aria-hidden="true"
                className={styles.pigmentRing}
                layoutId={`pigment-ring-${ringId}`}
                transition={I484_SPRING_GLIDE}
              />
            ) : null}
            <AnimatePresence initial={false}>
              {active ? (
                <m.span
                  animate="animate"
                  aria-hidden="true"
                  className={styles.pigmentCheck}
                  exit="exit"
                  initial="initial"
                  key={`check-${swatch.id}`}
                  transition={I484_MOTION.combo.accent()}
                  variants={I484_VARIANTS.popSnap}
                >
                  <Check size={12} weight="bold" />
                </m.span>
              ) : null}
            </AnimatePresence>
          </button>
        );
      })}

      {allowCustom ? (
        <label
          className={styles.customChip}
          title={
            isCustomActive ? `カスタム ${activeAccent}` : "カスタム色を選択"
          }
        >
          <input
            aria-label="カスタムアクセントカラー"
            className={styles.customInput}
            onChange={(e) => {
              const hex = e.target.value as `#${string}`;
              if (hex.startsWith("#")) {
                handleSelect?.(hex);
              }
            }}
            type="color"
            value={isCustomActive ? activeAccent : "#255091"}
          />
          <span
            aria-hidden="true"
            className={styles.customDot}
            style={{
              backgroundColor: isCustomActive ? activeAccent : "transparent",
              borderColor: customBorderColor,
            }}
          />
          {isCustomActive ? (
            <m.span
              aria-hidden="true"
              className={styles.pigmentRing}
              layoutId={`pigment-ring-${ringId}`}
              transition={I484_SPRING_GLIDE}
            />
          ) : null}
        </label>
      ) : null}
    </fieldset>
  );
}

/* --- ThemeBar (Compact Single-Bar Theme + Pigment + Tint Controller with View Transitions) --- */
export interface ThemeBarProps {
  accent?: I484AccentValue;
  allowCustomAccent?: boolean;
  className?: string;
  onAccentChange?: (accent: I484AccentValue) => void;
  onThemeChange?: (theme: I484ThemeId) => void;
  onTintChange?: (tint: I484TintStrength) => void;
  /** Show tint density selector (default: true) */
  showTint?: boolean;
  theme?: I484ThemeId;
  tint?: I484TintStrength;
  /** Use document.startViewTransition() when supported (default: true) */
  useViewTransition?: boolean;
}

export function ThemeBar({
  theme,
  accent,
  tint,
  onThemeChange,
  onAccentChange,
  onTintChange,
  allowCustomAccent = false,
  showTint = true,
  useViewTransition = true,
  className,
}: ThemeBarProps) {
  const ctx = useOptionalI484Theme();
  const railId = useId();

  const currentTheme = theme ?? ctx?.theme ?? "light";
  const currentAccent = accent ?? ctx?.accent ?? "ai";
  const currentTint = tint ?? ctx?.tint ?? "standard";

  const applyTheme = (
    next: I484ThemeId,
    origin?: { clientX: number; clientY: number }
  ) => {
    const update = () => (onThemeChange ?? ctx?.setTheme)?.(next);
    if (useViewTransition && ctx) {
      ctx.startTransition("base", update, origin);
      return;
    }
    runWithViewTransition(useViewTransition, update);
  };

  const applyAccent = (
    next: I484AccentValue,
    origin?: { clientX: number; clientY: number }
  ) => {
    const update = () => (onAccentChange ?? ctx?.setAccent)?.(next);
    if (useViewTransition && ctx) {
      ctx.startTransition("pigment", update, origin);
      return;
    }
    runWithViewTransition(useViewTransition, update);
  };

  const applyTint = (
    next: I484TintStrength,
    origin?: { clientX: number; clientY: number }
  ) => {
    const update = () => (onTintChange ?? ctx?.setTint)?.(next);
    if (useViewTransition && ctx) {
      ctx.startTransition("tint", update, origin);
      return;
    }
    runWithViewTransition(useViewTransition, update);
  };

  return (
    <section
      aria-label="i484 テーマ・和顔料コントロール"
      className={cn(styles.themeBar, "i484-print-hide", className)}
    >
      <div className={styles.barGroup}>
        <span className={styles.barLabel}>土台</span>
        <fieldset aria-label="土台テーマ" className={styles.segmentRail}>
          {I484_THEMES.map((item) => {
            const active = currentTheme === item.id;
            return (
              <button
                aria-pressed={active}
                className={cn(
                  styles.segmentBtn,
                  active && styles.segmentBtnActive
                )}
                key={item.id}
                onClick={(e) =>
                  applyTheme(item.id, {
                    clientX: e.clientX,
                    clientY: e.clientY,
                  })
                }
                type="button"
              >
                {active ? (
                  <m.span
                    aria-hidden="true"
                    className={styles.segmentBg}
                    layoutId={`theme-rail-${railId}`}
                    transition={I484_SPRING_GLIDE}
                  />
                ) : null}
                <span className={styles.segmentLabel}>{item.name}</span>
              </button>
            );
          })}
        </fieldset>
      </div>

      <span aria-hidden="true" className={styles.barDivider} />

      <div className={styles.barGroup}>
        <span className={styles.barLabel}>和顔料</span>
        <PigmentPicker
          allowCustom={allowCustomAccent}
          onChange={applyAccent}
          value={currentAccent}
        />
      </div>

      {showTint ? (
        <>
          <span aria-hidden="true" className={styles.barDivider} />
          <div className={styles.barGroup}>
            <span className={styles.barLabel}>色寄せ</span>
            <fieldset aria-label="色寄せ濃度" className={styles.segmentRail}>
              {TINT_PRESETS.map((preset) => {
                const active = currentTint === preset.id;
                return (
                  <button
                    aria-pressed={active}
                    className={cn(
                      styles.segmentBtn,
                      active && styles.segmentBtnActive
                    )}
                    key={preset.id}
                    onClick={(e) =>
                      applyTint(preset.id, {
                        clientX: e.clientX,
                        clientY: e.clientY,
                      })
                    }
                    type="button"
                  >
                    {active ? (
                      <m.span
                        aria-hidden="true"
                        className={styles.segmentBg}
                        layoutId={`tint-rail-${railId}`}
                        transition={I484_SPRING_GLIDE}
                      />
                    ) : null}
                    <span className={styles.segmentLabel}>{preset.label}</span>
                  </button>
                );
              })}
            </fieldset>
          </div>
        </>
      ) : null}
    </section>
  );
}

/* --- TrioPicker (Official 8 3-Color Trio Presets) --- */
export interface TrioPickerProps {
  ariaLabel?: string;
  className?: string;
  onChange?: (
    presetId: I484TrioPresetId,
    origin?: { clientX: number; clientY: number }
  ) => void;
  value?: I484TrioPresetId | null;
}

export function TrioPicker({
  value,
  onChange,
  ariaLabel = "公式3色トリオ選択",
  className,
}: TrioPickerProps) {
  const ctx = useOptionalI484Theme();
  const activeTrio = value === undefined ? (ctx?.activeTrio ?? null) : value;

  return (
    <fieldset
      aria-label={ariaLabel}
      className={cn(styles.trioPicker, className)}
    >
      {I484_TRIO_PRESETS.map((preset) => {
        const active = activeTrio === preset.id;
        const gDef = getI484AccentDef(preset.ground);
        const aDef = getI484AccentDef(preset.accent);
        const sDef = getI484AccentDef(preset.spark);
        return (
          <button
            aria-pressed={active}
            className={cn(styles.trioBtn, active && styles.trioBtnActive)}
            key={preset.id}
            onClick={(e) => {
              const origin = { clientX: e.clientX, clientY: e.clientY };
              if (onChange) {
                onChange(preset.id, origin);
              } else if (ctx) {
                ctx.startTransition(
                  "pigment",
                  () => ctx.applyTrio(preset.id),
                  origin
                );
              }
            }}
            title={`${preset.name}（器:${gDef.name} / 主:${aDef.name} / 差:${sDef.name}）`}
            type="button"
          >
            <span aria-hidden="true" className={styles.trioDots}>
              <span
                className={styles.trioDot}
                style={{ backgroundColor: gDef.hex }}
              />
              <span
                className={styles.trioDot}
                style={{ backgroundColor: aDef.hex }}
              />
              <span
                className={styles.trioDot}
                style={{ backgroundColor: sDef.hex }}
              />
            </span>
            <span className={styles.trioName}>{preset.name}</span>
          </button>
        );
      })}
    </fieldset>
  );
}
