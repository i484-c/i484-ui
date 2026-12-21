import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { ColorPicker, MultiSelect, RangeSlider, TagInput } from "./advanced-forms.tsx";

const multiOptions = [
  { label: "デザイン", value: "design" },
  { label: "エンジニアリング", value: "eng" },
  { disabled: true, label: "アーカイブ", value: "archive" },
  { label: "プロダクト", value: "product" },
];

const validateMinLength = (tag: string) => (tag.length < 3 ? "3文字以上で入力してください" : null);

describe("MultiSelect", () => {
  it("opens, toggles options, updates chips and closes on Escape", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <MultiSelect
        ariaLabel="分野"
        onValueChange={onValueChange}
        options={multiOptions}
        placeholder="選択してください"
      />,
    );
    const trigger = screen.getByRole("button", { name: /^分野/ });
    expect(trigger).toHaveAccessibleName(/分野.*選択してください/);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveTextContent("選択してください");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    const design = await screen.findByRole("checkbox", { name: "デザイン" });
    await user.click(design);
    expect(onValueChange).toHaveBeenLastCalledWith(["design"]);
    expect(design).toBeChecked();
    expect(trigger).toHaveTextContent("デザイン");

    const archive = screen.getByRole("checkbox", { name: "アーカイブ" });
    expect(archive).toBeDisabled();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("checkbox", { name: "デザイン" })).not.toBeInTheDocument();
    });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("closes when clicking outside the popover", async () => {
    const user = userEvent.setup();
    render(
      <>
        <MultiSelect ariaLabel="分野" options={multiOptions} />
        <span>outside</span>
      </>,
    );
    await user.click(screen.getByRole("button", { name: /^分野/ }));
    expect(await screen.findByRole("checkbox", { name: "デザイン" })).toBeInTheDocument();

    await user.click(screen.getByText("outside"));
    await waitFor(() => {
      expect(screen.queryByRole("checkbox", { name: "デザイン" })).not.toBeInTheDocument();
    });
  });

  it("enforces maxSelected and prevents selecting disabled options", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <MultiSelect
        ariaLabel="分野"
        maxSelected={1}
        onValueChange={onValueChange}
        options={multiOptions}
      />,
    );
    await user.click(screen.getByRole("button", { name: /^分野/ }));
    await user.click(await screen.findByRole("checkbox", { name: "デザイン" }));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    const eng = screen.getByRole("checkbox", { name: "エンジニアリング" });
    expect(eng).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: "デザイン" })).toBeEnabled();
  });

  it("supports controlled selection and form submission with showSelectedCount", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container, rerender } = render(
      <form>
        <MultiSelect
          ariaLabel="分野"
          name="fields"
          onValueChange={onValueChange}
          options={multiOptions}
          showSelectedCount
          value={["design"]}
        />
        <span>outside</span>
      </form>,
    );
    const trigger = screen.getByRole("button", { name: /^分野/ });
    expect(trigger).toHaveTextContent("1 件選択");
    await user.click(trigger);
    await user.click(await screen.findByRole("checkbox", { name: "プロダクト" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["design", "product"]);
    expect(trigger).not.toHaveTextContent("プロダクト");

    rerender(
      <form>
        <MultiSelect
          ariaLabel="分野"
          name="fields"
          onValueChange={onValueChange}
          options={multiOptions}
          showSelectedCount
          value={["design", "product"]}
        />
        <span>outside</span>
      </form>,
    );
    expect(screen.getByRole("button", { name: /^分野/ })).toHaveTextContent("プロダクト");
    expect(screen.getByRole("button", { name: /^分野/ })).toHaveTextContent("2 件選択");
    expect(screen.getByRole("button", { name: /^分野/ })).toHaveAccessibleName(
      /分野.*プロダクト.*2 件選択/,
    );

    const form = container.querySelector("form");
    expect(form).not.toBeNull();
    const data = new FormData(form as HTMLFormElement);
    expect(data.getAll("fields")).toEqual(["design", "product"]);
  });

  it("has no axe violations in closed and open states", async () => {
    const user = userEvent.setup();
    const { baseElement, container } = render(
      <MultiSelect ariaLabel="分野" defaultValue={["design"]} options={multiOptions} />,
    );
    await expectNoAxeViolations(container);
    await user.click(screen.getByRole("button", { name: /^分野/ }));
    expect(await screen.findByRole("checkbox", { name: "デザイン" })).toBeInTheDocument();
    await expectNoAxeViolations(baseElement);
  });
});

