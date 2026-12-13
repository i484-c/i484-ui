import {
  ArrowLeft,
  ArrowRight,
  CaretDown,
  Code,
  DotsThree,
  MagnifyingGlass,
  Plus,
  Shuffle,
  SlidersHorizontal,
} from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  I484AccentId,
  I484AccentValue,
  I484ThemeId,
  I484TintStrength,
  StatusButtonState,
} from "../src/index.ts";
import {
  Accordion,
  Alert,
  AlertDialog,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Card,
  CardBand,
  CardBody,
  CardDeck,
  CardFooter,
  CardSkeleton,
  CardSpecFooter,
  Checkbox,
  Combobox,
  CommandPalette,
  CopyButton,
  Dialog,
  Drawer,
  EmptyState,
  Field,
  FileDropzone,
  FilterChip,
  getRelativeLuminance,
  I484_PALETTE,
  I484_THEMES,
  I484Provider,
  IconButton,
  IndexRail,
  Input,
  isI484AccentId,
  Kbd,
  Menu,
  NumberInput,
  Pagination,
  Popover,
  Progress,
  RadioGroup,
  ScrollArea,
  SearchInput,
  SectionHeader,
  Select,
  Separator,
  Skeleton,
  Slider,
  SpecList,
  StatusButton,
  Switch,
  Table,
  Tabs,
  Textarea,
  ThemeBar,
  ThemeControls,
  ToastBanner,
  ToastProvider,
  ToggleGroup,
  Tooltip,
  useI484Theme,
  useToast,
} from "../src/index.ts";
import styles from "./app.module.css";
import {
  ART_DECK_SEED,
  MotionLabSection,
  PrintTokensView,
  ThemeBarSection,
  TrilogyShowcaseSection,
} from "./expansion-sections.tsx";
import { MotionCatalogSection } from "./motion-catalog.tsx";
import { PrototypeSection } from "./prototype-section.tsx";

type PlaygroundTab =
  | "prototype"
  | "motion-catalog"
  | "showcase"
  | "motion"
  | "components"
  | "tokens";

const PLAYGROUND_TABS = [
  {
    id: "prototype",
    code: "00",
    label: "粒立ち試作",
    accent: "seiji" as const,
  },
  {
    id: "motion-catalog",
    code: "01",
    label: "モーション辞典",
    accent: "enji" as const,
  },
  { id: "showcase", code: "02", label: "Showcase", accent: "ai" as const },
  { id: "motion", code: "03", label: "Motion Lab", accent: "shu" as const },
  {
    id: "components",
    code: "04",
    label: "Components",
    accent: "fukamidori" as const,
  },
  {
    id: "tokens",
    code: "05",
    label: "Print & Tokens",
    accent: "kaki" as const,
  },
] as const;

function readInitialTab(): PlaygroundTab {
  if (typeof window === "undefined") {
    return "prototype";
  }
  const param = new URLSearchParams(window.location.search).get("tab");
  if (
    param === "prototype" ||
    param === "motion-catalog" ||
    param === "showcase" ||
    param === "motion" ||
    param === "components" ||
    param === "tokens"
  ) {
    return param;
  }
  return "prototype";
}

const DECK_ITEMS: Array<{
  accent: I484AccentId;
  code: string;
  date: string;
  desc: string;
  genre: string;
  index: string;
  meta: string;
  title: string;
}> = [
  {
    index: "01",
    code: "ART-01",
    date: "2026.11.28",
    genre: "記事",
    accent: "fukamidori",
    title: "余白と比率だけで情報の優先度を伝える設計",
    desc: "同じ規格・同じ定位置のまま、色だけでジャンルを直感的に伝える設計ノート。",
    meta: "12 件",
  },
  {
    index: "02",
    code: "WRK-02",
    date: "2026.11.24",
    genre: "制作",
    accent: "shu",
    title: "i484-ui コンポーネント基盤 v0.1",
    desc: "Webアプリ・コンポーネント基盤・ツールの実装記録と検証メモ。",
    meta: "08 件",
  },
  {
    index: "03",
    code: "RSC-03",
    date: "2026.11.20",
    genre: "リサーチ",
    accent: "ai",
    title: "モダニズム建築と日用品の規格美",
    desc: "Standard Products の棚や建築図面に共通する「定位置のルール性」の観察メモ。",
    meta: "42 件",
  },
  {
    index: "04",
    code: "IDA-04",
    date: "2026.11.16",
    genre: "アイデア",
    accent: "oudo",
    title: "カードデッキ型ナビゲーションの試作メモ",
    desc: "同じ規格のカードを色ごとに並列展開し、一目でジャンルを判別する実験案。",
    meta: "19 件",
  },
  {
    index: "05",
    code: "FAV-05",
    date: "2026.11.11",
    genre: "好きなもの",
    accent: "enji",
    title: "日常的に使って気持ちいい道具と本棚",
    desc: "手触り・比率・過度な主張のなさで選んだ文房具、建築写真集、ガジェットの記録。",
    meta: "15 件",
  },
  {
    index: "06",
    code: "DOC-06",
    date: "2026.11.04",
    genre: "設計メモ",
    accent: "seiji",
    title: "OKLCH color-mix() による色寄せ定数表",
    desc: "ライト・ペーパー・ダークの3土台で視認性を保ちながら色相を馴染ませる計算式。",
    meta: "06 件",
  },
];

const INITIAL_CHIPS: Array<{
  accent: I484AccentId;
  count: number;
  id: string;
  label: string;
}> = [
  { id: "ui", label: "UI設計", accent: "ai", count: 18 },
  { id: "type", label: "タイポ", accent: "fukamidori", count: 9 },
  { id: "motion", label: "モーション", accent: "shu", count: 12 },
  { id: "book", label: "建築書", accent: "oudo", count: 6 },
];

const HEX_COLOR_RE = /^#[\da-fA-F]{6}$/u;

function isThemeId(value: string | null): value is I484ThemeId {
  return value === "light" || value === "dark";
}

function isTintStrength(value: string | null): value is I484TintStrength {
  return value === "minimal" || value === "standard" || value === "deep";
}

function readInitialQueryParams(): {
  accent: I484AccentValue;
  theme: I484ThemeId;
  tint: I484TintStrength;
} {
  if (typeof window === "undefined") {
    return { theme: "light", accent: "ai", tint: "standard" };
  }
  const params = new URLSearchParams(window.location.search);
  const rawTheme = params.get("theme");
  const rawAccent = params.get("accent");
  const rawTint = params.get("tint");

  let accent: I484AccentValue = "ai";
  if (rawAccent && isI484AccentId(rawAccent)) {
    accent = rawAccent;
  } else if (rawAccent && HEX_COLOR_RE.test(rawAccent)) {
    accent = rawAccent as `#${string}`;
  }

  return {
    theme: isThemeId(rawTheme) ? rawTheme : "light",
    accent,
    tint: isTintStrength(rawTint) ? rawTint : "standard",
  };
}

