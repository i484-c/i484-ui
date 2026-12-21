import { useState } from "react";

import { useI484Theme } from "../../../src/components/provider.tsx";
import type { I484AccentValue } from "../../../src/components/provider.tsx";
import { CameraStage, SlideEmbed } from "../../../src/components/slide-stage.tsx";
import type { CameraStop } from "../../../src/components/slide-stage.tsx";
import { AccentPicker, ThemeControls } from "../../../src/components/structure.tsx";
import { SwatchStrip } from "../../../src/components/swatch-strip.tsx";
import { PigmentPicker, ThemeBar } from "../../../src/components/theme-controls.tsx";
import { isI484AccentId } from "../../../src/tokens/palette.ts";
import type { I484AccentId, I484ThemeId, I484TintStrength } from "../../../src/tokens/palette.ts";
import type { CatalogPage } from "../types.ts";
import { DemoCol } from "../ui.tsx";

const UNSAFE_SLIDE_SRC = "javascript:alert(1)";

function presetAccent(accent: I484AccentValue): I484AccentId {
  return isI484AccentId(accent) ? accent : "ai";
}

function ThemeBarContextDemo() {
  const ctx = useI484Theme();
  return (
    <ThemeBar
      accent={ctx.accent}
      ariaLabel="カタログ全体のテーマバー"
      onAccentChange={ctx.setAccent}
      onThemeChange={ctx.setTheme}
      onTintChange={ctx.setTint}
      theme={ctx.theme}
      tint={ctx.tint}
    />
  );
}

function ThemeBarLocalDemo() {
  const [theme, setTheme] = useState<I484ThemeId>("light");
  const [accent, setAccent] = useState<I484AccentValue>("ai");
  const [tint, setTint] = useState<I484TintStrength>("standard");
  return (
    <DemoCol>
      <ThemeBar
        accent={accent}
        allowCustomAccent
        ariaLabel="ローカル状態のテーマバー"
        onAccentChange={setAccent}
        onThemeChange={setTheme}
        onTintChange={setTint}
        showTint={false}
        theme={theme}
        tint={tint}
      />
      <span style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
        ローカル状態: theme={theme} / accent={accent} / tint={tint}
      </span>
    </DemoCol>
  );
}

function ThemeControlsContextDemo() {
  const ctx = useI484Theme();
  return (
    <ThemeControls
      accent={presetAccent(ctx.accent)}
      onAccentChange={ctx.setAccent}
      onThemeChange={ctx.setTheme}
      onTintChange={ctx.setTint}
      theme={ctx.theme}
      tint={ctx.tint}
    />
  );
}

function ThemeControlsHexDemo() {
  const ctx = useI484Theme();
  return (
    <ThemeControls
      accent={presetAccent(ctx.accent)}
      onAccentChange={ctx.setAccent}
      onThemeChange={ctx.setTheme}
      showHex
      theme={ctx.theme}
    />
  );
}

function PigmentPickerAutoDemo() {
  return (
    <DemoCol>
      <PigmentPicker allowCustom />
      <span style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
        value / onChange を省略すると I484Provider のアクセントを直接更新します。
      </span>
    </DemoCol>
  );
}

function AccentPickerCompactDemo() {
  const ctx = useI484Theme();
  return (
    <DemoCol>
      <AccentPicker compact onValueChange={ctx.setAccent} value={presetAccent(ctx.accent)} />
      <span style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
        現在のアクセント: {ctx.accent}
      </span>
    </DemoCol>
  );
}

function AccentPickerHexDemo() {
  const ctx = useI484Theme();
  return <AccentPicker onValueChange={ctx.setAccent} showHex value={presetAccent(ctx.accent)} />;
}

function SwatchStripContextDemo() {
  const ctx = useI484Theme();
  return <SwatchStrip onValueChange={ctx.setAccent} value={presetAccent(ctx.accent)} />;
}