describe("TagInput", () => {
  it("adds tags on Enter and comma with trimming and deduplication", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<TagInput ariaLabel="タグ" onValueChange={onValueChange} />);
    const input = screen.getByRole("textbox", { name: "タグ" });

    await user.type(input, "React{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["React"]);
    expect(screen.getByText("React")).toBeInTheDocument();
    expect(input).toHaveValue("");

    await user.type(input, "  Vue  ,");
    expect(onValueChange).toHaveBeenLastCalledWith(["React", "Vue"]);
    expect(screen.getByText("Vue")).toBeInTheDocument();

    onValueChange.mockClear();
    await user.type(input, "React{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(input).toHaveValue("");

    await user.type(input, "react{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["React", "Vue", "react"]);
  });

  it("surfaces validation errors via aria-live and does not add the tag", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <TagInput ariaLabel="タグ" onValueChange={onValueChange} validate={validateMinLength} />,
    );
    const input = screen.getByRole("textbox", { name: "タグ" });

    await user.type(input, "ab{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(input).toHaveValue("ab");
    expect(input).toHaveAttribute("aria-invalid", "true");
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("3文字以上で入力してください");
    expect(alert).toHaveAttribute("aria-live", "polite");

    await user.clear(input);
    await user.type(input, "abcd{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["abcd"]);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("removes the last tag on Backspace in an empty input and via remove buttons", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <TagInput ariaLabel="タグ" defaultValue={["alpha", "beta"]} onValueChange={onValueChange} />,
    );
    const input = screen.getByRole("textbox", { name: "タグ" });
    input.focus();
    await user.keyboard("{Backspace}");
    expect(onValueChange).toHaveBeenLastCalledWith(["alpha"]);
    expect(screen.queryByText("beta")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "解除 alpha" }));
    expect(onValueChange).toHaveBeenLastCalledWith([]);
    expect(screen.queryByText("alpha")).not.toBeInTheDocument();
  });

  it("does not remove a tag on Backspace when the input has text", async () => {
    const user = userEvent.setup();
    render(<TagInput ariaLabel="タグ" defaultValue={["alpha"]} />);
    const input = screen.getByRole("textbox", { name: "タグ" });
    await user.type(input, "xy");
    await user.keyboard("{Backspace}");
    expect(screen.getByText("alpha")).toBeInTheDocument();
    expect(input).toHaveValue("x");
  });

  it("enforces maxTags and accepts comma/newline separated paste", () => {
    const onValueChange = vi.fn();
    render(<TagInput ariaLabel="タグ" maxTags={2} onValueChange={onValueChange} />);
    const input = screen.getByRole("textbox", { name: "タグ" });
    fireEvent.paste(input, { clipboardData: { getData: () => "a, b\nc" } });
    expect(onValueChange).toHaveBeenLastCalledWith(["a", "b"]);
    expect(screen.getByRole("alert")).toHaveTextContent("タグの上限（2 件）に達しました");
  });

  it("supports controlled tags, hidden form inputs and disabled state", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container, rerender } = render(
      <form>
        <TagInput ariaLabel="タグ" name="tags" onValueChange={onValueChange} value={["fixed"]} />
      </form>,
    );
    const input = screen.getByRole("textbox", { name: "タグ" });
    await user.type(input, "next{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["fixed", "next"]);
    expect(screen.queryByText("next")).not.toBeInTheDocument();

    rerender(
      <form>
        <TagInput
          ariaLabel="タグ"
          name="tags"
          onValueChange={onValueChange}
          value={["fixed", "next"]}
        />
      </form>,
    );
    expect(screen.getByText("next")).toBeInTheDocument();
    const form = container.querySelector("form");
    const data = new FormData(form as HTMLFormElement);
    expect(data.getAll("tags")).toEqual(["fixed", "next"]);

    rerender(
      <form>
        <TagInput ariaLabel="タグ" disabled name="tags" value={["fixed"]} />
      </form>,
    );
    expect(screen.getByRole("textbox", { name: "タグ" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "解除 fixed" })).toBeDisabled();
  });

  it("has no axe violations", async () => {
    const { container } = render(<TagInput ariaLabel="タグ" defaultValue={["alpha", "beta"]} />);
    await expectNoAxeViolations(container);
  });
});

