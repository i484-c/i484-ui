import { useRef, useState } from "react";

import { Button } from "../../../src/components/button.tsx";
import { Code, Heading, Link, Text } from "../../../src/components/typography.tsx";
import type {
  HeadingLevel,
  HeadingSize,
  HeadingTone,
  LinkTone,
  LinkUnderline,
  TextSize,
  TextTone,
} from "../../../src/components/typography.tsx";
import { Kbd } from "../../../src/components/utilities.tsx";
import type { CatalogPage } from "../types.ts";
import { DemoBox, DemoCol, DemoRow } from "../ui.tsx";

/* --- Heading demos --- */

function HeadingScaleDemo() {
  const [level, setLevel] = useState<HeadingLevel>(2);
  const [size, setSize] = useState<HeadingSize>("lg");
  const levels = [1, 2, 3, 4, 5, 6] as const;
  const sizes = ["sm", "md", "lg", "xl", "2xl", "3xl"] as const;
  return (
    <DemoCol>
      <DemoRow>
        {levels.map((item) => (
          <Button
            key={item}
            onClick={() => setLevel(item)}
            size="sm"
            variant={level === item ? "primary" : "secondary"}
          >
            h{item}
          </Button>
        ))}
      </DemoRow>
      <DemoRow>
        {sizes.map((item) => (
          <Button
            key={item}
            onClick={() => setSize(item)}
            size="sm"
            variant={size === item ? "primary" : "secondary"}
          >
            {item}
          </Button>
        ))}
      </DemoRow>
      <DemoBox>
        <Heading level={level} size={size}>
          粒立ちのある見出し
        </Heading>
        <Text size="xs" tone="muted" style={{ marginBlockStart: 12 }}>
          level={level}（h{level}） / size="{size}"
        </Text>
      </DemoBox>
    </DemoCol>
  );
}

function HeadingAsToneDemo() {
  const [as, setAs] = useState<"h3" | "p">("h3");
  const [tone, setTone] = useState<HeadingTone>("default");
  return (
    <DemoCol>
      <DemoRow>
        <Button
          onClick={() => setAs("h3")}
          size="sm"
          variant={as === "h3" ? "primary" : "secondary"}
        >
          as="h3"
        </Button>
        <Button onClick={() => setAs("p")} size="sm" variant={as === "p" ? "primary" : "secondary"}>
          as="p"
        </Button>
        <Button
          onClick={() => setTone("default")}
          size="sm"
          variant={tone === "default" ? "primary" : "secondary"}
        >
          tone="default"
        </Button>
        <Button
          onClick={() => setTone("muted")}
          size="sm"
          variant={tone === "muted" ? "primary" : "secondary"}
        >
          tone="muted"
        </Button>
      </DemoRow>
      <DemoBox>
        <Heading as={as} level={3} size="xl" tone={tone}>
          セクション見出し
        </Heading>
        <Text size="xs" tone="muted" style={{ marginBlockStart: 12 }}>
          {as === "p"
            ? 'as="p" でも role="heading" と aria-level="3" が付与されます。'
            : "<h3> としてそのまま出力されます。"}
        </Text>
      </DemoBox>
    </DemoCol>
  );
}

/* --- Text demos --- */

function TextStyleDemo() {
  const [size, setSize] = useState<TextSize>("md");
  const [tone, setTone] = useState<TextTone>("default");
  const sizes = ["xs", "sm", "md", "lg", "xl"] as const;
  const tones = ["default", "muted", "accent", "success", "warning", "danger"] as const;
  return (
    <DemoCol>
      <DemoRow>
        {sizes.map((item) => (
          <Button
            key={item}
            onClick={() => setSize(item)}
            size="sm"
            variant={size === item ? "primary" : "secondary"}
          >
            {item}
          </Button>
        ))}
      </DemoRow>
      <DemoRow>
        {tones.map((item) => (
          <Button
            key={item}
            onClick={() => setTone(item)}
            size="sm"
            variant={tone === item ? "primary" : "secondary"}
          >
            {item}
          </Button>
        ))}
      </DemoRow>
      <DemoBox>
        <Text size={size} tone={tone}>
          粒立ちのある本文は、行間と余白を保ちながら読みやすさを整えます。
        </Text>
      </DemoBox>
    </DemoCol>
  );
}

