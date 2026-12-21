import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { I484Art } from "./art.tsx";
import { SlideEmbed } from "./slide-stage.tsx";

describe("I484Art", () => {
  it("sanitizes untrusted inline SVG before injecting it into the DOM", async () => {
    const { container } = render(
      <I484Art
        label="邪悪なアート"
        svg={`<svg viewBox="0 0 10 10" onload="window.__pwned = true"><script>window.__pwned = true</script><rect width="10" height="10" /></svg>`}
      />,
    );

    await waitFor(() => {
      expect(container.querySelector("svg")).not.toBeNull();
    });
    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("svg")?.getAttribute("onload")).toBeNull();
    expect(screen.getByRole("img", { name: "邪悪なアート" })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe("SlideEmbed", () => {
  it("renders a safe iframe without allow-same-origin by default", async () => {
    const { container } = render(
      <SlideEmbed initialSlide={2} src="https://slides.example.com/deck" title="発表スライド" />,
    );
    const frame = container.querySelector("iframe");
    expect(frame).not.toBeNull();
    expect(frame?.getAttribute("sandbox")).not.toContain("allow-same-origin");
    expect(frame?.getAttribute("referrerpolicy")).toBe("no-referrer");
    expect(frame?.getAttribute("src")).toBe("https://slides.example.com/deck#2");
    expect(frame?.getAttribute("title")).toBe("発表スライド");
  });

  it.each([
    "javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "vbscript:x",
    "file:///etc/passwd",
    "//evil.example/x",
  ])("rejects unsafe URL %s", (unsafeSrc) => {
    const { container } = render(<SlideEmbed src={unsafeSrc} title="危険な埋め込み" />);
    expect(container.querySelector("iframe")).toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "埋め込み URL が安全でないため表示できません",
    );
  });

  it("allows an explicit sandbox override for trusted same-origin decks", () => {
    const { container } = render(
      <SlideEmbed
        sandbox="allow-scripts allow-same-origin"
        src="/decks/local"
        title="ローカルスライド"
      />,
    );
    expect(container.querySelector("iframe")?.getAttribute("sandbox")).toBe(
      "allow-scripts allow-same-origin",
    );
  });
});
