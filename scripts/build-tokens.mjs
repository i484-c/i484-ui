#!/usr/bin/env node
/**
 * Build machine-readable design token exports from the single source of truth:
 *   - dist/tokens.json       … W3C Design Tokens Community Group (DTCG) format
 *   - dist/tokens.figma.json … Tokens Studio (Figma plugin) single-set format
 *
 * Requires `dist/tokens.js` and `dist/motion.js` (run `pnpm build:lib` first; the
 * `pnpm build` pipeline orders this automatically).
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const TOKENS_CSS = path.join(ROOT, "src/tokens/tokens.css");
const DIST = path.join(ROOT, "dist");

function extractFirstRootBlock(css) {
  const marker = css.indexOf(":root {");
  if (marker === -1) {
    throw new Error("Could not find the first :root block in tokens.css");
  }
  const open = css.indexOf("{", marker);
  let depth = 0;
  for (let i = open; i < css.length; i += 1) {
    const ch = css[i];
    if (ch === "{") {
      depth += 1;
    } else if (ch === "}") {
      depth -= 1;
      if (depth === 0) {
        return css.slice(open + 1, i);
      }
    }
  }
  throw new Error("Unterminated :root block in tokens.css");
}

function parseRootVariables(block) {
  const withoutComments = block.replace(/\/\*[\s\S]*?\*\//gu, "");
  const vars = new Map();
  const re = /--i484-([a-z0-9-]+)\s*:\s*([^;]+);/gu;
  for (const match of withoutComments.matchAll(re)) {
    const name = match[1];
    const value = match[2].replace(/\s+/gu, " ").trim();
    if (name && value) {
      vars.set(name, value);
    }
  }
  return vars;
}

function camel(key) {
  return key.replace(/-([a-z0-9])/gu, (_m, ch) => ch.toUpperCase());
}

function setDeep(target, pathKeys, value) {
  let cursor = target;
  for (let i = 0; i < pathKeys.length - 1; i += 1) {
    const key = pathKeys[i];
    if (typeof cursor[key] !== "object" || cursor[key] === null) {
      cursor[key] = {};
    }
    cursor = cursor[key];
  }
  cursor[pathKeys[pathKeys.length - 1]] = value;
}

function classify(name, rawValue) {
  const value = rawValue.trim();
  if (
    value.includes("var(") ||
    value.includes("color-mix(") ||
    value.includes("oklch(") ||
    value.includes("calc(") ||
    value.endsWith("%")
  ) {
    return null;
  }
  if (name.startsWith("pigment-") || name === "accent-hover-target") {
    // Pigments are emitted from palette.ts with ink metadata instead.
    return null;
  }
  if (/^#[0-9a-f]{3,8}$/iu.test(value) || /^#[0-9a-f]{6}$/iu.test(value)) {
    return { path: ["color", "semantic", camel(name)], type: "color", value };
  }
  if (/^(?:0|\d+(?:\.\d+)?)(?:px|rem|em)$/u.test(value)) {
    if (name.startsWith("text-")) {
      return { path: ["typography", "fontSize", camel(name.slice(5))], type: "dimension", value };
    }
    if (name.startsWith("tracking-")) {
      return {
        path: ["typography", "letterSpacing", camel(name.slice(9))],
        type: "dimension",
        value,
      };
    }
    if (name.startsWith("radius-")) {
      return { path: ["borderRadius", camel(name.slice(7))], type: "dimension", value };
    }
    if (
      name.startsWith("space-") ||
      name === "grain-gap" ||
      name === "section-gap" ||
      name === "gutter" ||
      name === "card-pad"
    ) {
      return { path: ["spacing", camel(name)], type: "dimension", value };
    }
    if (
      name.startsWith("ctrl-h-") ||
      name.startsWith("band-h") ||
      name.startsWith("cell-w") ||
      name === "foot-h" ||
      name === "container-max" ||
      name === "press-y" ||
      name === "border-width"
    ) {
      return { path: ["sizing", camel(name)], type: "dimension", value };
    }
    return { path: ["dimension", camel(name)], type: "dimension", value };
  }
  if (/^[a-z-]*(?:dur|step)-[a-z-]+$/u.test(name) && /^\d+(?:\.\d+)?ms$/u.test(value)) {
    return { path: ["motion", "duration", camel(name)], type: "duration", value };
  }
  if (name === "pororon-drop-step" && /^\d+(?:\.\d+)?ms$/u.test(value)) {
    return { path: ["motion", "duration", camel(name)], type: "duration", value };
  }
  if (value.startsWith("cubic-bezier(")) {
    return {
      path: ["motion", "easing", camel(name.replace(/^ease-/u, ""))],
      type: "cubicBezier",
      value,
    };
  }
  if (name.startsWith("weight-") && /^\d+$/u.test(value)) {
    return { path: ["typography", "fontWeight", camel(name.slice(7))], type: "fontWeight", value };
  }
  if (name.startsWith("font-") && (value.includes(",") || value.includes('"'))) {
    return { path: ["typography", "fontFamily", camel(name.slice(5))], type: "fontFamily", value };
  }
  if ((name === "pororon-max" || name === "press-scale") && /^\d+(?:\.\d+)?$/u.test(value)) {
    return { path: ["motion", "number", camel(name)], type: "number", value: Number(value) };
  }
  return null;
}

function convertCubicBezier(value) {
  const inner = value.slice(value.indexOf("(") + 1, value.lastIndexOf(")"));
  return inner.split(",").map((part) => Number(part.trim()));
}

function buildDTCG(palette, motion) {
  const css = fs.readFileSync(TOKENS_CSS, "utf8");
  const vars = parseRootVariables(extractFirstRootBlock(css));
  const doc = {
    $description:
      "@ishibashi/i484-ui design tokens (W3C DTCG format). Colors use the 2 base themes × 24 pigments × 5 tint model; theme-dependent surface tokens live in tokens.css.",
    $extensions: {
      "com.i484": {
        generator: "scripts/build-tokens.mjs",
        source: "src/tokens/tokens.css + src/tokens/palette.ts + src/tokens/motion.ts",
        themes: palette.I484_THEMES,
        tints: ["minimal", "standard", "deep", "rich", "full"],
        springs: motion.I484_SPRING,
      },
    },
  };

  for (const def of palette.I484_PALETTE) {
    const description = `${def.name}（${def.group}） / ink ${def.ink}`;
    setDeep(doc, ["color", "pigment", def.id], {
      $type: "color",
      $value: def.hex,
      $description: description,
      $extensions: {
        "com.i484.pigment": {
          id: def.id,
          name: def.name,
          group: def.group,
          ink: def.ink,
          highLightness: def.highLightness,
          semanticProximity: def.semanticProximity ?? null,
        },
      },
    });
    setDeep(doc, ["color", "pigmentInk", def.id], {
      $type: "color",
      $value: def.ink,
      $description: `${def.name} 上の推奨文字色（WCAG AA 検証済み）`,
    });
  }

  for (const [name, rawValue] of vars) {
    const classified = classify(name, rawValue);
    if (!classified) {
      continue;
    }
    let value = classified.value;
    if (classified.type === "cubicBezier") {
      value = convertCubicBezier(value);
    }
    setDeep(doc, classified.path, {
      $type: classified.type,
      $value: value,
      $description: `tokens.css: --i484-${name}`,
      $extensions: {
        "com.i484.cssVar": `--i484-${name}`,
      },
    });
  }

  return doc;
}

function flattenDTCG(node, out, pathKeys) {
  if (typeof node !== "object" || node === null) {
    return;
  }
  if ("$value" in node && "$type" in node) {
    out.push({
      path: pathKeys,
      type: node.$type,
      value: node.$value,
      description: node.$description,
    });
    return;
  }
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("$")) {
      continue;
    }
    flattenDTCG(child, out, [...pathKeys, key]);
  }
}

function toFigmaTokens(dtcg) {
  const leaves = [];
  flattenDTCG(dtcg, leaves, []);
  const global = {};

  const typeMap = {
    color: "color",
    fontFamily: "fontFamilies",
    fontWeight: "fontWeights",
    letterSpacing: "letterSpacing",
  };

  function figmaType(leaf) {
    if (typeMap[leaf.type]) {
      return typeMap[leaf.type];
    }
    if (leaf.type === "dimension") {
      if (leaf.path[0] === "borderRadius") return "borderRadius";
      if (leaf.path[0] === "spacing") return "spacing";
      if (leaf.path[0] === "sizing") return "sizing";
      if (leaf.path[0] === "typography" && leaf.path[1] === "fontSize") return "fontSizes";
      return "dimension";
    }
    if (leaf.type === "duration" || leaf.type === "cubicBezier") {
      return "other";
    }
    if (leaf.type === "number") {
      return "number";
    }
    return "other";
  }

  for (const leaf of leaves) {
    let value = leaf.value;
    const figmaTypeName = figmaType(leaf);
    if (leaf.type === "dimension" && String(value).endsWith("px")) {
      value = String(value).replace(/px$/u, "");
    }
    if (leaf.type === "cubicBezier" && Array.isArray(value)) {
      value = `cubic-bezier(${value.join(", ")})`;
    }
    setDeep(global, leaf.path, {
      value,
      type: figmaTypeName,
      ...(leaf.description ? { description: leaf.description } : {}),
    });
  }

  return { global };
}

async function main() {
  const tokensModule = await import(pathToFileURL(path.join(DIST, "tokens.js")).href);
  const motionModule = await import(pathToFileURL(path.join(DIST, "motion.js")).href);

  const dtcg = buildDTCG(tokensModule, motionModule);
  const figma = toFigmaTokens(dtcg);

  fs.mkdirSync(DIST, { recursive: true });
  fs.writeFileSync(path.join(DIST, "tokens.json"), `${JSON.stringify(dtcg, null, 2)}\n`, "utf8");
  fs.writeFileSync(
    path.join(DIST, "tokens.figma.json"),
    `${JSON.stringify(figma, null, 2)}\n`,
    "utf8",
  );

  const colorCount = Object.keys(dtcg.color?.pigment ?? {}).length;
  console.log(
    `[i484 tokens] wrote dist/tokens.json (DTCG) and dist/tokens.figma.json (Tokens Studio); ${colorCount} pigments`,
  );
}

main().catch((error) => {
  console.error("[i484 tokens] failed:", error);
  process.exit(1);
});
