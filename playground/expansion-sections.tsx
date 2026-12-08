import { RiPrinterLine, RiRefreshLine, RiShuffleLine } from "@remixicon/react";
import type { CSSProperties } from "react";
import { useState } from "react";
import "../src/bridges/svg-art.css";
import type {
  ArtFrameFocus,
  ArtFrameRatio,
  CameraStop,
  FieldStatus,
  I484AccentId,
  I484ArtMood,
  I484TintStrength,
  StampTone,
} from "../src/index.ts";
import {
  ArtFrame,
  Badge,
  Button,
  CameraStage,
  Card,
  CardBand,
  CardBody,
  CardDeck,
  CardDetailSheet,
  CardSpecFooter,
  Checkbox,
  CopyButton,
  EmptyState,
  Field,
  FilterChip,
  getRelativeLuminance,
  I484_PALETTE,
  I484_THEMES,
  I484Art,
  IndexRail,
  Input,
  isI484AccentId,
  ScaleProgress,
  SegmentedControl,
  Separator,
  SpecGrid,
  SplitHero,
  Stamp,
  SwatchStrip,
  Switch,
  ThemeBar,
  useI484Theme,
} from "../src/index.ts";
import styles from "./app.module.css";
import miyajimaSvg from "./assets/02-miyajima-torii.svg?raw";
import matterhornSvg from "./assets/03-matterhorn-lake.svg?raw";
import eiffelSvg from "./assets/04-eiffel-tower.svg?raw";
import msmSvg from "./assets/06-mont-saint-michel.svg?raw";
import {
  AmbientTimeWidget,
  PersistentSlideStage,
  SplitCurtainCompare,
} from "./trilogy-stage.tsx";

export interface ArtDeckItem {
  accent: I484AccentId;
  category: "建築" | "風景" | "幾何学";
  code: string;
  desc: string;
  fileName: string;
  focus: ArtFrameFocus;
  id: string;
  ratio: ArtFrameRatio;
  svg: string;
  title: string;
  variationOffset?: number;
}

export const ART_DECK_SEED: ArtDeckItem[] = [
  {
    id: "art-miyajima",
    code: "FIG-01",
    category: "建築",
    accent: "shu",
    focus: "center",
    ratio: "16/10",
    title: "宮島・大鳥居",
    fileName: "02-miyajima-torii.svg",
    desc: "i484-svg-art 実作品。和顔料を .i484-art-slot 経由で 108 通り自動同期。",
    svg: miyajimaSvg,
  },
  {
    id: "art-eiffel",
    code: "FIG-02",
    category: "幾何学",
    accent: "ai",
    focus: "top",
    ratio: "16/10",
    title: "エッフェル塔",
    fileName: "04-eiffel-tower.svg",
    desc: "縦長シルエットを ArtFrame ratio='16/10' + focus='top' で均一高さに収容。",
    svg: eiffelSvg,
  },
  {
    id: "art-matterhorn",
    code: "FIG-03",
    category: "風景",
    accent: "fukamidori",
    focus: "center",
    ratio: "16/10",
    title: "マッターホルン湖",
    fileName: "03-matterhorn-lake.svg",
    desc: "水面反射と山脈の 2 トーン陰影。暗背景でも明度逆転なし。",
    svg: matterhornSvg,
  },
  {
    id: "art-msm",
    code: "FIG-04",
    category: "建築",
    accent: "seiji",
    focus: "bottom",
    ratio: "16/10",
    title: "モン・サン＝ミッシェル",
    fileName: "06-mont-saint-michel.svg",
    desc: "海面と尖塔のシルエットを 3 土台×12 顔料×3 濃度でリアルタイム変身。",
    svg: msmSvg,
  },
  {
    id: "art-miyajima-oudo",
    code: "FIG-05",
    category: "風景",
    accent: "oudo",
    focus: "center",
    ratio: "16/10",
    title: "宮島・隣接色バリエーション",
    fileName: "02-miyajima-torii.svg（ID 名前空間検証）",
    desc: "同一 SVG でも useId() 名前空間化＋隣接色相＆deep でニュアンス差別化。",
    svg: miyajimaSvg,
    variationOffset: 1,
  },
  {
    id: "art-matterhorn-enji",
    code: "FIG-06",
    category: "幾何学",
    accent: "enji",
    focus: "center",
    ratio: "16/10",
    title: "マッターホルン・深色バリエーション",
    fileName: "03-matterhorn-lake.svg（ID 名前空間検証）",
    desc: "隣接色相＋deep 濃度を自動適用し、全体同期時でも奥行きある配色を確認。",
    svg: matterhornSvg,
    variationOffset: 2,
  },
];

const CAMERA_STOPS: readonly CameraStop[] = [
  {
    id: "overview",
    label: "全体構図 (1.0x)",
    note: "余白比率と和顔料5色グラデーションの全体バランス",
    x: 0,
    y: 0,
    scale: 1,
  },
  {
    id: "detail",
    label: "主構造クローズアップ (1.45x)",
    note: "線なしフラット面と --art-shade-ink のコントラスト確認",
    x: -24,
    y: -14,
    scale: 1.45,
  },
  {
    id: "horizon",
    label: "地平と霧の層 (1.28x)",
    note: "3土台×3色寄せで切り替わる --art-haze-opacity を観察",
    x: 28,
    y: 18,
    scale: 1.28,
  },
];

