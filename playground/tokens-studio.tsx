import { Warning } from "@phosphor-icons/react";
import { useState } from "react";
import type { I484PigmentRole } from "../src/index.ts";
import {
  Badge,
  Button,
  Card,
  CompareCurtain,
  CopyButton,
  DetentSlider,
  getI484AccentDef,
  I484_PALETTE,
  I484_TRIO_PRESETS,
  Input,
  isI484AccentId,
  SegmentedControl,
  useI484Theme,
} from "../src/index.ts";
import styles from "./studio.module.css";

const SURFACE_TIERS = [
  {
    token: "--i484-syrup",
    name: "シロップ（背景）",
    desc: "第1色（器 Ground）を OKLCH で淡く溶かしたキャンバスの土台。",
    swatchClass: "tierSyrup" as const,
  },
  {
    token: "--i484-grain",
    name: "粒（主面）",
    desc: "1px のくっきりした外枠と接地影を持つ独立したカード面。",
    swatchClass: "tierGrain" as const,
  },
  {
    token: "--i484-well",
    name: "ウェル（溝）",
    desc: "枠線を持たず色差だけで一段沈ませる内側の受け皿。",
    swatchClass: "tierWell" as const,
  },
  {
    token: "--i484-float",
    name: "フロート（浮遊）",
    desc: "メニューやダイアログなど、空間から浮き上がる最前面。",
    swatchClass: "tierFloat" as const,
  },
] as const;

const FONT_WEIGHTS = [
  { weight: 200, label: "200 ExtraLight" },
  { weight: 400, label: "400 Regular" },
  { weight: 600, label: "600 SemiBold" },
  { weight: 700, label: "700 Bold" },
] as const;

const ROLE_LABELS: Record<I484PigmentRole, string> = {
  ground: "器（Ground）",
  primary: "主（Accent）",
  spark: "差（Spark）",
};

const SEMANTIC_NOTE: Record<"danger" | "warning" | "success", string> = {
  danger:
    "危険色（Danger）に近い赤系です。装飾や注目印（Spark）に留め、削除操作は白粒＋赤枠・アイコンで区別します。",
  warning:
    "警告色（Warning）に近い黄系です。状態バッジには先頭ドット＋専用信号色（#9A5B00）で明確に分離されます。",
  success:
    "成功色（Success）に近い緑系です。完了フィードバックは専用信号色（#166E43）＋アイコンで区別されます。",
};

