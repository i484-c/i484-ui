import { expect, test } from "@playwright/test";

const SCENARIOS = [
  { name: "light-ai", query: "?tab=components&theme=light&accent=ai&tint=standard" },
  { name: "dark-kihada", query: "?tab=components&theme=dark&accent=kihada&tint=standard" },
  { name: "light-kihada-rich", query: "?tab=components&theme=light&accent=kihada&tint=rich" },
  { name: "mobile-demo", query: "?tab=app-demo&theme=dark&accent=seiji&tint=deep" },
];

for (const scenario of SCENARIOS) {
  test(`playground smoke: ${scenario.name}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        errors.push(msg.text());
      }
    });
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto(`/${scenario.query}`, { waitUntil: "networkidle" });
    await expect(page.locator("#root")).not.toBeEmpty();

    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      bodyText: document.body.innerText.length,
    }));
    expect(metrics.bodyText).toBeGreaterThan(80);
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth + 1);
    expect(errors).toEqual([]);
  });
}

test("print media hides interactive chrome and keeps content", async ({ page }) => {
  await page.goto("/?tab=components&theme=dark&accent=kihada&tint=standard", {
    waitUntil: "networkidle",
  });
  await page.emulateMedia({ media: "print" });
  const hidden = await page
    .locator(".i484-print-hide")
    .first()
    .evaluate((el) => {
      return getComputedStyle(el).display;
    });
  expect(hidden).toBe("none");
});
