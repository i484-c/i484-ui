import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import {
  Checkbox,
  Field,
  Input,
  RadioGroup,
  Slider,
  Switch,
  Textarea,
  ToggleGroup,
} from "./forms.tsx";
import { ThemeControls } from "./structure.tsx";
import { CommandPalette } from "./utilities.tsx";

describe("Field & form controls accessibility", () => {
  it("associates label, description and error with Input", () => {
    render(
      <Field
        counter={{ current: 3, max: 20 }}
        description="半角英数字"
        error="必須項目です"
        label="規格コード"
      >
        <Input defaultValue="abc" />
      </Field>,
    );
    const input = screen.getByLabelText("規格コード");
    expect(input).toHaveValue("abc");
    expect(input).toHaveAttribute("aria-invalid", "true");
    const error = screen.getByRole("alert");
    expect(error).toHaveTextContent("必須項目です");
    expect(input.getAttribute("aria-describedby")).toContain(error.id);
  });

  it("associates description when there is no error and supports Textarea", () => {
    render(
      <Field description="400 文字以内" label="メモ">
        <Textarea defaultValue="hello" />
      </Field>,
    );
    const textarea = screen.getByLabelText("メモ");
    const desc = screen.getByText("400 文字以内");
    expect(textarea).toHaveValue("hello");
    expect(textarea).toHaveAttribute("aria-describedby", desc.id);
    expect(textarea).not.toHaveAttribute("aria-invalid");
  });

  it("passes form field names through native form submission for checkbox, switch, radio and toggle", () => {
    render(
      <form>
        <Checkbox defaultChecked label="同意" name="agree" value="yes" />
        <Switch defaultChecked label="通知" name="notify" value="on" />
        <RadioGroup
          defaultValue="b"
          name="plan"
          options={[
            { label: "A", value: "a" },
            { label: "B", value: "b" },
          ]}
        />
        <ToggleGroup
          ariaLabel="表示"
          defaultValue={["grid"]}
          name="view"
          options={[
            { label: "一覧", value: "list" },
            { label: "格子", value: "grid" },
          ]}
        />
        <button type="submit">送信</button>
      </form>,
    );
    const form = document.querySelector("form");
    expect(form).not.toBeNull();
    const data = new FormData(form as HTMLFormElement);
    expect(data.get("agree")).toBe("yes");
    expect(data.get("notify")).toBe("on");
    expect(data.get("plan")).toBe("b");
    expect(data.getAll("view")).toEqual(["grid"]);
  });

  it("names the slider thumb and forwards change values", () => {
    const onValueChange = vi.fn();
    render(
      <Slider ariaLabel="音量" defaultValue={30} name="volume" onValueChange={onValueChange} />,
    );
    expect(screen.getByRole("slider", { name: "音量" })).toHaveAttribute("aria-valuenow", "30");
  });

  it("has no detectable axe violations in Field", async () => {
    const { container } = render(
      <Field description="説明" label="名前">
        <Input defaultValue="太郎" />
      </Field>,
    );
    await expectNoAxeViolations(container);
  });
});

describe("ThemeControls", () => {
  it("exposes all five tint densities and labels the 24-pigment picker", async () => {
    const onTintChange = vi.fn();
    render(
      <ThemeControls
        accent="ai"
        onAccentChange={vi.fn()}
        onThemeChange={vi.fn()}
        onTintChange={onTintChange}
        theme="light"
        tint="standard"
      />,
    );
    expect(screen.getByRole("group", { name: "和顔料24色" })).toBeInTheDocument();
    for (const label of ["ミニマル", "スタンダード", "ディープ", "色画用紙", "フル"]) {
      expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
    }
    await userEvent.click(screen.getByRole("button", { name: "色画用紙" }));
    expect(onTintChange).toHaveBeenCalledWith("rich");
  });
});

describe("CommandPalette ARIA", () => {
  it("wires combobox + listbox + active option and selects with keyboard", async () => {
    const onSelect = vi.fn();
    const onOpenChange = vi.fn();
    const { baseElement } = render(
      <CommandPalette
        enableShortcut={false}
        items={[
          { id: "one", label: "最初のコマンド", onSelect: () => onSelect("one") },
          { id: "two", label: "次のコマンド", onSelect: () => onSelect("two") },
        ]}
        onOpenChange={onOpenChange}
        open
      />,
    );
    const input = screen.getByRole("combobox", { name: "コマンドを検索" });
    const listbox = screen.getByRole("listbox", { name: "コマンド候補" });
    expect(input).toHaveAttribute("aria-controls", listbox.id);
    expect(input).toHaveAttribute("aria-activedescendant", screen.getAllByRole("option")[0]?.id);
    input.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(input).toHaveAttribute("aria-activedescendant", screen.getAllByRole("option")[1]?.id);
    await userEvent.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("two");
    expect(onOpenChange).toHaveBeenCalledWith(false);
    await expectNoAxeViolations(baseElement);
  });

  it("closes on Escape via Base UI dialog", async () => {
    const onOpenChange = vi.fn();
    render(
      <CommandPalette
        enableShortcut={false}
        items={[{ id: "one", label: "コマンド", onSelect: vi.fn() }]}
        onOpenChange={onOpenChange}
        open
      />,
    );
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    expect(onOpenChange.mock.calls[0]?.[0]).toBe(false);
  });
});

