import {
  CaretDown,
  Code,
  Shuffle,
  SlidersHorizontal,
} from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  I484AccentId,
  I484AccentValue,
  I484ThemeId,
  I484TintStrength,
} from "../src/index.ts";
import {
  Badge,
  Button,
  CommandPalette,
  CopyButton,
  Drawer,
  getI484TrioPreset,
  I484_PALETTE,
  I484_THEMES,
  I484_TRIO_PRESETS,
  I484Provider,
  IndexRail,
  isI484AccentId,
  isI484TrioPresetId,
  Kbd,
  ThemeBar,
  ToastBanner,
  ToastProvider,
  useI484Theme,
  useToast,
} from "../src/index.ts";
import styles from "./app.module.css";
import { AppDemoSection } from "./app-demo.tsx";
import { ComponentsStudioSection } from "./components-studio.tsx";
import { TrilogyShowcaseSection } from "./expansion-sections.tsx";
import { MotionCatalogSection } from "./motion-catalog.tsx";
import { TokensStudioSection } from "./tokens-studio.tsx";

type PlaygroundTab =
  | "components"
  | "motion-catalog"
  | "showcase"
  | "tokens"
  | "app-demo";

const PLAYGROUND_TABS = [
  {
    id: "components",
    code: "01",
    label: "コンポーネント",
    accent: "fukamidori" as const,
  },
  {
    id: "motion-catalog",
    code: "02",
    label: "モーション辞典",
    accent: "enji" as const,
  },
  {
    id: "showcase",
    code: "03",
    label: "3部作ショーケース",
    accent: "ai" as const,
  },
  {
    id: "tokens",
    code: "04",
    label: "色・書体・トークン",
    accent: "kaki" as const,
  },
  {
    id: "app-demo",
    code: "05",
    label: "アプリデモ",
    accent: "seiji" as const,
  },
] as const;

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/u;
const TINT_CHOICES: readonly I484TintStrength[] = [
  "minimal",
  "standard",
  "deep",
  "rich",
  "full",
];

function readInitialTab(): PlaygroundTab {
  if (typeof window === "undefined") {
    return "components";
  }
  const param = new URLSearchParams(window.location.search).get("tab");
  if (param === "motion") {
    return "motion-catalog";
  }
  if (
    param === "components" ||
    param === "motion-catalog" ||
    param === "showcase" ||
    param === "tokens" ||
    param === "app-demo"
  ) {
    return param;
  }
  return "components";
}

function parseAccentParam(raw: string | null): I484AccentValue | undefined {
  if (!raw) {
    return undefined;
  }
  if (isI484AccentId(raw)) {
    return raw;
  }
  if (HEX_COLOR_RE.test(raw)) {
    return raw as `#${string}`;
  }
  return undefined;
}

function readInitialQueryParams(): {
  accent: I484AccentValue;
  ground: I484AccentValue | undefined;
  spark: I484AccentValue | undefined;
  theme: I484ThemeId;
  tint: I484TintStrength;
} {
  if (typeof window === "undefined") {
    return {
      theme: "light",
      accent: "ai",
      ground: undefined,
      spark: undefined,
      tint: "standard",
    };
  }
  const params = new URLSearchParams(window.location.search);
  const rawTheme = params.get("theme");
  const theme: I484ThemeId =
    rawTheme === "light" || rawTheme === "dark" ? rawTheme : "light";

  const rawTrio = params.get("trio");
  const trioDef =
    rawTrio && isI484TrioPresetId(rawTrio)
      ? getI484TrioPreset(rawTrio)
      : undefined;

  const accent: I484AccentValue =
    parseAccentParam(params.get("accent")) ?? trioDef?.accent ?? "ai";
  const ground = parseAccentParam(params.get("ground")) ?? trioDef?.ground;
  const spark = parseAccentParam(params.get("spark")) ?? trioDef?.spark;

  const rawTint = params.get("tint");
  const tint: I484TintStrength =
    rawTint === "minimal" ||
    rawTint === "standard" ||
    rawTint === "deep" ||
    rawTint === "rich" ||
    rawTint === "full"
      ? rawTint
      : "standard";
  return { theme, accent, ground, spark, tint };
}

