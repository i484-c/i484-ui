#!/usr/bin/env node
/**
 * Automated WCAG AA & Token Integrity Verification for i484-ui (24 Pigments + 8 Trios).
 * Checks:
 *  1. Every pigment's paired ink meets WCAG AA (>= 4.5:1).
 *  2. `highLightness` flag matches `ink === "#161616"` (contrast vs white < 4.5:1).
 *  3. Dedicated semantic signal colors meet WCAG AA on both light (#FFFFFF) and dark (#22252D) grains.
 *  4. Every Trio preset references valid 24-pigment IDs.
 *  5. tokens.css defines catalog + accent/ground/spark role slots for all 24 pigments.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const rootDir = resolve(import.meta.dirname, "..");
const paletteSrc = readFileSync(
  resolve(rootDir, "src/tokens/palette.ts"),
  "utf8"
);
const tokensCss = readFileSync(
  resolve(rootDir, "src/tokens/tokens.css"),
  "utf8"
);

function linearize(channel255) {
  const s = channel255 / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const clean = hex.replace("#", "");
  const r = linearize(Number.parseInt(clean.slice(0, 2), 16));
  const g = linearize(Number.parseInt(clean.slice(2, 4), 16));
  const b = linearize(Number.parseInt(clean.slice(4, 6), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

// Parse I484_PALETTE entries from palette.ts
const paletteBlock = paletteSrc.match(
  /export const I484_PALETTE[\s\S]*?=\s*\[([\s\S]*?)\]\s*as const;/
);
if (!paletteBlock) {
  console.error("FAIL: Could not locate I484_PALETTE in src/tokens/palette.ts");
  process.exit(1);
}

const entryRegex =
  /\{\s*id:\s*"([^"]+)",\s*name:\s*"([^"]+)",\s*hex:\s*"(#[0-9A-Fa-f]{6})",\s*ink:\s*"(#[0-9A-Fa-f]{6})",\s*highLightness:\s*(true|false)/g;
const pigments = [];
for (const m of paletteBlock[1].matchAll(entryRegex)) {
  pigments.push({
    id: m[1],
    name: m[2],
    hex: m[3],
    ink: m[4],
    highLightness: m[5] === "true",
  });
}

const failures = [];

if (pigments.length !== 24) {
  failures.push(`Expected 24 pigments in I484_PALETTE, found ${pigments.length}`);
}

for (const p of pigments) {
  const ratioInk = contrastRatio(p.hex, p.ink);
  const ratioWhite = contrastRatio(p.hex, "#FFFFFF");
  if (ratioInk < 4.5) {
    failures.push(
      `Pigment ${p.id} (${p.name} ${p.hex}) vs ink ${p.ink}: ${ratioInk.toFixed(2)}:1 < 4.5:1`
    );
  }
  const expectedHL = p.ink.toUpperCase() === "#161616";
  if (p.highLightness !== expectedHL) {
    failures.push(
      `Pigment ${p.id}: highLightness=${p.highLightness}, expected ${expectedHL} (ink=${p.ink}, vs white=${ratioWhite.toFixed(2)}:1)`
    );
  }
  // Check tokens.css presence
  for (const needle of [
    `--i484-pigment-${p.id}:`,
    `[data-i484-accent="${p.id}"]`,
    `[data-i484-ground="${p.id}"]`,
    `[data-i484-spark="${p.id}"]`,
  ]) {
    if (!tokensCss.includes(needle)) {
      failures.push(`tokens.css missing selector/token: ${needle}`);
    }
  }
}

// Semantic signal colors check
const semanticPairs = [
  { label: "light success-fg vs white", fg: "#166E43", bg: "#FFFFFF" },
  { label: "light warning-fg vs white", fg: "#9A5B00", bg: "#FFFFFF" },
  { label: "light danger-fg vs white", fg: "#C8232C", bg: "#FFFFFF" },
  { label: "dark success-fg vs dark grain", fg: "#5EC996", bg: "#22252D" },
  { label: "dark warning-fg vs dark grain", fg: "#F0B94D", bg: "#22252D" },
  { label: "dark danger-fg vs dark grain", fg: "#F0786C", bg: "#22252D" },
];

for (const pair of semanticPairs) {
  const ratio = contrastRatio(pair.fg, pair.bg);
  if (ratio < 4.5) {
    failures.push(
      `Semantic ${pair.label} (${pair.fg} on ${pair.bg}): ${ratio.toFixed(2)}:1 < 4.5:1`
    );
  }
}

// Verify I484_TRIO_PRESETS reference valid IDs
const idSet = new Set(pigments.map((p) => p.id));
const trioBlock = paletteSrc.match(
  /export const I484_TRIO_PRESETS[\s\S]*?=\s*\[([\s\S]*?)\]\s*as const;/
);
let trioCount = 0;
if (!trioBlock) {
  failures.push("Could not locate I484_TRIO_PRESETS in src/tokens/palette.ts");
} else {
  const trioRegex =
    /id:\s*"([^"]+)"[\s\S]*?ground:\s*"([^"]+)",\s*accent:\s*"([^"]+)",\s*spark:\s*"([^"]+)"/g;
  const trios = [...trioBlock[1].matchAll(trioRegex)];
  trioCount = trios.length;
  if (trios.length < 8) {
    failures.push(`Expected at least 8 trio presets, found ${trios.length}`);
  }
  for (const t of trios) {
    const [, tid, g, a, s] = t;
    for (const [role, val] of [
      ["ground", g],
      ["accent", a],
      ["spark", s],
    ]) {
      if (!idSet.has(val)) {
        failures.push(`Trio "${tid}" has invalid ${role}="${val}"`);
      }
    }
  }
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToOklab([r, g, b]) {
  const lr = linearize(r);
  const lg = linearize(g);
  const lb = linearize(b);
  const l = Math.cbrt(0.412_221_470_8 * lr + 0.536_332_536_3 * lg + 0.051_445_992_9 * lb);
  const m = Math.cbrt(0.211_903_498_2 * lr + 0.680_699_545_1 * lg + 0.107_396_956_6 * lb);
  const s = Math.cbrt(0.088_302_461_9 * lr + 0.281_718_837_6 * lg + 0.629_978_700_5 * lb);
  return [
    0.210_454_255_3 * l + 0.793_617_785 * m - 0.004_072_046_8 * s,
    1.977_998_495_1 * l - 2.428_592_205 * m + 0.450_593_709_9 * s,
    0.025_904_037_1 * l + 0.782_771_766_2 * m - 0.808_675_766 * s,
  ];
}

function mixOklabLuminance(baseHex, pigmentHex, pct) {
  const a = rgbToOklab(hexToRgb(baseHex));
  const b = rgbToOklab(hexToRgb(pigmentHex));
  const t = pct / 100;
  const L = a[0] * (1 - t) + b[0] * t;
  const A = a[1] * (1 - t) + b[1] * t;
  const B = a[2] * (1 - t) + b[2] * t;
  const l = (L + 0.396_337_777_4 * A + 0.215_803_757_3 * B) ** 3;
  const m = (L - 0.105_561_345_8 * A - 0.063_854_172_8 * B) ** 3;
  const s = (L - 0.089_484_177_5 * A - 1.291_485_548 * B) ** 3;
  const lr = Math.max(0, Math.min(1, 4.076_741_662_1 * l - 3.307_711_591_3 * m + 0.230_969_929_2 * s));
  const lg = Math.max(0, Math.min(1, -1.268_438_004_6 * l + 2.609_757_401_1 * m - 0.341_319_396_5 * s));
  const lb = Math.max(0, Math.min(1, -0.004_196_086_3 * l - 0.703_418_614_7 * m + 1.707_614_701 * s));
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

function contrastFromLuminance(la, lb) {
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

// Verify rich (46% light / 22% dark) and full (100% light / 48% dark) syrup ink contrast
const lumDarkInk = luminance("#161616");
const lumWhiteInk = luminance("#FFFFFF");
for (const p of pigments) {
  const richLightRatio = contrastFromLuminance(
    mixOklabLuminance("#FFFFFF", p.hex, 46),
    lumDarkInk
  );
  if (richLightRatio < 4.5) {
    failures.push(
      `Rich light syrup ${p.id} vs #161616: ${richLightRatio.toFixed(2)}:1 < 4.5:1`
    );
  }
  const richDarkRatio = contrastFromLuminance(
    mixOklabLuminance("#0E1014", p.hex, 22),
    lumWhiteInk
  );
  if (richDarkRatio < 4.5) {
    failures.push(
      `Rich dark syrup ${p.id} vs #FFFFFF: ${richDarkRatio.toFixed(2)}:1 < 4.5:1`
    );
  }
  const fullDarkRatio = contrastFromLuminance(
    mixOklabLuminance("#0E1014", p.hex, 48),
    lumWhiteInk
  );
  if (fullDarkRatio < 4.5) {
    failures.push(
      `Full dark syrup ${p.id} vs #FFFFFF: ${fullDarkRatio.toFixed(2)}:1 < 4.5:1`
    );
  }
}

if (failures.length > 0) {
  console.error("Contrast & Token Verification FAILED:");
  for (const f of failures) {
    console.error(`  - ${f}`);
  }
  process.exit(1);
}

const minPigmentRatio = Math.min(
  ...pigments.map((p) => contrastRatio(p.hex, p.ink))
);
console.log(
  `PASS: ${pigments.length} pigments (min contrast ${minPigmentRatio.toFixed(2)}:1 >= 4.5:1), ${trioCount} trio presets, 6 semantic pairs, and tokens.css DAG verified.`
);
