import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import type { MentionOption } from "./mentions.tsx";
import { Mentions } from "./mentions.tsx";

const options: MentionOption[] = [
  { id: "alice", label: "alice", description: "Designer" },
  { id: "bob", label: "bob", description: "Engineer" },
  { id: "alex", label: "alex", description: "Product manager" },
];

function ControlledMentions() {
  const [value, setValue] = useState("");
  return (
    <Mentions ariaLabel="メッセージ" onValueChange={setValue} options={options} value={value} />
  );
}

describe("Mentions", () => {
  it("detects the trigger token, filters by label and description prefix, and passes axe", async () => {
    const user = userEvent.setup();
    const { container } = render(<Mentions ariaLabel="メッセージ" options={options} />);
    const textarea = screen.getByRole("textbox", { name: "メッセージ" });
    const combobox = screen.getByRole("combobox", { name: "メッセージ" });
    expect(combobox).toHaveAttribute("aria-expanded", "false");
    expect(textarea).toHaveAttribute("aria-autocomplete", "list");
    expect(textarea).toHaveAttribute("aria-haspopup", "listbox");
    expect(textarea).not.toHaveAttribute("aria-activedescendant");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    await expectNoAxeViolations(container);

    await user.type(textarea, "こんにちは @al");
    expect(combobox).toHaveAttribute("aria-expanded", "true");
    const listbox = screen.getByRole("listbox", { name: "メンション候補" });
    expect(textarea).toHaveAttribute("aria-controls", listbox.id);

    const alice = screen.getByRole("option", { name: /@alice/ });
    const alex = screen.getByRole("option", { name: /@alex/ });
    expect(screen.queryByRole("option", { name: /bob/ })).not.toBeInTheDocument();
    expect(alice).toHaveAttribute("aria-selected", "true");
    expect(alex).toHaveAttribute("aria-selected", "false");
    expect(textarea).toHaveAttribute("aria-activedescendant", alice.id);
    await expectNoAxeViolations(container);

    await user.clear(textarea);
    await user.type(textarea, "@Des");
    expect(screen.getByRole("option", { name: /alice/ })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /bob/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /alex/ })).not.toBeInTheDocument();

    await user.clear(textarea);
    await user.type(textarea, "mail a@b");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("supports keyboard selection with Enter and Tab and restores focus and caret", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onSelect = vi.fn();
    render(
      <Mentions
        ariaLabel="メッセージ"
        onSelect={onSelect}
        onValueChange={onValueChange}
        options={options}
      />,
    );
    const textarea = screen.getByRole("textbox", { name: "メッセージ" }) as HTMLTextAreaElement;

    await user.type(textarea, "hello @al");
    expect(screen.getByRole("option", { name: /alice/ })).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{ArrowDown}");
    const alex = screen.getByRole("option", { name: /alex/ });
    expect(alex).toHaveAttribute("aria-selected", "true");
    expect(textarea).toHaveAttribute("aria-activedescendant", alex.id);

    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("option", { name: /alice/ })).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{Enter}");
    expect(textarea).toHaveValue("hello @alice ");
    expect(onValueChange).toHaveBeenLastCalledWith("hello @alice ");
    expect(onSelect).toHaveBeenLastCalledWith(options[0], "hello @alice ");
    expect(textarea).toHaveFocus();
    expect(textarea.selectionStart).toBe("hello @alice ".length);
    expect(screen.getByRole("combobox", { name: "メッセージ" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    await user.clear(textarea);
    await user.type(textarea, "ping @bo");
    await user.keyboard("{Tab}");
    expect(textarea).toHaveValue("ping @bob ");
    expect(onSelect).toHaveBeenLastCalledWith(options[1], "ping @bob ");
    expect(textarea).toHaveFocus();
  });

  it("inserts custom trigger prefixes and accepts an option by click", async () => {
    const user = userEvent.setup();
    const channels: MentionOption[] = [
      { id: "product", label: "product" },
      { id: "project", label: "project" },
      { id: "design", label: "design" },
    ];
    render(<Mentions ariaLabel="チャンネル" options={channels} trigger="#" />);
    const textarea = screen.getByRole("textbox", { name: "チャンネル" }) as HTMLTextAreaElement;

    await user.type(textarea, "see #pro");
    expect(screen.getByRole("option", { name: /#product/ })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /#project/ })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /#design/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole("option", { name: /#project/ }));
    expect(textarea).toHaveValue("see #project ");
    expect(textarea).toHaveFocus();
    expect(textarea.selectionStart).toBe("see #project ".length);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("closes on Escape and shows an empty status when nothing matches", async () => {
    const user = userEvent.setup();
    render(<Mentions ariaLabel="メッセージ" options={options} />);
    const textarea = screen.getByRole("textbox", { name: "メッセージ" });
    const combobox = screen.getByRole("combobox", { name: "メッセージ" });

    await user.type(textarea, "hi @al");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(combobox).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    await user.clear(textarea);
    await user.type(textarea, "@zz");
    expect(screen.getByRole("status")).toHaveTextContent("一致する候補がありません");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(combobox).toHaveAttribute("aria-expanded", "true");
  });

  it("supports uncontrolled defaultValue, controlled value, name, and disabled state", async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(
      <form>
        <Mentions ariaLabel="メッセージ" defaultValue="hi @al" name="message" options={options} />
      </form>,
    );
    const textarea = screen.getByRole("textbox", { name: "メッセージ" }) as HTMLTextAreaElement;
    expect(textarea).toHaveValue("hi @al");
    const form = container.querySelector("form") as HTMLFormElement;
    expect(new FormData(form).get("message")).toBe("hi @al");

    await user.click(textarea);
    expect(screen.getByRole("option", { name: /alice/ })).toBeInTheDocument();

    const onValueChange = vi.fn();
    rerender(
      <Mentions
        ariaLabel="メッセージ"
        onValueChange={onValueChange}
        options={options}
        value="hello @bo"
      />,
    );
    const controlledTextarea = screen.getByRole("textbox", {
      name: "メッセージ",
    }) as HTMLTextAreaElement;
    expect(controlledTextarea).toHaveValue("hello @bo");
    await user.click(controlledTextarea);
    await user.click(screen.getByRole("option", { name: /bob/ }));
    expect(onValueChange).toHaveBeenCalledWith("hello @bob ");
    expect(controlledTextarea).toHaveValue("hello @bo");

    rerender(
      <Mentions
        ariaLabel="メッセージ"
        onValueChange={onValueChange}
        options={options}
        value="hello @bob "
      />,
    );
    expect(controlledTextarea).toHaveValue("hello @bob ");

    rerender(<Mentions ariaLabel="メッセージ" disabled options={options} value="hello @bob " />);
    expect(controlledTextarea).toBeDisabled();
    expect(screen.getByRole("combobox", { name: "メッセージ" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("works with a controlled parent component", async () => {
    const user = userEvent.setup();
    render(<ControlledMentions />);
    const textarea = screen.getByRole("textbox", { name: "メッセージ" }) as HTMLTextAreaElement;

    await user.type(textarea, "@al");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(textarea).toHaveValue("@alex ");
    expect(textarea).toHaveFocus();
    expect(textarea.selectionStart).toBe("@alex ".length);
  });
});
