import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { Cascader } from "./cascader.tsx";
import type { CascaderOption } from "./cascader.tsx";

const options: CascaderOption[] = [
  {
    value: "kanto",
    label: "関東",
    children: [
      {
        value: "tokyo",
        label: "東京",
        children: [
          { value: "shibuya", label: "渋谷" },
          { value: "shinjuku", label: "新宿" },
        ],
      },
      { value: "kanagawa", label: "神奈川" },
    ],
  },
  {
    value: "kansai",
    label: "関西",
    children: [
      { value: "osaka", label: "大阪" },
      { value: "kyoto", label: "京都", disabled: true },
    ],
  },
];

describe("Cascader", () => {
  it("selects a path by click, renders columns, and submits the joined hidden input", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <form>
        <Cascader
          ariaLabel="地域"
          name="area"
          onValueChange={onValueChange}
          options={options}
          showPath
        />
      </form>,
    );

    expect(screen.getByRole("group", { name: "地域" })).toBeInTheDocument();
    expect(screen.getByText("選択してください")).toBeInTheDocument();
    expect(screen.getAllByRole("listbox")).toHaveLength(1);

    await user.click(screen.getByRole("option", { name: "関東" }));
    expect(screen.getByRole("option", { name: "関東" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getAllByRole("listbox")).toHaveLength(2);
    expect(screen.getAllByText("関東")).toHaveLength(2);

    await user.click(screen.getByRole("option", { name: "東京" }));
    expect(screen.getAllByRole("listbox")).toHaveLength(3);
    await user.click(screen.getByRole("option", { name: "渋谷" }));

    expect(onValueChange).toHaveBeenLastCalledWith(["kanto", "tokyo", "shibuya"]);
    expect(screen.getByRole("option", { name: "渋谷" })).toHaveAttribute("aria-selected", "true");

    const form = container.querySelector("form") as HTMLFormElement;
    const hidden = container.querySelector('input[name="area"]') as HTMLInputElement;
    expect(hidden.value).toBe("kanto/tokyo/shibuya");
    expect(new FormData(form).get("area")).toBe("kanto/tokyo/shibuya");

    await user.click(screen.getByRole("option", { name: "関西" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["kansai"]);
    expect(screen.getAllByRole("listbox")).toHaveLength(2);
    expect(screen.getByRole("option", { name: "関東" })).toHaveAttribute("aria-selected", "false");
    expect(screen.getByRole("option", { name: "関西" })).toHaveAttribute("aria-selected", "true");

    await user.click(screen.getByRole("option", { name: "京都" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["kansai"]);
    expect(hidden.value).toBe("kansai");
  });

  it("supports keyboard navigation across columns and skips disabled options", async () => {
    const user = userEvent.setup();
    render(<Cascader ariaLabel="地域" name="area" options={options} />);

    const kanto = screen.getByRole("option", { name: "関東" });
    expect(kanto).toHaveAttribute("tabindex", "0");
    kanto.focus();

    await user.keyboard("{ArrowDown}");
    const kansai = screen.getByRole("option", { name: "関西" });
    expect(kansai).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(kanto).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    const tokyo = screen.getByRole("option", { name: "東京" });
    expect(tokyo).toHaveFocus();
    expect(screen.getAllByRole("listbox")).toHaveLength(2);

    await user.keyboard("{ArrowDown}");
    const kanagawa = screen.getByRole("option", { name: "神奈川" });
    expect(kanagawa).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(tokyo).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    const shibuya = screen.getByRole("option", { name: "渋谷" });
    expect(shibuya).toHaveFocus();
    expect(screen.getAllByRole("listbox")).toHaveLength(3);

    await user.keyboard("{ArrowDown}");
    const shinjuku = screen.getByRole("option", { name: "新宿" });
    expect(shinjuku).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(shinjuku).toHaveAttribute("aria-selected", "true");
    expect((document.querySelector('input[name="area"]') as HTMLInputElement).value).toBe(
      "kanto/tokyo/shinjuku",
    );

    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("option", { name: "東京" })).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(kanto).toHaveFocus();

    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowRight}");
    const osaka = screen.getByRole("option", { name: "大阪" });
    expect(osaka).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(osaka).toHaveFocus();
    expect(screen.getByRole("option", { name: "京都" })).toHaveAttribute("aria-disabled", "true");
  });

  it("supports defaultValue, controlled value, and showPath", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Cascader
        ariaLabel="地域"
        defaultValue={["kanto"]}
        onValueChange={onValueChange}
        options={options}
        showPath
      />,
    );
    expect(screen.getAllByRole("listbox")).toHaveLength(2);
    expect(screen.getByRole("option", { name: "東京" })).toHaveAttribute("aria-selected", "false");

    rerender(
      <Cascader
        ariaLabel="地域"
        onValueChange={onValueChange}
        options={options}
        showPath
        value={["kanto", "tokyo"]}
      />,
    );
    expect(screen.getAllByRole("listbox")).toHaveLength(3);
    expect(screen.getByRole("option", { name: "東京" })).toHaveAttribute("aria-selected", "true");
    await user.click(screen.getByRole("option", { name: "神奈川" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["kanto", "kanagawa"]);
    expect(screen.getByRole("option", { name: "東京" })).toHaveAttribute("aria-selected", "true");
  });

  it("has no detectable axe violations", async () => {
    const { container } = render(
      <Cascader ariaLabel="地域" defaultValue={["kanto", "tokyo"]} options={options} showPath />,
    );
    await expectNoAxeViolations(container);
  });
});
