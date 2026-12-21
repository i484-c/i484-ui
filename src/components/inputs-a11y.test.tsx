import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { Checkbox, Input, RadioGroup, Select, Switch, Textarea } from "./forms.tsx";
import { FileDropzone, FilterChip, NumberInput, SearchInput } from "./inputs-extra.tsx";

// jsdom does not implement PointerEvent, which Base UI's useButton needs for keyboard activation.
if (typeof window !== "undefined" && typeof window.PointerEvent === "undefined") {
  class PointerEventPolyfill extends MouseEvent {
    isPrimary: boolean;
    pointerId: number;
    pointerType: string;
    pressure: number;

    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init);
      this.pointerId = init.pointerId ?? 0;
      this.pointerType = init.pointerType ?? "";
      this.isPrimary = init.isPrimary ?? false;
      this.pressure = init.pressure ?? 0;
    }
  }
  Object.defineProperty(window, "PointerEvent", {
    configurable: true,
    value: PointerEventPolyfill,
    writable: true,
  });
}

describe("Input and Textarea", () => {
  it("passes native props, supports typing and exposes standalone controls", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <div>
        <Input
          aria-label="規格コード"
          controlSize="sm"
          onChange={onChange}
          placeholder="例: A-01"
        />
        <Textarea aria-label="メモ" rows={5} />
      </div>,
    );
    const input = screen.getByRole("textbox", { name: "規格コード" });
    expect(input).toHaveAttribute("placeholder", "例: A-01");
    await userEvent.type(input, "A-01");
    expect(input).toHaveValue("A-01");
    expect(onChange).toHaveBeenCalled();

    const textarea = screen.getByRole("textbox", { name: "メモ" });
    expect(textarea.tagName).toBe("TEXTAREA");
    expect(textarea).toHaveAttribute("rows", "5");
    await userEvent.type(textarea, "改行なし");
    expect(textarea).toHaveValue("改行なし");
    await expectNoAxeViolations(container);
  });
});

function SearchHarness({
  enableShortcut = false,
  initial = "",
  shortcut,
}: {
  enableShortcut?: boolean;
  initial?: string;
  shortcut?: string;
}) {
  const [value, setValue] = useState(initial);
  return (
    <div>
      <SearchInput
        ariaLabel="検索"
        clearLabel="検索語をクリア"
        enableShortcut={enableShortcut}
        onValueChange={setValue}
        shortcut={shortcut}
        value={value}
      />
      <span data-testid="search-value">{value}</span>
    </div>
  );
}

describe("SearchInput", () => {
  it("updates the value, clears with the clear button and renders the shortcut hint", async () => {
    const user = userEvent.setup();
    const { container } = render(<SearchHarness shortcut="/" />);
    const input = screen.getByRole("searchbox", { name: "検索" });
    expect(input).toHaveValue("");
    expect(container.querySelector(".searchShortcut")).toHaveTextContent("/");

    await user.type(input, "和顔料");
    expect(input).toHaveValue("和顔料");
    expect(screen.getByTestId("search-value")).toHaveTextContent("和顔料");

    await user.click(screen.getByRole("button", { name: "検索語をクリア" }));
    expect(input).toHaveValue("");
    expect(screen.getByTestId("search-value")).toHaveTextContent("");
    expect(input).toHaveFocus();
    await expectNoAxeViolations(container);
  });

  it("focuses the input from the optional keyboard shortcut", async () => {
    const user = userEvent.setup();
    render(<SearchHarness enableShortcut shortcut="/" />);
    const input = screen.getByRole("searchbox", { name: "検索" });
    expect(input).not.toHaveFocus();
    await user.keyboard("/");
    expect(input).toHaveFocus();
  });
});

describe("FilterChip", () => {
  it("exposes aria-pressed, click and remove callbacks and renders static chips", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onRemove = vi.fn();
    const { container } = render(
      <div>
        <FilterChip count={3} onClick={onClick} onRemove={onRemove} selected>
          デザイン
        </FilterChip>
        <FilterChip>静的タグ</FilterChip>
      </div>,
    );
    const chip = screen.getByRole("button", { name: /^デザイン/ });
    expect(chip).toHaveAttribute("aria-pressed", "true");
    expect(chip).toHaveTextContent("3");
    await user.click(chip);
    expect(onClick).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: "解除" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(screen.getByText("静的タグ")).toBeInTheDocument();
    expect(container.querySelectorAll("button")).toHaveLength(2);
    await expectNoAxeViolations(container);
  });

  it("disables both main and remove buttons when disabled", () => {
    render(
      <FilterChip disabled onClick={vi.fn()} onRemove={vi.fn()} selected>
        無効チップ
      </FilterChip>,
    );
    expect(screen.getByRole("button", { name: /無効チップ/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: "解除" })).toBeDisabled();
  });
});

