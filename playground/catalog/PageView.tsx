import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";

import { GROUP_MAP } from "./groups.ts";
import { findPageBySlug, pagePath } from "./registry.ts";
import type { CatalogPage, ExampleDef } from "./types.ts";
import { CodeBlock } from "./ui.tsx";

interface TocItem {
  id: string;
  label: string;
}

function buildToc(page: CatalogPage): TocItem[] {
  if (page.body) {
    return [];
  }
  const items: TocItem[] = [];
  (page.examples ?? []).forEach((example, index) => {
    items.push({ id: `example-${index + 1}`, label: example.title });
  });
  if (page.props && page.props.length > 0) {
    items.push({ id: "api", label: "Props / API" });
  }
  if (page.a11y && page.a11y.length > 0) {
    items.push({ id: "accessibility", label: "アクセシビリティ" });
  }
  if (page.notes && page.notes.length > 0) {
    items.push({ id: "notes", label: "補足" });
  }
  if (page.related && page.related.length > 0) {
    items.push({ id: "related", label: "関連" });
  }
  return items;
}

export function hasPageToc(page: CatalogPage): boolean {
  return buildToc(page).length > 0;
}

function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) {
    return;
  }
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}

function ExampleBlock({
  pageSlug,
  example,
  index,
}: {
  pageSlug: string;
  example: ExampleDef;
  index: number;
}) {
  const titleId = `${pageSlug}-example-${index + 1}-title`;
  return (
    <section aria-labelledby={titleId} className="docs-example" id={`example-${index + 1}`}>
      <div className="docs-exampleHead">
        <h2 className="docs-exampleTitle" id={titleId}>
          {example.title}
        </h2>
        {example.description ? <p className="docs-exampleDesc">{example.description}</p> : null}
      </div>
      <div className="docs-preview">{example.render()}</div>
      <CodeBlock code={example.code} filename="example.tsx" />
    </section>
  );
}

function relatedPages(page: CatalogPage): Array<{ href: string; title: string }> {
  const result: Array<{ href: string; title: string }> = [];
  for (const entry of page.related ?? []) {
    if (entry.startsWith("#/")) {
      result.push({ href: entry, title: entry.replace(/^#\//u, "") });
      continue;
    }
    const target = findPageBySlug(entry);
    if (target) {
      result.push({ href: pagePath(target), title: target.title });
    }
  }
  return result;
}

function PropsTable({ page }: { page: CatalogPage }) {
  const props = page.props ?? [];
  if (props.length === 0) {
    return null;
  }
  return (
    <>
      <h2 className="docs-sectionTitle" id="api">
        Props / API
      </h2>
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
    </>
  );
}

function NoteSection({
  id,
  title,
  items,
}: {
  id: string;
  title: string;
  items: readonly string[];
}) {
  if (items.length === 0) {
    return null;
  }
  return (
    <>
      <h2 className="docs-sectionTitle" id={id}>
        {title}
      </h2>
      <ul className="docs-noteList">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
}

export function PageView({
  page,
  prev,
  next,
}: {
  page: CatalogPage;
  prev?: CatalogPage;
  next?: CatalogPage;
}) {
  const group = GROUP_MAP.get(page.group);
  const sectionLabel =
    group?.section === "components"
      ? "コンポーネント"
      : group?.section === "docs"
        ? "ガイド"
        : "基盤";
  const toc = buildToc(page);
  const tags = Array.from(
    new Set(
      [...(page.components ?? []), ...(page.aliases ?? [])].filter((name) => name !== page.title),
    ),
  ).slice(0, 6);
  const related = relatedPages(page);
  const body = page.body?.();

  return (
    <>
      <div className="docs-content">
        <article className="docs-page">
          <nav aria-label="パンくず" className="docs-breadcrumb">
            <a href="#/">ホーム</a>
            <span aria-hidden="true" className="docs-breadcrumbSep">
              /
            </span>
            <span>{sectionLabel}</span>
            {group && group.label !== sectionLabel ? (
              <>
                <span aria-hidden="true" className="docs-breadcrumbSep">
                  /
                </span>
                <span>{group.label}</span>
              </>
            ) : null}
            <span aria-hidden="true" className="docs-breadcrumbSep">
              /
            </span>
            <span aria-current="page">{page.title}</span>
          </nav>

          <header className="docs-pageHeader">
            <div className="docs-pageTitleRow">
              <h1 className="docs-pageTitle">{page.title}</h1>
              {page.subtitle ? <span className="docs-pageSubtitle">{page.subtitle}</span> : null}
            </div>
            <p className="docs-pageDesc">{page.description}</p>
            {tags.length > 0 ? (
              <div className="docs-tagRow" aria-label="収録コンポーネント">
                {tags.map((tag) => (
                  <span className="docs-tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
          </header>

          {body ? (
            <div className="docs-prose">{body}</div>
          ) : (
            <>
              {(page.examples ?? []).map((example, index) => (
                <ExampleBlock
                  example={example}
                  index={index}
                  key={`${page.slug}-${index}`}
                  pageSlug={page.slug}
                />
              ))}
              <PropsTable page={page} />
              <NoteSection id="accessibility" items={page.a11y ?? []} title="アクセシビリティ" />
              <NoteSection id="notes" items={page.notes ?? []} title="補足" />
              {related.length > 0 ? (
                <>
                  <h2 className="docs-sectionTitle" id="related">
                    関連コンポーネント
                  </h2>
                  <div className="docs-relatedRow">
                    {related.map((item) => (
                      <a className="docs-relatedLink" href={item.href} key={item.href}>
                        {item.title}
                      </a>
                    ))}
                  </div>
                </>
              ) : null}
            </>
          )}

          {prev || next ? (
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

      {toc.length > 0 ? (
        <aside aria-label="このページの目次" className="docs-toc">
          <p className="docs-tocTitle">このページ</p>
          <ul className="docs-tocList">
            {toc.map((item) => (
              <li key={item.id}>
                <button
                  className="docs-tocBtn"
                  onClick={() => scrollToSection(item.id)}
                  type="button"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </aside>
      ) : null}
    </>
  );
}
