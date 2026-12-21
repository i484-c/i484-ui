import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { I484Provider } from "./provider.tsx";
import { DetentSlider } from "./signature-controls.tsx";
import { CompareCurtain } from "./signature-phase-b.tsx";
import { PeelRevealCard, SwipeDismissCard } from "./signature-surfaces.tsx";

const COMPONENT_DIR = dirname(fileURLToPath(import.meta.url));

function readComponentCss(fileName: string): string {
  return readFileSync(join(COMPONENT_DIR, fileName), "utf8");
}

function rtlRuleBody(css: string, className: string): string {
  const re = new RegExp(
    `:global\\(\\[dir="rtl"\\]\\)\\s+\\.${className.replaceAll(".", "\\.")}\\s*\\{([^}]*)\\}`,
  );
  const match = re.exec(css);
  expect(match, `missing RTL override for .${className}`).not.toBeNull();
  return match?.[1] ?? "";
}

function mockRect(element: HTMLElement, left: number, width: number): void {
  element.getBoundingClientRect = () =>
    ({
      bottom: 44,
      height: 44,
      left,
      right: left + width,
      toJSON: () => ({}),
      top: 0,
      width,
      x: left,
      y: 0,
    }) as DOMRect;
}

function firePointer(
  element: Element,
  type: "pointerdown" | "pointermove" | "pointerup",
  init: { button?: number; clientX?: number; clientY?: number; pointerId: number },
): void {
  const event = new MouseEvent(type, {
    bubbles: true,
    button: init.button ?? 0,
    cancelable: true,
    clientX: init.clientX ?? 0,
    clientY: init.clientY ?? 0,
  });
  Object.defineProperty(event, "pointerId", { value: init.pointerId });
  fireEvent(element, event);
}

function translateX(transform: string): number {
  const match = /translate3d\((-?[\d.]+)px/u.exec(transform);
  return match ? Number.parseFloat(match[1] ?? "0") : 0;
}

function renderRtl(children: ReactNode) {
  return render(
    <I484Provider dir="rtl" locale="ar" syncDocument={false}>
      {children}
    </I484Provider>,
  );
}

describe("DetentSlider RTL interactions", () => {
  it("maps arrow keys to visual direction in RTL", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderRtl(<DetentSlider defaultValue={50} onValueChange={onValueChange} step={25} />);
    const slider = screen.getByRole("slider");
    slider.focus();

    await user.keyboard("{ArrowLeft}");
    expect(slider).toHaveAttribute("aria-valuenow", "75");
    expect(onValueChange).toHaveBeenLastCalledWith(75);

    await user.keyboard("{ArrowRight}");
    expect(slider).toHaveAttribute("aria-valuenow", "50");

    await user.keyboard("{ArrowUp}");
    expect(slider).toHaveAttribute("aria-valuenow", "75");

    await user.keyboard("{ArrowDown}");
    expect(slider).toHaveAttribute("aria-valuenow", "50");
  });

  it("inverts pointer-to-value mapping in RTL and uses logical positioning", () => {
    const onValueChange = vi.fn();
    const { container } = renderRtl(
      <DetentSlider defaultValue={0} onValueChange={onValueChange} max={100} min={0} step={25} />,
    );
    const slider = screen.getByRole("slider");
    const rail = container.querySelector(".detentRail") as HTMLElement;
    const thumb = container.querySelector(".detentThumb") as HTMLElement;
    mockRect(rail, 0, 200);

    // Physical x=50 (25% from the left) is 75% from the inline-start in RTL.
    firePointer(slider, "pointerdown", { clientX: 50, pointerId: 1 });
    expect(slider).toHaveAttribute("aria-valuenow", "75");
    expect(onValueChange).toHaveBeenLastCalledWith(75);
    expect(thumb.getAttribute("style")).toContain("inset-inline-start");
    expect(thumb.getAttribute("style")).not.toContain("left:");
  });

  it("preserves LTR keyboard and pointer mapping", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <DetentSlider defaultValue={50} onValueChange={onValueChange} step={25} />,
    );
    const slider = screen.getByRole("slider");
    slider.focus();

    await user.keyboard("{ArrowRight}");
    expect(slider).toHaveAttribute("aria-valuenow", "75");
    await user.keyboard("{ArrowLeft}");
    expect(slider).toHaveAttribute("aria-valuenow", "50");

    const rail = container.querySelector(".detentRail") as HTMLElement;
    mockRect(rail, 0, 200);
    firePointer(slider, "pointerdown", { clientX: 50, pointerId: 2 });
    expect(slider).toHaveAttribute("aria-valuenow", "25");
  });
});