function resolveAccentMeta(accent: I484AccentValue) {
  const isPreset = isI484AccentId(accent);
  const def = isPreset
    ? (I484_PALETTE.find((item) => item.id === accent) ?? I484_PALETTE[0])
    : null;
  const hex = def ? def.hex : accent;
  const label = def ? def.name : `カスタム (${accent.toUpperCase()})`;
  const luminance = getRelativeLuminance(hex);
  const isHighLightness = luminance >= 0.55;
  const computedInk = luminance >= 0.197 ? "#161616" : "#FFFFFF";
  return {
    computedInk,
    def,
    hex,
    isHighLightness,
    isPreset,
    label,
    luminance,
  };
}

interface ThemeExportDrawerProps {
  accent: I484AccentValue;
  onNotify: (msg: string) => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  theme: I484ThemeId;
  tint: I484TintStrength;
}

function ThemeExportDrawer({
  accent,
  onNotify,
  onOpenChange,
  open,
  theme,
  tint,
}: ThemeExportDrawerProps) {
  const meta = resolveAccentMeta(accent);
  const themeDef = I484_THEMES.find((item) => item.id === theme);
  const htmlSnippet = meta.isPreset
    ? `<html data-i484-theme="${theme}" data-i484-accent="${accent}" data-i484-tint="${tint}">`
    : `<html data-i484-theme="${theme}" data-i484-tint="${tint}" style="--i484-accent: ${meta.hex}; --i484-accent-ink: ${meta.computedInk};">`;
  const reactSnippet = `<I484Provider theme="${theme}" accent="${accent}" tint="${tint}">\n  {children}\n</I484Provider>`;
  const cssSnippet = `:root {\n  /* theme: ${theme} / tint: ${tint} / luminance: ${meta.luminance.toFixed(3)} */\n  --i484-accent: ${meta.hex};\n  --i484-accent-ink: ${meta.computedInk};\n}`;

  return (
    <Drawer
      accent={isI484AccentId(accent) ? accent : undefined}
      bandCode="EXP"
      onOpenChange={onOpenChange}
      open={open}
      title="テーマ書き出し（HTML / React / CSS）"
    >
      <div className={styles.stack}>
        <div className={styles.luminanceBar}>
          <span className={styles.monoMetric}>
            {themeDef?.name ?? theme} / {meta.label} ({meta.hex.toUpperCase()})
          </span>
          <span className={styles.monoMetric}>
            L = {meta.luminance.toFixed(3)}
          </span>
          <Badge tone={meta.isHighLightness ? "warning" : "success"}>
            {meta.isHighLightness ? "高明度・自動抑制 ON" : "標準コントラスト"}
          </Badge>
          <Badge tone="neutral">INK: {meta.computedInk}</Badge>
        </div>

        <div className={styles.stack}>
          <div className={styles.codeHeader}>
            <span className={styles.codeLabel}>HTML data-i484-* 属性</span>
            <CopyButton
              label="HTMLをコピー"
              onCopied={() => onNotify("HTML属性をコピーしました")}
              value={htmlSnippet}
            />
          </div>
          <pre className={styles.codeBlock}>{htmlSnippet}</pre>
        </div>

        <div className={styles.stack}>
          <div className={styles.codeHeader}>
            <span className={styles.codeLabel}>React &lt;I484Provider&gt;</span>
            <CopyButton
              label="JSXをコピー"
              onCopied={() => onNotify("Reactスニペットをコピーしました")}
              value={reactSnippet}
            />
          </div>
          <pre className={styles.codeBlock}>{reactSnippet}</pre>
        </div>

        <div className={styles.stack}>
          <div className={styles.codeHeader}>
            <span className={styles.codeLabel}>CSS カスタムプロパティ</span>
            <CopyButton
              label="CSSをコピー"
              onCopied={() => onNotify("CSS変数をコピーしました")}
              value={cssSnippet}
            />
          </div>
          <pre className={styles.codeBlock}>{cssSnippet}</pre>
        </div>
      </div>
    </Drawer>
  );
}

export function PlaygroundApp() {
  return (
    <ToastProvider>
      <PlaygroundContent />
    </ToastProvider>
  );
}

function syncPlaygroundUrl(
  activeTab: PlaygroundTab,
  theme: I484ThemeId,
  accent: I484AccentValue,
  tint: I484TintStrength
) {
  if (typeof window === "undefined") {
    return;
  }
  const url = new URL(window.location.href);
  url.searchParams.set("tab", activeTab);
  url.searchParams.set("theme", theme);
  url.searchParams.set("accent", accent);
  url.searchParams.set("tint", tint);
  const nextRelativeUrl = `${url.pathname}${url.search}${url.hash}`;
  const currentRelativeUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (nextRelativeUrl !== currentRelativeUrl) {
    window.history.replaceState(null, "", nextRelativeUrl);
  }
}

const TINT_CHOICES: readonly I484TintStrength[] = [
  "minimal",
  "standard",
  "deep",
];

function isTypingElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

function pickRandomItem<T>(list: readonly T[]): T | undefined {
  return list[Math.floor(Math.random() * list.length)] ?? list[0];
}

