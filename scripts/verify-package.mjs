#!/usr/bin/env node
/**
 * Verify the built package is publishable and all `exports` targets exist.
 * Run after `pnpm build` (CI runs `pnpm build && pnpm check:package`).
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const errors = [];

if (pkg.private === true) {
  errors.push("package.json must not be private");
}
for (const field of ["name", "version", "description", "license", "repository", "homepage"]) {
  if (!pkg[field]) {
    errors.push(`package.json is missing "${field}"`);
  }
}
for (const file of ["LICENSE", "README.md", "SECURITY.md", "dist/index.js", "dist/index.d.ts"]) {
  if (!fs.existsSync(path.join(root, file))) {
    errors.push(`missing required file: ${file}`);
  }
}
if (!Array.isArray(pkg.files) || !pkg.files.includes("SECURITY.md")) {
  errors.push('package.json "files" must include SECURITY.md so it ships in the tarball');
}
if (!pkg.exports || typeof pkg.exports !== "object") {
  errors.push("package.json has no exports map");
} else {
  for (const [subpath, target] of Object.entries(pkg.exports)) {
    const targets = typeof target === "string" ? [target] : Object.values(target);
    for (const rel of targets) {
      if (typeof rel !== "string") {
        continue;
      }
      const abs = path.join(root, rel);
      if (!fs.existsSync(abs)) {
        errors.push(`export "${subpath}" points to missing file ${rel}`);
        continue;
      }
      if (rel.endsWith(".json") && !rel.endsWith("package.json")) {
        try {
          JSON.parse(fs.readFileSync(abs, "utf8"));
        } catch (error) {
          errors.push(`export "${subpath}" contains invalid JSON (${rel}): ${error.message}`);
        }
      }
    }
  }
}
if (!pkg.peerDependenciesMeta || Object.values(pkg.peerDependenciesMeta).some((v) => !v.optional)) {
  errors.push("all peerDependencies should be marked optional for Token-Only consumers");
}
if (pkg.sideEffects && pkg.sideEffects.some((glob) => glob.includes("src/"))) {
  errors.push("sideEffects must reference published files (dist), not src/");
}
for (const dep of Object.keys(pkg.dependencies ?? {})) {
  if (!fs.existsSync(path.join(root, "node_modules", dep))) {
    errors.push(`runtime dependency not installed locally: ${dep}`);
  }
}

const tokensPath = path.join(root, "dist/tokens.json");
if (fs.existsSync(tokensPath)) {
  const dtcg = JSON.parse(fs.readFileSync(tokensPath, "utf8"));
  const pigmentCount = Object.keys(dtcg.color?.pigment ?? {}).length;
  if (pigmentCount !== 24) {
    errors.push(`dist/tokens.json expected 24 pigments, found ${pigmentCount}`);
  }
  const figmaPath = path.join(root, "dist/tokens.figma.json");
  if (!fs.existsSync(figmaPath)) {
    errors.push("dist/tokens.figma.json is missing");
  } else {
    const figma = JSON.parse(fs.readFileSync(figmaPath, "utf8"));
    if (!figma.global) {
      errors.push("dist/tokens.figma.json has no global token set");
    }
  }
}

const entryPath = path.join(root, "dist/index.js");
if (fs.existsSync(entryPath)) {
  const head = fs.readFileSync(entryPath, "utf8").slice(0, 64);
  if (!head.includes('"use client"') && !head.includes("'use client'")) {
    errors.push('dist/index.js is missing the "use client" banner');
  }
}

if (errors.length > 0) {
  console.error("[i484 package] FAILED:");
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}
console.log(
  `[i484 package] PASS — ${Object.keys(pkg.exports).length} exports verified, tokens JSON valid, metadata complete`,
);
