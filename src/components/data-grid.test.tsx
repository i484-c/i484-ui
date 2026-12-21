import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { DataGrid, type DataGridColumn, type DataGridSort } from "./data-grid.tsx";
import { I484Provider } from "./provider.tsx";

interface Person {
  id: string;
  joined: Date | null;
  name: string;
  score: number | null | undefined;
}

const people: Person[] = [
  { id: "a", joined: new Date("2021-04-01"), name: "Beta", score: 2 },
  { id: "b", joined: new Date("2020-01-15"), name: "Alpha", score: 2 },
  { id: "c", joined: null, name: "Gamma", score: 1 },
  { id: "d", joined: new Date("2022-07-10"), name: "Delta", score: null },
  { id: "e", joined: new Date("2019-03-20"), name: "Epsilon", score: undefined },
];

const peopleColumns: DataGridColumn<Person>[] = [
  {
    id: "name",
    header: "名前",
    accessor: (row) => row.name,
    sortable: true,
    sortValue: (row) => row.name,
  },
  {
    id: "score",
    header: "スコア",
    align: "end",
    cell: (row) => (row.score === null || row.score === undefined ? "未設定" : String(row.score)),
    accessor: () => "accessor-should-not-win",
    sortable: true,
    sortValue: (row) => row.score,
  },
  {
    id: "joined",
    header: "入社日",
    cell: (row) => (row.joined ? row.joined.toISOString().slice(0, 10) : "未入社"),
    sortable: true,
    sortValue: (row) => row.joined,
  },
  {
    id: "note",
    header: "メモ",
    accessor: (row) => `memo-${row.id}`,
  },
];

function bodyRowTexts(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll("tbody tr")).map((row) => row.textContent ?? "");
}

function bodyFirstCellTexts(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll("tbody tr")).map(
    (row) => row.querySelector("td")?.textContent ?? "",
  );
}

describe("DataGrid rendering", () => {
  it("renders columns via cell/accessor, caption, widths, dense and row class hooks", () => {
    const { container } = render(
      <DataGrid
        caption="メンバー一覧"
        className="custom-grid"
        columns={[{ ...peopleColumns[0]!, width: 120 }, ...peopleColumns.slice(1)]}
        dense
        getRowId={(row) => row.id}
        rowClassName={(row) => (row.id === "a" ? "custom-row" : undefined)}
        rows={people}
        stickyHeader
      />,
    );

    const table = screen.getByRole("table", { name: "メンバー一覧" });
    expect(table).toBeInTheDocument();
    expect(table).toHaveClass("tableDense");
    expect(table).toHaveClass("stickyHeader");
    expect(container.firstElementChild).toHaveClass("custom-grid");
    expect(screen.getByText("メンバー一覧").tagName).toBe("CAPTION");
    expect(screen.getByText("memo-a")).toBeInTheDocument();
    expect(screen.getAllByText("未設定")).toHaveLength(2);
    expect(screen.getByText("未入社")).toBeInTheDocument();
    expect(screen.queryByText("accessor-should-not-win")).not.toBeInTheDocument();

    const nameHeader = screen.getByRole("columnheader", { name: /名前/ });
    expect(nameHeader).toHaveStyle({ width: "120px" });
    expect(within(nameHeader).getByRole("button")).toHaveClass("sortButton");
    const firstRow = container.querySelector("tbody tr");
    expect(firstRow).toHaveClass("custom-row");
  });

  it("passes the original row index to cell and uses Cell over accessor", () => {
    const columns: DataGridColumn<Person>[] = [
      {
        id: "label",
        header: "ラベル",
        cell: (row, rowIndex) => `${row.name}:${rowIndex}`,
        accessor: () => "fallback",
      },
    ];
    const { container } = render(
      <DataGrid columns={columns} getRowId={(row) => row.id} rows={people.slice(0, 3)} />,
    );
    expect(bodyFirstCellTexts(container)).toEqual(["Beta:0", "Alpha:1", "Gamma:2"]);
  });

  it("prefers ariaLabel over caption and falls back to an i18n default label", () => {
    const { rerender } = render(
      <DataGrid
        ariaLabel="カスタム一覧"
        columns={peopleColumns}
        getRowId={(row) => row.id}
        rows={people.slice(0, 2)}
      />,
    );
    expect(screen.getByRole("table", { name: "カスタム一覧" })).toBeInTheDocument();

    rerender(
      <DataGrid columns={peopleColumns} getRowId={(row) => row.id} rows={people.slice(0, 2)} />,
    );
    expect(screen.getByRole("table", { name: "データグリッド" })).toBeInTheDocument();
  });

  it("does not render interactive sort controls for non-sortable columns", () => {
    render(
      <DataGrid columns={peopleColumns} getRowId={(row) => row.id} rows={people.slice(0, 2)} />,
    );
    const noteHeader = screen.getByRole("columnheader", { name: "メモ" });
    expect(within(noteHeader).queryByRole("button")).not.toBeInTheDocument();
    expect(noteHeader).not.toHaveAttribute("aria-sort");
  });
});