function PlaygroundHeader({
  themeName,
  accentLabel,
  accentHex,
  activeTab,
  onSelectTab,
  onOpenCmd,
  onOpenExport,
  onShuffleVibe,
}: {
  accentHex: string;
  accentLabel: string;
  activeTab: PlaygroundTab;
  onOpenCmd: () => void;
  onOpenExport: () => void;
  onSelectTab: (tab: PlaygroundTab) => void;
  onShuffleVibe: (origin?: { clientX: number; clientY: number }) => void;
  themeName: string;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className={`${styles.header} i484-print-hide`}>
      <div className={styles.headerOneRow}>
        <div className={styles.brandCompact}>
          <h1 className={styles.brandTitle}>i484-ui</h1>
          <span className={styles.brandCompactBadge}>
            <Badge tone="soft">
              {themeName} × {accentLabel}
            </Badge>
          </span>
        </div>

        <div
          className={`${styles.mobileAccordionBody} ${mobileOpen ? styles.mobileAccordionBodyOpen : ""}`}
        >
          <div className={styles.mobileAccordionInner}>
            <ThemeBar
              allowCustomAccent
              className={styles.headerThemeBar}
              useViewTransition
            />

            <div className={styles.mobileNavSlot}>
              <IndexRail
                ariaLabel="Playground ビュー切替（モバイル）"
                items={PLAYGROUND_TABS}
                onChange={(next) => {
                  onSelectTab(next as PlaygroundTab);
                  setMobileOpen(false);
                }}
                value={activeTab}
              />
              <div className={styles.mobileSubActions}>
                <span className={styles.brandSub}>
                  {themeName} × {accentLabel}（{accentHex}）× 角丸 2px
                </span>
                <div className={styles.flexRow}>
                  <span className={styles.touchHide}>
                    <Button
                      aria-label="コマンドパレットを開く"
                      onClick={() => {
                        setMobileOpen(false);
                        onOpenCmd();
                      }}
                      size="sm"
                      variant="secondary"
                    >
                      <Kbd>⌘K</Kbd>
                    </Button>
                  </span>
                  <Button
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenExport();
                    }}
                    size="sm"
                    variant="secondary"
                  >
                    <Code aria-hidden="true" size={14} weight="bold" />
                    書き出し
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.headerActions}>
          <Button
            aria-label="ランダム・バイブ抽選（Rキー）"
            onClick={(e) =>
              onShuffleVibe({ clientX: e.clientX, clientY: e.clientY })
            }
            size="sm"
            title="ランダム・バイブ抽選 (R)"
            variant="secondary"
          >
            <Shuffle aria-hidden="true" size={14} weight="bold" />
            <span className={styles.touchHide}>
              <Kbd>R</Kbd>
            </span>
          </Button>
          <span className={`${styles.desktopOnlyAction} ${styles.touchHide}`}>
            <Button
              aria-label="コマンドパレットを開く"
              onClick={onOpenCmd}
              size="sm"
              variant="secondary"
            >
              <Kbd>⌘K</Kbd>
            </Button>
          </span>
          <span className={styles.desktopOnlyAction}>
            <Button onClick={onOpenExport} size="sm" variant="secondary">
              <Code aria-hidden="true" size={14} weight="bold" />
              書き出し
            </Button>
          </span>
          <Button
            aria-expanded={mobileOpen}
            aria-label="テーマ・メニューを開閉"
            className={styles.mobileAccordionBtn}
            onClick={() => setMobileOpen((prev) => !prev)}
            size="sm"
            variant={mobileOpen ? "primary" : "secondary"}
          >
            <span>{mobileOpen ? "閉じる" : "テーマ・目次"}</span>
            <CaretDown
              aria-hidden="true"
              className={`${styles.mobileAccordionIcon} ${mobileOpen ? styles.mobileAccordionIconOpen : ""}`}
              size={14}
              weight="bold"
            />
          </Button>
        </div>
      </div>
    </header>
  );
}

function VibeShortcutBridge({
  onTrigger,
  triggerRef,
}: {
  onTrigger: (
    startTransition: ReturnType<typeof useI484Theme>["startTransition"],
    origin?: { clientX: number; clientY: number }
  ) => void;
  triggerRef: {
    current: ((origin?: { clientX: number; clientY: number }) => void) | null;
  };
}) {
  const { startTransition } = useI484Theme();

  useEffect(() => {
    triggerRef.current = (origin) => onTrigger(startTransition, origin);
    return () => {
      triggerRef.current = null;
    };
  }, [onTrigger, startTransition, triggerRef]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (
        (e.key === "r" || e.key === "R") &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !isTypingElement(e.target)
      ) {
        e.preventDefault();
        onTrigger(startTransition);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onTrigger, startTransition]);

  return null;
}

function resolveThemeDef(theme: I484ThemeId) {
  return I484_THEMES.find((item) => item.id === theme) ?? I484_THEMES[0];
}

function resolveDeckSelection(selectedCard: string) {
  const index = Math.max(
    0,
    DECK_ITEMS.findIndex((item) => item.index === selectedCard)
  );
  return {
    index,
    item: DECK_ITEMS[index] ?? DECK_ITEMS[0],
  };
}

function buildCommandPaletteItems(opts: {
  onOpenExport: () => void;
  onSelectAccent: (id: I484AccentId, name: string) => void;
  onSelectTab: (tab: PlaygroundTab, label: string) => void;
  onSelectTheme: (id: I484ThemeId, name: string) => void;
  onShuffleVibe: () => void;
  onTogglePrintSim: () => void;
  onToggleSiteWideSync: () => void;
  printSim: boolean;
  siteWideSync: boolean;
}) {
  return [
    {
      id: "action-shuffle-vibe",
      group: "体験ギミック",
      label: "ランダム・バイブ抽選（R キー）",
      keywords: "shuffle random vibe r 抽選 ランダム",
      onSelect: opts.onShuffleVibe,
    },
    {
      id: "action-toggle-sync",
      group: "体験ギミック",
      label: opts.siteWideSync
        ? "デッキ配色を「個別顔料」へ切替"
        : "デッキ配色を「全体同期」へ切替",
      keywords: "sync site-wide multi pigment 全体同期 個別顔料",
      onSelect: opts.onToggleSiteWideSync,
    },
    {
      id: "action-toggle-print",
      group: "体験ギミック",
      label: opts.printSim
        ? "Print 模擬プレビューを OFF にする"
        : "Print 模擬プレビューを ON にする",
      keywords: "print paper-safe 印刷 模擬",
      onSelect: opts.onTogglePrintSim,
    },
    {
      id: "action-open-export",
      group: "体験ギミック",
      label: "テーマ書き出しドロワーを開く",
      keywords: "export css html theme 書き出し",
      onSelect: opts.onOpenExport,
    },
    ...PLAYGROUND_TABS.map((tab) => ({
      id: `tab-${tab.id}`,
      group: "ビュー切替",
      label: `${tab.code} ${tab.label} へ移動`,
      keywords: `${tab.id} ${tab.label} ${tab.code}`,
      onSelect: () => opts.onSelectTab(tab.id as PlaygroundTab, tab.label),
    })),
    ...I484_THEMES.map((t) => ({
      id: `theme-${t.id}`,
      group: "土台（3種）",
      label: `${t.name}に切替`,
      keywords: `${t.id} ${t.name}`,
      onSelect: () => opts.onSelectTheme(t.id, t.name),
    })),
    ...I484_PALETTE.map((swatch) => ({
      id: `accent-${swatch.id}`,
      group: "和顔料（全12色）",
      label: `${swatch.name}（${swatch.hex}）を適用`,
      keywords: `${swatch.id} ${swatch.name} ${swatch.hex}`,
      onSelect: () => opts.onSelectAccent(swatch.id, swatch.name),
    })),
  ];
}

