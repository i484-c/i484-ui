import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { StatusButton } from "./button.tsx";
import { Button } from "./button.tsx";
import { Select } from "./forms.tsx";
import { FileDropzone, SearchInput } from "./inputs-extra.tsx";
import { Tooltip } from "./overlays.tsx";

describe("regression fixes", () => {
  it("Select uncontrolled trigger shows newly selected option label", async () => {
    const onValueChange = vi.fn();
    render(
      <Select
        ariaLabel="プラン"
        defaultValue="basic"
        onValueChange={onValueChange}
        options={[
          { label: "基本", value: "basic" },
          { label: "標準", value: "standard" },
        ]}
      />,
    );
    const trigger = screen.getByRole("combobox", { name: "プラン" });
    expect(trigger).toHaveTextContent("基本");
    await userEvent.click(trigger);
    const option = await screen.findByRole("option", { name: "標準" });
    await userEvent.click(option);
    expect(onValueChange).toHaveBeenCalledWith("standard");
    await waitFor(() => expect(trigger).toHaveTextContent("標準"));
  });

  it("Select controlled value updates label as parent changes value", () => {
    const { rerender } = render(
      <Select
        ariaLabel="プラン"
        onValueChange={() => undefined}
        options={[
          { label: "基本", value: "basic" },
          { label: "標準", value: "standard" },
        ]}
        value="basic"
      />,
    );
    const trigger = screen.getByRole("combobox", { name: "プラン" });
    expect(trigger).toHaveTextContent("基本");
    rerender(
      <Select
        ariaLabel="プラン"
        onValueChange={() => undefined}
        options={[
          { label: "基本", value: "basic" },
          { label: "標準", value: "standard" },
        ]}
        value="standard"
      />,
    );
    expect(trigger).toHaveTextContent("標準");
  });

  it("FileDropzone and SearchInput pass axe including labels", async () => {
    const { container } = render(
      <>
        <FileDropzone onFiles={() => undefined} />
        <SearchInput onValueChange={() => undefined} value="hello" />
      </>,
    );
    expect(screen.getByLabelText("ファイルを選択")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("Tooltip exposes role=tooltip and trigger aria-describedby while open", async () => {
    const { baseElement } = render(
      <Tooltip content="ヘルプ表示" open>
        <Button>情報</Button>
      </Tooltip>,
    );
    const trigger = screen.getByRole("button", { name: "情報" });
    let tooltip: HTMLElement | undefined;
    await waitFor(() => {
      tooltip = screen.getByRole("tooltip");
      expect(tooltip).toHaveTextContent("ヘルプ表示");
    });
    expect(trigger).toHaveAttribute("aria-describedby", tooltip?.id ?? "");
    expect(tooltip?.getAttribute("role")).toBe("tooltip");
    await expectNoAxeViolations(tooltip?.parentElement ?? baseElement);
  });

  it("StatusButton announces busy while loading", () => {
    const { rerender } = render(<StatusButton idleLabel="保存" status="loading" />);
    expect(screen.getByRole("button", { name: "処理中..." })).toHaveAttribute("aria-busy", "true");
    rerender(<StatusButton idleLabel="保存" status="idle" />);
    expect(screen.getByRole("button", { name: "保存" })).not.toHaveAttribute("aria-busy");
  });
});