const RAIL_ITEMS = [
  { id: "overview", code: "01", label: "思想と骨格", accent: "ai" as const },
  { id: "pigments", code: "02", label: "和顔料12色", accent: "shu" as const },
  {
    id: "motion",
    code: "03",
    label: "すーっ×スポンっ",
    accent: "fukamidori" as const,
  },
  {
    id: "trilogy",
    code: "04",
    label: "3部作ブリッジ",
    accent: "seiji" as const,
  },
];

const STAMP_CYCLE: ReadonlyArray<{
  code: string;
  label: string;
  tone: StampTone;
}> = [
  { code: "01", label: "OK", tone: "success" },
  { code: "02", label: "NEW", tone: "accent" },
  { code: "03", label: "WARN", tone: "warning" },
  { code: "04", label: "ERR", tone: "danger" },
  { code: "05", label: "SPEC", tone: "ink" },
];

type MotionMode = "normal" | "slow" | "reduced";
type LabView = "preview" | "code";

const MOTION_MODE_OPTIONS: ReadonlyArray<{ label: string; value: MotionMode }> =
  [
    { value: "normal", label: "1.0x 標準" },
    { value: "slow", label: "0.25x スロー (×4)" },
    { value: "reduced", label: "Reduced Motion" },
  ];

const LAB_VIEW_OPTIONS: ReadonlyArray<{ label: string; value: LabView }> = [
  { value: "preview", label: "Preview" },
  { value: "code", label: "Code" },
];

const TINT_SEGMENT_OPTIONS: ReadonlyArray<{
  label: string;
  value: I484TintStrength;
}> = [
  { value: "minimal", label: "ミニマル" },
  { value: "standard", label: "スタンダード" },
  { value: "deep", label: "ディープ" },
];

function resolveActiveHex(accent: string): string {
  if (isI484AccentId(accent)) {
    const def = I484_PALETTE.find((item) => item.id === accent);
    return def ? def.hex : "#255091";
  }
  return accent;
}

export function ThemeBarSection() {
  const { accent, setAccent, setTint, theme, tint } = useI484Theme();
  const [railVal, setRailVal] = useState("overview");

  const activeSwatchId: I484AccentId = isI484AccentId(accent) ? accent : "ai";
  const activeAccentHex = resolveActiveHex(accent);
  const activeLuminance = getRelativeLuminance(activeAccentHex);
  const isHighLightness = activeLuminance >= 0.55;
  const computedInk = activeLuminance >= 0.197 ? "#161616" : "#FFFFFF";

  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <h2 className={styles.sectionTitle}>
          07. Live ThemeBar / SwatchStrip / SegmentedControl &amp; IndexRail
        </h2>
        <span className={styles.sectionNote}>
          12色連結スウォッチ・任意 #RRGGBB 輝度監視・OKLCH 色寄せ切替
        </span>
      </div>

      <ThemeBar allowCustomAccent />

      <div className={styles.luminanceBar}>
        <label className={styles.colorPickerLabel}>
          <span>カスタム #RRGGBB</span>
          <input
            aria-label="カスタムアクセントカラー（HEX）"
            className={styles.colorPickerInput}
            onChange={(e) => {
              const hex = e.target.value as `#${string}`;
              if (hex.startsWith("#")) {
                setAccent(hex);
              }
            }}
            type="color"
            value={activeAccentHex}
          />
        </label>
        <span className={styles.monoMetric}>
          HEX: {activeAccentHex.toUpperCase()}
        </span>
        <span className={styles.monoMetric}>
          getRelativeLuminance = {activeLuminance.toFixed(3)}
        </span>
        <Badge tone={isHighLightness ? "warning" : "success"}>
          {isHighLightness ? "高明度・自動抑制 ON (L ≥ 0.55)" : "標準明度"}
        </Badge>
        <Badge tone="neutral">自動インク: {computedInk}</Badge>
      </div>

      <div className={styles.twoCol}>
        <Card variant="package">
          <CardBand
            index="7A"
            label="SwatchStrip & SegmentedControl（隙間0px連結＋滑走ハイライト）"
          />
          <CardBody>
            <p className={styles.mutedText}>
              和顔料12色を 0px で連結した <code>SwatchStrip</code>{" "}
              と、選択セルの境界線だけを抜いて滑走する{" "}
              <code>SegmentedControl</code>。
            </p>
            <SwatchStrip
              ariaLabel="和顔料12色スウォッチ"
              onValueChange={(next) => setAccent(next)}
              showActiveName
              value={activeSwatchId}
            />
            <Separator />
            <div className={styles.flexRow}>
              <span className={styles.clusterLabel}>色寄せ強度</span>
              <SegmentedControl
                ariaLabel="色寄せ強度"
                onValueChange={setTint}
                options={TINT_SEGMENT_OPTIONS}
                size="sm"
                value={tint}
              />
            </div>
          </CardBody>
        </Card>

        <Card variant="package">
          <CardBand index="7B" label="IndexRail（和顔料の色帯ナビ）" />
          <CardBody>
            <IndexRail
              items={RAIL_ITEMS}
              onChange={setRailVal}
              value={railVal}
            />
            <p className={styles.mutedText}>
              選択中セクション:{" "}
              <strong>{RAIL_ITEMS.find((i) => i.id === railVal)?.label}</strong>
              （土台: {theme} / 色寄せ: {tint}）
            </p>
          </CardBody>
        </Card>
      </div>
    </section>
  );
}

