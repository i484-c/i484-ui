import {
  CaretRight,
  GithubLogo,
  List,
  MagnifyingGlass,
  Moon,
  SlidersHorizontal,
  Sun,
  X,
} from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";

import pkg from "../../package.json";
import type {
  CommandItem,
  I484AccentId,
  I484Direction,
  I484ThemeId,
  I484TintStrength,
} from "../../src/index.ts";
import {
  Button,
  CommandPalette,
  I484_PALETTE,
  I484_THEMES,
  I484Provider,
  IconButton,
  Kbd,
  PigmentPicker,
  Popover,
  SegmentedControl,
  isI484AccentId,
} from "../../src/index.ts";
import { CATALOG_GROUPS, GROUP_MAP } from "./groups.ts";
import { HomePage } from "./HomePage.tsx";
import { PageView, hasPageToc } from "./PageView.tsx";
import { ALL_PAGES, PAGES_BY_GROUP, findPage, pagePath } from "./registry.ts";
import type { CatalogGroupDef, CatalogPage } from "./types.ts";

const TINT_OPTIONS: ReadonlyArray<{ label: string; value: I484TintStrength }> = [
  { label: "最小", value: "minimal" },
  { label: "標準", value: "standard" },
  { label: "深", value: "deep" },
  { label: "色紙", value: "rich" },
  { label: "フル", value: "full" },
];

