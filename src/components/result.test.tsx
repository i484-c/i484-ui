import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { Result } from "./result.tsx";

describe("Result", () => {
  it("renders title, description, extra and default icon as a status region", async () => {
    const { container } = render(
      <Result
        description={<span>説明文</span>}
        extra={<button type="button">再試行</button>}
        status="success"
        title="完了しました"
      />,
    );

    const root = screen.getByRole("status");
    expect(root).toHaveAttribute("data-status", "success");
    expect(root).toHaveAttribute("data-size", "md");
    expect(screen.getByRole("heading", { level: 2, name: "完了しました" })).toBeInTheDocument();
    expect(screen.getByText("説明文")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "再試行" })).toBeInTheDocument();

    const icon = root.querySelector("svg");
    expect(icon).not.toBeNull();
    expect(icon).toHaveAttribute("aria-hidden", "true");

    await expectNoAxeViolations(container);
  });

  it("defaults to info status and role status", async () => {
    const { container } = render(<Result title="お知らせ" />);
    const root = screen.getByRole("status");
    expect(root).toHaveAttribute("data-status", "info");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByText("お知らせ")).toBeInTheDocument();
    expect(root.querySelector("svg")).not.toBeNull();
    await expectNoAxeViolations(container);
  });

  it.each(["error", "warning"] as const)("uses role alert for %s status", async (status) => {
    const { container } = render(<Result description="詳細" status={status} title="注意" />);
    const root = screen.getByRole("alert");
    expect(root).toHaveAttribute("data-status", status);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(root.querySelector("svg")).not.toBeNull();
    await expectNoAxeViolations(container);
  });

  it.each(["success", "info", "404", "403"] as const)(
    "uses role status for %s status",
    (status) => {
      render(<Result status={status} title="結果" />);
      const root = screen.getByRole("status");
      expect(root).toHaveAttribute("data-status", status);
      expect(root.querySelector("svg")).not.toBeNull();
    },
  );

  it("uses a custom icon instead of the default icon", () => {
    const { container } = render(
      <Result icon={<span data-testid="custom-icon">★</span>} title="カスタム" />,
    );
    expect(screen.getByTestId("custom-icon")).toBeInTheDocument();
    expect(container.querySelector("svg")).toBeNull();
  });

  it.each([
    ["sm", "h3", 3],
    ["md", "h2", 2],
    ["lg", "h2", 2],
  ] as const)("renders %s size with heading level %s", (size, _tag, level) => {
    render(<Result description="説明" size={size} title="サイズ" />);
    const root = screen.getByRole("status");
    expect(root).toHaveAttribute("data-size", size);
    expect(screen.getByRole("heading", { level, name: "サイズ" })).toBeInTheDocument();
  });
});
