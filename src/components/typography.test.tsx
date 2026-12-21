import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { Code, Heading, Link, Text } from "./typography.tsx";

describe("typography primitives", () => {
  it("renders Heading as h2 by default and maps level to heading semantics", () => {
    const { rerender } = render(<Heading>Section</Heading>);
    const defaultHeading = screen.getByRole("heading", { level: 2 });
    expect(defaultHeading.tagName).toBe("H2");
    expect(defaultHeading).toHaveClass("heading", "headingLg");

    rerender(
      <Heading id="title" level={1} size="3xl" tone="muted">
        Page title
      </Heading>,
    );
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1.tagName).toBe("H1");
    expect(h1).toHaveAttribute("id", "title");
    expect(h1).toHaveClass("heading3xl", "headingMuted");

    rerender(<Heading level={6}>Small</Heading>);
    expect(screen.getByRole("heading", { level: 6 }).tagName).toBe("H6");
  });

  it("preserves heading semantics when Heading uses a non-heading `as` element", () => {
    render(
      <Heading as="div" data-testid="heading" level={3}>
        Visual heading
      </Heading>,
    );
    const el = screen.getByTestId("heading");
    expect(el.tagName).toBe("DIV");
    expect(el).toHaveAttribute("role", "heading");
    expect(el).toHaveAttribute("aria-level", "3");
  });

  it("renders Text with defaults, polymorphic elements, and modifier classes", () => {
    const { rerender } = render(<Text data-testid="text">Body copy</Text>);
    const initial = screen.getByTestId("text");
    expect(initial.tagName).toBe("P");
    expect(initial).toHaveClass("text", "textMd", "toneDefault");

    rerender(
      <Text as="span" data-testid="text" mono size="xs" tone="accent" truncate weight="bold">
        Span copy
      </Text>,
    );
    const span = screen.getByTestId("text");
    expect(span.tagName).toBe("SPAN");
    expect(span).toHaveClass("textXs", "toneAccent", "weightBold", "mono", "truncate");

    rerender(
      <Text as="label" data-testid="text" htmlFor="email" tone="danger">
        Email
      </Text>,
    );
    const label = screen.getByTestId("text");
    expect(label.tagName).toBe("LABEL");
    expect(label).toHaveAttribute("for", "email");
    expect(label).toHaveClass("toneDanger");
  });

  it("renders safe links and keeps relative hrefs without external attributes", () => {
    render(
      <Link data-testid="link" href="/docs" tone="muted" underline="always">
        Docs
      </Link>,
    );
    const link = screen.getByTestId("link");
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/docs");
    expect(link).not.toHaveAttribute("target");
    expect(link).not.toHaveAttribute("rel");
    expect(link).toHaveClass("linkToneMuted", "underlineAlways");
  });

  it("adds safe target/rel and an aria-hidden external icon when external", () => {
    render(
      <Link external href="https://example.com" underline="none">
        Example
      </Link>,
    );
    const link = screen.getByRole("link", { name: "Example" });
    expect(link).toHaveAttribute("href", "https://example.com");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveClass("underlineNone");
    const icon = link.querySelector("svg");
    expect(icon).not.toBeNull();
    expect(icon).toHaveAttribute("aria-hidden", "true");
  });

  it("omits unsafe href values", () => {
    const unsafeHrefs = [
      "javascript:alert(1)",
      " JavaScript:alert(1)",
      "java\nscript:alert(1)",
      "data:text/html,<script>alert(1)</script>",
      "vbscript:msgbox(1)",
    ];
    for (const href of unsafeHrefs) {
      const { unmount } = render(
        <Link data-testid="unsafe" href={href}>
          Unsafe
        </Link>,
      );
      const link = screen.getByTestId("unsafe");
      expect(link).not.toHaveAttribute("href");
      unmount();
    }
  });

  it("renders Code as a code element with class forwarding", () => {
    render(
      <Code className="custom-code" data-testid="code">
        npm run build
      </Code>,
    );
    const code = screen.getByTestId("code");
    expect(code.tagName).toBe("CODE");
    expect(code).toHaveClass("code", "custom-code");
    expect(code).toHaveTextContent("npm run build");
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <article>
        <Heading level={2}>Title</Heading>
        <Text>
          Read the <Link href="/docs">documentation</Link> and run <Code>pnpm test</Code>.
        </Text>
        <Text as="small" tone="muted">
          Updated today
        </Text>
      </article>,
    );
    await expectNoAxeViolations(container);
  });
});