describe("CompareCurtain RTL interactions", () => {
  it("moves the divider visually with arrow keys in RTL and keeps value semantics", async () => {
    const user = userEvent.setup();
    const onSplitChange = vi.fn();
    renderRtl(
      <CompareCurtain
        after={<span>After</span>}
        before={<span>Before</span>}
        defaultSplit={50}
        onSplitChange={onSplitChange}
      />,
    );
    const slider = screen.getByRole("slider");
    expect(slider).toHaveAttribute("aria-valuemin", "4");
    expect(slider).toHaveAttribute("aria-valuemax", "96");
    expect(slider).toHaveAttribute("aria-valuenow", "50");
    slider.focus();

    // ArrowLeft moves the knob physically left (toward inline-end in RTL), increasing split.
    await user.keyboard("{ArrowLeft}");
    expect(slider).toHaveAttribute("aria-valuenow", "55");
    expect(onSplitChange).toHaveBeenLastCalledWith(55);

    await user.keyboard("{ArrowRight}");
    expect(slider).toHaveAttribute("aria-valuenow", "50");

    await user.keyboard("{Home}");
    expect(slider).toHaveAttribute("aria-valuenow", "10");

    await user.keyboard("{End}");
    expect(slider).toHaveAttribute("aria-valuenow", "90");
  });

  it("inverts pointer split in RTL while LTR keeps existing behavior", () => {
    const { container, unmount } = renderRtl(
      <CompareCurtain after={<span>After</span>} before={<span>Before</span>} defaultSplit={50} />,
    );
    const wrap = container.querySelector(".curtainWrap") as HTMLElement;
    const slider = screen.getByRole("slider");
    mockRect(wrap, 0, 200);

    // Physical x=150 (75% from the left) equals 25% from the inline-start in RTL.
    firePointer(slider, "pointerdown", { clientX: 150, pointerId: 1 });
    expect(slider).toHaveAttribute("aria-valuenow", "25");
    expect(wrap.getAttribute("style")).toContain("--split");
    expect(wrap.style.getPropertyValue("--split")).toBe("25%");
    unmount();

    const ltr = render(
      <CompareCurtain after={<span>After</span>} before={<span>Before</span>} defaultSplit={50} />,
    );
    const ltrWrap = ltr.container.querySelector(".curtainWrap") as HTMLElement;
    const ltrSlider = ltr.getByRole("slider");
    mockRect(ltrWrap, 0, 200);
    firePointer(ltrSlider, "pointerdown", { clientX: 150, pointerId: 2 });
    expect(ltrSlider).toHaveAttribute("aria-valuenow", "75");
  });

  it("keeps LTR arrow keys unchanged", async () => {
    const user = userEvent.setup();
    render(
      <CompareCurtain after={<span>After</span>} before={<span>Before</span>} defaultSplit={50} />,
    );
    const slider = screen.getByRole("slider");
    slider.focus();
    await user.keyboard("{ArrowLeft}");
    expect(slider).toHaveAttribute("aria-valuenow", "45");
    await user.keyboard("{ArrowRight}");
    expect(slider).toHaveAttribute("aria-valuenow", "50");
  });
});

