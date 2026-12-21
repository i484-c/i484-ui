import { CATALOG_GROUPS, GROUP_MAP } from "./groups.ts";
import { ALL_PAGES, PAGES_BY_GROUP, pagePath } from "./registry.ts";
import { CodeBlock } from "./ui.tsx";

const INSTALL_COMMAND = `pnpm add @ishibashi/i484-ui \\
  @base-ui/react @phosphor-icons/react \\
  motion react react-dom`;

const COMPONENT_GROUPS = CATALOG_GROUPS.filter((group) => group.section === "components");
const UTILITY_GROUPS = CATALOG_GROUPS.filter((group) => group.section !== "components");

export function HomePage() {
  const totalComponents = ALL_PAGES.filter((page) => {
    const group = GROUP_MAP.get(page.group);
    return (
      group?.section === "components" && !(page.group === "signature" && page.slug === "signature")
    );
  }).length;

  return (
    <div className="docs-home">
      <header className="docs-homeHero">
        <p className="docs-pageEyebrow">i484-ui / catalog</p>
        <h1 className="docs-homeTitle" id="home-title" tabIndex={-1}>
          コンポーネント
        </h1>
        <p className="docs-homeLead">
          触って、雰囲気と操作感を確かめる。コンポーネント {totalComponents} ページ。
        </p>
        <div className="docs-homeActions">
          {UTILITY_GROUPS.map((group) =>
            (PAGES_BY_GROUP.get(group.id) ?? []).map((page) => (
              <a className="docs-homeUtilityLink" href={pagePath(page)} key={page.slug}>
                {page.title}
              </a>
            )),
          )}
        </div>
        <div className="docs-homeInstall">
          <CodeBlock code={INSTALL_COMMAND} compact filename="terminal" />
        </div>
      </header>

      <div className="docs-homeIndex">
        {COMPONENT_GROUPS.map((group) => {
          const allPages = PAGES_BY_GROUP.get(group.id) ?? [];
          const galleryPage =
            group.id === "signature"
              ? allPages.find((page) => page.slug === "signature")
              : undefined;
          const pages = allPages.filter((page) => page.slug !== galleryPage?.slug);
          if (pages.length === 0) {
            return null;
          }
          const headingId = `home-group-${group.id}`;
          return (
            <section aria-labelledby={headingId} className="docs-homeGroup" key={group.id}>
              <h2 className="docs-homeGroupTitle" id={headingId}>
                {galleryPage ? (
                  <a className="docs-homeGroupLink" href={pagePath(galleryPage)}>
                    {group.label}
                    <span aria-hidden="true">→</span>
                  </a>
                ) : (
                  group.label
                )}
                <span aria-hidden="true" className="docs-homeGroupCount">
                  {pages.length}
                </span>
              </h2>
              <ul className="docs-homeList">
                {galleryPage ? (
                  <li>
                    <a className="docs-homeLink" href={pagePath(galleryPage)}>
                      ギャラリーで見る
                    </a>
                  </li>
                ) : (
                  pages.map((page) => (
                    <li key={page.slug}>
                      <a className="docs-homeLink" href={pagePath(page)}>
                        {page.title}
                      </a>
                    </li>
                  ))
                )}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
