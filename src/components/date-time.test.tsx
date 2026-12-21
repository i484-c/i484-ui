import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { Calendar, DatePicker, TimePicker } from "./date-time.tsx";

function dayButton(dateKey: string): HTMLButtonElement {
  const button = document.querySelector<HTMLButtonElement>(`button[data-date="${dateKey}"]`);
  if (!button) {
    throw new Error(`Day button ${dateKey} was not found`);
  }
  return button;
}

function dayCell(dateKey: string): HTMLElement {
  const button = dayButton(dateKey);
  const cell = button.closest<HTMLElement>('[role="gridcell"]');
  if (!cell) {
    throw new Error(`Day cell ${dateKey} was not found`);
  }
  return cell;
}

function ControlledCalendar() {
  const [date, setDate] = useState(new Date(2024, 0, 10));
  return <Calendar onValueChange={setDate} value={date} />;
}

function formatJaDate(date: Date): string {
  return new Intl.DateTimeFormat("ja", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

describe("Calendar", () => {
  it("renders an accessible month grid with weekday headers and selected day", async () => {
    const { container } = render(<Calendar defaultValue={new Date(2024, 0, 15)} />);

    const grid = screen.getByRole("grid", { name: "日付を選択" });
    expect(grid).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader")).toHaveLength(7);
    expect(screen.getByRole("columnheader", { name: "月" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "日" })).toBeInTheDocument();
    expect(screen.getByText("2024年1月")).toBeInTheDocument();

    expect(dayCell("2024-01-15")).toHaveAttribute("aria-selected", "true");
    expect(dayCell("2024-01-16")).toHaveAttribute("aria-selected", "false");
    expect(dayButton("2024-01-15")).toHaveAttribute("tabindex", "0");
    expect(dayButton("2024-01-16")).toHaveAttribute("tabindex", "-1");
    expect(screen.getByRole("button", { name: "前の月" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "次の月" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "今日" })).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("respects weekStartsOn for weekday header order", async () => {
    const { container } = render(
      <Calendar defaultValue={new Date(2024, 0, 15)} weekStartsOn={0} />,
    );
    const headers = screen.getAllByRole("columnheader");
    expect(headers[0]).toHaveTextContent("日");
    expect(headers[6]).toHaveTextContent("土");
    await expectNoAxeViolations(container);
  });

  it("navigates with arrow keys, Home/End, PageUp/PageDown and selects with Enter", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Calendar defaultValue={new Date(2024, 0, 15)} onValueChange={onValueChange} />);

    const initial = dayButton("2024-01-15");
    initial.focus();
    expect(initial).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(dayButton("2024-01-16")).toHaveFocus();
    expect(dayButton("2024-01-16")).toHaveAttribute("tabindex", "0");
    expect(dayButton("2024-01-15")).toHaveAttribute("tabindex", "-1");

    await user.keyboard("{ArrowDown}");
    expect(dayButton("2024-01-23")).toHaveFocus();

    await user.keyboard("{Home}");
    expect(dayButton("2024-01-22")).toHaveFocus();

    await user.keyboard("{End}");
    expect(dayButton("2024-01-28")).toHaveFocus();

    await user.keyboard("{PageDown}");
    expect(dayButton("2024-02-28")).toHaveFocus();
    expect(screen.getByText("2024年2月")).toBeInTheDocument();

    await user.keyboard("{PageUp}");
    expect(dayButton("2024-01-28")).toHaveFocus();
    expect(screen.getByText("2024年1月")).toBeInTheDocument();

    await user.keyboard("{PageDown}{Enter}");
    expect(dayButton("2024-02-28")).toHaveFocus();
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith(new Date(2024, 1, 28));
    expect(dayCell("2024-02-28")).toHaveAttribute("aria-selected", "true");
  });

  it("skips disabled days and marks them aria-disabled", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Calendar
        defaultValue={new Date(2024, 0, 19)}
        disabledDate={(date) => date.getDay() === 0 || date.getDay() === 6}
        onValueChange={onValueChange}
      />,
    );

    expect(dayButton("2024-01-20")).toBeDisabled();
    expect(dayCell("2024-01-20")).toHaveAttribute("aria-disabled", "true");
    expect(dayCell("2024-01-19")).not.toHaveAttribute("aria-disabled");

    dayButton("2024-01-19").focus();
    await user.keyboard("{ArrowRight}");
    expect(dayButton("2024-01-22")).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith(new Date(2024, 0, 22));
  });

  it("honors minDate and maxDate bounds", async () => {
    render(
      <Calendar
        defaultValue={new Date(2024, 0, 15)}
        maxDate={new Date(2024, 0, 17)}
        minDate={new Date(2024, 0, 14)}
      />,
    );
    expect(dayButton("2024-01-13")).toBeDisabled();
    expect(dayButton("2024-01-14")).toBeEnabled();
    expect(dayButton("2024-01-17")).toBeEnabled();
    expect(dayButton("2024-01-18")).toBeDisabled();
  });

  it("selects days in uncontrolled mode", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Calendar defaultValue={new Date(2024, 0, 10)} onValueChange={onValueChange} />);
    await user.click(dayButton("2024-01-12"));
    expect(onValueChange).toHaveBeenCalledWith(new Date(2024, 0, 12));
    expect(dayCell("2024-01-12")).toHaveAttribute("aria-selected", "true");
    expect(dayCell("2024-01-10")).toHaveAttribute("aria-selected", "false");
  });

  it("does not self-update when value is controlled until rerendered", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Calendar onValueChange={onValueChange} value={new Date(2024, 0, 10)} />,
    );

    await user.click(dayButton("2024-01-12"));
    expect(onValueChange).toHaveBeenCalledWith(new Date(2024, 0, 12));
    expect(dayCell("2024-01-10")).toHaveAttribute("aria-selected", "true");
    expect(dayCell("2024-01-12")).toHaveAttribute("aria-selected", "false");

    rerender(<Calendar onValueChange={onValueChange} value={new Date(2024, 0, 12)} />);
    expect(dayCell("2024-01-12")).toHaveAttribute("aria-selected", "true");
    expect(dayCell("2024-01-10")).toHaveAttribute("aria-selected", "false");
  });

  it("supports a controlled month with navigation callbacks", async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    const { rerender } = render(
      <Calendar
        month={new Date(2024, 0, 1)}
        onMonthChange={onMonthChange}
        value={new Date(2024, 0, 15)}
      />,
    );
    expect(screen.getByText("2024年1月")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "次の月" }));
    expect(onMonthChange).toHaveBeenCalledWith(new Date(2024, 1, 1));
    expect(screen.getByText("2024年1月")).toBeInTheDocument();

    rerender(
      <Calendar
        month={new Date(2024, 1, 1)}
        onMonthChange={onMonthChange}
        value={new Date(2024, 0, 15)}
      />,
    );
    expect(screen.getByText("2024年2月")).toBeInTheDocument();
  });

  it("supports controlled value via parent state", async () => {
    const user = userEvent.setup();
    render(<ControlledCalendar />);
    await user.click(dayButton("2024-01-12"));
    expect(dayCell("2024-01-12")).toHaveAttribute("aria-selected", "true");
    expect(dayCell("2024-01-10")).toHaveAttribute("aria-selected", "false");
  });
});