export function MotionLabSection() {
  const { reducedMotion, setReducedMotion } = useI484Theme();
  const [motionMode, setMotionMode] = useState<MotionMode>(
    reducedMotion ? "reduced" : "normal"
  );
  const [labView, setLabView] = useState<LabView>("preview");
  const [pressCount, setPressCount] = useState(0);
  const [switchChecked, setSwitchChecked] = useState(true);
  const [checkChecked, setCheckChecked] = useState(true);
  const [checkIndeterminate, setCheckIndeterminate] = useState(false);
  const [fieldValue, setFieldValue] = useState("i484-p3-spec");
  const [fieldStatus, setFieldStatus] = useState<FieldStatus>("idle");
  const [stampIdx, setStampIdx] = useState(0);
  const [specCount, setSpecCount] = useState(42);
  const [specLatency, setSpecLatency] = useState(18);
  const [progressVal, setProgressVal] = useState(65);

  function handleMotionModeChange(next: MotionMode) {
    setMotionMode(next);
    setReducedMotion(next === "reduced");
  }

  const activeStamp = STAMP_CYCLE[stampIdx % STAMP_CYCLE.length] ?? {
    code: "01",
    label: "OK",
    tone: "success" as const,
  };

  let motionLabStyle: CSSProperties | undefined;
  if (motionMode === "slow") {
    motionLabStyle = { "--i484-dur-scale": 4 } as CSSProperties;
  }

  let fieldErrorText: string | undefined;
  if (fieldStatus === "error") {
    fieldErrorText =
      "規格コードが一致しません（240ms マイクロシェイクでフィードバック）";
  }

  const durScaleValue = motionMode === "slow" ? 4 : 1;
  const motionLabSnippet = `<div style={{ "--i484-dur-scale": ${durScaleValue} }}>
  <Button variant="primary">2拍子アクション ({${pressCount}})</Button>
  <Switch checked={${switchChecked}} label="Precision Thumb Stretch" />
  <Checkbox checked={${checkChecked}} indeterminate={${checkIndeterminate}} label="2拍子チェック" />
  <Field label="規格コード" status="${fieldStatus}" counter={{ current: ${fieldValue.length}, max: 20 }}>
    <Input value="${fieldValue}" />
  </Field>
  <Stamp code="${activeStamp.code}" label="${activeStamp.label}" tone="${activeStamp.tone}" />
  <SpecGrid columns={2} items={[{ key: "count", code: "01", label: "コンポーネント", value: ${specCount}, rolling: true }]} />
  <ScaleProgress label="パッケージ進捗" threshold={80} value={${progressVal}} completeStamp />
</div>`;

  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <h2 className={styles.sectionTitle}>
          08. Motion Lab（1.0x / 0.25x スロー / Reduced Motion 試打室）
        </h2>
        <div className={styles.flexRow}>
          <SegmentedControl
            ariaLabel="モーション速度モード"
            onValueChange={handleMotionModeChange}
            options={MOTION_MODE_OPTIONS}
            size="sm"
            value={motionMode}
          />
          <SegmentedControl
            ariaLabel="表示切替"
            onValueChange={setLabView}
            options={LAB_VIEW_OPTIONS}
            size="sm"
            value={labView}
          />
        </div>
      </div>

      {labView === "preview" ? (
        <div className={styles.motionStage} style={motionLabStyle}>
          <div className={styles.twoCol}>
            <Card variant="package">
              <CardBand
                index="8A"
                label="2拍子 Button / Switch 伸縮 / Checkbox / Field 検証"
              />
              <CardBody>
                <div className={styles.flexRow}>
                  <Button
                    onClick={() => setPressCount((n) => n + 1)}
                    size="sm"
                    variant="primary"
                  >
                    2拍子ボタン ({pressCount})
                  </Button>
                  <Button
                    onClick={() => setPressCount((n) => n + 1)}
                    size="sm"
                    variant="ink-wipe"
                  >
                    インク幕引き
                  </Button>
                  <Button
                    onClick={() => setStampIdx((i) => i + 1)}
                    size="sm"
                    variant="secondary"
                  >
                    打刻切替
                  </Button>
                  <Stamp
                    code={activeStamp.code}
                    label={activeStamp.label}
                    tone={activeStamp.tone}
                  />
                </div>

                <Separator />

                <div className={styles.stack}>
                  <Switch
                    checked={switchChecked}
                    label="Switch Precision Thumb Stretch（ON/OFF 両端で 21px 伸縮）"
                    onCheckedChange={setSwitchChecked}
                  />
                  <div className={styles.flexRow}>
                    <Checkbox
                      checked={checkChecked}
                      indeterminate={checkIndeterminate}
                      label="Checkbox 2拍子（枠反転→一筆チェック）"
                      onCheckedChange={(next) => {
                        setCheckIndeterminate(false);
                        setCheckChecked(next);
                      }}
                    />
                    <Button
                      onClick={() => setCheckIndeterminate((v) => !v)}
                      size="sm"
                      variant="ghost"
                    >
                      {checkIndeterminate ? "確定へ戻す" : "中間状態 (—)"}
                    </Button>
                  </div>
                </div>

                <Separator />

                <Field
                  counter={{ current: fieldValue.length, max: 20 }}
                  description="エラー時は 240ms マイクロシェイク、正常時は右端に一筆チェックが着地"
                  error={fieldErrorText}
                  label="規格コード検証（Field フィードバック）"
                  status={fieldStatus}
                >
                  <Input
                    onChange={(e) => {
                      setFieldValue(e.target.value);
                      setFieldStatus("idle");
                    }}
                    value={fieldValue}
                  />
                </Field>
                <div className={styles.flexRow}>
                  <Button
                    onClick={() => setFieldStatus("error")}
                    size="sm"
                    variant="danger"
                  >
                    エラー（微振動）
                  </Button>
                  <Button
                    onClick={() => setFieldStatus("valid")}
                    size="sm"
                    variant="secondary"
                  >
                    正常（一筆チェック）
                  </Button>
                  <Button
                    onClick={() => setFieldStatus("idle")}
                    size="sm"
                    variant="ghost"
                  >
                    リセット
                  </Button>
                </div>
              </CardBody>
            </Card>

            <Card variant="package">
              <CardBand
                index="8B"
                label="SpecGrid + RollingValue / ScaleProgress（閾値＋100%刻印）"
              />
              <CardBody>
                <SpecGrid
                  columns={2}
                  items={[
                    {
                      key: "components",
                      code: "01",
                      label: "登録コンポーネント",
                      value: specCount,
                      rolling: true,
                      delta: { label: "+2", tone: "positive" },
                    },
                    {
                      key: "latency",
                      code: "02",
                      label: "応答レイテンシ (ms)",
                      value: specLatency,
                      rolling: true,
                      delta: { label: "60fps", tone: "accent" },
                    },
                    {
                      key: "scale",
                      code: "03",
                      label: "時間倍率",
                      value: `${durScaleValue}.0x`,
                      mono: true,
                    },
                    {
                      key: "radius",
                      code: "04",
                      label: "角丸規格",
                      value: "2px / 1px",
                      mono: true,
                    },
                  ]}
                />

                <div className={styles.flexRow}>
                  <Button
                    onClick={() => {
                      setSpecCount((n) => n + 3);
                      setSpecLatency((n) => (n >= 28 ? 12 : n + 4));
                    }}
                    size="sm"
                    variant="secondary"
                  >
                    <RiRefreshLine aria-hidden="true" size={14} />
                    数値をロール更新
                  </Button>
                </div>

                <Separator />

                <ScaleProgress
                  completeStamp
                  label="パッケージ進捗（閾値 80% / 100% で完了刻印）"
                  threshold={80}
                  ticks={10}
                  value={progressVal}
                />

                <div className={styles.flexRow}>
                  {[0, 45, 80, 100].map((v) => (
                    <Button
                      key={v}
                      onClick={() => setProgressVal(v)}
                      size="sm"
                      variant={progressVal === v ? "primary" : "secondary"}
                    >
                      {v}%
                    </Button>
                  ))}
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      ) : (
        <Card variant="package">
          <CardBand
            index="CODE"
            label="Motion Lab ライブスニペット（現在の操作状態を反映）"
          />
          <CardBody>
            <div className={styles.codeHeader}>
              <span className={styles.codeLabel}>
                TSX / --i484-dur-scale: {durScaleValue}
              </span>
              <CopyButton label="コードをコピー" value={motionLabSnippet} />
            </div>
            <pre className={styles.codeBlock}>{motionLabSnippet}</pre>
          </CardBody>
        </Card>
      )}
    </section>
  );
}

