import path from "node:path";

import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const AXE_PATH = path.resolve(process.cwd(), "node_modules/axe-core/axe.min.js");

interface AxeViolation {
  id: string;
  impact?: string | null;
  nodes: unknown[];
}

async function runAxe(page: Page): Promise<AxeViolation[]> {
  const hasAxe = await page.evaluate(
    () => typeof (window as unknown as { axe?: unknown }).axe !== "undefined",
  );
  if (!hasAxe) {
    await page.addScriptTag({ path: AXE_PATH });
  }
  return page.evaluate(async () => {
    const axe = (
      window as unknown as {
        axe: {
          run: (doc: Document, options: object) => Promise<{ violations: AxeViolation[] }>;
        };
      }
    ).axe;
    const result = await axe.run(document, { resultTypes: ["violations"] });
    return result.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact ?? null,
      nodes: violation.nodes,
    }));
  });
}

const REPRESENTATIVE_ROUTES: ReadonlyArray<{ path: string; title: string }> = [
  { path: "docs/introduction", title: "はじめに" },
  { path: "docs/installation", title: "インストール" },
  { path: "docs/theming", title: "テーマ" },
  { path: "docs/i18n-rtl", title: "i18n と RTL" },
  { path: "docs/accessibility", title: "アクセシビリティ" },
  { path: "docs/security", title: "セキュリティ" },
  { path: "foundations/colors", title: "色" },
  { path: "foundations/typography", title: "書体" },
  { path: "foundations/motion", title: "モーション" },
  { path: "foundations/tokens", title: "トークン" },
  { path: "components/button", title: "Button" },
  { path: "components/card", title: "Card" },
  { path: "components/data-grid", title: "DataGrid" },
  { path: "components/field", title: "Field / Input / Textarea" },
  { path: "components/date-picker", title: "DatePicker" },
  { path: "components/carousel", title: "Carousel" },
  { path: "components/tabs", title: "Tabs" },
  { path: "components/dialog", title: "Dialog" },
  { path: "components/tour", title: "Tour" },
  { path: "components/tree-view", title: "TreeView" },
  { path: "components/theme-bar", title: "ThemeBar" },
  { path: "components/hold-confirm-button", title: "HoldConfirmButton" },
];

