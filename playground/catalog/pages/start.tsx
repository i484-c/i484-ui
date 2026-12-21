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
      <DocSection title="概要">
        <p>
          @ishibashi/i484-ui は「Grain &amp; Dense Elasticity（粒立ち）」にもとづく UI
          コンポーネントと、フレームワーク非依存のデザイントークンを提供するパッケージです。
        </p>
        <p>
          React Mode は React 19 と CSS Modules でコンポーネントを利用する構成、Token-Only Mode は
          tokens.css のみで CSS 変数とデータ属性を利用する構成（React 非依存）です。
        </p>
        <p>
          このカタログの文字は独自サブセット i484 Catalog Sans JP（Source Han Sans JP ベース、SIL
          OFL 1.1）で表示しています。パッケージ既定のトークンとフォントは MOBO のままです。
        </p>
        <p>
          テーマ（ライト / ダーク）、24 種の和顔料のアクセントカラー、5
          段階の色寄せ濃度を組み合わせて配色を調整できます。詳しくは「テーマと色」を参照してください。
        </p>
      </DocSection>
      <DocSection title="インストール">
        <CodeBlock code={INSTALL_COMMAND} compact filename="terminal" />
      </DocSection>
      <DocSection title="使い方">
        <CodeBlock
          collapsible={false}
          filename="App.tsx"
          code={`import "@ishibashi/i484-ui/styles.css";
import "@ishibashi/i484-ui/fonts.css";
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
  const isMono = activeId === null && ctx.accent.toLowerCase() === monoAccent;
  const currentLabel = selected
    ? `${selected.name} ${selected.hex}`
    : isMono
      ? `モノクロ ${monoAccent}`
      : `カスタム ${ctx.accent}`;

  return (
    <div className="docs-themePage">
      <p style={{ margin: 0 }}>
        既定のアクセントカラーはモノクロです。右上の「テーマ」からライト / ダーク、24 種の和顔料、5
        段階の色寄せ濃度を選択できます。
      </p>
      <p style={{ margin: 0 }}>
        下の 24 色の和顔料スウォッチをクリックすると、アクセントカラーをその場で試せます。RTL
        表示はコンポーネントのデモにのみ適用され、このページ自体は LTR のままです。
      </p>
      <fieldset aria-label="アクセントカラー" className="docs-themeSwatches">
        <button
          aria-label="モノクロ"
          aria-pressed={isMono}
          className="docs-themeSwatch docs-themeSwatchMono"
          onClick={() => ctx.startTransition("pigment", () => ctx.setAccent(monoAccent))}
          title="モノクロ"
          type="button"
        >
          {isMono ? <Check aria-hidden="true" size={14} weight="bold" /> : null}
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
      <p className="docs-themeCurrent">{currentLabel}</p>
    </div>
  );
}

export const startPages: CatalogPage[] = [
  {
    slug: "introduction",
    title: "はじめに",
    subtitle: "Getting Started",
    group: "docs",
    description: "パッケージの導入、React Mode / Token-Only Mode、テーマと色の概要。",
    keywords: ["introduction", "はじめに", "install", "インストール", "使い方", "start"],
    components: ["I484Provider"],
    body: () => <StartBody />,
  },
  {
    slug: "colors",
    title: "テーマと色",
    subtitle: "Themes & Pigments",
    group: "foundations",
    description: "24 種の和顔料からアクセントカラーを試せます。",
    keywords: ["theme", "color", "テーマ", "色", "palette", "pigment", "顔料"],
    components: ["I484_PALETTE", "I484Provider"],
    body: () => <ThemeBody />,
  },
];
