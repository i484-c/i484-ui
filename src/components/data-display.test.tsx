import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { Descriptions, Statistic, Timeline } from "./data-display.tsx";
import { I484Provider } from "./provider.tsx";

describe("Descriptions", () => {
  it("renders dt/dd pairs with columns, orientation, bordered, span and mono classes", () => {
    const { container } = render(
      <Descriptions
        ariaLabel="仕様"
        bordered
        columns={3}
        items={[
          { key: "code", label: "型番", value: "I484-001", mono: true },
          { key: "note", label: "備考", value: "テスト", span: 2 },
        ]}
        orientation="vertical"
      />,
    );
    const list = screen.getByLabelText("仕様");
    expect(list.tagName).toBe("DL");
    expect(list).toHaveClass("descriptionsCols3");
    expect(list).toHaveClass("descriptionsBordered");
    const labels = container.querySelectorAll("dt");
    const values = container.querySelectorAll("dd");
    expect(labels).toHaveLength(2);
    expect(values).toHaveLength(2);
    expect(labels[0]).toHaveTextContent("型番");
    expect(values[0]).toHaveTextContent("I484-001");
    expect(values[0]).toHaveClass("descValueMono");
    expect(labels[1]?.parentElement).toHaveClass("descItemVertical");
    expect(labels[1]?.parentElement).toHaveClass("descItemSpan2");
  });

  it("omits span class when columns is 1 and supports horizontal orientation by default", () => {
    const { container } = render(
      <Descriptions items={[{ key: "a", label: "ラベル", value: "値", span: 2 }]} />,
    );
    const item = container.querySelector("dt")?.parentElement;
    expect(item).not.toBeNull();
    expect(item).not.toHaveClass("descItemVertical");
    expect(item).not.toHaveClass("descItemSpan2");
    expect(container.querySelector("dl")).not.toHaveClass("descriptionsBordered");
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <Descriptions
        ariaLabel="商品仕様"
        bordered
        columns={2}
        items={[
          { key: "size", label: "サイズ", value: "120 × 80 mm" },
          { key: "weight", label: "重量", value: "240 g", mono: true },
        ]}
      />,
    );
    await expectNoAxeViolations(container);
  });
});

describe("Statistic", () => {
  it("formats numbers, percents, currencies and dates through i18n", () => {
    const { rerender, container } = render(<Statistic label="売上" precision={1} value={1234.5} />);
    expect(container.querySelector(".statValue")).toHaveTextContent("1,234.5");

    rerender(<Statistic format="percent" label="達成率" precision={1} value={0.256} />);
    expect(container.querySelector(".statValue")).toHaveTextContent("25.6%");

    rerender(
      <I484Provider locale="en" syncDocument={false}>
        <Statistic currency="USD" format="currency" label="Revenue" precision={2} value={1234.5} />
      </I484Provider>,
    );
    expect(container.querySelector(".statValue")).toHaveTextContent("$1,234.50");

    rerender(
      <I484Provider locale="en" syncDocument={false}>
        <Statistic label="Launch" value={new Date(2024, 0, 15)} />
      </I484Provider>,
    );
    expect(container.querySelector(".statValue")).toHaveTextContent("January 15, 2024");

    rerender(<Statistic format="none" label="Code" suffix="件" value="A-01" />);
    expect(container.querySelector(".statValue")).toHaveTextContent("A-01");
    expect(screen.getByText("件")).toBeInTheDocument();
  });

  it("renders trend arrow, direction semantics, accessible label, prefix and suffix", () => {
    const { rerender, container } = render(
      <Statistic
        label="売上"
        prefix="¥"
        suffix="税込"
        trend={{ label: "前年比", value: 12.5 }}
        value={1000}
      />,
    );
    const up = screen.getByRole("img");
    expect(up).toHaveAccessibleName(/前年比/u);
    expect(up).toHaveAccessibleName(/上昇/u);
    expect(up).toHaveAccessibleName(/\+12\.5/u);
    expect(up).toHaveClass("trend_up");
    expect(screen.getByText("¥")).toBeInTheDocument();
    expect(screen.getByText("税込")).toBeInTheDocument();
    expect(container.querySelector(".statValue")).toHaveTextContent("1,000");

    rerender(<Statistic label="売上" trend={{ direction: "down", value: 3 }} value={1000} />);
    const down = screen.getByRole("img");
    expect(down).toHaveAccessibleName(/下降/u);
    expect(down).toHaveAccessibleName(/-3/u);
    expect(down).toHaveClass("trend_down");
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <Statistic
        label="月間売上"
        precision={0}
        trend={{ label: "前月比", value: 8 }}
        value={428000}
      />,
    );
    await expectNoAxeViolations(container);
  });
});

describe("Timeline", () => {
  it("formats Date/number timestamps, keeps string timestamps, and supports time overrides", () => {
    const timestamp = new Date(2024, 0, 15, 10, 30);
    const { container } = render(
      <Timeline
        ariaLabel="履歴"
        items={[
          { id: "1", timestamp, title: "作成", description: "下書きを保存" },
          { id: "2", timestamp: "2024-02-01", title: "公開" },
          { id: "3", time: "10:30", timestamp, title: "更新" },
          { id: "4", timestamp: 0, title: "開始" },
        ]}
      />,
    );
    const list = screen.getByLabelText("履歴");
    expect(list.tagName).toBe("OL");
    expect(list).toHaveClass("timelineVertical");
    expect(list).not.toHaveAttribute("tabindex");
    const times = container.querySelectorAll(".tlTime");
    expect(times).toHaveLength(4);
    expect(times[0]).toHaveTextContent(/2024/u);
    expect(times[0]).toHaveTextContent(/10:30/u);
    expect(times[1]).toHaveTextContent("2024-02-01");
    expect(times[2]).toHaveTextContent("10:30");
    expect(times[2]).not.toHaveTextContent(/2024/u);
    expect(times[3]).toHaveTextContent(/1970/u);
    expect(screen.getByText("下書きを保存")).toBeInTheDocument();
  });

  it("renders tones, custom icons and horizontal orientation", () => {
    const { container } = render(
      <Timeline
        items={[
          { tone: "success", id: "a", title: "成功" },
          { tone: "danger", id: "b", title: "失敗" },
          { id: "c", icon: <span data-testid="custom-icon">★</span>, title: "記録" },
        ]}
        orientation="horizontal"
      />,
    );
    const list = container.querySelector("ol");
    expect(list).toHaveClass("timelineHorizontal");
    expect(list).toHaveAttribute("tabindex", "0");
    const tones = Array.from(container.querySelectorAll(".tlDot")).map((dot) =>
      dot.getAttribute("data-tone"),
    );
    expect(tones).toEqual(["success", "danger"]);
    expect(screen.getByTestId("custom-icon").parentElement).toHaveAttribute("data-tone", "neutral");
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <Timeline
        ariaLabel="リリース履歴"
        items={[
          { id: "a", timestamp: new Date(2024, 2, 1, 9, 0), title: "v1.0", tone: "accent" },
          { description: "不具合を修正", id: "b", title: "v1.1", tone: "warning" },
        ]}
      />,
    );
    await expectNoAxeViolations(container);
  });
});
