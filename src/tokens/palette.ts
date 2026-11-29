export type I484ThemeId =
  | "kinari"
  | "pure-white"
  | "high-contrast"
  | "dark-sumi";
export type I484TintStrength = "none" | "subtle" | "strong";

export type I484AccentId =
  | "shu"
  | "enji"
  | "terracotta"
  | "oudo"
  | "citron"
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
  borderWidth: "1px" | "2px";
  id: I484ThemeId;
  mode: "light" | "dark";
  name: string;
}

export const I484_THEMES: readonly I484ThemeDef[] = [
  { id: "kinari", name: "生成り・紙", mode: "light", borderWidth: "1px" },
  { id: "pure-white", name: "純白", mode: "light", borderWidth: "1px" },
  {
    id: "high-contrast",
    name: "ハイコントラスト",
    mode: "light",
    borderWidth: "2px",
  },
  { id: "dark-sumi", name: "ダーク墨", mode: "dark", borderWidth: "1px" },
] as const;

export const I484_PALETTE: readonly I484AccentDef[] = [
  { id: "shu", name: "朱", hex: "#C84B3C", ink: "#FFFFFF" },
  { id: "enji", name: "臙脂", hex: "#9E3B4A", ink: "#FFFFFF" },
  { id: "terracotta", name: "テラコッタ", hex: "#B96444", ink: "#FFFFFF" },
  { id: "oudo", name: "黄土", hex: "#C5892B", ink: "#FFFFFF" },
  {
    id: "citron",
    name: "シトロン",
    hex: "#D6DC28",
    ink: "#161616",
    highLightness: true,
  },
  { id: "wakakusa", name: "若草", hex: "#6F8F4A", ink: "#FFFFFF" },
  { id: "fukamidori", name: "深緑", hex: "#2F684E", ink: "#FFFFFF" },
  { id: "seiji", name: "青磁", hex: "#3A7A7C", ink: "#FFFFFF" },
  { id: "asagi", name: "浅葱", hex: "#3B6E8C", ink: "#FFFFFF" },
  { id: "ai", name: "藍", hex: "#2B4C7E", ink: "#FFFFFF" },
  { id: "fujizumi", name: "藤墨", hex: "#5C5478", ink: "#FFFFFF" },
  { id: "haicha", name: "灰茶", hex: "#6E655B", ink: "#FFFFFF" },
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