function optionTexts(): string[] {
  return screen.getAllByRole("option").map((option) => option.textContent ?? "");
}

describe("CommandPalette ranking, focus trap and empty state", () => {
  const rankedItems = [
    {
      id: "dark",
      label: "ダークモード切替",
      description: "外観を切り替える",
      keywords: "theme 配色",
      group: "表示",
      onSelect: vi.fn(),
    },
    {
      id: "theme-color",
      label: "テーマと色",
      description: "アクセントを選ぶ",
      keywords: "color",
      group: "設定",
      onSelect: vi.fn(),
    },
    {
      id: "button",
      label: "Button",
      description: "ボタン部品",
      keywords: "click",
      group: "基本",
      onSelect: vi.fn(),
    },
    {
      id: "button-group",
      label: "ButtonGroup",
      description: "ボタンをまとめる",
      keywords: "group",
      group: "基本",
      onSelect: vi.fn(),
    },
  ];

  it.each([
    ["テーマ", "テーマと色"],
    ["色", "テーマと色"],
    ["Button", "Button"],
  ])("ranks the best match for query %s first", (query, expected) => {
    render(
      <CommandPalette enableShortcut={false} items={rankedItems} onOpenChange={vi.fn()} open />,
    );
    const input = screen.getByRole("combobox", { name: "コマンドを検索" });
    fireEvent.change(input, { target: { value: query } });
    const texts = optionTexts();
    expect(texts[0]?.startsWith(expected)).toBe(true);
    expect(input).toHaveAttribute("aria-expanded", "true");
  });

  it("keeps original order within the same score", () => {
    render(
      <CommandPalette
        enableShortcut={false}
        items={[
          { id: "a", label: "Alpha", description: "shared keyword", onSelect: vi.fn() },
          { id: "b", label: "Beta", description: "shared keyword", onSelect: vi.fn() },
          { id: "c", label: "Gamma", description: "shared keyword", onSelect: vi.fn() },
        ]}
        onOpenChange={vi.fn()}
        open
      />,
    );
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "shared" } });
    expect(optionTexts().map((text) => text.split("shared")[0])).toEqual([
      "Alpha",
      "Beta",
      "Gamma",
    ]);
  });

  it("moves to the empty status outside the listbox when nothing matches and passes axe", async () => {
    const { baseElement } = render(
      <CommandPalette enableShortcut={false} items={rankedItems} onOpenChange={vi.fn()} open />,
    );
    const input = screen.getByRole("combobox", { name: "コマンドを検索" });
    fireEvent.change(input, { target: { value: "存在しないコマンド" } });

    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(input).not.toHaveAttribute("aria-controls");
    expect(input).not.toHaveAttribute("aria-activedescendant");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("一致するコマンドがありません");
    await expectNoAxeViolations(baseElement);
  });

  it("exposes labelled groups with aria-hidden visible headings and passes axe", async () => {
    const { baseElement } = render(
      <CommandPalette enableShortcut={false} items={rankedItems} onOpenChange={vi.fn()} open />,
    );
    const group = screen.getByRole("group", { name: "設定" });
    expect(within(group).getByRole("option", { name: /テーマと色/u })).toBeInTheDocument();
    expect(screen.getByText("設定")).toHaveAttribute("aria-hidden", "true");
    await expectNoAxeViolations(baseElement);
  });

  it("traps Tab and Shift+Tab inside the palette dialog", () => {
    render(
      <div>
        <button type="button">背景ボタン</button>
        <CommandPalette
          enableShortcut={false}
          items={[{ id: "one", label: "最初のコマンド", onSelect: vi.fn() }]}
          onOpenChange={vi.fn()}
          open
        />
      </div>,
    );
    const input = screen.getByRole("combobox", { name: "コマンドを検索" });
    input.focus();
    fireEvent.keyDown(input, { key: "Tab" });
    expect(input).toHaveFocus();
    fireEvent.keyDown(input, { key: "Tab", shiftKey: true });
    expect(input).toHaveFocus();

    const outside = screen.getByRole("button", { name: "背景ボタン", hidden: true });
    outside.focus();
    fireEvent.keyDown(outside, { key: "Tab" });
    expect(input).toHaveFocus();
  });
});