function parseHash(hash: string): { section: string; slug: string } | null {
  const cleaned = hash.replace(/^#\/?/u, "").replace(/\/+$/u, "").replace(/\?.*$/u, "");
  if (!cleaned) {
    return null;
  }
  const [section = "", ...rest] = cleaned.split("/");
  return { section, slug: rest.join("/") };
}

function useHashRoute() {
  const [hash, setHash] = useState(() =>
    typeof window === "undefined" ? "" : window.location.hash,
  );

  useEffect(() => {
    const handleHashChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const parsed = parseHash(hash);
  const page = parsed ? findPage(parsed.section, parsed.slug) : undefined;
  return {
    hash,
    home: parsed === null,
    invalid: parsed !== null && page === undefined,
    page,
  };
}

function matchesQuery(value: string, query: string): boolean {
  return value.toLowerCase().includes(query);
}

function pageMatches(page: CatalogPage, query: string): boolean {
  if (!query) {
    return true;
  }
  const haystack = [
    page.title,
    page.subtitle ?? "",
    page.description,
    page.slug,
    ...(page.keywords ?? []),
    ...(page.aliases ?? []),
    ...(page.components ?? []),
  ].join(" ");
  return matchesQuery(haystack, query);
}

function groupMatches(group: CatalogGroupDef, query: string): boolean {
  return !query || matchesQuery(`${group.label} ${group.description}`, query);
}

function SidebarNav({
  current,
  navQuery,
  onQueryChange,
  onNavigate,
  collapsed,
  onToggleGroup,
}: {
  current?: CatalogPage;
  navQuery: string;
  onQueryChange: (value: string) => void;
  onNavigate?: () => void;
  collapsed: Record<string, boolean>;
  onToggleGroup: (groupId: string) => void;
}) {
  const query = navQuery.trim().toLowerCase();
  const componentGroups = CATALOG_GROUPS.filter((group) => group.section === "components");
  const docsGroup = GROUP_MAP.get("docs");
  const foundationsGroup = GROUP_MAP.get("foundations");

  const docsPages = (PAGES_BY_GROUP.get("docs") ?? []).filter(
    (page) => pageMatches(page, query) || (docsGroup ? groupMatches(docsGroup, query) : false),
  );
  const foundationPages = (PAGES_BY_GROUP.get("foundations") ?? []).filter(
    (page) =>
      pageMatches(page, query) ||
      (foundationsGroup ? groupMatches(foundationsGroup, query) : false),
  );

  const visibleGroups = componentGroups
    .map((group) => {
      const all = PAGES_BY_GROUP.get(group.id) ?? [];
      const pages = groupMatches(group, query)
        ? all
        : all.filter((page) => pageMatches(page, query));
      return { group, pages };
    })
    .filter((entry) => entry.pages.length > 0);

  const noResults =
    docsPages.length === 0 && foundationPages.length === 0 && visibleGroups.length === 0;

  function renderLink(page: CatalogPage) {
    return (
      <li key={page.slug}>
        <a
          aria-current={current?.slug === page.slug ? "page" : undefined}
          className="docs-navLink"
          href={pagePath(page)}
          onClick={onNavigate}
        >
          {page.title}
        </a>
      </li>
    );
  }

  return (
    <div className="docs-sidebarInner">
      <div className="docs-sidebarHead">
        <span className="docs-sidebarTitle">カタログ</span>
        <span className="docs-navCount">{ALL_PAGES.length} ページ</span>
      </div>
      <div className="docs-filter">
        <MagnifyingGlass aria-hidden="true" className="docs-filterIcon" size={14} weight="bold" />
        <input
          aria-label="カタログを絞り込む"
          className="docs-filterInput"
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              onQueryChange("");
            }
          }}
          placeholder="絞り込む..."
          type="search"
          value={navQuery}
        />
      </div>

      <nav aria-label="カタログナビゲーション" className="docs-nav">
        {noResults ? <p className="docs-navEmpty">一致する項目がありません</p> : null}

        {docsPages.length > 0 ? (
          <section className="docs-navSection">
            <p className="docs-navSectionTitle">ガイド</p>
            <ul className="docs-navList" style={{ paddingInlineStart: 0 }}>
              {docsPages.map(renderLink)}
            </ul>
          </section>
        ) : null}

        {foundationPages.length > 0 ? (
          <section className="docs-navSection">
            <p className="docs-navSectionTitle">基盤</p>
            <ul className="docs-navList" style={{ paddingInlineStart: 0 }}>
              {foundationPages.map(renderLink)}
            </ul>
          </section>
        ) : null}

        {visibleGroups.length > 0 ? (
          <section className="docs-navSection">
            <p className="docs-navSectionTitle">コンポーネント</p>
            {visibleGroups.map(({ group, pages }) => {
              const expanded = query ? true : !collapsed[group.id];
              const activeGroup = current ? GROUP_MAP.get(current.group)?.id === group.id : false;
              return (
                <div className="docs-navGroup" key={group.id}>
                  <button
                    aria-expanded={expanded}
                    className="docs-navGroupToggle"
                    onClick={() => onToggleGroup(group.id)}
                    type="button"
                  >
                    <span className="docs-navGroupTitle">
                      {group.label}
                      {activeGroup ? <span className="docs-navCount">{pages.length}</span> : null}
                    </span>
                    <CaretRight aria-hidden="true" size={12} weight="bold" />
                  </button>
                  {expanded ? <ul className="docs-navList">{pages.map(renderLink)}</ul> : null}
                </div>
              );
            })}
          </section>
        ) : null}
      </nav>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="docs-notFound">
      <p className="docs-heroEyebrow">404</p>
      <h1 className="docs-pageTitle">ページが見つかりません</h1>
      <p className="docs-pageDesc" style={{ marginInline: "auto" }}>
        指定されたページは存在しないか、URL が変更された可能性があります。
      </p>
      <div className="docs-ctaRow" style={{ justifyContent: "center", marginTop: 24 }}>
        <a className="docs-ctaPrimary" href="#/">
          ホームへ戻る
        </a>
        <a className="docs-ctaSecondary" href="#/components/button">
          コンポーネントを見る
        </a>
      </div>
    </div>
  );
}

function SiteFooter() {
  return (
    <footer className="docs-footer">
      <span>© 2025 i484-c · Code MIT · Fonts SIL OFL 1.1</span>
      <div className="docs-footerLinks">
        <a href="#/docs/introduction">概要</a>
        <a href="#/docs/installation">インストール</a>
        <a href="#/docs/security">セキュリティ</a>
        <a href="https://github.com/i484-c/i484-ui" rel="noopener noreferrer" target="_blank">
          GitHub
        </a>
      </div>
    </footer>
  );
}

