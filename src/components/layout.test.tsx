import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { Container, Grid, HStack, Stack, VisuallyHidden, VStack } from "./layout.tsx";

describe("layout primitives", () => {
  it("renders Container as a div with native props, size and padding classes", () => {
    render(
      <Container data-testid="container" id="main" size="sm">
        Content
      </Container>,
    );
    const el = screen.getByTestId("container");
    expect(el.tagName).toBe("DIV");
    expect(el).toHaveAttribute("id", "main");
    expect(el).toHaveTextContent("Content");
    expect(el).toHaveClass("container", "containerSm", "padding");
  });

  it("supports polymorphic `as` and padding={false} on Container", () => {
    render(
      <Container as="label" data-testid="label" htmlFor="field" padding={false} size="full">
        Field label
      </Container>,
    );
    const el = screen.getByTestId("label");
    expect(el.tagName).toBe("LABEL");
    expect(el).toHaveAttribute("for", "field");
    expect(el).toHaveClass("containerFull");
    expect(el).not.toHaveClass("padding");
  });

  it("maps Stack gap to --i484-stack-gap custom property and applies direction classes", () => {
    render(
      <Stack align="center" data-testid="stack" direction="row" gap={3} justify="between" wrap>
        <span>A</span>
        <span>B</span>
      </Stack>,
    );
    const el = screen.getByTestId("stack");
    expect(el.style.getPropertyValue("--i484-stack-gap")).toBe("var(--i484-space-3)");
    expect(el).toHaveClass("stack", "directionRow", "alignCenter", "justifyBetween", "wrap");
  });

  it("defaults Stack to column direction and gap 4, and supports gap 0 and polymorphic as", () => {
    const { rerender } = render(
      <Stack data-testid="stack">
        <span>A</span>
      </Stack>,
    );
    const initial = screen.getByTestId("stack");
    expect(initial.style.getPropertyValue("--i484-stack-gap")).toBe("var(--i484-space-4)");
    expect(initial).toHaveClass("directionColumn");

    rerender(
      <Stack as="ul" data-testid="stack" gap={0}>
        <li>A</li>
      </Stack>,
    );
    const list = screen.getByTestId("stack");
    expect(list.tagName).toBe("UL");
    expect(list.style.getPropertyValue("--i484-stack-gap")).toBe("0px");
  });

  it("renders HStack and VStack with the expected directions", () => {
    render(
      <>
        <HStack data-testid="hstack" gap={2}>
          <span>H</span>
        </HStack>
        <VStack data-testid="vstack" gap={6}>
          <span>V</span>
        </VStack>
      </>,
    );
    expect(screen.getByTestId("hstack")).toHaveClass("directionRow");
    expect(screen.getByTestId("hstack").style.getPropertyValue("--i484-stack-gap")).toBe(
      "var(--i484-space-2)",
    );
    expect(screen.getByTestId("vstack")).toHaveClass("directionColumn");
    expect(screen.getByTestId("vstack").style.getPropertyValue("--i484-stack-gap")).toBe(
      "var(--i484-space-6)",
    );
  });

  it("resolves Grid columns from number, raw string, and minItemWidth auto-fit", () => {
    const { rerender } = render(
      <Grid columns={3} data-testid="grid" gap={5}>
        <span>Cell</span>
      </Grid>,
    );
    const initial = screen.getByTestId("grid");
    expect(initial.style.getPropertyValue("--i484-grid-columns")).toBe("repeat(3, minmax(0, 1fr))");
    expect(initial.style.getPropertyValue("--i484-grid-gap")).toBe("var(--i484-space-5)");

    rerender(
      <Grid columns="1fr 2fr" data-testid="grid">
        <span>Cell</span>
      </Grid>,
    );
    expect(screen.getByTestId("grid").style.getPropertyValue("--i484-grid-columns")).toBe(
      "1fr 2fr",
    );

    rerender(
      <Grid columns={4} data-testid="grid" minItemWidth={240}>
        <span>Cell</span>
      </Grid>,
    );
    expect(screen.getByTestId("grid").style.getPropertyValue("--i484-grid-columns")).toBe(
      "repeat(auto-fit, minmax(min(240px, 100%), 1fr))",
    );

    rerender(
      <Grid as="ul" data-testid="grid" minItemWidth="12rem">
        <li>Cell</li>
      </Grid>,
    );
    const list = screen.getByTestId("grid");
    expect(list.tagName).toBe("UL");
    expect(list.style.getPropertyValue("--i484-grid-columns")).toBe(
      "repeat(auto-fit, minmax(min(12rem, 100%), 1fr))",
    );
  });

  it("renders VisuallyHidden as span by default and supports as and className forwarding", () => {
    const { rerender } = render(
      <VisuallyHidden className="extra" data-testid="vh">
        Screen reader only
      </VisuallyHidden>,
    );
    const initial = screen.getByTestId("vh");
    expect(initial.tagName).toBe("SPAN");
    expect(initial).toHaveClass("visuallyHidden", "extra");
    expect(initial).toHaveTextContent("Screen reader only");

    rerender(
      <VisuallyHidden as="div" data-testid="vh">
        Screen reader only
      </VisuallyHidden>,
    );
    expect(screen.getByTestId("vh").tagName).toBe("DIV");
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <Container as="main" size="md">
        <Stack gap={3}>
          <Grid columns={2} gap={4}>
            <section aria-label="First">
              <HStack gap={2}>
                <span>One</span>
                <span>Two</span>
              </HStack>
            </section>
            <section aria-label="Second">
              <VStack gap={2}>
                <span>Three</span>
                <VisuallyHidden>Hidden helper text</VisuallyHidden>
              </VStack>
            </section>
          </Grid>
        </Stack>
      </Container>,
    );
    await expectNoAxeViolations(container);
  });
});