describe("PeelRevealCard RTL interactions", () => {
  it("peels when swiping toward inline-end in RTL", () => {
    const { container } = renderRtl(
      <PeelRevealCard cover={<span>Cover</span>} reveal={<span>Reveal</span>} />,
    );
    const cover = container.querySelector(".peelCover") as HTMLElement;

    // RTL inline-end is visually left, so peeling is a rightward swipe.
    firePointer(cover, "pointerdown", { clientX: 150, pointerId: 1 });
    firePointer(cover, "pointerup", { clientX: 250, pointerId: 1 });
    expect(cover).toHaveAttribute("aria-expanded", "true");
    expect(cover.className).toContain("peelCoverPeeled");
  });

  it("suppresses the trailing click after a mouse swipe so the state does not double-toggle", () => {
    const { container } = render(
      <PeelRevealCard cover={<span>Cover</span>} reveal={<span>Reveal</span>} />,
    );
    const cover = container.querySelector(".peelCover") as HTMLElement;

    firePointer(cover, "pointerdown", { clientX: 250, pointerId: 1 });
    firePointer(cover, "pointerup", { clientX: 150, pointerId: 1 });
    fireEvent.click(cover);
    expect(cover).toHaveAttribute("aria-expanded", "true");

    firePointer(cover, "pointerdown", { clientX: 150, pointerId: 2 });
    firePointer(cover, "pointerup", { clientX: 250, pointerId: 2 });
    fireEvent.click(cover);
    expect(cover).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(cover);
    expect(cover).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(cover, { key: "Enter" });
    fireEvent.click(cover);
    expect(cover).toHaveAttribute("aria-expanded", "false");
  });

  it("preserves LTR swipe direction and unpeel gesture", () => {
    const { container, unmount } = render(
      <PeelRevealCard cover={<span>Cover</span>} reveal={<span>Reveal</span>} />,
    );
    const cover = container.querySelector(".peelCover") as HTMLElement;

    firePointer(cover, "pointerdown", { clientX: 250, pointerId: 1 });
    firePointer(cover, "pointerup", { clientX: 150, pointerId: 1 });
    expect(cover).toHaveAttribute("aria-expanded", "true");
    unmount();

    const rtl = renderRtl(
      <PeelRevealCard defaultPeeled cover={<span>Cover</span>} reveal={<span>Reveal</span>} />,
    );
    const rtlCover = rtl.container.querySelector(".peelCover") as HTMLElement;
    firePointer(rtlCover, "pointerdown", { clientX: 250, pointerId: 2 });
    firePointer(rtlCover, "pointerup", { clientX: 150, pointerId: 2 });
    expect(rtlCover).toHaveAttribute("aria-expanded", "false");
  });
});

