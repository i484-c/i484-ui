import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { BackTop } from "./back-top.tsx";

const originalMatchMedia = window.matchMedia;

function setScrollY(value: number) {
  Object.defineProperty(window, "scrollY", {
    configurable: true,
    value,
    writable: true,
  });
}

function mockReducedMotion(reduced: boolean) {
  window.matchMedia = vi.fn((query: string) => ({
    matches: reduced && query.includes("prefers-reduced-motion"),
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

afterEach(() => {
  vi.restoreAllMocks();
  window.matchMedia = originalMatchMedia;
  setScrollY(0);
});

describe("BackTop", () => {
  it("stays hidden until scroll exceeds the default threshold", async () => {
    setScrollY(0);
    render(<BackTop />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    setScrollY(400);
    fireEvent.scroll(window);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    setScrollY(401);
    fireEvent.scroll(window);
    expect(await screen.findByRole("button", { name: "ページの先頭へ戻る" })).toBeInTheDocument();
  });

  it("shows when mounted already scrolled and respects a custom threshold", async () => {
    setScrollY(150);
    const { unmount } = render(<BackTop threshold={100} />);
    expect(await screen.findByRole("button")).toBeVisible();
    unmount();

    setScrollY(150);
    render(<BackTop threshold={200} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("calls onClick then scrolls the window smoothly by default", async () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const onClick = vi.fn();
    setScrollY(0);
    render(<BackTop onClick={onClick} />);

    setScrollY(520);
    fireEvent.scroll(window);
    const button = await screen.findByRole("button", { name: "ページの先頭へ戻る" });
    fireEvent.click(button);

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
    const onClickOrder = onClick.mock.invocationCallOrder[0] ?? Number.MAX_SAFE_INTEGER;
    const scrollOrder = scrollTo.mock.invocationCallOrder[0] ?? 0;
    expect(onClickOrder).toBeLessThan(scrollOrder);
  });

  it("uses behavior auto when reduced motion is requested", async () => {
    mockReducedMotion(true);
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    setScrollY(520);
    render(<BackTop />);

    const button = await screen.findByRole("button", { name: "ページの先頭へ戻る" });
    fireEvent.click(button);
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "auto" });
  });

  it("supports a custom scroll container with passive scroll tracking", async () => {
    const container = document.createElement("div");
    let scrollTop = 0;
    Object.defineProperty(container, "scrollTop", {
      configurable: true,
      get: () => scrollTop,
      set: (value: number) => {
        scrollTop = value;
      },
    });
    const containerScrollTo = vi.fn();
    Object.defineProperty(container, "scrollTo", {
      configurable: true,
      value: containerScrollTo,
      writable: true,
    });
    document.body.appendChild(container);
    const addSpy = vi.spyOn(container, "addEventListener");

    const { unmount } = render(<BackTop scrollContainer={container} threshold={100} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(addSpy).toHaveBeenCalledWith("scroll", expect.any(Function), { passive: true });

    scrollTop = 200;
    fireEvent.scroll(container);
    const button = await screen.findByRole("button");
    fireEvent.click(button);
    expect(containerScrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });

    unmount();
    container.remove();
  });

  it("supports label override, custom children and has no axe violations when visible", async () => {
    setScrollY(520);
    const { container } = render(
      <BackTop label="上に戻る">
        <span>先頭へ</span>
      </BackTop>,
    );
    const button = await screen.findByRole("button", { name: "上に戻る" });
    expect(button).toBeVisible();
    expect(button).toHaveTextContent("先頭へ");
    expect(button.querySelector("svg")).not.toBeNull();
    expect(button.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    await expectNoAxeViolations(container);
  });
});
