import { Check, Copy, Warning } from "@phosphor-icons/react";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";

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

function slugifyHeading(title: string): string {
  const slug = title
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/gu, "");
  return slug || "section";
}

/** Deterministic anchor id shared by `DocSection` and `PageView`'s TOC collector. */
export function docSectionId(id: string | undefined, title: string): string {
  return id ?? `doc-${slugifyHeading(title)}`;
}

function prefersNarrowCodeView(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(max-width: 720px)").matches
  );
}

export interface CodeBlockProps {
  code: string;
  filename?: string;
  className?: string;
  compact?: boolean;
  /** Allow collapsing the code body (default: true unless `compact`). */
  collapsible?: boolean;
}

export function CodeBlock({
  code,
  filename,
  className,
  compact = false,
  collapsible,
}: CodeBlockProps) {
  const preId = useId();
  const fileLabel = filename ?? "example.tsx";
  const isCollapsible = collapsible ?? !compact;
  const [codeOpen, setCodeOpen] = useState<boolean>(() =>
    isCollapsible ? !prefersNarrowCodeView() : true,
  );
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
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
    let succeeded = false;
    try {
      await navigator.clipboard.writeText(trimmed);
      succeeded = true;
    } catch {
      // Clipboard can be unavailable or denied (permissions, insecure context, sandboxed frames).
      succeeded = false;
    }
    setCopyState(succeeded ? "copied" : "error");
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setCopyState("idle");
    }, 1600);
  }

  const showCode = isCollapsible ? codeOpen : true;
  const copyLabel =
    copyState === "copied" ? "コピー済み" : copyState === "error" ? "コピー失敗" : "コピー";
  const copyStatus =
    copyState === "copied"
      ? `${fileLabel} をコピーしました`
      : copyState === "error"
        ? `${fileLabel} のコピーに失敗しました`
        : "";

  return (
    <div className={cx("docs-codeBlock", compact && "docs-codeBlockCompact", className)}>
      <div className="docs-codeBar">
        <span className="docs-codeFile">{fileLabel}</span>
        <div className="docs-codeActions">
          {isCollapsible ? (
            <button
              aria-controls={preId}
              aria-expanded={codeOpen}
              className="docs-codeBtn docs-codeToggle"
              onClick={() => setCodeOpen((previous) => !previous)}
              type="button"
            >
              <span>{codeOpen ? "コードを隠す" : "コードを表示"}</span>
              <span className="docs-visuallyHidden">{fileLabel}</span>
            </button>
          ) : null}
          <button
            className="docs-codeBtn docs-copyCodeBtn"
            data-copied={copyState === "copied" ? "true" : undefined}
            data-error={copyState === "error" ? "true" : undefined}
            onClick={() => void copy()}
            type="button"
          >
            {copyState === "copied" ? (
              <Check aria-hidden="true" size={13} weight="bold" />
            ) : copyState === "error" ? (
              <Warning aria-hidden="true" size={13} weight="bold" />
            ) : (
              <Copy aria-hidden="true" size={13} weight="bold" />
            )}
            <span>{copyLabel}</span>
            <span className="docs-visuallyHidden">{fileLabel}</span>
          </button>
        </div>
      </div>
      <pre
        className="docs-codePre"
        hidden={!showCode}
        id={preId}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- horizontally scrollable code blocks need keyboard access
        tabIndex={0}
      >
        <code>{highlightCode(trimmed)}</code>
      </pre>
      <output aria-live="polite" className="docs-visuallyHidden">
        {copyStatus}
      </output>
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
  const sectionId = docSectionId(id, title);
  return (
    <section className="docs-docSection" id={sectionId}>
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