function syncPlaygroundUrl(
  activeTab: PlaygroundTab,
  theme: I484ThemeId,
  accent: I484AccentValue,
  ground: I484AccentValue | undefined,
  spark: I484AccentValue | undefined,
  tint: I484TintStrength
) {
  if (typeof window === "undefined") {
    return;
  }
  const url = new URL(window.location.href);
  url.searchParams.set("tab", activeTab);
  url.searchParams.set("theme", theme);
  url.searchParams.set("accent", accent);
  if (ground && ground !== accent) {
    url.searchParams.set("ground", ground);
  } else {
    url.searchParams.delete("ground");
  }
  if (spark && spark !== accent) {
    url.searchParams.set("spark", spark);
  } else {
    url.searchParams.delete("spark");
  }
  url.searchParams.delete("trio");
  url.searchParams.set("tint", tint);
  const nextRelativeUrl = `${url.pathname}${url.search}${url.hash}`;
  const currentRelativeUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (nextRelativeUrl !== currentRelativeUrl) {
    window.history.replaceState(null, "", nextRelativeUrl);
  }
}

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

function resolveAccentMeta(accent: I484AccentValue) {
  const def = isI484AccentId(accent)
    ? I484_PALETTE.find((s) => s.id === accent)
    : undefined;
  return {
    def,
    hex: def?.hex ?? accent,
    label: def?.name ?? accent.toUpperCase(),
  };
}

function VibeShortcutBridge({
  triggerRef,
  onTrigger,
}: {
  onTrigger: (origin?: { clientX: number; clientY: number }) => void;
  triggerRef: React.RefObject<
    ((origin?: { clientX: number; clientY: number }) => void) | null
  >;
}) {
  const { startTransition } = useI484Theme();

  const triggerWithTransition = useCallback(
    (origin?: { clientX: number; clientY: number }) => {
      startTransition("pigment", () => onTrigger(origin), origin);
    },
    [onTrigger, startTransition]
  );

  useEffect(() => {
    triggerRef.current = triggerWithTransition;
    return () => {
      triggerRef.current = null;
    };
  }, [triggerRef, triggerWithTransition]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || isTypingElement(e.target)) {
        return;
      }
      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        triggerWithTransition({
          clientX: Math.round(window.innerWidth / 2),
          clientY: 60,
        });
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [triggerWithTransition]);

  return null;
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
          <span className={styles.brandTitle}>i484-ui</span>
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
                  {themeName} × {accentLabel}（{accentHex}）× 粒立ち 8/6/4px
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
            aria-label="ランダム配色抽選（Rキー）"
            onClick={(e) =>
              onShuffleVibe({ clientX: e.clientX, clientY: e.clientY })
            }
            size="sm"
            title="ランダム配色抽選 (R)"
            variant="secondary"
          >
            <Shuffle aria-hidden="true" size={14} weight="bold" />
            <span className={styles.touchHide}>
              <Kbd>R</Kbd>
            </span>
          </Button>
          <span className={styles.desktopOnlyAction}>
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
            aria-label="テーマ設定とメニューを開く"
            className={styles.mobileAccordionBtn}
            onClick={() => setMobileOpen((prev) => !prev)}
            size="sm"
            variant="secondary"
          >
            <SlidersHorizontal aria-hidden="true" size={15} weight="bold" />
            <span>設定</span>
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

