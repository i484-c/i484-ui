import { Warning } from "@phosphor-icons/react";
import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  CompareCurtain,
  CopyButton,
  DetentSlider,
  getI484AccentDef,
  I484_PALETTE,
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
    desc: "和顔料を OKLCH で溶かしたキャンバスの土台。色画用紙（46%）やフル（100%）時は文字色が黒／白に自動切替。",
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

const SEMANTIC_NOTE: Record<"danger" | "warning" | "success", string> = {
  danger:
    "危険色（Danger）に近い赤系です。削除操作は白粒＋赤枠・アイコンで区別されます。",
  warning:
    "警告色（Warning）に近い黄系です。状態バッジには先頭ドット＋専用信号色（#9A5B00）で明確に分離されます。",
  success:
    "成功色（Success）に近い緑系です。完了フィードバックは専用信号色（#166E43）＋アイコンで区別されます。",
};

export function TokensStudioSection() {
  const { theme, accent, tint, setAccent, setTheme, setTint, startTransition } =
    useI484Theme();
  const [sampleText, setSampleText] = useState(
    "← 前のカード / 粒立ちで分ける和顔料デザイン →"
  );
  const [snippetTab, setSnippetTab] = useState<"html" | "react">("html");
  const [xraySpread, setXraySpread] = useState(50);
  const [recipeMode, setRecipeMode] = useState<"quiet" | "block">("block");

  const activeAccentId = isI484AccentId(accent) ? accent : "ai";
  const accentDef = getI484AccentDef(activeAccentId);

  const htmlSnippet = `<html data-i484-theme="${theme}" data-i484-accent="${activeAccentId}" data-i484-tint="${tint}">
  <head>
    <link rel="stylesheet" href="@ishibashi/i484-ui/tokens.css" />
    <link rel="stylesheet" href="@ishibashi/i484-ui/fonts.css" />
  </head>
</html>`;

  const reactSnippet = `import "@ishibashi/i484-ui/styles.css";
import "@ishibashi/i484-ui/fonts.css";
import { I484Provider, Card, Button, Badge } from "@ishibashi/i484-ui";

export function App() {
  return (
    <I484Provider theme="${theme}" accent="${activeAccentId}" tint="${tint}">
      <Card accent="toki" surface="accent" surfaceFill="${recipeMode === "block" ? "solid" : "tint"}">
        <Badge accent="kihada" tone="accent">注目</Badge>
        <Button variant="primary">保存する</Button>
      </Card>
    </I484Provider>
  );
}`;

  const activeSnippet = snippetTab === "html" ? htmlSnippet : reactSnippet;

  return (
    <div className={styles.wrap}>
      {/* 01. 4-tier surfaces */}
      <section className={styles.section}>
        <header className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>
            <span aria-hidden="true" className={styles.titleDot} />
            01. 4層サーフェス分解（2土台 × 24和顔料 × 5段階シロップ）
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

      {/* 02. 24 Japanese Matte Pigments */}
      <section className={styles.section}>
        <header className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>
            <span aria-hidden="true" className={styles.titleDot} />
            02. 24 和顔料パレット（全色 WCAG AA 検証済み）
          </h2>
          <span className={styles.sectionNote}>
            クリックで画面全体を着色。複数色にしたい箇所は個別に{" "}
            <code>accent=&quot;...&quot;</code> を指定できます
          </span>
        </header>

        <div className={styles.pigmentGrid}>
          {I484_PALETTE.map((pigment) => {
            const isActive = activeAccentId === pigment.id;
            return (
              <button
                aria-pressed={isActive}
                className={`${styles.pigmentCard} ${
                  isActive ? styles.pigmentCardActive : ""
                }`}
                key={pigment.id}
                onClick={(e) =>
                  startTransition("pigment", () => setAccent(pigment.id), {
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
                  {isActive ? <Badge tone="accent">選択中</Badge> : null}
                </div>
                <span className={styles.pigmentSub}>
                  {pigment.highLightness
                    ? "高明度・墨インク"
                    : "マット顔料・白インク"}
                </span>
              </button>
            );
          })}
        </div>

        {accentDef.semanticProximity ? (
          <div className={styles.semanticNotice}>
            <Warning aria-hidden="true" size={16} weight="bold" />
            <p className={styles.semanticNoticeLine}>
              <strong>選択中「{accentDef.name}」:</strong>{" "}
              {SEMANTIC_NOTE[accentDef.semanticProximity]}
            </p>
          </div>
        ) : null}
      </section>

      {/* 03. Local Multi-Color & Solid Surface Preview */}
      <section className={styles.section}>
        <div className={styles.recipeHeaderRow}>
          <div>
            <h2 className={styles.sectionTitle}>
              <span aria-hidden="true" className={styles.titleDot} />
              03. 局所アクセント＆ベタ面プレビュー（Quiet ⇄ Block）
            </h2>
            <p className={styles.tierDesc}>
              ページ全体の顔料（{accentDef.name}
              ）とは別に、カードやバッジへ個別に <code>accent</code> や{" "}
              <code>surfaceFill=&quot;solid&quot;</code>{" "}
              を当てて自由に多色構成できます。
            </p>
          </div>
          <SegmentedControl
            ariaLabel="面表現切替"
            onValueChange={(v) => setRecipeMode(v as "quiet" | "block")}
            options={[
              { value: "quiet", label: "淡ティント（Quiet）" },
              { value: "block", label: "マットベタ面（Solid）" },
            ]}
            size="sm"
            value={recipeMode}
          />
        </div>

        <div className={styles.recipePreviewGrid}>
          <Card
            className={styles.recipeHeroCard}
            surface="accent"
            surfaceFill={recipeMode === "block" ? "solid" : "tint"}
          >
            <div className={styles.row}>
              <Badge accent="kihada" tone="accent">
                局所 accent=&quot;kihada&quot;
              </Badge>
              <span className={styles.recipeMetaText}>
                surface=&quot;accent&quot; surfaceFill=&quot;
                {recipeMode === "block" ? "solid" : "tint"}&quot;
              </span>
            </div>
            <h4 className={styles.recipeHeroTitle}>
              24 顔料 × 局所上書きで、プロダクトごとに自在に配色する
            </h4>
            <p className={styles.recipeHeroDesc}>
              ベタ面（<code>surfaceFill=&quot;solid&quot;</code>
              ）では文字・1px
              輪郭線・ホバースクリム・主ボタンが自動で極性反転し、有粒／無面のヒエラルキーを保ちます。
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

          <Card
            accent="toki"
            surface="accent"
            surfaceFill={recipeMode === "block" ? "solid" : "tint"}
          >
            <div className={styles.row}>
              <Badge accent="ai" tone="accent">
                局所 accent=&quot;toki&quot;
              </Badge>
            </div>
            <h4 className={styles.recipeSubTitle}>別色の対比ブロック例</h4>
            <p className={styles.recipeSubDesc}>
              親の顔料に干渉せず、この粒だけ鴇（<code>#C44E63</code>
              ）＋白文字へ独立して切り替わります。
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

          <Card surface="grain">
            <div className={styles.row}>
              <Badge tone="success">完了</Badge>
              <Badge tone="warning">注意</Badge>
              <Badge tone="danger">エラー</Badge>
            </div>
            <h4 className={styles.recipeSubTitle}>
              白粒カード＆セマンティック衝突ガード
            </h4>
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
