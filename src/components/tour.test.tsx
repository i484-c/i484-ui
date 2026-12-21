import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { Tour, type TourStep } from "./tour.tsx";

const STEPS: TourStep[] = [
  { target: "#tour-target", title: "ステップ1", content: "最初の説明", placement: "bottom" },
  { target: "#tour-target", title: "ステップ2", content: "次の説明", placement: "top" },
  { target: "#missing-target", title: "ステップ3", content: "最後の説明", placement: "bottom" },
];

const originalGetBoundingClientRect = HTMLElement.prototype.getBoundingClientRect;

function mockRect(element: HTMLElement, rect: Partial<DOMRect>): void {
  const value = {
    bottom: 0,
    height: 0,
    left: 0,
    right: 0,
    toJSON: () => ({}),
    top: 0,
    width: 0,
    x: 0,
    y: 0,
    ...rect,
  } as DOMRect;
  element.getBoundingClientRect = () => value;
}

function addTarget(id = "tour-target"): HTMLElement {
  const element = document.createElement("button");
  element.id = id;
  element.textContent = "対象";
  element.type = "button";
  document.body.appendChild(element);
  mockRect(element, {
    bottom: 160,
    height: 40,
    left: 100,
    right: 260,
    top: 120,
    width: 160,
    x: 100,
    y: 120,
  });
  return element;
}

afterEach(() => {
  document.getElementById("tour-target")?.remove();
  HTMLElement.prototype.getBoundingClientRect = originalGetBoundingClientRect;
});