describe("RangeSlider", () => {
  it("renders two labelled thumbs, formatted values and updates on keyboard", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <RangeSlider
        defaultValue={[20, 80]}
        formatValue={(value) => `${value}%`}
        onValueChange={onValueChange}
      />,
    );
    const minThumb = screen.getByRole("slider", { name: "最小値" });
    const maxThumb = screen.getByRole("slider", { name: "最大値" });
    expect(minThumb).toHaveAttribute("aria-valuenow", "20");
    expect(maxThumb).toHaveAttribute("aria-valuenow", "80");
    expect(screen.getByText("20%")).toBeInTheDocument();
    expect(screen.getByText("80%")).toBeInTheDocument();

    minThumb.focus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith([21, 80]);
    expect(screen.getByRole("slider", { name: "最小値" })).toHaveAttribute("aria-valuenow", "21");
    expect(screen.getByText("21%")).toBeInTheDocument();
  });

  it("accepts tuple aria labels, step and minStepsBetweenValues", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <RangeSlider
        ariaLabel={["下限", "上限"]}
        defaultValue={[20, 80]}
        min={0}
        max={100}
        minStepsBetweenValues={2}
        onValueChange={onValueChange}
        step={10}
      />,
    );
    const lower = screen.getByRole("slider", { name: "下限" });
    const upper = screen.getByRole("slider", { name: "上限" });
    expect(lower).toHaveAttribute("aria-valuenow", "20");
    expect(upper).toHaveAttribute("aria-valuenow", "80");

    lower.focus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith([30, 80]);
  });

  it("supports controlled values and dual hidden form inputs", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container, rerender } = render(
      <form>
        <RangeSlider name="price" onValueChange={onValueChange} value={[30, 60]} />
      </form>,
    );
    const minThumb = screen.getByRole("slider", { name: "最小値" });
    minThumb.focus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith([31, 60]);
    expect(screen.getByRole("slider", { name: "最小値" })).toHaveAttribute("aria-valuenow", "30");

    rerender(
      <form>
        <RangeSlider name="price" onValueChange={onValueChange} value={[31, 60]} />
      </form>,
    );
    expect(screen.getByRole("slider", { name: "最小値" })).toHaveAttribute("aria-valuenow", "31");
    const form = container.querySelector("form");
    const data = new FormData(form as HTMLFormElement);
    expect(data.getAll("price")).toEqual(["31", "60"]);
  });

  it("disables both thumbs and has no axe violations", async () => {
    const { container } = render(<RangeSlider defaultValue={[20, 80]} disabled />);
    expect(screen.getByRole("slider", { name: "最小値" })).toBeDisabled();
    expect(screen.getByRole("slider", { name: "最大値" })).toBeDisabled();
    await expectNoAxeViolations(container);
  });
});