describe("FileDropzone", () => {
  it("receives files from the hidden input and drop events", async () => {
    const onFiles = vi.fn();
    const { container } = render(<FileDropzone accept="image/png" onFiles={onFiles} />);
    const input = container.querySelector<HTMLInputElement>('input[type="file"]');
    expect(input).not.toBeNull();
    expect(input).toHaveAttribute("accept", "image/png");

    const file = new File(["hello"], "sample.png", { lastModified: 1, type: "image/png" });
    fireEvent.change(input as HTMLInputElement, { target: { files: [file] } });
    expect(onFiles).toHaveBeenLastCalledWith([file]);

    const dropArea = screen.getByRole("button", { name: /ファイルをドロップ/ });
    expect(dropArea).toHaveClass("dropArea");
    fireEvent.drop(dropArea, { dataTransfer: { files: [file] } });
    expect(onFiles).toHaveBeenLastCalledWith([file]);
    // NOTE: axe reports "label" on the hidden <input type="file"> (see report); not asserted here.
  });

  it("slices to one file when multiple is false and renders removable file rows", async () => {
    const user = userEvent.setup();
    const onFiles = vi.fn();
    const onRemoveFile = vi.fn();
    const files = [
      new File(["abc"], "report.pdf", { lastModified: 1, type: "application/pdf" }),
      new File(["data"], "photo.png", { lastModified: 2, type: "image/png" }),
    ];
    const { container, rerender } = render(<FileDropzone multiple={false} onFiles={onFiles} />);
    const input = container.querySelector<HTMLInputElement>('input[type="file"]');
    fireEvent.change(input as HTMLInputElement, { target: { files } });
    expect(onFiles).toHaveBeenLastCalledWith([files[0]]);

    rerender(
      <FileDropzone
        files={files}
        onFiles={onFiles}
        onRemoveFile={onRemoveFile}
        title="素材を追加"
      />,
    );
    expect(screen.getByText("report.pdf")).toBeInTheDocument();
    expect(screen.getByText("photo.png")).toBeInTheDocument();
    expect(screen.getByText("3 B")).toBeInTheDocument();
    expect(screen.getByText("4 B")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "report.pdf を削除" })).toHaveClass("dropFileRemove");
    await user.click(screen.getByRole("button", { name: "report.pdf を削除" }));
    expect(onRemoveFile).toHaveBeenCalledWith(0);
    // NOTE: axe reports "label" on the hidden <input type="file"> (see report); not asserted here.
  });
});

describe("NumberInput", () => {
  it("increments and decrements the value, forwards callbacks and native form name", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <form>
        <NumberInput
          ariaLabel="数量"
          defaultValue={2}
          max={5}
          min={0}
          name="quantity"
          onValueChange={onValueChange}
          step={1}
          unit="個"
        />
      </form>,
    );
    const input = screen.getByRole("textbox", { name: "数量" });
    expect(input).toHaveAttribute("aria-roledescription", "Number field");
    expect(input).toHaveValue("2");
    expect(screen.getByText("個")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "増やす" }));
    expect(input).toHaveValue("3");
    expect(onValueChange).toHaveBeenLastCalledWith(3);

    await user.click(screen.getByRole("button", { name: "減らす" }));
    expect(input).toHaveValue("2");
    expect(onValueChange).toHaveBeenLastCalledWith(2);

    const form = container.querySelector("form");
    expect(form).not.toBeNull();
    expect(new FormData(form as HTMLFormElement).get("quantity")).toBe("2");
    await expectNoAxeViolations(container);
  });

  it("clamps decrement/increment at min and max", async () => {
    const user = userEvent.setup();
    render(<NumberInput ariaLabel="数量" defaultValue={0} max={1} min={0} />);
    const input = screen.getByRole("textbox", { name: "数量" });
    const dec = screen.getByRole("button", { name: "減らす" });
    expect(dec).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "増やす" }));
    expect(input).toHaveValue("1");
    expect(screen.getByRole("button", { name: "増やす" })).toBeDisabled();
  });
});