function TextTruncateDemo() {
  const [truncate, setTruncate] = useState(true);
  return (
    <DemoCol>
      <DemoRow>
        <Button
          onClick={() => setTruncate(true)}
          size="sm"
          variant={truncate ? "primary" : "secondary"}
        >
          truncate
        </Button>
        <Button
          onClick={() => setTruncate(false)}
          size="sm"
          variant={!truncate ? "primary" : "secondary"}
        >
          通常折り返し
        </Button>
      </DemoRow>
      <DemoBox style={{ maxWidth: 300 }}>
        <Text size="sm" truncate={truncate} weight="medium">
          2026年度_第4四半期_地域別売上レポート_最終版_承認済み.xlsx
        </Text>
      </DemoBox>
      <DemoRow>
        <Text as="span" size="xs" tone="muted">
          最終同期
        </Text>
        <Text as="span" mono size="xs" tone="success" weight="medium">
          12:40:08 · 成功
        </Text>
        <Text as="span" size="xs" tone="warning">
          残り 3 件
        </Text>
        <Text as="span" size="xs" tone="danger">
          1 件エラー
        </Text>
      </DemoRow>
    </DemoCol>
  );
}

/* --- Link demos --- */

function LinkVariantsDemo() {
  const [tone, setTone] = useState<LinkTone>("accent");
  const [underline, setUnderline] = useState<LinkUnderline>("hover");
  const [external, setExternal] = useState(false);
  const tones = ["accent", "muted", "inherit"] as const;
  const underlines = ["hover", "always", "none"] as const;
  return (
    <DemoCol>
      <DemoRow>
        {tones.map((item) => (
          <Button
            key={item}
            onClick={() => setTone(item)}
            size="sm"
            variant={tone === item ? "primary" : "secondary"}
          >
            tone="{item}"
          </Button>
        ))}
      </DemoRow>
      <DemoRow>
        {underlines.map((item) => (
          <Button
            key={item}
            onClick={() => setUnderline(item)}
            size="sm"
            variant={underline === item ? "primary" : "secondary"}
          >
            underline="{item}"
          </Button>
        ))}
        <Button
          onClick={() => setExternal((value) => !value)}
          size="sm"
          variant={external ? "primary" : "secondary"}
        >
          external {external ? "on" : "off"}
        </Button>
      </DemoRow>
      <DemoBox>
        <Text size="md">
          詳しくは{" "}
          <Link
            external={external}
            href={external ? "https://example.com/guide" : "#/docs/introduction"}
            tone={tone}
            underline={underline}
          >
            コンポーネントガイド
          </Link>
          をご覧ください。
        </Text>
      </DemoBox>
    </DemoCol>
  );
}

function LinkSafetyDemo() {
  const [scheme, setScheme] = useState<"https" | "javascript">("https");
  return (
    <DemoCol>
      <DemoRow>
        <Button
          onClick={() => setScheme("https")}
          size="sm"
          variant={scheme === "https" ? "primary" : "secondary"}
        >
          https:
        </Button>
        <Button
          onClick={() => setScheme("javascript")}
          size="sm"
          variant={scheme === "javascript" ? "primary" : "secondary"}
        >
          javascript:
        </Button>
      </DemoRow>
      <DemoBox>
        <Text size="sm">
          <Link
            external={scheme === "https"}
            href={scheme === "https" ? "https://example.com" : "javascript:alert(1)"}
          >
            外部ドキュメント
          </Link>
        </Text>
        <Text size="xs" tone="muted" style={{ marginBlockStart: 8 }}>
          {scheme === "https"
            ? "安全なスキームはそのまま href に渡されます。"
            : "危険なスキームは href 属性ごと省略されます。"}
        </Text>
      </DemoBox>
      <DemoRow>
        <Link href="mailto:hello@example.com" tone="muted">
          メールで問い合わせる
        </Link>
        <Link href="tel:+810000000000" tone="muted">
          電話する
        </Link>
      </DemoRow>
    </DemoCol>
  );
}

/* --- Code demos --- */

