#!/usr/bin/env node
/**
 * Copy framework-agnostic assets into dist/ explicitly (CSS tokens, bridges,
 * bundled fonts + licenses). Keep this list explicit so nothing unintended is
 * published from src/.
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const dist = path.join(root, "dist");

function copyFile(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(path.join(root, from), path.join(root, to));
}

function copyDirFiles(fromDir, toDir, extensions) {
  const source = path.join(root, fromDir);
  fs.mkdirSync(path.join(root, toDir), { recursive: true });
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    if (!entry.isFile()) {
      continue;
    }
    const ext = path.extname(entry.name).toLowerCase();
    if (extensions.includes(ext)) {
      fs.copyFileSync(path.join(source, entry.name), path.join(root, toDir, entry.name));
    }
  }
}

copyFile("src/tokens/tokens.css", "dist/tokens.css");
copyFile("src/tokens/print.css", "dist/print.css");
copyFile("src/bridges/svg-art.css", "dist/bridges/svg-art.css");
copyFile("src/bridges/slides.css", "dist/bridges/slides.css");
copyFile("src/fonts/fonts.css", "dist/fonts/fonts.css");
copyFile("src/fonts/OFL-MOBO.txt", "dist/fonts/OFL-MOBO.txt");
copyFile("src/fonts/OFL-RECURSIVE.txt", "dist/fonts/OFL-RECURSIVE.txt");
copyDirFiles("src/fonts/mobo", "dist/fonts/mobo", [".woff2"]);
copyDirFiles("src/fonts/mono", "dist/fonts/mono", [".woff2"]);

console.log(`[i484 copy] copied tokens, bridges and fonts into ${path.relative(root, dist)}`);
