import { domMax, LazyMotion, MotionConfig } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import type {
  I484AccentId,
  I484ThemeId,
  I484TintStrength,
  I484TrioPresetId,
} from "../tokens/palette.ts";
import {
  findMatchingI484Trio,
  getI484TrioPreset,
  getRelativeLuminance,
  isI484AccentId,
} from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export type I484AccentValue = I484AccentId | `#${string}`;
export type I484TransitionKind = "pigment" | "base" | "tint";

export interface I484TransitionOrigin {
  clientX: number;
  clientY: number;
}

export interface I484ThemeContextValue {
  accent: I484AccentValue;
  /** Derived preset ID when (ground, accent, spark) matches an official Trio; null otherwise */
  activeTrio: I484TrioPresetId | null;
  /** Apply an official 3-color Trio preset atomically to (ground, accent, spark) */
  applyTrio: (presetId: I484TrioPresetId) => void;
  /** Ground pigment (space/syrup/well). Defaults to `accent` in single-color mode. */
  ground: I484AccentValue;
  reducedMotion: boolean;
  setAccent: (accent: I484AccentValue) => void;
  setGround: (ground: I484AccentValue) => void;
  setReducedMotion: (reduced: boolean) => void;
  setSpark: (spark: I484AccentValue) => void;
  setTheme: (theme: I484ThemeId) => void;
  setTint: (tint: I484TintStrength) => void;
  /** Spark pigment (attention badges, highlights, art focal). Defaults to `accent`. */
  spark: I484AccentValue;
  startTransition: (
    kind: I484TransitionKind,
    updater: () => void,
    origin?: I484TransitionOrigin
  ) => void;
  theme: I484ThemeId;
  tint: I484TintStrength;
}

const I484ThemeContext = createContext<I484ThemeContextValue | null>(null);

export function useI484Theme(): I484ThemeContextValue {
  const ctx = useContext(I484ThemeContext);
  if (!ctx) {
    throw new Error("useI484Theme must be used within <I484Provider>");
  }
  return ctx;
}

export function useOptionalI484Theme(): I484ThemeContextValue | null {
  return useContext(I484ThemeContext);
}

export interface I484ProviderProps {
  /** Controlled 24 Matte Pigment preset id (e.g. "ai", "fukamidori", "shu") or custom #RRGGBB hex */
  accent?: I484AccentValue;
  children: ReactNode;
  className?: string;
  /** Uncontrolled initial accent (default: "ai", or expanded from defaultTrio) */
  defaultAccent?: I484AccentValue;
  /** Uncontrolled initial ground pigment (defaults to accent when omitted) */
  defaultGround?: I484AccentValue;
  /** Uncontrolled initial spark pigment (defaults to accent when omitted) */
  defaultSpark?: I484AccentValue;
  /** Uncontrolled initial theme (default: "light") */
  defaultTheme?: I484ThemeId;
  /** Uncontrolled initial tint density (default: "standard") */
  defaultTint?: I484TintStrength;
  /** Uncontrolled initial 3-color Trio preset */
  defaultTrio?: I484TrioPresetId;
  /** Controlled ground pigment (overrides trio.ground when both are provided) */
  ground?: I484AccentValue;
  onAccentChange?: (accent: I484AccentValue) => void;
  onGroundChange?: (ground: I484AccentValue) => void;
  onReducedMotionChange?: (reduced: boolean) => void;
  onSparkChange?: (spark: I484AccentValue) => void;
  onThemeChange?: (theme: I484ThemeId) => void;
  onTintChange?: (tint: I484TintStrength) => void;
  /** Optional print mode ("paper-safe" forces light theme during printing) */
  printMode?: "default" | "paper-safe";
  /** Force reduced motion across CSS tokens & Motion components (default: false -> respects OS preference) */
  reducedMotion?: boolean;
  /** Controlled spark pigment (overrides trio.spark when both are provided) */
  spark?: I484AccentValue;
  style?: CSSProperties;
  /** Mirror theme/ground/accent/spark/tint onto <html> so portaled Dialog/Popover/Select inherit tokens (default: true) */
  syncDocument?: boolean;
  /** Controlled base theme preset: light | dark */
  theme?: I484ThemeId;
  /** Controlled OKLCH tint density: minimal | standard | deep */
  tint?: I484TintStrength;
  /** Controlled 3-color Trio preset (expanded into ground/accent/spark; individual props win) */
  trio?: I484TrioPresetId;
}

type CustomRoleMetrics = {
  highLightness: boolean;
  ink: "#FFFFFF" | "#161616";
} | null;

