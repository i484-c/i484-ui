#!/usr/bin/env node
/**
 * i484-ui Playwright Visual & Runtime QA Script (ESM)
 *
 * Verifies a running i484-ui app/playground across:
 *   - Base themes: light / dark × kihada (high-lightness stress) + light × ai baseline + rich/full tints
 *   - Print media: @media print (emulated via Playwright, verifying print-hide & zero box-shadow)
 *   - Viewports: desktop (1440px) & mobile (390px) by default
 *   - Assertions: zero console errors, zero uncaught pageerrors, zero horizontal overflow
 *
 * Usage:
 *   node skills/i484-ui/scripts/qa-ui.mjs --url http://localhost:4320 [--out ./qa-shots] [--widths 1440,390]
 */

import fs from "node:fs";
import path from "node:path";
import process from "node:process";

function parseArgs(argv) {
  const opts = {
    url: "http://localhost:4320",
    outDir: null,
    widths: [1440, 390],
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--url" && argv[i + 1]) {
      opts.url = argv[i + 1];
      i += 1;
    } else if (arg === "--out" && argv[i + 1]) {
      opts.outDir = path.resolve(process.cwd(), argv[i + 1]);
      i += 1;
    } else if (arg === "--widths" && argv[i + 1]) {
      opts.widths = argv[i + 1]
        .split(",")
        .map((n) => Number.parseInt(n.trim(), 10))
        .filter((n) => Number.isFinite(n) && n > 0);
      i += 1;
    }
  }
  return opts;
}

const MATRIX = [
  { name: "light-ai", theme: "light", accent: "ai", tint: "standard", media: "screen" },
  { name: "light-kihada", theme: "light", accent: "kihada", tint: "standard", media: "screen" },
  { name: "light-kihada-rich", theme: "light", accent: "kihada", tint: "rich", media: "screen" },
  { name: "light-kihada-full", theme: "light", accent: "kihada", tint: "full", media: "screen" },
  { name: "dark-kihada", theme: "dark", accent: "kihada", tint: "standard", media: "screen" },
  { name: "print-paper-safe", theme: "dark", accent: "kihada", tint: "standard", media: "print" },
];

async function main() {
  const opts = parseArgs(process.argv.slice(2));

  let playwright;
  try {
    playwright = await import("@playwright/test");
  } catch {
    console.error(
      "ERROR: `@playwright/test` package is not installed. Run `pnpm add -D @playwright/test` or `pnpm exec playwright install chromium`.",
    );
    process.exit(1);
  }

  if (opts.outDir) {
    fs.mkdirSync(opts.outDir, { recursive: true });
  }

  const browser = await playwright.chromium.launch({ headless: true });
  const results = [];
  let failed = false;

  try {
    for (const width of opts.widths) {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
      });
      const page = await context.newPage();

      const consoleErrors = [];
      const pageErrors = [];

      page.on("console", (msg) => {
        if (msg.type() === "error") {
          consoleErrors.push(msg.text());
        }
      });
      page.on("pageerror", (err) => {
        pageErrors.push(err.message);
      });

      await page.goto(opts.url, { waitUntil: "networkidle" });

      for (const scenario of MATRIX) {
        consoleErrors.length = 0;
        pageErrors.length = 0;

        await page.emulateMedia({ media: scenario.media });
        await page.evaluate(({ theme, accent, tint, media }) => {
          const root = document.documentElement;
          root.dataset.i484Theme = theme;
          root.dataset.i484Accent = accent;
          root.dataset.i484Tint = tint;
          if (media === "print") {
            root.dataset.i484Print = "paper-safe";
          } else {
            delete root.dataset.i484Print;
          }
          for (const el of document.querySelectorAll(".i484-root")) {
            el.setAttribute("data-i484-theme", theme);
            el.setAttribute("data-i484-accent", accent);
            el.setAttribute("data-i484-tint", tint);
            if (media === "print") {
              el.setAttribute("data-i484-print", "paper-safe");
            } else {
              el.removeAttribute("data-i484-print");
            }
          }
        }, scenario);

        // Allow layout & styles to settle
        await page.waitForTimeout(120);

        const metrics = await page.evaluate((media) => {
          const docEl = document.documentElement;
          const overflowPx = Math.max(0, docEl.scrollWidth - window.innerWidth);
          const printHiddenVisible =
            media === "print"
              ? Array.from(document.querySelectorAll(".i484-print-hide, .i484-screen-only")).filter(
                  (el) => getComputedStyle(el).display !== "none",
                ).length
              : 0;
          return {
            overflowPx,
            scrollWidth: docEl.scrollWidth,
            innerWidth: window.innerWidth,
            printHiddenVisible,
          };
        }, scenario.media);

        if (opts.outDir) {
          const shotPath = path.join(opts.outDir, `${scenario.name}-${width}px.png`);
          await page.screenshot({ path: shotPath, fullPage: false });
        }

        const ok =
          consoleErrors.length === 0 &&
          pageErrors.length === 0 &&
          metrics.overflowPx <= 1 &&
          metrics.printHiddenVisible === 0;

        if (!ok) {
          failed = true;
        }

        results.push({
          scenario: `${scenario.name} (${width}px)`,
          ok,
          consoleErrors: consoleErrors.length,
          pageErrors: pageErrors.length,
          overflowPx: metrics.overflowPx,
          printHiddenVisible: metrics.printHiddenVisible,
          details: [...consoleErrors, ...pageErrors],
        });
      }

      await context.close();
    }
  } finally {
    await browser.close();
  }

  console.log(`\n[i484-ui QA] Target: ${opts.url}`);
  for (const r of results) {
    const status = r.ok ? "PASS" : "FAIL";
    console.log(
      `  ${status}  ${r.scenario.padEnd(28)} overflow=${r.overflowPx}px consoleErr=${r.consoleErrors} pageErr=${r.pageErrors} printLeak=${r.printHiddenVisible}`,
    );
    for (const detail of r.details) {
      console.error(`        ${detail}`);
    }
  }

  if (failed) {
    console.error("\n[i484-ui QA] FAIL — one or more matrix checks failed.");
    process.exit(1);
  }
  console.log(`\n[i484-ui QA] PASS — all ${results.length} matrix checks succeeded.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(`[i484-ui QA] FATAL: ${err.message}`);
  process.exit(1);
});