export function TokensStudioSection() {
  const {
    theme,
    ground,
    accent,
    spark,
    activeTrio,
    tint,
    setGround,
    setAccent,
    setSpark,
    applyTrio,
    setTheme,
    setTint,
    startTransition,
  } = useI484Theme();
  const [sampleText, setSampleText] = useState(
    "← 前のカード / 粒立ちで分ける和顔料デザイン →"
  );
  const [snippetTab, setSnippetTab] = useState<"html" | "react">("html");
  const [xraySpread, setXraySpread] = useState(50);
  const [editSlot, setEditSlot] = useState<I484PigmentRole>("primary");
  const [recipeMode, setRecipeMode] = useState<"quiet" | "block">("block");

  const activeGroundId = isI484AccentId(ground) ? ground : "ai";
  const activeAccentId = isI484AccentId(accent) ? accent : "ai";
  const activeSparkId = isI484AccentId(spark) ? spark : "ai";
  const groundDef = getI484AccentDef(activeGroundId);
  const accentDef = getI484AccentDef(activeAccentId);
  const sparkDef = getI484AccentDef(activeSparkId);

  const isTrioMode =
    activeGroundId !== activeAccentId || activeSparkId !== activeAccentId;

  const semanticWarnings = [
    groundDef.semanticProximity
      ? {
          role: "器（Ground）",
          name: groundDef.name,
          kind: groundDef.semanticProximity,
        }
      : null,
    accentDef.semanticProximity
      ? {
          role: "主（Accent）",
          name: accentDef.name,
          kind: accentDef.semanticProximity,
        }
      : null,
    sparkDef.semanticProximity
      ? {
          role: "差（Spark）",
          name: sparkDef.name,
          kind: sparkDef.semanticProximity,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  const htmlAttrs = isTrioMode
    ? `data-i484-theme="${theme}" data-i484-ground="${activeGroundId}" data-i484-accent="${activeAccentId}" data-i484-spark="${activeSparkId}" data-i484-tint="${tint}"`
    : `data-i484-theme="${theme}" data-i484-accent="${activeAccentId}" data-i484-tint="${tint}"`;

  const htmlSnippet = `<html ${htmlAttrs}>
  <head>
    <link rel="stylesheet" href="@ishibashi/i484-ui/tokens.css" />
    <link rel="stylesheet" href="@ishibashi/i484-ui/fonts.css" />
  </head>
</html>`;

  let reactProviderProps = `theme="${theme}" accent="${activeAccentId}" tint="${tint}"`;
  if (activeTrio) {
    reactProviderProps = `theme="${theme}" trio="${activeTrio}" tint="${tint}"`;
  } else if (isTrioMode) {
    reactProviderProps = `theme="${theme}" ground="${activeGroundId}" accent="${activeAccentId}" spark="${activeSparkId}" tint="${tint}"`;
  }

  const reactSnippet = `import "@ishibashi/i484-ui/styles.css";
import "@ishibashi/i484-ui/fonts.css";
import { I484Provider, Button, Badge } from "@ishibashi/i484-ui";

export function App() {
  return (
    <I484Provider ${reactProviderProps}>
      <Badge tone="spark">注目</Badge>
      <Button variant="primary">保存する</Button>
    </I484Provider>
  );
}`;

  const activeSnippet = snippetTab === "html" ? htmlSnippet : reactSnippet;

  function handlePigmentClick(
    pigmentId: (typeof I484_PALETTE)[number]["id"],
    origin: { clientX: number; clientY: number }
  ) {
    startTransition(
      "pigment",
      () => {
        if (editSlot === "ground") {
          setGround(pigmentId);
        } else if (editSlot === "spark") {
          setSpark(pigmentId);
        } else {
          setAccent(pigmentId);
        }
      },
      origin
    );
  }

  function unifyToSingleColor(origin: { clientX: number; clientY: number }) {
    startTransition(
      "pigment",
      () => {
        setGround(activeAccentId);
        setSpark(activeAccentId);
      },
      origin
    );
  }

  const slotActiveMap: Record<I484PigmentRole, string> = {
    ground: activeGroundId,
    primary: activeAccentId,
    spark: activeSparkId,
  };
  const slotActiveId = slotActiveMap[editSlot];

  return (
    <div className={styles.wrap}>
      {/* 01. 4-tier surfaces */}
      <section className={styles.section}>
        <header className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>
            <span aria-hidden="true" className={styles.titleDot} />
            01. 4層サーフェス分解（2土台 × 24和顔料 × 3色軸）
          </h2>
          <div className={styles.row}>
            <SegmentedControl
              ariaLabel="土台"
              onValueChange={(v) => setTheme(v as "light" | "dark")}
              options={[
                { value: "light", label: "ライト" },
                { value: "dark", label: "ダーク" },
              ]}
              size="sm"
              value={theme}
            />
            <SegmentedControl
              ariaLabel="色寄せ"
              onValueChange={(v) =>
                setTint(v as "minimal" | "standard" | "deep" | "rich" | "full")
              }
              options={[
                { value: "minimal", label: "ミニマル" },
                { value: "standard", label: "標準" },
                { value: "deep", label: "ディープ" },
                { value: "rich", label: "色画用紙" },
                { value: "full", label: "フル" },
              ]}
              size="sm"
              value={tint}
            />
          </div>
        </header>

        <div className={styles.tierGrid}>
          {SURFACE_TIERS.map((tier) => (
            <article className={styles.tierCard} key={tier.token}>
              <div
                className={`${styles.tierSwatch} ${styles[tier.swatchClass]}`}
              >
                <span className={styles.tierCode}>{tier.token}</span>
              </div>
              <div className={styles.tierHeadRow}>
                <strong className={styles.pigmentName}>{tier.name}</strong>
                <CopyButton label="コピー" value={`var(${tier.token})`} />
              </div>
              <p className={styles.tierDesc}>{tier.desc}</p>
            </article>
          ))}
        </div>

        <div className={styles.twoCol}>
          <article className={styles.grainCard}>
            <div className={styles.cardHead}>
              <h3 className={styles.cardTitle}>
                ナタデココ 4 層・水平分解ビュー
              </h3>
              <span className={styles.recipeTag}>translate3d GPU 合成</span>
            </div>
            <DetentSlider
              label="層オフセット"
              max={100}
              min={0}
              onValueChange={setXraySpread}
              step={25}
              unit="%"
              value={xraySpread}
            />
            <div className={styles.xrayStage}>
              {[
                { label: "01 syrup", cls: styles.tierSyrup, idx: 0 },
                { label: "02 grain (1px)", cls: styles.tierGrain, idx: 1 },
                { label: "03 well", cls: styles.tierWell, idx: 2 },
                { label: "04 float", cls: styles.tierFloat, idx: 3 },
              ].map((layer) => (
                <div
                  className={`${styles.xrayPlate} ${layer.cls}`}
                  key={layer.label}
                  style={{
                    transform: `translate3d(${Math.round(
                      layer.idx * (xraySpread * 0.22)
                    )}px, ${Math.round(layer.idx * (xraySpread * 0.12))}px, 0)`,
                  }}
                >
                  <span className={styles.tierCode}>{layer.label}</span>
                </div>
              ))}
            </div>
          </article>

          <article className={styles.grainCard}>
            <div className={styles.cardHead}>
              <h3 className={styles.cardTitle}>ライト × ダーク 2面比較</h3>
              <span className={styles.recipeTag}>CompareCurtain</span>
            </div>
            <CompareCurtain
              after={
                <div className={styles.comparePanel} data-i484-theme="dark">
                  <div className={styles.compareMiniGrain}>
                    <strong>ダーク土台</strong>
                    <span className={styles.monoMeta}>
                      --i484-grain-outline: 44%
                    </span>
                  </div>
                </div>
              }
              afterLabel="DARK"
              before={
                <div className={styles.comparePanel} data-i484-theme="light">
                  <div className={styles.compareMiniGrain}>
                    <strong>ライト土台</strong>
                    <span className={styles.monoMeta}>
                      --i484-grain-outline: #17181a
                    </span>
                  </div>
                </div>
              }
              beforeLabel="LIGHT"
            />
          </article>
        </div>
      </section>

      {/* 02. Official 8 Trio Presets & 3-Slot Fitting Room */}
      <section className={styles.section}>
        <header className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>
            <span aria-hidden="true" className={styles.titleDot} />
            02. 3色トリオ試着室（公式 {I484_TRIO_PRESETS.length} プリセット ×
            器・主・差）
          </h2>
          <div className={styles.row}>
            <Button
              disabled={!isTrioMode}
              onClick={(e) =>
                unifyToSingleColor({ clientX: e.clientX, clientY: e.clientY })
              }
              size="sm"
              variant="soft"
            >
              単色に戻す（主色で統一）
            </Button>
          </div>
        </header>

        <div className={styles.trioGrid}>
          {I484_TRIO_PRESETS.map((preset) => {
            const isSelected = activeTrio === preset.id;
            const gDef = getI484AccentDef(preset.ground);
            const aDef = getI484AccentDef(preset.accent);
            const sDef = getI484AccentDef(preset.spark);
            return (
              <button
                aria-pressed={isSelected}
                className={`${styles.trioCard} ${
                  isSelected ? styles.trioCardActive : ""
                }`}
                key={preset.id}
                onClick={(e) =>
                  startTransition("pigment", () => applyTrio(preset.id), {
                    clientX: e.clientX,
                    clientY: e.clientY,
                  })
                }
                type="button"
              >
                <div className={styles.trioBar}>
                  <span
                    className={styles.trioBarSeg}
                    style={{ backgroundColor: gDef.hex, flex: 7 }}
                  />
                  <span
                    className={styles.trioBarSeg}
                    style={{ backgroundColor: aDef.hex, flex: 2.2 }}
                  />
                  <span
                    className={styles.trioBarSeg}
                    style={{ backgroundColor: sDef.hex, flex: 0.8 }}
                  />
                </div>
                <div className={styles.pigmentHeadRow}>
                  <strong className={styles.pigmentName}>{preset.name}</strong>
                  {isSelected ? <Badge tone="accent">適用中</Badge> : null}
                </div>
                <span className={styles.monoMeta}>
                  器:{gDef.name} / 主:{aDef.name} / 差:{sDef.name}
                </span>
                <span className={styles.trioDesc}>{preset.description}</span>
              </button>
            );
          })}
        </div>

        {/* Live 3-Role Composition Preview (Quiet vs Block Recipe) */}
        <div className={styles.recipeHeaderRow}>
          <div>
            <h3 className={styles.cardTitle}>
              3色ロール面積比プレビュー（
              {recipeMode === "block"
                ? "Block レシピ：ベース55 / 大面25 / 対比面15 / 差5"
                : "Quiet レシピ：器70 / 白粒20 / 主7 / 差3"}
              ）
            </h3>
            <p className={styles.tierDesc}>
              器（{groundDef.name}）× 主（{accentDef.name}）× 差（
              {sparkDef.name}）のまま、<code>surfaceFill</code> で Quiet と
              Block を切り替えて比較できます。
            </p>
          </div>
          <SegmentedControl
            ariaLabel="面積比レシピ切替"
            onValueChange={(v) => setRecipeMode(v as "quiet" | "block")}
            options={[
              { value: "quiet", label: "Quiet（静謐な器）" },
              { value: "block", label: "Block（ベタ面展示）" },
            ]}
            size="sm"
            value={recipeMode}
          />
        </div>

        <div className={styles.recipePreviewGrid}>
          {/* 25% Hero Solid / Tint Block (Primary Accent Surface) */}
          <Card
            className={styles.recipeHeroCard}
            surface="accent"
            surfaceFill={recipeMode === "block" ? "solid" : "tint"}
          >
            <div className={styles.row}>
              <Badge tone="spark">差: {sparkDef.name} 5%</Badge>
              <span className={styles.recipeMetaText}>
                surface=&quot;accent&quot; surfaceFill=&quot;
                {recipeMode === "block" ? "solid" : "tint"}&quot;
              </span>
            </div>
            <h4 className={styles.recipeHeroTitle}>
              配色で世界観を立ち上げる、3色トリオの面構成
            </h4>
            <p className={styles.recipeHeroDesc}>
              {recipeMode === "block"
                ? "マット顔料のベタ面内では、文字・1px 輪郭線・ホバースクリム・主ボタンが自動で極性反転し、有粒／無面のヒエラルキーを保ちます。"
                : "Quiet レシピでは淡いティント面と真っ白な粒を中心に据え、情報を静かに読ませます。"}
            </p>
            <div className={styles.row}>
              <Button size="sm" variant="primary">
                はじめる（主操作）
              </Button>
              <Button size="sm" variant="secondary">
                仕様を見る
              </Button>
              <Button size="sm" variant="ghost">
                あとで
              </Button>
            </div>
          </Card>

          {/* 15% Contrast Block (Ground Surface) */}
          <Card
            surface="ground"
            surfaceFill={recipeMode === "block" ? "solid" : "tint"}
          >
            <div className={styles.row}>
              <Badge tone="accent">器: {groundDef.name}</Badge>
              <Badge tone="spark">注目</Badge>
            </div>
            <h4 className={styles.recipeSubTitle}>対比ブロック（15%）</h4>
            <p className={styles.recipeSubDesc}>
              器（{groundDef.name}
              ）のマット面。ダークテーマでも高明度顔料の極性（墨文字＋1px
              枠）が独立して保たれます。
            </p>
            <div className={styles.row} style={{ marginTop: "auto" }}>
              <Button size="sm" variant="primary">
                詳細へ
              </Button>
              <Button size="sm" variant="ghost">
                閉じる
              </Button>
            </div>
          </Card>

          {/* Pure Grain Card (55% Base + Semantic Collision Guard) */}
          <Card surface="grain">
            <div className={styles.row}>
              <Badge tone="success">完了</Badge>
              <Badge tone="warning">注意</Badge>
              <Badge tone="danger">エラー</Badge>
            </div>
            <h4 className={styles.recipeSubTitle}>白粒カード＆衝突ガード</h4>
            <p className={styles.tierDesc}>
              状態色は装飾顔料から分離され、先頭ドット＋専用信号色で識別します。危険操作は白粒＋赤枠。
            </p>
            <div className={styles.row} style={{ marginTop: "auto" }}>
              <Button size="sm" variant="danger">
                削除する
              </Button>
              <Button size="sm" variant="ghost">
                キャンセル
              </Button>
            </div>
          </Card>
        </div>

        {semanticWarnings.length > 0 ? (
          <div className={styles.semanticNotice}>
            <Warning aria-hidden="true" size={16} weight="bold" />
            <div>
              {semanticWarnings.map((w) => (
                <p className={styles.semanticNoticeLine} key={w.role}>
                  <strong>
                    {w.role}「{w.name}」:
                  </strong>{" "}
                  {SEMANTIC_NOTE[w.kind]}
                </p>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* 03. 24 Japanese Matte Pigments */}
      <section className={styles.section}>
        <header className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>
            <span aria-hidden="true" className={styles.titleDot} />
            03. 24 和顔料パレット（全色 WCAG AA 検証済み）
          </h2>
          <div className={styles.row}>
            <span className={styles.sectionNote}>編集スロット:</span>
            <SegmentedControl
              ariaLabel="編集中の顔料スロット"
              onValueChange={(v) => setEditSlot(v as I484PigmentRole)}
              options={[
                { value: "ground", label: `器: ${groundDef.name}` },
                { value: "primary", label: `主: ${accentDef.name}` },
                { value: "spark", label: `差: ${sparkDef.name}` },
              ]}
              size="sm"
              value={editSlot}
            />
          </div>
        </header>

        <div className={styles.pigmentGrid}>
          {I484_PALETTE.map((pigment) => {
            const isSlotActive = slotActiveId === pigment.id;
            const isRecommended = pigment.roles.includes(editSlot);
            return (
              <button
                aria-pressed={isSlotActive}
                className={`${styles.pigmentCard} ${
                  isSlotActive ? styles.pigmentCardActive : ""
                }`}
                key={pigment.id}
                onClick={(e) =>
                  handlePigmentClick(pigment.id, {
                    clientX: e.clientX,
                    clientY: e.clientY,
                  })
                }
                type="button"
              >
                <span
                  className={styles.pigmentBand}
                  style={{
                    backgroundColor: pigment.hex,
                    color: pigment.ink,
                  }}
                >
                  <span>{pigment.id}</span>
                  <span>{pigment.hex}</span>
                </span>
                <div className={styles.pigmentHeadRow}>
                  <span className={styles.pigmentName}>{pigment.name}</span>
                  {isSlotActive && (
                    <Badge tone={editSlot === "spark" ? "spark" : "accent"}>
                      {ROLE_LABELS[editSlot].slice(0, 1)}
                    </Badge>
                  )}
                  {!isSlotActive && isRecommended && (
                    <Badge tone="neutral">推奨</Badge>
                  )}
                </div>
                <span className={styles.pigmentSub}>
                  {pigment.highLightness
                    ? "高明度・暗インク"
                    : "マット顔料・白インク"}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 04. Typography Lab */}
      <section className={styles.section}>
        <header className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>
            <span aria-hidden="true" className={styles.titleDot} />
            04. 同梱書体テスター（MOBO Patched × Recursive Patched）
          </h2>
          <span className={styles.sectionNote}>
            文字を打ち込んで 4 ウェイトと修正済み ← 矢印・等幅数字を確認できます
          </span>
        </header>

        <article className={styles.grainCard}>
          <Input
            aria-label="書体プレビュー用テキスト"
            onChange={(e) => setSampleText(e.target.value)}
            placeholder="好きな日本語・記号を入力..."
            value={sampleText}
          />
          <div className={styles.typeGrid}>
            {FONT_WEIGHTS.map((fw) => (
              <div className={styles.typeSpecimen} key={fw.weight}>
                <span className={styles.monoMeta}>
                  MOBO Patched — {fw.label}
                </span>
                <p
                  className={styles.typePreview}
                  style={{ fontWeight: fw.weight }}
                >
                  {sampleText || "文字を入力するとリアルタイムに反映されます"}
                </p>
              </div>
            ))}
          </div>
          <div className={styles.typeSpecimen}>
            <span className={styles.monoMeta}>
              Recursive Patched（Recursive MONO=1, CASL=0.4 / 等幅数字）
            </span>
            <p className={styles.typeMonoPreview}>
              0123456789 · 8px / 6px / 4px · --i484-pororon-step: 30ms · ← → ↑ ↓
            </p>
          </div>
        </article>
      </section>

      {/* 05. Copyable Setup Snippet */}
      <section className={styles.section}>
        <header className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>
            <span aria-hidden="true" className={styles.titleDot} />
            05. いまの配色をそのまま持ち帰る
          </h2>
          <div className={styles.row}>
            <SegmentedControl
              ariaLabel="コード形式"
              onValueChange={(v) => setSnippetTab(v as "html" | "react")}
              options={[
                { value: "html", label: "HTML / CSS のみ" },
                { value: "react", label: "React" },
              ]}
              size="sm"
              value={snippetTab}
            />
            <CopyButton label="コードをコピー" value={activeSnippet} />
          </div>
        </header>

        <article className={styles.grainCard}>
          <pre className={styles.codeBlock}>
            <code>{activeSnippet}</code>
          </pre>
        </article>
      </section>
    </div>
  );
}