function getCustomRoleMetrics(value: I484AccentValue): CustomRoleMetrics {
  if (isI484AccentId(value) || !value.startsWith("#")) {
    return null;
  }
  const lum = getRelativeLuminance(value);
  const ink: "#FFFFFF" | "#161616" = lum >= 0.197 ? "#161616" : "#FFFFFF";
  return {
    highLightness: ink === "#161616",
    ink,
  };
}

function applyCustomRoleVars(
  vars: Record<string, string>,
  role: "accent" | "ground" | "spark",
  value: I484AccentValue,
  metrics: CustomRoleMetrics
): void {
  if (!metrics) {
    return;
  }
  vars[`--_i484-${role}-src`] = value;
  vars[`--_i484-${role}-ink-src`] = metrics.ink;
  vars[`--_i484-${role}-hl`] = metrics.highLightness ? "1" : "0";
}

function syncRoleToRoot(
  root: HTMLElement,
  role: "accent" | "ground" | "spark",
  datasetKey: "i484Accent" | "i484Ground" | "i484Spark",
  value: I484AccentValue | undefined,
  isPreset: boolean,
  metrics: CustomRoleMetrics
): void {
  const srcVar = `--_i484-${role}-src`;
  const inkVar = `--_i484-${role}-ink-src`;
  const hlVar = `--_i484-${role}-hl`;

  if (value === undefined) {
    delete root.dataset[datasetKey];
    root.style.removeProperty(srcVar);
    root.style.removeProperty(inkVar);
    root.style.removeProperty(hlVar);
    return;
  }

  if (isPreset) {
    root.dataset[datasetKey] = value;
    if (role === "accent") {
      delete root.dataset.i484HighLightness;
    }
    root.style.removeProperty(srcVar);
    root.style.removeProperty(inkVar);
    root.style.removeProperty(hlVar);
    return;
  }

  delete root.dataset[datasetKey];
  if (!metrics) {
    return;
  }
  if (role === "accent") {
    if (metrics.highLightness) {
      root.dataset.i484HighLightness = "true";
    } else {
      delete root.dataset.i484HighLightness;
    }
  }
  root.style.setProperty(srcVar, value);
  root.style.setProperty(inkVar, metrics.ink);
  root.style.setProperty(hlVar, metrics.highLightness ? "1" : "0");
}

function runRootTransition(
  kind: I484TransitionKind,
  updater: () => void,
  reducedMotion: boolean,
  soakTimerRef: { current: number | null },
  origin?: I484TransitionOrigin
): void {
  if (typeof document === "undefined" || typeof window === "undefined") {
    updater();
    return;
  }
  const root = document.documentElement;
  const prefersReduced =
    reducedMotion ||
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
    root.dataset.i484ReducedMotion === "true";

  if (prefersReduced) {
    updater();
    return;
  }

  if (soakTimerRef.current !== null) {
    window.clearTimeout(soakTimerRef.current);
    soakTimerRef.current = null;
  }
  if (kind === "base") {
    delete root.dataset.i484Soaking;
  } else {
    root.dataset.i484Soaking = "true";
    soakTimerRef.current = window.setTimeout(() => {
      delete root.dataset.i484Soaking;
      soakTimerRef.current = null;
    }, 400);
  }

  const docWithVT = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };
  if (typeof docWithVT.startViewTransition !== "function") {
    updater();
    return;
  }

  const vx = origin ? origin.clientX : window.innerWidth / 2;
  const vy = origin ? origin.clientY : window.innerHeight / 2;
  const maxR = Math.hypot(
    Math.max(vx, window.innerWidth - vx),
    Math.max(vy, window.innerHeight - vy)
  );
  root.style.setProperty("--i484-vt-x", `${Math.round(vx)}px`);
  root.style.setProperty("--i484-vt-y", `${Math.round(vy)}px`);
  root.style.setProperty("--i484-vt-r", `${Math.ceil(maxR)}px`);
  root.dataset.i484Transition = kind;

  const transition = docWithVT.startViewTransition(() => {
    flushSync(updater);
  });
  transition?.finished.finally(() => {
    delete root.dataset.i484Transition;
  });
}

