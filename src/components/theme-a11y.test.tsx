import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { I484_PALETTE } from "../tokens/palette.ts";
import { I484Art } from "./art.tsx";
import { I484Provider, useI484Theme } from "./provider.tsx";
import { CameraStage } from "./slide-stage.tsx";
import { AccentPicker, ThemeControls } from "./structure.tsx";
import { SwatchStrip } from "./swatch-strip.tsx";
import { PigmentPicker, ThemeBar } from "./theme-controls.tsx";

const shu = I484_PALETTE.find((item) => item.id === "shu")!;
const ai = I484_PALETTE.find((item) => item.id === "ai")!;
const fuji = I484_PALETTE.find((item) => item.id === "fuji")!;

const initialRoot = {
  dataset: { ...document.documentElement.dataset },
  dir: document.documentElement.getAttribute("dir"),
  lang: document.documentElement.getAttribute("lang"),
};

const syncedDatasetKeys = [
  "i484Accent",
  "i484HighLightness",
  "i484Print",
  "i484ReducedMotion",
  "i484Soaking",
  "i484Theme",
  "i484Tint",
  "i484Transition",
];

afterEach(() => {
  const root = document.documentElement;
  for (const key of syncedDatasetKeys) {
    if (key in initialRoot.dataset) {
      const original = initialRoot.dataset[key as keyof typeof initialRoot.dataset];
      if (original !== undefined) {
        root.dataset[key] = original;
      }
    } else {
      delete root.dataset[key];
    }
  }
  if (initialRoot.lang === null) {
    root.removeAttribute("lang");
  } else {
    root.setAttribute("lang", initialRoot.lang);
  }
  if (initialRoot.dir === null) {
    root.removeAttribute("dir");
  } else {
    root.setAttribute("dir", initialRoot.dir);
  }
  for (const property of [
    "--_i484-accent-src",
    "--_i484-accent-ink-src",
    "--_i484-accent-hl",
    "--i484-vt-x",
    "--i484-vt-y",
    "--i484-vt-r",
  ]) {
    root.style.removeProperty(property);
  }
});

function ThemeProbe() {
  const { accent, setAccent, setTheme, setTint, theme, tint } = useI484Theme();
  return (
    <div>
      <output data-testid="theme-probe">{`${theme}:${accent}:${tint}`}</output>
      <button onClick={() => setTheme(theme === "light" ? "dark" : "light")} type="button">
        テーマ切替
      </button>
      <button onClick={() => setAccent("shu")} type="button">
        朱へ
      </button>
      <button onClick={() => setTint("full")} type="button">
        フルへ
      </button>
      <button onClick={() => setAccent("#FF0000")} type="button">
        カスタムへ
      </button>
    </div>
  );
}

