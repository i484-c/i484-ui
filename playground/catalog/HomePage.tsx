import { CATALOG_GROUPS, GROUP_MAP } from "./groups.ts";
import { ALL_PAGES, PAGES_BY_GROUP, pagePath } from "./registry.ts";
import { CodeBlock } from "./ui.tsx";

const INSTALL_COMMAND = `pnpm add @ishibashi/i484-ui \\
  @base-ui/react @phosphor-icons/react \\
  motion react react-dom`;

const COMPONENT_GROUPS = CATALOG_GROUPS.filter((group) => group.section === "components");
const UTILITY_GROUPS = CATALOG_GROUPS.filter((group) => group.section !== "components");

export function HomePage() {
  const totalComponents = ALL_PAGES.filter(
    (page) => GROUP_MAP.get(page.group)?.section === "components",
  ).length;

  return (
    <div className="docs-home">
      <header className="docs-homeHero">
        <p className="docs-pageEyebrow">i484-ui / catalog</p>
        <h1 className="docs-homeTitle" id="home-title" tabIndex={-1}>
          コンポーネント
        </h1>
        <p className="docs-homeLead">
          触って、雰囲気と操作感を確かめる。全 {totalComponents} ページ。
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
          const pages = PAGES_BY_GROUP.get(group.id) ?? [];
          if (pages.length === 0) {
            return null;
          }
          const headingId = `home-group-${group.id}`;
          return (
            <section aria-labelledby={headingId} className="docs-homeGroup" key={group.id}>
              <h2 className="docs-homeGroupTitle" id={headingId}>
                {group.label}
                <span aria-hidden="true" className="docs-homeGroupCount">
                  {pages.length}
                </span>
              </h2>
              <ul className="docs-homeList">
                {pages.map((page) => (
                  <li key={page.slug}>
                    <a className="docs-homeLink" href={pagePath(page)}>
                      {page.title}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