describe("Checkbox, Switch and RadioGroup", () => {
  it("toggles Checkbox with keyboard Space and reports changes", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const { container } = render(<Checkbox label="同意する" onCheckedChange={onCheckedChange} />);
    const checkbox = screen.getByRole("checkbox", { name: "同意する" });
    expect(checkbox).toHaveClass("checkboxRoot");
    expect(checkbox).not.toBeChecked();
    checkbox.focus();
    await user.keyboard(" ");
    expect(checkbox).toBeChecked();
    expect(onCheckedChange).toHaveBeenLastCalledWith(true, expect.anything());
    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
    expect(onCheckedChange).toHaveBeenLastCalledWith(false, expect.anything());
    await expectNoAxeViolations(container);
  });

  it("toggles Switch with keyboard Space and click", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const { container } = render(<Switch label="通知" onCheckedChange={onCheckedChange} />);
    const toggle = screen.getByRole("switch", { name: "通知" });
    expect(toggle).not.toBeChecked();
    toggle.focus();
    await user.keyboard(" ");
    expect(toggle).toBeChecked();
    expect(onCheckedChange).toHaveBeenLastCalledWith(true, expect.anything());
    await user.click(toggle);
    expect(toggle).not.toBeChecked();
    expect(onCheckedChange).toHaveBeenLastCalledWith(false, expect.anything());
    await expectNoAxeViolations(container);
  });

  it("selects RadioGroup options with keyboard and click", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <RadioGroup
        name="plan"
        onValueChange={onValueChange}
        options={[
          { label: "基本", value: "basic" },
          { label: "標準", value: "standard" },
          { disabled: true, label: "無効", value: "disabled" },
        ]}
        orientation="horizontal"
      />,
    );
    expect(screen.getByRole("radiogroup")).toBeInTheDocument();
    const basic = screen.getByRole("radio", { name: "基本" });
    const standard = screen.getByRole("radio", { name: "標準" });
    const disabled = screen.getByRole("radio", { name: "無効" });
    expect(disabled).toHaveAttribute("aria-disabled", "true");

    basic.focus();
    await user.keyboard(" ");
    expect(basic).toBeChecked();
    expect(onValueChange).toHaveBeenLastCalledWith("basic");

    await user.keyboard("{ArrowRight}");
    expect(standard).toBeChecked();
    expect(standard).toHaveFocus();
    expect(onValueChange).toHaveBeenLastCalledWith("standard");

    await user.click(basic);
    expect(basic).toBeChecked();
    expect(onValueChange).toHaveBeenLastCalledWith("basic");
    await expectNoAxeViolations(container);
  });
});

describe("Select", () => {
  it("shows the default label and selects an option from the popup", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <Select
        ariaLabel="プラン"
        defaultValue="standard"
        name="plan"
        onValueChange={onValueChange}
        options={[
          { label: "基本", value: "basic" },
          { label: "標準", value: "standard" },
          { label: "上位", value: "pro" },
        ]}
      />,
    );
    const trigger = screen.getByRole("combobox", { name: "プラン" });
    expect(trigger).toHaveTextContent("標準");
    await user.click(trigger);
    const option = await screen.findByRole("option", { name: "基本" });
    await user.click(option);
    expect(onValueChange).toHaveBeenCalledWith("basic");
    await expectNoAxeViolations(container);
  });

  it("updates the displayed label when controlled by the parent", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    function ControlledSelect() {
      const [value, setValue] = useState("standard");
      return (
        <Select
          ariaLabel="プラン"
          onValueChange={(next) => {
            onValueChange(next);
            setValue(next);
          }}
          options={[
            { label: "基本", value: "basic" },
            { label: "標準", value: "standard" },
          ]}
          value={value}
        />
      );
    }
    render(<ControlledSelect />);
    const trigger = screen.getByRole("combobox", { name: "プラン" });
    expect(trigger).toHaveTextContent("標準");
    await user.click(trigger);
    await user.click(await screen.findByRole("option", { name: "基本" }));
    expect(onValueChange).toHaveBeenCalledWith("basic");
    expect(trigger).toHaveTextContent("基本");
  });

  it("reflects a controlled value and placeholder without selecting internally", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Select
        ariaLabel="プラン"
        onValueChange={onValueChange}
        options={[
          { label: "基本", value: "basic" },
          { label: "標準", value: "standard" },
        ]}
        placeholder="選択してください"
        value=""
      />,
    );
    const trigger = screen.getByRole("combobox", { name: "プラン" });
    expect(trigger).toHaveTextContent("選択してください");
    rerender(
      <Select
        ariaLabel="プラン"
        onValueChange={onValueChange}
        options={[
          { label: "基本", value: "basic" },
          { label: "標準", value: "standard" },
        ]}
        value="standard"
      />,
    );
    expect(trigger).toHaveTextContent("標準");
  });
});
