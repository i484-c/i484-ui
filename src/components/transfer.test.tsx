import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import type { TransferItem } from "./transfer.tsx";
import { Transfer } from "./transfer.tsx";

const items: TransferItem[] = [
  { key: "apple", label: "Apple", description: "Fruit" },
  { key: "banana", label: "Banana", description: "Fruit" },
  { key: "carrot", label: "Carrot", description: "Vegetable" },
  { key: "tofu", label: "Tofu", description: "Protein", disabled: true },
];

describe("Transfer", () => {
  it("splits items into source and target panels and passes axe", async () => {
    const { container } = render(
      <Transfer
        ariaLabel="項目の移動"
        defaultTargetKeys={["apple"]}
        items={items}
        titles={["未選択", "選択済み"]}
      />,
    );

    expect(screen.getByRole("group", { name: "項目の移動" })).toBeInTheDocument();
    const source = screen.getByRole("region", { name: "未選択" });
    const target = screen.getByRole("region", { name: "選択済み" });

    expect(within(source).getByRole("checkbox", { name: /Banana/ })).toBeInTheDocument();
    expect(within(source).getByRole("checkbox", { name: /Carrot/ })).toBeInTheDocument();
    expect(within(source).getByRole("checkbox", { name: /Tofu/ })).toBeDisabled();
    expect(within(source).queryByRole("checkbox", { name: /Apple/ })).not.toBeInTheDocument();
    expect(within(source).getByText("3")).toBeInTheDocument();

    expect(within(target).getByRole("checkbox", { name: /Apple/ })).toBeInTheDocument();
    expect(within(target).queryByRole("checkbox", { name: /Banana/ })).not.toBeInTheDocument();
    expect(within(target).getByText("1")).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "選択を右へ移動" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "選択を左へ移動" })).toBeDisabled();

    await expectNoAxeViolations(container);
  });

  it("moves checked items and reports targetKeys with the direction", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Transfer defaultTargetKeys={["apple"]} items={items} onChange={onChange} />);

    const moveRight = screen.getByRole("button", { name: "選択を右へ移動" });
    const moveLeft = screen.getByRole("button", { name: "選択を左へ移動" });
    expect(moveRight).toBeDisabled();

    await user.click(screen.getByRole("checkbox", { name: /Banana/ }));
    expect(moveRight).toBeEnabled();
    await user.click(moveRight);
    expect(onChange).toHaveBeenLastCalledWith(["apple", "banana"], "right");
    expect(screen.getByRole("checkbox", { name: /Banana/ })).not.toBeChecked();
    expect(moveRight).toBeDisabled();

    const target = screen.getByRole("region", { name: "移動先" });
    expect(within(target).getByRole("checkbox", { name: /Banana/ })).toBeInTheDocument();
    expect(within(target).getByRole("checkbox", { name: /Apple/ })).toBeInTheDocument();

    await user.click(within(target).getByRole("checkbox", { name: /Apple/ }));
    expect(moveLeft).toBeEnabled();
    await user.click(moveLeft);
    expect(onChange).toHaveBeenLastCalledWith(["banana"], "left");
    expect(
      within(screen.getByRole("region", { name: "移動元" })).getByRole("checkbox", {
        name: /Apple/,
      }),
    ).toBeInTheDocument();
    expect(within(target).queryByRole("checkbox", { name: /Apple/ })).not.toBeInTheDocument();
  });

  it("filters each panel by label and description and can disable search", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Transfer defaultTargetKeys={["apple"]} items={items} />);
    const source = screen.getByRole("region", { name: "移動元" });
    const target = screen.getByRole("region", { name: "移動先" });

    const sourceSearch = within(source).getByRole("searchbox", { name: "移動元を検索" });
    await user.type(sourceSearch, "veg");
    expect(within(source).getByRole("checkbox", { name: /Carrot/ })).toBeInTheDocument();
    expect(within(source).queryByRole("checkbox", { name: /Banana/ })).not.toBeInTheDocument();
    expect(within(source).getByText("1")).toBeInTheDocument();

    await user.clear(sourceSearch);
    await user.type(sourceSearch, "zzz");
    expect(within(source).getByText("該当する項目がありません")).toBeInTheDocument();

    const targetSearch = within(target).getByRole("searchbox", { name: "移動先を検索" });
    await user.type(targetSearch, "fruit");
    expect(within(target).getByRole("checkbox", { name: /Apple/ })).toBeInTheDocument();

    rerender(<Transfer items={items} searchable={false} />);
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  });

  it("prevents selecting or moving disabled items and disabled state", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(<Transfer items={items} onChange={onChange} />);

    const tofu = screen.getByRole("checkbox", { name: /Tofu/ });
    expect(tofu).toBeDisabled();
    await user.click(tofu);
    expect(tofu).not.toBeChecked();
    expect(screen.getByRole("button", { name: "選択を右へ移動" })).toBeDisabled();
    expect(onChange).not.toHaveBeenCalled();

    rerender(<Transfer disabled items={items} onChange={onChange} />);
    expect(screen.getByRole("checkbox", { name: /Apple/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: "選択を右へ移動" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "選択を左へ移動" })).toBeDisabled();
    expect(screen.getByRole("searchbox", { name: "移動元を検索" })).toBeDisabled();
    expect(screen.getByRole("searchbox", { name: "移動先を検索" })).toBeDisabled();
  });

  it("renders hidden inputs for form submission and updates them after moving", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <form>
        <Transfer defaultTargetKeys={["apple", "carrot"]} items={items} name="assigned" />
      </form>,
    );
    const form = container.querySelector("form") as HTMLFormElement;
    expect(new FormData(form).getAll("assigned")).toEqual(["apple", "carrot"]);
    expect(container.querySelectorAll('input[type="hidden"][name="assigned"]')).toHaveLength(2);

    await user.click(screen.getByRole("checkbox", { name: /Banana/ }));
    await user.click(screen.getByRole("button", { name: "選択を右へ移動" }));
    expect(new FormData(form).getAll("assigned")).toEqual(["apple", "banana", "carrot"]);
  });

  it("supports controlled targetKeys and hides counts and search when requested", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(
      <Transfer
        items={items}
        onChange={onChange}
        searchable={false}
        showCount={false}
        targetKeys={["apple"]}
      />,
    );
    const target = screen.getByRole("region", { name: "移動先" });
    expect(within(target).queryByText("1")).not.toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: /Banana/ }));
    await user.click(screen.getByRole("button", { name: "選択を右へ移動" }));
    expect(onChange).toHaveBeenLastCalledWith(["apple", "banana"], "right");
    expect(within(target).queryByRole("checkbox", { name: /Banana/ })).not.toBeInTheDocument();

    rerender(
      <Transfer
        items={items}
        onChange={onChange}
        searchable={false}
        showCount={false}
        targetKeys={["apple", "banana"]}
      />,
    );
    expect(within(target).getByRole("checkbox", { name: /Banana/ })).toBeInTheDocument();

    await user.click(within(target).getByRole("checkbox", { name: /Apple/ }));
    await user.click(screen.getByRole("button", { name: "選択を左へ移動" }));
    expect(onChange).toHaveBeenLastCalledWith(["banana"], "left");
  });
});