describe("ColorPicker", () => {
  it("renders swatch, hex input, presets and hidden form value", () => {
    const { container } = render(
      <form>
        <ColorPicker
          ariaLabel="テーマカラー"
          defaultValue="#336699"
          name="themeColor"
          presets={["#336699", "#ff0000"]}
        />
      </form>,
    );
    const swatch = screen.getByLabelText("テーマカラー");
    const hexInput = screen.getByLabelText("テーマカラー HEX");
    expect(swatch).toHaveValue("#336699");
    expect(hexInput).toHaveValue("#336699");
    expect(screen.getByRole("button", { name: "色 #336699 を選択" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "色 #ff0000 を選択" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    const form = container.querySelector("form");
    const data = new FormData(form as HTMLFormElement);
    expect(data.get("themeColor")).toBe("#336699");
  });

  it("rejects invalid hex and commits valid values on Enter and blur", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<ColorPicker ariaLabel="色" defaultValue="#112233" onValueChange={onValueChange} />);
    const hexInput = screen.getByLabelText("色 HEX");

    await user.clear(hexInput);
    await user.type(hexInput, "not-a-color");
    await user.keyboard("{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("#RRGGBB 形式で入力してください");
    expect(hexInput).toHaveAttribute("aria-invalid", "true");

    await user.clear(hexInput);
    await user.type(hexInput, "#FF8800");
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("#ff8800");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByLabelText("色")).toHaveValue("#ff8800");

    await user.clear(hexInput);
    await user.type(hexInput, "#00ff00");
    fireEvent.blur(hexInput);
    expect(onValueChange).toHaveBeenLastCalledWith("#00ff00");
  });

  it("updates from the native swatch and preset buttons", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ColorPicker
        ariaLabel="色"
        defaultValue="#112233"
        onValueChange={onValueChange}
        presets={["#ff0000", "#00ff00"]}
      />,
    );
    const swatch = screen.getByLabelText("色");
    fireEvent.change(swatch, { target: { value: "#123456" } });
    expect(onValueChange).toHaveBeenLastCalledWith("#123456");

    await user.click(screen.getByRole("button", { name: "色 #ff0000 を選択" }));
    expect(onValueChange).toHaveBeenLastCalledWith("#ff0000");
    expect(screen.getByRole("button", { name: "色 #ff0000 を選択" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByLabelText("色 HEX")).toHaveValue("#ff0000");
  });

  it("supports controlled value, showHex=false and disabled state", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <ColorPicker
        ariaLabel="色"
        onValueChange={onValueChange}
        presets={["#ff0000"]}
        value="#112233"
      />,
    );
    await user.click(screen.getByRole("button", { name: "色 #ff0000 を選択" }));
    expect(onValueChange).toHaveBeenLastCalledWith("#ff0000");
    expect(screen.getByLabelText("色")).toHaveValue("#112233");
    expect(screen.getByRole("button", { name: "色 #ff0000 を選択" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    rerender(
      <ColorPicker
        ariaLabel="色"
        onValueChange={onValueChange}
        presets={["#ff0000"]}
        value="#ff0000"
      />,
    );
    expect(screen.getByRole("button", { name: "色 #ff0000 を選択" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByLabelText("色 HEX")).toHaveValue("#ff0000");

    rerender(<ColorPicker ariaLabel="色" defaultValue="#112233" disabled presets={["#ff0000"]} />);
    expect(screen.getByLabelText("色")).toBeDisabled();
    expect(screen.getByLabelText("色 HEX")).toBeDisabled();
    expect(screen.getByRole("button", { name: "色 #ff0000 を選択" })).toBeDisabled();

    rerender(<ColorPicker ariaLabel="色" defaultValue="#112233" showHex={false} />);
    expect(screen.getByLabelText("色")).toBeInTheDocument();
    expect(screen.queryByLabelText("色 HEX")).not.toBeInTheDocument();
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <ColorPicker ariaLabel="色" defaultValue="#112233" presets={["#ff0000", "#00ff00"]} />,
    );
    await expectNoAxeViolations(container);
  });
});

describe("ColorPicker touch typography", () => {
  it("uses at least 16px for the hex input on coarse pointers to avoid iOS zoom", () => {
    const css = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "advanced-forms.module.css"),
      "utf8",
    );
    const coarse = Array.from(css.matchAll(/@media \(pointer: coarse\)\s*\{([\s\S]*?)\n\}/gu))
      .map((match) => match[1] ?? "")
      .join("\n");
    expect(coarse).toMatch(
      /\.hexInput\s*\{[\s\S]*?font-size:\s*max\(1rem,\s*var\(--i484-text-md\)\)/u,
    );
  });
});
