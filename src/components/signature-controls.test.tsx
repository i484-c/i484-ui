import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { HoldConfirmButton } from "./signature-controls.tsx";

describe("HoldConfirmButton", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("keeps the accessible name aligned with the visible label through hold phases", () => {
    vi.useFakeTimers();
    const onConfirm = vi.fn();
    render(<HoldConfirmButton holdMs={500} idleLabel="削除" onConfirm={onConfirm} />);
    const button = screen.getByRole("button", { name: "削除" });
    expect(button).toHaveAccessibleName("削除");
    expect(button).toHaveAttribute("aria-live", "polite");

    fireEvent.pointerDown(button, { pointerId: 1, pointerType: "mouse" });
    expect(button).toHaveAccessibleName("そのまま長押し...");
    expect(screen.getByRole("button", { name: "そのまま長押し..." })).toBe(button);

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(button).toHaveAccessibleName("確定しました");
    expect(screen.getByRole("button", { name: "確定しました" })).toBe(button);
    for (const icon of button.querySelectorAll("svg")) {
      expect(icon).toHaveAttribute("aria-hidden", "true");
    }

    act(() => {
      vi.advanceTimersByTime(1300);
    });
    expect(button).toHaveAccessibleName("削除");
  });

  it("restores the idle name when a hold is cancelled and passes axe", async () => {
    const onConfirm = vi.fn();
    const { container } = render(<HoldConfirmButton idleLabel="削除" onConfirm={onConfirm} />);
    const button = screen.getByRole("button", { name: "削除" });

    fireEvent.pointerDown(button, { pointerId: 1, pointerType: "mouse" });
    expect(button).toHaveAccessibleName("そのまま長押し...");
    fireEvent.pointerUp(button, { pointerId: 1, pointerType: "mouse" });
    expect(button).toHaveAccessibleName("削除");
    expect(onConfirm).not.toHaveBeenCalled();
    for (const icon of button.querySelectorAll("svg")) {
      expect(icon).toHaveAttribute("aria-hidden", "true");
    }
    await expectNoAxeViolations(container);
  });
});
