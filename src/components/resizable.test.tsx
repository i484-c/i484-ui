import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { I484Provider } from "./provider.tsx";
import type { ResizableSplitProps } from "./resizable.tsx";
import { ResizableSplit } from "./resizable.tsx";

function renderSplit(overrides: Partial<ResizableSplitProps> = {}) {
  return render(
    <ResizableSplit
      first={<div>First panel</div>}
      second={<div>Second panel</div>}
      {...overrides}
    />,
  );
}

function mockSplitRect(element: HTMLElement, width: number, height: number) {
  element.getBoundingClientRect = () =>
    ({
      bottom: height,
      height,
      left: 0,
      right: width,
      toJSON: () => ({}),
      top: 0,
      width,
      x: 0,
      y: 0,
    }) as DOMRect;
}

function firePointer(
  element: Element,
  type: "pointerdown" | "pointermove" | "pointerup",
  init: { button?: number; clientX?: number; clientY?: number; pointerId: number },
) {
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

describe("ResizableSplit", () => {
  it("renders both panels and an accessible horizontal-split separator", () => {
    renderSplit();
    expect(screen.getByText("First panel")).toBeInTheDocument();
    expect(screen.getByText("Second panel")).toBeInTheDocument();

    const separator = screen.getByRole("separator", { name: "パネルのサイズを変更" });
    expect(separator).toHaveAttribute("aria-orientation", "vertical");
    expect(separator).toHaveAttribute("aria-valuemin", "15");
    expect(separator).toHaveAttribute("aria-valuemax", "85");
    expect(separator).toHaveAttribute("aria-valuenow", "50");
    expect(separator).toHaveAttribute("aria-valuetext", "50%");
    expect(separator).toHaveAttribute("tabindex", "0");
  });

  it("allows overriding the separator label", () => {
    renderSplit({ handleLabel: "Resize panels" });
    expect(screen.getByRole("separator", { name: "Resize panels" })).toBeInTheDocument();
  });

  it("adjusts ratio with horizontal arrow keys, Shift, Home and End", () => {
    const onRatioChange = vi.fn();
    renderSplit({ onRatioChange });
    const separator = screen.getByRole("separator");

    fireEvent.keyDown(separator, { key: "ArrowRight" });
    expect(separator).toHaveAttribute("aria-valuenow", "52");
    expect(onRatioChange).toHaveBeenLastCalledWith(0.52);

    fireEvent.keyDown(separator, { key: "ArrowLeft" });
    expect(separator).toHaveAttribute("aria-valuenow", "50");
    expect(onRatioChange).toHaveBeenLastCalledWith(0.5);

    fireEvent.keyDown(separator, { key: "ArrowRight", shiftKey: true });
    expect(separator).toHaveAttribute("aria-valuenow", "55");
    expect(onRatioChange).toHaveBeenLastCalledWith(0.55);

    fireEvent.keyDown(separator, { key: "Home" });
    expect(separator).toHaveAttribute("aria-valuenow", "15");

    fireEvent.keyDown(separator, { key: "End" });
    expect(separator).toHaveAttribute("aria-valuenow", "85");
  });

  it("uses vertical arrow keys for a vertical split", () => {
    renderSplit({ direction: "vertical" });
    const separator = screen.getByRole("separator");
    expect(separator).toHaveAttribute("aria-orientation", "horizontal");

    fireEvent.keyDown(separator, { key: "ArrowDown" });
    expect(separator).toHaveAttribute("aria-valuenow", "52");

    fireEvent.keyDown(separator, { key: "ArrowUp", shiftKey: true });
    expect(separator).toHaveAttribute("aria-valuenow", "47");

    fireEvent.keyDown(separator, { key: "ArrowRight" });
    expect(separator).toHaveAttribute("aria-valuenow", "47");
  });

  it("inverts horizontal arrow keys in RTL", () => {
    render(
      <I484Provider dir="rtl" locale="ar" syncDocument={false}>
        <ResizableSplit first={<div>First</div>} second={<div>Second</div>} />
      </I484Provider>,
    );
    const separator = screen.getByRole("separator");

    fireEvent.keyDown(separator, { key: "ArrowLeft" });
    expect(separator).toHaveAttribute("aria-valuenow", "52");

    fireEvent.keyDown(separator, { key: "ArrowRight" });
    expect(separator).toHaveAttribute("aria-valuenow", "50");
  });

  it("supports controlled ratio and clamps to min/max bounds", () => {
    const onRatioChange = vi.fn();
    const { rerender, unmount } = render(
      <ResizableSplit
        first={<div>First</div>}
        onRatioChange={onRatioChange}
        ratio={0.4}
        second={<div>Second</div>}
      />,
    );
    const separator = screen.getByRole("separator");
    expect(separator).toHaveAttribute("aria-valuenow", "40");

    fireEvent.keyDown(separator, { key: "ArrowRight" });
    expect(onRatioChange).toHaveBeenLastCalledWith(0.42);
    expect(separator).toHaveAttribute("aria-valuenow", "40");

    rerender(
      <ResizableSplit
        first={<div>First</div>}
        onRatioChange={onRatioChange}
        ratio={0.42}
        second={<div>Second</div>}
      />,
    );
    expect(separator).toHaveAttribute("aria-valuenow", "42");
    unmount();

    renderSplit({ defaultRatio: 0.95, maxRatio: 0.7, minRatio: 0.3 });
    const clampedSeparator = screen.getByRole("separator");
    expect(clampedSeparator).toHaveAttribute("aria-valuemin", "30");
    expect(clampedSeparator).toHaveAttribute("aria-valuemax", "70");
    expect(clampedSeparator).toHaveAttribute("aria-valuenow", "70");
  });

  it("drags with pointer events and respects RTL delta direction", () => {
    const onRatioChange = vi.fn();
    const { container, unmount } = renderSplit({ onRatioChange });
    const split = container.firstElementChild as HTMLElement;
    mockSplitRect(split, 200, 100);
    const separator = screen.getByRole("separator");

    firePointer(separator, "pointerdown", { button: 0, clientX: 100, pointerId: 1 });
    firePointer(separator, "pointermove", { clientX: 150, pointerId: 1 });
    firePointer(separator, "pointerup", { clientX: 150, pointerId: 1 });
    expect(separator).toHaveAttribute("aria-valuenow", "75");
    expect(onRatioChange).toHaveBeenLastCalledWith(0.75);
    unmount();

    const rtl = render(
      <I484Provider dir="rtl" locale="ar" syncDocument={false}>
        <ResizableSplit first={<div>RTL First</div>} second={<div>RTL Second</div>} />
      </I484Provider>,
    );
    const rtlSplit = rtl.container.firstElementChild?.firstElementChild as HTMLElement;
    mockSplitRect(rtlSplit, 200, 100);
    const rtlSeparator = screen.getByRole("separator");
    firePointer(rtlSeparator, "pointerdown", { button: 0, clientX: 100, pointerId: 2 });
    firePointer(rtlSeparator, "pointermove", { clientX: 50, pointerId: 2 });
    firePointer(rtlSeparator, "pointerup", { clientX: 50, pointerId: 2 });
    expect(rtlSeparator).toHaveAttribute("aria-valuenow", "75");
  });

  it("has no axe violations", async () => {
    const { container } = renderSplit();
    await expectNoAxeViolations(container);
  });
});