describe("DataGrid sorting", () => {
  it("cycles asc -> desc -> none, updates aria-sort, and never mutates rows", async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    const snapshot = people.map((row) => row.name);
    const { container } = render(
      <DataGrid
        columns={peopleColumns}
        getRowId={(row) => row.id}
        onSortChange={onSortChange}
        rows={people}
      />,
    );

    const nameHeader = screen.getByRole("columnheader", { name: /名前/ });
    const sortButton = within(nameHeader).getByRole("button");
    expect(nameHeader).toHaveAttribute("aria-sort", "none");
    expect(sortButton).toHaveTextContent("並び替え");
    expect(screen.getByRole("columnheader", { name: /スコア/ })).toHaveAttribute(
      "aria-sort",
      "none",
    );

    await user.click(sortButton);
    expect(nameHeader).toHaveAttribute("aria-sort", "ascending");
    expect(sortButton).toHaveTextContent("昇順");
    expect(bodyFirstCellTexts(container)).toEqual(["Alpha", "Beta", "Delta", "Epsilon", "Gamma"]);
    expect(onSortChange).toHaveBeenLastCalledWith({ columnId: "name", direction: "asc" });

    await user.click(sortButton);
    expect(nameHeader).toHaveAttribute("aria-sort", "descending");
    expect(sortButton).toHaveTextContent("降順");
    expect(bodyFirstCellTexts(container)).toEqual(["Gamma", "Epsilon", "Delta", "Beta", "Alpha"]);
    expect(onSortChange).toHaveBeenLastCalledWith({ columnId: "name", direction: "desc" });

    await user.click(sortButton);
    expect(nameHeader).toHaveAttribute("aria-sort", "none");
    expect(sortButton).toHaveTextContent("並び替え");
    expect(bodyFirstCellTexts(container)).toEqual(snapshot);
    expect(onSortChange).toHaveBeenLastCalledWith(null);

    expect(people.map((row) => row.name)).toEqual(snapshot);
    expect(sortButton).toHaveAttribute("type", "button");
  });

  it("sorts numbers stably and keeps null/undefined last in both directions", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <DataGrid columns={peopleColumns} getRowId={(row) => row.id} rows={people} />,
    );
    const scoreHeader = screen.getByRole("columnheader", { name: /スコア/ });
    const button = within(scoreHeader).getByRole("button");

    await user.click(button);
    // Beta (2) appears before Alpha (2) in the source, so stable sort preserves that order.
    expect(bodyFirstCellTexts(container)).toEqual(["Gamma", "Beta", "Alpha", "Delta", "Epsilon"]);

    await user.click(button);
    expect(bodyFirstCellTexts(container)).toEqual(["Beta", "Alpha", "Gamma", "Delta", "Epsilon"]);
  });

  it("sorts Date values and treats missing dates as last", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <DataGrid columns={peopleColumns} getRowId={(row) => row.id} rows={people} />,
    );
    const joinedHeader = screen.getByRole("columnheader", { name: /入社日/ });
    const button = within(joinedHeader).getByRole("button");

    await user.click(button);
    expect(bodyFirstCellTexts(container)).toEqual(["Epsilon", "Alpha", "Beta", "Delta", "Gamma"]);

    await user.click(button);
    expect(bodyFirstCellTexts(container)).toEqual(["Delta", "Beta", "Alpha", "Epsilon", "Gamma"]);
  });

  it("switches the active sort column and supports keyboard activation", async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    const { container } = render(
      <DataGrid
        columns={peopleColumns}
        getRowId={(row) => row.id}
        onSortChange={onSortChange}
        rows={people}
      />,
    );
    const scoreHeader = screen.getByRole("columnheader", { name: /スコア/ });
    const scoreButton = within(scoreHeader).getByRole("button");
    scoreButton.focus();
    await user.keyboard("{Enter}");

    expect(scoreHeader).toHaveAttribute("aria-sort", "ascending");
    expect(screen.getByRole("columnheader", { name: /名前/ })).toHaveAttribute("aria-sort", "none");
    expect(bodyFirstCellTexts(container)).toEqual(["Gamma", "Beta", "Alpha", "Delta", "Epsilon"]);

    const nameButton = within(screen.getByRole("columnheader", { name: /名前/ })).getByRole(
      "button",
    );
    await user.click(nameButton);
    expect(screen.getByRole("columnheader", { name: /名前/ })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    expect(scoreHeader).toHaveAttribute("aria-sort", "none");
    expect(onSortChange).toHaveBeenLastCalledWith({ columnId: "name", direction: "asc" });
  });

  it("respects defaultSort and controlled sort without mutating internal state", async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    const { container, rerender } = render(
      <DataGrid
        columns={peopleColumns}
        defaultSort={{ columnId: "score", direction: "desc" }}
        getRowId={(row) => row.id}
        rows={people}
      />,
    );
    expect(screen.getByRole("columnheader", { name: /スコア/ })).toHaveAttribute(
      "aria-sort",
      "descending",
    );
    expect(bodyFirstCellTexts(container)).toEqual(["Beta", "Alpha", "Gamma", "Delta", "Epsilon"]);

    rerender(
      <DataGrid
        columns={peopleColumns}
        getRowId={(row) => row.id}
        onSortChange={onSortChange}
        rows={people}
        sort={{ columnId: "name", direction: "asc" }}
      />,
    );
    expect(bodyFirstCellTexts(container)).toEqual(["Alpha", "Beta", "Delta", "Epsilon", "Gamma"]);
    const scoreButton = within(screen.getByRole("columnheader", { name: /スコア/ })).getByRole(
      "button",
    );
    await user.click(scoreButton);
    expect(onSortChange).toHaveBeenCalledWith({ columnId: "score", direction: "asc" });
    // Still controlled by the name asc sort
    expect(bodyFirstCellTexts(container)).toEqual(["Alpha", "Beta", "Delta", "Epsilon", "Gamma"]);

    const noSort: DataGridSort | null = null;
    rerender(
      <DataGrid
        columns={peopleColumns}
        getRowId={(row) => row.id}
        onSortChange={onSortChange}
        rows={people}
        sort={noSort}
      />,
    );
    expect(bodyFirstCellTexts(container)).toEqual(["Beta", "Alpha", "Gamma", "Delta", "Epsilon"]);
    expect(screen.getByRole("columnheader", { name: /名前/ })).toHaveAttribute("aria-sort", "none");
  });
});