function CodeCommandDemo() {
  const [manager, setManager] = useState<"pnpm" | "npm" | "yarn">("pnpm");
  const commands = {
    pnpm: "pnpm add @ishibashi/i484-ui",
    npm: "npm install @ishibashi/i484-ui",
    yarn: "yarn add @ishibashi/i484-ui",
  };
  const managers = ["pnpm", "npm", "yarn"] as const;
  return (
    <DemoCol>
      <DemoRow>
        {managers.map((item) => (
          <Button
            key={item}
            onClick={() => setManager(item)}
            size="sm"
            variant={manager === item ? "primary" : "secondary"}
          >
            {item}
          </Button>
        ))}
      </DemoRow>
      <DemoBox>
        <Text size="sm">
          ターミナルで <Code>{commands[manager]}</Code> を実行します。
        </Text>
      </DemoBox>
    </DemoCol>
  );
}

function CodeTokensDemo() {
  return (
    <DemoBox>
      <Text as="div" size="sm" style={{ display: "grid", gap: 8 }}>
        <span>
          テーマは <Code>data-i484-theme="light"</Code> と <Code>data-i484-tint="standard"</Code>{" "}
          で切り替わります。
        </span>
        <span>
          アクセントは <Code>data-i484-accent="ai"</Code> のように指定します。
        </span>
      </Text>
    </DemoBox>
  );
}

/* --- Kbd demos --- */

function KbdRecorderDemo() {
  const [keys, setKeys] = useState<Array<{ id: number; label: string }>>([]);
  const nextId = useRef(0);
  return (
    <DemoCol>
      <Text size="xs" tone="muted">
        ボタンにフォーカスしてキーを押すと、直近 4 件のキーが <Kbd>Kbd</Kbd> として並びます。
      </Text>
      <DemoBox>
        <DemoRow>
          <Button
            onKeyDown={(event) => {
              const label = event.key === " " ? "Space" : event.key;
              setKeys((prev) => [...prev.slice(-3), { id: nextId.current++, label }]);
            }}
            size="sm"
            variant="secondary"
          >
            ここでキーを押す
          </Button>
          <DemoRow>
            {keys.length === 0 ? (
              <Text as="span" size="xs" tone="muted">
                まだキー入力がありません
              </Text>
            ) : (
              keys.map((item) => <Kbd key={item.id}>{item.label}</Kbd>)
            )}
          </DemoRow>
        </DemoRow>
      </DemoBox>
      <Button onClick={() => setKeys([])} size="sm" variant="ghost">
        クリア
      </Button>
    </DemoCol>
  );
}

function KbdShortcutsDemo() {
  return (
    <DemoBox>
      <DemoCol style={{ gap: 8 }}>
        <DemoRow>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
          <Text as="span" size="xs" tone="muted">
            コマンドパレット
          </Text>
        </DemoRow>
        <DemoRow>
          <Kbd>Ctrl</Kbd>
          <Kbd>S</Kbd>
          <Text as="span" size="xs" tone="muted">
            保存
          </Text>
        </DemoRow>
        <DemoRow>
          <Kbd>?</Kbd>
          <Text as="span" size="xs" tone="muted">
            ヘルプを開く
          </Text>
        </DemoRow>
        <DemoRow>
          <Kbd aria-label="コマンド">⌘</Kbd>
          <Kbd>Enter</Kbd>
          <Text as="span" size="xs" tone="muted">
            実行（記号キーに読み上げラベルを付与）
          </Text>
        </DemoRow>
      </DemoCol>
    </DemoBox>
  );
}

