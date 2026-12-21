import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { ContextMenu, Menubar, NavigationMenu, Steps } from "./nav-extras.tsx";

describe("ContextMenu", () => {
  it("opens on right click, selects an item, closes and restores focus", async () => {
    const onCopy = vi.fn();
    const onEdit = vi.fn();
    render(
      <ContextMenu
        ariaLabel="編集メニュー"
        items={[
          { label: "コピー", onSelect: onCopy, shortcut: "⌘C" },
          { disabled: true, label: "貼り付け", onSelect: vi.fn() },
          { danger: true, label: "削除", onSelect: onEdit, shortcut: "⌘⌫" },
        ]}
      >
        <p>右クリック対象</p>
      </ContextMenu>,
    );

    const area = screen.getByRole("group", { name: "編集メニュー" });
    expect(area).toHaveAttribute("tabindex", "0");
    fireEvent.contextMenu(area, { clientX: 40, clientY: 50 });

    const menu = await screen.findByRole("menu", { name: "編集メニュー" });
    const items = within(menu).getAllByRole("menuitem");
    expect(items.map((item) => item.textContent)).toEqual(["コピー⌘C", "貼り付け", "削除⌘⌫"]);
    expect(items[0]).toHaveFocus();
    expect(items[1]).toBeDisabled();

    await userEvent.click(items[0] as HTMLElement);
    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(onEdit).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
    expect(area).toHaveFocus();
  });

  it("supports keyboard open, arrow navigation, Enter selection and Escape close", async () => {
    const user = userEvent.setup();
    const onFirst = vi.fn();
    const onSecond = vi.fn();
    render(
      <ContextMenu
        items={[
          { disabled: true, label: "無効", onSelect: vi.fn() },
          { label: "第一", onSelect: onFirst },
          { label: "第二", onSelect: onSecond },
        ]}
      >
        <div>キーボード対象</div>
      </ContextMenu>,
    );

    const area = screen.getByRole("group");
    area.focus();
    fireEvent.keyDown(area, { key: "ContextMenu" });

    const menu = await screen.findByRole("menu");
    const items = within(menu).getAllByRole("menuitem");
    expect(items[1]).toHaveFocus();

    await user.keyboard("{ArrowDown}");
    expect(items[2]).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(items[1]).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(items[2]).toHaveFocus();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
    expect(area).toHaveFocus();

    fireEvent.keyDown(area, { key: "F10", shiftKey: true });
    const reopened = await screen.findByRole("menu");
    expect(within(reopened).getAllByRole("menuitem")[1]).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(onFirst).toHaveBeenCalledTimes(1);
    expect(onSecond).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
    expect(area).toHaveFocus();
  });

  it("closes when clicking outside", async () => {
    render(
      <div>
        <ContextMenu items={[{ label: "項目", onSelect: vi.fn() }]}>
          <span>対象</span>
        </ContextMenu>
        <button type="button">外側</button>
      </div>,
    );

    fireEvent.contextMenu(screen.getByRole("group"), { clientX: 20, clientY: 20 });
    expect(await screen.findByRole("menu")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "外側" }));
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
  });

  it("has no detectable axe violations when open", async () => {
    const { container } = render(
      <ContextMenu ariaLabel="操作メニュー" items={[{ label: "開く", onSelect: vi.fn() }]}>
        <p>内容</p>
      </ContextMenu>,
    );
    await expectNoAxeViolations(container);

    fireEvent.contextMenu(screen.getByRole("group"), { clientX: 10, clientY: 10 });
    const menu = await screen.findByRole("menu", { name: "操作メニュー" });
    await expectNoAxeViolations(menu);
  });
});