describe("DataGrid selection", () => {
  const selectionColumns: DataGridColumn<Person>[] = [
    { id: "name", header: "名前", accessor: (row) => row.name },
    { id: "score", header: "スコア", accessor: (row) => String(row.score ?? "-") },
  ];

  it("toggles row checkboxes, selects all, and exposes mixed state", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <DataGrid
        columns={selectionColumns}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name}
        onSelectionChange={onSelectionChange}
        rows={people.slice(0, 3)}
        selectable
      />,
    );

    const selectAll = screen.getByRole("checkbox", { name: "すべて選択" });
    const beta = screen.getByRole("checkbox", { name: "Beta を選択" });
    const alpha = screen.getByRole("checkbox", { name: "Alpha を選択" });
    const gamma = screen.getByRole("checkbox", { name: "Gamma を選択" });
    expect(selectAll).not.toBeChecked();
    expect(beta).not.toBeChecked();

    await user.click(beta);
    expect(beta).toBeChecked();
    expect(onSelectionChange).toHaveBeenLastCalledWith(["a"]);
    expect(selectAll).toBePartiallyChecked();

    await user.click(alpha);
    expect(onSelectionChange).toHaveBeenLastCalledWith(["a", "b"]);
    expect(selectAll).toBePartiallyChecked();

    await user.click(selectAll);
    expect(selectAll).toBeChecked();
    expect(beta).toBeChecked();
    expect(alpha).toBeChecked();
    expect(gamma).toBeChecked();
    expect(onSelectionChange).toHaveBeenLastCalledWith(["a", "b", "c"]);

    await user.click(selectAll);
    expect(selectAll).not.toBeChecked();
    expect(beta).not.toBeChecked();
    expect(gamma).not.toBeChecked();
    expect(onSelectionChange).toHaveBeenLastCalledWith([]);
  });

  it("falls back to row ids for checkbox labels and supports keyboard space toggling", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <DataGrid
        columns={selectionColumns}
        getRowId={(row) => row.id}
        onSelectionChange={onSelectionChange}
        rows={people.slice(0, 2)}
        selectable
      />,
    );
    const alpha = screen.getByRole("checkbox", { name: "b を選択" });
    alpha.focus();
    await user.keyboard(" ");
    expect(onSelectionChange).toHaveBeenLastCalledWith(["b"]);
    expect(alpha).toBeChecked();
  });

  it("supports defaultSelectedIds and controlled selectedIds", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    const { rerender } = render(
      <DataGrid
        columns={selectionColumns}
        defaultSelectedIds={["b"]}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name}
        onSelectionChange={onSelectionChange}
        rows={people.slice(0, 3)}
        selectable
      />,
    );
    expect(screen.getByRole("checkbox", { name: "Alpha を選択" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "すべて選択" })).toBePartiallyChecked();

    await user.click(screen.getByRole("checkbox", { name: "Alpha を選択" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith([]);

    rerender(
      <DataGrid
        columns={selectionColumns}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name}
        onSelectionChange={onSelectionChange}
        rows={people.slice(0, 3)}
        selectable
        selectedIds={["b"]}
      />,
    );
    const alpha = screen.getByRole("checkbox", { name: "Alpha を選択" });
    expect(alpha).toBeChecked();
    const beta = screen.getByRole("checkbox", { name: "Beta を選択" });
    await user.click(beta);
    expect(onSelectionChange).toHaveBeenLastCalledWith(["a", "b"]);
    expect(beta).not.toBeChecked();

    rerender(
      <DataGrid
        columns={selectionColumns}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name}
        onSelectionChange={onSelectionChange}
        rows={people.slice(0, 3)}
        selectable
        selectedIds={["a", "b"]}
      />,
    );
    expect(beta).toBeChecked();
    await user.click(screen.getByRole("checkbox", { name: "すべて選択" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(["a", "b", "c"]);
    expect(screen.getByRole("checkbox", { name: "Gamma を選択" })).not.toBeChecked();
  });

  it("omits the checkbox column when selectable is false", () => {
    render(
      <DataGrid columns={selectionColumns} getRowId={(row) => row.id} rows={people.slice(0, 2)} />,
    );
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
  });
});

