import { RiPrinterLine, RiRefreshLine, RiShuffleLine } from "@remixicon/react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { I484ArtMood, StampTone } from "../src/index.ts";
import {
  Button,
  Card,
  CardBand,
  CardBody,
  CardDeck,
  CardMedia,
  CardSpecFooter,
  EmptyState,
  FilterChip,
  I484_MOTION,
  I484_SPRING_GLIDE,
  I484_SPRING_POP,
  I484_VARIANTS,
  I484Art,
  IndexRail,
  PigmentPicker,
  ScaleProgress,
  SpecGrid,
  SpecRow,
  Stamp,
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
    <circle cx="322" cy="54" r="22" fill="var(--art-light, #FFFFFF)" opacity="0.9" />
    <circle class="art-mood-night-only" cx="322" cy="54" r="14" fill="var(--art-seed, #255091)" opacity="0.55" />
    <rect x="0" y="172" width="400" height="53" fill="color-mix(in oklch, var(--art-seed, #255091) 28%, var(--art-bg, #F2ECE6))" />
    <rect x="52" y="88" width="64" height="84" fill="color-mix(in oklch, var(--art-seed, #255091) 52%, var(--art-light, #FFFFFF))" />
    <rect x="116" y="88" width="32" height="84" fill="color-mix(in oklch, var(--art-seed, #255091) 78%, #121212)" />
    <rect x="172" y="56" width="84" height="116" fill="var(--art-seed, #255091)" />
    <rect x="256" y="56" width="38" height="116" fill="color-mix(in oklch, var(--art-seed, #255091) 70%, #121212)" />
    <rect x="192" y="78" width="16" height="22" fill="var(--art-light, #FFFFFF)" />
    <rect x="220" y="78" width="16" height="22" fill="var(--art-light, #FFFFFF)" />
    <rect class="art-mood-night-only" x="192" y="114" width="16" height="22" fill="#F5D76E" />
    <rect class="art-mood-night-only" x="220" y="114" width="16" height="22" fill="#F5D76E" />
  </g>
</svg>`;

const SAMPLE_HORIZON_SVG = `<svg viewBox="0 0 400 225" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="frameClip"><rect x="0" y="0" width="400" height="225" /></clipPath>
  </defs>
  <g clip-path="url(#frameClip)">
    <rect x="0" y="0" width="400" height="225" fill="var(--art-bg, #F2ECE6)" />
    <polygon points="0,168 128,74 256,168" fill="color-mix(in oklch, var(--art-seed, #22734E) 62%, var(--art-light, #FFFFFF))" />
    <polygon points="128,74 256,168 168,168" fill="color-mix(in oklch, var(--art-seed, #22734E) 76%, #121212)" />
    <polygon points="168,168 292,94 400,168" fill="var(--art-seed, #22734E)" />
    <rect x="0" y="168" width="400" height="57" fill="color-mix(in oklch, var(--art-seed, #22734E) 32%, var(--art-bg, #F2ECE6))" />
    <circle class="art-mood-night-only" cx="92" cy="48" r="10" fill="#F5D76E" />
    <circle class="art-mood-night-only" cx="342" cy="42" r="4" fill="var(--art-light, #FFFFFF)" />
  </g>
</svg>`;

const SAMPLE_TOWER_SVG = `<svg viewBox="0 0 400 225" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="frameClip"><rect x="0" y="0" width="400" height="225" /></clipPath>
  </defs>
  <g clip-path="url(#frameClip)">
    <rect x="0" y="0" width="400" height="225" fill="var(--art-bg, #F2ECE6)" />
    <rect x="0" y="176" width="400" height="49" fill="color-mix(in oklch, var(--art-seed, #C23B2B) 26%, var(--art-bg, #F2ECE6))" />
    <polygon points="172,176 196,42 204,42 228,176" fill="var(--art-seed, #C23B2B)" />
    <polygon points="200,42 204,42 228,176 200,176" fill="color-mix(in oklch, var(--art-seed, #C23B2B) 72%, #121212)" />
    <rect x="186" y="72" width="28" height="14" fill="var(--art-light, #FFFFFF)" />
    <circle class="art-mood-night-only" cx="200" cy="36" r="7" fill="#F5D76E" />
  </g>
</svg>`;

interface ArtDeckItem {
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
    title: "段々建築と明暗2トーン",
    desc: "カードのローカル和顔料を --art-seed に自動継承。",
    svg: SAMPLE_ARCH_SVG,
  },
  {
    id: "art-2",
    code: "LND-02",
    category: "風景",
    title: "連山の尾根と水平線",
    desc: "同一の clipPath ID を持っても useId() で衝突ゼロ。",
    svg: SAMPLE_HORIZON_SVG,
  },
  {
    id: "art-3",
    code: "GEO-03",
    category: "幾何学",
    title: "灯台シルエットと夜間点灯",
    desc: "夜ムードまたはダーク土台で .art-mood-night-only が点灯。",
    svg: SAMPLE_TOWER_SVG,
  },
  {
    id: "art-4",
    code: "ARC-04",
    category: "建築",
    title: "同一SVGの別顔料バリエーション",
    desc: "同じ SVG テンプレートでもカードごとの色帯と連動。",
    svg: SAMPLE_ARCH_SVG,
  },
  {
    id: "art-5",
    code: "LND-05",
    category: "風景",
    title: "余白30%以上の静かな地平",
    desc: "CardMedia 内のホバー無ズーム原則をそのまま維持。",
    svg: SAMPLE_HORIZON_SVG,
  },
  {
    id: "art-6",
    code: "GEO-06",
    category: "幾何学",
    title: "規格カード×印刷対応レイアウト",
    desc: "@media print 時は操作UIを隠しカード分断を防止。",
    svg: SAMPLE_TOWER_SVG,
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

const STAMP_CYCLE: Array<{ label: string; tone: StampTone }> = [
  { label: "OK", tone: "success" },
  { label: "NEW", tone: "accent" },
  { label: "WARN", tone: "warning" },
  { label: "ERR", tone: "danger" },
  { label: "SPEC", tone: "neutral" },
];

export function ExpansionSections() {
  const { reducedMotion, setReducedMotion, theme, tint } = useI484Theme();
  const [railVal, setRailVal] = useState("overview");
  const [glideToggle, setGlideToggle] = useState(false);
  const [popSeq, setPopSeq] = useState(1);
  const [comboSeq, setComboSeq] = useState(1);
  const [progressVal, setProgressVal] = useState(65);
  const [specCount, setSpecCount] = useState(42);
  const [specLatency, setSpecLatency] = useState(18);
  const [stampIdx, setStampIdx] = useState(0);

  const [artCategory, setArtCategory] = useState<string>("すべて");
  const [artMood, setArtMood] = useState<I484ArtMood>("day");
  const [artItems, setArtItems] = useState<ArtDeckItem[]>(ART_DECK_SEED);
  const [selectedArtId, setSelectedArtId] = useState<string | null>("art-1");

  let filteredArtItems: ArtDeckItem[];
  if (artCategory === "すべて") {
    filteredArtItems = artItems;
  } else if (artCategory === "空状態") {
    filteredArtItems = [];
  } else {
    filteredArtItems = artItems.filter((item) => item.category === artCategory);
  }

  const activeStamp = STAMP_CYCLE[stampIdx % STAMP_CYCLE.length];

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
    <>
      {/* 07. Live ThemeBar & IndexRail */}
      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>
            07. Live ThemeBar &amp; IndexRail（公式テーマ切替＆色帯レール）
          </h2>
          <span className={styles.sectionNote}>
            useI484Theme() ＋ View Transitions ＋ 2拍子 PigmentPicker
          </span>
        </div>

        <ThemeBar allowCustomAccent />

        <div className={styles.twoCol}>
          <Card variant="package">
            <CardBand index="7A" label="PigmentPicker（2×6 グリッド）" />
            <CardBody>
              <p className={styles.mutedText}>
                選択枠が <code>I484_SPRING_GLIDE</code> で「すーっ」と滑り、
                60ms 後にチェックが <code>popSnap</code>{" "}
                で「スポンっ」と着地します。
              </p>
              <PigmentPicker allowCustom layout="grid" />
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
                <strong>
                  {RAIL_ITEMS.find((i) => i.id === railVal)?.label}
                </strong>
                （土台: {theme} / 色寄せ: {tint}）
              </p>
            </CardBody>
          </Card>
        </div>
      </section>

      {/* 08. Motion Lab */}
      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>
            08. Motion Lab（「すーっ」×「スポンっ」試打パネル＆新規P3部品）
          </h2>
          <Switch
            checked={reducedMotion}
            label="reduced-motion 模擬"
            onCheckedChange={setReducedMotion}
          />
        </div>

        <div className={styles.twoCol}>
          <Card variant="package">
            <CardBand index="8A" label="2語彙＋2拍子コンボ 試打" />
            <CardBody>
              <div className={styles.flexRow}>
                <Button
                  onClick={() => setGlideToggle((v) => !v)}
                  size="sm"
                  variant="secondary"
                >
                  すーっ（Glide）
                </Button>
                <Button
                  onClick={() => setPopSeq((n) => n + 1)}
                  size="sm"
                  variant="secondary"
                >
                  スポンっ（Pop）
                </Button>
                <Button
                  onClick={() => setComboSeq((n) => n + 1)}
                  size="sm"
                  variant="primary"
                >
                  2拍子（Glide → Pop）
                </Button>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  padding: 12,
                  backgroundColor: "var(--i484-surface)",
                  border: "1px solid var(--i484-stock-line-sub)",
                  borderRadius: "var(--i484-radius-inner)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: glideToggle ? "flex-end" : "flex-start",
                    height: 40,
                    padding: "0 8px",
                    backgroundColor: "var(--i484-foot-bg)",
                    borderRadius: "var(--i484-radius-inner)",
                  }}
                >
                  <motion.div
                    layout
                    style={{
                      width: 28,
                      height: 24,
                      backgroundColor: "var(--i484-accent)",
                      borderRadius: "var(--i484-radius-inner)",
                    }}
                    transition={I484_SPRING_GLIDE}
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    alignItems: "center",
                    justifyContent: "center",
                    height: 40,
                    backgroundColor: "var(--i484-foot-bg)",
                    borderRadius: "var(--i484-radius-inner)",
                  }}
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      animate="animate"
                      exit="exit"
                      initial="initial"
                      key={`pop-${popSeq}`}
                      transition={I484_SPRING_POP}
                      variants={I484_VARIANTS.popSnap}
                    >
                      <Stamp tone="accent">#{popSeq}</Stamp>
                    </motion.div>
                  </AnimatePresence>

                  <motion.div
                    animate={{ opacity: 1, x: 0 }}
                    initial={{ opacity: 0, x: -10 }}
                    key={`combo-${comboSeq}`}
                    style={{
                      display: "inline-flex",
                      gap: 6,
                      alignItems: "center",
                    }}
                    transition={I484_MOTION.combo.parent}
                  >
                    <span className={styles.sectionNote}>2拍子</span>
                    <motion.span
                      animate="animate"
                      initial="initial"
                      transition={I484_MOTION.combo.accent()}
                      variants={I484_VARIANTS.popSnap}
                    >
                      <Stamp tone="success">OK</Stamp>
                    </motion.span>
                  </motion.div>
                </div>
              </div>

              <div className={styles.flexRow}>
                {STAMP_CYCLE.map((s) => (
                  <Stamp key={s.label} tone={s.tone}>
                    {s.label}
                  </Stamp>
                ))}
                <Button
                  onClick={() => setStampIdx((i) => i + 1)}
                  size="sm"
                  variant="ghost"
                >
                  打刻切替:{" "}
                  {activeStamp ? (
                    <Stamp tone={activeStamp.tone}>{activeStamp.label}</Stamp>
                  ) : null}
                </Button>
              </div>
            </CardBody>
          </Card>

          <Card variant="package">
            <CardBand
              index="8B"
              label="SpecGrid / RollingValue / ScaleProgress"
            />
            <CardBody>
              <SpecGrid columns={2}>
                <SpecRow
                  label="コンポーネント数"
                  minValueWidth="4ch"
                  unit="種"
                  value={specCount}
                />
                <SpecRow
                  label="応答時間"
                  minValueWidth="4ch"
                  unit="ms"
                  value={specLatency}
                />
                <SpecRow label="角丸規格" value="2px / 1px" />
                <SpecRow label="和顔料" value="12 colors" />
              </SpecGrid>

              <div className={styles.flexRow}>
                <Button
                  onClick={() => {
                    setSpecCount((n) => n + 1);
                    setSpecLatency((n) => (n >= 28 ? 12 : n + 4));
                  }}
                  size="sm"
                  variant="secondary"
                >
                  <RiRefreshLine aria-hidden="true" size={14} />
                  数値をロール更新
                </Button>
              </div>

              <ScaleProgress
                label="パッケージ進捗（100%で完了マークがスポンっ）"
                ticks={10}
                value={progressVal}
              />

              <div className={styles.flexRow}>
                {[0, 35, 70, 100].map((v) => (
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
      </section>

      {/* 09. CardDeck × i484-svg-art Demo */}
      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>
            09. CardDeck × i484-svg-art（自動和顔料・キーボード移動・印刷対応）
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
            <Button
              onClick={() => window.print()}
              size="sm"
              variant="secondary"
            >
              <RiPrinterLine aria-hidden="true" size={14} />
              印刷プレビュー
            </Button>
          </div>
        </div>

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
          <CardDeck
            autoAccentByCategory
            columns={3}
            items={filteredArtItems}
            keyboardNav
            onSelect={setSelectedArtId}
            renderCard={(item, ctx) => (
              <Card
                accent={ctx.accent}
                interactive
                onClick={() => setSelectedArtId(item.id)}
                selected={ctx.selected}
                variant="package"
              >
                <CardBand
                  index={String(ctx.index + 1).padStart(2, "0")}
                  label={`${item.category} / ${item.code}`}
                  meta={ctx.accent}
                />
                <CardMedia>
                  <I484Art
                    aspectRatio="16 / 9"
                    mood={artMood}
                    reveal
                    svg={item.svg}
                  />
                </CardMedia>
                <CardBody>
                  <h3 className={styles.deckTitle}>{item.title}</h3>
                  <p className={styles.deckDesc}>{item.desc}</p>
                </CardBody>
                <CardSpecFooter
                  action={ctx.selected ? "選択中" : "選択 →"}
                  meta={item.code}
                />
              </Card>
            )}
            selectedId={selectedArtId}
          />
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
            art={
              <I484Art
                aspectRatio="16 / 9"
                mood={artMood}
                reveal
                svg={SAMPLE_HORIZON_SVG}
              />
            }
            bandLabel="EMPTY / SVG ART"
            description="EmptyState の art スロットに <I484Art> を直接挿し込み、現在の和顔料・土台へ自動追従します。"
            title="該当するアートカードがありません"
          />
        )}
      </section>
    </>
  );
}
