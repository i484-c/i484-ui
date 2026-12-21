import axe from "axe-core";
import { expect } from "vitest";

/** Run axe-core in jsdom (layout-dependent color-contrast is verified separately by `pnpm check:contrast`). */
export async function expectNoAxeViolations(container: Element): Promise<void> {
  const results = await axe.run(container, {
    rules: {
      "color-contrast": { enabled: false },
    },
  });
  const summary = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.map((n) => n.html).slice(0, 3),
  }));
  expect(summary).toEqual([]);
}