function resolveCompanionAccent(
  currentAccent: string,
  offset: number
): I484AccentId | undefined {
  if (!isI484AccentId(currentAccent)) {
    return undefined;
  }
  const idx = I484_PALETTE.findIndex((p) => p.id === currentAccent);
  if (idx < 0) {
    return undefined;
  }
  const next = I484_PALETTE[(idx + offset) % I484_PALETTE.length];
  return next?.id;
}

function resolveDeckCardTone(
  item: ArtDeckItem,
  idx: number,
  siteWideSync: boolean,
  companionMix: boolean,
  accent: string,
  activeAccentLabel: string
): {
  cardAccent: I484AccentId | undefined;
  cardTint: I484TintStrength | undefined;
  footerMeta: string;
} {
  if (!siteWideSync) {
    return {
      cardAccent: item.accent,
      cardTint: undefined,
      footerMeta: item.accent,
    };
  }
  if (item.variationOffset !== undefined) {
    const comp = resolveCompanionAccent(accent, item.variationOffset);
    return {
      cardAccent: comp,
      cardTint: "deep",
      footerMeta: comp ? `${comp} · deep` : "deep",
    };
  }
  if (companionMix && (idx === 1 || idx === 2)) {
    const comp = resolveCompanionAccent(accent, idx);
    return {
      cardAccent: comp,
      cardTint: undefined,
      footerMeta: comp ?? activeAccentLabel,
    };
  }
  return {
    cardAccent: undefined,
    cardTint: undefined,
    footerMeta: activeAccentLabel,
  };
}

