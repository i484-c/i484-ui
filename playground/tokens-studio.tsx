import { useState } from "react";
import {
  Badge,
  CopyButton,
  I484_PALETTE,
  Input,
  SegmentedControl,
  useI484Theme,
} from "../src/index.ts";
import styles from "./studio.module.css";

const SURFACE_TIERS = [
  {
    token: "--i484-syrup",
    name: "シロップ（背景）",
    desc: "和顔料を OKLCH で淡く溶かしたキャンバスの土台。",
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

export function TokensStudioSection() {
  const { theme, accent, tint, setAccent, setTheme, setTint } = useI484Theme();
  const [sampleText, setSampleText] = useState(
    "← 前のカード / 粒立ちで分ける和顔料デザイン →"
  );
  const [snippetTab, setSnippetTab] = useState<"html" | "react">("html");

  const activeAccentId = typeof accent === "string" ? accent : "ai";

  const htmlSnippet = `<html data-i484-theme="${theme}" data-i484-accent="${activeAccentId}" data-i484-tint="${tint}">
  <head>
    <link rel="stylesheet" href="@ishibashi/i484-ui/tokens.css" />
    <link rel="stylesheet" href="@ishibashi/i484-ui/fonts.css" />
  </head>
</html>`;

  const reactSnippet = `import "@ishibashi/i484-ui/styles.css";
import "@ishibashi/i484-ui/fonts.css";
import { I484Provider, Button } from "@ishibashi/i484-ui";

export function App() {
  return (
    <I484Provider theme="${theme}" accent="${activeAccentId}" tint="${tint}">
      <Button variant="primary">保存する</Button>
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
            01. 4層サーフェス分解（2土台 × 12和顔料 × 3色寄せ ＝ 72通り）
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
                setTint(v as "minimal" | "standard" | "deep")
              }
              options={[
                { value: "minimal", label: "ミニマル" },
                { value: "standard", label: "標準" },
                { value: "deep", label: "ディープ" },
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
              <div className={styles.liveMiniRow}>
                <strong className={styles.pigmentName}>{tier.name}</strong>
                <CopyButton label="コピー" value={`var(${tier.token})`} />
              </div>
              <p className={styles.tierDesc}>{tier.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 02. 12 Japanese Matte Pigments */}
      <section className={styles.section}>
        <header className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>
            <span aria-hidden="true" className={styles.titleDot} />
            02. 12 和顔料パレット（クリックで画面全体の空気を切替）
          </h2>
          <span className={styles.sectionNote}>
            すべて OKLCH color-mix() で背景・溝・文字色まで自動調和
          </span>
        </header>

        <div className={styles.pigmentGrid}>
          {I484_PALETTE.map((pigment) => {
            const isActive = accent === pigment.id;
            return (
              <button
                aria-pressed={isActive}
                className={`${styles.pigmentCard} ${
                  isActive ? styles.pigmentCardActive : ""
                }`}
                key={pigment.id}
                onClick={() => setAccent(pigment.id)}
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
                <div className={styles.liveMiniRow}>
                  <span className={styles.pigmentName}>{pigment.name}</span>
                  {isActive ? <Badge tone="accent">選択中</Badge> : null}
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

      {/* 03. Typography Lab */}
      <section className={styles.section}>
        <header className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>
            <span aria-hidden="true" className={styles.titleDot} />
            03. 同梱書体テスター（MOBO Patched × i484 Mono）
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
              i484 Mono（Recursive MONO=1, CASL=0.4 / 等幅数字）
            </span>
            <p className={styles.typeMonoPreview}>
              0123456789 · 14px / 10px / 6px · --i484-pororon-step: 38ms · ← → ↑
              ↓
            </p>
          </div>
        </article>
      </section>

      {/* 04. Copyable Setup Snippet */}
      <section className={styles.section}>
        <header className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>
            <span aria-hidden="true" className={styles.titleDot} />
            04. いまの配色をそのまま持ち帰る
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