function SwatchStripSubsetDemo() {
  const ctx = useI484Theme();
  return (
    <SwatchStrip
      accents={["shu", "oudo", "fukamidori", "seiji", "ai", "fuji"]}
      onValueChange={ctx.setAccent}
      showActiveName={false}
      size="sm"
      value={presetAccent(ctx.accent)}
    />
  );
}

const CAMERA_STOPS: readonly CameraStop[] = [
  { id: "wide", label: "全景", note: "全体を見渡す", scale: 1, x: 0, y: 0 },
  { id: "left", label: "左パネル", note: "左端へパン", scale: 1.35, x: 90, y: 0 },
  { id: "right", label: "右パネル", note: "右端へパン", scale: 1.35, x: -90, y: 0 },
  { id: "center", label: "中央ディテール", note: "中央を拡大", scale: 1.7, x: 0, y: 12 },
];

const CAMERA_PANELS = [
  { code: "01", title: "余白", body: "余白は情報の呼吸をつくる。" },
  { code: "02", title: "粒立ち", body: "4〜8px の角丸と粒の陰影。" },
  { code: "03", title: "配色", body: "和顔料 24 色と 2 つの土台。" },
] as const;

function CameraStageDemo() {
  const [index, setIndex] = useState(0);
  const current = CAMERA_STOPS[index];
  return (
    <DemoCol>
      <CameraStage activeIndex={index} onActiveIndexChange={setIndex} stops={CAMERA_STOPS}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 12,
            width: "150%",
            maxWidth: 820,
            padding: 16,
          }}
        >
          {CAMERA_PANELS.map((panel) => (
            <div
              key={panel.code}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 6,
                padding: 16,
                background: "var(--i484-grain)",
                border: "1px solid var(--i484-grain-outline)",
                borderRadius: "var(--i484-radius-card)",
                boxShadow: "var(--i484-control-shadow)",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--i484-font-mono)",
                  fontSize: 10,
                  color: "var(--i484-accent-ui)",
                }}
              >
                {panel.code}
              </span>
              <strong style={{ fontSize: "0.875rem" }}>{panel.title}</strong>
              <span style={{ fontSize: "0.75rem", lineHeight: 1.6, color: "var(--i484-muted)" }}>
                {panel.body}
              </span>
            </div>
          ))}
        </div>
      </CameraStage>
      <span style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
        現在の視点: {current?.label ?? "—"}（{index + 1} / {CAMERA_STOPS.length}） / 矢印キー・HUD
        で移動できます
      </span>
    </DemoCol>
  );
}