describe("Menubar", () => {
  const menus = [
    {
      id: "file",
      items: [
        { label: "新規", onSelect: vi.fn() },
        { disabled: true, label: "保存", onSelect: vi.fn() },
      ],
      label: "ファイル",
    },
    {
      id: "edit",
      items: [
        { label: "元に戻す", onSelect: vi.fn() },
        { label: "やり直す", onSelect: vi.fn() },
      ],
      label: "編集",
    },
  ];

  it("exposes menubar semantics and roving ArrowLeft/ArrowRight focus", async () => {
    const user = userEvent.setup();
    render(<Menubar ariaLabel="アプリメニュー" menus={menus} />);

    const menubar = screen.getByRole("menubar", { name: "アプリメニュー" });
    const triggers = within(menubar).getAllByRole("menuitem");
    expect(triggers).toHaveLength(2);
    expect(triggers[0]).toHaveAttribute("aria-haspopup", "menu");
    expect(triggers[0]).toHaveAttribute("aria-expanded", "false");

    triggers[0]?.focus();
    await user.keyboard("{ArrowRight}");
    expect(triggers[1]).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(triggers[0]).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(triggers[1]).toHaveFocus();
  });

  it("opens with Enter/ArrowDown, supports menu navigation and Escape restore", async () => {
    const user = userEvent.setup();
    const onNew = vi.fn();
    const customMenus = [
      {
        id: "file",
        items: [
          { label: "新規", onSelect: onNew },
          { disabled: true, label: "保存", onSelect: vi.fn() },
        ],
        label: "ファイル",
      },
      menus[1] as (typeof menus)[number],
    ];
    render(<Menubar ariaLabel="アプリメニュー" menus={customMenus} />);

    const menubar = screen.getByRole("menubar", { name: "アプリメニュー" });
    const triggers = within(menubar).getAllByRole("menuitem");
    triggers[0]?.focus();

    await user.keyboard("{ArrowDown}");
    expect(triggers[0]).toHaveAttribute("aria-expanded", "true");
    const fileMenu = await screen.findByRole("menu", { name: "ファイル" });
    const fileItems = within(fileMenu).getAllByRole("menuitem");
    expect(fileItems[0]).toHaveFocus();

    await user.keyboard("{ArrowDown}");
    expect(fileItems[0]).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(fileItems[1]).toBeDisabled();

    await user.keyboard("{Enter}");
    expect(onNew).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
    expect(triggers[0]).toHaveFocus();

    await user.keyboard("{Enter}");
    const reopened = await screen.findByRole("menu", { name: "ファイル" });
    expect(within(reopened).getAllByRole("menuitem")[0]).toHaveFocus();
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
    expect(triggers[0]).toHaveFocus();
  });

  it("switches menus with ArrowRight/ArrowLeft while open and closes on outside click", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <Menubar ariaLabel="アプリメニュー" menus={menus} />
        <button type="button">外側</button>
      </div>,
    );

    const menubar = screen.getByRole("menubar", { name: "アプリメニュー" });
    const triggers = within(menubar).getAllByRole("menuitem");
    await user.click(triggers[0] as HTMLElement);
    expect(await screen.findByRole("menu", { name: "ファイル" })).toBeInTheDocument();

    await user.keyboard("{ArrowRight}");
    const editMenu = await screen.findByRole("menu", { name: "編集" });
    expect(within(editMenu).getAllByRole("menuitem")[0]).toHaveFocus();
    expect(triggers[0]).toHaveAttribute("aria-expanded", "false");
    expect(triggers[1]).toHaveAttribute("aria-expanded", "true");

    await user.keyboard("{ArrowLeft}");
    expect(await screen.findByRole("menu", { name: "ファイル" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "外側" }));
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
  });

  it("has no detectable axe violations", async () => {
    const { container } = render(<Menubar ariaLabel="アプリメニュー" menus={menus} />);
    await expectNoAxeViolations(container);

    await userEvent.click(screen.getByRole("menuitem", { name: "ファイル" }));
    const menu = await screen.findByRole("menu", { name: "ファイル" });
    await expectNoAxeViolations(menu);
  });
});

