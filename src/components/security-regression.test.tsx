import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { SlideEmbed } from "./slide-stage.tsx";
import { Breadcrumb } from "./surface.tsx";
import { Link } from "./typography.tsx";

describe("SlideEmbed URL validation regressions", () => {
  it.each([
    "javascript:alert(1)",
    "JaVaScRiPt:alert(1)",
    "java\tscript:alert(1)",
    "java\nscript:alert(1)",
    "java\rscript:alert(1)",
    "java\u0000script:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "DATA:text/html,<script>alert(1)</script>",
    "vbscript:msgbox(1)",
    "VBSCRIPT:msgbox(1)",
    "file:///etc/passwd",
    "blob:https://evil.example/x",
    "filesystem:https://evil.example/x",
    "//evil.example/x",
    "https://evil.example/x\n<script>alert(1)</script>",
    "https://evil.example/x\u0000",
    "",
    "   ",
    "\t\n",
  ])("rejects unsafe src %s", (unsafeSrc) => {
    const { container } = render(<SlideEmbed src={unsafeSrc} title="危険な埋め込み" />);
    expect(container.querySelector("iframe")).toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "埋め込み URL が安全でないため表示できません",
    );
  });

  it.each(["\\\\evil.example/x", "/\\evil.example/x", "http:evil"])(
    "rejects ambiguous external URL %s",
    (unsafeSrc) => {
      const { container } = render(<SlideEmbed src={unsafeSrc} title="危険な埋め込み" />);
      expect(container.querySelector("iframe")).toBeNull();
      expect(screen.getByRole("alert")).toBeInTheDocument();
    },
  );

  it("treats percent-encoded scheme text as a same-origin relative path", () => {
    const { container } = render(<SlideEmbed src="%6aavascript:alert(1)" title="相対パス" />);
    const frame = container.querySelector("iframe");
    expect(frame).not.toBeNull();
    const resolved = new URL(frame?.getAttribute("src") ?? "", "https://app.example/slides/");
    expect(resolved.origin).toBe("https://app.example");
  });

  it("keeps the safe sandbox default and no-referrer policy", () => {
    const { container } = render(
      <SlideEmbed src="https://slides.example.com/deck" title="発表スライド" />,
    );
    const frame = container.querySelector("iframe");
    expect(frame?.getAttribute("sandbox")).toBe(
      "allow-scripts allow-presentation allow-popups allow-forms",
    );
    expect(frame?.getAttribute("sandbox")).not.toContain("allow-same-origin");
    expect(frame?.getAttribute("referrerpolicy")).toBe("no-referrer");
  });

  it("opens the fullscreen fallback with noopener,noreferrer", () => {
    const openSpy = vi.spyOn(window, "open").mockReturnValue(null);
    render(<SlideEmbed src="https://slides.example.com/deck" title="発表スライド" />);
    fireEvent.click(screen.getByRole("button", { name: /FULLSCREEN/u }));
    expect(openSpy).toHaveBeenCalledWith(
      "https://slides.example.com/deck",
      "_blank",
      "noopener,noreferrer",
    );
  });

  it("shows a retryable fallback when loading fails and keeps the safe sandbox", async () => {
    const { container } = render(
      <SlideEmbed src="https://slides.example.com/deck" title="発表スライド" />,
    );
    const frame = container.querySelector("iframe");
    expect(frame).not.toBeNull();
    fireEvent.error(frame as HTMLIFrameElement);

    expect(container.querySelector("iframe")).toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent("埋め込みコンテンツを読み込めませんでした");
    await expectNoAxeViolations(container);
    fireEvent.click(screen.getByRole("button", { name: "再試行" }));

    const retriedFrame = container.querySelector("iframe");
    expect(retriedFrame).not.toBeNull();
    expect(retriedFrame?.getAttribute("sandbox")).toBe(
      "allow-scripts allow-presentation allow-popups allow-forms",
    );
    expect(retriedFrame?.getAttribute("sandbox")).not.toContain("allow-same-origin");
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("falls back after the load timeout", () => {
    vi.useFakeTimers();
    const { container } = render(
      <SlideEmbed src="https://slides.example.com/deck" title="発表スライド" />,
    );
    expect(container.querySelector("iframe")).not.toBeNull();
    act(() => {
      vi.advanceTimersByTime(8000);
    });
    expect(container.querySelector("iframe")).toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent("埋め込みコンテンツを読み込めませんでした");
  });

  it("does not time out after the iframe reports a load", () => {
    vi.useFakeTimers();
    const { container } = render(
      <SlideEmbed src="https://slides.example.com/deck" title="発表スライド" />,
    );
    const frame = container.querySelector("iframe") as HTMLIFrameElement;
    fireEvent.load(frame);
    act(() => {
      vi.advanceTimersByTime(20000);
    });
    expect(container.querySelector("iframe")).not.toBeNull();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("Link URL validation regressions", () => {
  it.each([
    "javascript:alert(1)",
    "JaVaScRiPt:alert(1)",
    " JavaScript:alert(1)",
    "java\tscript:alert(1)",
    "java\nscript:alert(1)",
    "java\rscript:alert(1)",
    "java\u0000script:alert(1)",
    "\u0001javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "DATA:text/html,<script>alert(1)</script>",
    "vbscript:msgbox(1)",
    "VbScRiPt:msgbox(1)",
  ])("drops unsafe href %s", (unsafeHref) => {
    render(
      <Link data-testid="unsafe-link" href={unsafeHref}>
        Unsafe
      </Link>,
    );
    expect(screen.getByTestId("unsafe-link")).not.toHaveAttribute("href");
  });

  it("adds noopener noreferrer when target is _blank even without external", () => {
    render(
      <Link href="https://example.com" target="_blank">
        Example
      </Link>,
    );
    const link = screen.getByRole("link", { name: "Example" });
    const rel = (link.getAttribute("rel") ?? "").split(/\s+/u);
    expect(rel).toContain("noopener");
    expect(rel).toContain("noreferrer");
  });

  it("removes a caller-supplied opener token while preserving other rel tokens", () => {
    render(
      <Link href="https://example.com" rel="opener nofollow OPENER" target="_blank">
        Example
      </Link>,
    );
    const link = screen.getByRole("link", { name: "Example" });
    const rel = (link.getAttribute("rel") ?? "").split(/\s+/u);
    expect(rel.map((token) => token.toLowerCase())).not.toContain("opener");
    expect(rel).toContain("noopener");
    expect(rel).toContain("noreferrer");
    expect(rel).toContain("nofollow");
  });
});

describe("Breadcrumb URL validation regression", () => {
  it("filters non-http Breadcrumb hrefs consistently with Link", () => {
    const { container } = render(
      <Breadcrumb
        items={[
          { href: "data:text/html,<script>alert(1)</script>", label: "危険" },
          { label: "現在" },
        ]}
      />,
    );
    expect(container.querySelector('a[href^="data:"]')).toBeNull();
  });
});