function TrilogyArtDeckGrid({
  items,
  selectedArtId,
  siteWideSync,
  companionMix,
  accent,
  activeAccentLabel,
  artMood,
  onOpenDetail,
  onResetCategory,
}: {
  accent: string;
  activeAccentLabel: string;
  artMood: I484ArtMood;
  companionMix: boolean;
  items: ArtDeckItem[];
  onOpenDetail: (id: string) => void;
  onResetCategory: () => void;
  selectedArtId: string | null;
  siteWideSync: boolean;
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        action={
          <Button onClick={onResetCategory} size="sm" variant="primary">
            すべて表示へ戻す
          </Button>
        }
        art={<I484Art variant="box-empty" />}
        bandLabel="EMPTY / BUILT-IN ART"
        description="EmptyState に内蔵の 1px 幾何線画 <I484Art variant='box-empty' /> を直接挿し込み、現在の和顔料と土台へ自動追従します。"
        title="該当するアートカードがありません"
      />
    );
  }

  return (
    <CardDeck alignRows columns={3} keyboardNavigation>
      {items.map((item, idx) => {
        const isSelected = selectedArtId === item.id;
        const { cardAccent, cardTint, footerMeta } = resolveDeckCardTone(
          item,
          idx,
          siteWideSync,
          companionMix,
          accent,
          activeAccentLabel
        );

        return (
          <Card
            accent={cardAccent}
            data-i484-tint={cardTint}
            interactive
            key={item.id}
            onClick={() => onOpenDetail(item.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onOpenDetail(item.id);
              }
            }}
            role="button"
            selected={isSelected}
            tabIndex={0}
            variant="package"
          >
            <CardBand
              index={String(idx + 1).padStart(2, "0")}
              label={item.category}
              meta={item.code}
            />
            <div className={`i484-art-slot ${styles.artSlotFrame}`}>
              <ArtFrame bleed focus={item.focus} mat="none" ratio="16/10">
                <I484Art
                  aspectRatio="16 / 10"
                  mood={artMood}
                  reveal
                  svg={item.svg}
                />
              </ArtFrame>
            </div>
            <CardBody>
              <h3 className={styles.deckTitle}>{item.title}</h3>
              <p className={styles.deckDesc}>{item.desc}</p>
            </CardBody>
            <CardSpecFooter
              action={isSelected ? "連携中 →" : "詳細 →"}
              meta={footerMeta}
            />
          </Card>
        );
      })}
    </CardDeck>
  );
}

function TrilogyDetailSheet({
  item,
  index,
  open,
  siteWideSync,
  artMood,
  cameraIndex,
  onCameraIndexChange,
  onOpenChange,
  onStep,
}: {
  artMood: I484ArtMood;
  cameraIndex: number;
  index: number;
  item: ArtDeckItem | undefined;
  onCameraIndexChange: (next: number) => void;
  onOpenChange: (open: boolean) => void;
  onStep: (delta: number) => void;
  open: boolean;
  siteWideSync: boolean;
}) {
  if (!item) {
    return null;
  }
  const sheetAccent = siteWideSync ? undefined : item.accent;

  return (
    <CardDetailSheet
      accent={sheetAccent}
      bandIndex={String(index + 1).padStart(2, "0")}
      bandLabel={`${item.category} / ${item.title}`}
      bandMeta={item.code}
      footer={
        <div className={styles.flexRow}>
          <Button onClick={() => onStep(-1)} size="sm" variant="secondary">
            ← 前のカード
          </Button>
          <Button onClick={() => onStep(1)} size="sm" variant="primary">
            次のカード →
          </Button>
        </div>
      }
      onNext={() => onStep(1)}
      onOpenChange={onOpenChange}
      onPrev={() => onStep(-1)}
      open={open}
      transitionId={item.id}
    >
      <div className={styles.stack}>
        <CameraStage
          accent={sheetAccent}
          activeIndex={cameraIndex}
          dotGrid
          onActiveIndexChange={onCameraIndexChange}
          ratio="16/9"
          showHud
          stops={CAMERA_STOPS}
        >
          <div
            className={`i484-art-slot ${styles.stageCanvas}`}
            data-i484-accent={sheetAccent}
          >
            <ArtFrame
              caption={`${item.title}（${item.fileName}）`}
              focus={item.focus}
              mat="thin"
              plateCode={item.code}
              ratio="16/10"
            >
              <I484Art aspectRatio="16 / 10" mood={artMood} svg={item.svg} />
            </ArtFrame>
          </div>
        </CameraStage>

        <p className={styles.deckDesc}>{item.desc}</p>
        <span className={styles.sectionNote}>
          CameraStage の右下 HUD またはキーボード ← / →
          で3つのカメラ視点を滑らかにパン・ズームできます。
        </span>
      </div>
    </CardDetailSheet>
  );
}

export interface TrilogyShowcaseProps {
  onPrintSimChange?: (next: boolean) => void;
  onSelectedArtIdChange?: (id: string | null) => void;
  onSiteWideSyncChange?: (next: boolean) => void;
  printSim?: boolean;
  selectedArtId?: string | null;
  siteWideSync?: boolean;
}

function findArtById(
  items: ArtDeckItem[],
  id: string
): ArtDeckItem | undefined {
  return items.find((item) => item.id === id) ?? items[0];
}

