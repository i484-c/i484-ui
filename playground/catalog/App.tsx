import { CaretRight, Check, GithubLogo, List, MagnifyingGlass, X } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Popover } from "../../src/components/overlays.tsx";
import { I484Provider } from "../../src/components/provider.tsx";
import type { CommandItem } from "../../src/components/utilities.tsx";
import type { I484AccentId, I484ThemeId, I484TintStrength } from "../../src/tokens/palette.ts";
import { I484_PALETTE, I484_THEMES, isI484AccentId } from "../../src/tokens/palette.ts";
import { CATALOG_GROUPS, GROUP_MAP } from "./groups.ts";
import { HomePage } from "./HomePage.tsx";
import { PageView } from "./PageView.tsx";
import { ALL_PAGES, PAGES_BY_GROUP, findPage, loadPage, pagePath } from "./registry.ts";
import type { CatalogPage } from "./types.ts";

const loadCommandPalette = () => import("../../src/components/utilities.tsx");
const CommandPalette = lazy(() =>
  loadCommandPalette().then((module) => ({ default: module.CommandPalette })),
);

type PreviewDirection = "ltr" | "rtl";
type AccentChoice = "mono" | I484AccentId | `#${string}`;

const MONO_LIGHT = "#17181a";
const MONO_DARK = "#e8e8e8";

const TINT_OPTIONS: ReadonlyArray<{ label: string; value: I484TintStrength }> = [
  { label: "ミニマル", value: "minimal" },
  { label: "スタンダード", value: "standard" },
  { label: "ディープ", value: "deep" },
  { label: "色画用紙", value: "rich" },
  { label: "フル", value: "full" },
];

const EXTRA_SEARCH_TERMS: Record<string, readonly string[]> = {
  "#/foundations/colors": I484_PALETTE.flatMap((item) => [item.id, item.name, item.hex]),
};

const STORAGE_KEYS = {
  theme: "i484-catalog-v2-theme",
  accent: "i484-catalog-v2-accent",
  tint: "i484-catalog-v2-tint",
  direction: "i484-catalog-v2-direction",
  recent: "i484-catalog-v2-recent",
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
  return readStorage(STORAGE_KEYS.theme) === "dark" ? "dark" : "light";
}

