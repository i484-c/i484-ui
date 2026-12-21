import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { lazy, Suspense } from "react";

import { GROUP_MAP } from "./groups.ts";
import { PAGES_BY_GROUP, pagePath } from "./registry.ts";
import type { CatalogPage, ExampleDef } from "./types.ts";
import { CodeBlock } from "./ui.tsx";

const SignatureGallery = lazy(() =>
  import("./SignatureGallery.tsx").then((module) => ({ default: module.SignatureGallery })),
);

function shortDescription(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) {
    return "";
  }
  const first = trimmed.split("。")[0]?.trim() ?? trimmed;
  const sentence = trimmed.includes("。") ? `${first}。` : first;
  return sentence.length > 72 ? `${sentence.slice(0, 71)}…` : sentence;
}

function ExampleBlock({
  pageSlug,
  example,
  index,
  previewDir,
  wrapPreview,
}: {
  pageSlug: string;
  example: ExampleDef;
  index: number;
  previewDir: "ltr" | "rtl";
  wrapPreview: (content: ReactNode) => ReactNode;
}) {
  const titleId = `${pageSlug}-example-${index + 1}-title`;
  return (
    <section aria-labelledby={titleId} className="docs-example" id={`example-${index + 1}`}>
      <div className="docs-exampleHead">
        <h2 className="docs-exampleTitle" id={titleId}>
          {example.title}
        </h2>
      </div>
      <div className="docs-preview" dir={previewDir}>
        {wrapPreview(example.render())}
      </div>
      <CodeBlock code={example.code} filename="example.tsx" />
    </section>
  );
}

function PropsTable({ page }: { page: CatalogPage }) {
  const props = page.props ?? [];
  if (props.length === 0) {
    return null;
  }
  return (
    <section
      aria-label={`${page.title} の Props 一覧`}
      className="docs-propsWrap"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scrollable Props table must stay keyboard-scrollable
      tabIndex={0}
    >
      <table className="docs-propsTable">
        <thead>
          <tr>
            <th scope="col">プロパティ</th>
            <th scope="col">型</th>
            <th scope="col">既定値</th>
            <th scope="col">説明</th>
          </tr>
        </thead>
        <tbody>
          {props.map((prop) => (
            <tr key={prop.name}>
              <td>
                <span className="docs-propName">{prop.name}</span>
              </td>
              <td>
                <span className="docs-propType">{prop.type}</span>
              </td>
              <td>
                <span className="docs-propDefault">
                  {prop.defaultValue === undefined || prop.defaultValue === ""
                    ? "—"
                    : prop.defaultValue}
                </span>
              </td>
              <td className="docs-propDesc">{prop.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Fold({ title, count, children }: { title: string; count?: number; children: ReactNode }) {
  return (
    <details className="docs-fold">
      <summary className="docs-foldSummary">
        <span>{title}</span>
        {count !== undefined ? (
          <span aria-hidden="true" className="docs-foldCount">
            {count}
          </span>
        ) : null}
      </summary>
      <div className="docs-foldBody">{children}</div>
    </details>
  );
}

function NoteList({ items }: { items: readonly string[] }) {
  return (
    <ul className="docs-noteList">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function PageView({
  page,
  prev,
  next,
  previewDir,
  wrapPreview,
}: {
  page: CatalogPage;
  prev?: CatalogPage;
  next?: CatalogPage;
  previewDir: "ltr" | "rtl";
  wrapPreview: (content: ReactNode) => ReactNode;
}) {
  const group = GROUP_MAP.get(page.group);
  const body = page.body?.();
  const isSignatureGallery = page.group === "signature" && page.slug === "signature";
  const signatureGalleryMeta =
    page.group === "signature"
      ? (PAGES_BY_GROUP.get("signature") ?? []).find((entry) => entry.slug === "signature")
      : undefined;
  const eyebrow =
    group && page.group === "signature" && !isSignatureGallery && signatureGalleryMeta ? (
      <a href={pagePath(signatureGalleryMeta)}>{group.label}</a>
    ) : group && group.label !== page.title ? (
      group.label
    ) : null;
  const hasFolds =
    (page.props?.length ?? 0) > 0 || (page.a11y?.length ?? 0) > 0 || (page.notes?.length ?? 0) > 0;

  return (
    <div className="docs-content">
      <article className="docs-page">
        <header className="docs-pageHeader">
          {eyebrow ? <p className="docs-pageEyebrow">{eyebrow}</p> : null}
          <div className="docs-pageTitleRow">
            <h1 className="docs-pageTitle" tabIndex={-1}>
              {page.title}
            </h1>
            {page.subtitle ? <span className="docs-pageSubtitle">{page.subtitle}</span> : null}
          </div>
          {page.description ? (
            <p className="docs-pageDesc">{shortDescription(page.description)}</p>
          ) : null}
        </header>

        {isSignatureGallery ? (
          <Suspense
            fallback={
              <output aria-live="polite" className="docs-loading">
                読み込み中…
              </output>
            }
          >
            <SignatureGallery previewDir={previewDir} wrapPreview={wrapPreview} />
          </Suspense>
        ) : body ? (
          <div className="docs-prose">{body}</div>
        ) : (
          <>
            {(page.examples ?? []).map((example, index) => (
              <ExampleBlock
                example={example}
                index={index}
                key={`${page.slug}-${index}`}
                pageSlug={page.slug}
                previewDir={previewDir}
                wrapPreview={wrapPreview}
              />
            ))}

            {hasFolds ? (
              <div className="docs-folds">
                {(page.props?.length ?? 0) > 0 ? (
                  <Fold count={page.props?.length} title="Props / API">
                    <div className="docs-propsFrame">
                      <PropsTable page={page} />
                    </div>
                  </Fold>
                ) : null}
                {(page.a11y?.length ?? 0) > 0 ? (
                  <Fold count={page.a11y?.length} title="アクセシビリティ">
                    <NoteList items={page.a11y ?? []} />
                  </Fold>
                ) : null}
                {(page.notes?.length ?? 0) > 0 ? (
                  <Fold count={page.notes?.length} title="補足">
                    <NoteList items={page.notes ?? []} />
                  </Fold>
                ) : null}
              </div>
            ) : null}
          </>
        )}

        {!isSignatureGallery && (prev || next) ? (
          <nav aria-label="ページ送り" className="docs-pager">
            {prev ? (
              <a className="docs-pagerLink" data-direction="prev" href={pagePath(prev)}>
                <span className="docs-pagerLabel">
                  <ArrowLeft aria-hidden="true" size={12} weight="bold" />
                  前へ
                </span>
                <span className="docs-pagerTitle">{prev.title}</span>
              </a>
            ) : null}
            {next ? (
              <a
                className="docs-pagerLink"
                data-direction="next"
                href={pagePath(next)}
                style={!prev ? { gridColumn: 1 } : undefined}
              >
                <span className="docs-pagerLabel">
                  次へ
                  <ArrowRight aria-hidden="true" size={12} weight="bold" />
                </span>
                <span className="docs-pagerTitle">{next.title}</span>
              </a>
            ) : null}
          </nav>
        ) : null}
      </article>
    </div>
  );
}