describe("DataGrid empty, loading and pagination", () => {
  const columns: DataGridColumn<Person>[] = [
    { id: "name", header: "名前", accessor: (row) => row.name },
    { id: "score", header: "スコア", accessor: (row) => String(row.score ?? "-") },
  ];

  it("renders an empty row spanning all columns including the selection column", () => {
    const { container, rerender } = render(
      <DataGrid columns={columns} getRowId={(row) => row.id} rows={[]} />,
    );
    const emptyCell = screen.getByText("データがありません");
    expect(emptyCell.tagName).toBe("TD");
    expect(emptyCell).toHaveAttribute("colspan", "2");
    expect(bodyRowTexts(container)).toEqual(["データがありません"]);

    rerender(
      <DataGrid
        columns={columns}
        emptyText="登録がありません"
        getRowId={(row) => row.id}
        rows={[]}
        selectable
      />,
    );
    const customEmpty = screen.getByText("登録がありません");
    expect(customEmpty).toHaveAttribute("colspan", "3");
  });

  it("renders skeleton rows, aria-busy and a status message while loading", () => {
    const { container, rerender } = render(
      <DataGrid
        columns={columns}
        getRowId={(row) => row.id}
        loading
        loadingRows={4}
        rows={people}
        selectable
      />,
    );
    const table = screen.getByRole("table");
    expect(table).toHaveAttribute("aria-busy", "true");
    expect(container.querySelectorAll("tbody tr")).toHaveLength(4);
    expect(screen.queryByText("Alpha")).not.toBeInTheDocument();
    expect(screen.queryByText("データがありません")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("処理中...");
    expect(screen.getByRole("checkbox", { name: "すべて選択" })).toBeDisabled();

    rerender(
      <DataGrid
        columns={columns}
        getRowId={(row) => row.id}
        loading={false}
        rows={people}
        selectable
      />,
    );
    expect(table).not.toHaveAttribute("aria-busy");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByText("Alpha")).toBeInTheDocument();
  });

  it("defaults loadingRows to 3 and skips the empty state when rows are empty but loading", () => {
    const { container } = render(
      <DataGrid columns={columns} getRowId={(row) => row.id} loading rows={[]} />,
    );
    expect(container.querySelectorAll("tbody tr")).toHaveLength(3);
    expect(screen.queryByText("データがありません")).not.toBeInTheDocument();
  });

  it("paginates rows when pageSize is smaller than the dataset", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <DataGrid columns={columns} getRowId={(row) => row.id} pageSize={2} rows={people} />,
    );

    const nav = screen.getByRole("navigation", { name: "ページネーション" });
    expect(nav).toBeInTheDocument();
    expect(bodyFirstCellTexts(container)).toEqual(["Beta", "Alpha"]);
    expect(screen.getByRole("button", { name: "1" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "3" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "前のページ" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "次のページ" })).toBeEnabled();

    await user.click(screen.getByRole("button", { name: "次のページ" }));
    expect(bodyFirstCellTexts(container)).toEqual(["Gamma", "Delta"]);
    expect(screen.getByRole("button", { name: "2" })).toHaveAttribute("aria-current", "page");

    await user.click(screen.getByRole("button", { name: "3" }));
    expect(bodyFirstCellTexts(container)).toEqual(["Epsilon"]);
    expect(screen.getByRole("button", { name: "次のページ" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "前のページ" }));
    expect(bodyFirstCellTexts(container)).toEqual(["Gamma", "Delta"]);

    await user.click(screen.getByRole("button", { name: "1" }));
    expect(bodyFirstCellTexts(container)).toEqual(["Beta", "Alpha"]);
  });

  it("omits pagination when rows fit on one page and resets to page 1 on sort", async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(
      <DataGrid columns={columns} getRowId={(row) => row.id} pageSize={5} rows={people} />,
    );
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();

    rerender(
      <DataGrid columns={peopleColumns} getRowId={(row) => row.id} pageSize={2} rows={people} />,
    );
    await user.click(screen.getByRole("button", { name: "次のページ" }));
    expect(bodyFirstCellTexts(container)).toEqual(["Gamma", "Delta"]);

    const nameHeader = screen.getByRole("columnheader", { name: /名前/ });
    await user.click(within(nameHeader).getByRole("button"));
    expect(bodyFirstCellTexts(container)).toEqual(["Alpha", "Beta"]);
    expect(screen.getByRole("button", { name: "1" })).toHaveAttribute("aria-current", "page");
  });

  it("lets select-all operate on the whole dataset across pages", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <DataGrid
        columns={columns}
        getRowId={(row) => row.id}
        onSelectionChange={onSelectionChange}
        pageSize={2}
        rows={people}
        selectable
      />,
    );
    await user.click(screen.getByRole("checkbox", { name: "すべて選択" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(["a", "b", "c", "d", "e"]);
    expect(screen.getByRole("checkbox", { name: "すべて選択" })).toBeChecked();
  });
});