export function CatalogApp() {
  const [theme, setTheme] = useState<I484ThemeId>("light");
  const [accent, setAccent] = useState<I484AccentId>("ai");
  const [tint, setTint] = useState<I484TintStrength>("standard");
  const [dir, setDir] = useState<I484Direction>("ltr");

  const route = useHashRoute();
  const [navQuery, setNavQuery] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [recentPaths, setRecentPaths] = useState<string[]>([]);

  const page = route.page;
  const pageIndex = page ? ALL_PAGES.findIndex((entry) => entry.slug === page.slug) : -1;
  const prev = pageIndex > 0 ? ALL_PAGES[pageIndex - 1] : undefined;
  const next =
    pageIndex >= 0 && pageIndex < ALL_PAGES.length - 1 ? ALL_PAGES[pageIndex + 1] : undefined;

  useEffect(() => {
    document.documentElement.dataset.docsRoute = route.hash || "/";
    window.scrollTo(0, 0);
  }, [route.hash]);

  useEffect(() => {
    if (page) {
      document.title = `${page.title} — i484-ui Catalog`;
    } else if (route.invalid) {
      document.title = "ページが見つかりません — i484-ui";
    } else {
      document.title = "i484-ui — Component Catalog & Design Tokens";
    }
  }, [page, route.invalid]);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const searchItems = useMemo<CommandItem[]>(() => {
    return ALL_PAGES.map((itemPage) => {
      const group = GROUP_MAP.get(itemPage.group);
      const path = pagePath(itemPage);
      const rawTerms = [
        itemPage.title,
        itemPage.slug,
        itemPage.subtitle ?? "",
        ...(itemPage.keywords ?? []),
        ...(itemPage.aliases ?? []),
        ...(itemPage.components ?? []),
        group?.label ?? "",
      ];
      const spacedTerms = rawTerms.flatMap((term) => [
        term,
        term.replace(/([a-z0-9])([A-Z])/gu, "$1 $2").replace(/[-_]/gu, " "),
      ]);
      return {
        id: path,
        group: group?.label ?? "カタログ",
        label: itemPage.title,
        description:
          itemPage.components && itemPage.components.length > 1
            ? itemPage.components.join(", ")
            : itemPage.description,
        keywords: spacedTerms.join(" "),
        onSelect: () => {
          setRecentPaths((previous) =>
            [path, ...previous.filter((entry) => entry !== path)].slice(0, 5),
          );
          window.location.hash = path;
        },
      };
    });
  }, []);

  const header = (
    <header className="docs-header">
      <div className="docs-headerInner">
        {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- visible brand text is split across styled spans */}
        <a className="docs-brand" href="#/">
          <span aria-hidden="true" className="docs-brandMark">
            <span />
            <span />
            <span />
          </span>
          <span className="docs-brandText">
            <span className="docs-brandName">i484-ui</span>
            <span className="docs-brandMeta">Grain &amp; Dense Elasticity</span>
          </span>
        </a>

        <div className="docs-headerCenter">
          <button className="docs-searchTrigger" onClick={() => setSearchOpen(true)} type="button">
            <MagnifyingGlass aria-hidden="true" size={15} weight="bold" />
            <span>コンポーネントやガイドを検索...</span>
            <Kbd>⌘K</Kbd>
          </button>
        </div>

        <div className="docs-headerActions">
          <span className="docs-version">v{pkg.version}</span>
          <a
            className="docs-headerLink"
            href="https://github.com/i484-c/i484-ui"
            rel="noopener noreferrer"
            target="_blank"
          >
            <GithubLogo aria-hidden="true" size={15} weight="bold" />
            <span>GitHub</span>
          </a>

          <Popover
            align="end"
            className="docs-settingsPopover"
            title="テーマと表示設定"
            trigger={
              <Button size="sm" variant="ghost">
                <SlidersHorizontal aria-hidden="true" size={15} weight="bold" />
                <span>テーマ</span>
              </Button>
            }
          >
            <div className="docs-settingsPanel">
              <div className="docs-settingsBlock">
                <p className="docs-settingsLabel">土台テーマ</p>
                <SegmentedControl
                  ariaLabel="土台テーマ"
                  fullWidth
                  onValueChange={setTheme}
                  options={I484_THEMES.map((item) => ({ label: item.name, value: item.id }))}
                  value={theme}
                />
              </div>
              <div className="docs-settingsBlock">
                <p className="docs-settingsLabel">
                  和顔料
                  <span className="docs-settingsValue">
                    {I484_PALETTE.find((item) => item.id === accent)?.name ?? accent}
                    <span className="docs-settingsHex">{accent.toUpperCase()}</span>
                  </span>
                </p>
                <PigmentPicker layout="grid" />
              </div>
              <div className="docs-settingsBlock">
                <p className="docs-settingsLabel">色寄せ（シロップ濃度）</p>
                <SegmentedControl
                  ariaLabel="色寄せ濃度"
                  fullWidth
                  onValueChange={setTint}
                  options={TINT_OPTIONS}
                  value={tint}
                />
              </div>
              <div className="docs-settingsBlock">
                <p className="docs-settingsLabel">テキスト方向（RTL プレビュー）</p>
                <SegmentedControl
                  ariaLabel="テキスト方向"
                  onValueChange={(value) => setDir(value === "rtl" ? "rtl" : "ltr")}
                  options={[
                    { label: "LTR", value: "ltr" },
                    { label: "RTL", value: "rtl" },
                  ]}
                  value={dir === "rtl" ? "rtl" : "ltr"}
                />
              </div>
            </div>
          </Popover>

          <IconButton
            aria-label={theme === "dark" ? "ライトテーマに切り替える" : "ダークテーマに切り替える"}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            size="sm"
            variant="ghost"
          >
            {theme === "dark" ? (
              <Sun aria-hidden="true" size={16} weight="bold" />
            ) : (
              <Moon aria-hidden="true" size={16} weight="bold" />
            )}
          </IconButton>

          <IconButton
            aria-label="カタログナビゲーションを開く"
            className="docs-menuBtn"
            onClick={() => setMobileOpen(true)}
            size="sm"
            variant="ghost"
          >
            <List aria-hidden="true" size={17} weight="bold" />
          </IconButton>
        </div>
      </div>
    </header>
  );

  const sidebar = (
    <SidebarNav
      collapsed={collapsed}
      current={page}
      navQuery={navQuery}
      onNavigate={() => setMobileOpen(false)}
      onQueryChange={setNavQuery}
      onToggleGroup={(groupId) =>
        setCollapsed((previous) => ({ ...previous, [groupId]: !previous[groupId] }))
      }
    />
  );

  let mainContent: ReactNode;
  if (page) {
    mainContent = <PageView key={page.slug} next={next} page={page} prev={prev} />;
  } else if (route.home) {
    mainContent = (
      <div className="docs-content docs-contentHome">
        <HomePage />
      </div>
    );
  } else {
    mainContent = (
      <div className="docs-content">
        <NotFoundPage />
      </div>
    );
  }

  return (
    <I484Provider
      accent={accent}
      dir={dir}
      onAccentChange={(value) => {
        if (isI484AccentId(value)) {
          setAccent(value);
        }
      }}
      onThemeChange={setTheme}
      onTintChange={setTint}
      theme={theme}
      tint={tint}
    >
      <div className="docs-app">
        <a className="docs-skipLink" href="#main-content">
          本文へスキップ
        </a>
        {header}

        <div className="docs-layout">
          <aside aria-label="カタログナビゲーション" className="docs-sidebar">
            {sidebar}
          </aside>

          {mobileOpen ? (
            <>
              <button
                aria-label="ナビゲーションを閉じる"
                className="docs-mobileBackdrop"
                onClick={() => setMobileOpen(false)}
                type="button"
              />
              <dialog
                aria-label="カタログナビゲーション"
                aria-modal="true"
                className="docs-mobilePanel"
                open
              >
                <div className="docs-mobileHead">
                  <span className="docs-sidebarTitle">カタログ</span>
                  <IconButton
                    aria-label="閉じる"
                    autoFocus
                    className="docs-mobileClose"
                    onClick={() => setMobileOpen(false)}
                    size="sm"
                    variant="ghost"
                  >
                    <X aria-hidden="true" size={16} weight="bold" />
                  </IconButton>
                </div>
                {sidebar}
              </dialog>
            </>
          ) : null}

          <main
            className="docs-main"
            data-home={route.home ? "true" : undefined}
            data-with-toc={page && hasPageToc(page) ? "true" : "false"}
            id="main-content"
          >
            {mainContent}
            <SiteFooter />
          </main>
        </div>

        <CommandPalette
          enableShortcut
          items={searchItems}
          onOpenChange={setSearchOpen}
          open={searchOpen}
          placeholder="コンポーネントやガイドを検索..."
          recentIds={recentPaths}
        />
      </div>
    </I484Provider>
  );
}