export const typographyPages: CatalogPage[] = [
  {
    slug: "heading",
    title: "Heading",
    group: "typography",
    description:
      "level でセマンティックな見出しレベルを、size で視覚的な大きさを独立に指定できる見出しコンポーネント。as で非見出し要素にした場合も見出しの意味を自動で補います。",
    keywords: ["Heading", "見出し", "heading", "h1", "タイポグラフィ", "アクセシビリティ"],
    components: ["Heading"],
    examples: [
      {
        id: "level-size",
        title: "level と size を独立に切り替える",
        description: "h1〜h6 のレベルと sm〜3xl の視覚サイズを別々に選べます。",
        code: `function HeadingScaleDemo() {
  const [level, setLevel] = useState<HeadingLevel>(2);
  const [size, setSize] = useState<HeadingSize>("lg");
  const levels = [1, 2, 3, 4, 5, 6] as const;
  const sizes = ["sm", "md", "lg", "xl", "2xl", "3xl"] as const;
  return (
    <DemoCol>
      <DemoRow>
        {levels.map((item) => (
          <Button key={item} onClick={() => setLevel(item)} size="sm"
            variant={level === item ? "primary" : "secondary"}>h{item}</Button>
        ))}
      </DemoRow>
      <DemoRow>
        {sizes.map((item) => (
          <Button key={item} onClick={() => setSize(item)} size="sm"
            variant={size === item ? "primary" : "secondary"}>{item}</Button>
        ))}
      </DemoRow>
      <DemoBox>
        <Heading level={level} size={size}>粒立ちのある見出し</Heading>
        <Text size="xs" tone="muted" style={{ marginBlockStart: 12 }}>
          level={level}（h{level}） / size="{size}"
        </Text>
      </DemoBox>
    </DemoCol>
  );
}`,
        render: () => <HeadingScaleDemo />,
      },
      {
        id: "as-tone",
        title: "as と tone の切り替え",
        description:
          'as="p" にすると role="heading" と aria-level が付与され、tone="muted" で色が抑えられます。',
        code: `function HeadingAsToneDemo() {
  const [as, setAs] = useState<"h3" | "p">("h3");
  const [tone, setTone] = useState<HeadingTone>("default");
  return (
    <DemoCol>
      <DemoRow>
        <Button onClick={() => setAs("h3")} size="sm"
          variant={as === "h3" ? "primary" : "secondary"}>as="h3"</Button>
        <Button onClick={() => setAs("p")} size="sm"
          variant={as === "p" ? "primary" : "secondary"}>as="p"</Button>
        <Button onClick={() => setTone("default")} size="sm"
          variant={tone === "default" ? "primary" : "secondary"}>tone="default"</Button>
        <Button onClick={() => setTone("muted")} size="sm"
          variant={tone === "muted" ? "primary" : "secondary"}>tone="muted"</Button>
      </DemoRow>
      <DemoBox>
        <Heading as={as} level={3} size="xl" tone={tone}>セクション見出し</Heading>
        <Text size="xs" tone="muted" style={{ marginBlockStart: 12 }}>
          {as === "p"
            ? 'as="p" でも role="heading" と aria-level="3" が付与されます。'
            : "<h3> としてそのまま出力されます。"}
        </Text>
      </DemoBox>
    </DemoCol>
  );
}`,
        render: () => <HeadingAsToneDemo />,
      },
    ],
    props: [
      {
        name: "level",
        type: "1 | 2 | 3 | 4 | 5 | 6",
        defaultValue: "2",
        description: "セマンティックな見出しレベル。既定では h1〜h6 のタグに対応します。",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg" | "xl" | "2xl" | "3xl"',
        defaultValue: '"lg"',
        description: "視覚的なサイズ。見出しレベルとは独立して指定できます。",
      },
      {
        name: "tone",
        type: '"default" | "muted"',
        defaultValue: '"default"',
        description: "文字色のトーン。muted は補助的な見出し向けです。",
      },
      {
        name: "as",
        type: "ElementType",
        description:
          "出力する要素。未指定時は level に応じた h1〜h6。非見出し要素には role と aria-level を補います。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラスを付与します。",
      },
      {
        name: "ref",
        type: "Ref<HTMLHeadingElement>",
        description: "見出し要素への ref。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "見出しのテキストやインライン要素。",
      },
      {
        name: "style",
        type: "CSSProperties",
        description: "インラインスタイル（HTMLAttributes 由来）。",
      },
    ],
    a11y: [
      "level がセマンティックな見出しレベル、size は視覚サイズのみです。レベルを飛ばさず文書構造を保ちます。",
      'as に h1〜h6 以外を渡すと role="heading" と aria-level={level} が自動で補われます。',
      "1 ページに h1 は基本 1 つです。デモやカード内では文脈に合ったレベルを選びます。",
      'tone="muted" はコントラストが下がるため補助的な見出しに使い、本文と同等の視認性が必要な場所では default を使います。',
    ],
    related: ["text", "link"],
  },
  {
    slug: "text",
    title: "Text",
    group: "typography",
    description:
      "本文や補助テキストのための汎用テキストコンポーネント。サイズ・トーン・ウェイト・等幅・一行省略をトークンに沿って切り替え、as で出力要素を選べます。",
    keywords: ["Text", "本文", "テキスト", "typography", "truncate", "mono", "tone"],
    components: ["Text"],
    examples: [
      {
        id: "size-tone",
        title: "サイズとトーンの切り替え",
        description: "5 段階のサイズと 6 種類のトーンをボタンで確認できます。",
        code: `function TextStyleDemo() {
  const [size, setSize] = useState<TextSize>("md");
  const [tone, setTone] = useState<TextTone>("default");
  const sizes = ["xs", "sm", "md", "lg", "xl"] as const;
  const tones = ["default", "muted", "accent", "success", "warning", "danger"] as const;
  return (
    <DemoCol>
      <DemoRow>
        {sizes.map((item) => (
          <Button key={item} onClick={() => setSize(item)} size="sm"
            variant={size === item ? "primary" : "secondary"}>{item}</Button>
        ))}
      </DemoRow>
      <DemoRow>
        {tones.map((item) => (
          <Button key={item} onClick={() => setTone(item)} size="sm"
            variant={tone === item ? "primary" : "secondary"}>{item}</Button>
        ))}
      </DemoRow>
      <DemoBox>
        <Text size={size} tone={tone}>
          粒立ちのある本文は、行間と余白を保ちながら読みやすさを整えます。
        </Text>
      </DemoBox>
    </DemoCol>
  );
}`,
        render: () => <TextStyleDemo />,
      },
      {
        id: "truncate-mono",
        title: "truncate・mono・トーンの組み合わせ",
        description:
          "truncate の有無を切り替え、等幅の同期時刻と状態トーンを並べて表示しています。",
        code: `function TextTruncateDemo() {
  const [truncate, setTruncate] = useState(true);
  return (
    <DemoCol>
      <DemoRow>
        <Button onClick={() => setTruncate(true)} size="sm"
          variant={truncate ? "primary" : "secondary"}>truncate</Button>
        <Button onClick={() => setTruncate(false)} size="sm"
          variant={!truncate ? "primary" : "secondary"}>通常折り返し</Button>
      </DemoRow>
      <DemoBox style={{ maxWidth: 300 }}>
        <Text size="sm" truncate={truncate} weight="medium">
          2026年度_第4四半期_地域別売上レポート_最終版_承認済み.xlsx
        </Text>
      </DemoBox>
      <DemoRow>
        <Text as="span" size="xs" tone="muted">最終同期</Text>
        <Text as="span" mono size="xs" tone="success" weight="medium">12:40:08 · 成功</Text>
        <Text as="span" size="xs" tone="warning">残り 3 件</Text>
        <Text as="span" size="xs" tone="danger">1 件エラー</Text>
      </DemoRow>
    </DemoCol>
  );
}`,
        render: () => <TextTruncateDemo />,
      },
    ],
    props: [
      {
        name: "as",
        type: '"p" | "span" | "div" | "small" | "strong" | "em" | "label"',
        defaultValue: '"p"',
        description: "出力する要素。インラインで使う場合は span を指定します。",
      },
      {
        name: "size",
        type: '"xs" | "sm" | "md" | "lg" | "xl"',
        defaultValue: '"md"',
        description: "文字サイズの段階。",
      },
      {
        name: "tone",
        type: '"default" | "muted" | "accent" | "success" | "warning" | "danger"',
        defaultValue: '"default"',
        description: "文字色のトーン。",
      },
      {
        name: "weight",
        type: '"body" | "medium" | "bold"',
        description: "文字の太さ。未指定時は本文ウェイト（body 相当）です。",
      },
      {
        name: "mono",
        type: "boolean",
        defaultValue: "false",
        description: "等幅フォントと等幅数字（tabular-nums）で表示します。",
      },
      {
        name: "truncate",
        type: "boolean",
        defaultValue: "false",
        description: "1 行に収めて末尾を省略記号で切り詰めます。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラスを付与します。",
      },
      {
        name: "style",
        type: "CSSProperties",
        description: "インラインスタイル。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "テキストやインライン要素。",
      },
    ],
    a11y: [
      'デフォルトは p 要素です。インラインで使う場合は as="span" を指定し、p の不正なネストを避けます。',
      "tone の success / warning / danger は色だけで意味を伝えず、テキストやアイコンで状態を明示します。",
      "truncate は視覚的な省略のみで、読み上げは全文のままです。必要なら title や詳細リンクで全文へ誘導します。",
      "mono は見た目だけの指定です。コードの意味付けには Code（code 要素）を使います。",
    ],
    related: ["heading", "link", "code"],
  },
  {
    slug: "link",
    title: "Link",
    group: "typography",
    description:
      "安全な URL サニタイズを備えたリンクコンポーネント。external で新しいタブと rel 属性・外部アイコンを自動付与し、危険なスキームは href ごと破棄します。",
    keywords: ["Link", "リンク", "anchor", "external", "安全", "sanitize", "underline"],
    components: ["Link"],
    examples: [
      {
        id: "variants",
        title: "tone・underline・external の切り替え",
        description: "トーン、下線の挙動、外部リンク指定を組み合わせて確認できます。",
        code: `function LinkVariantsDemo() {
  const [tone, setTone] = useState<LinkTone>("accent");
  const [underline, setUnderline] = useState<LinkUnderline>("hover");
  const [external, setExternal] = useState(false);
  const tones = ["accent", "muted", "inherit"] as const;
  const underlines = ["hover", "always", "none"] as const;
  return (
    <DemoCol>
      <DemoRow>
        {tones.map((item) => (
          <Button key={item} onClick={() => setTone(item)} size="sm"
            variant={tone === item ? "primary" : "secondary"}>tone="{item}"</Button>
        ))}
      </DemoRow>
      <DemoRow>
        {underlines.map((item) => (
          <Button key={item} onClick={() => setUnderline(item)} size="sm"
            variant={underline === item ? "primary" : "secondary"}>underline="{item}"</Button>
        ))}
        <Button onClick={() => setExternal((value) => !value)} size="sm"
          variant={external ? "primary" : "secondary"}>external {external ? "on" : "off"}</Button>
      </DemoRow>
      <DemoBox>
        <Text size="md">
          詳しくは{" "}
          <Link
            external={external}
            href={external ? "https://example.com/guide" : "#/docs/introduction"}
            tone={tone}
            underline={underline}
          >
            コンポーネントガイド
          </Link>
          をご覧ください。
        </Text>
      </DemoBox>
    </DemoCol>
  );
}`,
        render: () => <LinkVariantsDemo />,
      },
      {
        id: "safe-href",
        title: "危険なスキームの破棄",
        description:
          "javascript: を指定すると href 属性が出力されず、安全な https: はそのまま渡されます。",
        code: `function LinkSafetyDemo() {
  const [scheme, setScheme] = useState<"https" | "javascript">("https");
  return (
    <DemoCol>
      <DemoRow>
        <Button onClick={() => setScheme("https")} size="sm"
          variant={scheme === "https" ? "primary" : "secondary"}>https:</Button>
        <Button onClick={() => setScheme("javascript")} size="sm"
          variant={scheme === "javascript" ? "primary" : "secondary"}>javascript:</Button>
      </DemoRow>
      <DemoBox>
        <Text size="sm">
          <Link
            external={scheme === "https"}
            href={scheme === "https" ? "https://example.com" : "javascript:alert(1)"}
          >
            外部ドキュメント
          </Link>
        </Text>
        <Text size="xs" tone="muted" style={{ marginBlockStart: 8 }}>
          {scheme === "https"
            ? "安全なスキームはそのまま href に渡されます。"
            : "危険なスキームは href 属性ごと省略されます。"}
        </Text>
      </DemoBox>
      <DemoRow>
        <Link href="mailto:hello@example.com" tone="muted">メールで問い合わせる</Link>
        <Link href="tel:+810000000000" tone="muted">電話する</Link>
      </DemoRow>
    </DemoCol>
  );
}`,
        render: () => <LinkSafetyDemo />,
      },
    ],
    props: [
      {
        name: "href",
        type: "string",
        description:
          "遷移先。sanitizeHref を通り、危険なスキーム（javascript: / data: / vbscript: など）は undefined になって href 属性が付きません。",
      },
      {
        name: "external",
        type: "boolean",
        defaultValue: "false",
        description:
          '新しいタブで開く（target="_blank"、rel に noopener / noreferrer を付与）と、aria-hidden の外部アイコンを追加します。',
      },
      {
        name: "tone",
        type: '"accent" | "muted" | "inherit"',
        defaultValue: '"accent"',
        description: "リンクの文字色。",
      },
      {
        name: "underline",
        type: '"always" | "hover" | "none"',
        defaultValue: '"hover"',
        description: "下線の表示挙動。",
      },
      {
        name: "target",
        type: "string",
        description: "ネイティブの target。_blank の場合も安全な rel と外部アイコンが付きます。",
      },
      {
        name: "rel",
        type: "string",
        description:
          "ネイティブの rel。新しいタブを開く場合は noopener / noreferrer がマージされます。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラスを付与します。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "リンクのラベルとなるテキストや要素。",
      },
    ],
    a11y: [
      'external の矢印アイコンは aria-hidden="true" です。リンク名はテキストで決まるため、別タブで開くことは VisuallyHidden などで補足できます。',
      'underline="hover" はホバーまで下線が出ないため、本文中では underline="always" や見出しとの併用でリンクと分かるようにします。',
      "javascript: / data: / vbscript: などの危険なスキームは sanitizeHref で除去され、href 属性も出力されません。",
      "操作には Button を使い、Link は遷移先を持つナビゲーションに使います。フォーカスリングは :focus-visible で表示されます。",
    ],
    related: ["text", "heading", "kbd"],
  },
  {
    slug: "code",
    title: "Code",
    group: "typography",
    description:
      "インラインコード断片のための code 要素コンポーネント。等幅フォントと控えめなウェル背景で、本文中のコマンドや識別子を読みやすく示します。",
    keywords: ["Code", "コード", "インラインコード", "code", "mono", "コマンド"],
    components: ["Code"],
    examples: [
      {
        id: "command",
        title: "パッケージマネージャーごとのコマンド表示",
        description: "ボタンで pnpm / npm / yarn のコマンドを切り替えられます。",
        code: `function CodeCommandDemo() {
  const [manager, setManager] = useState<"pnpm" | "npm" | "yarn">("pnpm");
  const commands = {
    pnpm: "pnpm add @ishibashi/i484-ui",
    npm: "npm install @ishibashi/i484-ui",
    yarn: "yarn add @ishibashi/i484-ui",
  };
  const managers = ["pnpm", "npm", "yarn"] as const;
  return (
    <DemoCol>
      <DemoRow>
        {managers.map((item) => (
          <Button key={item} onClick={() => setManager(item)} size="sm"
            variant={manager === item ? "primary" : "secondary"}>{item}</Button>
        ))}
      </DemoRow>
      <DemoBox>
        <Text size="sm">
          ターミナルで <Code>{commands[manager]}</Code> を実行します。
        </Text>
      </DemoBox>
    </DemoCol>
  );
}`,
        render: () => <CodeCommandDemo />,
      },
      {
        id: "inline-tokens",
        title: "本文中の属性とトークン",
        description: "属性名や CSS カスタムプロパティをコードとして埋め込んだ例です。",
        code: `<DemoBox>
  <Text as="div" size="sm" style={{ display: "grid", gap: 8 }}>
    <span>
      テーマは <Code>data-i484-theme="light"</Code> と <Code>data-i484-tint="standard"</Code>{" "}
      で切り替わります。
    </span>
    <span>
      アクセントは <Code>data-i484-accent="ai"</Code> のように指定します。
    </span>
  </Text>
</DemoBox>`,
        render: () => <CodeTokensDemo />,
      },
    ],
    props: [
      {
        name: "children",
        type: "ReactNode",
        description: "コードとして表示するテキストや識別子。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラスを付与します。",
      },
      {
        name: "style",
        type: "CSSProperties",
        description: "インラインスタイル（HTMLAttributes<HTMLElement> 由来）。",
      },
      {
        name: "...props",
        type: "HTMLAttributes<HTMLElement>",
        description: "id、data-*、aria-* など code 要素のネイティブ属性。",
      },
    ],
    a11y: [
      "code 要素として出力されるため、インラインのコード断片や識別子であることが支援技術に伝わります。",
      "複数行のコードブロックは pre で包み、改行と空白を保持します。Code 単体はインライン用で改行を保持しません。",
      "記号だけの内容は読み上げが曖昧になるため、必要に応じて文脈や aria-label を添えます。",
      "長いトークンは overflow-wrap: anywhere で折り返されます。コピー操作を付ける場合は CopyButton を組み合わせます。",
    ],
    related: ["text", "kbd", "link"],
  },
  {
    slug: "kbd",
    title: "Kbd",
    group: "typography",
    description:
      "キーボード入力を示すキーキャップコンポーネント。kbd 要素として出力され、ショートカットの組み合わせを視覚的・意味的に示します。",
    keywords: ["Kbd", "キーキャップ", "ショートカット", "keyboard", "kbd", "アクセシビリティ"],
    components: ["Kbd"],
    examples: [
      {
        id: "recorder",
        title: "押したキーを Kbd として表示する",
        description:
          "ボタンにフォーカスしてキーを押すと、直近 4 件のキーがキーキャップとして並びます。",
        code: `function KbdRecorderDemo() {
  const [keys, setKeys] = useState<Array<{ id: number; label: string }>>([]);
  const nextId = useRef(0);
  return (
    <DemoCol>
      <Text size="xs" tone="muted">
        ボタンにフォーカスしてキーを押すと、直近 4 件のキーが <Kbd>Kbd</Kbd> として並びます。
      </Text>
      <DemoBox>
        <DemoRow>
          <Button
            size="sm"
            variant="secondary"
            onKeyDown={(event) => {
              const label = event.key === " " ? "Space" : event.key;
              setKeys((prev) => [...prev.slice(-3), { id: nextId.current++, label }]);
            }}
          >
            ここでキーを押す
          </Button>
          <DemoRow>
            {keys.length === 0 ? (
              <Text as="span" size="xs" tone="muted">まだキー入力がありません</Text>
            ) : (
              keys.map((item) => <Kbd key={item.id}>{item.label}</Kbd>)
            )}
          </DemoRow>
        </DemoRow>
      </DemoBox>
      <Button onClick={() => setKeys([])} size="sm" variant="ghost">クリア</Button>
    </DemoCol>
  );
}`,
        render: () => <KbdRecorderDemo />,
      },
      {
        id: "shortcuts",
        title: "ショートカット一覧の表記",
        description: "修飾キーを 1 つずつ Kbd で分け、記号キーには aria-label を付与しています。",
        code: `<DemoBox>
  <DemoCol style={{ gap: 8 }}>
    <DemoRow>
      <Kbd>⌘</Kbd>
      <Kbd>K</Kbd>
      <Text as="span" size="xs" tone="muted">コマンドパレット</Text>
    </DemoRow>
    <DemoRow>
      <Kbd>Ctrl</Kbd>
      <Kbd>S</Kbd>
      <Text as="span" size="xs" tone="muted">保存</Text>
    </DemoRow>
    <DemoRow>
      <Kbd>?</Kbd>
      <Text as="span" size="xs" tone="muted">ヘルプを開く</Text>
    </DemoRow>
    <DemoRow>
      <Kbd aria-label="コマンド">⌘</Kbd>
      <Kbd>Enter</Kbd>
      <Text as="span" size="xs" tone="muted">実行（記号キーに読み上げラベルを付与）</Text>
    </DemoRow>
  </DemoCol>
</DemoBox>`,
        render: () => <KbdShortcutsDemo />,
      },
    ],
    props: [
      {
        name: "children",
        type: "ReactNode",
        description: "キー名や修飾キーのラベル（例: ⌘、K、Ctrl、Enter）。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラスを付与します。",
      },
      {
        name: "aria-label",
        type: "string",
        description: "記号だけのキーに読み上げ名を付与します。",
      },
      {
        name: "title",
        type: "string",
        description: "補足のツールチップ。",
      },
      {
        name: "...props",
        type: "HTMLAttributes<HTMLElement>",
        description: "id、data-*、イベントハンドラなど kbd 要素のネイティブ属性。",
      },
    ],
    a11y: [
      "kbd 要素として出力され、キーボード入力であることが支援技術に伝わります。",
      "記号キー（⌘ など）は読み上げが不安定なことがあるため、aria-label や近くのテキストで補います。",
      "ショートカットの説明は対象コントロールの aria-keyshortcuts と対応させます（Kbd 自体は属性を自動付与しません）。",
      "マウス操作の説明には使わず、修飾キーの組み合わせは 1 キーずつ Kbd で分けて順序よく示します。",
    ],
    related: ["code", "link", "text"],
  },
];
