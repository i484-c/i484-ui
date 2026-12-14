import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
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
} from "../tokens/palette.ts";
import { getRelativeLuminance, isI484AccentId } from "../tokens/palette.ts";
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
  reducedMotion: boolean;
  setAccent: (accent: I484AccentValue) => void;
  setReducedMotion: (reduced: boolean) => void;
  setTheme: (theme: I484ThemeId) => void;
  setTint: (tint: I484TintStrength) => void;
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
  /** Controlled 12 Matte Pigment preset id (e.g. "ai", "fukamidori", "shu") or custom #RRGGBB hex */
  accent?: I484AccentValue;
  children: ReactNode;
  className?: string;
  /** Uncontrolled initial accent (default: "ai") */
  defaultAccent?: I484AccentValue;
  /** Uncontrolled initial theme (default: "light") */
  defaultTheme?: I484ThemeId;
  /** Uncontrolled initial tint density (default: "standard") */
  defaultTint?: I484TintStrength;
  onAccentChange?: (accent: I484AccentValue) => void;
  onReducedMotionChange?: (reduced: boolean) => void;
  onThemeChange?: (theme: I484ThemeId) => void;
  onTintChange?: (tint: I484TintStrength) => void;
  /** Optional print mode ("paper-safe" forces light theme during printing) */
  printMode?: "default" | "paper-safe";
  /** Force reduced motion across CSS tokens & Motion components (default: false -> respects OS preference) */
  reducedMotion?: boolean;
  style?: CSSProperties;
  /** Mirror theme/accent/tint onto <html> so portaled Dialog/Popover/Select inherit tokens (default: true) */
  syncDocument?: boolean;
  /** Controlled base theme preset: light | paper | dark */
  theme?: I484ThemeId;
  /** Controlled OKLCH tint density: minimal | standard | deep */
  tint?: I484TintStrength;
}

export function I484Provider({
  theme: controlledTheme,
  accent: controlledAccent,
  tint: controlledTint,
  reducedMotion: controlledReducedMotion,
  defaultTheme = "light",
  defaultAccent = "ai",
  defaultTint = "standard",
  onThemeChange,
  onAccentChange,
  onTintChange,
  onReducedMotionChange,
  printMode = "default",
  syncDocument = true,
  className,
  style,
  children,
}: I484ProviderProps) {
  const [internalTheme, setInternalTheme] = useState<I484ThemeId>(defaultTheme);
  const [internalAccent, setInternalAccent] =
    useState<I484AccentValue>(defaultAccent);
  const [internalTint, setInternalTint] =
    useState<I484TintStrength>(defaultTint);
  const [internalReducedMotion, setInternalReducedMotion] = useState(false);
  const soakTimerRef = useRef<number | null>(null);

  const theme = controlledTheme ?? internalTheme;
  const accent = controlledAccent ?? internalAccent;
  const tint = controlledTint ?? internalTint;
  const reducedMotion = controlledReducedMotion ?? internalReducedMotion;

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

      // 4-stage Pigment Soak (pigment/tint only; base transitions use View Transitions wipe cleanly)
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
    },
    [reducedMotion]
  );

  const isPreset = isI484AccentId(accent);
  const customStyle: CSSProperties = { ...style };
  let highLightness = false;
  let customInk: "#FFFFFF" | "#161616" | null = null;

  if (!isPreset && accent.startsWith("#")) {
    const lum = getRelativeLuminance(accent);
    highLightness = lum >= 0.55;
    customInk = lum >= 0.197 ? "#161616" : "#FFFFFF";
    (customStyle as Record<string, string>)["--i484-accent"] = accent;
    (customStyle as Record<string, string>)["--i484-accent-ink"] = customInk;
  }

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
    if (isPreset) {
      root.dataset.i484Accent = accent;
      delete root.dataset.i484HighLightness;
      root.style.removeProperty("--i484-accent");
      root.style.removeProperty("--i484-accent-ink");
    } else {
      delete root.dataset.i484Accent;
      if (highLightness) {
        root.dataset.i484HighLightness = "true";
      } else {
        delete root.dataset.i484HighLightness;
      }
      root.style.setProperty("--i484-accent", accent);
      if (customInk) {
        root.style.setProperty("--i484-accent-ink", customInk);
      }
    }
  }, [
    syncDocument,
    theme,
    accent,
    tint,
    printMode,
    reducedMotion,
    isPreset,
    highLightness,
    customInk,
  ]);

  const contextValue = useMemo<I484ThemeContextValue>(
    () => ({
      theme,
      accent,
      tint,
      reducedMotion,
      setTheme,
      setAccent,
      setTint,
      setReducedMotion,
      startTransition,
    }),
    [
      theme,
      accent,
      tint,
      reducedMotion,
      setTheme,
      setAccent,
      setTint,
      setReducedMotion,
      startTransition,
    ]
  );

  return (
    <I484ThemeContext.Provider value={contextValue}>
      <LazyMotion features={domAnimation}>
        <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>
          <div
            className={cn("i484-root", className)}
            data-i484-accent={!syncDocument && isPreset ? accent : undefined}
            data-i484-high-lightness={
              !syncDocument && highLightness ? "true" : undefined
            }
            data-i484-print={
              !syncDocument && printMode === "paper-safe"
                ? "paper-safe"
                : undefined
            }
            data-i484-reduced-motion={
              !syncDocument && reducedMotion ? "true" : undefined
            }
            data-i484-theme={syncDocument ? undefined : theme}
            data-i484-tint={syncDocument ? undefined : tint}
            style={syncDocument ? undefined : customStyle}
          >
            {children}
          </div>
        </MotionConfig>
      </LazyMotion>
    </I484ThemeContext.Provider>
  );
}