function filterArtByCategory(
  items: ArtDeckItem[],
  category: string
): ArtDeckItem[] {
  if (category === "すべて") {
    return items;
  }
  if (category === "空状態") {
    return [];
  }
  return items.filter((item) => item.category === category);
}

function resolveShowcaseArtworks(
  items: ArtDeckItem[],
  selectedArtId: string | null
) {
  const selected = selectedArtId
    ? findArtById(items, selectedArtId)
    : undefined;
  const heroArt = selected ?? findArtById(items, "art-miyajima");
  return {
    heroArt,
    slideArt: selected ?? findArtById(items, "art-eiffel"),
    curtainArt: selected ?? findArtById(items, "art-msm"),
    ambientArt: selected ?? findArtById(items, "art-matterhorn"),
    detailArt: selected ?? heroArt,
  };
}

export function TrilogyShowcaseSection({
  siteWideSync: controlledSync,
  onSiteWideSyncChange,
  selectedArtId: controlledArtId,
  onSelectedArtIdChange,
  printSim: controlledPrintSim,
  onPrintSimChange,
}: TrilogyShowcaseProps = {}) {
  const { accent, theme, tint } = useI484Theme();
  const [artCategory, setArtCategory] = useState<string>("すべて");
  const [artMood, setArtMood] = useState<I484ArtMood>("day");
  const [artItems, setArtItems] = useState<ArtDeckItem[]>(ART_DECK_SEED);
  const [internalArtId, setInternalArtId] = useState<string | null>(null);
  const [internalSync, setInternalSync] = useState<boolean>(true);
  const [companionMix, setCompanionMix] = useState<boolean>(false);
  const [internalPrintSim, setInternalPrintSim] = useState<boolean>(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [cameraIndex, setCameraIndex] = useState(0);

  const siteWideSync = controlledSync ?? internalSync;
  const setSiteWideSync = onSiteWideSyncChange ?? setInternalSync;
  const selectedArtId =
    controlledArtId === undefined ? internalArtId : controlledArtId;
  const setSelectedArtId = onSelectedArtIdChange ?? setInternalArtId;
  const printSim = controlledPrintSim ?? internalPrintSim;
  const setPrintSim = onPrintSimChange ?? setInternalPrintSim;

  const activeAccentHex = resolveActiveHex(accent);
  const activeAccentLabel = isI484AccentId(accent)
    ? accent
    : activeAccentHex.toUpperCase();

  const filteredArtItems = filterArtByCategory(artItems, artCategory);
  const activeArtIdx = Math.max(
    0,
    filteredArtItems.findIndex((item) => item.id === selectedArtId)
  );
  const { ambientArt, curtainArt, detailArt, heroArt, slideArt } =
    resolveShowcaseArtworks(artItems, selectedArtId);

  function openArtDetail(id: string) {
    setSelectedArtId(id);
    setCameraIndex(0);
    setDetailOpen(true);
  }

  function stepArtDetail(delta: number) {
    if (filteredArtItems.length === 0) {
      return;
    }
    const nextIdx =
      (activeArtIdx + delta + filteredArtItems.length) %
      filteredArtItems.length;
    const nextItem = filteredArtItems[nextIdx];
    if (nextItem) {
      setSelectedArtId(nextItem.id);
      setCameraIndex(0);
    }
  }

  function shuffleArtItems() {
    setArtItems((prev) => {
      const next = [...prev];
      const first = next.shift();
      if (first) {
        next.push(first);
      }
      return next;
    });
  }

  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <h2 className={styles.sectionTitle}>
          01. 3部作ライブショーケース（i484-ui × i484-svg-art × i484-slides）
        </h2>
        <div className={styles.flexRow}>
          <Button onClick={shuffleArtItems} size="sm" variant="secondary">
            <RiShuffleLine aria-hidden="true" size={14} />
            並び替え（すーっ）
          </Button>
          <Button
            onClick={() => setArtMood((m) => (m === "day" ? "night" : "day"))}
            size="sm"
            variant="secondary"
          >
            ムード: {artMood === "day" ? "昼 (day)" : "夜 (night)"}
          </Button>
          <Button onClick={() => window.print()} size="sm" variant="secondary">
            <RiPrinterLine aria-hidden="true" size={14} />
            印刷プレビュー
          </Button>
        </div>
      </div>

      <SplitHero
        bleedSide="right"
        bleedTone="stock"
        lead={
          <div className={styles.heroLead}>
            <div className={styles.flexRow}>
              <Stamp code="3-TRI" label="108通り同期" tone="accent" />
              <Badge tone="soft">.i484-art-slot 接続済み</Badge>
            </div>
            <h3 className={styles.heroTitle}>
              同じ構造に、和顔料と土台を流すだけで
              UI・SVGアート・スライドが同時変身
            </h3>
            <p className={styles.heroBody}>
              <code>bridges/svg-art.css</code> が現在の土台・色寄せ・和顔料を{" "}
              <code>--art-1</code>〜<code>--art-5</code> と{" "}
              <code>--art-haze-opacity</code>{" "}
              へ自動変換します。カードをクリックすると下の常設スライドが即座に差し替わり、
              <code>CardDetailSheet</code> で <code>CameraStage</code>{" "}
              を操作できます。
            </p>
            <div className={styles.flexRow}>
              <Button
                onClick={() => {
                  if (heroArt) {
                    openArtDetail(heroArt.id);
                  }
                }}
                size="sm"
                variant="primary"
              >
                CameraStage を開く
              </Button>
              <Button
                onClick={() => setArtCategory("空状態")}
                size="sm"
                variant="secondary"
              >
                EmptyState (box-empty) を見る
              </Button>
            </div>
          </div>
        }
        media={
          <div
            className={`i484-art-slot ${styles.artSlotFrame}`}
            data-active-theme={theme}
          >
            <ArtFrame
              caption={`ACTIVE BRIDGE: ${theme} × ${tint} × ${activeAccentHex.toUpperCase()}`}
              focus={heroArt?.focus ?? "center"}
              mat="gallery"
              plateCode="TRI-00"
              ratio="16/10"
            >
              <I484Art
                aspectRatio="16 / 10"
                mood={artMood}
                reveal
                svg={heroArt?.svg ?? miyajimaSvg}
              />
            </ArtFrame>
          </div>
        }
        ratio="5-7"
        ruled
      />

      <p className={styles.guideStrip}>
        ① 上バーで色・土台を変更 → ② カードで作品を切替 → ③
        スライド・比較・時間帯で挙動を確認
      </p>

      {/* B. Site-Wide Sync vs Multi-Pigment Deck Toolbar */}
      <div className={styles.sectionHead}>
        <div className={styles.flexRow}>
          {["すべて", "建築", "風景", "幾何学", "空状態"].map((cat) => (
            <FilterChip
              key={cat}
              onClick={() => setArtCategory(cat)}
              selected={artCategory === cat}
            >
              {cat}
            </FilterChip>
          ))}
        </div>
        <div className={styles.flexRow}>
          <SegmentedControl
            ariaLabel="デッキ配色モード"
            onValueChange={(next) => setSiteWideSync(next === "site")}
            options={[
              { value: "site", label: "全体同期 (Site-Wide)" },
              { value: "multi", label: "個別顔料 (Multi-Pigment)" },
            ]}
            size="sm"
            value={siteWideSync ? "site" : "multi"}
          />
          {siteWideSync ? (
            <Switch
              checked={companionMix}
              label="隣接色相ミックス"
              onCheckedChange={setCompanionMix}
            />
          ) : null}
        </div>
      </div>

      <TrilogyArtDeckGrid
        accent={accent}
        activeAccentLabel={activeAccentLabel}
        artMood={artMood}
        companionMix={companionMix}
        items={filteredArtItems}
        onOpenDetail={openArtDetail}
        onResetCategory={() => setArtCategory("すべて")}
        selectedArtId={selectedArtId}
        siteWideSync={siteWideSync}
      />

      {/* 02. Persistent 5-Slide Interactive Stage */}
      {slideArt ? (
        <PersistentSlideStage
          artMood={artMood}
          artwork={slideArt}
          onPrintSimChange={setPrintSim}
          printSim={printSim}
        />
      ) : null}

      {/* 03 & 04. Split Curtain Compare + Ambient Time Slider */}
      {curtainArt && ambientArt ? (
        <div className={styles.twoCol}>
          <SplitCurtainCompare artMood={artMood} artwork={curtainArt} />
          <AmbientTimeWidget artwork={ambientArt} />
        </div>
      ) : null}

      <TrilogyDetailSheet
        artMood={artMood}
        cameraIndex={cameraIndex}
        index={activeArtIdx}
        item={detailArt}
        onCameraIndexChange={setCameraIndex}
        onOpenChange={setDetailOpen}
        onStep={stepArtDetail}
        open={detailOpen}
        siteWideSync={siteWideSync}
      />
    </section>
  );
}