function readInitialAccent(): AccentChoice {
  const stored = readStorage(STORAGE_KEYS.accent);
  if (!stored || stored === "mono") {
    return "mono";
  }
  if (isI484AccentId(stored)) {
    return stored;
  }
  if (/^#[0-9a-f]{6}$/iu.test(stored)) {
    return stored as `#${string}`;
  }
  return "mono";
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

const LEGACY_ROUTE_ALIASES: Readonly<Record<string, string>> = {
  "#/docs/installation": "#/docs/introduction",
  "#/docs/theming": "#/foundations/colors",
  "#/docs/i18n-rtl": "#/docs/introduction",
  "#/docs/accessibility": "#/docs/introduction",
  "#/docs/security": "#/docs/introduction",
  "#/guides/installation": "#/docs/introduction",
  "#/guides/theming": "#/foundations/colors",
  "#/guides/i18n-rtl": "#/docs/introduction",
  "#/guides/accessibility": "#/docs/introduction",
  "#/guides/security": "#/docs/introduction",
  "#/foundations/typography": "#/foundations/colors",
  "#/foundations/motion": "#/foundations/colors",
  "#/foundations/tokens": "#/foundations/colors",
};

function resolveRouteHash(hash: string): string | null {
  const normalized = normalizeRouteHash(hash);
  if (normalized === null) {
    return null;
  }
  const alias = LEGACY_ROUTE_ALIASES[normalized];
  if (alias && typeof window !== "undefined") {
    window.history.replaceState(null, "", alias);
    return alias;
  }
  return alias ?? normalized;
}

function useHashRoute() {
  const [routeHash, setRouteHash] = useState(() => {
    if (typeof window === "undefined") {
      return "";
    }
    return resolveRouteHash(window.location.hash) ?? "";
  });

  useEffect(() => {
    const handleHashChange = () => {
      const resolved = resolveRouteHash(window.location.hash);
      if (resolved !== null) {
        setRouteHash(resolved);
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

function sectionRank(section: string | undefined): number {
  if (section === "components") {
    return 0;
  }
  return section === "foundations" ? 1 : 2;
}

function getShortcutLabel(): string {
  if (typeof navigator === "undefined") {
    return "⌘K";
  }
  return /Mac|iPhone|iPad|iPod/u.test(navigator.platform) ? "⌘K" : "Ctrl K";
}

function focusCatalogMenuButton(): void {
  requestAnimationFrame(() => {
    document.querySelector<HTMLElement>('[aria-label="カタログナビゲーションを開く"]')?.focus();
  });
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

function SidebarNav({
  current,
  onNavigate,
  groupOpen,
  onToggleGroup,
}: {
  current?: CatalogPage;
  onNavigate?: () => void;
  groupOpen: Record<string, boolean>;
  onToggleGroup: (groupId: string) => void;
}) {
  const componentGroups = CATALOG_GROUPS.filter((group) => group.section === "components");
  const utilityPages = [
    ...(PAGES_BY_GROUP.get("docs") ?? []),
    ...(PAGES_BY_GROUP.get("foundations") ?? []),
  ];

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
      <nav aria-label="カタログナビゲーション" className="docs-nav">
        <ul className="docs-navUtility">{utilityPages.map(renderLink)}</ul>

        <p className="docs-navSectionTitle">コンポーネント</p>
        {componentGroups.map((group) => {
          const pages = PAGES_BY_GROUP.get(group.id) ?? [];
          if (pages.length === 0) {
            return null;
          }
          if (group.id === "signature") {
            const galleryPage = pages.find((page) => page.slug === "signature");
            if (!galleryPage) {
              return null;
            }
            const componentCount = pages.filter((page) => page.slug !== "signature").length;
            return (
              <div className="docs-navGroup" key={group.id}>
                <a
                  aria-current={
                    current?.group === "signature"
                      ? current.slug === "signature"
                        ? "page"
                        : "true"
                      : undefined
                  }
                  className="docs-navGroupLink"
                  href={pagePath(galleryPage)}
                  onClick={onNavigate}
                >
                  <span className="docs-navGroupTitle">{group.label}</span>
                  <span className="docs-navGroupMeta">
                    <span aria-hidden="true" className="docs-navCount">
                      {componentCount}
                    </span>
                    <span aria-hidden="true" className="docs-navArrow">
                      →
                    </span>
                  </span>
                </a>
              </div>
            );
          }
          const activeGroup = current ? GROUP_MAP.get(current.group)?.id === group.id : false;
          const expanded = groupOpen[group.id] ?? activeGroup;
          return (
            <div className="docs-navGroup" key={group.id}>
              <button
                aria-expanded={expanded}
                className="docs-navGroupToggle"
                onClick={() => onToggleGroup(group.id)}
                type="button"
              >
                <span className="docs-navGroupTitle">{group.label}</span>
                <span className="docs-navGroupMeta">
                  <span aria-hidden="true" className="docs-navCount">
                    {pages.length}
                  </span>
                  <CaretRight
                    aria-hidden="true"
                    className="docs-navCaret"
                    size={12}
                    weight="bold"
                  />
                </span>
              </button>
              {expanded ? <ul className="docs-navList">{pages.map(renderLink)}</ul> : null}
            </div>
          );
        })}
      </nav>
    </div>
  );
}

function NotFoundPage({ onSearch }: { onSearch: () => void }) {
  return (
    <div className="docs-notFound">
      <p className="docs-pageEyebrow">404</p>
      <h1 className="docs-pageTitle" tabIndex={-1}>
        ページが見つかりません
      </h1>
      <p className="docs-pageDesc">指定されたページはありません。</p>
      <div className="docs-ctaRow">
        <a className="docs-textLink" href="#/">
          ホーム
        </a>
        <button className="docs-textLink" onClick={onSearch} type="button">
          検索
        </button>
      </div>
    </div>
  );
}

function SiteFooter() {
  return (
    <footer className="docs-footer">
      <span>© 2025 i484-c</span>
      <span className="docs-footerMeta">MIT · Component Catalog</span>
      <a href="https://github.com/i484-c/i484-ui" rel="noopener noreferrer" target="_blank">
        GitHub
      </a>
      <a href="catalog-fonts/SourceHanSans-LICENSE.txt" rel="noopener noreferrer" target="_blank">
        Font License
      </a>
    </footer>
  );
}

export function CatalogApp() {
  const [theme, setTheme] = useState<I484ThemeId>(readInitialTheme);
  const [accent, setAccent] = useState<AccentChoice>(readInitialAccent);
  const [tint, setTint] = useState<I484TintStrength>(readInitialTint);
  const [previewDir, setPreviewDir] = useState<PreviewDirection>(readInitialDirection);
  const route = useHashRoute();
  const [groupOpen, setGroupOpen] = useState<Record<string, boolean>>({});
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchTriggerRef = useRef<HTMLButtonElement | null>(null);
  const searchReturnFocusRef = useRef<HTMLElement | null>(null);
  const [recentPaths, setRecentPaths] = useState<string[]>(readInitialRecentPaths);
  const [loadState, setLoadState] = useState<{
    error?: string;
    page?: CatalogPage;
    slug: string;
  } | null>(null);
  const mobileDialogRef = useRef<HTMLDialogElement | null>(null);
  const focusedRouteRef = useRef(route.routeHash);
  const scrolledRouteRef = useRef<string | null>(null);
  const scrollPositionsRef = useRef<Map<string, number>>(new Map());
  const currentRouteRef = useRef(route.routeHash);
  const historyNavRef = useRef(false);
  const pendingScrollRef = useRef<{ hash: string; top: number } | null>(null);
  const departureScrollRef = useRef<{ hash: string; y: number } | null>(null);

  const pageMeta = route.page;
  const page = pageMeta && loadState?.slug === pageMeta.slug ? loadState.page : undefined;
  const loadError =
    pageMeta && loadState?.slug === pageMeta.slug ? (loadState.error ?? null) : null;
  const pageIndex = pageMeta ? ALL_PAGES.findIndex((entry) => entry.slug === pageMeta.slug) : -1;
  const prev = pageIndex > 0 ? ALL_PAGES[pageIndex - 1] : undefined;
  const next =
    pageIndex >= 0 && pageIndex < ALL_PAGES.length - 1 ? ALL_PAGES[pageIndex + 1] : undefined;
  const shortcutLabel = getShortcutLabel();
  const selectedPigment = isI484AccentId(accent)
    ? I484_PALETTE.find((item) => item.id === accent)
    : undefined;
  const resolvedAccent = accent === "mono" ? (theme === "dark" ? MONO_DARK : MONO_LIGHT) : accent;
  const themeDotColor =
    accent === "mono" ? resolvedAccent : (selectedPigment?.hex ?? resolvedAccent);

  const openSearch = useCallback(() => {
    const active = document.activeElement;
    searchReturnFocusRef.current = active instanceof HTMLElement ? active : null;
    void loadCommandPalette();
    setSearchOpen(true);
  }, []);

  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    requestAnimationFrame(() => {
      const previous = searchReturnFocusRef.current;
      const fallback = searchTriggerRef.current;
      if (previous && previous.isConnected && previous !== document.body) {
        previous.focus();
      } else {
        fallback?.focus();
      }
    });
  }, []);

  const handleSearchOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        openSearch();
      } else {
        closeSearch();
      }
    },
    [closeSearch, openSearch],
  );

  useEffect(() => {
    const handleGlobalKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (searchOpen) {
          closeSearch();
        } else {
          openSearch();
        }
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, [closeSearch, openSearch, searchOpen]);

  const handleAccentChange = useCallback((value: string) => {
    if (value === MONO_LIGHT || value === MONO_DARK) {
      setAccent("mono");
      return;
    }
    if (isI484AccentId(value)) {
      setAccent(value);
      return;
    }
    if (/^#[0-9a-f]{6}$/iu.test(value)) {
      setAccent(value as `#${string}`);
    }
  }, []);

  const wrapPreview = useCallback(
    (content: ReactNode) => (
      <I484Provider
        accent={resolvedAccent}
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
    [handleAccentChange, previewDir, resolvedAccent, theme, tint],
  );

  useEffect(() => {
    const slug = route.page?.slug;
    if (!slug) {
      return;
    }
    let cancelled = false;
    void loadPage(slug)
      .then((loaded) => {
        if (cancelled) {
          return;
        }
        setLoadState(loaded ? { page: loaded, slug } : { error: "ページが見つかりません。", slug });
      })
      .catch(() => {
        if (!cancelled) {
          setLoadState({ error: "ページの読み込みに失敗しました。", slug });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [route.page]);

  useEffect(() => {
    const captureDeparture = () => {
      const y = window.scrollY;
      scrollPositionsRef.current.set(currentRouteRef.current, y);
      departureScrollRef.current = { hash: currentRouteRef.current, y };
    };
    const handleScroll = () => {
      scrollPositionsRef.current.set(currentRouteRef.current, window.scrollY);
    };
    const handlePopState = () => {
      historyNavRef.current = true;
      captureDeparture();
    };
    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest('a[href^="#/"]') && !event.defaultPrevented) {
        captureDeparture();
      }
    };
    window.history.scrollRestoration = "manual";
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("popstate", handlePopState);
    document.addEventListener("click", handleClick, true);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("popstate", handlePopState);
      document.removeEventListener("click", handleClick, true);
    };
  }, []);

  // Scroll to top (or restore on history navigation), move focus, and reveal the active sidebar link.
  useEffect(() => {
    document.documentElement.dataset.docsRoute = route.routeHash || "/";
    if (scrolledRouteRef.current !== route.routeHash) {
      scrolledRouteRef.current = route.routeHash;
      const departure = departureScrollRef.current;
      departureScrollRef.current = null;
      const previousScroll =
        departure?.hash === currentRouteRef.current ? departure.y : window.scrollY;
      scrollPositionsRef.current.set(currentRouteRef.current, previousScroll);
      currentRouteRef.current = route.routeHash;
      const activeLink = document.querySelector<HTMLElement>(
        ".docs-sidebar .docs-navLink[aria-current='page'], .docs-sidebar .docs-navGroupLink[aria-current='page']",
      );
      activeLink?.scrollIntoView({ block: "nearest" });
      const savedScroll = scrollPositionsRef.current.get(route.routeHash);
      const restore =
        savedScroll !== undefined &&
        (historyNavRef.current || route.routeHash === "#/components/signature");
      historyNavRef.current = false;
      pendingScrollRef.current = {
        hash: route.routeHash,
        top: restore ? (savedScroll ?? 0) : 0,
      };
    }
    const pendingScroll = pendingScrollRef.current;
    if (pendingScroll && pendingScroll.hash === route.routeHash && (!route.page || page)) {
      pendingScrollRef.current = null;
      const { hash, top } = pendingScroll;
      if (top <= 0) {
        window.scrollTo(0, 0);
      } else {
        let observer: ResizeObserver | null = null;
        let timer = 0;
        let stopped = false;
        const cleanup = () => {
          observer?.disconnect();
          window.clearTimeout(timer);
          window.removeEventListener("wheel", stop);
          window.removeEventListener("touchstart", stop);
          window.removeEventListener("keydown", stop);
        };
        const stop = () => {
          stopped = true;
          cleanup();
        };
        const apply = () => {
          if (stopped) {
            return;
          }
          if (window.location.hash !== hash) {
            stop();
            return;
          }
          if (document.documentElement.scrollHeight >= top + window.innerHeight || timer === 0) {
            window.scrollTo(0, top);
          }
          if (document.documentElement.scrollHeight >= top + window.innerHeight) {
            cleanup();
          }
        };
        window.addEventListener("wheel", stop, { passive: true, once: true });
        window.addEventListener("touchstart", stop, { passive: true, once: true });
        window.addEventListener("keydown", stop, { once: true });
        if (typeof ResizeObserver !== "undefined") {
          observer = new ResizeObserver(apply);
          observer.observe(document.body);
        }
        timer = window.setTimeout(() => {
          timer = 0;
          apply();
          cleanup();
        }, 3000);
        apply();
      }
    }
    if (route.page) {
      document.title = `${route.page.title} — i484-ui`;
    } else if (route.invalid) {
      document.title = "ページが見つかりません — i484-ui";
    } else {
      document.title = "i484-ui — Component Catalog";
    }
    if (route.page && !page) {
      return;
    }
    if (focusedRouteRef.current !== route.routeHash) {
      const heading = document.querySelector<HTMLElement>(".docs-homeTitle, .docs-pageTitle");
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
      departureScrollRef.current = {
        hash: currentRouteRef.current,
        y: window.scrollY,
      };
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
        ...(isComponentPage && !(itemPage.group === "signature" && itemPage.slug === "signature")
          ? (itemPage.components ?? [])
          : []),
        ...(EXTRA_SEARCH_TERMS[path] ?? []),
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
        description: itemPage.subtitle ?? "",
        keywords: spacedTerms.join(" "),
        onSelect: () => {
          scrollPositionsRef.current.set(currentRouteRef.current, window.scrollY);
          departureScrollRef.current = {
            hash: currentRouteRef.current,
            y: window.scrollY,
          };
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

  const sidebar = (
    <SidebarNav
      current={pageMeta}
      groupOpen={groupOpen}
      onNavigate={() => setMobileOpen(false)}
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
            <span className="docs-brandMeta">catalog</span>
          </span>
        </a>

        <div className="docs-headerCenter">
          <button
            className="docs-searchTrigger"
            onClick={openSearch}
            onFocus={() => void loadCommandPalette()}
            onPointerEnter={() => void loadCommandPalette()}
            ref={searchTriggerRef}
            type="button"
          >
            <MagnifyingGlass aria-hidden="true" size={15} weight="bold" />
            <span className="docs-searchLabel">コンポーネントを検索...</span>
            <span className="docs-searchShort">検索</span>
            <span className="docs-searchKbd">{shortcutLabel}</span>
          </button>
        </div>

        <div className="docs-headerActions">
          <Popover
            align="end"
            className="docs-settingsPopover"
            key={route.routeHash}
            title="テーマ"
            trigger={
              <button aria-label="テーマ" className="docs-iconBtn docs-themeTrigger" type="button">
                <span
                  aria-hidden="true"
                  className="docs-themeDot"
                  style={{ backgroundColor: themeDotColor }}
                />
                <span className="docs-themeLabel">テーマ</span>
              </button>
            }
          >
            <div className="docs-settingsPanel">
              <div className="docs-settingsBlock">
                <p className="docs-settingsLabel">ベース</p>
                <fieldset aria-label="ベーステーマ" className="docs-seg">
                  {I484_THEMES.map((item) => (
                    <button
                      aria-pressed={theme === item.id}
                      className="docs-segBtn"
                      key={item.id}
                      onClick={() => setTheme(item.id)}
                      type="button"
                    >
                      {item.name}
                    </button>
                  ))}
                </fieldset>
              </div>

              <div className="docs-settingsBlock">
                <div className="docs-settingsHead">
                  <p className="docs-settingsLabel">カラー</p>
                  <span className="docs-settingsValue">
                    {accent === "mono"
                      ? "モノクロ"
                      : selectedPigment
                        ? selectedPigment.name
                        : accent}
                  </span>
                </div>
                <fieldset aria-label="アクセントカラー" className="docs-swatchGrid">
                  <button
                    aria-label="モノクロ"
                    aria-pressed={accent === "mono"}
                    className="docs-swatch docs-swatchMono"
                    onClick={() => setAccent("mono")}
                    title="モノクロ"
                    type="button"
                  >
                    {accent === "mono" ? (
                      <Check aria-hidden="true" size={12} weight="bold" />
                    ) : null}
                  </button>
                  {I484_PALETTE.map((swatch) => {
                    const active = accent === swatch.id;
                    return (
                      <button
                        aria-label={`${swatch.name}（${swatch.hex}）`}
                        aria-pressed={active}
                        className="docs-swatch"
                        key={swatch.id}
                        onClick={() => setAccent(swatch.id)}
                        style={{ backgroundColor: swatch.hex, color: swatch.ink }}
                        title={`${swatch.name} ${swatch.hex}`}
                        type="button"
                      >
                        {active ? <Check aria-hidden="true" size={12} weight="bold" /> : null}
                      </button>
                    );
                  })}
                </fieldset>
              </div>

              <div className="docs-settingsBlock">
                <p className="docs-settingsLabel">濃度</p>
                <fieldset aria-label="シロップ濃度" className="docs-tintGrid">
                  {TINT_OPTIONS.map((option) => (
                    <button
                      aria-pressed={tint === option.value}
                      className="docs-chipBtn"
                      key={option.value}
                      onClick={() => setTint(option.value)}
                      type="button"
                    >
                      {option.label}
                    </button>
                  ))}
                </fieldset>
              </div>

              <div className="docs-settingsBlock">
                <p className="docs-settingsLabel">デモの方向</p>
                <fieldset aria-label="デモの方向" className="docs-seg">
                  <button
                    aria-pressed={previewDir === "ltr"}
                    className="docs-segBtn"
                    onClick={() => setPreviewDir("ltr")}
                    type="button"
                  >
                    LTR
                  </button>
                  <button
                    aria-pressed={previewDir === "rtl"}
                    className="docs-segBtn"
                    onClick={() => setPreviewDir("rtl")}
                    type="button"
                  >
                    RTL
                  </button>
                </fieldset>
              </div>
            </div>
          </Popover>

          <a
            aria-label="GitHub"
            className="docs-iconBtn"
            href="https://github.com/i484-c/i484-ui"
            rel="noopener noreferrer"
            target="_blank"
          >
            <GithubLogo aria-hidden="true" size={17} weight="bold" />
          </a>

          <button
            aria-label="カタログナビゲーションを開く"
            className="docs-iconBtn docs-menuBtn"
            onClick={() => setMobileOpen(true)}
            type="button"
          >
            <List aria-hidden="true" size={18} weight="bold" />
          </button>
        </div>
      </div>
    </header>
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
        {loadError ? (
          <div className="docs-loadError" role="alert">
            <p>{loadError}</p>
            <button
              className="docs-textLink"
              onClick={() => window.location.reload()}
              type="button"
            >
              再試行
            </button>
          </div>
        ) : (
          <output aria-live="polite" className="docs-loading">
            読み込み中…
          </output>
        )}
      </div>
    );
  } else if (route.home) {
    mainContent = <HomePage />;
  } else {
    mainContent = (
      <div className="docs-content">
        <NotFoundPage onSearch={() => setSearchOpen(true)} />
      </div>
    );
  }

  return (
    <I484Provider
      accent={resolvedAccent}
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
                <span className="docs-brandName">i484-ui</span>
                <button
                  aria-label="閉じる"
                  autoFocus
                  className="docs-iconBtn"
                  onClick={dismissMobileNav}
                  type="button"
                >
                  <X aria-hidden="true" size={17} weight="bold" />
                </button>
              </div>
              {sidebar}
            </dialog>
          ) : null}

          <main className="docs-main" id="main-content" tabIndex={-1}>
            {mainContent}
            <SiteFooter />
          </main>
        </div>

        {searchOpen ? (
          <Suspense fallback={null}>
            <CommandPalette
              enableShortcut={false}
              items={searchItems}
              onOpenChange={handleSearchOpenChange}
              open={searchOpen}
              placeholder="コンポーネントを検索..."
              recentIds={recentPaths}
            />
          </Suspense>
        ) : null}
      </div>
    </I484Provider>
  );
}