function PlaygroundTabContent({
  activeTab,
  onOpenExport,
  onPaperSafeSimChange,
  onPrintSimChange,
  onSelectedArtIdChange,
  onSiteWideSyncChange,
  paperSafeSim,
  printSim,
  selectedArtId,
  siteWideSync,
}: {
  activeTab: PlaygroundTab;
  onOpenExport: () => void;
  onPaperSafeSimChange: (v: boolean) => void;
  onPrintSimChange: (v: boolean) => void;
  onSelectedArtIdChange: (id: string | null) => void;
  onSiteWideSyncChange: (v: boolean) => void;
  paperSafeSim: boolean;
  printSim: boolean;
  selectedArtId: string | null;
  siteWideSync: boolean;
}) {
  switch (activeTab) {
    case "prototype":
      return <PrototypeSection />;
    case "motion-catalog":
      return <MotionCatalogSection />;
    case "showcase":
      return (
        <TrilogyShowcaseSection
          onPrintSimChange={onPrintSimChange}
          onSelectedArtIdChange={onSelectedArtIdChange}
          onSiteWideSyncChange={onSiteWideSyncChange}
          printSim={printSim}
          selectedArtId={selectedArtId}
          siteWideSync={siteWideSync}
        />
      );
    case "motion":
      return <MotionLabSection />;
    case "tokens":
      return (
        <PrintTokensView
          onOpenExport={onOpenExport}
          onPaperSafeSimChange={onPaperSafeSimChange}
          paperSafeSim={paperSafeSim}
        />
      );
    default:
      return null;
  }
}

