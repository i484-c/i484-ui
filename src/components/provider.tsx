import type { CSSProperties, ReactNode } from "react";
import { useEffect } from "react";
import type {
  I484AccentId,
  I484RadiusPreset,
  I484ThemeId,
  I484TintStrength,
} from "../tokens/palette.ts";
import { getRelativeLuminance, isI484AccentId } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";

export interface I484ProviderProps {
  /** Practical 12 Matte Pigment preset id (e.g. "ai", "fukamidori", "shu") or custom #RRGGBB hex */
  accent?: I484AccentId | `#${string}`;
  children: ReactNode;
  className?: string;
  /** Corner radius preset: "4px" (package default) | "2px" (sharp architectural) */
  radius?: I484RadiusPreset;
  style?: CSSProperties;
  /** Mirror theme/accent/tint/radius onto <html> so portaled Dialog/Popover/Select inherit tokens (default: true) */
  syncDocument?: boolean;
  /** Base theme preset: light | paper | dark */
  theme?: I484ThemeId;
  /** OKLCH neutral tinting strength: none | subtle | strong */
  tint?: I484TintStrength;
}

export function I484Provider({
  theme = "light",
  accent = "ai",
  tint = "subtle",
  radius = "4px",
  syncDocument = true,
  className,
  style,
  children,
}: I484ProviderProps) {
  const isPreset = isI484AccentId(accent);
  const customStyle: CSSProperties = { ...style };
  let highLightness = false;
  let customInk: "#FFFFFF" | "#161616" | null = null;

  if (!isPreset && accent.startsWith("#")) {
    const lum = getRelativeLuminance(accent);
    highLightness = lum >= 0.55;
    customInk = lum >= 0.42 ? "#161616" : "#FFFFFF";
    (customStyle as Record<string, string>)["--i484-accent"] = accent;
    (customStyle as Record<string, string>)["--i484-accent-ink"] = customInk;
  }

  useEffect(() => {
    if (!syncDocument || typeof document === "undefined") {
      return;
    }
    const root = document.documentElement;
    root.dataset.i484Theme = theme;
    root.dataset.i484Tint = tint;
    root.dataset.i484Radius = radius;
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
    radius,
    isPreset,
    highLightness,
    customInk,
  ]);

  return (
    <div
      className={cn("i484-root", className)}
      data-i484-accent={isPreset ? accent : undefined}
      data-i484-high-lightness={highLightness ? "true" : undefined}
      data-i484-radius={radius}
      data-i484-theme={theme}
      data-i484-tint={tint}
      style={customStyle}
    >
      {children}
    </div>
  );
}
