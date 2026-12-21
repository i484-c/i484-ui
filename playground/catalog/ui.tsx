import { Check, Copy } from "@phosphor-icons/react";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

const TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b(?:import|from|export|default|function|const|let|return|if|else|for|while|type|interface|extends|as|new|null|undefined|true|false|await|async|typeof|satisfies)\b)|(<\/?[A-Za-z][\w.]*|\/?>)|(\b[a-zA-Z_][\w-]*(?=\s*=))|(\b\d+(?:\.\d+)?\b)/gu;

function highlightCode(code: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let key = 0;
  for (const match of code.matchAll(TOKEN_RE)) {
    const index = match.index ?? 0;
    if (index > cursor) {
      nodes.push(code.slice(cursor, index));
    }
    const [text, comment, string, keyword, tag, attr, number] = match;
    let kind: string | undefined;
    if (comment) kind = "comment";
    else if (string) kind = "string";
    else if (keyword) kind = "keyword";
    else if (tag) kind = "tag";
    else if (attr) kind = "attr";
    else if (number) kind = "number";
    nodes.push(
      kind ? (
        <span className={`tok-${kind}`} key={key}>
          {text}
        </span>
      ) : (
        text
      ),
    );
    key += 1;
    cursor = index + text.length;
  }
  if (cursor < code.length) {
    nodes.push(code.slice(cursor));
  }
  return nodes;
}

export interface CodeBlockProps {
  code: string;
  filename?: string;
  className?: string;
  compact?: boolean;
}

export function CodeBlock({ code, filename, className, compact = false }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const trimmed = code.replace(/^\n+|\n+$/gu, "");

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    },
    [],
  );

  async function copy() {
    try {
      await navigator.clipboard.writeText(trimmed);
    } catch {
      // Clipboard can be unavailable in sandboxed frames; keep UI feedback silent.
    }
    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setCopied(false);
    }, 1400);
  }

  return (
    <div className={cx("docs-codeBlock", compact && "docs-codeBlockCompact", className)}>
      <div className="docs-codeBar">
        <span className="docs-codeFile">{filename ?? "example.tsx"}</span>
        <button
          aria-label={copied ? "コピーしました" : "コードをコピー"}
          className="docs-iconBtn docs-copyCodeBtn"
          data-copied={copied ? "true" : undefined}
          onClick={() => void copy()}
          type="button"
        >
          {copied ? (
            <Check aria-hidden="true" size={13} weight="bold" />
          ) : (
            <Copy aria-hidden="true" size={13} weight="bold" />
          )}
          <span>{copied ? "コピー済み" : "コピー"}</span>
        </button>
      </div>
      <pre
        className="docs-codePre"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- horizontally scrollable code blocks need keyboard access
        tabIndex={0}
      >
        <code>{highlightCode(trimmed)}</code>
      </pre>
    </div>
  );
}

export function InlineCode({ children }: { children: ReactNode }) {
  return <code className="docs-inlineCode">{children}</code>;
}

export interface DemoLayoutProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function DemoRow({ children, className, style }: DemoLayoutProps) {
  return (
    <div className={cx("docs-demoRow", className)} style={style}>
      {children}
    </div>
  );
}

export function DemoCol({ children, className, style }: DemoLayoutProps) {
  return (
    <div className={cx("docs-demoCol", className)} style={style}>
      {children}
    </div>
  );
}

export function DemoGrid({ children, className, style }: DemoLayoutProps) {
  return (
    <div className={cx("docs-demoGrid", className)} style={style}>
      {children}
    </div>
  );
}

export function DemoBox({ children, className, style }: DemoLayoutProps) {
  return (
    <div className={cx("docs-demoBox", className)} style={style}>
      {children}
    </div>
  );
}

export function DocSection({
  id,
  title,
  description,
  children,
}: {
  id?: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="docs-docSection" id={id}>
      <h2 className="docs-docH2">{title}</h2>
      {description ? <p className="docs-docLead">{description}</p> : null}
      <div className="docs-docBody">{children}</div>
    </section>
  );
}

export function Callout({
  title,
  tone = "note",
  children,
}: {
  title?: string;
  tone?: "note" | "tip" | "security" | "warning";
  children: ReactNode;
}) {
  return (
    <div className="docs-callout" data-tone={tone}>
      <span aria-hidden="true" className="docs-calloutMark" />
      <div className="docs-calloutBody">
        {title ? <p className="docs-calloutTitle">{title}</p> : null}
        <div className="docs-calloutText">{children}</div>
      </div>
    </div>
  );
}
