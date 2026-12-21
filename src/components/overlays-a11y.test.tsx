import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { Button } from "./button.tsx";
import { AlertDialog, Dialog, Drawer, Menu, Popover, Tooltip } from "./overlays.tsx";
import { ToastProvider, useToast } from "./structure.tsx";
import { CommandPalette } from "./utilities.tsx";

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

describe("Dialog", () => {
  it("opens from its trigger, labels the dialog and closes on Escape restoring focus", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Dialog
        description="削除前の確認です"
        footer={<Button variant="danger">実行</Button>}
        onOpenChange={onOpenChange}
        title="確認ダイアログ"
        trigger={<Button>ダイアログを開く</Button>}
      >
        <p>本文テキスト</p>
      </Dialog>,
    );
    const trigger = screen.getByRole("button", { name: "ダイアログを開く" });
    await user.click(trigger);
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveAccessibleName("確認ダイアログ");
    expect(dialog).toHaveAccessibleDescription("削除前の確認です");
    expect(within(dialog).getByText("本文テキスト")).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "閉じる" })).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "実行" })).toBeInTheDocument();
    await expectNoAxeViolations(document.body);

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.anything());
    expect(trigger).toHaveFocus();
  });

  it("supports controlled open and close button callback", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Dialog onOpenChange={onOpenChange} open={false} title="固定ダイアログ">
        <p>内容</p>
      </Dialog>,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    rerender(
      <Dialog onOpenChange={onOpenChange} open title="固定ダイアログ">
        <p>内容</p>
      </Dialog>,
    );
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveAccessibleName("固定ダイアログ");
    await user.click(within(dialog).getByRole("button", { name: "閉じる" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.anything());
  });
});

describe("AlertDialog", () => {
  it("calls cancel and confirm callbacks", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <AlertDialog
        description="元に戻せません"
        onConfirm={onConfirm}
        onOpenChange={onOpenChange}
        title="削除しますか"
        trigger={<Button>削除</Button>}
      />,
    );
    await user.click(screen.getByRole("button", { name: "削除" }));
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveAccessibleName("削除しますか");
    expect(dialog).toHaveAccessibleDescription("元に戻せません");
    await expectNoAxeViolations(document.body);

    await user.click(within(dialog).getByRole("button", { name: "キャンセル" }));
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });
    expect(onConfirm).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.anything());

    await user.click(screen.getByRole("button", { name: "削除" }));
    const reopened = await screen.findByRole("alertdialog");
    await user.click(within(reopened).getByRole("button", { name: "削除する" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });
  });

  it("respects a controlled open prop", async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <AlertDialog
        description="確認"
        onConfirm={vi.fn()}
        onOpenChange={onOpenChange}
        open={false}
        title="削除しますか"
      />,
    );
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    rerender(
      <AlertDialog
        description="確認"
        onConfirm={vi.fn()}
        onOpenChange={onOpenChange}
        open
        title="削除しますか"
      />,
    );
    expect(await screen.findByRole("alertdialog")).toBeInTheDocument();
  });
});

describe("Drawer", () => {
  it("opens from its trigger, handles next/prev buttons and arrow keys", async () => {
    const user = userEvent.setup();
    const onNext = vi.fn();
    const onOpenChange = vi.fn();
    const onPrev = vi.fn();
    render(
      <Drawer
        deckPosition="02 / 05"
        onNext={onNext}
        onOpenChange={onOpenChange}
        onPrev={onPrev}
        title="カード詳細"
        trigger={<Button>詳細を開く</Button>}
      >
        <p>ドロワー内容</p>
      </Drawer>,
    );
    const trigger = screen.getByRole("button", { name: "詳細を開く" });
    await user.click(trigger);
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveAccessibleName("カード詳細");
    expect(within(dialog).getByText("ドロワー内容")).toBeInTheDocument();
    expect(dialog.querySelector(".drawerDeckPos")).toHaveTextContent("02 / 05");
    expect(within(dialog).getByRole("button", { name: "前のカード (←)" })).toBeEnabled();
    expect(within(dialog).getByRole("button", { name: "次のカード (→)" })).toBeEnabled();
    await expectNoAxeViolations(document.body);

    await user.click(within(dialog).getByRole("button", { name: "次のカード (→)" }));
    expect(onNext).toHaveBeenCalledTimes(1);
    await user.keyboard("{ArrowLeft}");
    expect(onPrev).toHaveBeenCalledTimes(1);
    await user.keyboard("{ArrowRight}");
    expect(onNext).toHaveBeenCalledTimes(2);

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(trigger).toHaveFocus();
  });

  it("supports controlled open and ignores deck arrow keys inside form inputs", async () => {
    const user = userEvent.setup();
    const onNext = vi.fn();
    const onOpenChange = vi.fn();
    const onPrev = vi.fn();
    render(
      <Drawer onNext={onNext} onOpenChange={onOpenChange} onPrev={onPrev} open title="固定ドロワー">
        <input aria-label="メモ" />
      </Drawer>,
    );
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveAccessibleName("固定ドロワー");

    await user.keyboard("{ArrowRight}");
    expect(onNext).toHaveBeenCalledTimes(1);
    const input = within(dialog).getByRole("textbox", { name: "メモ" });
    input.focus();
    await user.keyboard("{ArrowRight}");
    expect(onNext).toHaveBeenCalledTimes(1);

    await user.click(within(dialog).getByRole("button", { name: "閉じる" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe("Popover", () => {
  it("opens from its trigger, exposes its content and closes on Escape", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Popover onOpenChange={onOpenChange} title="フィルタ" trigger={<Button>フィルタ</Button>}>
        <p>ポップオーバー内容</p>
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "フィルタ" });
    await user.click(trigger);
    expect(await screen.findByText("ポップオーバー内容")).toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expectNoAxeViolations(document.body);

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByText("ポップオーバー内容")).not.toBeInTheDocument();
    });
    expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.anything());
  });
});