describe("DatePicker", () => {
  it("opens a popover calendar, selects a day, closes and clears", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { baseElement } = render(<DatePicker onValueChange={onValueChange} />);

    const trigger = screen.getByRole("button", { name: "日付を選択" });
    expect(trigger).toHaveTextContent("日付を選択");
    expect(screen.queryByRole("button", { name: "選択を解除" })).not.toBeInTheDocument();

    await user.click(trigger);
    const popup = await screen.findByRole("dialog", { name: "日付を選択" });
    expect(within(popup).getByRole("grid", { name: "日付を選択" })).toBeInTheDocument();

    const target = new Date();
    const targetKey = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, "0")}-${String(target.getDate()).padStart(2, "0")}`;
    await expectNoAxeViolations(baseElement);

    await user.click(dayButton(targetKey));
    expect(onValueChange).toHaveBeenCalledWith(
      new Date(target.getFullYear(), target.getMonth(), target.getDate()),
    );
    await waitFor(() => {
      expect(screen.queryByRole("grid")).not.toBeInTheDocument();
    });

    const formatted = formatJaDate(
      new Date(target.getFullYear(), target.getMonth(), target.getDate()),
    );
    expect(trigger).toHaveTextContent(formatted);

    const clear = screen.getByRole("button", { name: "選択を解除" });
    await user.click(clear);
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(trigger).toHaveTextContent("日付を選択");
    expect(screen.queryByRole("button", { name: "選択を解除" })).not.toBeInTheDocument();
  });

  it("renders a local-time YYYY-MM-DD hidden input for forms and updates it", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <form>
        <DatePicker defaultValue={new Date(2024, 2, 5)} name="due" />
      </form>,
    );
    const form = container.querySelector("form");
    expect(form).not.toBeNull();
    expect(new FormData(form as HTMLFormElement).get("due")).toBe("2024-03-05");
    expect(container.querySelector('input[type="hidden"]')).toHaveValue("2024-03-05");

    await user.click(screen.getByRole("button", { name: /2024年3月5日/u }));
    await screen.findByRole("grid");
    await user.click(dayButton("2024-03-12"));
    expect(new FormData(form as HTMLFormElement).get("due")).toBe("2024-03-12");
  });

  it("supports controlled values and disabled state", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const value = new Date(2024, 0, 10);
    const { rerender } = render(
      <DatePicker onValueChange={onValueChange} placeholder="締切を選択" value={value} />,
    );
    const trigger = screen.getByRole("button", {
      name: formatJaDate(value),
    });
    await user.click(trigger);
    await screen.findByRole("grid");
    await user.click(dayButton("2024-01-12"));
    expect(onValueChange).toHaveBeenCalledWith(new Date(2024, 0, 12));
    // Still showing the controlled value until the parent rerenders.
    expect(trigger).toHaveTextContent(formatJaDate(value));

    rerender(
      <DatePicker
        onValueChange={onValueChange}
        placeholder="締切を選択"
        value={new Date(2024, 0, 12)}
      />,
    );
    expect(
      screen.getByRole("button", { name: formatJaDate(new Date(2024, 0, 12)) }),
    ).toBeInTheDocument();

    rerender(
      <DatePicker
        disabled
        name="deadline"
        onValueChange={onValueChange}
        value={new Date(2024, 0, 12)}
      />,
    );
    expect(
      screen.getByRole("button", { name: formatJaDate(new Date(2024, 0, 12)) }),
    ).toBeDisabled();
    expect(screen.queryByRole("button", { name: "選択を解除" })).not.toBeInTheDocument();
  });

  it("allows placeholder and ariaLabel overrides and handles invalid values safely", async () => {
    const user = userEvent.setup();
    const { baseElement } = render(
      <DatePicker
        ariaLabel="締切日"
        placeholder="日付を選んでください"
        value={new Date(Number.NaN)}
      />,
    );
    const trigger = screen.getByRole("button", { name: /^締切日/ });
    expect(trigger).toHaveAccessibleName("締切日 日付を選んでください");
    expect(trigger).toHaveTextContent("日付を選んでください");

    await user.click(trigger);
    const popup = await screen.findByRole("dialog", { name: "締切日" });
    expect(within(popup).getByRole("grid", { name: "締切日" })).toBeInTheDocument();
    await expectNoAxeViolations(baseElement);
  });
});

describe("TimePicker", () => {
  it("renders hour and minute selects and emits HH:mm changes", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(<TimePicker onValueChange={onValueChange} />);

    const group = screen.getByRole("group", { name: "時刻を選択" });
    expect(group).toBeInTheDocument();
    const hourSelect = screen.getByLabelText("時");
    const minuteSelect = screen.getByLabelText("分");
    expect(hourSelect).toHaveValue("00");
    expect(minuteSelect).toHaveValue("00");

    await user.selectOptions(hourSelect, "14");
    expect(onValueChange).toHaveBeenLastCalledWith("14:00");
    expect(hourSelect).toHaveValue("14");

    await user.selectOptions(minuteSelect, "30");
    expect(onValueChange).toHaveBeenLastCalledWith("14:30");
    expect(minuteSelect).toHaveValue("30");

    await expectNoAxeViolations(container);
  });

  it("supports showSeconds, step and hidden form inputs", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <form>
        <TimePicker
          defaultValue="10:20:30"
          name="start"
          onValueChange={onValueChange}
          showSeconds
          step={15}
        />
      </form>,
    );

    const secondSelect = screen.getByLabelText("秒");
    expect(secondSelect).toHaveValue("30");
    const minuteSelect = screen.getByLabelText("分");
    const minuteValues = Array.from(minuteSelect.querySelectorAll<HTMLOptionElement>("option")).map(
      (option) => option.value,
    );
    expect(minuteValues).toEqual(["00", "15", "20", "30", "45"]);

    const form = container.querySelector("form");
    expect(form).not.toBeNull();
    expect(new FormData(form as HTMLFormElement).get("start")).toBe("10:20:30");

    await user.selectOptions(secondSelect, "45");
    expect(onValueChange).toHaveBeenLastCalledWith("10:20:45");
    expect(new FormData(form as HTMLFormElement).get("start")).toBe("10:20:45");

    await expectNoAxeViolations(container);
  });

  it("keeps controlled values stable until rerendered and honors disabled", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(<TimePicker onValueChange={onValueChange} value="09:05" />);
    const hourSelect = screen.getByLabelText("時");
    const minuteSelect = screen.getByLabelText("分");
    expect(hourSelect).toHaveValue("09");
    expect(minuteSelect).toHaveValue("05");

    await user.selectOptions(hourSelect, "10");
    expect(onValueChange).toHaveBeenCalledWith("10:05");
    expect(hourSelect).toHaveValue("09");

    rerender(<TimePicker onValueChange={onValueChange} value="10:05" />);
    expect(hourSelect).toHaveValue("10");
    expect(minuteSelect).toHaveValue("05");

    rerender(
      <TimePicker
        ariaLabel="開始時刻"
        disabled
        name="start"
        onValueChange={onValueChange}
        value="10:05"
      />,
    );
    expect(screen.getByRole("group", { name: "開始時刻" })).toBeInTheDocument();
    expect(screen.getByLabelText("時")).toBeDisabled();
    expect(screen.getByLabelText("分")).toBeDisabled();
    expect(document.querySelector('input[name="start"]')).toHaveValue("10:05");
  });
});