test.describe("i484-ui catalog", () => {
  test("home renders hero, stats and category links without errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 })).toContainText("粒立ちで分ける。");
    await expect(page.locator(".docs-categoryCard").first()).toBeVisible();
    const metrics = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      iw: window.innerWidth,
    }));
    expect(metrics.sw).toBeLessThanOrEqual(metrics.iw + 1);
    expect(errors).toEqual([]);
  });

  test("command palette search and Enter navigates to a component page", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 })).toContainText("粒立ちで分ける。");
    await page.keyboard.press("Control+k");
    const input = page.getByRole("combobox", { name: "コマンドを検索" });
    await expect(input).toBeVisible();
    await input.fill("data grid");
    await expect(page.getByRole("option", { name: /DataGrid/u })).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page.locator(".docs-pageTitle")).toHaveText("DataGrid");
    await expect(page).toHaveURL(/#\/components\/data-grid$/u);
  });

  test("sidebar filter navigates to a component and closes mobile drawer", async ({
    page,
  }, testInfo) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const mobile = testInfo.project.name.includes("mobile");
    if (mobile) {
      await page.getByRole("button", { name: "カタログナビゲーションを開く" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
    }
    const scope = mobile ? page.getByRole("dialog") : page.locator(".docs-sidebar");
    await scope.getByRole("searchbox", { name: "カタログを絞り込む" }).fill("calendar");
    await scope.getByRole("link", { name: "Calendar", exact: true }).click();
    await expect(page.locator(".docs-pageTitle")).toHaveText("Calendar");
    if (mobile) {
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }
    const metrics = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      iw: window.innerWidth,
    }));
    expect(metrics.sw).toBeLessThanOrEqual(metrics.iw + 1);
  });

  test("theme, pigment, tint and RTL controls update the document", async ({ page }) => {
    await page.goto("/#/components/button", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "テーマ", exact: true }).click();
    const popover = page.locator(".docs-settingsPopover");
    await expect(popover).toBeVisible();
    await popover.getByRole("button", { name: "ダーク", exact: true }).click();
    await popover.getByRole("button", { name: /朱/u }).click();
    await popover.getByRole("button", { name: "色画用紙", exact: true }).click();
    await popover.getByRole("button", { name: "RTL", exact: true }).click();
    await expect
      .poll(() =>
        page.evaluate(() => ({
          theme: document.documentElement.dataset.i484Theme,
          accent: document.documentElement.dataset.i484Accent,
          tint: document.documentElement.dataset.i484Tint,
          htmlDir: document.documentElement.dir,
          previewDir: document.querySelector(".docs-preview")?.getAttribute("dir"),
          scopeDir: document.querySelector(".docs-previewScope")?.getAttribute("dir"),
          headerDir: document.querySelector(".docs-header")
            ? getComputedStyle(document.querySelector(".docs-header") as Element).direction
            : null,
        })),
      )
      .toEqual({
        theme: "dark",
        accent: "shu",
        tint: "rich",
        htmlDir: "ltr",
        previewDir: "rtl",
        scopeDir: "rtl",
        headerDir: "ltr",
      });
    const metrics = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      iw: window.innerWidth,
    }));
    expect(metrics.sw).toBeLessThanOrEqual(metrics.iw + 1);
    await page.keyboard.press("Escape");
    await expect(popover).toHaveCount(0);
  });

  test("representative docs, foundations and component routes render cleanly", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await page.goto("/", { waitUntil: "networkidle" });
    for (const route of REPRESENTATIVE_ROUTES) {
      pageErrors.length = 0;
      await page.evaluate((hash) => {
        window.location.hash = hash;
      }, `#/${route.path}`);
      await expect(page.locator(".docs-pageTitle")).toHaveText(route.title);
      await page.waitForTimeout(60);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `${route.path} horizontal overflow`).toBeLessThanOrEqual(1);
      expect(pageErrors, `${route.path} page errors`).toEqual([]);
    }
  });

  test("print media hides shell chrome and keeps page content", async ({ page }) => {
    await page.goto("/#/components/button", { waitUntil: "networkidle" });
    await page.emulateMedia({ media: "print" });
    const headerDisplay = await page
      .locator(".docs-header")
      .evaluate((el) => getComputedStyle(el).display);
    const sidebarDisplay = await page
      .locator(".docs-sidebar")
      .evaluate((el) => getComputedStyle(el).display);
    expect(headerDisplay).toBe("none");
    expect(sidebarDisplay).toBe("none");
    await expect(page.locator(".docs-pageTitle")).toBeVisible();
  });

  test("skip link and plain fragments keep the current route without a 404", async ({ page }) => {
    await page.goto("/#/components/button", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("Button");
    await page.keyboard.press("Tab");
    await expect(page.locator(".docs-skipLink")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();
    expect(page.url()).toMatch(/#\/components\/button$/u);
    await page.evaluate(() => {
      window.location.hash = "#main-content";
    });
    await page.waitForTimeout(150);
    await expect(page.locator(".docs-pageTitle")).toHaveText("Button");
    await expect(page.getByText("ページが見つかりません")).toHaveCount(0);
  });

  test("mobile drawer traps focus, reaches the last link, closes and restores focus", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByRole("button", { name: /検索/u }).first()).toBeVisible();
    const openButton = page.getByRole("button", { name: "カタログナビゲーションを開く" });
    await openButton.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() => {
          const panel = document.querySelector<HTMLElement>(".docs-mobilePanel");
          const inner = panel?.querySelector<HTMLElement>(".docs-sidebarInner");
          return panel && inner
            ? {
                height: Math.round(panel.getBoundingClientRect().height),
                scrollable: inner.scrollHeight > inner.clientHeight,
              }
            : null;
        }),
      )
      .toEqual({ height: 844, scrollable: true });
    await page.keyboard.press("Shift+Tab");
    expect(
      await page.evaluate(() => Boolean(document.activeElement?.closest(".docs-mobilePanel"))),
    ).toBe(true);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(openButton).toBeFocused();

    await openButton.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.evaluate(() => {
      const inner = document.querySelector<HTMLElement>(".docs-mobilePanel .docs-sidebarInner");
      if (inner) {
        inner.scrollTop = inner.scrollHeight;
      }
    });
    await page.getByRole("dialog").getByRole("link", { name: "トークン", exact: true }).click();
    await expect(page.locator(".docs-pageTitle")).toHaveText("トークン");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(page.url()).toMatch(/#\/foundations\/tokens$/u);
  });

  test("copy failures surface an error state and status text", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: () => Promise.reject(new Error("clipboard denied")) },
      });
    });
    await page.goto("/#/components/button", { waitUntil: "networkidle" });
    const copyButton = page.locator(".docs-copyCodeBtn").first();
    await copyButton.click();
    await expect(copyButton).toContainText("コピー失敗");
    await expect(copyButton).toHaveAttribute("data-error", "true");
    await expect(page.locator(".docs-codeBlock output").first()).toContainText(
      "コピーに失敗しました",
    );
  });

  test("mobile code blocks collapse, props scroll inside their wrapper and TOC works", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#/components/button", { waitUntil: "networkidle" });
    const toggle = page.locator(".docs-codeToggle").first();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator(".docs-codePre").first()).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator(".docs-codePre").first()).toBeVisible();
    const props = await page.locator(".docs-propsWrap").evaluate((element) => ({
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
    }));
    expect(props.scrollWidth).toBeGreaterThan(props.clientWidth);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(1);

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/#/docs/theming", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-tocBtn")).not.toHaveCount(0);
    const tocButton = page.locator(".docs-tocBtn").nth(2);
    const label = await tocButton.innerText();
    await tocButton.click();
    await expect(page.locator(".docs-tocBtn[aria-current='location']")).toContainText(label);
  });

  test("representative pages pass axe in light, full tint, dark and RTL preview states", async ({
    page,
  }) => {
    await page.goto("/#/components/button", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("Button");
    expect(await runAxe(page), "button light axe").toEqual([]);

    await page.getByRole("button", { name: "テーマ", exact: true }).click();
    const popover = page.locator(".docs-settingsPopover");
    await popover.getByRole("button", { name: "フル", exact: true }).click();
    await page.keyboard.press("Escape");
    await expect(page.locator("html")).toHaveAttribute("data-i484-tint", "full");
    await expect(page.locator(".docs-settingsPopover")).toHaveCount(0);
    await page.waitForTimeout(500);
    expect(await runAxe(page), "button light full axe").toEqual([]);

    await page.getByRole("button", { name: "テーマ", exact: true }).click();
    await popover.getByRole("button", { name: "ダーク", exact: true }).click();
    await popover.getByRole("button", { name: /黄蘗/u }).click();
    await popover.getByRole("button", { name: "RTL", exact: true }).click();
    await page.keyboard.press("Escape");
    await expect(page.locator(".docs-settingsPopover")).toHaveCount(0);
    await page.waitForTimeout(500);
    expect(await runAxe(page), "button dark full kihada rtl axe").toEqual([]);

    await page.goto("/#/docs/theming", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("テーマ");
    expect(await runAxe(page), "theming dark full kihada rtl axe").toEqual([]);
  });
});