describe("Tour", () => {
  it("highlights the target, positions the card nearby and fires next/prev/finish", async () => {
    addTarget();
    const user = userEvent.setup();
    const onCurrentChange = vi.fn();
    const onClose = vi.fn();
    const onFinish = vi.fn();

    const { container } = render(
      <Tour
        defaultCurrent={1}
        onClose={onClose}
        onCurrentChange={onCurrentChange}
        onFinish={onFinish}
        open
        steps={STEPS}
      />,
    );

    const highlight = container.querySelector<HTMLElement>('[data-i484-tour-highlight="true"]');
    expect(highlight).not.toBeNull();
    expect(highlight?.style.left).toBe("100px");
    expect(highlight?.style.top).toBe("120px");
    expect(highlight?.style.width).toBe("160px");
    expect(highlight?.style.height).toBe("40px");

    const card = screen.getByRole("dialog", { name: "ステップ2" });
    // target center = 100 + 160 / 2 = 180; fallback card width 320 -> left = 180 - 160 = 20.
    // placement "top": top = 120 - 12 - 180 = -72 -> clamped to viewport margin 12.
    expect(card.style.left).toBe("20px");
    expect(card.style.top).toBe("12px");
    expect(screen.getByText("2 / 3")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "前へ" }));
    expect(onCurrentChange).toHaveBeenLastCalledWith(0);
    expect(screen.getByRole("dialog", { name: "ステップ1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "前へ" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "次へ" }));
    expect(onCurrentChange).toHaveBeenLastCalledWith(1);
    await user.click(screen.getByRole("button", { name: "次へ" }));
    expect(onCurrentChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole("dialog", { name: "ステップ3" })).toBeInTheDocument();
    expect(screen.getByText("3 / 3")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "完了" }));
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("supports uncontrolled and controlled current index", async () => {
    addTarget();
    const user = userEvent.setup();
    const onCurrentChange = vi.fn();
    const { rerender } = render(<Tour onCurrentChange={onCurrentChange} open steps={STEPS} />);
    expect(screen.getByRole("dialog", { name: "ステップ1" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "次へ" }));
    expect(screen.getByRole("dialog", { name: "ステップ2" })).toBeInTheDocument();
    expect(onCurrentChange).toHaveBeenLastCalledWith(1);

    onCurrentChange.mockClear();
    rerender(<Tour current={0} onCurrentChange={onCurrentChange} open steps={STEPS} />);
    expect(screen.getByRole("dialog", { name: "ステップ1" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "次へ" }));
    expect(onCurrentChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByRole("dialog", { name: "ステップ1" })).toBeInTheDocument();

    rerender(<Tour current={1} onCurrentChange={onCurrentChange} open steps={STEPS} />);
    expect(screen.getByRole("dialog", { name: "ステップ2" })).toBeInTheDocument();
  });

  it("closes on Escape unless closeOnEscape is false and supports arrow keys", async () => {
    addTarget();
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onCurrentChange = vi.fn();
    const { rerender } = render(
      <Tour onClose={onClose} onCurrentChange={onCurrentChange} open steps={STEPS} />,
    );

    await user.keyboard("{ArrowRight}");
    expect(onCurrentChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByRole("dialog", { name: "ステップ2" })).toBeInTheDocument();
    await user.keyboard("{ArrowLeft}");
    expect(onCurrentChange).toHaveBeenLastCalledWith(0);

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);

    onClose.mockClear();
    rerender(
      <Tour
        closeOnEscape={false}
        onClose={onClose}
        onCurrentChange={onCurrentChange}
        open
        steps={STEPS}
      />,
    );
    await user.keyboard("{Escape}");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("centers the card with no highlight when the target is missing, and when placement is center", () => {
    addTarget();
    const { rerender } = render(
      <Tour open steps={[{ target: "#not-here", title: "見つからない", content: "中央表示" }]} />,
    );
    const centered = screen.getByRole("dialog", { name: "見つからない" });
    // viewport 1024x768, fallback card 320x180 -> (1024-320)/2 = 352, (768-180)/2 = 294.
    expect(centered.style.left).toBe("352px");
    expect(centered.style.top).toBe("294px");
    expect(document.querySelector('[data-i484-tour-highlight="true"]')).toBeNull();

    rerender(
      <Tour
        open
        steps={[
          { target: "#tour-target", title: "中央", content: "中央配置", placement: "center" },
        ]}
      />,
    );
    const centerCard = screen.getByRole("dialog", { name: "中央" });
    expect(centerCard.style.left).toBe("352px");
    expect(centerCard.style.top).toBe("294px");
    expect(document.querySelector('[data-i484-tour-highlight="true"]')).not.toBeNull();
  });

  it("shows the skip button by default, hides it with showSkip=false and calls onClose", async () => {
    addTarget();
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { rerender } = render(<Tour onClose={onClose} open steps={STEPS} />);
    const skip = screen.getByRole("button", { name: "スキップ" });
    await user.click(skip);
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(<Tour onClose={onClose} open showSkip={false} steps={STEPS} />);
    expect(screen.queryByRole("button", { name: "スキップ" })).not.toBeInTheDocument();
  });

  it("moves focus into the card, wires aria ids, supports ariaLabel override and restores focus", async () => {
    addTarget();
    const user = userEvent.setup();
    const onCurrentChange = vi.fn();
    const onClose = vi.fn();

    const { rerender } = render(
      <>
        <button type="button">起点ボタン</button>
        <Tour onClose={onClose} onCurrentChange={onCurrentChange} open={false} steps={STEPS} />
      </>,
    );
    const origin = screen.getByRole("button", { name: "起点ボタン" });
    origin.focus();
    expect(origin).toHaveFocus();

    rerender(
      <>
        <button type="button">起点ボタン</button>
        <Tour onClose={onClose} onCurrentChange={onCurrentChange} open steps={STEPS} />
      </>,
    );
    const dialog = screen.getByRole("dialog", { name: "ステップ1" });
    expect(dialog).toHaveAttribute("aria-modal", "false");
    expect(dialog).toHaveAccessibleDescription("最初の説明");
    const titleId = dialog.getAttribute("aria-labelledby");
    expect(titleId).toBeTruthy();
    expect(document.getElementById(titleId ?? "")).toHaveTextContent("ステップ1");
    expect(dialog).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "次へ" }));
    expect(screen.getByRole("dialog", { name: "ステップ2" })).toHaveFocus();

    rerender(
      <>
        <button type="button">起点ボタン</button>
        <Tour onClose={onClose} onCurrentChange={onCurrentChange} open={false} steps={STEPS} />
      </>,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(origin).toHaveFocus();

    rerender(
      <>
        <button type="button">起点ボタン</button>
        <Tour ariaLabel="オンボーディング" onClose={onClose} open steps={STEPS} />
      </>,
    );
    expect(screen.getByRole("dialog", { name: "オンボーディング" })).toBeInTheDocument();
  });

  it("renders nothing when closed or when steps are empty", () => {
    const { container, rerender } = render(<Tour open={false} steps={STEPS} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<Tour open steps={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("has no axe violations", async () => {
    addTarget();
    const { container } = render(<Tour open steps={STEPS} />);
    await expectNoAxeViolations(container);
  });
});
