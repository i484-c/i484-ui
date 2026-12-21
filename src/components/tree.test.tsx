import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { TreeSelect, TreeView } from "./tree.tsx";
import type { TreeNode } from "./tree.tsx";

const nodes: TreeNode[] = [
  {
    id: "docs",
    label: "ドキュメント",
    children: [
      { id: "design", label: "デザイン" },
      { id: "api", label: "API", disabled: true },
      { id: "guide", label: "ガイド" },
    ],
  },
  {
    id: "media",
    label: "メディア",
    children: [
      { id: "image", label: "画像" },
      { id: "video", label: "動画" },
    ],
  },
  { id: "archive", label: "アーカイブ" },
];

describe("TreeView", () => {
  it("supports roving tabindex, keyboard expand/collapse, disabled skipping and selection", async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    render(<TreeView ariaLabel="ファイル" nodes={nodes} onSelectedChange={onSelectedChange} />);

    const tree = screen.getByRole("tree", { name: "ファイル" });
    expect(tree).toBeInTheDocument();

    const docsItem = screen.getByRole("treeitem", { name: /ドキュメント/ });
    expect(docsItem).toHaveAttribute("aria-expanded", "false");
    expect(docsItem).toHaveAttribute("aria-level", "1");
    expect(docsItem).toHaveAttribute("tabindex", "0");
    expect(screen.queryByRole("treeitem", { name: /デザイン/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole("treeitem").filter((item) => item.tabIndex === 0)).toHaveLength(1);

    docsItem.focus();
    await user.keyboard("{ArrowRight}");
    expect(docsItem).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("group")).toBeInTheDocument();
    expect(screen.getByRole("treeitem", { name: "デザイン" })).toBeInTheDocument();

    await user.keyboard("{ArrowRight}");
    const designItem = screen.getByRole("treeitem", { name: "デザイン" });
    expect(designItem).toHaveFocus();
    expect(designItem).toHaveAttribute("aria-level", "2");

    await user.keyboard("{ArrowDown}");
    const guideItem = screen.getByRole("treeitem", { name: "ガイド" });
    expect(guideItem).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(onSelectedChange).toHaveBeenCalledWith("guide");
    expect(guideItem).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{ArrowUp}");
    await user.keyboard(" ");
    expect(onSelectedChange).toHaveBeenLastCalledWith("design");
    expect(designItem).toHaveAttribute("aria-selected", "true");
    expect(guideItem).toHaveAttribute("aria-selected", "false");

    await user.keyboard("{ArrowLeft}");
    expect(docsItem).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(docsItem).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("treeitem", { name: "デザイン" })).not.toBeInTheDocument();

    await user.keyboard("{End}");
    expect(screen.getByRole("treeitem", { name: "アーカイブ" })).toHaveFocus();
    await user.keyboard("{Home}");
    expect(docsItem).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    const mediaItem = screen.getByRole("treeitem", { name: /メディア/ });
    expect(mediaItem).toHaveFocus();
    expect(screen.getAllByRole("treeitem").filter((item) => item.tabIndex === 0)).toHaveLength(1);
  });

  it("respects controlled expandedIds and selectedId", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(
      <TreeView
        ariaLabel="ファイル"
        expandedIds={[]}
        nodes={nodes}
        onExpandedChange={onExpandedChange}
        selectedId="archive"
      />,
    );

    const docsItem = screen.getByRole("treeitem", { name: /ドキュメント/ });
    const archiveItem = screen.getByRole("treeitem", { name: "アーカイブ" });
    expect(archiveItem).toHaveAttribute("aria-selected", "true");
    expect(archiveItem).toHaveAttribute("tabindex", "0");

    const expandButton = within(docsItem).getByRole("button", { name: "展開" });
    await user.click(expandButton);
    expect(onExpandedChange).toHaveBeenCalledWith(["docs"]);
    expect(screen.queryByRole("treeitem", { name: "デザイン" })).not.toBeInTheDocument();
  });

  it("supports selectable=false and disabled nodes skipped by keyboard", async () => {
    const user = userEvent.setup();
    render(
      <TreeView ariaLabel="項目" defaultExpandedIds={["docs"]} nodes={nodes} selectable={false} />,
    );
    expect(screen.queryByRole("button", { name: "デザイン" })).not.toBeInTheDocument();
    const docsItem = screen.getByRole("treeitem", { name: /ドキュメント/ });
    docsItem.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("treeitem", { name: "デザイン" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("treeitem", { name: "ガイド" })).toHaveFocus();
  });

  it("has no detectable axe violations", async () => {
    const { container } = render(<TreeView defaultExpandedIds={["docs"]} nodes={nodes} />);
    await expectNoAxeViolations(container);
  });
});

describe("TreeSelect", () => {
  it("opens, selects a child node, updates the trigger and hidden input, and clears", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <form>
        <TreeSelect
          ariaLabel="カテゴリ"
          clearable
          name="category"
          nodes={nodes}
          onValueChange={onValueChange}
        />
      </form>,
    );
    const trigger = screen.getByRole("button", { name: /^カテゴリ/ });
    expect(trigger).toHaveAccessibleName("カテゴリ 選択してください");
    expect(trigger).toHaveAttribute("aria-haspopup", "tree");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveTextContent("選択してください");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const tree = screen.getByRole("tree", { name: "カテゴリ" });
    const docsItem = within(tree).getByRole("treeitem", { name: /ドキュメント/ });
    expect(docsItem).toHaveFocus();

    await user.click(within(docsItem).getByRole("button", { name: "展開" }));
    await user.click(within(tree).getByRole("button", { name: "デザイン" }));

    expect(onValueChange).toHaveBeenCalledWith("design");
    expect(screen.queryByRole("tree")).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveTextContent("デザイン");
    expect(trigger).toHaveAccessibleName("カテゴリ デザイン");

    const form = container.querySelector("form") as HTMLFormElement;
    const hidden = container.querySelector('input[name="category"]') as HTMLInputElement;
    expect(hidden.value).toBe("design");
    expect(new FormData(form).get("category")).toBe("design");

    const clearButton = screen.getByRole("button", { name: "選択を解除" });
    await user.click(clearButton);
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(trigger).toHaveTextContent("選択してください");
    expect(hidden.value).toBe("");
    expect(new FormData(form).get("category")).toBe("");
    expect(screen.queryByRole("button", { name: "選択を解除" })).not.toBeInTheDocument();
  });

  it("opens with ArrowDown, closes with Escape, and supports defaultValue", async () => {
    const user = userEvent.setup();
    render(<TreeSelect ariaLabel="カテゴリ" defaultValue="archive" nodes={nodes} />);
    const trigger = screen.getByRole("button", { name: /^カテゴリ/ });
    expect(trigger).toHaveTextContent("アーカイブ");

    trigger.focus();
    await user.keyboard("{ArrowDown}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("tree")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tree")).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });

  it("has no detectable axe violations while open", async () => {
    const user = userEvent.setup();
    const { baseElement } = render(<TreeSelect ariaLabel="カテゴリ" nodes={nodes} />);
    const trigger = screen.getByRole("button", { name: /^カテゴリ/ });
    fireEvent.click(trigger);
    expect(screen.getByRole("tree", { name: "カテゴリ" })).toBeInTheDocument();
    await expectNoAxeViolations(baseElement);
    await user.keyboard("{Escape}");
  });
});
