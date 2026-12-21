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
  { path: "foundations/colors", title: "テーマと色" },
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
  { path: "components/signature", title: "シグネチャー" },
];

test.describe("i484-ui catalog", () => {
  test("home renders the monochrome component index without errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("コンポーネント");
    await expect(page.locator(".docs-homeGroup").first()).toBeVisible();
    await expect(
      page.locator(".docs-homeLink").filter({ hasText: "Button" }).first(),
    ).toBeVisible();
    const shell = await page.evaluate(() => ({
      accent: document.documentElement.dataset.i484Accent ?? null,
      font: getComputedStyle(document.body).fontFamily,
      background: getComputedStyle(document.body).backgroundColor,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    }));
    expect(shell.accent).toBeNull();
    expect(shell.font).toContain("i484 Catalog Sans JP");
    expect(shell.background).toBe("rgb(255, 255, 255)");
    expect(shell.overflow).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });

  test("command palette search and Enter navigates to a component page", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("コンポーネント");
    await page.keyboard.press("Control+k");
    const input = page.getByRole("combobox", { name: "コマンドを検索" });
    await expect(input).toBeVisible();
    await input.fill("data grid");
    await expect(page.getByRole("option", { name: /DataGrid/u })).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page.locator(".docs-pageTitle")).toHaveText("DataGrid");
    await expect(page).toHaveURL(/#\/components\/data-grid$/u);
  });

  test("command palette traps focus, ranks title matches and passes axe when empty", async ({
    page,
  }) => {
    await page.goto("/#/components/button", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("Button");
    await page.keyboard.press("Control+k");
    const dialog = page.locator('[role="dialog"][aria-label="コマンドパレット"]');
    await expect(dialog).toBeVisible();
    const input = page.getByRole("combobox", { name: "コマンドを検索" });
    await expect(input).toBeFocused();
    for (let i = 0; i < 8; i += 1) {
      await page.keyboard.press("Tab");
      expect(
        await page.evaluate(() =>
          Boolean(
            document.activeElement?.closest('[role="dialog"][aria-label="コマンドパレット"]'),
          ),
        ),
      ).toBe(true);
    }
    await page.keyboard.press("Shift+Tab");
    expect(
      await page.evaluate(() =>
        Boolean(document.activeElement?.closest('[role="dialog"][aria-label="コマンドパレット"]')),
      ),
    ).toBe(true);
    await input.fill("テーマ");
    await expect(page.getByRole("option").first()).toContainText("テーマと色");
    await input.fill("色");
    await expect(page.getByRole("option").first()).toContainText("テーマと色");
    await input.fill("zzzzzzzz");
    await expect(page.getByText("一致するコマンドがありません")).toBeVisible();
    expect(await runAxe(page), "empty command palette axe").toEqual([]);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });

  test("date picker popup stays compact and exposes selectable dates", async ({ page }) => {
    await page.goto("/#/components/date-picker", { waitUntil: "networkidle" });
    await page.waitForSelector(".docs-pageTitle");
    await page.locator(".docs-preview button").first().click();
    const popup = page.locator('[class*="datePickerPopup"]').first();
    await expect(popup).toBeVisible();
    const info = await popup.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      return {
        width: Math.round(rect.width),
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        viewport: window.innerWidth,
        enabledButtons: element.querySelectorAll("button:not([disabled])").length,
      };
    });
    expect(info.width).toBeLessThanOrEqual(360);
    expect(info.width).toBeGreaterThanOrEqual(280);
    expect(info.left).toBeGreaterThanOrEqual(0);
    expect(info.right).toBeLessThanOrEqual(info.viewport);
    expect(info.enabledButtons).toBeGreaterThan(20);
  });

  test("RTL preview applies direction to portaled overlays", async ({ page }) => {
    await page.goto("/#/components/button", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "テーマ", exact: true }).click();
    const popover = page.locator(".docs-settingsPopover");
    await popover.getByRole("button", { name: /朱/u }).click();
    await popover.getByRole("button", { name: "RTL", exact: true }).click();
    await page.keyboard.press("Escape");
    await page.goto("/#/components/dialog", { waitUntil: "networkidle" });
    await page.waitForSelector(".docs-pageTitle");
    await page.locator(".docs-preview button").first().click();
    const dialog = page.locator('[role="dialog"]').first();
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate((el) => getComputedStyle(el).direction)).toBe("rtl");
    await page.keyboard.press("Escape");
    await page.goto("/#/components/date-picker", { waitUntil: "networkidle" });
    await page.waitForSelector(".docs-pageTitle");
    await page.locator(".docs-preview button").first().click();
    const popup = page.locator('[class*="datePickerPopup"]').first();
    await expect(popup).toBeVisible();
    expect(await popup.evaluate((el) => getComputedStyle(el).direction)).toBe("rtl");
  });

  test("lazy page load failure shows an error and retry reloads the page", async ({ page }) => {
    let failed = false;
    await page.route("**/pages/actions.tsx*", async (route) => {
      if (!failed) {
        failed = true;
        await route.abort();
      } else {
        await route.continue();
      }
    });
    await page.goto("/#/components/button", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("ページの読み込みに失敗しました。")).toBeVisible({
      timeout: 10000,
    });
    await page.getByRole("button", { name: "再試行" }).click();
    await expect(page.locator(".docs-pageTitle")).toHaveText("Button");
  });

  test("sidebar group expands and navigates, closing the mobile drawer", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const mobile = await page
      .getByRole("button", { name: "カタログナビゲーションを開く" })
      .isVisible();
    if (mobile) {
      await page.getByRole("button", { name: "カタログナビゲーションを開く" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
    }
    const scope = mobile ? page.getByRole("dialog") : page.locator(".docs-sidebar");
    await scope.getByRole("button", { name: /アクション・状態/u }).click();
    await scope.getByRole("link", { name: "Button", exact: true }).click();
    await expect(page.locator(".docs-pageTitle")).toHaveText("Button");
    if (mobile) {
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }
    const metrics = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      iw: window.innerWidth,
    }));
    expect(metrics.sw).toBeLessThanOrEqual(metrics.iw + 1);
  });

  test("theme, pigment, tint and RTL controls update document and preview state", async ({
    page,
  }) => {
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

  test("representative docs, theme and component routes render cleanly", async ({ page }) => {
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

  test("coarse pointer touch targets reach 44px across compact controls", async ({ page }) => {
    await page.goto("/#/components/carousel", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("Carousel");
    const coarse = await page.evaluate(() => window.matchMedia("(pointer: coarse)").matches);
    test.skip(!coarse, "coarse-pointer-only touch target check");
    const size = async (locator: ReturnType<typeof page.locator>) =>
      locator.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        return { width: Math.round(rect.width), height: Math.round(rect.height) };
      });

    const dot = await size(page.locator('[class*="dot_"]').first());
    expect(dot.width).toBeGreaterThanOrEqual(44);
    expect(dot.height).toBeGreaterThanOrEqual(44);

    await page.goto("/#/components/data-grid", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("DataGrid");
    const gridHit = await page
      .locator('input[type="checkbox"]')
      .first()
      .evaluate((element) => {
        const rect = element.closest("label")?.getBoundingClientRect();
        return rect ? { width: Math.round(rect.width), height: Math.round(rect.height) } : null;
      });
    expect(gridHit?.width).toBeGreaterThanOrEqual(44);
    expect(gridHit?.height).toBeGreaterThanOrEqual(44);

    await page.goto("/#/components/file-dropzone", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("FileDropzone");
    const remove = await size(page.locator('[class*="dropFileRemove"]').first());
    expect(remove.width).toBeGreaterThanOrEqual(44);
    expect(remove.height).toBeGreaterThanOrEqual(44);

    await page.goto("/#/components/color-picker", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("ColorPicker");
    const preset = await size(page.locator('[class*="presetButton"]').first());
    expect(preset.width).toBeGreaterThanOrEqual(44);
    expect(preset.height).toBeGreaterThanOrEqual(44);

    await page.goto("/#/components/signature", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-galleryCard")).toHaveCount(18);
    const galleryButton = await size(page.locator(".docs-galleryStage button").first());
    expect(galleryButton.width).toBeGreaterThanOrEqual(44);
    expect(galleryButton.height).toBeGreaterThanOrEqual(44);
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
    const skipDisplay = await page
      .locator(".docs-skipLink")
      .evaluate((el) => getComputedStyle(el).display);
    expect(headerDisplay).toBe("none");
    expect(sidebarDisplay).toBe("none");
    expect(skipDisplay).toBe("none");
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
    await page.evaluate(() => {
      window.location.hash = "#/docs/theming";
    });
    await expect(page.locator(".docs-pageTitle")).toHaveText("テーマと色");
    expect(page.url()).toMatch(/#\/foundations\/colors$/u);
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
          return panel ? Math.round(panel.getBoundingClientRect().height) : null;
        }),
      )
      .toBe(844);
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
    await dialog.getByRole("link", { name: /シグネチャー/u }).click();
    await expect(page.locator(".docs-pageTitle")).toHaveText("シグネチャー");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(page.url()).toMatch(/#\/components\/signature$/u);
  });

  test("signature category opens the gallery overview and links to detail pages", async ({
    page,
  }) => {
    await page.goto("/#/components/signature", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("シグネチャー");
    await expect(page.locator(".docs-galleryCard")).toHaveCount(18);
    const skeleton = await page.locator(".docs-galleryCard").evaluateAll((cards) => ({
      heights: [...new Set(cards.map((card) => Math.round(card.getBoundingClientRect().height)))],
      heads: [
        ...new Set(
          cards.map((card) =>
            Math.round(
              card.querySelector(".docs-galleryHead")?.getBoundingClientRect().height ?? 0,
            ),
          ),
        ),
      ],
      stages: [
        ...new Set(
          cards.map((card) => card.querySelector(".docs-galleryStage")?.clientHeight ?? 0),
        ),
      ],
    }));
    expect(skeleton.heights).toHaveLength(1);
    expect(skeleton.heads).toHaveLength(1);
    expect(skeleton.stages).toHaveLength(1);
    expect(
      await page
        .locator(".docs-galleryStage")
        .evaluateAll((stages) =>
          stages.some(
            (stage) =>
              stage.scrollWidth > stage.clientWidth || stage.scrollHeight > stage.clientHeight,
          ),
        ),
    ).toBe(false);
    await expect(page.locator(".docs-sidebar .docs-navGroupLink")).toHaveAttribute(
      "href",
      "#/components/signature",
    );
    await page.locator(".docs-galleryName").first().click();
    await expect(page.locator(".docs-pageTitle")).toHaveText("HoldConfirmButton");
    await expect(page.locator(".docs-pageEyebrow a")).toHaveText("シグネチャー");
    await page.locator(".docs-pageEyebrow a").click();
    await expect(page.locator(".docs-pageTitle")).toHaveText("シグネチャー");
    await expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(1);

    const stage = page.locator(".docs-galleryStage").first();
    const stageBox = await stage.boundingBox();
    expect(stageBox).not.toBeNull();
    if (stageBox) {
      await page.mouse.move(stageBox.x + stageBox.width / 2, stageBox.y + stageBox.height / 2);
      await page.mouse.wheel(0, 400);
    }
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
    const savedScroll = await page.evaluate(() => window.scrollY);
    await expect(
      page
        .locator(".docs-galleryCard")
        .last()
        .getByRole("button", { name: "長い内容に切り替える" }),
    ).toBeVisible();
    await page.locator(".docs-galleryName").last().click();
    await expect(page.locator(".docs-pageTitle")).toHaveText("AutoHeightGrain");
    await page.goBack();
    await expect(page.locator(".docs-galleryCard")).toHaveCount(18);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(savedScroll - 80);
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

  test("code starts collapsed, props scroll inside their wrapper and API details unfold", async ({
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

    await expect(page.locator(".docs-propsWrap")).toBeHidden();
    await page.locator(".docs-foldSummary").filter({ hasText: "Props / API" }).click();
    await expect(page.locator(".docs-propsWrap")).toBeVisible();
    const props = await page.locator(".docs-propsWrap").evaluate((element) => ({
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
    }));
    expect(props.scrollWidth).toBeGreaterThan(props.clientWidth);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(1);
  });

  test("representative pages pass axe in monochrome, full tint, dark and RTL preview states", async ({
    page,
  }) => {
    await page.goto("/#/components/button", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("Button");
    expect(await runAxe(page), "button monochrome light axe").toEqual([]);

    await page.getByRole("button", { name: "テーマ", exact: true }).click();
    const popover = page.locator(".docs-settingsPopover");
    await popover.getByRole("button", { name: "フル", exact: true }).click();
    await page.keyboard.press("Escape");
    await expect(page.locator("html")).toHaveAttribute("data-i484-tint", "full");
    await expect(page.locator(".docs-settingsPopover")).toHaveCount(0);
    await page.waitForTimeout(500);
    expect(await runAxe(page), "button light full mono axe").toEqual([]);

    await page.getByRole("button", { name: "テーマ", exact: true }).click();
    await popover.getByRole("button", { name: "ダーク", exact: true }).click();
    await popover.getByRole("button", { name: /黄蘗/u }).click();
    await popover.getByRole("button", { name: "RTL", exact: true }).click();
    await page.keyboard.press("Escape");
    await expect(page.locator(".docs-settingsPopover")).toHaveCount(0);
    await page.waitForTimeout(500);
    expect(await runAxe(page), "button dark full kihada rtl axe").toEqual([]);

    await page.goto("/#/foundations/colors", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-pageTitle")).toHaveText("テーマと色");
    expect(await runAxe(page), "theme page dark full kihada rtl axe").toEqual([]);

    await page.goto("/#/components/signature", { waitUntil: "networkidle" });
    await expect(page.locator(".docs-galleryCard")).toHaveCount(18);
    await page.waitForTimeout(500);
    expect(await runAxe(page), "signature gallery dark full kihada rtl axe").toEqual([]);

    const holdButton = page.locator(".docs-galleryCard").first().locator("button").first();
    const holdBox = await holdButton.boundingBox();
    expect(holdBox).not.toBeNull();
    if (holdBox) {
      await page.mouse.move(holdBox.x + holdBox.width / 2, holdBox.y + holdBox.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(900);
      await page.mouse.up();
    }
    await expect(holdButton).toHaveAttribute("aria-label", "削除を確定");
    expect(await runAxe(page), "hold confirm confirmed axe").toEqual([]);
  });
});
