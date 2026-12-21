import { Check } from "@phosphor-icons/react";

import { useI484Theme } from "../../../src/components/provider.tsx";
import { I484_PALETTE, isI484AccentId } from "../../../src/tokens/palette.ts";
import type { CatalogPage } from "../types.ts";
import { CodeBlock, DocSection } from "../ui.tsx";

const INSTALL_COMMAND =
  "pnpm add @ishibashi/i484-ui @base-ui/react @phosphor-icons/react motion react react-dom";

const MONO_LIGHT = "#17181a";
const MONO_DARK = "#e8e8e8";

function StartBody() {
  return (
    <>
      <DocSection title="インストール">
        <CodeBlock code={INSTALL_COMMAND} compact filename="terminal" />
      </DocSection>
      <DocSection title="使い方">
        <CodeBlock
          filename="App.tsx"
          code={`import "@ishibashi/i484-ui/styles.css";
import { Button, I484Provider } from "@ishibashi/i484-ui";

export function App() {
  return (
    <I484Provider theme="light" tint="standard">
      <Button variant="primary">保存する</Button>
    </I484Provider>
  );
}`}
        />
      </DocSection>
    </>
  );
}

function ThemeBody() {
  const ctx = useI484Theme();
  const activeId = isI484AccentId(ctx.accent) ? ctx.accent : null;
  const selected = activeId ? I484_PALETTE.find((item) => item.id === activeId) : undefined;
  const monoAccent = ctx.theme === "dark" ? MONO_DARK : MONO_LIGHT;

  return (
    <div className="docs-themePage">
      <fieldset aria-label="アクセントカラー" className="docs-themeSwatches">
        <button
          aria-label="モノクロ"
          aria-pressed={activeId === null}
          className="docs-themeSwatch docs-themeSwatchMono"
          onClick={() => ctx.startTransition("pigment", () => ctx.setAccent(monoAccent))}
          title="モノクロ"
          type="button"
        >
          {activeId === null ? <Check aria-hidden="true" size={14} weight="bold" /> : null}
        </button>
        {I484_PALETTE.map((swatch) => {
          const active = activeId === swatch.id;
          return (
            <button
              aria-label={`${swatch.name}（${swatch.hex}）`}
              aria-pressed={active}
              className="docs-themeSwatch"
              key={swatch.id}
              onClick={() => ctx.startTransition("pigment", () => ctx.setAccent(swatch.id))}
              style={{ backgroundColor: swatch.hex, color: swatch.ink }}
              title={`${swatch.name} ${swatch.hex}`}
              type="button"
            >
              {active ? <Check aria-hidden="true" size={14} weight="bold" /> : null}
            </button>
          );
        })}
      </fieldset>
      <p className="docs-themeCurrent">
        {selected ? `${selected.name} ${selected.hex}` : `モノクロ ${monoAccent}`}
      </p>
    </div>
  );
}

export const startPages: CatalogPage[] = [
  {
    slug: "introduction",
    title: "はじめに",
    subtitle: "Getting Started",
    group: "docs",
    description: "インストールと最小構成。",
    keywords: ["introduction", "はじめに", "install", "インストール", "使い方", "start"],
    components: ["I484Provider"],
    body: () => <StartBody />,
  },
  {
    slug: "colors",
    title: "テーマと色",
    subtitle: "Themes & Pigments",
    group: "foundations",
    description: "アクセントカラーをクリックして試せます。",
    keywords: [
      "theme",
      "color",
      "テーマ",
      "色",
      "palette",
      "pigment",
      "顔料",
      ...I484_PALETTE.flatMap((item) => [item.id, item.name, item.hex]),
    ],
    components: ["I484_PALETTE", "I484Provider"],
    body: () => <ThemeBody />,
  },
];
