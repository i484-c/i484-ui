import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { Watermark } from "./watermark.tsx";

function getOverlay(container: HTMLElement): HTMLElement {
  const overlay = container.querySelector<HTMLElement>('[data-i484-watermark="true"]');
  expect(overlay).not.toBeNull();
  return overlay as HTMLElement;
}

describe("Watermark", () => {
  it("keeps children visible while rendering a non-interactive aria-hidden overlay", async () => {
    const { container } = render(
      <Watermark content="DRAFT">
        <article>
          <h2>見出し</h2>
          <p>本文テキスト</p>
          <button type="button">操作</button>
        </article>
      </Watermark>,
    );

    expect(screen.getByRole("heading", { name: "見出し" })).toBeInTheDocument();
    expect(screen.getByText("本文テキスト")).toBeVisible();
    expect(screen.getByRole("button", { name: "操作" })).toBeVisible();

    const overlay = getOverlay(container);
    expect(overlay).toHaveAttribute("aria-hidden", "true");
    expect(overlay.parentElement).not.toBeNull();
    expect(overlay.parentElement).not.toHaveAttribute("aria-hidden");

    const marks = overlay.querySelectorAll("text");
    expect(marks.length).toBeGreaterThanOrEqual(12);
    expect(marks.length).toBeLessThanOrEqual(48);
    for (const mark of marks) {
      expect(mark.textContent).toBe("DRAFT");
    }

    await expectNoAxeViolations(container);
  });

  it("cycles array content deterministically", () => {
    const { container } = render(<Watermark content={["秘", "社外秘"]} />);
    const texts = Array.from(getOverlay(container).querySelectorAll("text")).map(
      (span) => span.textContent,
    );
    expect(texts.length).toBeGreaterThanOrEqual(4);
    expect(new Set(texts)).toEqual(new Set(["秘", "社外秘"]));
    expect(texts[0]).toBe("秘");
    expect(texts[1]).toBe("社外秘");
    expect(texts[2]).toBe("秘");
    expect(texts[3]).toBe("社外秘");
  });

  it("applies opacity, rotate, gap, zIndex and color styles", () => {
    const { container } = render(
      <Watermark
        color="rgb(12, 34, 56)"
        content="CONFIDENTIAL"
        gap={48}
        opacity={0.2}
        rotate={-15}
        zIndex={7}
      />,
    );

    const overlay = getOverlay(container);
    expect(overlay).toHaveStyle({ opacity: "0.2", zIndex: "7" });
    expect(overlay.style.color).toBe("rgb(12, 34, 56)");
    expect(overlay.style.getPropertyValue("--i484-watermark-rotate")).toBe("-15deg");
    expect(overlay.getAttribute("viewBox")).toBe("0 0 288 384");
    const first = overlay.querySelector("text");
    expect(first).not.toBeNull();
    expect(first?.getAttribute("transform")).toBe("rotate(-15 24 24)");
  });

  it("uses token-based defaults and clamps out-of-range opacity", () => {
    const { container } = render(<Watermark content="控えめ" opacity={3} />);
    const overlay = getOverlay(container);
    expect(overlay.style.color).toBe("var(--i484-ink)");
    expect(overlay.style.opacity).toBe("1");
    expect(overlay.getAttribute("viewBox")).toBe("0 0 576 480");
    expect(overlay.style.getPropertyValue("--i484-watermark-rotate")).toBe("-24deg");
    const first = overlay.querySelector("text");
    expect(first?.getAttribute("transform")).toBe("rotate(-24 48 48)");
  });
});
