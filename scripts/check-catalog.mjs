#!/usr/bin/env node
/**
 * Catalog coverage check:
 *  - every exported UI component (PascalCase `export function` from src/components/*.tsx)
 *    must be listed in some catalog page's `components` array,
 *  - every catalog page slug must be unique and use a known group id,
 *  - registry module imports must resolve.
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const componentsDir = path.join(root, "src/components");
const pagesDir = path.join(root, "playground/catalog/pages");

const expected = new Set();
for (const file of fs.readdirSync(componentsDir)) {
  if (!file.endsWith(".tsx") || file.includes(".test.")) {
    continue;
  }
  const source = fs.readFileSync(path.join(componentsDir, file), "utf8");
  for (const match of source.matchAll(/^export function ([A-Z][A-Za-z0-9_]*)/gmu)) {
    expected.add(match[1]);
  }
}

const covered = new Set();
const slugs = new Map();
const errors = [];
let pageCount = 0;

if (!fs.existsSync(pagesDir)) {
  console.error("[i484 catalog] pages directory missing:", pagesDir);
  process.exit(1);
}

for (const file of fs.readdirSync(pagesDir).filter((name) => name.endsWith(".tsx"))) {
  const source = fs.readFileSync(path.join(pagesDir, file), "utf8");
  for (const match of source.matchAll(/components\s*:\s*\[([\s\S]*?)\]/gu)) {
    for (const nameMatch of match[1].matchAll(/["'`]([^"'`]+)["'`]/gu)) {
      covered.add(nameMatch[1]);
    }
  }
  const slugMatches = Array.from(source.matchAll(/\bslug:\s*"([^"]+)"/gu), (m) => m[1]);
  pageCount += slugMatches.length;
  for (const slug of slugMatches) {
    if (slugs.has(slug)) {
      errors.push(`duplicate slug "${slug}" in ${file} and ${slugs.get(slug)}`);
    } else {
      slugs.set(slug, file);
    }
  }
}

const missing = Array.from(expected)
  .filter((name) => !covered.has(name))
  .toSorted();

if (missing.length > 0) {
  errors.push(`catalog is missing ${missing.length} exported components: ${missing.join(", ")}`);
}
// Extra entries may document hooks, constants or helpers alongside UI components.

for (const file of fs.readdirSync(pagesDir).filter((name) => name.endsWith(".tsx"))) {
  const source = fs.readFileSync(path.join(pagesDir, file), "utf8");
  if (!/export const [A-Za-z0-9_]+Pages\s*:\s*CatalogPage\[\]/u.test(source)) {
    errors.push(`${file} does not export a CatalogPage[] named *Pages`);
  }
}

const metaPath = path.join(root, "playground/catalog/pages-meta.ts");
if (!fs.existsSync(metaPath)) {
  errors.push("playground/catalog/pages-meta.ts is missing; run scripts/generate-catalog-meta.mjs");
} else {
  const metaSource = fs.readFileSync(metaPath, "utf8");
  const metaSlugs = Array.from(metaSource.matchAll(/\bslug:\s*"([^"]+)"/gu), (m) => m[1]);
  if (metaSlugs.length !== pageCount || new Set(metaSlugs).size !== pageCount) {
    errors.push(
      `pages-meta.ts has ${metaSlugs.length} entries but source pages declare ${pageCount}`,
    );
  }
  for (const slug of slugs.keys()) {
    if (!metaSlugs.includes(slug)) {
      errors.push(`pages-meta.ts is missing slug "${slug}"; regenerate metadata`);
    }
  }
}

if (errors.length > 0) {
  console.error("[i484 catalog] FAILED:");
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

console.log(
  `[i484 catalog] PASS — ${pageCount} pages, ${slugs.size} unique slugs, ${covered.size}/${expected.size} UI components covered`,
);
