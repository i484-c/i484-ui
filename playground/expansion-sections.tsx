import { RiPrinterLine, RiRefreshLine, RiShuffleLine } from "@remixicon/react";
import type { CSSProperties } from "react";
import { useState } from "react";
import "../src/bridges/svg-art.css";
import type {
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

const SAMPLE_ARCH_SVG = `<svg viewBox="0 0 400 225" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="frameClip"><rect x="0" y="0" width="400" height="225" /></clipPath>
  </defs>
  <g clip-path="url(#frameClip)">
    <rect x="0" y="0" width="400" height="225" fill="var(--art-bg, #F2ECE6)" />
    <rect x="0" y="0" width="400" height="120" fill="var(--art-3, #D4B58C)" opacity="var(--art-haze-opacity, 0.18)" />
    <circle cx="322" cy="54" r="22" fill="var(--art-light, #FFFFFF)" opacity="0.92" />
    <circle class="art-mood-night-only" cx="322" cy="54" r="14" fill="var(--art-2, #255091)" opacity="0.55" />
    <rect x="0" y="172" width="400" height="53" fill="var(--art-4, #7D8A97)" opacity="0.35" />
    <rect x="52" y="88" width="64" height="84" fill="var(--art-1, #7C9BC8)" />
    <rect x="116" y="88" width="32" height="84" fill="var(--art-5, #1D3B68)" />
    <rect x="172" y="56" width="84" height="116" fill="var(--art-2, #255091)" />
    <rect x="256" y="56" width="38" height="116" fill="var(--art-shade-ink, #17263A)" />
    <rect x="192" y="78" width="16" height="22" fill="var(--art-light, #FFFFFF)" />
    <rect x="220" y="78" width="16" height="22" fill="var(--art-light, #FFFFFF)" />
    <rect class="art-mood-night-only" x="192" y="114" width="16" height="22" fill="var(--art-3, #F5D76E)" />
    <rect class="art-mood-night-only" x="220" y="114" width="16" height="22" fill="var(--art-3, #F5D76E)" />
  </g>
</svg>`;

const SAMPLE_HORIZON_SVG = `<svg viewBox="0 0 400 225" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="frameClip"><rect x="0" y="0" width="400" height="225" /></clipPath>
  </defs>
  <g clip-path="url(#frameClip)">
    <rect x="0" y="0" width="400" height="225" fill="var(--art-bg, #F2ECE6)" />
    <rect x="0" y="0" width="400" height="110" fill="var(--art-1, #7BB296)" opacity="var(--art-haze-opacity, 0.18)" />
    <polygon points="0,168 128,74 256,168" fill="var(--art-1, #6EA387)" />
    <polygon points="128,74 256,168 168,168" fill="var(--art-5, #194A33)" />
    <polygon points="168,168 292,94 400,168" fill="var(--art-2, #22734E)" />
    <polygon points="292,94 400,168 326,168" fill="var(--art-shade-ink, #132C20)" />
    <rect x="0" y="168" width="400" height="57" fill="var(--art-4, #708B7C)" opacity="0.34" />
    <circle class="art-mood-night-only" cx="92" cy="48" r="10" fill="var(--art-3, #F5D76E)" />
    <circle class="art-mood-night-only" cx="342" cy="42" r="4" fill="var(--art-light, #FFFFFF)" />
  </g>
</svg>`;

const SAMPLE_TOWER_SVG = `<svg viewBox="0 0 400 225" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="frameClip"><rect x="0" y="0" width="400" height="225" /></clipPath>
  </defs>
  <g clip-path="url(#frameClip)">
    <rect x="0" y="0" width="400" height="225" fill="var(--art-bg, #F2ECE6)" />
    <rect x="0" y="0" width="400" height="130" fill="var(--art-3, #E6B59C)" opacity="var(--art-haze-opacity, 0.18)" />
    <rect x="0" y="176" width="400" height="49" fill="var(--art-4, #967A72)" opacity="0.32" />
    <polygon points="172,176 196,42 204,42 228,176" fill="var(--art-2, #C23B2B)" />
    <polygon points="200,42 204,42 228,176 200,176" fill="var(--art-5, #7B2218)" />
    <rect x="186" y="72" width="28" height="14" fill="var(--art-light, #FFFFFF)" />
    <circle class="art-mood-night-only" cx="200" cy="36" r="7" fill="var(--art-3, #F5D76E)" />
  </g>
</svg>`;

interface ArtDeckItem {
  accent: I484AccentId;
  category: "建築" | "風景" | "幾何学";
  code: string;
  desc: string;
  id: string;
  svg: string;
  title: string;
}

const ART_DECK_SEED: ArtDeckItem[] = [
  {
    id: "art-1",
    code: "ARC-01",
    category: "建築",
    accent: "ai",
    title: "段々建築と明暗2トーン",
    desc: ".i484-art-slot 経由でカードの和顔料と土台を 108 通り自動継承。",
    svg: SAMPLE_ARCH_SVG,
  },
  {
    id: "art-2",
    code: "LND-02",
    category: "風景",
    accent: "fukamidori",
    title: "連山の尾根と水平線",
    desc: "同一の clipPath ID を持っても useId() で衝突ゼロ描画。",
    svg: SAMPLE_HORIZON_SVG,
  },
  {
    id: "art-3",
    code: "GEO-03",
    category: "幾何学",
    accent: "shu",
    title: "灯台シルエットと夜間点灯",
    desc: "夜ムードまたはダーク土台で .art-mood-night-only が静かに点灯。",
    svg: SAMPLE_TOWER_SVG,
  },
  {
    id: "art-4",
    code: "ARC-04",
    category: "建築",
    accent: "oudo",
    title: "同一SVGの別顔料バリエーション",
    desc: "同じ SVG テンプレートでもカードごとの色帯と連動して表情が変化。",
    svg: SAMPLE_ARCH_SVG,
  },
  {
    id: "art-5",
    code: "LND-05",
    category: "風景",
    accent: "seiji",
    title: "余白30%以上の静かな地平",
    desc: "ArtFrame のホバー無ズーム原則と P3 パッケージ額装を維持。",
    svg: SAMPLE_HORIZON_SVG,
  },
  {
    id: "art-6",
    code: "GEO-06",
    category: "幾何学",
    accent: "enji",
    title: "規格カード×印刷対応レイアウト",
    desc: "@media print 時は操作UIを隠しカード分断とノイズを自動抑制。",
    svg: SAMPLE_TOWER_SVG,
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

function ThemeBarSection() {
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

function MotionLabSection() {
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

function TrilogyShowcaseSection() {
  const { accent, theme, tint } = useI484Theme();
  const [artCategory, setArtCategory] = useState<string>("すべて");
  const [artMood, setArtMood] = useState<I484ArtMood>("day");
  const [artItems, setArtItems] = useState<ArtDeckItem[]>(ART_DECK_SEED);
  const [selectedArtId, setSelectedArtId] = useState<string | null>("art-1");
  const [detailOpen, setDetailOpen] = useState(false);
  const [cameraIndex, setCameraIndex] = useState(0);

  const activeAccentHex = resolveActiveHex(accent);

  let filteredArtItems: ArtDeckItem[];
  if (artCategory === "すべて") {
    filteredArtItems = artItems;
  } else if (artCategory === "空状態") {
    filteredArtItems = [];
  } else {
    filteredArtItems = artItems.filter((item) => item.category === artCategory);
  }

  const activeArtIdx = Math.max(
    0,
    filteredArtItems.findIndex((item) => item.id === selectedArtId)
  );
  const activeArtItem = filteredArtItems[activeArtIdx] ?? artItems[0];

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
          09. 3部作ライブショーケース（i484-ui × i484-svg-art × i484-slides）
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
              <code>bridges/svg-art.css</code>{" "}
              が現在の土台・色寄せ・カード単位の和顔料を <code>--art-1</code>〜
              <code>--art-5</code> と <code>--art-haze-opacity</code>{" "}
              へ自動変換します。下のカードをクリックすると{" "}
              <code>CardDetailSheet</code> が開き、内部の{" "}
              <code>CameraStage</code> で3つの視点を巡回できます。
            </p>
            <div className={styles.flexRow}>
              <Button
                onClick={() => {
                  if (activeArtItem) {
                    openArtDetail(activeArtItem.id);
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
          <div className={`i484-art-slot ${styles.artSlotFrame}`}>
            <ArtFrame
              caption={`ACTIVE BRIDGE: ${theme} × ${tint} × ${activeAccentHex.toUpperCase()}`}
              mat="gallery"
              plateCode="TRI-00"
              ratio="16/9"
            >
              <I484Art
                aspectRatio="16 / 9"
                mood={artMood}
                reveal
                svg={SAMPLE_ARCH_SVG}
              />
            </ArtFrame>
          </div>
        }
        ratio="5-7"
        ruled
      />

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

      {filteredArtItems.length > 0 ? (
        <CardDeck alignRows columns={3} keyboardNavigation>
          {filteredArtItems.map((item, idx) => {
            const isSelected = selectedArtId === item.id;
            return (
              <Card
                accent={item.accent}
                interactive
                key={item.id}
                onClick={() => openArtDetail(item.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openArtDetail(item.id);
                  }
                }}
                role="button"
                selected={isSelected}
                tabIndex={0}
                variant="package"
              >
                <CardBand
                  index={String(idx + 1).padStart(2, "0")}
                  label={`${item.category} / ${item.code}`}
                  meta={item.accent}
                />
                <div className={`i484-art-slot ${styles.artSlotFrame}`}>
                  <ArtFrame mat="none" plateCode={item.code} ratio="16/9">
                    <I484Art
                      aspectRatio="16 / 9"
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
                  action={isSelected ? "詳細を表示 ↗" : "詳細を開く →"}
                  meta={item.code}
                />
              </Card>
            );
          })}
        </CardDeck>
      ) : (
        <EmptyState
          action={
            <Button
              onClick={() => setArtCategory("すべて")}
              size="sm"
              variant="primary"
            >
              すべて表示へ戻す
            </Button>
          }
          art={<I484Art variant="box-empty" />}
          bandLabel="EMPTY / BUILT-IN ART"
          description="EmptyState に内蔵の 1px 幾何線画 <I484Art variant='box-empty' /> を直接挿し込み、現在の和顔料と土台へ自動追従します。"
          title="該当するアートカードがありません"
        />
      )}

      {activeArtItem ? (
        <CardDetailSheet
          accent={activeArtItem.accent}
          bandIndex={String(activeArtIdx + 1).padStart(2, "0")}
          bandLabel={`${activeArtItem.category} / ${activeArtItem.title}`}
          bandMeta={activeArtItem.code}
          footer={
            <div className={styles.flexRow}>
              <Button
                onClick={() => stepArtDetail(-1)}
                size="sm"
                variant="secondary"
              >
                ← 前のカード
              </Button>
              <Button
                onClick={() => stepArtDetail(1)}
                size="sm"
                variant="primary"
              >
                次のカード →
              </Button>
            </div>
          }
          onNext={() => stepArtDetail(1)}
          onOpenChange={setDetailOpen}
          onPrev={() => stepArtDetail(-1)}
          open={detailOpen}
          transitionId={activeArtItem.id}
        >
          <div className={styles.stack}>
            <CameraStage
              accent={activeArtItem.accent}
              activeIndex={cameraIndex}
              dotGrid
              onActiveIndexChange={setCameraIndex}
              ratio="16/9"
              showHud
              stops={CAMERA_STOPS}
            >
              <div
                className={`i484-art-slot ${styles.stageCanvas}`}
                data-i484-accent={activeArtItem.accent}
              >
                <ArtFrame
                  caption={`${activeArtItem.code} · ${activeArtItem.accent}`}
                  mat="thin"
                  plateCode={activeArtItem.code}
                  ratio="16/9"
                >
                  <I484Art
                    aspectRatio="16 / 9"
                    mood={artMood}
                    svg={activeArtItem.svg}
                  />
                </ArtFrame>
              </div>
            </CameraStage>

            <p className={styles.deckDesc}>{activeArtItem.desc}</p>
            <span className={styles.sectionNote}>
              CameraStage の右下 HUD またはキーボード ← / →
              で3つのカメラ視点を滑らかにパン・ズームできます。
            </span>
          </div>
        </CardDetailSheet>
      ) : null}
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