function PlaygroundContent() {
  const { toast: pushToast } = useToast();
  const [initialQuery] = useState(readInitialQueryParams);
  const [activeTab, setActiveTab] = useState<PlaygroundTab>(readInitialTab);
  const [theme, setTheme] = useState<I484ThemeId>(initialQuery.theme);
  const [accent, setAccent] = useState<I484AccentValue>(initialQuery.accent);
  const [ground, setGround] = useState<I484AccentValue | undefined>(
    initialQuery.ground
  );
  const [spark, setSpark] = useState<I484AccentValue | undefined>(
    initialQuery.spark
  );
  const [tint, setTint] = useState<I484TintStrength>(initialQuery.tint);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [selectedArtId, setSelectedArtId] = useState<string | null>(null);
  const [siteWideSync, setSiteWideSync] = useState(true);
  const shuffleTriggerRef = useRef<
    ((origin?: { clientX: number; clientY: number }) => void) | null
  >(null);

  useEffect(() => {
    syncPlaygroundUrl(activeTab, theme, accent, ground, spark, tint);
  }, [activeTab, theme, accent, ground, spark, tint]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2200);
  }, []);

  const runShuffleVibe = useCallback(() => {
    const nextTheme = pickRandomItem(I484_THEMES);
    const nextTrio = pickRandomItem(I484_TRIO_PRESETS);
    const nextTint = pickRandomItem(TINT_CHOICES);
    if (!(nextTheme && nextTrio && nextTint)) {
      return;
    }
    setTheme(nextTheme.id);
    setGround(nextTrio.ground);
    setAccent(nextTrio.accent);
    setSpark(nextTrio.spark);
    setTint(nextTint);
    pushToast({
      code: "R",
      message: `${nextTheme.name} × ${nextTrio.name}（${nextTint}）`,
      tone: "accent",
    });
  }, [pushToast]);

  const triggerShuffleVibe = useCallback(
    (origin?: { clientX: number; clientY: number }) => {
      if (shuffleTriggerRef.current) {
        shuffleTriggerRef.current(origin);
      } else {
        runShuffleVibe();
      }
    },
    [runShuffleVibe]
  );

  const accentMeta = resolveAccentMeta(accent);
  const activeThemeDef =
    I484_THEMES.find((t) => t.id === theme) ?? I484_THEMES[0];
  const presetAccent: I484AccentId = accentMeta.def?.id ?? "ai";

  const effGround = ground ?? accent;
  const effSpark = spark ?? accent;
  const isTrioMode = effGround !== accent || effSpark !== accent;
  const htmlAttrs = isTrioMode
    ? `data-i484-theme="${theme}" data-i484-ground="${effGround}" data-i484-accent="${presetAccent}" data-i484-spark="${effSpark}" data-i484-tint="${tint}"`
    : `data-i484-theme="${theme}" data-i484-accent="${presetAccent}" data-i484-tint="${tint}"`;

  const exportSnippet = `<html ${htmlAttrs}>
  <head>
    <link rel="stylesheet" href="@ishibashi/i484-ui/tokens.css" />
    <link rel="stylesheet" href="@ishibashi/i484-ui/fonts.css" />
  </head>
</html>`;

  const commandItems = [
    {
      id: "action-shuffle",
      group: "クイック操作",
      label: "ランダム配色抽選（R キー）",
      keywords: "shuffle random r ランダム 抽選",
      onSelect: () => triggerShuffleVibe(),
    },
    {
      id: "action-export",
      group: "クイック操作",
      label: "配色スニペット書き出しドロワーを開く",
      keywords: "export css html theme 書き出し",
      onSelect: () => setExportOpen(true),
    },
    ...PLAYGROUND_TABS.map((tab) => ({
      id: `tab-${tab.id}`,
      group: "ページ移動",
      label: `${tab.code} ${tab.label}`,
      keywords: `${tab.id} ${tab.label} ${tab.code}`,
      onSelect: () => {
        setActiveTab(tab.id);
        notify(`${tab.label} へ移動`);
      },
    })),
    ...I484_THEMES.map((t) => ({
      id: `theme-${t.id}`,
      group: "土台（2種）",
      label: `${t.name}に切替`,
      keywords: `${t.id} ${t.name}`,
      onSelect: () => {
        setTheme(t.id);
        notify(`土台を ${t.name} に変更`);
      },
    })),
    ...I484_TRIO_PRESETS.map((preset) => ({
      id: `trio-${preset.id}`,
      group: `公式 3 色トリオ（${I484_TRIO_PRESETS.length}組）`,
      label: `${preset.name}（${preset.ground} / ${preset.accent} / ${preset.spark}）`,
      keywords: `${preset.id} ${preset.name} ${preset.ground} ${preset.accent} ${preset.spark} trio トリオ`,
      onSelect: () => {
        setGround(preset.ground);
        setAccent(preset.accent);
        setSpark(preset.spark);
        notify(`3色トリオ「${preset.name}」を適用`);
      },
    })),
    ...I484_PALETTE.map((swatch) => ({
      id: `accent-${swatch.id}`,
      group: "和顔料（24色）",
      label: `${swatch.name}（${swatch.hex}）を適用`,
      keywords: `${swatch.id} ${swatch.name} ${swatch.hex}`,
      onSelect: () => {
        setAccent(swatch.id);
        notify(`和顔料を ${swatch.name} に変更`);
      },
    })),
  ];

  return (
    <I484Provider
      accent={accent}
      className={styles.page}
      ground={ground}
      onAccentChange={setAccent}
      onGroundChange={setGround}
      onReducedMotionChange={setReducedMotion}
      onSparkChange={setSpark}
      onThemeChange={setTheme}
      onTintChange={setTint}
      reducedMotion={reducedMotion}
      spark={spark}
      theme={theme}
      tint={tint}
    >
      <VibeShortcutBridge
        onTrigger={runShuffleVibe}
        triggerRef={shuffleTriggerRef}
      />

      <PlaygroundHeader
        accentHex={accentMeta.hex}
        accentLabel={accentMeta.label}
        activeTab={activeTab}
        onOpenCmd={() => setCmdOpen(true)}
        onOpenExport={() => setExportOpen(true)}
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
            {activeThemeDef?.name} × {accentMeta.label}（{accentMeta.hex}）×
            粒立ち 8/6/4px
          </span>
        </div>

        {activeTab === "components" ? (
          <ComponentsStudioSection
            onNotify={notify}
            onOpenCmd={() => setCmdOpen(true)}
            onOpenMotionCatalog={() => setActiveTab("motion-catalog")}
          />
        ) : null}

        {activeTab === "motion-catalog" ? <MotionCatalogSection /> : null}

        {activeTab === "showcase" ? (
          <TrilogyShowcaseSection
            onSelectedArtIdChange={setSelectedArtId}
            onSiteWideSyncChange={setSiteWideSync}
            selectedArtId={selectedArtId}
            siteWideSync={siteWideSync}
          />
        ) : null}

        {activeTab === "tokens" ? <TokensStudioSection /> : null}

        {activeTab === "app-demo" ? <AppDemoSection onNotify={notify} /> : null}
      </main>

      <CommandPalette
        items={commandItems}
        onOpenChange={setCmdOpen}
        open={cmdOpen}
        placeholder="ページ移動・和顔料・土台を検索..."
      />

      <Drawer
        bandCode="EX"
        footer={<CopyButton label="スニペットをコピー" value={exportSnippet} />}
        onOpenChange={setExportOpen}
        open={exportOpen}
        title="現在の配色を書き出す"
      >
        <p className={styles.sectionDesc}>
          現在選択中の土台・和顔料・色寄せをそのまま HTML に貼り付けて使えます。
        </p>
        <pre className={styles.codeSnippet}>
          <code>{exportSnippet}</code>
        </pre>
      </Drawer>

      <ToastBanner accent={presetAccent} message={toast} />
    </I484Provider>
  );
}

export function PlaygroundApp() {
  return (
    <ToastProvider>
      <PlaygroundContent />
    </ToastProvider>
  );
}
