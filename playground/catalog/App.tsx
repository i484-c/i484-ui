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
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import pkg from "../../package.json";
import { Button, IconButton } from "../../src/components/button.tsx";
import { Popover } from "../../src/components/overlays.tsx";
import type { I484AccentValue } from "../../src/components/provider.tsx";
import { I484Provider } from "../../src/components/provider.tsx";
import { SegmentedControl } from "../../src/components/segmented-control.tsx";
import { PigmentPicker } from "../../src/components/theme-controls.tsx";
import type { CommandItem } from "../../src/components/utilities.tsx";
import { CommandPalette, Kbd } from "../../src/components/utilities.tsx";
import type { I484AccentId, I484ThemeId, I484TintStrength } from "../../src/tokens/palette.ts";
import { I484_PALETTE, I484_THEMES, isI484AccentId } from "../../src/tokens/palette.ts";
import { CATALOG_GROUPS, GROUP_MAP } from "./groups.ts";
import { HomePage } from "./HomePage.tsx";
import { PageView } from "./PageView.tsx";
import { ALL_PAGES, PAGES_BY_GROUP, findPage, loadPage, pagePath } from "./registry.ts";
import type { CatalogGroupDef, CatalogPage } from "./types.ts";

type PreviewDirection = "ltr" | "rtl";

const TINT_OPTIONS: ReadonlyArray<{ label: string; value: I484TintStrength }> = [
  { label: "ミニマル", value: "minimal" },
  { label: "スタンダード", value: "standard" },
  { label: "ディープ", value: "deep" },
  { label: "色画用紙", value: "rich" },
  { label: "フル", value: "full" },
];

const EXTRA_SEARCH_TERMS: Record<string, readonly string[]> = {
  "#/components/data-grid": ["データグリッド", "data table", "datagrid"],
  "#/components/transfer": ["トランスファー", "転送"],
  "#/foundations/colors": I484_PALETTE.flatMap((item) => [item.id, item.name, item.hex]),
};

const STORAGE_KEYS = {
  theme: "i484-catalog-theme",
  accent: "i484-catalog-accent",
  tint: "i484-catalog-tint",
  direction: "i484-catalog-direction",
  recent: "i484-catalog-recent",
} as const;

const TINTS: readonly I484TintStrength[] = ["minimal", "standard", "deep", "rich", "full"];

function readStorage(key: string): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function readInitialTheme(): I484ThemeId {
  const stored = readStorage(STORAGE_KEYS.theme);
  return stored === "dark" ? "dark" : "light";
}

function readInitialAccent(): I484AccentId {
  const stored = readStorage(STORAGE_KEYS.accent);
  return stored && isI484AccentId(stored) ? stored : "ai";
}

function readInitialTint(): I484TintStrength {
  const stored = readStorage(STORAGE_KEYS.tint);
  return stored && (TINTS as readonly string[]).includes(stored)
    ? (stored as I484TintStrength)
    : "standard";
}

function readInitialDirection(): PreviewDirection {
  return readStorage(STORAGE_KEYS.direction) === "rtl" ? "rtl" : "ltr";
}

function readInitialRecentPaths(): string[] {
  const stored = readStorage(STORAGE_KEYS.recent);
  if (!stored) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .filter((entry): entry is string => typeof entry === "string" && entry.startsWith("#/"))
      .slice(0, 5);
  } catch {
    return [];
  }
}

function normalizeRouteHash(hash: string): string | null {
  if (hash === "" || hash === "#" || hash === "#/") {
    return "";
  }
  // Only `#/...` hashes are catalog routes; plain fragment links stay in-page.
  return hash.startsWith("#/") ? hash : null;
}

