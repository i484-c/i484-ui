import {
  CaretLeft,
  CaretRight,
  CornersIn,
  CornersOut,
  Crosshair,
  Printer,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import type {
  ArtFrameFocus,
  CameraStop,
  I484AccentId,
  I484ArtMood,
  I484ThemeId,
} from "../src/index.ts";
import {
  ArtFrame,
  Badge,
  Button,
  CameraStage,
  Card,
  CardBand,
  CardBody,
  I484_PALETTE,
  I484_THEMES,
  I484Art,
  Stamp,
  useI484Theme,
} from "../src/index.ts";
import appStyles from "./app.module.css";
import styles from "./trilogy-stage.module.css";

export interface SlideArtworkInput {
  accent: I484AccentId;
  code: string;
  focus: ArtFrameFocus;
  id: string;
  svg: string;
  title: string;
}

const SLIDE_CAMERA_STOPS: readonly CameraStop[] = [
  {
    id: "wide",
    label: "1.0x 全景",
    note: "16:9 版面の全体バランスと和顔料5色グラデーション",
    x: 0,
    y: 0,
    scale: 1,
  },
  {
    id: "focal-a",
    label: "2.1x 主構造ズーム",
    note: "SVG ベクター無劣化拡大 — 線なしフラット面のキレを確認",
    x: -34,
    y: -18,
    scale: 2.1,
  },
  {
    id: "focal-b",
    label: "2.35x 陰影と水面",
    note: "--art-5 と --art-shade-ink の暗部コントラスト観察",
    x: 38,
    y: 26,
    scale: 2.35,
  },
  {
    id: "reset",
    label: "1.0x 引き戻し",
    note: "すーっ (420ms) で全体構図へ復帰",
    x: 0,
    y: 0,
    scale: 1,
  },
];

const SLIDE_TABS = [
  { code: "01", label: "Cover" },
  { code: "02", label: "Split-Bleed" },
  { code: "03", label: "CameraStage" },
  { code: "04", label: "Section Invert" },
  { code: "05", label: "FocusList" },
] as const;

const FOCUS_ITEMS = [
  {
    num: "01",
    title: "単一トークン源泉（tokens.css）",
    desc: "3土台 × 12和顔料 × 3濃度が --slide-* と --art-* へ同時に波及。",
  },
  {
    num: "02",
    title: "無劣化ベクター演出（CameraStage）",
    desc: "SVG を 2.35x まで拡大しても輪郭が滲まず、印刷時は自動で 1.0x へ平坦化。",
  },
  {
    num: "03",
    title: "配布物と画面の両立（@media print）",
    desc: "紙繊維ノイズ除去・FocusList 全点灯・paper-safe 白紙切替を標準搭載。",
  },
] as const;

function SlideBodyContent({
  slideIndex,
  artwork,
  artMood,
  cameraStopIdx,
  onCameraStopChange,
  focusIdx,
  onFocusChange,
  printSim,
  themeName,
  accentLabel,
}: {
  accentLabel: string;
  artMood: I484ArtMood;
  artwork: SlideArtworkInput;
  cameraStopIdx: number;
  focusIdx: number;
  onCameraStopChange: (next: number) => void;
  onFocusChange: (next: number) => void;
  printSim: boolean;
  slideIndex: number;
  themeName: string;
}) {
  if (slideIndex === 0) {
    return (
      <div className={`${styles.slideInner} ${styles.slideCover}`}>
        <div className={styles.slideCoverText}>
          <div className={appStyles.flexRow}>
            <Stamp code="01" label="COVER" tone="accent" />
            <Badge tone="soft">{artwork.code}</Badge>
          </div>
          <h4 className={styles.slideTitle}>{artwork.title}</h4>
          <p className={styles.slideLead}>
            <code>bridges/slides.css</code> と <code>bridges/svg-art.css</code>{" "}
            が同時接続。現在: {themeName} × {accentLabel}。
          </p>
        </div>
        <div className={`i484-art-slot ${styles.slideArtPane}`}>
          <ArtFrame bleed focus={artwork.focus} mat="none" ratio="16/10">
            <I484Art aspectRatio="16 / 10" mood={artMood} svg={artwork.svg} />
          </ArtFrame>
        </div>
      </div>
    );
  }

  if (slideIndex === 1) {
    return (
      <div className={`${styles.slideInner} ${styles.slideSplitBleed}`}>
        <div className={styles.slideInvertLeft}>
          <Stamp code="02" label="SPLIT-BLEED" tone="accent" />
          <h4 className={styles.slideInvertTitle}>
            左・墨黒の主張 × 右・フルブリード SVG
          </h4>
          <p className={styles.slideInvertBody}>
            見出しを墨黒（#141413）へ落とし、右半分へ実作品 {artwork.code}{" "}
            を全面断ち切り配置。ThemeBar の和顔料変更に即応します。
          </p>
        </div>
        <div className={`i484-art-slot ${styles.slideArtPane}`}>
          <ArtFrame bleed focus={artwork.focus} mat="none" ratio="16/10">
            <I484Art aspectRatio="16 / 10" mood={artMood} svg={artwork.svg} />
          </ArtFrame>
        </div>
      </div>
    );
  }

  if (slideIndex === 2) {
    if (printSim) {
      return (
        <div className={styles.slideCameraWrap}>
          <div className={`i484-art-slot ${styles.slideCameraFlat}`}>
            <ArtFrame bleed focus={artwork.focus} mat="none" ratio="16/9">
              <I484Art aspectRatio="16 / 9" mood={artMood} svg={artwork.svg} />
            </ArtFrame>
            <span className={styles.slidePrintBadge}>
              PRINT MODE: CameraStage scale(1.0x) 平坦化
            </span>
          </div>
        </div>
      );
    }

    return (
      <div className={styles.slideCameraWrap}>
        <CameraStage
          activeIndex={cameraStopIdx}
          dotGrid
          onActiveIndexChange={onCameraStopChange}
          ratio="16/9"
          showHud
          stops={SLIDE_CAMERA_STOPS}
        >
          <div
            className="i484-art-slot"
            style={{ width: "100%", height: "100%" }}
          >
            <ArtFrame bleed focus={artwork.focus} mat="none" ratio="16/9">
              <I484Art aspectRatio="16 / 9" mood={artMood} svg={artwork.svg} />
            </ArtFrame>
          </div>
        </CameraStage>
      </div>
    );
  }

  if (slideIndex === 3) {
    return (
      <div
        className={`${styles.slideInvertFull} i484-tone-invert`}
        data-i484-theme="dark"
      >
        <div className={styles.slideInvertMeta}>
          <div className={appStyles.flexRow}>
            <Stamp code="04" label="SECTION INVERT" tone="accent" />
            <Badge tone="neutral">.i484-tone-invert</Badge>
          </div>
          <h4 className={styles.slideInvertTitle}>
            暗転スライドで SVG トークンが自動変身
          </h4>
          <p className={styles.slideInvertBody}>
            同一の {artwork.code} が暗背景専用の <code>--art-5</code>
            （L=0.10）と <code>--art-shade-ink</code>
            （L=0.06）へ自動切替され、浮きを防ぎます。
          </p>
        </div>
        <div className={styles.slideInvertArtWrap}>
          <div className="i484-art-slot" style={{ width: "100%" }}>
            <ArtFrame
              caption={`${artwork.code} — DARK INVERT AUTO-BRIDGE`}
              focus={artwork.focus}
              mat="thin"
              plateCode="INV-04"
              ratio="16/10"
            >
              <I484Art aspectRatio="16 / 10" mood={artMood} svg={artwork.svg} />
            </ArtFrame>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.slideFocusGrid}>
      <div className={styles.focusListCol}>
        <div className={appStyles.flexRow}>
          <Stamp code="05" label="OVERVIEW · FOCUSLIST" tone="accent" />
          {printSim ? <Badge tone="success">印刷時: 全項目点灯</Badge> : null}
        </div>
        {FOCUS_ITEMS.map((item, idx) => {
          const isLit = printSim || focusIdx === idx;
          return (
            <button
              aria-pressed={isLit}
              className={`${styles.focusItemBtn} ${isLit ? styles.focusItemActive : ""}`}
              key={item.num}
              onClick={() => onFocusChange(idx)}
              type="button"
            >
              <span className={styles.focusItemNum}>{item.num}</span>
              <span>
                <span className={styles.focusItemTitle}>{item.title}</span>
                <span className={styles.focusItemDesc}>{item.desc}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className={`i484-art-slot ${styles.slideArtPane}`}>
        <ArtFrame bleed focus={artwork.focus} mat="thin" ratio="16/10">
          <I484Art aspectRatio="16 / 10" mood={artMood} svg={artwork.svg} />
        </ArtFrame>
      </div>
    </div>
  );
}

export function PersistentSlideStage({
  artwork,
  artMood,
  printSim,
  onPrintSimChange,
}: {
  artMood: I484ArtMood;
  artwork: SlideArtworkInput;
  onPrintSimChange: (next: boolean) => void;
  printSim: boolean;
}) {
  const { accent, theme } = useI484Theme();
  const [slideIndex, setSlideIndex] = useState(0);
  const [cameraStopIdx, setCameraStopIdx] = useState(0);
  const [focusIdx, setFocusIdx] = useState(0);
  const [laserOn, setLaserOn] = useState(false);
  const [laserPos, setLaserPos] = useState<{ x: number; y: number } | null>(
    null
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const fsViewportRef = useRef<HTMLDivElement | null>(null);

  const themeName = I484_THEMES.find((t) => t.id === theme)?.name ?? theme;
  const accentLabel =
    I484_PALETTE.find((p) => p.id === accent)?.name ?? accent.toUpperCase();

  function stepSlide(delta: number) {
    setSlideIndex(
      (prev) => (prev + delta + SLIDE_TABS.length) % SLIDE_TABS.length
    );
  }

  useEffect(() => {
    if (!isFullscreen) {
      return;
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsFullscreen(false);
      } else if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        setSlideIndex((prev) => (prev + 1) % SLIDE_TABS.length);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setSlideIndex(
          (prev) => (prev - 1 + SLIDE_TABS.length) % SLIDE_TABS.length
        );
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen]);

  useEffect(() => {
    const el = isFullscreen ? fsViewportRef.current : viewportRef.current;
    if (!(el && laserOn)) {
      return;
    }
    function onMove(e: globalThis.MouseEvent) {
      if (!el) {
        return;
      }
      const rect = el.getBoundingClientRect();
      setLaserPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
    function onLeave() {
      setLaserPos(null);
    }
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [laserOn, isFullscreen]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) {
      return;
    }
    let startX = 0;
    let startY = 0;
    function onTouchStart(e: TouchEvent) {
      const [touch] = e.touches;
      if (!touch) {
        return;
      }
      startX = touch.clientX;
      startY = touch.clientY;
    }
    function onTouchEnd(e: TouchEvent) {
      const [touch] = e.changedTouches;
      if (!touch) {
        return;
      }
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;
      if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy)) {
        const delta = dx < 0 ? 1 : -1;
        setSlideIndex(
          (prev) => (prev + delta + SLIDE_TABS.length) % SLIDE_TABS.length
        );
      }
    }
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchend", onTouchEnd);
    };
  }, []);

  return (
    <div className={styles.stageSection}>
      <div className={styles.stageToolbar}>
        <div>
          <h3 className={appStyles.sectionTitle}>
            02. 常設ステージ：i484-slides × i484-svg-art 連携（全 5 枚）
          </h3>
          <span className={appStyles.sectionNote}>
            カード選択で SVG が即座に差し替わり、左右スワイプやボタンで 5
            枚を巡回できます
          </span>
        </div>
        <div className={appStyles.flexRow}>
          <span className={styles.laserControl}>
            <Button
              onClick={() => {
                setLaserOn((prev) => !prev);
                setLaserPos(null);
              }}
              size="sm"
              variant={laserOn ? "primary" : "secondary"}
            >
              <Crosshair aria-hidden="true" size={14} weight="bold" />
              レーザー: {laserOn ? "ON" : "OFF"}
            </Button>
          </span>
          <Button
            onClick={() => onPrintSimChange(!printSim)}
            size="sm"
            variant={printSim ? "primary" : "secondary"}
          >
            <Printer aria-hidden="true" size={14} weight="bold" />
            @media print 模擬: {printSim ? "ON" : "OFF"}
          </Button>
          <Button
            onClick={() => setIsFullscreen(true)}
            size="sm"
            variant="primary"
          >
            <CornersOut aria-hidden="true" size={14} weight="bold" />
            全画面プレゼン
          </Button>
        </div>
      </div>

      <section
        aria-label="i484-slides 連携ステージ"
        className={styles.slideDeckShell}
      >
        <div
          className={`${styles.slideViewport} ${laserOn ? styles.slideViewportLaser : ""} ${printSim ? styles.slideViewportPrint : ""}`}
          ref={viewportRef}
        >
          <SlideBodyContent
            accentLabel={accentLabel}
            artMood={artMood}
            artwork={artwork}
            cameraStopIdx={cameraStopIdx}
            focusIdx={focusIdx}
            onCameraStopChange={setCameraStopIdx}
            onFocusChange={setFocusIdx}
            printSim={printSim}
            slideIndex={slideIndex}
            themeName={themeName}
          />
          {laserOn && laserPos ? (
            <span
              aria-hidden="true"
              className={styles.laserDot}
              style={{ left: `${laserPos.x}px`, top: `${laserPos.y}px` }}
            />
          ) : null}
        </div>

        <div className={styles.slideFooterBar}>
          <div className={styles.slideMiniNav}>
            {SLIDE_TABS.map((tab, idx) => (
              <button
                aria-pressed={slideIndex === idx}
                className={`${styles.slideNavBtn} ${slideIndex === idx ? styles.slideNavBtnActive : ""}`}
                key={tab.code}
                onClick={() => setSlideIndex(idx)}
                type="button"
              >
                <span className={styles.slideNavCode}>{tab.code}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          <div className={appStyles.flexRow}>
            <span className={appStyles.deckMeta}>
              SLIDE {String(slideIndex + 1).padStart(2, "0")} / 05 ·{" "}
              {artwork.code}
            </span>
            <Button
              aria-label="前のスライド"
              className={styles.slideStepBtn}
              onClick={() => stepSlide(-1)}
              size="sm"
              variant="secondary"
            >
              <CaretLeft aria-hidden="true" size={16} weight="bold" />
            </Button>
            <Button
              aria-label="次のスライド"
              className={styles.slideStepBtn}
              onClick={() => stepSlide(1)}
              size="sm"
              variant="secondary"
            >
              <CaretRight aria-hidden="true" size={16} weight="bold" />
            </Button>
          </div>
        </div>
      </section>

      {isFullscreen ? (
        <div
          aria-label="全画面プレゼンモード"
          aria-modal="true"
          className={styles.fsBackdrop}
          role="dialog"
        >
          <div className={styles.fsStageFrame}>
            <div
              className={`${styles.slideViewport} ${laserOn ? styles.slideViewportLaser : ""} ${printSim ? styles.slideViewportPrint : ""}`}
              ref={fsViewportRef}
            >
              <SlideBodyContent
                accentLabel={accentLabel}
                artMood={artMood}
                artwork={artwork}
                cameraStopIdx={cameraStopIdx}
                focusIdx={focusIdx}
                onCameraStopChange={setCameraStopIdx}
                onFocusChange={setFocusIdx}
                printSim={printSim}
                slideIndex={slideIndex}
                themeName={themeName}
              />
              {laserOn && laserPos ? (
                <span
                  aria-hidden="true"
                  className={styles.laserDot}
                  style={{ left: `${laserPos.x}px`, top: `${laserPos.y}px` }}
                />
              ) : null}
            </div>
          </div>

          <div className={styles.fsControls}>
            <div className={styles.slideMiniNav}>
              {SLIDE_TABS.map((tab, idx) => (
                <button
                  aria-pressed={slideIndex === idx}
                  className={`${styles.slideNavBtn} ${slideIndex === idx ? styles.slideNavBtnActive : ""}`}
                  key={tab.code}
                  onClick={() => setSlideIndex(idx)}
                  type="button"
                >
                  <span className={styles.slideNavCode}>{tab.code}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
            <div className={appStyles.flexRow}>
              <span className={appStyles.deckMeta}>
                {String(slideIndex + 1).padStart(2, "0")} / 05 · ←/→ · ESC
              </span>
              <Button
                aria-label="前のスライド"
                onClick={() => stepSlide(-1)}
                size="sm"
                variant="secondary"
              >
                <CaretLeft aria-hidden="true" size={14} weight="bold" />
              </Button>
              <Button
                aria-label="次のスライド"
                onClick={() => stepSlide(1)}
                size="sm"
                variant="secondary"
              >
                <CaretRight aria-hidden="true" size={14} weight="bold" />
              </Button>
              <Button
                onClick={() => {
                  setLaserOn((prev) => !prev);
                  setLaserPos(null);
                }}
                size="sm"
                variant={laserOn ? "primary" : "secondary"}
              >
                <Crosshair aria-hidden="true" size={14} weight="bold" />
                レーザー
              </Button>
              <Button
                onClick={() => setIsFullscreen(false)}
                size="sm"
                variant="primary"
              >
                <CornersIn aria-hidden="true" size={14} weight="bold" />
                終了
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ============================================================================
 * D1. Split Curtain Compare
 * ============================================================================ */

const COMPARE_ACCENT_OPTIONS: readonly I484AccentId[] = [
  "shu",
  "ai",
  "fukamidori",
  "kihada",
  "enji",
  "seiji",
];

function CurtainCardSurface({
  artwork,
  label,
  themeId,
  accentId,
  artMood,
  align,
}: {
  accentId: string;
  align: "left" | "right";
  artMood: I484ArtMood;
  artwork: SlideArtworkInput;
  label: string;
  themeId: I484ThemeId;
}) {
  return (
    <div>
      <div
        className={`${styles.curtainCornerRow} ${align === "right" ? styles.curtainCornerRight : styles.curtainCornerLeft}`}
      >
        <Stamp code={themeId.toUpperCase()} label={label} tone="accent" />
        <Badge tone="soft">{accentId}</Badge>
      </div>
      <Card variant="package">
        <CardBand
          index={align === "left" ? "L" : "R"}
          label={align === "left" ? artwork.title : ""}
          meta={align === "right" ? artwork.title : ""}
        />
        <div className="i484-art-slot" style={{ width: "100%" }}>
          <ArtFrame bleed focus={artwork.focus} mat="none" ratio="16/10">
            <I484Art aspectRatio="16 / 10" mood={artMood} svg={artwork.svg} />
          </ArtFrame>
        </div>
      </Card>
    </div>
  );
}

export function SplitCurtainCompare({
  artwork,
  artMood,
}: {
  artMood: I484ArtMood;
  artwork: SlideArtworkInput;
}) {
  const { accent, theme, tint } = useI484Theme();
  const [splitPct, setSplitPct] = useState(50);
  const [compareTheme, setCompareTheme] = useState<I484ThemeId>("dark");
  const [compareAccent, setCompareAccent] = useState<I484AccentId>("shu");

  const resolvedCompareTheme: I484ThemeId =
    compareTheme === theme && theme === "dark" ? "light" : compareTheme;

  return (
    <Card variant="package">
      <CardBand
        index="03"
        label="テーマ比較カーテン（Split Curtain Compare）"
        meta={`${splitPct}%`}
      />
      <CardBody>
        <div className={styles.curtainControls}>
          <div className={styles.stageToolbar}>
            <span className={appStyles.sectionNote}>
              左右ドラッグで左（現在）と右（比較）をリアルタイム比較
            </span>
            <div className={appStyles.flexRow}>
              {I484_THEMES.map((t) => (
                <Button
                  key={t.id}
                  onClick={() => setCompareTheme(t.id)}
                  size="sm"
                  variant={
                    resolvedCompareTheme === t.id ? "primary" : "secondary"
                  }
                >
                  右:{t.name}
                </Button>
              ))}
            </div>
          </div>
          <div className={styles.curtainSwatchGrid}>
            {COMPARE_ACCENT_OPTIONS.map((id) => {
              const def = I484_PALETTE.find((p) => p.id === id);
              return (
                <button
                  aria-label={`比較和顔料: ${def?.name ?? id}`}
                  aria-pressed={compareAccent === id}
                  className={`${styles.curtainSwatchBtn} ${compareAccent === id ? styles.curtainSwatchBtnActive : ""}`}
                  key={id}
                  onClick={() => setCompareAccent(id)}
                  type="button"
                >
                  <span
                    aria-hidden="true"
                    className={appStyles.swatchDot}
                    style={{ backgroundColor: def?.hex }}
                  />
                  <span>{def?.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.curtainStage}>
          {/* Left base layer: Current live theme */}
          <div
            className={styles.curtainLayer}
            data-i484-accent={accent.startsWith("#") ? undefined : accent}
            data-i484-theme={theme}
            data-i484-tint={tint}
          >
            <CurtainCardSurface
              accentId={accent}
              align="left"
              artMood={artMood}
              artwork={artwork}
              label={`現在: ${theme}`}
              themeId={theme}
            />
          </div>

          {/* Right clipped layer: Comparison theme */}
          <div
            aria-hidden="true"
            className={styles.curtainOverlay}
            data-i484-accent={compareAccent}
            data-i484-theme={resolvedCompareTheme}
            data-i484-tint={tint}
            style={{ clipPath: `inset(0 0 0 ${splitPct}%)` }}
          >
            <CurtainCardSurface
              accentId={compareAccent}
              align="right"
              artMood={artMood}
              artwork={artwork}
              label={`比較: ${resolvedCompareTheme}`}
              themeId={resolvedCompareTheme}
            />
          </div>

          <div
            aria-hidden="true"
            className={styles.curtainDivider}
            style={{ left: `${splitPct}%` }}
          >
            <span className={styles.curtainKnob}>⇔</span>
          </div>

          <input
            aria-label="テーマ比較カーテン分割位置"
            className={styles.curtainRange}
            max={92}
            min={8}
            onChange={(e) => setSplitPct(Number(e.target.value))}
            type="range"
            value={splitPct}
          />
        </div>
      </CardBody>
    </Card>
  );
}