describe("I484Provider theme context", () => {
  it("updates uncontrolled theme, accent and tint and mirrors them to documentElement", async () => {
    const user = userEvent.setup();
    const onAccentChange = vi.fn();
    const onThemeChange = vi.fn();
    const onTintChange = vi.fn();
    const { container } = render(
      <I484Provider
        defaultAccent="ai"
        defaultTheme="light"
        defaultTint="standard"
        onAccentChange={onAccentChange}
        onThemeChange={onThemeChange}
        onTintChange={onTintChange}
      >
        <ThemeProbe />
      </I484Provider>,
    );
    const root = document.documentElement;
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("light:ai:standard");
    expect(root).toHaveAttribute("lang", "ja");
    expect(root).toHaveAttribute("dir", "ltr");
    expect(root.dataset.i484Theme).toBe("light");
    expect(root.dataset.i484Accent).toBe("ai");
    expect(root.dataset.i484Tint).toBe("standard");

    await user.click(screen.getByRole("button", { name: "テーマ切替" }));
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("dark:ai:standard");
    expect(onThemeChange).toHaveBeenLastCalledWith("dark");
    expect(root.dataset.i484Theme).toBe("dark");

    await user.click(screen.getByRole("button", { name: "朱へ" }));
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("dark:shu:standard");
    expect(onAccentChange).toHaveBeenLastCalledWith("shu");
    expect(root.dataset.i484Accent).toBe("shu");

    await user.click(screen.getByRole("button", { name: "フルへ" }));
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("dark:shu:full");
    expect(onTintChange).toHaveBeenLastCalledWith("full");
    expect(root.dataset.i484Tint).toBe("full");

    await user.click(screen.getByRole("button", { name: "カスタムへ" }));
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("dark:#FF0000:full");
    expect(root.dataset.i484Accent).toBeUndefined();
    expect(root.style.getPropertyValue("--_i484-accent-src")).toBe("#FF0000");
    await expectNoAxeViolations(container);
  });

  it("keeps controlled values until props change while notifying callbacks", async () => {
    const user = userEvent.setup();
    const onAccentChange = vi.fn();
    const onThemeChange = vi.fn();
    const onTintChange = vi.fn();
    const { rerender } = render(
      <I484Provider
        accent="ai"
        onAccentChange={onAccentChange}
        onThemeChange={onThemeChange}
        onTintChange={onTintChange}
        theme="light"
        tint="deep"
      >
        <ThemeProbe />
      </I484Provider>,
    );
    const root = document.documentElement;
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("light:ai:deep");

    await user.click(screen.getByRole("button", { name: "テーマ切替" }));
    await user.click(screen.getByRole("button", { name: "朱へ" }));
    await user.click(screen.getByRole("button", { name: "フルへ" }));
    expect(onThemeChange).toHaveBeenLastCalledWith("dark");
    expect(onAccentChange).toHaveBeenLastCalledWith("shu");
    expect(onTintChange).toHaveBeenLastCalledWith("full");
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("light:ai:deep");
    expect(root.dataset.i484Theme).toBe("light");
    expect(root.dataset.i484Accent).toBe("ai");
    expect(root.dataset.i484Tint).toBe("deep");

    rerender(
      <I484Provider
        accent="shu"
        onAccentChange={onAccentChange}
        onThemeChange={onThemeChange}
        onTintChange={onTintChange}
        theme="dark"
        tint="full"
      >
        <ThemeProbe />
      </I484Provider>,
    );
    expect(screen.getByTestId("theme-probe")).toHaveTextContent("dark:shu:full");
    expect(root.dataset.i484Theme).toBe("dark");
    expect(root.dataset.i484Accent).toBe("shu");
    expect(root.dataset.i484Tint).toBe("full");
  });

  it("syncs locale and direction and can opt out with syncDocument=false", () => {
    const { container } = render(
      <I484Provider locale="en" syncDocument={false} theme="dark">
        <ThemeProbe />
      </I484Provider>,
    );
    const root = document.documentElement;
    expect(root.dataset.i484Theme).toBeUndefined();
    const providerRoot = container.querySelector(".i484-root");
    expect(providerRoot).toHaveAttribute("lang", "en");
    expect(providerRoot).toHaveAttribute("dir", "ltr");
    expect(providerRoot).toHaveAttribute("data-i484-theme", "dark");
  });
});

describe("AccentPicker and PigmentPicker", () => {
  it("AccentPicker renders 24 pigments with aria-pressed and click selection", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(<AccentPicker onValueChange={onValueChange} showHex value="ai" />);
    const group = screen.getByRole("group", { name: "和顔料24色" });
    expect(within(group).getAllByRole("button")).toHaveLength(24);
    expect(within(group).getByRole("button", { name: new RegExp(`^${ai.name}`) })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(group).getByRole("button", { name: new RegExp(`^${shu.name}`) })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await user.click(within(group).getByRole("button", { name: new RegExp(`^${shu.name}`) }));
    expect(onValueChange).toHaveBeenCalledWith("shu");
    await expectNoAxeViolations(container);
  });

  it("PigmentPicker selects pigments and forwards custom colors", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <PigmentPicker allowCustom ariaLabel="アクセント" onChange={onChange} value="ai" />,
    );
    const group = screen.getByRole("group", { name: "アクセント" });
    expect(within(group).getAllByRole("button")).toHaveLength(24);
    expect(within(group).getByRole("button", { name: `${ai.name}（${ai.hex}）` })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(within(group).getByRole("button", { name: `${shu.name}（${shu.hex}）` }));
    expect(onChange).toHaveBeenCalledWith("shu", {
      clientX: expect.any(Number),
      clientY: expect.any(Number),
    });

    const colorInput = screen.getByLabelText("カスタムアクセントカラー");
    fireEvent.change(colorInput, { target: { value: "#123456" } });
    expect(onChange).toHaveBeenLastCalledWith("#123456");
    await expectNoAxeViolations(container);
  });
});