describe("NavigationMenu", () => {
  it("renders links and buttons with aria-current on the active item", async () => {
    const onValueChange = vi.fn();
    render(
      <NavigationMenu
        ariaLabel="サイト内ナビゲーション"
        items={[
          { href: "/home", id: "home", label: "ホーム" },
          { active: true, href: "/docs", id: "docs", label: "ドキュメント" },
          { id: "settings", label: "設定" },
        ]}
        onValueChange={onValueChange}
      />,
    );

    const nav = screen.getByRole("navigation", { name: "サイト内ナビゲーション" });
    const home = within(nav).getByRole("link", { name: "ホーム" });
    const docs = within(nav).getByRole("link", { name: "ドキュメント" });
    const settings = within(nav).getByRole("button", { name: "設定" });
    expect(home).toHaveAttribute("href", "/home");
    expect(home).not.toHaveAttribute("aria-current");
    expect(docs).toHaveAttribute("aria-current", "page");
    expect(settings).not.toHaveAttribute("aria-current");

    await userEvent.click(settings);
    expect(onValueChange).toHaveBeenCalledWith("settings");
  });

  it("uses controlled value, supports vertical orientation, icons and disabled items", async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <NavigationMenu
        ariaLabel="設定"
        items={[
          { active: true, icon: <span>◆</span>, id: "profile", label: "プロフィール" },
          { href: "/billing", id: "billing", label: "請求" },
          { disabled: true, href: "/danger", id: "danger", label: "危険" },
        ]}
        onValueChange={onValueChange}
        orientation="vertical"
        value="billing"
      />,
    );

    const links = screen.getAllByRole("link");
    expect(links[0]).toHaveAttribute("aria-current", "page");
    expect(links[1]).not.toHaveAttribute("aria-current");

    const profile = screen.getByRole("button", { name: "プロフィール" });
    expect(profile).not.toHaveAttribute("aria-current");

    const disabledLink = screen.getByRole("link", { name: "危険" });
    expect(disabledLink).toHaveAttribute("aria-disabled", "true");
    expect(disabledLink).toHaveAttribute("tabindex", "-1");
    fireEvent.click(disabledLink);
    expect(onValueChange).not.toHaveBeenCalled();

    expect(container.querySelector("ul")).not.toBeNull();
    expect(container.querySelector("nav")).toHaveClass("navVertical");
  });

  it("has no detectable axe violations", async () => {
    const { container } = render(
      <NavigationMenu
        ariaLabel="メイン"
        items={[
          { href: "/a", id: "a", label: "概要" },
          { active: true, href: "/b", id: "b", label: "詳細" },
          { disabled: true, id: "c", label: "無効" },
        ]}
      />,
    );
    await expectNoAxeViolations(container);
  });
});

describe("Steps", () => {
  const items = [
    { description: "入力してください", id: "input", title: "入力" },
    { description: "内容を確認", id: "confirm", title: "確認" },
    { description: "完了します", id: "done", title: "完了" },
  ];

  it("derives complete/current/upcoming states from current and exposes stepOf label", async () => {
    const { container } = render(<Steps ariaLabel="手順" current={1} items={items} />);

    const list = screen.getByRole("list", { name: "手順" });
    expect(list.tagName).toBe("OL");
    const listItems = within(list).getAllByRole("listitem");
    expect(listItems.map((item) => item.getAttribute("data-status"))).toEqual([
      "complete",
      "current",
      "upcoming",
    ]);
    expect(listItems[1]).toHaveAttribute("aria-current", "step");
    expect(listItems[0]).not.toHaveAttribute("aria-current");
    expect(listItems[0]?.querySelector("svg")).not.toBeNull();
    expect(listItems[2]?.querySelector("svg")).toBeNull();
    expect(screen.getByText("ステップ 2 / 3")).toBeInTheDocument();
    expect(container.querySelector("ol")).not.toBeNull();
  });

  it("supports explicit statuses, vertical orientation and clickable step buttons", async () => {
    const onStepClick = vi.fn();
    const user = userEvent.setup();
    render(
      <Steps
        ariaLabel="手順"
        clickable
        items={[
          { id: "a", status: "complete", title: "完了済み" },
          { id: "b", status: "error", title: "エラー" },
          { id: "c", status: "current", title: "現在" },
          { id: "d", title: "これから" },
        ]}
        onStepClick={onStepClick}
        orientation="vertical"
      />,
    );

    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(4);
    expect(buttons[2]).toHaveAttribute("aria-current", "step");
    expect(buttons[1]).not.toHaveAttribute("aria-current");
    expect(screen.getByText("ステップ 3 / 4")).toBeInTheDocument();

    const list = screen.getByRole("list", { name: "手順" });
    expect(list).toHaveClass("stepsVertical");

    await user.click(buttons[1] as HTMLElement);
    expect(onStepClick).toHaveBeenCalledWith(1);
  });

  it("renders step buttons without aria-current when current is omitted and no step is current", async () => {
    render(
      <Steps
        ariaLabel="手順"
        clickable
        items={[
          { id: "a", title: "A" },
          { id: "b", title: "B" },
        ]}
      />,
    );
    expect(screen.queryByText(/ステップ/u)).not.toBeInTheDocument();
    for (const button of screen.getAllByRole("button")) {
      expect(button).not.toHaveAttribute("aria-current");
    }
  });

  it("has no detectable axe violations", async () => {
    const { container } = render(
      <Steps
        ariaLabel="手順"
        clickable
        current={1}
        items={[
          { description: "説明", id: "a", title: "入力" },
          { id: "b", status: "error", title: "確認" },
          { id: "c", title: "完了" },
        ]}
      />,
    );
    await expectNoAxeViolations(container);
  });
});