describe("Menu", () => {
  it("opens from its trigger, selects items by click and supports arrow key navigation", async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn();
    const onDelete = vi.fn();
    const onEdit = vi.fn();
    const { container } = render(
      <Menu
        items={[
          { label: "編集", onSelect: onEdit, shortcut: "⌘E" },
          { label: "複製", onSelect: onCopy },
          { danger: true, label: "削除", onSelect: onDelete },
        ]}
        trigger={<Button>操作メニュー</Button>}
      />,
    );
    const trigger = screen.getByRole("button", { name: "操作メニュー" });
    await user.click(trigger);
    const menu = await screen.findByRole("menu");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const items = within(menu).getAllByRole("menuitem");
    expect(items.map((item) => item.textContent)).toEqual(["編集⌘E", "複製", "削除"]);
    // The portaled menu triggers axe's best-practice "region" rule on document.body;
    // assert the menu subtree itself and the page container separately.
    await expectNoAxeViolations(menu);
    await expectNoAxeViolations(container);

    await user.click(items[0] as HTMLElement);
    expect(onEdit).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });

    await user.click(trigger);
    const reopened = await screen.findByRole("menu");
    const reopenedItems = within(reopened).getAllByRole("menuitem");
    reopenedItems[0]?.focus();
    await user.keyboard("{ArrowDown}");
    expect(reopenedItems[1]).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(reopenedItems[2]).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(reopenedItems[1]).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(onDelete).not.toHaveBeenCalled();
  });
});

describe("Tooltip", () => {
  it("shows content on hover and keyboard focus", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { container } = render(
      <Tooltip content="検索を開く" delay={0} onOpenChange={onOpenChange} shortcut="⌘/">
        <Button>検索</Button>
      </Tooltip>,
    );
    const trigger = screen.getByRole("button", { name: "検索" });
    await user.hover(trigger);
    await waitFor(() => {
      expect(document.querySelector(".tooltipPopup")).not.toBeNull();
    });
    const popup = document.querySelector(".tooltipPopup") as HTMLElement;
    expect(popup).toHaveTextContent("検索を開く");
    expect(popup).toHaveTextContent("⌘/");
    // The portaled tooltip triggers axe's best-practice "region" rule on document.body;
    // assert the tooltip subtree itself and the page container separately.
    await expectNoAxeViolations(popup);
    await expectNoAxeViolations(container);

    await user.unhover(trigger);
    await waitFor(() => {
      expect(document.querySelector(".tooltipPopup")).toBeNull();
    });

    trigger.focus();
    await waitFor(() => {
      expect(document.querySelector(".tooltipPopup")).toHaveTextContent("検索を開く");
    });
  });
});

function ToastHarness() {
  const { dismissAll, toast } = useToast();
  return (
    <div>
      <button onClick={() => toast({ message: "保存しました", tone: "success" })} type="button">
        保存トースト
      </button>
      <button onClick={() => toast({ code: "!", message: "固定トースト" })} type="button">
        固定を表示
      </button>
      <button onClick={() => dismissAll()} type="button">
        すべて閉じる
      </button>
    </div>
  );
}

describe("ToastProvider and useToast", () => {
  it("shows toasts in a polite live region and dismisses them", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>,
    );
    const region = screen.getByRole("region", { name: "通知一覧" });
    expect(region).toHaveAttribute("aria-live", "polite");

    await user.click(screen.getByRole("button", { name: "保存トースト" }));
    expect(await within(region).findByText("保存しました")).toBeInTheDocument();
    expect(within(region).getByRole("status")).toHaveTextContent("保存しました");
    await expectNoAxeViolations(document.body);

    await user.click(screen.getByRole("button", { name: "通知を閉じる" }));
    await waitFor(() => {
      expect(within(region).queryByText("保存しました")).not.toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "固定を表示" }));
    expect(await within(region).findByText("固定トースト")).toBeInTheDocument();
    expect(within(region).getByText("!")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "すべて閉じる" }));
    await waitFor(() => {
      expect(within(region).queryByText("固定トースト")).not.toBeInTheDocument();
    });
  });
});

describe("CommandPalette basic open", () => {
  it("renders the dialog, search combobox and command listbox", async () => {
    render(
      <CommandPalette
        enableShortcut={false}
        items={[{ id: "one", label: "最初のコマンド", onSelect: vi.fn() }]}
        onOpenChange={vi.fn()}
        open
      />,
    );
    expect(screen.getByRole("combobox", { name: "コマンドを検索" })).toBeInTheDocument();
    expect(screen.getByRole("listbox", { name: "コマンド候補" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "最初のコマンド" })).toBeInTheDocument();
    await expectNoAxeViolations(document.body);
  });
});
