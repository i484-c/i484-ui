import { expect, test } from "@playwright/test";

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
    await popover.getByRole("button", { name: "色紙", exact: true }).click();
    await popover.getByRole("button", { name: "RTL", exact: true }).click();
    await expect
      .poll(() =>
        page.evaluate(() => ({
          theme: document.documentElement.dataset.i484Theme,
          accent: document.documentElement.dataset.i484Accent,
          tint: document.documentElement.dataset.i484Tint,
          dir: document.documentElement.dir,
        })),
      )
      .toEqual({ theme: "dark", accent: "shu", tint: "rich", dir: "rtl" });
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
});
