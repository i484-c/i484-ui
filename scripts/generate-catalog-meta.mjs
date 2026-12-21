#!/usr/bin/env node
/**
 * Generates the lightweight catalog metadata module used by the shell/sidebar/search.
 * Page modules stay lazily imported per route by `registry.ts` via Vite's glob loader.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pagesDir = path.join(root, "playground/catalog/pages");
const outFile = path.join(root, "playground/catalog/pages-meta.ts");

const MODULE_ORDER = [
  "start",
  "layout",
  "typography",
  "actions",
  "forms-basic",
  "forms-advanced",
  "date-time",
  "cards",
  "data-display",
  "navigation",
  "overlays",
  "trees",
  "theming",
  "signature-gallery",
  "signature-a",
  "signature-b",
];

const STRING_PROPS = ["slug", "title", "subtitle", "description", "group"];
const ARRAY_PROPS = ["components", "aliases", "keywords"];
const TOC_PROPS = ["body", "examples", "props", "a11y", "notes", "related"];

function literalText(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text;
  }
  return undefined;
}

function literalArray(node) {
  if (!ts.isArrayLiteralExpression(node)) {
    return undefined;
  }
  const values = [];
  for (const element of node.elements) {
    const value = literalText(element);
    if (value !== undefined) {
      values.push(value);
    }
  }
  return values;
}

function getPropertyName(property) {
  if (ts.isPropertyAssignment(property) || ts.isMethodDeclaration(property)) {
    if (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name)) {
      return property.name.text;
    }
  }
  return undefined;
}

function collectPageObject(objectNode, context) {
  const data = {};
  let hasToc = false;
  for (const property of objectNode.properties) {
    const name = getPropertyName(property);
    if (!name) {
      continue;
    }
    if (TOC_PROPS.includes(name)) {
      hasToc = true;
    }
    if (!ts.isPropertyAssignment(property)) {
      continue;
    }
    if (STRING_PROPS.includes(name)) {
      const value = literalText(property.initializer);
      if (value !== undefined) {
        data[name] = value;
      }
    } else if (ARRAY_PROPS.includes(name)) {
      const values = literalArray(property.initializer);
      if (values && values.length > 0) {
        data[name] = values;
      }
    }
  }
  if (!data.slug || !data.title || !data.group || !data.description) {
    context.warnings.push(
      `skipped an object without required metadata (${data.slug ?? data.title ?? "unknown"})`,
    );
    return undefined;
  }
  if (context.seen.has(data.slug)) {
    throw new Error(`duplicate slug "${data.slug}" while generating catalog metadata`);
  }
  context.seen.add(data.slug);
  return { ...data, hasToc, module: context.module, exportName: context.exportName };
}

let generated = "";
let pageCount = 0;
const warnings = [];
const seen = new Set();

for (const moduleName of MODULE_ORDER) {
  const file = `${moduleName}.tsx`;
  const filePath = path.join(pagesDir, file);
  const source = fs.readFileSync(filePath, "utf8");
  const sourceFile = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const constObjects = new Map();
  let exportName;

  for (const statement of sourceFile.statements) {
    if (!ts.isVariableStatement(statement)) {
      continue;
    }
    for (const declaration of statement.declarationList.declarations) {
      if (!ts.isIdentifier(declaration.name) || !declaration.initializer) {
        continue;
      }
      const name = declaration.name.text;
      if (name.endsWith("Pages") && ts.isArrayLiteralExpression(declaration.initializer)) {
        exportName = name;
      }
      if (ts.isObjectLiteralExpression(declaration.initializer)) {
        constObjects.set(name, declaration.initializer);
      }
    }
  }
  if (!exportName) {
    throw new Error(`${file} does not declare an exported *Pages array`);
  }
  const exportStatement = sourceFile.statements.find(
    (statement) =>
      ts.isVariableStatement(statement) &&
      statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword) &&
      statement.declarationList.declarations.some(
        (declaration) => ts.isIdentifier(declaration.name) && declaration.name.text === exportName,
      ),
  );
  const exportDecl = exportStatement.declarationList.declarations.find(
    (declaration) => ts.isIdentifier(declaration.name) && declaration.name.text === exportName,
  );
  const arrayNode = exportDecl?.initializer;
  if (!arrayNode || !ts.isArrayLiteralExpression(arrayNode)) {
    throw new Error(`${file}: ${exportName} is not an array literal`);
  }
  const context = { module: moduleName, exportName, warnings, seen };
  for (const element of arrayNode.elements) {
    const objectNode = ts.isObjectLiteralExpression(element)
      ? element
      : ts.isIdentifier(element)
        ? constObjects.get(element.text)
        : undefined;
    if (!objectNode) {
      throw new Error(`${file}: cannot resolve page entry ${element.getText(sourceFile)}`);
    }
    const meta = collectPageObject(objectNode, context);
    if (!meta) {
      continue;
    }
    generated += `  {\n`;
    for (const key of STRING_PROPS) {
      if (meta[key] !== undefined) {
        generated += `    ${key}: ${JSON.stringify(meta[key])},\n`;
      }
    }
    for (const key of ARRAY_PROPS) {
      if (meta[key] !== undefined) {
        generated += `    ${key}: ${JSON.stringify(meta[key])},\n`;
      }
    }
    generated += `    hasToc: ${meta.hasToc},\n`;
    generated += `    module: ${JSON.stringify(meta.module)},\n`;
    generated += `    exportName: ${JSON.stringify(meta.exportName)},\n`;
    generated += `  },\n`;
    pageCount += 1;
  }
}

const output = `/* AUTO-GENERATED by scripts/generate-catalog-meta.mjs — do not edit by hand. */
import type { CatalogPage } from "./types.ts";

export interface CatalogPageMeta extends CatalogPage {
  hasToc: boolean;
  module: string;
  exportName: string;
}

export const CATALOG_META: readonly CatalogPageMeta[] = [
${generated}];
`;

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, output);
try {
  execFileSync(path.join(root, "node_modules/.bin/oxfmt"), [outFile], { cwd: root, stdio: "pipe" });
} catch {
  // Formatting is best-effort here; lint/format checks still validate the committed file.
}
for (const warning of warnings) {
  console.warn(`[i484 catalog meta] ${warning}`);
}
console.log(`[i484 catalog meta] generated ${pageCount} page metadata entries`);
