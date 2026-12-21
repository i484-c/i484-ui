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

function literalText(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text;
  }
  return undefined;
}

function unwrapExpression(node) {
  let current = node;
  while (
    current &&
    (ts.isParenthesizedExpression(current) ||
      ts.isAsExpression(current) ||
      ts.isSatisfiesExpression(current))
  ) {
    current = current.expression;
  }
  return current;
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
  for (const property of objectNode.properties) {
    const name = getPropertyName(property);
    if (!name || !ts.isPropertyAssignment(property)) {
      continue;
    }
    if (STRING_PROPS.includes(name)) {
      const value = context.resolveString(property.initializer);
      if (value !== undefined) {
        data[name] = value;
      }
    } else if (ARRAY_PROPS.includes(name)) {
      const values = context.resolveStringArray(property.initializer);
      if (values && values.length > 0) {
        data[name] = values;
      }
    }
  }
  if (!data.slug || !data.title || !data.group || !data.description) {
    throw new Error(
      `${context.file}: a page is missing required metadata (${data.slug ?? data.title ?? "unknown"})`,
    );
  }
  if (context.seen.has(data.slug)) {
    throw new Error(`duplicate slug "${data.slug}" while generating catalog metadata`);
  }
  context.seen.add(data.slug);
  return { ...data, module: context.module, exportName: context.exportName };
}

function makeResolver(sourceFile, file) {
  const constants = new Map();
  for (const statement of sourceFile.statements) {
    if (!ts.isVariableStatement(statement)) {
      continue;
    }
    for (const declaration of statement.declarationList.declarations) {
      if (ts.isIdentifier(declaration.name) && declaration.initializer) {
        constants.set(declaration.name.text, declaration.initializer);
      }
    }
  }

  function resolveString(node, stack = new Set()) {
    const current = unwrapExpression(node);
    const literal = literalText(current);
    if (literal !== undefined) {
      return literal;
    }
    if (ts.isIdentifier(current)) {
      if (stack.has(current.text)) {
        return undefined;
      }
      const initializer = constants.get(current.text);
      if (!initializer) {
        return undefined;
      }
      const nextStack = new Set(stack);
      nextStack.add(current.text);
      return resolveString(initializer, nextStack);
    }
    return undefined;
  }

  function resolveStringArray(node, stack = new Set()) {
    const current = unwrapExpression(node);
    if (ts.isIdentifier(current)) {
      if (stack.has(current.text)) {
        throw new Error(`${file}: circular constant "${current.text}" in metadata`);
      }
      const initializer = constants.get(current.text);
      if (!initializer) {
        throw new Error(`${file}: unresolved constant "${current.text}" in metadata`);
      }
      const nextStack = new Set(stack);
      nextStack.add(current.text);
      return resolveStringArray(initializer, nextStack);
    }
    if (!ts.isArrayLiteralExpression(current)) {
      throw new Error(
        `${file}: metadata array must be a string literal array or constant (found ${current.getText(sourceFile).slice(0, 80)})`,
      );
    }
    const values = [];
    for (const element of current.elements) {
      if (ts.isSpreadElement(element)) {
        values.push(...resolveStringArray(element.expression, stack));
      } else {
        const value = literalText(unwrapExpression(element));
        if (value === undefined) {
          throw new Error(
            `${file}: unsupported array element in metadata: ${element.getText(sourceFile).slice(0, 80)}`,
          );
        }
        values.push(value);
      }
    }
    return values;
  }

  return { resolveString, resolveStringArray };
}

const pageFiles = fs
  .readdirSync(pagesDir)
  .filter((name) => name.endsWith(".tsx"))
  .map((name) => name.replace(/\.tsx$/u, ""))
  .toSorted();
const expectedOrder = [...MODULE_ORDER].toSorted();
if (JSON.stringify(pageFiles) !== JSON.stringify(expectedOrder)) {
  const missing = pageFiles.filter((name) => !MODULE_ORDER.includes(name));
  const extra = MODULE_ORDER.filter((name) => !pageFiles.includes(name));
  throw new Error(
    `MODULE_ORDER is out of sync with playground/catalog/pages (unlisted: ${missing.join(", ") || "none"}; missing files: ${extra.join(", ") || "none"})`,
  );
}

let generated = "";
let pageCount = 0;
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
  const { resolveString, resolveStringArray } = makeResolver(sourceFile, file);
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
  const exportDecl = exportStatement?.declarationList.declarations.find(
    (declaration) => ts.isIdentifier(declaration.name) && declaration.name.text === exportName,
  );
  const arrayNode = exportDecl?.initializer;
  if (!arrayNode || !ts.isArrayLiteralExpression(arrayNode)) {
    throw new Error(`${file}: ${exportName} is not an array literal`);
  }
  const context = {
    file,
    module: moduleName,
    exportName,
    seen,
    resolveString,
    resolveStringArray,
  };
  for (const element of arrayNode.elements) {
    const unwrapped = ts.isIdentifier(element)
      ? constObjects.get(element.text)
      : ts.isObjectLiteralExpression(element)
        ? element
        : undefined;
    if (!unwrapped) {
      throw new Error(`${file}: cannot resolve page entry ${element.getText(sourceFile)}`);
    }
    const meta = collectPageObject(unwrapped, context);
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
    generated += `    module: ${JSON.stringify(meta.module)},\n`;
    generated += `    exportName: ${JSON.stringify(meta.exportName)},\n`;
    generated += `  },\n`;
    pageCount += 1;
  }
}

const output = `/* AUTO-GENERATED by scripts/generate-catalog-meta.mjs — do not edit by hand. */
import type { CatalogPage } from "./types.ts";

export interface CatalogPageMeta extends CatalogPage {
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
console.log(`[i484 catalog meta] generated ${pageCount} page metadata entries`);