export function PrintTokensView({
  onOpenExport,
  paperSafeSim: controlledPaperSafe,
  onPaperSafeSimChange,
}: {
  onOpenExport?: () => void;
  onPaperSafeSimChange?: (next: boolean) => void;
  paperSafeSim?: boolean;
}) {
  const { accent, setAccent, setTheme, setTint, theme, tint } = useI484Theme();
  const [internalPaperSafe, setInternalPaperSafe] = useState(true);
  const paperSafeSim = controlledPaperSafe ?? internalPaperSafe;
  const setPaperSafeSim = onPaperSafeSimChange ?? setInternalPaperSafe;

  const activePreset = isI484AccentId(accent)
    ? I484_PALETTE.find((item) => item.id === accent)
    : undefined;
  const activeHex = activePreset?.hex ?? accent;
  const lum = getRelativeLuminance(activeHex);
  const inkHex = lum >= 0.197 ? "#161616" : "#FFFFFF";
  const isHighLum = lum >= 0.55;

  const htmlSnippet = `<html data-i484-theme="${theme}" data-i484-accent="${accent}" data-i484-tint="${tint}"${paperSafeSim ? ' data-i484-print="paper-safe"' : ""}>`;
  const bridgeSnippet = `@import "@ishibashi/i484-ui/tokens.css";
@import "@ishibashi/i484-ui/bridges/svg-art.css";
@import "@ishibashi/i484-ui/bridges/slides.css";
@import "@ishibashi/i484-ui/print.css";`;

  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <div>
          <h2 className={styles.sectionTitle}>
            Print &amp; Tokens（108 通り OKLCH
            トークン監査・印刷模擬・書き出し）
          </h2>
          <span className={styles.sectionNote}>
            --i484-accent-ui / --i484-warning-ink / paper-safe
            印刷フォールバック
          </span>
        </div>
        <div className={styles.flexRow}>
          <Switch
            checked={paperSafeSim}
            label="paper-safe 印刷模擬"
            onCheckedChange={setPaperSafeSim}
          />
          <Button onClick={() => window.print()} size="sm" variant="secondary">
            <RiPrinterLine aria-hidden="true" size={14} />
            実印刷プレビュー
          </Button>
          {onOpenExport ? (
            <Button onClick={onOpenExport} size="sm" variant="primary">
              テーマ書き出しドロワー
            </Button>
          ) : null}
        </div>
      </div>

      <div className={styles.twoCol}>
        <Card variant="package">
          <CardBand
            index="PT"
            label="108 通り OKLCH コントラスト確認（3土台 × 12和顔料 × 3濃度）"
          />
          <CardBody>
            <div className={styles.luminanceBar}>
              <span
                aria-hidden="true"
                className={styles.swatchDot}
                style={{ backgroundColor: activeHex }}
              />
              <span>
                現在: <strong>{activePreset?.name ?? "カスタム"}</strong> (
                {activeHex})
              </span>
              <Badge tone="soft">L = {lum.toFixed(3)}</Badge>
              <Badge tone={isHighLum ? "warning" : "neutral"}>
                {isHighLum ? "高明度自動抑制 ON" : "標準コントラスト"}
              </Badge>
              <Badge tone="neutral">INK: {inkHex}</Badge>
            </div>

            <div className={styles.flexRow}>
              {I484_THEMES.map((t) => (
                <Button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  size="sm"
                  variant={theme === t.id ? "primary" : "secondary"}
                >
                  {t.name}
                </Button>
              ))}
              {(["minimal", "standard", "deep"] as const).map((mode) => (
                <Button
                  key={mode}
                  onClick={() => setTint(mode)}
                  size="sm"
                  variant={tint === mode ? "primary" : "secondary"}
                >
                  {mode}
                </Button>
              ))}
            </div>

            <div className={styles.paletteRow}>
              {I484_PALETTE.map((swatch) => (
                <button
                  aria-pressed={accent === swatch.id}
                  className={`${styles.swatchBtn} ${accent === swatch.id ? styles.swatchBtnActive : ""}`}
                  key={swatch.id}
                  onClick={() => setAccent(swatch.id)}
                  type="button"
                >
                  <span
                    aria-hidden="true"
                    className={styles.swatchDot}
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <span>{swatch.name}</span>
                  <span className={styles.swatchHex}>{swatch.hex}</span>
                </button>
              ))}
            </div>

            <div className={styles.flexRow}>
              <Badge tone="success">成功 #22734E</Badge>
              <Badge tone="warning">警告 #D6941E（墨文字）</Badge>
              <Badge tone="danger">危険 #C23B2B</Badge>
              <Badge tone="accent">accent-ui 視認保証</Badge>
            </div>
          </CardBody>
        </Card>

        <Card variant="package">
          <CardBand
            index="PR"
            label="@media print 模擬プレビュー ＆ スニペット"
          />
          <CardBody>
            <div
              className={styles.printSimBox}
              data-i484-accent={isI484AccentId(accent) ? accent : undefined}
              data-i484-theme={paperSafeSim ? "light" : theme}
              data-i484-tint={paperSafeSim ? "minimal" : tint}
            >
              <div className={styles.printSimHead}>
                <Stamp
                  code="A4"
                  label={paperSafeSim ? "PAPER-SAFE" : "EXACT"}
                  tone="ink"
                />
                <span className={styles.sectionNote}>
                  影・スクロールバー・操作UI (.i484-print-hide) を自動除去
                </span>
              </div>
              <SpecGrid
                columns={2}
                items={[
                  {
                    key: "theme",
                    label: "印刷土台",
                    value: paperSafeSim ? "light (白紙)" : theme,
                  },
                  {
                    key: "accent",
                    label: "和顔料",
                    value: activePreset?.name ?? activeHex,
                  },
                  { key: "break", label: "改ページ保護", value: "avoid" },
                  {
                    key: "grain",
                    label: "紙繊維ノイズ",
                    value: "display: none",
                  },
                ]}
              />
            </div>

            <div className={styles.codeBlock}>
              <div className={styles.codeBlockHead}>
                <span>HTML 属性</span>
                <CopyButton label="コピー" size="sm" value={htmlSnippet} />
              </div>
              <pre className={styles.codePre}>{htmlSnippet}</pre>
            </div>

            <div className={styles.codeBlock}>
              <div className={styles.codeBlockHead}>
                <span>CSS サブパス・ブリッジ</span>
                <CopyButton label="コピー" size="sm" value={bridgeSnippet} />
              </div>
              <pre className={styles.codePre}>{bridgeSnippet}</pre>
            </div>
          </CardBody>
        </Card>
      </div>
    </section>
  );
}

export function ExpansionSections() {
  return (
    <>
      <ThemeBarSection />
      <MotionLabSection />
      <TrilogyShowcaseSection />
    </>
  );
}