function buildLocalScopeProps(params: {
  accent: I484AccentValue;
  customAccent: CustomRoleMetrics;
  customStyle: CSSProperties;
  ground: I484AccentValue;
  isAccentPreset: boolean;
  isGroundPreset: boolean;
  isSparkPreset: boolean;
  printMode: "default" | "paper-safe";
  reducedMotion: boolean;
  spark: I484AccentValue;
  syncDocument: boolean;
  theme: I484ThemeId;
  tint: I484TintStrength;
}) {
  if (params.syncDocument) {
    return {};
  }
  return {
    "data-i484-accent": params.isAccentPreset ? params.accent : undefined,
    "data-i484-ground": params.isGroundPreset ? params.ground : undefined,
    "data-i484-high-lightness": params.customAccent?.highLightness
      ? "true"
      : undefined,
    "data-i484-print":
      params.printMode === "paper-safe" ? "paper-safe" : undefined,
    "data-i484-reduced-motion": params.reducedMotion ? "true" : undefined,
    "data-i484-spark": params.isSparkPreset ? params.spark : undefined,
    "data-i484-theme": params.theme,
    "data-i484-tint": params.tint,
    style: params.customStyle,
  };
}

export function I484Provider({
  theme: controlledTheme,
  accent: controlledAccent,
  ground: controlledGround,
  spark: controlledSpark,
  trio: controlledTrio,
  tint: controlledTint,
  reducedMotion: controlledReducedMotion,
  defaultTheme = "light",
  defaultAccent,
  defaultGround,
  defaultSpark,
  defaultTrio,
  defaultTint = "standard",
  onThemeChange,
  onAccentChange,
  onGroundChange,
  onSparkChange,
  onTintChange,
  onReducedMotionChange,
  printMode = "default",
  syncDocument = true,
  className,
  style,
  children,
}: I484ProviderProps) {
  const initialTrio = defaultTrio ? getI484TrioPreset(defaultTrio) : null;
  const initialAccent: I484AccentValue =
    defaultAccent ?? initialTrio?.accent ?? "ai";

  const [internalTheme, setInternalTheme] = useState<I484ThemeId>(defaultTheme);
  const [internalAccent, setInternalAccent] =
    useState<I484AccentValue>(initialAccent);
  const [internalGround, setInternalGround] = useState<
    I484AccentValue | undefined
  >(defaultGround ?? initialTrio?.ground);
  const [internalSpark, setInternalSpark] = useState<
    I484AccentValue | undefined
  >(defaultSpark ?? initialTrio?.spark);
  const [internalTint, setInternalTint] =
    useState<I484TintStrength>(defaultTint);
  const [internalReducedMotion, setInternalReducedMotion] = useState(false);
  const soakTimerRef = useRef<number | null>(null);

  const controlledTrioDef = controlledTrio
    ? getI484TrioPreset(controlledTrio)
    : null;

  // Resolution priority: individual prop > trio expansion > single-color fallback (accent) > default ("ai")
  const theme = controlledTheme ?? internalTheme;
  const accent: I484AccentValue =
    controlledAccent ?? controlledTrioDef?.accent ?? internalAccent;
  const explicitGround: I484AccentValue | undefined =
    controlledGround ?? controlledTrioDef?.ground ?? internalGround;
  const explicitSpark: I484AccentValue | undefined =
    controlledSpark ?? controlledTrioDef?.spark ?? internalSpark;

  const ground: I484AccentValue = explicitGround ?? accent;
  const spark: I484AccentValue = explicitSpark ?? accent;
  const tint = controlledTint ?? internalTint;
  const reducedMotion = controlledReducedMotion ?? internalReducedMotion;

  const activeTrio = useMemo<I484TrioPresetId | null>(() => {
    const match = findMatchingI484Trio(ground, accent, spark);
    return match ? match.id : null;
  }, [ground, accent, spark]);

  const setTheme = useCallback(
    (next: I484ThemeId) => {
      if (controlledTheme === undefined) {
        setInternalTheme(next);
      }
      onThemeChange?.(next);
    },
    [controlledTheme, onThemeChange]
  );

  const setAccent = useCallback(
    (next: I484AccentValue) => {
      if (controlledAccent === undefined) {
        setInternalAccent(next);
      }
      onAccentChange?.(next);
    },
    [controlledAccent, onAccentChange]
  );

  const setGround = useCallback(
    (next: I484AccentValue) => {
      if (controlledGround === undefined) {
        setInternalGround(next);
      }
      onGroundChange?.(next);
    },
    [controlledGround, onGroundChange]
  );

  const setSpark = useCallback(
    (next: I484AccentValue) => {
      if (controlledSpark === undefined) {
        setInternalSpark(next);
      }
      onSparkChange?.(next);
    },
    [controlledSpark, onSparkChange]
  );

  const applyTrio = useCallback(
    (presetId: I484TrioPresetId) => {
      const preset = getI484TrioPreset(presetId);
      if (controlledGround === undefined) {
        setInternalGround(preset.ground);
      }
      if (controlledAccent === undefined) {
        setInternalAccent(preset.accent);
      }
      if (controlledSpark === undefined) {
        setInternalSpark(preset.spark);
      }
      onGroundChange?.(preset.ground);
      onAccentChange?.(preset.accent);
      onSparkChange?.(preset.spark);
    },
    [
      controlledGround,
      controlledAccent,
      controlledSpark,
      onGroundChange,
      onAccentChange,
      onSparkChange,
    ]
  );

  const setTint = useCallback(
    (next: I484TintStrength) => {
      if (controlledTint === undefined) {
        setInternalTint(next);
      }
      onTintChange?.(next);
    },
    [controlledTint, onTintChange]
  );

  const setReducedMotion = useCallback(
    (next: boolean) => {
      if (controlledReducedMotion === undefined) {
        setInternalReducedMotion(next);
      }
      onReducedMotionChange?.(next);
    },
    [controlledReducedMotion, onReducedMotionChange]
  );

  const startTransition = useCallback(
    (
      kind: I484TransitionKind,
      updater: () => void,
      origin?: I484TransitionOrigin
    ) => {
      runRootTransition(kind, updater, reducedMotion, soakTimerRef, origin);
    },
    [reducedMotion]
  );

  const isAccentPreset = isI484AccentId(accent);
  const hasExplicitGround = explicitGround !== undefined;
  const hasExplicitSpark = explicitSpark !== undefined;
  const isGroundPreset = hasExplicitGround && isI484AccentId(ground);
  const isSparkPreset = hasExplicitSpark && isI484AccentId(spark);

  const customAccent = getCustomRoleMetrics(accent);
  const customGround = hasExplicitGround ? getCustomRoleMetrics(ground) : null;
  const customSpark = hasExplicitSpark ? getCustomRoleMetrics(spark) : null;

  const customStyle: CSSProperties = { ...style };
  const customVars = customStyle as Record<string, string>;
  applyCustomRoleVars(customVars, "accent", accent, customAccent);
  applyCustomRoleVars(customVars, "ground", ground, customGround);
  applyCustomRoleVars(customVars, "spark", spark, customSpark);

  useIsomorphicLayoutEffect(() => {
    if (!syncDocument || typeof document === "undefined") {
      return;
    }
    const root = document.documentElement;
    root.dataset.i484Theme = theme;
    root.dataset.i484Tint = tint;

    if (printMode === "paper-safe") {
      root.dataset.i484Print = "paper-safe";
    } else {
      delete root.dataset.i484Print;
    }
    if (reducedMotion) {
      root.dataset.i484ReducedMotion = "true";
    } else {
      delete root.dataset.i484ReducedMotion;
    }

    syncRoleToRoot(
      root,
      "accent",
      "i484Accent",
      accent,
      isAccentPreset,
      customAccent
    );
    syncRoleToRoot(
      root,
      "ground",
      "i484Ground",
      hasExplicitGround ? ground : undefined,
      isGroundPreset,
      customGround
    );
    syncRoleToRoot(
      root,
      "spark",
      "i484Spark",
      hasExplicitSpark ? spark : undefined,
      isSparkPreset,
      customSpark
    );
  }, [
    syncDocument,
    theme,
    accent,
    ground,
    spark,
    tint,
    printMode,
    reducedMotion,
    isAccentPreset,
    hasExplicitGround,
    hasExplicitSpark,
    isGroundPreset,
    isSparkPreset,
    customAccent,
    customGround,
    customSpark,
  ]);

  const contextValue = useMemo<I484ThemeContextValue>(
    () => ({
      theme,
      accent,
      ground,
      spark,
      activeTrio,
      tint,
      reducedMotion,
      setTheme,
      setAccent,
      setGround,
      setSpark,
      applyTrio,
      setTint,
      setReducedMotion,
      startTransition,
    }),
    [
      theme,
      accent,
      ground,
      spark,
      activeTrio,
      tint,
      reducedMotion,
      setTheme,
      setAccent,
      setGround,
      setSpark,
      applyTrio,
      setTint,
      setReducedMotion,
      startTransition,
    ]
  );

  const localScopeProps = buildLocalScopeProps({
    syncDocument,
    theme,
    tint,
    accent,
    ground,
    spark,
    isAccentPreset,
    isGroundPreset,
    isSparkPreset,
    customAccent,
    printMode,
    reducedMotion,
    customStyle,
  });

  return (
    <I484ThemeContext.Provider value={contextValue}>
      <LazyMotion features={domMax}>
        <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>
          <div className={cn("i484-root", className)} {...localScopeProps}>
            {children}
          </div>
        </MotionConfig>
      </LazyMotion>
    </I484ThemeContext.Provider>
  );
}
