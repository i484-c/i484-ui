export type I484ThemeId = "light" | "paper" | "dark";
export type I484TintStrength = "none" | "subtle" | "strong";
export type I484RadiusPreset = "4px" | "2px";

export type I484AccentId =
  | "shu"
  | "enji"
  | "kaki"
  | "oudo"
  | "kihada"
  | "wakakusa"
  | "fukamidori"
  | "seiji"
  | "asagi"
  | "ai"
  | "fujizumi"
  | "haicha";

export interface I484AccentDef {
  hex: string;
  highLightness?: boolean;
  id: I484AccentId;
  ink: "#FFFFFF" | "#161616";
  name: string;
}

export interface I484ThemeDef {
  id: I484ThemeId;
  mode: "light" | "dark";
  name: string;
}

export const I484_THEMES: readonly I484ThemeDef[] = [
  { id: "light", name: "ライト", mode: "light" },
  { id: "paper", name: "ペーパー", mode: "light" },
  { id: "dark", name: "ダーク", mode: "dark" },
] as const;

export const I484_PALETTE: readonly I484AccentDef[] = [
  { id: "shu", name: "朱", hex: "#D64937", ink: "#FFFFFF" },
  { id: "enji", name: "臙脂", hex: "#B0334B", ink: "#FFFFFF" },
  { id: "kaki", name: "柿", hex: "#C9643B", ink: "#FFFFFF" },
  { id: "oudo", name: "黄土", hex: "#D6941E", ink: "#FFFFFF" },
  {
    id: "kihada",
    name: "黄蘗",
    hex: "#DFDF24",
    ink: "#161616",
    highLightness: true,
  },
  { id: "wakakusa", name: "若草", hex: "#6B9938", ink: "#FFFFFF" },
  { id: "fukamidori", name: "深緑", hex: "#22734E", ink: "#FFFFFF" },
  { id: "seiji", name: "青磁", hex: "#288588", ink: "#FFFFFF" },
  { id: "asagi", name: "浅葱", hex: "#2C749E", ink: "#FFFFFF" },
  { id: "ai", name: "藍", hex: "#255091", ink: "#FFFFFF" },
  { id: "fujizumi", name: "藤墨", hex: "#5F518A", ink: "#FFFFFF" },
  { id: "haicha", name: "灰茶", hex: "#6B6054", ink: "#FFFFFF" },
] as const;

const ACCENT_ID_SET = new Set<string>(I484_PALETTE.map((item) => item.id));

export function isI484AccentId(value: string): value is I484AccentId {
  return ACCENT_ID_SET.has(value);
}

function linearize(channel255: number): number {
  const s = channel255 / 255;
  return s <= 0.039_28 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function getRelativeLuminance(hex: string): number {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) {
    return 0.2;
  }
  const r = linearize(Number.parseInt(clean.slice(0, 2), 16));
  const g = linearize(Number.parseInt(clean.slice(2, 4), 16));
  const b = linearize(Number.parseInt(clean.slice(4, 6), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