export const themingPages: CatalogPage[] = [
  {
    slug: "theme-bar",
    title: "ThemeBar",
    subtitle: "テーマバー",
    group: "theming",
    description:
      "土台テーマ・和顔料・色寄せ濃度を 1 本のバーにまとめたコンパクトなテーマ操作 UI です。View Transitions と連携してカタログ全体のテーマを切り替えます。",
    components: ["ThemeBar"],
    keywords: ["theme", "bar", "accent", "tint", "テーマ", "和顔料", "色寄せ", "view transition"],
    examples: [
      {
        id: "context",
        title: "I484Provider と連携",
        description:
          "デモはカタログの I484Provider に接続しているため、操作するとページ全体のテーマ・アクセント・色寄せが変わります。",
        code: `function ThemeBarDemo() {
  const ctx = useI484Theme();
  return (
    <ThemeBar
      ariaLabel="カタログ全体のテーマバー"
      theme={ctx.theme}
      accent={ctx.accent}
      tint={ctx.tint}
      onThemeChange={ctx.setTheme}
      onAccentChange={ctx.setAccent}
      onTintChange={ctx.setTint}
    />
  );
}`,
        render: () => <ThemeBarContextDemo />,
      },
      {
        id: "local",
        title: "ローカル状態 + カスタムアクセント",
        description:
          "showTint={false} で色寄せを隠し、allowCustomAccent で任意の #RRGGBB を選べます。ここではローカル state に接続しているため、カタログ全体のトークンは変わりません。",
        code: `function LocalThemeBar() {
  const [theme, setTheme] = useState("light");
  const [accent, setAccent] = useState("ai");
  const [tint, setTint] = useState("standard");
  return (
    <ThemeBar
      ariaLabel="ローカル状態のテーマバー"
      theme={theme}
      accent={accent}
      tint={tint}
      onThemeChange={setTheme}
      onAccentChange={setAccent}
      onTintChange={setTint}
      showTint={false}
      allowCustomAccent
    />
  );
}`,
        render: () => <ThemeBarLocalDemo />,
      },
    ],
    props: [
      {
        name: "theme",
        type: "I484ThemeId",
        defaultValue: 'ctx.theme ?? "light"',
        description: "土台テーマ（light / dark）。省略時は Provider の値に従います。",
      },
      {
        name: "accent",
        type: "I484AccentValue",
        defaultValue: 'ctx.accent ?? "ai"',
        description: "和顔料 ID またはカスタム #RRGGBB。省略時は Provider の値に従います。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: "i484 テーマ・和顔料コントロール",
        description: "バー全体のアクセシブル名。複数の ThemeBar を置く場合は固有の名前を渡します。",
      },
      {
        name: "tint",
        type: "I484TintStrength",
        defaultValue: 'ctx.tint ?? "standard"',
        description: "色寄せ濃度（minimal / standard / deep / rich / full）。",
      },
      {
        name: "onThemeChange",
        type: "(theme: I484ThemeId) => void",
        description: "土台テーマ変更時のコールバック。省略時は Provider の setTheme を呼びます。",
      },
      {
        name: "onAccentChange",
        type: "(accent: I484AccentValue) => void",
        description: "アクセント変更時のコールバック。省略時は Provider の setAccent を呼びます。",
      },
      {
        name: "onTintChange",
        type: "(tint: I484TintStrength) => void",
        description: "色寄せ変更時のコールバック。省略時は Provider の setTint を呼びます。",
      },
      {
        name: "showTint",
        type: "boolean",
        defaultValue: "true",
        description: "色寄せの選択 UI を表示するか。",
      },
      {
        name: "allowCustomAccent",
        type: "boolean",
        defaultValue: "false",
        description: "PigmentPicker に任意のカスタム色入力を表示するか。",
      },
      {
        name: "useViewTransition",
        type: "boolean",
        defaultValue: "true",
        description:
          "対応ブラウザで document.startViewTransition を使うか。Provider がある場合は ctx.startTransition を利用します。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
    ],
    a11y: [
      "section に aria-label（既定「i484 テーマ・和顔料コントロール」）が付きます。",
      "土台と色寄せは fieldset のボタンで、aria-pressed により選択状態を通知します。",
      "和顔料は PigmentPicker のボタンで、名前と hex を含む aria-label と aria-pressed を持ちます。",
      "View Transition は prefers-reduced-motion と data-i484-reduced-motion を尊重します。",
    ],
    notes: [
      "I484Provider の外でも使えます。その場合、省略した prop は既定値にフォールバックし、コールバック未指定なら操作は何もしません。",
      "印刷時は i484-print-hide クラスと @media print により非表示になります。",
      "テーマ変更は ctx.startTransition 経由で View Transition の起点座標（クリック位置）を渡します。",
    ],
    related: ["theme-controls", "pigment-picker", "accent-picker", "swatch-strip"],
  },
  {
    slug: "theme-controls",
    title: "ThemeControls",
    subtitle: "テーマ操作パネル",
    group: "theming",
    description:
      "土台テーマの切り替え、色寄せ濃度（任意）、和顔料 24 色の選択をまとめたテーマ操作パネルです。制御コンポーネントとして値を渡します。",
    components: ["ThemeControls"],
    keywords: ["theme", "controls", "accent", "tint", "テーマ", "色寄せ", "和顔料", "設定"],
    examples: [
      {
        id: "context",
        title: "色寄せ付き（Provider 連携）",
        description:
          "tint と onTintChange を渡すと色寄せの 5 段階が表示されます。操作するとカタログ全体のテーマが更新されます。",
        code: `function ThemeControlsDemo() {
  const ctx = useI484Theme();
  const accent = isI484AccentId(ctx.accent) ? ctx.accent : "ai";
  return (
    <ThemeControls
      theme={ctx.theme}
      accent={accent}
      tint={ctx.tint}
      onThemeChange={ctx.setTheme}
      onAccentChange={ctx.setAccent}
      onTintChange={ctx.setTint}
    />
  );
}`,
        render: () => <ThemeControlsContextDemo />,
      },
      {
        id: "hex",
        title: "hex 表示・色寄せなし",
        description:
          "showHex で和顔料の hex を表示します。tint と onTintChange を省略すると色寄せ UI は表示されません。",
        code: `<ThemeControls
  theme={ctx.theme}
  accent={accent}
  onThemeChange={ctx.setTheme}
  onAccentChange={ctx.setAccent}
  showHex
/>`,
        render: () => <ThemeControlsHexDemo />,
      },
    ],
    props: [
      {
        name: "theme",
        type: "I484ThemeId",
        description: "必須。現在の土台テーマ（light / dark）。",
      },
      {
        name: "accent",
        type: "I484AccentId",
        description: "必須。現在の和顔料 ID（プリセット 24 色のみ）。",
      },
      {
        name: "onThemeChange",
        type: "(theme: I484ThemeId) => void",
        description: "必須。土台テーマ変更時に呼ばれます。",
      },
      {
        name: "onAccentChange",
        type: "(accent: I484AccentId) => void",
        description: "必須。和顔料変更時に呼ばれます。",
      },
      {
        name: "tint",
        type: "I484TintStrength",
        description: "色寄せ濃度。onTintChange と両方指定したときだけ色寄せ UI を表示します。",
      },
      {
        name: "onTintChange",
        type: "(tint: I484TintStrength) => void",
        description: "色寄せ変更時に呼ばれます。",
      },
      {
        name: "showHex",
        type: "boolean",
        defaultValue: "false",
        description: "和顔料ボタンに hex コードを表示します。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
    ],
    a11y: [
      "土台・色寄せの各グループはテキストラベル付きで、ボタンは aria-pressed で選択状態を通知します。",
      "和顔料は fieldset（aria-label「和顔料24色」）内の button で、aria-pressed と title に名前・hex を持ちます。",
      "和顔料グリッドは全ボタンが Tab 順に並びます（矢印キーのロービングはありません）。",
    ],
    notes: [
      "ThemeControls の accent は I484AccentId のみを受け付けます。カスタム #RRGGBB を扱う場合は ThemeBar や PigmentPicker（I484AccentValue）を使ってください。",
      "デモでは Provider の accent がカスタム色のときに「ai」へフォールバックして表示しています。",
    ],
    related: ["theme-bar", "accent-picker", "pigment-picker", "swatch-strip"],
  },
  {
    slug: "pigment-picker",
    title: "PigmentPicker",
    subtitle: "和顔料ピッカー",
    group: "theming",
    description:
      "24 色の和顔料を選ぶピッカーです。value / onChange を省略すると I484Provider のアクセントへ自動接続し、選択リングのすーっ移動とチェックの 2 拍アニメーションでフィードバックします。",
    components: ["PigmentPicker"],
    keywords: ["pigment", "picker", "accent", "palette", "和顔料", "カラー", "24色", "custom"],
    examples: [
      {
        id: "context-auto",
        title: "Provider 自動接続 + カスタム色",
        description:
          "value / onChange を渡さない場合は Provider のアクセントを読み書きします。allowCustom でカラーピッカーを追加できます。",
        code: `<PigmentPicker allowCustom />`,
        render: () => <PigmentPickerAutoDemo />,
      },
      {
        id: "grid",
        title: "グリッド配置",
        description:
          'layout="grid" で 6 列のグリッドに並べます。既定は row（横並び・折り返し）です。',
        code: `<PigmentPicker layout="grid" />`,
        render: () => <PigmentPicker layout="grid" />,
      },
    ],
    props: [
      {
        name: "value",
        type: "I484AccentValue",
        defaultValue: 'ctx.accent ?? "ai"',
        description: "選択中のアクセント。省略時は Provider の値を使用します。",
      },
      {
        name: "onChange",
        type: "(accent: I484AccentValue, origin?: { clientX: number; clientY: number }) => void",
        description:
          '選択変更時に呼ばれます。省略時は Provider の startTransition("pigment") 経由で setAccent を呼びます。',
      },
      {
        name: "layout",
        type: '"row" | "grid"',
        defaultValue: '"row"',
        description: "横並び（折り返し）か 6 列グリッドか。",
      },
      {
        name: "allowCustom",
        type: "boolean",
        defaultValue: "false",
        description: "任意の色を選ぶカラーピッカーを末尾に表示します。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: '"和顔料アクセント選択"',
        description: "fieldset の aria-label。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
    ],
    a11y: [
      "fieldset に aria-label が付き、各スウォッチは「名前（#HEX）」の aria-label と aria-pressed を持ちます。",
      'カスタム色入力は type="color" で aria-label「カスタムアクセントカラー」を持ちます。',
      "選択リングとチェックは装飾（aria-hidden）で、状態は aria-pressed で通知します。",
    ],
    notes: [
      "onChange の第 2 引数 origin を Provider の startTransition に渡すと、クリック位置から View Transition が広がります。",
      "allowCustom で選んだカスタム色は I484AccentValue（#RRGGBB）として扱われ、スウォッチのリング枠色は輝度に応じて切り替わります。",
    ],
    related: ["accent-picker", "swatch-strip", "theme-bar", "theme-controls"],
  },
  {
    slug: "accent-picker",
    title: "AccentPicker",
    subtitle: "和顔料 24 色ピッカー",
    group: "theming",
    description:
      "和顔料 24 色を名前付きボタンで一覧選択するピッカーです。value と onValueChange で制御し、compact でコンパクト表示にできます。",
    components: ["AccentPicker"],
    keywords: ["accent", "picker", "pigment", "和顔料", "アクセント", "24色", "compact"],
    examples: [
      {
        id: "compact",
        title: "コンパクト表示（Provider 連携）",
        description:
          "compact で余白を詰めた表示になります。操作するとカタログ全体のアクセントが変わります。",
        code: `function AccentPickerDemo() {
  const ctx = useI484Theme();
  const accent = isI484AccentId(ctx.accent) ? ctx.accent : "ai";
  return (
    <AccentPicker
      compact
      value={accent}
      onValueChange={ctx.setAccent}
    />
  );
}`,
        render: () => <AccentPickerCompactDemo />,
      },
      {
        id: "hex",
        title: "hex コード表示",
        description: "showHex で各ボタンに hex コードを追加表示します。",
        code: `<AccentPicker
  value={accent}
  onValueChange={ctx.setAccent}
  showHex
/>`,
        render: () => <AccentPickerHexDemo />,
      },
    ],
    props: [
      {
        name: "value",
        type: "I484AccentId",
        description: "必須。選択中の和顔料 ID。",
      },
      {
        name: "onValueChange",
        type: "(accent: I484AccentId) => void",
        description: "必須。和顔料選択時に呼ばれます。",
      },
      {
        name: "showHex",
        type: "boolean",
        defaultValue: "false",
        description: "各ボタンに hex コードを表示します。",
      },
      {
        name: "compact",
        type: "boolean",
        defaultValue: "false",
        description: "高さと余白を詰めたコンパクト表示にします。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
    ],
    a11y: [
      "fieldset の aria-label は既定で「和顔料24色」です。",
      "各ボタンは aria-pressed で選択状態を通知し、title に「名前 (hex)」を持ちます。",
      "スウォッチは aria-hidden の装飾要素で、色名テキストがボタン内に表示されます。",
    ],
    notes: [
      "value は I484AccentId のみを受け付けます（カスタム #RRGGBB は不可）。",
      "PigmentPicker と違い、選択リングの移動アニメーションはありません。",
    ],
    related: ["pigment-picker", "swatch-strip", "theme-controls", "theme-bar"],
  },
  {
    slug: "swatch-strip",
    title: "SwatchStrip",
    subtitle: "スウォッチストリップ",
    group: "theming",
    description:
      "和顔料を 0px 間隔の帯状に並べ、選択中の色名と hex を横に表示するスウォッチストリップです。矢印キーで選択とフォーカスを移動できます。",
    components: ["SwatchStrip"],
    keywords: ["swatch", "strip", "palette", "accent", "和顔料", "スウォッチ", "カラー"],
    examples: [
      {
        id: "full",
        title: "全 24 色（Provider 連携）",
        description: "accents を省略すると和顔料 24 色すべてを表示します。",
        code: `function SwatchStripDemo() {
  const ctx = useI484Theme();
  const accent = isI484AccentId(ctx.accent) ? ctx.accent : "ai";
  return (
    <SwatchStrip value={accent} onValueChange={ctx.setAccent} />
  );
}`,
        render: () => <SwatchStripContextDemo />,
      },
      {
        id: "subset",
        title: "一部の色だけ・sm サイズ",
        description:
          'accents で表示する色を絞り、size="sm" と showActiveName={false} でコンパクトにできます。',
        code: `<SwatchStrip
  accents={["shu", "oudo", "fukamidori", "seiji", "ai", "fuji"]}
  value={accent}
  onValueChange={ctx.setAccent}
  size="sm"
  showActiveName={false}
/>`,
        render: () => <SwatchStripSubsetDemo />,
      },
    ],
    props: [
      {
        name: "value",
        type: "I484AccentId",
        description: "必須。選択中の和顔料 ID。",
      },
      {
        name: "onValueChange",
        type: "(accent: I484AccentId, event?: MouseEvent<HTMLButtonElement>) => void",
        description: "必須。クリックまたは矢印キーで選択が変わったときに呼ばれます。",
      },
      {
        name: "accents",
        type: "readonly I484AccentId[]",
        description: "表示する和顔料の配列。省略時は I484_PALETTE の全 24 色。",
      },
      {
        name: "showActiveName",
        type: "boolean",
        defaultValue: "true",
        description: "選択中の色名・hex を表示するか。",
      },
      {
        name: "size",
        type: '"sm" | "md"',
        defaultValue: '"md"',
        description: "スウォッチと情報セルのサイズ。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: '"和顔料パレット"',
        description: "fieldset の aria-label。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
    ],
    a11y: [
      "fieldset に aria-label が付き、各スウォッチは「名前 (hex)」の aria-label と aria-pressed を持ちます。",
      "ロービング tabIndex（選択項目のみ 0）で、Tab では 1 回だけ止まります。",
      "ArrowRight / ArrowDown で次、ArrowLeft / ArrowUp で前へ移動し、端はループします（Home / End は未対応）。",
    ],
    notes: [
      "accents に存在しない value を渡した場合、選択リングはどのスウォッチにも付きません。",
      "ホバー時の 2px リフトは (hover: hover) and (pointer: fine) の環境でのみ有効です。",
    ],
    related: ["pigment-picker", "accent-picker", "theme-bar", "theme-controls"],
  },
  {
    slug: "slide-embed",
    title: "SlideEmbed",
    subtitle: "スライド埋め込み",
    group: "theming",
    description:
      "Slidev などのスライドデッキをフレーム付き iframe で埋め込み、全画面ボタンを添えるコンポーネントです。URL は http/https または相対パスのみ許可し、安全でない URL はアラートに置き換えます。",
    components: ["SlideEmbed"],
    keywords: [
      "slide",
      "embed",
      "iframe",
      "slidev",
      "スライド",
      "埋め込み",
      "fullscreen",
      "sandbox",
    ],
    examples: [
      {
        id: "valid",
        title: "有効な URL の埋め込み",
        description:
          "同一オリジンの embed-demo.html を src に指定し、title は iframe のアクセシブル名と上部バンドのラベルになります。initialSlide はハッシュがない場合に #番号 を付与します。",
        code: `<SlideEmbed
  src="embed-demo.html"
  title="Slidev ドキュメント"
  index="SL"
  initialSlide={2}
  totalSlides={24}
  ratio="16/9"
/>`,
        render: () => (
          <SlideEmbed
            index="SL"
            initialSlide={2}
            ratio="16/9"
            src="embed-demo.html"
            title="Slidev ドキュメント"
            totalSlides={24}
          />
        ),
      },
      {
        id: "invalid",
        title: "安全でない URL の拒否",
        description:
          'javascript: などの危険なスキームは拒否され、iframe の代わりに role="alert" のフォールバックが表示されます。',
        code: `<SlideEmbed
  src="javascript:alert(1)"
  title="拒否される URL の例"
/>`,
        render: () => (
          <SlideEmbed ratio="16/9" src={UNSAFE_SLIDE_SRC} title="拒否される URL の例" />
        ),
      },
    ],
    props: [
      {
        name: "src",
        type: "string",
        description:
          "必須。http/https または相対パスのみ許可。javascript:/data:/vbscript:、プロトコル相対 //、バックスラッシュ、制御文字は拒否されます。",
      },
      {
        name: "title",
        type: "string",
        description: "必須。iframe の title 属性と上部バンドのラベル。",
      },
      {
        name: "ratio",
        type: '"16/9" | "4/3"',
        defaultValue: '"16/9"',
        description: "埋め込みステージのアスペクト比。",
      },
      {
        name: "index",
        type: "string",
        defaultValue: '"SL"',
        description: "上部バンド左端のインデックスセル文字列。",
      },
      {
        name: "initialSlide",
        type: "number",
        description: "1 始まりのスライド番号。src に # がなければ #番号 を付与します。",
      },
      {
        name: "totalSlides",
        type: "number",
        description: "総スライド数。指定するとバンドに「02 / 24」のメタ情報を表示します。",
      },
      {
        name: "allowFullscreen",
        type: "boolean",
        defaultValue: "true",
        description: "全画面ボタンと iframe の allowFullScreen を有効にします。",
      },
      {
        name: "accent",
        type: "I484AccentId",
        description: "フレームに適用する和顔料アクセント。",
      },
      {
        name: "sandbox",
        type: "string",
        defaultValue: '"allow-scripts allow-presentation allow-popups allow-forms"',
        description: "iframe の sandbox トークン。既定では allow-same-origin を含みません。",
      },
      {
        name: "referrerPolicy",
        type: "HTMLAttributeReferrerPolicy",
        defaultValue: '"no-referrer"',
        description: "iframe の referrerPolicy。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
      {
        name: "...props",
        type: "HTMLAttributes<HTMLDivElement>",
        description: "ルート div へネイティブ属性を転送します。",
      },
    ],
    a11y: [
      "title は iframe の title 属性と上部バンドの両方に使われます。スライドの内容が分かる名前を指定してください。",
      '無効な URL は role="alert" のフォールバックに置き換わり、「埋め込み URL が安全でないため表示できません」と通知します。',
      "全画面ボタンは stage 要素に requestFullscreen を試み、失敗時は window.open（noopener,noreferrer）にフォールバックします。",
      'iframe は loading="lazy" で読み込まれます。',
    ],
    notes: [
      'セキュリティ既定値（sandbox に allow-same-origin を含めない、URL 検証、referrerPolicy="no-referrer"）は維持してください。',
      "埋め込み先サイトの CSP / X-Frame-Options により iframe 表示が拒否される場合があります。",
      "src に # が含まれている場合は initialSlide によるハッシュ付与は行われません。",
    ],
    related: ["camera-stage"],
  },
  {
    slug: "camera-stage",
    title: "CameraStage",
    subtitle: "カメラステージ",
    group: "theming",
    description:
      "24px のドットグリッド上で、子コンテンツをカメラの視点（パン・ズーム）で切り替える 2D ステージです。HUD のドット・矢印ボタンとキーボードで視点を移動できます。",
    components: ["CameraStage"],
    keywords: ["camera", "stage", "pan", "zoom", "hud", "カメラ", "パン", "ズーム", "視点"],
    examples: [
      {
        id: "stops",
        title: "パン・ズームのストップ移動",
        description:
          "stops の各視点が x / y / scale を持ちます。HUD のドット、前後ボタン、フォーカス時の矢印キー・Home / End で移動できます。",
        code: `const stops = [
  { id: "wide", label: "全景", scale: 1, x: 0, y: 0 },
  { id: "left", label: "左パネル", scale: 1.35, x: 90, y: 0 },
  { id: "right", label: "右パネル", scale: 1.35, x: -90, y: 0 },
  { id: "center", label: "中央ディテール", scale: 1.7, x: 0, y: 12 },
];

function CameraDemo() {
  const [index, setIndex] = useState(0);
  return (
    <CameraStage
      stops={stops}
      activeIndex={index}
      onActiveIndexChange={setIndex}
      ratio="16/9"
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", width: "150%" }}>
        {/* パネル群 */}
      </div>
    </CameraStage>
  );
}`,
        render: () => <CameraStageDemo />,
      },
    ],
    props: [
      {
        name: "stops",
        type: "readonly CameraStop[]",
        description:
          "必須。{ id, label, note?, scale?, x?, y? } の視点配列。scale 既定 1、x / y 既定 0（px）。",
      },
      {
        name: "children",
        type: "ReactNode",
        description:
          "必須。ステージ内に描画するコンテンツ。カメラ変換はこのラッパーに適用されます。",
      },
      {
        name: "activeIndex",
        type: "number",
        description: "制御時の現在の視点インデックス。",
      },
      {
        name: "defaultIndex",
        type: "number",
        defaultValue: "0",
        description: "非制御時の初期視点インデックス。",
      },
      {
        name: "onActiveIndexChange",
        type: "(index: number) => void",
        description: "視点が変わったときに呼ばれます。",
      },
      {
        name: "ratio",
        type: '"16/9" | "16/10" | "4/3" | "3/2" | "1/1"',
        defaultValue: '"16/9"',
        description: "ステージのアスペクト比。",
      },
      {
        name: "dotGrid",
        type: "boolean",
        defaultValue: "true",
        description: "24px のドットグリッド背景を表示します。",
      },
      {
        name: "showHud",
        type: "boolean",
        defaultValue: "true",
        description: "右下の HUD（インデックス・ラベル・ドット・前後ボタン）を表示します。",
      },
      {
        name: "accent",
        type: "I484AccentId",
        description: "HUD などに適用する和顔料アクセント。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
      {
        name: "...props",
        type: "HTMLAttributes<HTMLDivElement>",
        description: "section 要素へネイティブ属性を転送します。",
      },
    ],
    a11y: [
      'section の aria-label に現在の視点名が含まれ（「カメラステージ: 左パネル」など）、aria-roledescription="camera stage" を持ちます。',
      "ステージは tabIndex=0 でフォーカス可能になり、ArrowLeft / ArrowRight で前後の視点、Home / End で先頭・末尾へ移動できます。",
      'HUD のドットは role="tablist" 内の role="tab" ボタンで aria-selected を持ち、前後ボタンは aria-label「前の視点 (←)」「次の視点 (→)」を持ちます。',
      "視点移動の transform は prefers-reduced-motion: reduce で即時切り替えになります。",
    ],
    notes: [
      "x / y は CSS の translate3d、scale は scale() として子ラッパーに適用されます。",
      "幅 520px 以下のコンテナではパン量が 0.55 倍に補正されます（@container クエリ）。",
      "HUD の前後ボタンの aria-label は現在日本語固定です。",
    ],
    related: ["slide-embed"],
  },
];