function parseRouteHash(routeHash: string): { section: string; slug: string } | null {
  if (!routeHash) {
    return null;
  }
  const cleaned = routeHash.replace(/^#\/?/u, "").replace(/\/+$/u, "").replace(/\?.*$/u, "");
  if (!cleaned) {
    return null;
  }
  const [section = "", ...rest] = cleaned.split("/");
  return { section, slug: rest.join("/") };
}

function useHashRoute() {
  const [routeHash, setRouteHash] = useState(() => {
    if (typeof window === "undefined") {
      return "";
    }
    return normalizeRouteHash(window.location.hash) ?? "";
  });

  useEffect(() => {
    const handleHashChange = () => {
      const normalized = normalizeRouteHash(window.location.hash);
      if (normalized !== null) {
        setRouteHash(normalized);
      }
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const parsed = parseRouteHash(routeHash);
  const page = parsed ? findPage(parsed.section, parsed.slug) : undefined;
  return {
    routeHash,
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

function sectionRank(section: string | undefined): number {
  if (section === "components") {
    return 0;
  }
  if (section === "foundations") {
    return 1;
  }
  return 2;
}

const DIALOG_FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function getDialogFocusableElements(dialog: HTMLDialogElement): HTMLElement[] {
  return Array.from(dialog.querySelectorAll<HTMLElement>(DIALOG_FOCUSABLE_SELECTOR)).filter(
    (element) =>
      element.tabIndex >= 0 &&
      !element.hasAttribute("hidden") &&
      element.getClientRects().length > 0,
  );
}

function focusCatalogMenuButton(): void {
  requestAnimationFrame(() => {
    document.querySelector<HTMLElement>('[aria-label="カタログナビゲーションを開く"]')?.focus();
  });
}

function getShortcutLabel(): string {
  if (typeof navigator === "undefined") {
    return "⌘K";
  }
  return /Mac|iPhone|iPad|iPod/u.test(navigator.platform) ? "⌘K" : "Ctrl K";
}

function SidebarNav({
  current,
  navQuery,
  onQueryChange,
  onNavigate,
  groupOpen,
  onToggleGroup,
}: {
  current?: CatalogPage;
  navQuery: string;
  onQueryChange: (value: string) => void;
  onNavigate?: () => void;
  groupOpen: Record<string, boolean>;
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
              const activeGroup = current ? GROUP_MAP.get(current.group)?.id === group.id : false;
              const expanded = query ? true : (groupOpen[group.id] ?? activeGroup);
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
                      <span className="docs-navCount">{pages.length}</span>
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

function NotFoundPage({ onSearch }: { onSearch: () => void }) {
  return (
    <div className="docs-notFound">
      <p className="docs-heroEyebrow">404</p>
      <h1 className="docs-pageTitle" tabIndex={-1}>
        ページが見つかりません
      </h1>
      <p className="docs-pageDesc" style={{ marginInline: "auto" }}>
        指定されたページは存在しないか、URL が変更された可能性があります。
      </p>
      <div className="docs-ctaRow" style={{ justifyContent: "center", marginTop: 24 }}>
        <a className="docs-ctaPrimary" href="#/">
          ホームへ戻る
        </a>
        <Button onClick={onSearch} size="md" variant="secondary">
          カタログを検索
        </Button>
        <a className="docs-ctaSecondary" href="#/docs/introduction">
          ガイドを読む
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
  const [theme, setTheme] = useState<I484ThemeId>(readInitialTheme);
  const [accent, setAccent] = useState<I484AccentId>(readInitialAccent);
  const [tint, setTint] = useState<I484TintStrength>(readInitialTint);
  const [previewDir, setPreviewDir] = useState<PreviewDirection>(readInitialDirection);
  const route = useHashRoute();
  const [navQuery, setNavQuery] = useState("");
  const [groupOpen, setGroupOpen] = useState<Record<string, boolean>>({});
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [recentPaths, setRecentPaths] = useState<string[]>(readInitialRecentPaths);
  const [loadedPage, setLoadedPage] = useState<CatalogPage | undefined>(undefined);
  const mobileDialogRef = useRef<HTMLDialogElement | null>(null);
  const focusedRouteRef = useRef(route.routeHash);
  const scrolledRouteRef = useRef<string | null>(null);

  const pageMeta = route.page;
  const page = pageMeta && loadedPage?.slug === pageMeta.slug ? loadedPage : undefined;
  const pageIndex = pageMeta ? ALL_PAGES.findIndex((entry) => entry.slug === pageMeta.slug) : -1;
  const prev = pageIndex > 0 ? ALL_PAGES[pageIndex - 1] : undefined;
  const next =
    pageIndex >= 0 && pageIndex < ALL_PAGES.length - 1 ? ALL_PAGES[pageIndex + 1] : undefined;
  const shortcutLabel = getShortcutLabel();
  const selectedPigment = I484_PALETTE.find((item) => item.id === accent);

  const handleAccentChange = useCallback((value: I484AccentValue) => {
    if (isI484AccentId(value)) {
      setAccent(value);
    }
  }, []);

  const wrapPreview = useCallback(
    (content: ReactNode) => (
      <I484Provider
        accent={accent}
        className="docs-previewScope"
        dir={previewDir}
        onAccentChange={handleAccentChange}
        onThemeChange={setTheme}
        onTintChange={setTint}
        printMode="paper-safe"
        syncDocument={false}
        theme={theme}
        tint={tint}
      >
        {content}
      </I484Provider>
    ),
    [accent, handleAccentChange, previewDir, theme, tint],
  );

  useEffect(() => {
    const slug = route.page?.slug;
    if (!slug) {
      return;
    }
    let cancelled = false;
    void loadPage(slug).then((loaded) => {
      if (!cancelled && loaded) {
        setLoadedPage(loaded);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [route.page]);

  // Scroll to top, move focus to the new page heading, and reveal the active sidebar link.
  useEffect(() => {
    document.documentElement.dataset.docsRoute = route.routeHash || "/";
    if (scrolledRouteRef.current !== route.routeHash) {
      scrolledRouteRef.current = route.routeHash;
      const activeLink = document.querySelector<HTMLElement>(
        ".docs-sidebar .docs-navLink[aria-current='page']",
      );
      activeLink?.scrollIntoView({ block: "nearest" });
      window.scrollTo(0, 0);
    }
    if (route.page) {
      document.title = `${route.page.title} — i484-ui Catalog`;
    } else if (route.invalid) {
      document.title = "ページが見つかりません — i484-ui";
    } else {
      document.title = "i484-ui — Component Catalog & Design Tokens";
    }
    if (route.page && !page) {
      return;
    }
    if (focusedRouteRef.current !== route.routeHash) {
      const heading = document.querySelector<HTMLElement>(".docs-heroTitle, .docs-pageTitle");
      if (heading) {
        focusedRouteRef.current = route.routeHash;
        heading.focus({ preventScroll: true });
      }
    }
  }, [route.routeHash, route.page, route.invalid, page]);

  // Close transient shell UI and reopen the target component group on hash navigation.
  useEffect(() => {
    const handleHashChange = () => {
      const normalized = normalizeRouteHash(window.location.hash);
      if (normalized === null) {
        return;
      }
      setMobileOpen(false);
      setSearchOpen(false);
      const parsed = parseRouteHash(normalized);
      const nextPage = parsed ? findPage(parsed.section, parsed.slug) : undefined;
      const group = nextPage ? GROUP_MAP.get(nextPage.group) : undefined;
      if (group?.section === "components") {
        setGroupOpen((previous) => {
          if (!(group.id in previous)) {
            return previous;
          }
          const nextState = { ...previous };
          delete nextState[group.id];
          return nextState;
        });
      }
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const dialog = mobileDialogRef.current;
    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target === dialog) {
        setMobileOpen(false);
        focusCatalogMenuButton();
      }
    };
    const handleDialogKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !dialog) {
        return;
      }
      const focusable = getDialogFocusableElements(dialog);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) {
        return;
      }
      const active = document.activeElement;
      const inside = active instanceof Node && dialog.contains(active);
      if (event.shiftKey) {
        if (!inside || active === first) {
          event.preventDefault();
          last.focus();
        }
      } else if (!inside || active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    dialog?.addEventListener("click", handleBackdropClick);
    document.addEventListener("keydown", handleDialogKeyDown);
    if (dialog && typeof dialog.showModal === "function" && !dialog.open) {
      dialog.showModal();
    }
    return () => {
      document.body.style.overflow = previousOverflow;
      dialog?.removeEventListener("click", handleBackdropClick);
      document.removeEventListener("keydown", handleDialogKeyDown);
      if (dialog?.open && typeof dialog.close === "function") {
        dialog.close();
      }
    };
  }, [mobileOpen]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, theme);
      window.localStorage.setItem(STORAGE_KEYS.accent, accent);
      window.localStorage.setItem(STORAGE_KEYS.tint, tint);
      window.localStorage.setItem(STORAGE_KEYS.direction, previewDir);
      window.localStorage.setItem(STORAGE_KEYS.recent, JSON.stringify(recentPaths));
    } catch {
      // Storage can be disabled (private mode / sandbox); persistence is best-effort.
    }
  }, [theme, accent, tint, previewDir, recentPaths]);

  const searchItems = useMemo<CommandItem[]>(() => {
    const orderedPages = [...ALL_PAGES].toSorted(
      (a, b) =>
        sectionRank(GROUP_MAP.get(a.group)?.section) - sectionRank(GROUP_MAP.get(b.group)?.section),
    );
    return orderedPages.map((itemPage) => {
      const group = GROUP_MAP.get(itemPage.group);
      const path = pagePath(itemPage);
      const isComponentPage = group?.section === "components";
      const rawTerms = [
        itemPage.title,
        itemPage.slug,
        itemPage.subtitle ?? "",
        ...(itemPage.keywords ?? []),
        ...(itemPage.aliases ?? []),
        ...(isComponentPage ? (itemPage.components ?? []) : []),
        ...(EXTRA_SEARCH_TERMS[path] ?? []),
        group?.label ?? "",
      ];
      const spacedTerms = rawTerms.flatMap((term) => [
        term,
        term.replace(/([a-z0-9])([A-Z])/gu, "$1 $2").replace(/[-_]/gu, " "),
      ]);
      const description =
        isComponentPage && itemPage.components && itemPage.components.length > 1
          ? itemPage.components.join(", ")
          : itemPage.description;
      return {
        id: path,
        group: group?.label ?? "カタログ",
        label: itemPage.title,
        description,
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

  const dismissMobileNav = () => {
    setMobileOpen(false);
    focusCatalogMenuButton();
  };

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
            <span className="docs-searchLabel">コンポーネントやガイドを検索...</span>
            <span className="docs-searchShort">検索</span>
            <Kbd>{shortcutLabel}</Kbd>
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
            key={route.routeHash}
            title="テーマと表示設定"
            trigger={
              <Button className="docs-settingsTrigger" size="sm" variant="ghost">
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
                    {selectedPigment?.name ?? accent}
                    <span className="docs-settingsHex">{selectedPigment?.hex ?? accent}</span>
                  </span>
                </p>
                <PigmentPicker layout="grid" />
              </div>
              <div className="docs-settingsBlock">
                <fieldset aria-label="色寄せ濃度" className="docs-tintFieldset">
                  <legend className="docs-settingsLabel">色寄せ（シロップ濃度）</legend>
                  <div className="docs-tintChoices">
                    {TINT_OPTIONS.map((option) => (
                      <Button
                        aria-pressed={tint === option.value}
                        key={option.value}
                        onClick={() => setTint(option.value)}
                        size="sm"
                        variant={tint === option.value ? "primary" : "secondary"}
                      >
                        {option.label}
                      </Button>
                    ))}
                  </div>
                </fieldset>
              </div>
              <div className="docs-settingsBlock">
                <p className="docs-settingsLabel">コンポーネントの方向（RTL プレビュー）</p>
                <SegmentedControl
                  ariaLabel="コンポーネントプレビューのテキスト方向"
                  onValueChange={(value) => setPreviewDir(value === "rtl" ? "rtl" : "ltr")}
                  options={[
                    { label: "LTR", value: "ltr" },
                    { label: "RTL", value: "rtl" },
                  ]}
                  value={previewDir}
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
      current={pageMeta}
      groupOpen={groupOpen}
      navQuery={navQuery}
      onNavigate={() => setMobileOpen(false)}
      onQueryChange={setNavQuery}
      onToggleGroup={(groupId) =>
        setGroupOpen((previous) => ({
          ...previous,
          [groupId]: !(
            previous[groupId] ?? Boolean(pageMeta && GROUP_MAP.get(pageMeta.group)?.id === groupId)
          ),
        }))
      }
    />
  );

  let mainContent: ReactNode;
  if (page) {
    mainContent = (
      <PageView
        key={page.slug}
        next={next}
        page={page}
        prev={prev}
        previewDir={previewDir}
        wrapPreview={wrapPreview}
      />
    );
  } else if (pageMeta) {
    mainContent = (
      <div className="docs-content">
        <output aria-live="polite" className="docs-loading">
          ページを読み込み中…
        </output>
      </div>
    );
  } else if (route.home) {
    mainContent = (
      <div className="docs-content docs-contentHome">
        <HomePage />
      </div>
    );
  } else {
    mainContent = (
      <div className="docs-content">
        <NotFoundPage onSearch={() => setSearchOpen(true)} />
      </div>
    );
  }

  return (
    <I484Provider
      accent={accent}
      onAccentChange={handleAccentChange}
      onThemeChange={setTheme}
      onTintChange={setTint}
      printMode="paper-safe"
      theme={theme}
      tint={tint}
    >
      <div className="docs-app">
        <a
          className="docs-skipLink"
          href="#main-content"
          onClick={(event) => {
            event.preventDefault();
            const main = document.getElementById("main-content");
            if (main) {
              main.focus();
              main.scrollIntoView({ block: "start" });
            }
          }}
        >
          本文へスキップ
        </a>
        {header}

        <div className="docs-layout">
          <aside aria-label="カタログナビゲーション" className="docs-sidebar">
            {sidebar}
          </aside>

          {mobileOpen ? (
            <dialog
              aria-label="カタログナビゲーション"
              className="docs-mobilePanel"
              onCancel={(event) => {
                event.preventDefault();
                dismissMobileNav();
              }}
              onClose={() => setMobileOpen(false)}
              ref={mobileDialogRef}
            >
              <div className="docs-mobileHead">
                <span className="docs-sidebarTitle">カタログ</span>
                <IconButton
                  aria-label="閉じる"
                  autoFocus
                  className="docs-mobileClose"
                  onClick={dismissMobileNav}
                  size="sm"
                  variant="ghost"
                >
                  <X aria-hidden="true" size={16} weight="bold" />
                </IconButton>
              </div>
              {sidebar}
            </dialog>
          ) : null}

          <main
            className="docs-main"
            data-home={route.home ? "true" : undefined}
            data-with-toc={pageMeta?.hasToc ? "true" : "false"}
            id="main-content"
            tabIndex={-1}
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