function PlaygroundContent() {
  const { toast: pushToast } = useToast();
  const [initialQuery] = useState(readInitialQueryParams);
  const [theme, setTheme] = useState<I484ThemeId>(initialQuery.theme);
  const [accent, setAccent] = useState<I484AccentValue>(initialQuery.accent);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [selectedCard, setSelectedCard] = useState<string>("03");
  const [selectedArtId, setSelectedArtId] = useState<string | null>(null);
  const [siteWideSync, setSiteWideSync] = useState<boolean>(true);
  const [printSim, setPrintSim] = useState<boolean>(false);
  const [paperSafeSim, setPaperSafeSim] = useState<boolean>(true);
  const [deckDrawerOpen, setDeckDrawerOpen] = useState(false);
  const [exportDrawerOpen, setExportDrawerOpen] = useState(false);
  const [tint, setTint] = useState<I484TintStrength>(initialQuery.tint);
  const [status, setStatus] = useState<StatusButtonState>("idle");
  const [sliderVal, setSliderVal] = useState(64);
  const [selectVal, setSelectVal] = useState("light");
  const [comboVal, setComboVal] = useState<string | null>("ai");
  const [page, setPage] = useState(2);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [radioVal, setRadioVal] = useState("expo");
  const [toast, setToast] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [chips, setChips] = useState(INITIAL_CHIPS);
  const [selectedChips, setSelectedChips] = useState<string[]>([
    "ui",
    "motion",
  ]);
  const [gridGap, setGridGap] = useState<number | null>(16);
  const [activeTab, setActiveTab] = useState<PlaygroundTab>(() =>
    readInitialTab()
  );
  const [droppedFiles, setDroppedFiles] = useState<File[]>([]);
  const shuffleTriggerRef = useRef<
    ((origin?: { clientX: number; clientY: number }) => void) | null
  >(null);

  useEffect(() => {
    syncPlaygroundUrl(activeTab, theme, accent, tint);
  }, [activeTab, theme, accent, tint]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  const runShuffleVibe = useCallback(
    (
      startTransition: ReturnType<typeof useI484Theme>["startTransition"],
      origin?: { clientX: number; clientY: number }
    ) => {
      const nextTheme = pickRandomItem(I484_THEMES);
      const nextAccent = pickRandomItem(I484_PALETTE);
      const nextTint = pickRandomItem(TINT_CHOICES);
      const nextArt = pickRandomItem(ART_DECK_SEED);
      if (!(nextTheme && nextAccent && nextTint && nextArt)) {
        return;
      }
      startTransition(
        "pigment",
        () => {
          setTheme(nextTheme.id);
          setAccent(nextAccent.id);
          setTint(nextTint);
          setSelectedArtId(nextArt.id);
        },
        origin
      );
      const shortTitle = nextArt.title.split("（")[0] ?? nextArt.title;
      pushToast({
        message: `${nextTheme.name} × ${nextAccent.name} × ${shortTitle}`,
      });
    },
    [pushToast]
  );

  function triggerShuffleVibe(origin?: { clientX: number; clientY: number }) {
    shuffleTriggerRef.current?.(origin);
  }

  function handleStatusDemo() {
    if (status !== "idle") {
      return;
    }
    setStatus("loading");
    window.setTimeout(() => {
      setStatus("done");
      notify("設定を保存しました");
      window.setTimeout(() => setStatus("idle"), 1600);
    }, 900);
  }

  const accentMeta = resolveAccentMeta(accent);
  const activeAccentDef = accentMeta.def;
  const activeAccentHex = accentMeta.hex;
  const activeAccentLabel = accentMeta.label;
  const activeThemeDef = resolveThemeDef(theme);
  const presetAccent: I484AccentId = activeAccentDef?.id ?? "ai";
  const isComponentsView = activeTab === "components";
  const deckSelection = resolveDeckSelection(selectedCard);
  const selectedDeckIdx = deckSelection.index;
  const activeDeckItem = deckSelection.item;

  function stepDeck(delta: number) {
    const nextIdx =
      (selectedDeckIdx + delta + DECK_ITEMS.length) % DECK_ITEMS.length;
    const nextItem = DECK_ITEMS[nextIdx];
    if (nextItem) {
      setSelectedCard(nextItem.index);
      setAccent(nextItem.accent);
    }
  }

  return (
    <I484Provider
      accent={accent}
      className={styles.page}
      onAccentChange={setAccent}
      onReducedMotionChange={setReducedMotion}
      onThemeChange={setTheme}
      onTintChange={setTint}
      reducedMotion={reducedMotion}
      theme={theme}
      tint={tint}
    >
      <VibeShortcutBridge
        onTrigger={runShuffleVibe}
        triggerRef={shuffleTriggerRef}
      />

      <PlaygroundHeader
        accentHex={activeAccentHex}
        accentLabel={activeAccentLabel}
        activeTab={activeTab}
        onOpenCmd={() => setCmdOpen(true)}
        onOpenExport={() => setExportDrawerOpen(true)}
        onSelectTab={setActiveTab}
        onShuffleVibe={triggerShuffleVibe}
        themeName={activeThemeDef?.name ?? "ライト"}
      />

      <main className={styles.main}>
        <div className={`${styles.desktopNavRow} i484-print-hide`}>
          <IndexRail
            ariaLabel="Playground ビュー切替"
            items={PLAYGROUND_TABS}
            onChange={(next) => setActiveTab(next as PlaygroundTab)}
            value={activeTab}
          />
          <span className={styles.brandSub}>
            {activeThemeDef?.name} × {activeAccentLabel}（{activeAccentHex}）×
            粒立ち 14/10/6px
          </span>
        </div>

        <PlaygroundTabContent
          activeTab={activeTab}
          onOpenExport={() => setExportDrawerOpen(true)}
          onPaperSafeSimChange={setPaperSafeSim}
          onPrintSimChange={setPrintSim}
          onSelectedArtIdChange={setSelectedArtId}
          onSiteWideSyncChange={setSiteWideSync}
          paperSafeSim={paperSafeSim}
          printSim={printSim}
          selectedArtId={selectedArtId}
          siteWideSync={siteWideSync}
        />

        {isComponentsView && (
          <>
            <ThemeBarSection />
            <Breadcrumb
              items={[
                {
                  label: "i484デザイン",
                  onClick: () => notify("ルートへ移動"),
                },
                { label: "i484-ui", onClick: () => notify("ライブラリ概要") },
                { label: "コンポーネントカタログ" },
              ]}
            />

            {/* Section 00: P3 Package CardDeck (Diagonal Rule + Ink-Wipe Action Cell) */}
            <section className={styles.section}>
              <div className={styles.sectionHead}>
                <div>
                  <h2 className={styles.sectionTitle}>
                    00. P3 パッケージ・カードデッキ（天帯分割 × 15%色紙 ×
                    対角線ルール）
                  </h2>
                  <span className={styles.sectionNote}>
                    ホバーで右下インク幕引き・クリックで左上セル反転幕引き＆全体色同期
                  </span>
                </div>
                <Button
                  onClick={() => setDeckDrawerOpen(true)}
                  size="sm"
                  variant="secondary"
                >
                  詳細ドロワーでめくる (←/→)
                </Button>
              </div>
              <CardDeck minCardWidth={300}>
                {DECK_ITEMS.map((item) => {
                  const isSelected = selectedCard === item.index;
                  return (
                    <Card
                      accent={item.accent}
                      interactive
                      key={item.index}
                      onClick={() => {
                        setSelectedCard(item.index);
                        setAccent(item.accent);
                        notify(
                          `「${item.genre}」を選択（左上セル反転＋全体色同期）`
                        );
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedCard(item.index);
                          setAccent(item.accent);
                        }
                      }}
                      role="button"
                      selected={isSelected}
                      tabIndex={0}
                      variant="package"
                    >
                      <CardBand
                        index={item.index}
                        label={`${item.genre} / ${item.code}`}
                        meta={item.date}
                      />
                      <CardBody>
                        <h3 className={styles.deckTitle}>{item.title}</h3>
                        <p className={styles.deckDesc}>{item.desc}</p>
                      </CardBody>
                      <CardSpecFooter
                        action="OPEN →"
                        meta={`ITEMS: ${item.meta}`}
                      />
                    </Card>
                  );
                })}
              </CardDeck>
            </section>

            {/* Section 1: Signature Actions */}
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>
                01. ボタン &amp; シグネチャーモーション
              </h2>
              <Card variant="package">
                <CardBand index="01" label="ボタン・モーション" />
                <CardBody>
                  <div className={styles.flexRow}>
                    <Button variant="primary">主ボタン</Button>
                    <Button variant="secondary">副ボタン</Button>
                    <Button variant="ghost">ゴースト</Button>
                    <Button variant="danger">削除</Button>
                    <Button variant="ink-wipe">インク幕引き（ホバー）</Button>
                    <StatusButton
                      doneLabel="保存完了"
                      idleLabel="剛体ステータス保存"
                      loadingLabel="保存中..."
                      onClick={handleStatusDemo}
                      status={status}
                    />
                    <Tooltip content="新規作成" shortcut="N">
                      <IconButton
                        aria-label="新規作成"
                        onClick={() => notify("新規作成をクリック")}
                        variant="secondary"
                      >
                        <Plus aria-hidden="true" size={16} weight="bold" />
                      </IconButton>
                    </Tooltip>
                  </div>
                  <Separator />
                  <div className={styles.flexRow}>
                    <Button size="sm">小 32px</Button>
                    <Button size="md">標準 40px</Button>
                    <Button size="lg">大 46px</Button>
                    <ToggleGroup
                      defaultValue={["grid"]}
                      options={[
                        { value: "grid", label: "グリッド" },
                        { value: "list", label: "リスト" },
                        { value: "table", label: "テーブル" },
                      ]}
                    />
                  </div>
                </CardBody>
              </Card>
            </section>

            {/* Section 2: Forms */}
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>
                02. フォーム &amp; 入力部品
              </h2>
              <div className={styles.twoCol}>
                <Card variant="package">
                  <CardBand index="2A" label="入力フィールド" />
                  <CardBody>
                    <Field
                      description="2px 精巧エッジ・高さ 40px のゆったり骨格"
                      label="プロジェクト名"
                    >
                      <Input defaultValue="i484-ui コンポーネント基盤" />
                    </Field>
                    <Field label="土台プリセット（Base UI Select）">
                      <Select
                        onValueChange={setSelectVal}
                        options={[
                          { value: "light", label: "ライト（乳白シロップ）" },
                          { value: "dark", label: "ダーク（濃いシロップ）" },
                        ]}
                        value={selectVal}
                      />
                    </Field>
                    <Field label="メモ">
                      <Textarea
                        defaultValue="装飾を足さず、左軸揃え・tabular-nums で整える。"
                        rows={2}
                      />
                    </Field>
                  </CardBody>
                  <CardFooter>
                    <Button variant="secondary">キャンセル</Button>
                    <Button
                      onClick={() => notify("フォーム内容を保存しました")}
                      variant="primary"
                    >
                      保存する
                    </Button>
                  </CardFooter>
                </Card>

                <Card variant="package">
                  <CardBand
                    index="2B"
                    label="トグル・一筆書きチェック・スライダー"
                  />
                  <CardBody>
                    <div className={styles.stack}>
                      <Checkbox
                        defaultChecked
                        label="一筆書きチェック（クリックで描画アニメ）"
                      />
                      <Checkbox label="高明度差し色時の自動コントラスト抑制" />
                      <Switch
                        defaultChecked
                        label="レールスライドスイッチ（変形せず端にピタッと着地）"
                      />
                    </div>
                    <Separator />
                    <RadioGroup
                      onValueChange={setRadioVal}
                      options={[
                        {
                          value: "expo",
                          label: "ゆったりスムース（Expo-out）",
                        },
                        { value: "instant", label: "キーボード即応（0ms）" },
                      ]}
                      orientation="horizontal"
                      value={radioVal}
                    />
                    <Separator />
                    <Field label={`色寄せ強度プレビュー値: ${sliderVal}%`}>
                      <Slider onValueChange={setSliderVal} value={sliderVal} />
                    </Field>
                    <Progress
                      label="コンポーネント実装進捗"
                      value={sliderVal}
                    />
                  </CardBody>
                </Card>
              </div>
            </section>

            {/* Section 3: Navigation & Overlays */}
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>
                03. タブスライド・開閉・オーバーレイ（P3 統一骨格）
              </h2>
              <div className={styles.twoCol}>
                <Card variant="package">
                  <CardBand index="3A" label="スライドタブ・アコーディオン" />
                  <CardBody>
                    <Tabs
                      items={[
                        {
                          value: "overview",
                          label: "概要",
                          content:
                            "反転ブロックが隣のタブへ継ぎ目なく滑ります。途中で別タブを押しても割り込み反転します。",
                        },
                        {
                          value: "tokens",
                          label: "トークン",
                          content:
                            "非React案件でも i484-ui/tokens.css を読み込むだけで3土台×和顔料12色×OKLCH色寄せがそのまま動きます。",
                        },
                        {
                          value: "motion",
                          label: "動き",
                          content:
                            "Expo-out (0.19, 1, 0.22, 1) で初速は遅れず、終盤だけ静かに減速して収まります。",
                        },
                      ]}
                    />
                    <Separator />
                    <Accordion
                      defaultValue={["a1"]}
                      items={[
                        {
                          value: "a1",
                          title: "なぜ Base UI と Motion を内蔵しているのか？",
                          content:
                            "裏側の操作性・アクセシビリティを Base UI、連続レイアウト移動を Motion に任せ、外装と手触りの味付けだけを i484-ui で統一するためです。",
                        },
                        {
                          value: "a2",
                          title: "黄蘗（きはだ）選択時のコントラスト対策は？",
                          content:
                            "高明度の差し色時は自動でボタン文字を墨（#161616）にし、ライト土台での線・補・墨の色寄せ比率を抑制します。",
                        },
                      ]}
                    />
                  </CardBody>
                </Card>

                <Card variant="package">
                  <CardBand
                    index="3B"
                    label="オーバーレイ・共有ハイライトメニュー"
                  />
                  <CardBody>
                    <div className={styles.flexRow}>
                      <Menu
                        items={[
                          {
                            label: "CSS変数をコピー",
                            shortcut: "⌘C",
                            onSelect: () => notify("CSS変数をコピーしました"),
                          },
                          {
                            label: "複製して編集",
                            shortcut: "⌘D",
                            onSelect: () => notify("複製しました"),
                          },
                          {
                            label: "削除する",
                            shortcut: "⌫",
                            danger: true,
                            onSelect: () => notify("削除アクション"),
                          },
                        ]}
                        trigger={
                          <Button variant="secondary">
                            <DotsThree
                              aria-hidden="true"
                              size={16}
                              weight="bold"
                            />
                            滑るメニュー
                          </Button>
                        }
                      />

                      <Popover
                        title="フィルタ設定"
                        trigger={
                          <Button variant="secondary">
                            <SlidersHorizontal
                              aria-hidden="true"
                              size={16}
                              weight="bold"
                            />
                            ポップオーバー
                          </Button>
                        }
                      >
                        <p className={styles.mutedText}>
                          トリガー起点から 320ms Expo-out で静かに展開します。
                        </p>
                      </Popover>

                      <Dialog
                        description="背景フェードと同時に本体が 97% → 100% で静かに立ち上がります。"
                        footer={
                          <Button
                            onClick={() => notify("モーダル確定")}
                            variant="primary"
                          >
                            確定
                          </Button>
                        }
                        title="確認ダイアログ"
                        trigger={<Button variant="secondary">モーダル</Button>}
                      >
                        <Field label="ボード名">
                          <Input defaultValue="i484デザイン" />
                        </Field>
                      </Dialog>

                      <Drawer
                        footer={
                          <Button
                            onClick={() => notify("ドロワー保存")}
                            variant="primary"
                          >
                            適用
                          </Button>
                        }
                        title="詳細ドロワー"
                        trigger={<Button variant="secondary">ドロワー</Button>}
                      >
                        <p className={styles.mutedText}>
                          右端から 400ms Expo-out で滑らかにスライドインします。
                        </p>
                      </Drawer>

                      <AlertDialog
                        description="この操作は取り消せません。本当に削除しますか？"
                        onConfirm={() => notify("削除を実行しました")}
                        title="削除の確認"
                        trigger={<Button variant="danger">確認アラート</Button>}
                      />
                    </div>
                    <Separator />
                    <div className={styles.flexRow}>
                      <Badge tone="neutral">中立</Badge>
                      <Badge tone="accent">差し色</Badge>
                      <Badge tone="success">成功（深緑）</Badge>
                      <Badge tone="warning">警告（黄土）</Badge>
                      <Badge tone="danger">危険（朱）</Badge>
                    </div>
                  </CardBody>
                </Card>
              </div>
            </section>

            {/* Section 4: Data Display */}
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>
                04. テーブル・P3 スケルトン・空状態
              </h2>
              <CardDeck minCardWidth={300}>
                <CardSkeleton accent={isI484AccentId(accent) ? accent : "ai"} />
                <EmptyState
                  accent={isI484AccentId(accent) ? accent : "ai"}
                  action={
                    <Button
                      onClick={() => notify("新規リファレンス追加")}
                      size="sm"
                      variant="primary"
                    >
                      新規登録
                    </Button>
                  }
                  bandLabel="EMPTY / 00"
                  description="同じ P3 パッケージ骨格の点線カードで、0件画面でも世界観を保ちます。"
                  title="まだエントリがありません"
                />
              </CardDeck>
              <div className={styles.twoCol}>
                <Table>
                  <thead>
                    <tr>
                      <th>トークン</th>
                      <th>値</th>
                      <th>更新</th>
                      <th>状態</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>--i484-ctrl-h-md</td>
                      <td>40px</td>
                      <td>11/29 23:40</td>
                      <td>
                        <Badge tone="success">確定</Badge>
                      </td>
                    </tr>
                    <tr>
                      <td>--i484-radius-outer</td>
                      <td>2px</td>
                      <td>11/30 17:00</td>
                      <td>
                        <Badge tone="success">確定</Badge>
                      </td>
                    </tr>
                    <tr>
                      <td>--i484-dur-base</td>
                      <td>320ms</td>
                      <td>11/29 23:40</td>
                      <td>
                        <Badge tone="accent">ゆったり</Badge>
                      </td>
                    </tr>
                  </tbody>
                </Table>

                <div className={styles.stack}>
                  <Card tone="bg">
                    <CardBody>
                      <Skeleton height={18} width="45%" />
                      <Skeleton height={14} width="90%" />
                      <Skeleton height={14} width="72%" />
                    </CardBody>
                  </Card>
                  <ScrollArea maxHeight={180}>
                    <div className={styles.scrollInner}>
                      <EmptyState
                        action={
                          <Button
                            onClick={() => notify("検索をリセット")}
                            size="sm"
                          >
                            <MagnifyingGlass
                              aria-hidden="true"
                              size={15}
                              weight="bold"
                            />
                            条件をリセット
                          </Button>
                        }
                        description="条件に一致する項目はまだありません。"
                        title="データなし（EmptyState）"
                      />
                    </div>
                  </ScrollArea>
                </div>
              </div>
            </section>
            {/* Section 5: Practical Utilities */}
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>
                05. 実用コンポーネント（Alert / Combobox / ⌘K / Copy /
                Pagination / Avatar）
              </h2>
              <div className={styles.twoCol}>
                <Card variant="package">
                  <CardBand index="5A" label="Alert（インライン通知枠）" />
                  <CardBody>
                    <Alert
                      description="色・枠線・余白トークンは i484-ui/tokens.css 単体で非React案件でも利用できます。"
                      title="トークン単体利用が可能"
                      tone="accent"
                    />
                    <Alert
                      description="実用12色の深緑・黄土・朱でトーンを統一しています。"
                      title="ビルドが正常に完了しました"
                      tone="success"
                    />
                    <Alert
                      action={
                        <Button
                          onClick={() => notify("再チェックを実行")}
                          size="sm"
                        >
                          確認
                        </Button>
                      }
                      description="黄蘗等の高明度差し色時は自動でコントラスト抑制が働きます。"
                      title="高明度アクセントの注意"
                      tone="warning"
                    />
                    <Alert
                      description="この操作は取り消せません。"
                      title="設定の競合を検出"
                      tone="danger"
                    />
                  </CardBody>
                </Card>

                <Card variant="package">
                  <CardBand
                    index="5B"
                    label="Combobox / ⌘K パレット / 小物類"
                  />
                  <CardBody>
                    <div className={styles.flexRow}>
                      <Button
                        onClick={() => setCmdOpen(true)}
                        size="sm"
                        variant="secondary"
                      >
                        コマンド <Kbd>⌘K</Kbd>
                      </Button>
                    </div>
                    <Field label="検索付きセレクト（Base UI Combobox）">
                      <Combobox
                        onValueChange={(next) => {
                          setComboVal(next);
                          if (next) {
                            setAccent(next as I484AccentId);
                          }
                        }}
                        options={I484_PALETTE.map((swatch) => ({
                          value: swatch.id,
                          label: `${swatch.name}（${swatch.hex}）`,
                        }))}
                        placeholder="色名やHEXで絞り込み..."
                        value={comboVal}
                      />
                    </Field>
                    <Separator />
                    <div className={styles.flexRow}>
                      <CopyButton
                        label={`${activeAccentDef?.hex ?? "#255091"} をコピー`}
                        onCopied={(val) => notify(`${val} をコピーしました`)}
                        value={activeAccentDef?.hex ?? "#255091"}
                      />
                      <Avatar alt="i484" fallback="i4" size="sm" />
                      <Avatar alt="Koudai" fallback="KD" size="md" />
                      <Avatar alt="Design" fallback="DS" size="lg" />
                      <Kbd>⌘</Kbd>
                      <Kbd>K</Kbd>
                      <Kbd>ESC</Kbd>
                    </div>
                    <Separator />
                    <div className={styles.flexRow}>
                      <Pagination
                        onPageChange={(next) => {
                          setPage(next);
                          notify(`ページ ${next} へ移動`);
                        }}
                        page={page}
                        totalPages={5}
                      />
                    </div>
                  </CardBody>
                </Card>
              </div>
            </section>

            {/* 06. Extended Practical & Structure Components */}
            <section className={styles.section}>
              <SectionHeader
                action={
                  <Button
                    onClick={() =>
                      pushToast({
                        message: `現在の仕様: ${activeThemeDef?.name ?? theme} × ${activeAccentDef?.name ?? accent}`,
                        tone: "accent",
                      })
                    }
                    size="sm"
                    variant="secondary"
                  >
                    通知スタックを追加
                  </Button>
                }
                code="06"
                description="FilterChip / SearchInput / FileDropzone / NumberInput / SectionHeader / SpecList / ToastProvider / ThemeControls"
                title="実務・構成コンポーネント"
              />
              <div className={styles.twoCol}>
                <Card variant="package">
                  <CardBand
                    index="6A"
                    label="検索・フィルターチップ・数値・ドロップ枠"
                  />
                  <CardBody>
                    <Field label="検索欄（/ キーでフォーカス・クリアセル付き）">
                      <SearchInput
                        enableShortcut
                        onValueChange={setSearchQuery}
                        placeholder="デザイン参照やタグを検索..."
                        shortcut="/"
                        value={searchQuery}
                      />
                    </Field>

                    <Field label="フィルターチップ（選択トグル・和顔料ドット・×解除）">
                      <div className={styles.flexRow}>
                        {chips.map((chip) => {
                          const active = selectedChips.includes(chip.id);
                          return (
                            <FilterChip
                              accent={chip.accent}
                              count={chip.count}
                              dot
                              key={chip.id}
                              onClick={() =>
                                setSelectedChips((prev) =>
                                  prev.includes(chip.id)
                                    ? prev.filter((id) => id !== chip.id)
                                    : [...prev, chip.id]
                                )
                              }
                              onRemove={() =>
                                setChips((prev) =>
                                  prev.filter((item) => item.id !== chip.id)
                                )
                              }
                              selected={active}
                            >
                              {chip.label}
                            </FilterChip>
                          );
                        })}
                        {chips.length < INITIAL_CHIPS.length ? (
                          <Button
                            onClick={() => {
                              setChips(INITIAL_CHIPS);
                              setSelectedChips(["ui", "motion"]);
                            }}
                            size="sm"
                            variant="ghost"
                          >
                            戻す
                          </Button>
                        ) : null}
                      </div>
                    </Field>

                    <Field label="3セル連結数値ステッパー（Base UI NumberField）">
                      <div className={styles.flexRow}>
                        <NumberInput
                          ariaLabel="グリッド余白"
                          max={48}
                          min={0}
                          onValueChange={setGridGap}
                          step={4}
                          unit="px"
                          value={gridGap}
                        />
                        <span className={styles.sectionNote}>
                          現在値: {gridGap ?? 0}px
                        </span>
                      </div>
                    </Field>

                    <FileDropzone
                      accept="image/*,video/*"
                      files={droppedFiles}
                      onFiles={(next) => {
                        setDroppedFiles((prev) => [...prev, ...next]);
                        pushToast({
                          message: `${next.length} 件のファイルを追加しました`,
                          tone: "success",
                        });
                      }}
                      onRemoveFile={(idx) =>
                        setDroppedFiles((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                    />
                  </CardBody>
                </Card>

                <Card variant="package">
                  <CardBand
                    index="6B"
                    label="仕様表・複数通知スタック・テーマ制御"
                  />
                  <CardBody>
                    <SpecList
                      items={[
                        {
                          key: "theme",
                          label: "土台",
                          value: `${activeThemeDef?.name ?? theme} (${theme})`,
                        },
                        {
                          key: "accent",
                          label: "和顔料",
                          value: `${activeAccentDef?.name ?? accent} / ${activeAccentDef?.hex ?? ""}`,
                          mono: true,
                        },
                        {
                          key: "radius",
                          label: "角丸",
                          value: "2px / 1px",
                          mono: true,
                        },
                        {
                          key: "gap",
                          label: "グリッド余白",
                          value: `${gridGap ?? 0}px`,
                          mono: true,
                        },
                      ]}
                    />

                    <Separator />

                    <Field label="ToastProvider スタック通知（右下に最大4件スタック）">
                      <div className={styles.flexRow}>
                        <Button
                          onClick={() =>
                            pushToast({
                              message: "設計トークンを同期しました",
                              tone: "accent",
                            })
                          }
                          size="sm"
                          variant="secondary"
                        >
                          通常通知
                        </Button>
                        <Button
                          onClick={() =>
                            pushToast({
                              message: "ビルドと検証が完了しました",
                              tone: "success",
                            })
                          }
                          size="sm"
                          variant="secondary"
                        >
                          成功通知
                        </Button>
                        <Button
                          onClick={() =>
                            pushToast({
                              message: "未保存の項目が 2 件あります",
                              tone: "warning",
                            })
                          }
                          size="sm"
                          variant="secondary"
                        >
                          警告通知
                        </Button>
                        <Button
                          onClick={() =>
                            pushToast({
                              message: "接続に失敗しました",
                              tone: "danger",
                            })
                          }
                          size="sm"
                          variant="danger"
                        >
                          危険通知
                        </Button>
                      </div>
                    </Field>

                    <Separator />

                    <Field label="ThemeControls（3土台×和顔料12色スイッチャー部品）">
                      <ThemeControls
                        accent={presetAccent}
                        onAccentChange={(next) => {
                          setAccent(next);
                          setComboVal(next);
                        }}
                        onThemeChange={setTheme}
                        onTintChange={setTint}
                        theme={theme}
                        tint={tint}
                      />
                    </Field>
                  </CardBody>
                </Card>
              </div>
            </section>
          </>
        )}
      </main>

      <CommandPalette
        items={buildCommandPaletteItems({
          siteWideSync,
          printSim,
          onShuffleVibe: () => triggerShuffleVibe(),
          onToggleSiteWideSync: () => {
            setSiteWideSync((prev) => {
              notify(prev ? "個別顔料モードに切替" : "全体同期モードに切替");
              return !prev;
            });
          },
          onTogglePrintSim: () => {
            setPrintSim((prev) => {
              setPaperSafeSim(!prev);
              notify(
                prev
                  ? "Print 模擬プレビューを OFF にしました"
                  : "Print 模擬プレビューを ON にしました"
              );
              return !prev;
            });
          },
          onOpenExport: () => setExportDrawerOpen(true),
          onSelectTab: (tab, label) => {
            setActiveTab(tab);
            notify(`${label} へ移動しました`);
          },
          onSelectTheme: (id, name) => {
            setTheme(id);
            notify(`土台を「${name}」に変更しました`);
          },
          onSelectAccent: (id, name) => {
            setAccent(id);
            notify(`和顔料を「${name}」に変更しました`);
          },
        })}
        onOpenChange={setCmdOpen}
        open={cmdOpen}
      />

      <Drawer
        accent={activeDeckItem?.accent}
        bandCode={activeDeckItem?.index ?? "01"}
        deckPosition={`${String(selectedDeckIdx + 1).padStart(2, "0")} / ${String(
          DECK_ITEMS.length
        ).padStart(2, "0")}`}
        footer={
          <>
            <Button onClick={() => stepDeck(-1)} size="sm" variant="secondary">
              <ArrowLeft aria-hidden="true" size={14} weight="bold" />
              前のカード
            </Button>
            <Button onClick={() => stepDeck(1)} size="sm" variant="primary">
              次のカード
              <ArrowRight aria-hidden="true" size={14} weight="bold" />
            </Button>
          </>
        }
        onNext={() => stepDeck(1)}
        onOpenChange={setDeckDrawerOpen}
        onPrev={() => stepDeck(-1)}
        open={deckDrawerOpen}
        title={
          activeDeckItem
            ? `${activeDeckItem.genre} — ${activeDeckItem.title}`
            : "カード詳細"
        }
      >
        {activeDeckItem ? (
          <div className={styles.stack}>
            <div className={styles.flexRow}>
              <Badge tone="accent">{activeDeckItem.code}</Badge>
              <Badge tone="soft">{activeDeckItem.date}</Badge>
              <Badge tone="neutral">ITEMS: {activeDeckItem.meta}</Badge>
            </div>
            <p className={styles.deckDesc}>{activeDeckItem.desc}</p>
            <Separator />
            <p className={styles.sectionNote}>
              枠を固定したまま ← / →
              キー（または天帯ボタン）でデッキをめくると、
              天帯の和顔料と背面ベールがカードのジャンル色へ即座に切り替わります。
            </p>
          </div>
        ) : null}
      </Drawer>

      <ThemeExportDrawer
        accent={accent}
        onNotify={notify}
        onOpenChange={setExportDrawerOpen}
        open={exportDrawerOpen}
        theme={theme}
        tint={tint}
      />

      <ToastBanner message={toast} />
    </I484Provider>
  );
}