describe("ThemeBar and ThemeControls", () => {
  it("ThemeBar exposes theme, 24 pigments and five tint densities", async () => {
    const user = userEvent.setup();
    const onAccentChange = vi.fn();
    const onThemeChange = vi.fn();
    const onTintChange = vi.fn();
    const { container } = render(
      <ThemeBar
        accent="ai"
        onAccentChange={onAccentChange}
        onThemeChange={onThemeChange}
        onTintChange={onTintChange}
        theme="light"
        tint="standard"
      />,
    );
    expect(
      screen.getByRole("region", { name: "i484 テーマ・和顔料コントロール" }),
    ).toBeInTheDocument();
    const themeGroup = screen.getByRole("group", { name: "土台テーマ" });
    expect(within(themeGroup).getByRole("button", { name: "ライト" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(within(themeGroup).getByRole("button", { name: "ダーク" }));
    expect(onThemeChange).toHaveBeenCalledWith("dark");

    const tintGroup = screen.getByRole("group", { name: "色寄せ濃度" });
    for (const label of ["ミニマル", "スタンダード", "ディープ", "色画用紙", "フル"]) {
      expect(within(tintGroup).getByRole("button", { name: label })).toBeInTheDocument();
    }
    await user.click(within(tintGroup).getByRole("button", { name: "色画用紙" }));
    expect(onTintChange).toHaveBeenCalledWith("rich");

    const pigmentGroup = screen.getByRole("group", { name: "和顔料アクセント選択" });
    expect(within(pigmentGroup).getAllByRole("button")).toHaveLength(24);
    await user.click(
      within(pigmentGroup).getByRole("button", { name: `${shu.name}（${shu.hex}）` }),
    );
    expect(onAccentChange).toHaveBeenCalledWith("shu");
    await expectNoAxeViolations(container);
  });

  it("ThemeBar supports an ariaLabel override", () => {
    render(
      <ThemeBar
        accent="ai"
        ariaLabel="カスタムテーマ操作"
        onAccentChange={vi.fn()}
        onThemeChange={vi.fn()}
        onTintChange={vi.fn()}
        theme="light"
        tint="standard"
      />,
    );
    expect(screen.getByRole("region", { name: "カスタムテーマ操作" })).toBeInTheDocument();
  });

  it("ThemeControls switches theme, tint (5 options) and accent", async () => {
    const user = userEvent.setup();
    const onAccentChange = vi.fn();
    const onThemeChange = vi.fn();
    const onTintChange = vi.fn();
    const { container } = render(
      <ThemeControls
        accent="ai"
        onAccentChange={onAccentChange}
        onThemeChange={onThemeChange}
        onTintChange={onTintChange}
        theme="light"
        tint="deep"
      />,
    );
    for (const label of ["ミニマル", "スタンダード", "ディープ", "色画用紙", "フル"]) {
      expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
    }
    expect(screen.getByRole("button", { name: "ディープ" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "ダーク" }));
    expect(onThemeChange).toHaveBeenCalledWith("dark");
    await user.click(screen.getByRole("button", { name: "色画用紙" }));
    expect(onTintChange).toHaveBeenCalledWith("rich");
    await user.click(screen.getByRole("button", { name: shu.name }));
    expect(onAccentChange).toHaveBeenCalledWith("shu");
    await expectNoAxeViolations(container);
  });
});

describe("SwatchStrip", () => {
  it("supports click selection and roving arrow-key navigation", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const accents = ["shu", "ai", "fuji"] as const;
    const { container } = render(
      <SwatchStrip accents={accents} onValueChange={onValueChange} value="ai" />,
    );
    const group = screen.getByRole("group", { name: "和顔料パレット" });
    const buttons = within(group).getAllByRole("button");
    expect(buttons).toHaveLength(3);
    expect(buttons[0]).toHaveClass("swatch");
    const aiButton = within(group).getByRole("button", { name: `${ai.name} (${ai.hex})` });
    const shuButton = within(group).getByRole("button", { name: `${shu.name} (${shu.hex})` });
    const fujiButton = within(group).getByRole("button", { name: `${fuji.name} (${fuji.hex})` });
    expect(aiButton).toHaveAttribute("aria-pressed", "true");
    expect(aiButton).toHaveAttribute("tabindex", "0");
    expect(shuButton).toHaveAttribute("tabindex", "-1");
    expect(container.querySelector(".infoName")).toHaveTextContent(ai.name);

    aiButton.focus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith("fuji");
    expect(fujiButton).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith("shu");
    expect(shuButton).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(onValueChange).toHaveBeenLastCalledWith("fuji");

    await user.click(shuButton);
    expect(onValueChange).toHaveBeenLastCalledWith("shu", expect.anything());
    await expectNoAxeViolations(container);
  });
});

describe("I484Art built-in variants", () => {
  it("renders all built-in variants with role img when labeled and hides unlabeled art", async () => {
    const variants = [
      "box-empty",
      "search-none",
      "inbox-zero",
      "folder-draft",
      "error-broken",
    ] as const;
    const { container } = render(
      <div>
        {variants.map((variant) => (
          <I484Art key={variant} label={`アート ${variant}`} variant={variant} />
        ))}
        <I484Art variant="box-empty" />
      </div>,
    );
    for (const variant of variants) {
      const art = screen.getByRole("img", { name: `アート ${variant}` });
      expect(art).toHaveAttribute("role", "img");
      expect(art).not.toHaveAttribute("aria-hidden");
      expect(art.querySelector("svg")).not.toBeNull();
    }
    expect(screen.getAllByRole("img")).toHaveLength(variants.length);
    expect(container.querySelector("[aria-hidden='true'] svg")).not.toBeNull();
    await expectNoAxeViolations(container);
  });
});

describe("CameraStage", () => {
  const stops = [
    { id: "overview", label: "全体", scale: 1, x: 0, y: 0 },
    { id: "detail", label: "詳細", scale: 1.2, x: 40, y: 10 },
    { id: "edge", label: "外周" },
  ];

  it("navigates stops with HUD buttons, dots and keyboard in uncontrolled mode", async () => {
    const user = userEvent.setup();
    const onActiveIndexChange = vi.fn();
    const { container } = render(
      <CameraStage onActiveIndexChange={onActiveIndexChange} stops={stops}>
        <div>ステージ内容</div>
      </CameraStage>,
    );
    const stage = screen.getByRole("region", { name: "カメラステージ: 全体" });
    expect(stage).toHaveAttribute("aria-roledescription", "camera stage");
    expect(screen.getByText("ステージ内容")).toBeInTheDocument();

    const prev = screen.getByRole("button", { name: "前の視点 (←)" });
    const next = screen.getByRole("button", { name: "次の視点 (→)" });
    expect(prev).toBeDisabled();
    expect(next).toBeEnabled();
    expect(screen.getByText("01/03")).toBeInTheDocument();
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    expect(screen.getAllByRole("tab")[0]).toHaveClass("hudDot");
    expect(prev).toHaveClass("hudBtn");

    await user.click(next);
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByRole("region", { name: "カメラステージ: 詳細" })).toBeInTheDocument();
    expect(screen.getByText("02/03")).toBeInTheDocument();
    expect(screen.getAllByRole("tab")[1]).toHaveAttribute("aria-selected", "true");

    const dots = screen.getAllByRole("tab");
    await user.click(dots[2] as HTMLElement);
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole("region", { name: "カメラステージ: 外周" })).toBeInTheDocument();
    expect(next).toBeDisabled();

    await user.click(prev);
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(1);

    stage.focus();
    await user.keyboard("{Home}");
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(0);
    await user.keyboard("{End}");
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(2);
    await user.keyboard("{ArrowLeft}");
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(1);
    await expectNoAxeViolations(container);
  });

  it("respects a controlled activeIndex", async () => {
    const user = userEvent.setup();
    const onActiveIndexChange = vi.fn();
    const { rerender } = render(
      <CameraStage activeIndex={0} onActiveIndexChange={onActiveIndexChange} stops={stops}>
        <div />
      </CameraStage>,
    );
    await user.click(screen.getByRole("button", { name: "次の視点 (→)" }));
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByText("01/03")).toBeInTheDocument();
    rerender(
      <CameraStage activeIndex={1} onActiveIndexChange={onActiveIndexChange} stops={stops}>
        <div />
      </CameraStage>,
    );
    expect(screen.getByText("02/03")).toBeInTheDocument();
  });
});
