import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { Carousel } from "./carousel.tsx";
import { I484Provider } from "./provider.tsx";

const SLIDES = [
  { content: <p>最初のスライド</p>, id: "a" },
  { content: <p>2 枚目</p>, id: "b" },
  { content: <p>最後のスライド</p>, id: "c" },
];

function getSlides(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>('[aria-roledescription="slide"]'));
}

function makeMediaQueryList(matches: boolean): MediaQueryList {
  return {
    matches,
    media: "(prefers-reduced-motion: reduce)",
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  } as unknown as MediaQueryList;
}

afterEach(() => {
  vi.useRealTimers();
});

describe("Carousel", () => {
  it("renders an accessible carousel region with labelled slide groups", () => {
    const { container } = render(<Carousel ariaLabel="ギャラリー" slides={SLIDES} />);
    const region = screen.getByRole("region", { name: "ギャラリー" });
    expect(region).toHaveAttribute("aria-roledescription", "carousel");
    expect(region).toHaveAttribute("tabindex", "0");

    const slides = getSlides(container);
    expect(slides).toHaveLength(3);
    expect(slides[0]).toHaveAttribute("role", "group");
    expect(slides[0]).toHaveAttribute("aria-roledescription", "slide");
    expect(slides[0]).toHaveAttribute("aria-label", "1 / 3");
    expect(slides[1]).toHaveAttribute("aria-label", "2 / 3");
    expect(slides[2]).toHaveAttribute("aria-label", "3 / 3");
    expect(slides[0]).not.toHaveAttribute("aria-hidden");
    expect(slides[1]).toHaveAttribute("aria-hidden", "true");
    expect(slides[1]?.hasAttribute("inert")).toBe(true);

    expect(screen.getByRole("button", { name: "前のスライド" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "次のスライド" })).toBeEnabled();
  });

  it("moves between slides with buttons, loops and reports index changes", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    const { container } = render(<Carousel loop onIndexChange={onIndexChange} slides={SLIDES} />);
    const slides = getSlides(container);
    const prev = screen.getByRole("button", { name: "前のスライド" });
    const next = screen.getByRole("button", { name: "次のスライド" });

    await user.click(next);
    expect(slides[1]).not.toHaveAttribute("aria-hidden");
    expect(slides[0]).toHaveAttribute("aria-hidden", "true");
    expect(onIndexChange).toHaveBeenLastCalledWith(1);

    await user.click(prev);
    expect(slides[0]).not.toHaveAttribute("aria-hidden");
    expect(onIndexChange).toHaveBeenLastCalledWith(0);

    await user.click(prev);
    expect(slides[2]).not.toHaveAttribute("aria-hidden");
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
  });

  it("disables controls at both ends when loop is false and starts at initialIndex", async () => {
    const user = userEvent.setup();
    const { container } = render(<Carousel initialIndex={1} slides={SLIDES} />);
    const slides = getSlides(container);
    expect(slides[1]).not.toHaveAttribute("aria-hidden");

    await user.click(screen.getByRole("button", { name: "次のスライド" }));
    expect(slides[2]).not.toHaveAttribute("aria-hidden");
    expect(screen.getByRole("button", { name: "次のスライド" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "前のスライド" })).toBeEnabled();
  });

  it("supports ArrowLeft / ArrowRight keyboard navigation and ignores text inputs", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    const slides = [
      { content: <input aria-label="メモ" />, id: "a" },
      { content: <p>2 枚目</p>, id: "b" },
    ];
    const { container } = render(<Carousel onIndexChange={onIndexChange} slides={slides} />);
    const region = screen.getByRole("region", { name: "カルーセル" });
    region.focus();
    await user.keyboard("{ArrowRight}");
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    const slideEls = getSlides(container);
    expect(slideEls[1]).not.toHaveAttribute("aria-hidden");

    await user.keyboard("{ArrowLeft}");
    expect(onIndexChange).toHaveBeenLastCalledWith(0);

    const input = screen.getByLabelText("メモ");
    await user.click(input);
    await user.keyboard("{ArrowRight}");
    expect(onIndexChange).toHaveBeenCalledTimes(2);
  });

  it("uses RTL-aware keyboard and track direction", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    const { container } = render(
      <I484Provider dir="rtl" locale="ar" syncDocument={false}>
        <Carousel onIndexChange={onIndexChange} slides={SLIDES} />
      </I484Provider>,
    );
    const region = screen.getByRole("region", { name: "カルーセル" });
    region.focus();
    await user.keyboard("{ArrowLeft}");
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    const track = container.querySelector(".track") as HTMLElement;
    expect(track.style.transform).toContain("translate3d(100%, 0, 0)");
  });

  it("exposes dot buttons with aria-current and jumps to clicked slide", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    const { container } = render(<Carousel onIndexChange={onIndexChange} slides={SLIDES} />);
    const dots = Array.from(container.querySelectorAll<HTMLButtonElement>(".dot"));
    expect(dots).toHaveLength(3);
    expect(dots[0]).toHaveAttribute("aria-current", "true");
    expect(dots[1]).not.toHaveAttribute("aria-current");
    expect(dots[2]).toHaveAccessibleName(/スライド 3/u);

    await user.click(dots[2] as HTMLButtonElement);
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    expect(dots[2]).toHaveAttribute("aria-current", "true");
    expect(dots[0]).not.toHaveAttribute("aria-current");
  });

  it("autoplays, pauses on hover and focus, and resumes", () => {
    vi.useFakeTimers();
    const onIndexChange = vi.fn();
    render(<Carousel autoPlay={1000} loop onIndexChange={onIndexChange} slides={SLIDES} />);
    const region = screen.getByRole("region", { name: "カルーセル" });

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onIndexChange).toHaveBeenLastCalledWith(1);

    fireEvent.mouseEnter(region);
    act(() => {
      vi.advanceTimersByTime(2500);
    });
    expect(onIndexChange).toHaveBeenCalledTimes(1);
    fireEvent.mouseLeave(region);

    fireEvent.focus(region);
    act(() => {
      vi.advanceTimersByTime(2500);
    });
    expect(onIndexChange).toHaveBeenCalledTimes(1);
    fireEvent.blur(region);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
  });

  it("does not autoplay when reduced motion is preferred", () => {
    vi.useFakeTimers();
    const matchMediaSpy = vi
      .spyOn(window, "matchMedia")
      .mockImplementation((query: string) =>
        makeMediaQueryList(query.includes("prefers-reduced-motion")),
      );
    const onIndexChange = vi.fn();
    render(<Carousel autoPlay={1000} loop onIndexChange={onIndexChange} slides={SLIDES} />);
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(matchMediaSpy).toHaveBeenCalledWith("(prefers-reduced-motion: reduce)");
    expect(onIndexChange).not.toHaveBeenCalled();
    matchMediaSpy.mockRestore();
  });

  it("has no axe violations", async () => {
    const { container } = render(<Carousel ariaLabel="おすすめ" slides={SLIDES} />);
    await expectNoAxeViolations(container);
  });

  it("has no axe violations with focusable slide content", async () => {
    const { container } = render(
      <Carousel
        ariaLabel="おすすめ"
        slides={[
          { content: <button type="button">詳しく見る</button>, id: "a" },
          { content: <a href="#details">リンク</a>, id: "b", label: "案内" },
        ]}
      />,
    );
    await expectNoAxeViolations(container);
  });
});
