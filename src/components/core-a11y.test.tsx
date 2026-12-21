import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { Button, IconButton, PororonLoader, StatusButton } from "./button.tsx";
import { CardDeck } from "./card-deck.tsx";
import { Accordion, Progress, Tabs } from "./navigation.tsx";
import { ScaleProgress } from "./scale-progress.tsx";
import { SegmentedControl } from "./segmented-control.tsx";
import { RollingValue, SpecGrid } from "./spec-grid.tsx";
import { Stamp } from "./stamp.tsx";
import {
  Badge,
  Breadcrumb,
  type BreadcrumbProps,
  Card,
  CardBody,
  CardSpecFooter,
  CardWell,
  EmptyState,
  Separator,
  Skeleton,
} from "./surface.tsx";
import { Alert, Avatar, CopyButton, Kbd, Pagination, type PaginationProps } from "./utilities.tsx";

describe("Button, IconButton and PororonLoader", () => {
  it("renders all button variants with native button semantics and honors disabled", async () => {
    const onClick = vi.fn();
    const variants = ["primary", "secondary", "soft", "ghost", "danger", "ink-wipe"] as const;
    const { container } = render(
      <>
        {variants.map((variant) => (
          <Button key={variant} onClick={onClick} variant={variant}>
            {variant}
          </Button>
        ))}
        <Button disabled onClick={onClick} variant="primary">
          無効
        </Button>
      </>,
    );
    for (const variant of variants) {
      expect(screen.getByRole("button", { name: variant })).toHaveAttribute("type", "button");
    }
    const disabled = screen.getByRole("button", { name: "無効" });
    expect(disabled).toBeDisabled();
    await userEvent.click(disabled);
    expect(onClick).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "primary" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    await expectNoAxeViolations(container);
  });

  it("exposes an accessible name for icon-only buttons", async () => {
    render(
      <IconButton aria-label="閉じる" variant="ghost">
        <span aria-hidden="true">×</span>
      </IconButton>,
    );
    const button = screen.getByRole("button", { name: "閉じる" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveTextContent("×");
  });

  it("announces PororonLoader as status only when labeled and hides decorative grains", async () => {
    const { container } = render(
      <>
        <PororonLoader label="読み込み中" size="sm" />
        <PororonLoader />
      </>,
    );
    const status = screen.getByRole("status", { name: "読み込み中" });
    expect(status.tagName).toBe("OUTPUT");
    expect(status).toHaveAttribute("aria-label", "読み込み中");
    expect(container.querySelectorAll("[aria-hidden='true']").length).toBeGreaterThan(0);
    await expectNoAxeViolations(container);
  });
});

describe("StatusButton", () => {
  it("switches idle, loading and done labels and disables while loading", async () => {
    const onIdle = render(<StatusButton idleLabel="保存" status="idle" />);
    expect(screen.getByRole("button", { name: "保存" })).toBeEnabled();
    onIdle.unmount();

    const onLoading = render(
      <StatusButton idleLabel="保存" loadingLabel="保存中" status="loading" />,
    );
    const loading = screen.getByRole("button", { name: "保存中" });
    expect(loading).toBeDisabled();
    onLoading.unmount();

    const onDone = render(<StatusButton doneLabel="保存済み" idleLabel="保存" status="done" />);
    const done = screen.getByRole("button", { name: "保存済み" });
    expect(done).toBeEnabled();
    expect(done.querySelector("svg")).not.toBeNull();
    onDone.unmount();
  });

  it("falls back to localized default loading and done labels", async () => {
    const loading = render(<StatusButton idleLabel="送信" status="loading" />);
    expect(screen.getByRole("button", { name: "処理中..." })).toBeVisible();
    loading.unmount();

    render(<StatusButton idleLabel="送信" status="done" />);
    expect(screen.getByRole("button", { name: "完了" })).toBeVisible();
  });
});

describe("Surface primitives", () => {
  it("renders Card composition with accent, body, well and spec footer", async () => {
    const { container } = render(
      <Card accent="ai" selected surface="accent" variant="package">
        <CardBody>カード本文</CardBody>
        <CardWell>内側ウェル</CardWell>
        <CardSpecFooter action="開く →" meta="ITEMS: 3" />
      </Card>,
    );
    expect(screen.getByText("カード本文")).toBeInTheDocument();
    expect(screen.getByText("内側ウェル")).toBeInTheDocument();
    expect(screen.getByText("ITEMS: 3")).toBeInTheDocument();
    expect(screen.getAllByText("開く →")).toHaveLength(2);
    const card = container.firstElementChild;
    expect(card).toHaveAttribute("data-i484-accent", "ai");
    expect(card).toHaveAttribute("data-selected", "true");
    expect(card).toHaveAttribute("data-i484-surface", "accent");
    await expectNoAxeViolations(container);
  });

  it("renders Badge, Avatar, EmptyState, Skeleton and Separator with ARIA roles", async () => {
    const { container } = render(
      <div>
        <Badge tone="success">保存済み</Badge>
        <Avatar alt="山田 太郎" fallback="山田" />
        <EmptyState
          action={<Button>作成</Button>}
          description="まだデータがありません"
          title="空です"
        />
        <Skeleton height={20} width={120} />
        <Separator />
        <Separator orientation="vertical" />
      </div>,
    );
    expect(screen.getByText("保存済み")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "山田 太郎" })).toHaveTextContent("山田");
    expect(screen.getByText("空です")).toBeInTheDocument();
    expect(screen.getByText("まだデータがありません")).toBeInTheDocument();
    expect(container.querySelector("[aria-hidden='true']")).not.toBeNull();
    const separators = screen.getAllByRole("separator");
    expect(separators).toHaveLength(2);
    expect(separators[1]).toHaveAttribute("aria-orientation", "vertical");
    await expectNoAxeViolations(container);
  });

  it("renders Alert as alert/status by tone and Kbd as kbd", async () => {
    const { container } = render(
      <div>
        <Alert description="危険です" title="削除できません" tone="danger" />
        <Alert title="保存しました" tone="success" />
        <Kbd>⌘K</Kbd>
      </div>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("削除できません");
    expect(screen.getByRole("status")).toHaveTextContent("保存しました");
    expect(screen.getByText("⌘K").tagName).toBe("KBD");
    await expectNoAxeViolations(container);
  });
});

describe("Navigation landmark labels", () => {
  it("supports custom Breadcrumb ariaLabel/className and Pagination ariaLabel while keeping defaults", async () => {
    const breadcrumbProps: BreadcrumbProps = {
      ariaLabel: "現在地",
      className: "custom-crumb",
      items: [{ href: "/", label: "ホーム" }, { label: "現在" }],
    };
    const onPageChange = vi.fn();
    const paginationProps: PaginationProps = {
      ariaLabel: "検索結果のページ",
      onPageChange,
      page: 1,
      totalPages: 3,
    };
    const { container } = render(
      <>
        <Breadcrumb {...breadcrumbProps} />
        <Pagination {...paginationProps} />
        <Breadcrumb items={[{ label: "デフォルト" }]} />
        <Pagination onPageChange={onPageChange} page={1} totalPages={2} />
      </>,
    );
    const customCrumb = screen.getByRole("navigation", { name: "現在地" });
    expect(customCrumb).toHaveClass("custom-crumb");
    expect(customCrumb).toHaveClass("breadcrumb");
    expect(screen.getByRole("navigation", { name: "検索結果のページ" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "パンくずリスト" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "ページネーション" })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe("CardDeck", () => {
  const items = [{ category: "設計", id: "a" }, { category: "開発", id: "b" }, { id: "c" }];

  it("renders data items with selected state and forwards keyboard selection", async () => {
    const onSelect = vi.fn();
    const onOpen = vi.fn();
    const { container } = render(
      <CardDeck
        items={items}
        onOpen={onOpen}
        onSelect={onSelect}
        renderCard={(item, ctx) => (
          <Card>
            <CardBody>
              {item.id}:{ctx.selected ? "選択中" : "未選択"}
            </CardBody>
          </Card>
        )}
        selectedId="a"
      />,
    );
    expect(screen.getByText("a:選択中")).toBeInTheDocument();
    expect(screen.getByText("b:未選択")).toBeInTheDocument();
    const slots = Array.from(
      container.querySelectorAll<HTMLElement>("[data-i484-deck-item='true']"),
    );
    expect(slots).toHaveLength(3);
    expect(slots[0]).toHaveAttribute("tabindex", "0");
    expect(slots[0]).toHaveAttribute("data-i484-deck-id", "a");

    slots[1]?.focus();
    fireEvent.keyDown(slots[1] as HTMLElement, { key: "End" });
    expect(slots[2]).toHaveFocus();
    fireEvent.keyDown(slots[2] as HTMLElement, { key: " " });
    expect(onSelect).toHaveBeenCalledWith("c");
    fireEvent.keyDown(slots[2] as HTMLElement, { key: "Enter" });
    expect(onOpen).toHaveBeenCalledWith("c");
    fireEvent.keyDown(slots[2] as HTMLElement, { key: "Home" });
    expect(slots[0]).toHaveFocus();
    await expectNoAxeViolations(container);
  });

  it("falls back to onSelect when onOpen is omitted and disables tab stops when keyboardNav is false", () => {
    const onSelect = vi.fn();
    const { container, rerender } = render(
      <CardDeck
        items={[{ id: "only" }]}
        onSelect={onSelect}
        renderCard={(item) => <Card>{item.id}</Card>}
      />,
    );
    const slot = container.querySelector<HTMLElement>("[data-i484-deck-item='true']");
    slot?.focus();
    fireEvent.keyDown(slot as HTMLElement, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("only");

    rerender(
      <CardDeck
        keyboardNav={false}
        items={[{ id: "only" }]}
        onSelect={onSelect}
        renderCard={(item) => <Card>{item.id}</Card>}
      />,
    );
    expect(container.querySelector("[data-i484-deck-item='true']")).not.toHaveAttribute("tabindex");
  });
});

describe("Tabs", () => {
  const items = [
    { content: <p>概要パネル</p>, label: "概要", value: "overview" },
    { content: <p>詳細パネル</p>, label: "詳細", value: "detail" },
  ];

  it("switches panels via click and arrow keys with tab/tabpanel semantics", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <Tabs ariaLabel="セクション" items={items} onValueChange={onValueChange} />,
    );
    expect(screen.getByRole("tablist", { name: "セクション" })).toBeInTheDocument();
    const overviewTab = screen.getByRole("tab", { name: "概要" });
    const detailTab = screen.getByRole("tab", { name: "詳細" });
    expect(overviewTab).toHaveAttribute("aria-selected", "true");
    expect(detailTab).toHaveAttribute("aria-selected", "false");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("概要パネル");

    await user.click(detailTab);
    expect(detailTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("詳細パネル");
    expect(onValueChange).toHaveBeenLastCalledWith("detail");

    detailTab.focus();
    await user.keyboard("{ArrowLeft}");
    expect(overviewTab).toHaveFocus();
    expect(detailTab).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{Enter}");
    expect(overviewTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("概要パネル");
    await expectNoAxeViolations(container);
  });

  it("supports a controlled value", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Tabs
        animateHeight={false}
        ariaLabel="セクション"
        items={items}
        onValueChange={onValueChange}
        value="overview"
      />,
    );
    await userEvent.click(screen.getByRole("tab", { name: "詳細" }));
    expect(onValueChange).toHaveBeenCalledWith("detail");
    expect(screen.getByRole("tab", { name: "概要" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("概要パネル");

    rerender(
      <Tabs
        animateHeight={false}
        ariaLabel="セクション"
        items={items}
        onValueChange={onValueChange}
        value="detail"
      />,
    );
    expect(screen.getByRole("tab", { name: "詳細" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("詳細パネル");
  });
});

describe("Accordion", () => {
  const items = [
    { content: <p>内容一</p>, title: "項番一", value: "one" },
    { content: <p>内容二</p>, title: "項番二", value: "two" },
  ];

  it("expands and collapses via click and keyboard", async () => {
    const user = userEvent.setup();
    const { container } = render(<Accordion items={items} />);
    const first = screen.getByRole("button", { name: /項番一/ });
    const second = screen.getByRole("button", { name: /項番二/ });
    expect(first).toHaveAttribute("aria-expanded", "false");

    await user.click(first);
    expect(first).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("内容一")).toBeVisible();

    first.focus();
    await user.keyboard("{Enter}");
    expect(first).toHaveAttribute("aria-expanded", "false");

    second.focus();
    await user.keyboard("{Enter}");
    expect(second).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("内容二")).toBeVisible();

    await user.keyboard(" ");
    expect(second).toHaveAttribute("aria-expanded", "false");
    await expectNoAxeViolations(container);
  });

  it("supports a controlled value", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Accordion items={items} onValueChange={onValueChange} value={["one"]} />,
    );
    expect(screen.getByRole("button", { name: /項番一/ })).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("button", { name: /項番二/ }));
    expect(onValueChange).toHaveBeenCalledWith(expect.arrayContaining(["one", "two"]));
    expect(screen.getByRole("button", { name: /項番一/ })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: /項番二/ })).toHaveAttribute(
      "aria-expanded",
      "false",
    );

    rerender(<Accordion items={items} onValueChange={onValueChange} value={["two"]} />);
    expect(screen.getByRole("button", { name: /項番二/ })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: /項番一/ })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });
});

describe("Progress", () => {
  it("exposes determinate value and label", async () => {
    const { container } = render(<Progress label="進捗" value={40} />);
    const bar = screen.getByRole("progressbar", { name: "進捗" });
    expect(bar).toHaveAttribute("aria-valuenow", "40");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
    expect(screen.getByText("40%")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("omits aria-valuenow when indeterminate", async () => {
    const { container } = render(<Progress label="読み込み" value={null} />);
    const bar = screen.getByRole("progressbar", { name: "読み込み" });
    expect(bar).not.toHaveAttribute("aria-valuenow");
    await expectNoAxeViolations(container);
  });
});

describe("SegmentedControl", () => {
  it("exposes aria-pressed, click selection and arrow-key navigation skipping disabled options", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <SegmentedControl
        ariaLabel="表示切替"
        onValueChange={onValueChange}
        options={[
          { label: "一覧", value: "list" },
          { label: "格子", value: "grid" },
          { disabled: true, label: "無効", value: "disabled" },
        ]}
        value="list"
      />,
    );
    const list = screen.getByRole("button", { name: "一覧" });
    const grid = screen.getByRole("button", { name: "格子" });
    expect(list).toHaveAttribute("aria-pressed", "true");
    expect(list).toHaveAttribute("tabindex", "0");
    expect(grid).toHaveAttribute("aria-pressed", "false");
    expect(grid).toHaveAttribute("tabindex", "-1");
    expect(screen.getByRole("button", { name: "無効" })).toBeDisabled();

    await user.click(grid);
    expect(onValueChange).toHaveBeenLastCalledWith("grid");

    list.focus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith("grid");
    expect(grid).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith("list");
    expect(list).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(onValueChange).toHaveBeenLastCalledWith("grid");
    await expectNoAxeViolations(container);
  });
});

describe("CopyButton", () => {
  it("copies the value, swaps to the copied label and calls onCopied", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    const onCopied = vi.fn();
    const { container } = render(<CopyButton onCopied={onCopied} value="I484-SPEC" />);
    const button = screen.getByRole("button", { name: "コピー" });
    await userEvent.click(button);
    expect(writeText).toHaveBeenCalledWith("I484-SPEC");
    expect(onCopied).toHaveBeenCalledWith("I484-SPEC");
    await screen.findByRole("button", { name: "コピー済み" });
    await expectNoAxeViolations(container);
  });
});

describe("SpecGrid, RollingValue, Stamp and ScaleProgress", () => {
  it("renders spec values, rolling affixes, stamp and scale progress ARIA", async () => {
    const { container } = render(
      <div>
        <div data-testid="rolling">
          <RollingValue prefix="¥" suffix="円" value={1234} />
        </div>
        <SpecGrid
          accent="ai"
          items={[
            {
              code: "S1",
              delta: { label: "+3", tone: "positive" },
              key: "stock",
              label: "在庫",
              rolling: false,
              value: "42",
            },
            { key: "state", label: "状態", rolling: false, value: "正常" },
          ]}
        />
        <Stamp code="OK" label="承認済み" tone="success" />
        <ScaleProgress label="読了率" max={200} threshold={100} value={50} />
        <ScaleProgress label="完了率" value={100} />
      </div>,
    );
    expect(screen.getByTestId("rolling")).toHaveTextContent("¥1234円");
    expect(screen.getByText("在庫").closest("dt")).not.toBeNull();
    expect(screen.getByText("42").closest("dd")).not.toBeNull();
    expect(screen.getByText("+3")).toBeInTheDocument();
    expect(screen.getByText("正常")).toBeInTheDocument();
    expect(screen.getByText("承認済み")).toBeInTheDocument();
    expect(screen.getByText("OK")).toBeInTheDocument();

    const partial = screen.getByRole("progressbar", { name: "読了率" });
    expect(partial).toHaveAttribute("aria-valuenow", "50");
    expect(partial).toHaveAttribute("aria-valuemax", "200");
    expect(screen.getByText("25%")).toBeInTheDocument();

    const complete = screen.getByRole("progressbar", { name: "完了率" });
    expect(complete).toHaveAttribute("aria-valuenow", "100");
    expect(screen.queryByText("100%")).not.toBeInTheDocument();
    expect(complete.querySelector("svg")).not.toBeNull();
    await expectNoAxeViolations(container);
  });
});

describe("CardDeck children mode", () => {
  it("renders static child cards", async () => {
    const { container } = render(
      <CardDeck>
        <Card>A</Card>
        <Card>B</Card>
      </CardDeck>,
    );
    expect(within(container).getByText("A")).toBeInTheDocument();
    expect(within(container).getByText("B")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