describe("DataGrid i18n and accessibility", () => {
  it("uses English messages from I484Provider for sort, select-all and loading labels", async () => {
    const user = userEvent.setup();
    render(
      <I484Provider locale="en" syncDocument={false}>
        <DataGrid
          columns={peopleColumns}
          getRowId={(row) => row.id}
          loading
          rows={people.slice(0, 2)}
          selectable
        />
      </I484Provider>,
    );
    expect(screen.getByRole("checkbox", { name: "Select all" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Processing...");
    const scoreHeader = screen.getByRole("columnheader", { name: /スコア/ });
    expect(scoreHeader).toHaveAttribute("aria-sort", "none");
    await user.click(within(scoreHeader).getByRole("button"));
    expect(scoreHeader).toHaveAttribute("aria-sort", "ascending");
    expect(within(scoreHeader).getByRole("button")).toHaveTextContent("Ascending");
  });

  it("has no detectable axe violations in a full interactive grid", async () => {
    const { container } = render(
      <DataGrid
        caption="メンバー一覧"
        columns={peopleColumns}
        defaultSort={{ columnId: "name", direction: "asc" }}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name}
        rows={people}
        selectable
      />,
    );
    await expectNoAxeViolations(container);
  });

  it("has no detectable axe violations when empty, loading, or paginated", async () => {
    const { container, rerender } = render(
      <DataGrid columns={peopleColumns} getRowId={(row) => row.id} rows={[]} selectable />,
    );
    await expectNoAxeViolations(container);

    rerender(
      <DataGrid
        columns={peopleColumns}
        getRowId={(row) => row.id}
        loading
        rows={people}
        selectable
      />,
    );
    await expectNoAxeViolations(container);

    rerender(
      <DataGrid
        columns={peopleColumns}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name}
        pageSize={2}
        rows={people}
        selectable
      />,
    );
    await expectNoAxeViolations(container);
  });
});