describe("Transfer responsive layout labels", () => {
  it("switches to direction-independent labels and vertical icons when stacked", async () => {
    const originalResizeObserver = globalThis.ResizeObserver;
    let resizeCallback: ResizeObserverCallback | null = null;
    class MockResizeObserver {
      constructor(callback: ResizeObserverCallback) {
        resizeCallback = callback;
      }
      disconnect(): void {}
      observe(): void {}
      unobserve(): void {}
    }
    globalThis.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;
    try {
      const { container } = render(
        <Transfer defaultTargetKeys={["apple"]} items={items} onChange={vi.fn()} />,
      );
      const root = container.firstElementChild as HTMLElement;
      expect(root).toHaveAttribute("data-layout", "horizontal");
      expect(screen.getByRole("button", { name: "選択を右へ移動" })).toBeDisabled();
      expect(screen.getByRole("button", { name: "選択を左へ移動" })).toBeDisabled();

      act(() => {
        resizeCallback?.(
          [{ contentRect: { width: 390 } } as ResizeObserverEntry],
          {} as ResizeObserver,
        );
      });

      expect(root).toHaveAttribute("data-layout", "stacked");
      const toTarget = screen.getByRole("button", { name: "選択項目を移動先へ" });
      const toSource = screen.getByRole("button", { name: "選択項目を移動元へ" });
      expect(toTarget).toHaveTextContent("移動");
      expect(toSource).toHaveTextContent("移動");
      expect(screen.queryByRole("button", { name: /右へ移動|左へ移動/u })).not.toBeInTheDocument();
      await expectNoAxeViolations(container);
    } finally {
      globalThis.ResizeObserver = originalResizeObserver;
    }
  });
});