describe("SwipeDismissCard RTL interactions", () => {
  it("dismisses on a swipe toward inline-end (visually left) in RTL", async () => {
    const onDismiss = vi.fn();
    const { container } = renderRtl(
      <SwipeDismissCard onDismiss={onDismiss}>Notice</SwipeDismissCard>,
    );
    const card = container.querySelector(".swipeCard") as HTMLElement;
    const pill = container.querySelector(".swipeConfirmPill") as HTMLElement;

    // RTL dismiss gesture is a rightward swipe, moving the card visually right.
    firePointer(card, "pointerdown", { clientX: 100, clientY: 0, pointerId: 1 });
    firePointer(card, "pointermove", { clientX: 200, clientY: 0, pointerId: 1 });
    expect(translateX(card.style.transform)).toBeGreaterThan(0);
    expect(pill.className).toContain("swipeConfirmPillArmed");
    expect(Number(pill.style.opacity)).toBeGreaterThan(0);

    firePointer(card, "pointerup", { clientX: 200, clientY: 0, pointerId: 1 });
    await waitFor(() => expect(onDismiss).toHaveBeenCalledTimes(1));
  });

  it("keeps LTR swipe-left dismissal and rejects the opposite direction", async () => {
    const onDismiss = vi.fn();
    const { container } = render(<SwipeDismissCard onDismiss={onDismiss}>Notice</SwipeDismissCard>);
    const card = container.querySelector(".swipeCard") as HTMLElement;
    const pill = container.querySelector(".swipeConfirmPill") as HTMLElement;

    firePointer(card, "pointerdown", { clientX: 100, clientY: 0, pointerId: 1 });
    firePointer(card, "pointermove", { clientX: 200, clientY: 0, pointerId: 1 });
    expect(translateX(card.style.transform)).toBeGreaterThan(0);
    expect(pill.className).not.toContain("swipeConfirmPillArmed");
    firePointer(card, "pointerup", { clientX: 200, clientY: 0, pointerId: 1 });
    expect(onDismiss).not.toHaveBeenCalled();

    firePointer(card, "pointerdown", { clientX: 200, clientY: 0, pointerId: 2 });
    firePointer(card, "pointermove", { clientX: 100, clientY: 0, pointerId: 2 });
    expect(translateX(card.style.transform)).toBeLessThan(0);
    expect(pill.className).toContain("swipeConfirmPillArmed");
    firePointer(card, "pointerup", { clientX: 100, clientY: 0, pointerId: 2 });
    await waitFor(() => expect(onDismiss).toHaveBeenCalledTimes(1));
  });

  it("rejects the opposite direction in RTL", () => {
    const onDismiss = vi.fn();
    const { container } = renderRtl(
      <SwipeDismissCard onDismiss={onDismiss}>Notice</SwipeDismissCard>,
    );
    const card = container.querySelector(".swipeCard") as HTMLElement;
    const pill = container.querySelector(".swipeConfirmPill") as HTMLElement;

    firePointer(card, "pointerdown", { clientX: 200, clientY: 0, pointerId: 1 });
    firePointer(card, "pointermove", { clientX: 100, clientY: 0, pointerId: 1 });
    expect(translateX(card.style.transform)).toBeLessThan(0);
    expect(pill.className).not.toContain("swipeConfirmPillArmed");
    firePointer(card, "pointerup", { clientX: 100, clientY: 0, pointerId: 1 });
    expect(onDismiss).not.toHaveBeenCalled();
  });
});

describe("RTL CSS transform overrides", () => {
  const grainsCss = readComponentCss("signature-grains.module.css");
  const phaseBCss = readComponentCss("signature-phase-b.module.css");

  it("mirrors progress gauge origins and peel direction in signature-grains CSS", () => {
    expect(rtlRuleBody(grainsCss, "holdGauge")).toContain("transform-origin: right center");
    expect(rtlRuleBody(grainsCss, "detentFill")).toContain("transform-origin: right center");
    expect(rtlRuleBody(grainsCss, "peelCoverPeeled")).toContain(
      "transform: translate3d(calc(100% - 42px), 0, 0)",
    );
    expect(grainsCss).toContain("transition: inset-inline-start");
  });

  it("mirrors undo gauge and compare curtain geometry in signature-phase-b CSS", () => {
    expect(rtlRuleBody(phaseBCss, "undoToastGauge")).toContain("transform-origin: right center");
    expect(rtlRuleBody(phaseBCss, "curtainTop")).toContain(
      "clip-path: inset(0 0 0 calc(100% - var(--split, 50%)))",
    );
    expect(rtlRuleBody(phaseBCss, "curtainLine")).toContain("translate3d(50%, 0, 0)");
    expect(rtlRuleBody(phaseBCss, "curtainKnob")).toContain("translate3d(50%, -50%, 0) scale(1)");
    expect(rtlRuleBody(phaseBCss, "curtainKnobDragging")).toContain(
      "translate3d(50%, -50%, 0) scale(var(--i484-press-scale))",
    );
  });
});
