import type { CSSProperties } from "react";
import { useState } from "react";

import {
  ColorPicker,
  MultiSelect,
  RangeSlider,
  TagInput,
} from "../../../src/components/advanced-forms.tsx";
import type { MultiSelectOption } from "../../../src/components/advanced-forms.tsx";
import { Slider } from "../../../src/components/forms.tsx";
import { NumberInput } from "../../../src/components/inputs-extra.tsx";
import { Mentions } from "../../../src/components/mentions.tsx";
import type { MentionOption } from "../../../src/components/mentions.tsx";
import { Transfer } from "../../../src/components/transfer.tsx";
import type { TransferItem } from "../../../src/components/transfer.tsx";
import type { CatalogPage } from "../types.ts";
import { DemoCol } from "../ui.tsx";

const READOUT_STYLE: CSSProperties = {
  margin: 0,
  fontFamily: "var(--i484-font-mono)",
  fontSize: "0.75rem",
  color: "var(--i484-muted)",
};

const ROLE_OPTIONS: MultiSelectOption[] = [
  { value: "design", label: "デザイン" },
  { value: "engineering", label: "開発" },
  { value: "planning", label: "企画" },
  { value: "pr", label: "広報" },
  { value: "qa", label: "品質保証" },
];

function MultiSelectDemo() {
  const [value, setValue] = useState<string[]>(["design"]);
  return (
    <DemoCol style={{ width: "min(100%, 380px)" }}>
      <MultiSelect
        ariaLabel="担当ロール"
        maxSelected={3}
        name="roles"
        onValueChange={setValue}
        options={ROLE_OPTIONS}
        showSelectedCount
        value={value}
      />
      <output style={READOUT_STYLE}>選択中: {value.length > 0 ? value.join(" / ") : "なし"}</output>
    </DemoCol>
  );
}

function MultiSelectDisabledDemo() {
  return (
    <DemoCol style={{ width: "min(100%, 380px)" }}>
      <MultiSelect
        ariaLabel="無効な複数選択"
        defaultValue={["design"]}
        disabled
        options={ROLE_OPTIONS}
        placeholder="選択できません"
      />
    </DemoCol>
  );
}

function TagInputDemo() {
  const [tags, setTags] = useState<string[]>(["react", "typescript"]);
  return (
    <DemoCol style={{ width: "min(100%, 380px)" }}>
      <TagInput
        ariaLabel="スキル"
        maxTags={4}
        name="skills"
        onValueChange={setTags}
        placeholder="スキルを入力して Enter"
        validate={(tag) => (tag.length > 12 ? "12 文字以内で入力してください" : null)}
        value={tags}
      />
      <output style={READOUT_STYLE}>
        タグ（{tags.length}）: {tags.length > 0 ? tags.join(" / ") : "なし"}
      </output>
    </DemoCol>
  );
}

function SliderDemo() {
  const [value, setValue] = useState(40);
  return (
    <DemoCol style={{ width: "min(100%, 320px)" }}>
      <Slider
        ariaLabel="音量"
        max={100}
        min={0}
        name="volume"
        onValueChange={setValue}
        step={5}
        value={value}
      />
      <output style={READOUT_STYLE}>音量: {value}</output>
    </DemoCol>
  );
}

function SliderDisabledDemo() {
  return (
    <DemoCol style={{ width: "min(100%, 320px)" }}>
      <Slider ariaLabel="無効なスライダー" defaultValue={30} disabled />
    </DemoCol>
  );
}

function RangeSliderDemo() {
  const [range, setRange] = useState<[number, number]>([20, 80]);
  return (
    <DemoCol style={{ width: "min(100%, 320px)" }}>
      <RangeSlider
        ariaLabel={["下限", "上限"]}
        formatValue={(value) => `${value}%`}
        max={100}
        min={0}
        name="budget"
        onValueChange={setRange}
        step={5}
        value={range}
      />
      <output style={READOUT_STYLE}>
        範囲: {range[0]}% – {range[1]}%
      </output>
    </DemoCol>
  );
}

function NumberInputDemo() {
  const [value, setValue] = useState<number | null>(1);
  return (
    <DemoCol style={{ width: "min(100%, 280px)" }}>
      <NumberInput
        ariaLabel="注文数"
        max={10}
        min={0}
        name="quantity"
        onValueChange={setValue}
        step={1}
        unit="個"
        value={value}
      />
      <output style={READOUT_STYLE}>注文数: {value === null ? "未入力" : `${value} 個`}</output>
    </DemoCol>
  );
}

function NumberInputDecimalDemo() {
  return (
    <DemoCol style={{ width: "min(100%, 280px)" }}>
      <NumberInput
        ariaLabel="重量"
        defaultValue={1.5}
        max={5}
        min={0}
        name="weight"
        required
        step={0.1}
        unit="kg"
      />
      <output style={READOUT_STYLE}>0〜5 kg を 0.1 刻みで入力（必須）</output>
    </DemoCol>
  );
}

const COLOR_PRESETS = ["#d94f3d", "#3b82f6", "#2f9e6f", "#e0a020", "#7a5bd6"] as const;

function ColorPickerDemo() {
  const [color, setColor] = useState("#3b82f6");
  return (
    <DemoCol style={{ width: "min(100%, 320px)" }}>
      <ColorPicker
        ariaLabel="ブランドカラー"
        name="brandColor"
        onValueChange={setColor}
        presets={COLOR_PRESETS}
        showHex
        value={color}
      />
      <output style={READOUT_STYLE}>選択色: {color}</output>
    </DemoCol>
  );
}

function ColorPickerSwatchesDemo() {
  return (
    <DemoCol style={{ width: "min(100%, 320px)" }}>
      <ColorPicker
        ariaLabel="背景色"
        defaultValue="#e0a020"
        name="backgroundColor"
        presets={COLOR_PRESETS}
        showHex={false}
      />
    </DemoCol>
  );
}

const MENTION_OPTIONS: MentionOption[] = [
  { id: "akari", label: "akari", description: "デザイン / レビュー" },
  { id: "sora", label: "sora", description: "フロントエンド" },
  { id: "mika", label: "mika", description: "ドキュメント" },
  { id: "ren", label: "ren", description: "品質保証" },
];

const TAG_MENTIONS: MentionOption[] = [
  { id: "launch", label: "launch", description: "ローンチ準備" },
  { id: "docs", label: "docs", description: "ドキュメント更新" },
  { id: "release", label: "release", description: "リリースノート" },
];

function MentionsDemo() {
  const [value, setValue] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <DemoCol style={{ width: "min(100%, 440px)" }}>
      <Mentions
        ariaLabel="コメント"
        maxSuggestions={4}
        name="comment"
        onSelect={(item) => setSelected(item.label)}
        onValueChange={setValue}
        options={MENTION_OPTIONS}
        placeholder="@ でメンションを検索..."
        rows={3}
        value={value}
      />
      <output style={READOUT_STYLE}>選択したメンション: {selected ?? "なし"}</output>
    </DemoCol>
  );
}

function MentionsHashDemo() {
  const [value, setValue] = useState("");
  return (
    <DemoCol style={{ width: "min(100%, 440px)" }}>
      <Mentions
        ariaLabel="タグメンション"
        maxSuggestions={3}
        name="note"
        onValueChange={setValue}
        options={TAG_MENTIONS}
        placeholder="# でタグを検索..."
        rows={2}
        trigger="#"
        value={value}
      />
      <output style={READOUT_STYLE}>入力: {value || "（空）"}</output>
    </DemoCol>
  );
}

const TRANSFER_ITEMS: TransferItem[] = [
  { key: "design", label: "デザインシステム", description: "トークンと基礎コンポーネント" },
  { key: "forms", label: "フォーム", description: "入力と検証" },
  { key: "charts", label: "グラフ", description: "集計と可視化", disabled: true },
  { key: "docs", label: "ドキュメント", description: "ガイドとリファレンス" },
  { key: "a11y", label: "アクセシビリティ", description: "キーボードと読み上げ" },
];

function TransferDemo() {
  const [targetKeys, setTargetKeys] = useState<string[]>(["docs"]);
  const [direction, setDirection] = useState<"left" | "right" | null>(null);
  return (
    <DemoCol style={{ width: "min(100%, 620px)" }}>
      <Transfer
        ariaLabel="モジュールの選択"
        items={TRANSFER_ITEMS}
        name="modules"
        onChange={(keys, nextDirection) => {
          setTargetKeys(keys);
          setDirection(nextDirection);
        }}
        searchPlaceholder="モジュールを検索..."
        searchable
        showCount
        targetKeys={targetKeys}
        titles={["候補", "選択済み"]}
      />
      <output style={READOUT_STYLE}>
        選択済み: {targetKeys.length > 0 ? targetKeys.join(" / ") : "なし"}
        {direction ? `（最後の移動: ${direction === "right" ? "右へ" : "左へ"}）` : ""}
      </output>
    </DemoCol>
  );
}

export const formsAdvancedPages: CatalogPage[] = [
  {
    slug: "multi-select",
    title: "MultiSelect",
    subtitle: "複数選択",
    group: "forms",
    description:
      "チェックボックス付きのポップオーバーで複数の値を選ぶコントロール。選択済みチップの要約と件数表示、最大選択数、非対応の値を含む隠し入力を備えます。",
    components: ["MultiSelect"],
    keywords: ["MultiSelect", "複数選択", "チェックボックス", "ポップオーバー", "フォーム"],
    examples: [
      {
        id: "controlled",
        title: "制御された選択と最大件数",
        description: "maxSelected と showSelectedCount で上限と件数を表示します。",
        code: `const [value, setValue] = useState<string[]>(["design"]);

const options = [
  { value: "design", label: "デザイン" },
  { value: "engineering", label: "開発" },
  { value: "planning", label: "企画" },
  { value: "pr", label: "広報" },
  { value: "qa", label: "品質保証" },
];

<MultiSelect
  ariaLabel="担当ロール"
  maxSelected={3}
  name="roles"
  onValueChange={setValue}
  options={options}
  showSelectedCount
  value={value}
/>`,
        render: () => <MultiSelectDemo />,
      },
      {
        id: "disabled",
        title: "無効状態",
        description: "disabled を渡すとトリガーもポップオーバーも操作できなくなります。",
        code: `<MultiSelect
  ariaLabel="無効な複数選択"
  defaultValue={["design"]}
  disabled
  options={options}
  placeholder="選択できません"
/>`,
        render: () => <MultiSelectDisabledDemo />,
      },
    ],
    props: [
      {
        name: "options",
        type: "MultiSelectOption[]",
        description: "選択肢。各項目は value / label / 任意の disabled を持ちます。",
      },
      {
        name: "value",
        type: "string[]",
        description: "制御された選択値。指定時は内部状態を使いません。",
      },
      { name: "defaultValue", type: "string[]", description: "非制御時の初期選択値。" },
      {
        name: "onValueChange",
        type: "(values: string[]) => void",
        description: "選択が変わったときに次の配列で呼ばれます。",
      },
      {
        name: "placeholder",
        type: "string",
        defaultValue: "選択してください",
        description: "未選択時に表示するテキスト（i18n 既定値）。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: "複数選択",
        description: "トリガーボタンのアクセシブル名（既定は i18n）。",
      },
      {
        name: "maxSelected",
        type: "number",
        description: "選択できる最大件数。上限到達中は未選択の項目が無効になります。",
      },
      {
        name: "showSelectedCount",
        type: "boolean",
        defaultValue: "false",
        description: "選択件数をロケール書式でトリガー内に表示します。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "コントロール全体を無効化します。",
      },
      {
        name: "name",
        type: "string",
        description: "フォーム送信用の名前。選択値ごとに hidden input を描画します。",
      },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      "トリガーは aria-expanded と aria-controls を持ち、ポップオーバーは Escape と外側クリックで閉じます。",
      "選択肢はネイティブの checkbox を label で包んでおり、キーボードと支援技術から操作できます。",
      "上限到達や option の disabled は checkbox の disabled 属性として伝播します。",
    ],
    related: ["tag-input", "transfer", "slider"],
  },
  {
    slug: "tag-input",
    title: "TagInput",
    subtitle: "タグ入力",
    group: "forms",
    description:
      "Enter やカンマでタグを確定し、重複を省きながら検証エラーと最大件数を扱う入力。Backspace で末尾を削除でき、カンマ・改行区切りの貼り付けを一括分割します。",
    components: ["TagInput"],
    keywords: ["TagInput", "タグ", "チップ", "入力", "検証"],
    examples: [
      {
        id: "controlled",
        title: "検証と最大件数",
        description: "12 文字を超えるタグと 4 件目以降の追加を拒否します。",
        code: `const [tags, setTags] = useState(["react", "typescript"]);

<TagInput
  ariaLabel="スキル"
  maxTags={4}
  name="skills"
  onValueChange={setTags}
  placeholder="スキルを入力して Enter"
  validate={(tag) =>
    tag.length > 12 ? "12 文字以内で入力してください" : null
  }
  value={tags}
/>`,
        render: () => <TagInputDemo />,
      },
    ],
    props: [
      { name: "value", type: "string[]", description: "制御されたタグ配列。" },
      { name: "defaultValue", type: "string[]", description: "非制御時の初期タグ。" },
      {
        name: "onValueChange",
        type: "(tags: string[]) => void",
        description: "タグの追加・削除時に呼ばれます。",
      },
      {
        name: "placeholder",
        type: "string",
        defaultValue: "タグを入力して Enter",
        description: "入力欄のプレースホルダー（i18n 既定値）。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: "タグ入力",
        description: "入力欄のアクセシブル名（i18n 既定値）。",
      },
      {
        name: "maxTags",
        type: "number",
        description: "保持できる最大タグ数。超過時は最大件数のエラーを表示します。",
      },
      {
        name: "validate",
        type: "(tag: string) => string | null | undefined",
        description: "タグを拒否する場合はエラーメッセージを返します。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "追加・削除・入力をまとめて無効化します。",
      },
      {
        name: "name",
        type: "string",
        description: "フォーム送信用の名前。タグごとに hidden input を描画します。",
      },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      'エラーは role="alert" と aria-live="polite" で通知し、入力欄に aria-describedby と aria-invalid を付けます。',
      "IME 変換中は Enter とカンマの確定処理を止め、日本語入力の確定を妨げません。",
      "各タグの削除ボタンはタグ名を含む aria-label を持ち、キーボードで削除できます。",
    ],
    notes: [
      "同一タグは自動的に重複排除されます。貼り付け時も既存タグと重複する項目をスキップします。",
    ],
    related: ["multi-select", "mentions"],
  },
  {
    slug: "slider",
    title: "Slider",
    subtitle: "スライダー",
    group: "forms",
    description:
      "Base UI の Slider を使った単一値スライダー。制御・非制御の値、最小・最大・刻み幅、横縦の向き、無効状態、フォーム用の name に対応します。",
    components: ["Slider"],
    keywords: ["Slider", "スライダー", "範囲", "数値", "フォーム"],
    examples: [
      {
        id: "controlled",
        title: "制御された値と刻み幅",
        description: "0〜100 を 5 刻みで操作し、読み取り値を表示します。",
        code: `const [value, setValue] = useState(40);

<Slider
  ariaLabel="音量"
  max={100}
  min={0}
  name="volume"
  onValueChange={setValue}
  step={5}
  value={value}
/>`,
        render: () => <SliderDemo />,
      },
      {
        id: "disabled",
        title: "無効状態",
        description: "disabled ではつまみとキーボード操作が無効になります。",
        code: `<Slider ariaLabel="無効なスライダー" defaultValue={30} disabled />`,
        render: () => <SliderDisabledDemo />,
      },
    ],
    props: [
      { name: "value", type: "number", description: "制御された値。" },
      {
        name: "defaultValue",
        type: "number",
        defaultValue: "50",
        description: "非制御時の初期値。",
      },
      {
        name: "onValueChange",
        type: "(value: number) => void",
        description: "値が変わったときに呼ばれます。",
      },
      { name: "min", type: "number", defaultValue: "0", description: "最小値。" },
      { name: "max", type: "number", defaultValue: "100", description: "最大値。" },
      { name: "step", type: "number", defaultValue: "1", description: "刻み幅。" },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: "値",
        description: "つまみのアクセシブル名（i18n 既定値）。",
      },
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        defaultValue: '"horizontal"',
        description: "スライダーの向き。",
      },
      { name: "disabled", type: "boolean", description: "操作を無効化します。" },
      {
        name: "name",
        type: "string",
        description: "フォーム送信用の名前（Base UI の hidden input）。",
      },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      'つまみは role="slider" で、左右（縦向きは上下）矢印・PageUp/PageDown・Home/End キーで値を調整できます。',
      "aria-valuemin / aria-valuemax / aria-valuenow は Base UI が現在値に合わせて更新します。",
    ],
    related: ["range-slider", "number-input"],
  },
  {
    slug: "range-slider",
    title: "RangeSlider",
    subtitle: "範囲スライダー",
    group: "forms",
    description:
      "2 つのつまみで下限と上限を選ぶ範囲スライダー。表示値の書式化や最小間隔の制約、読み上げ用ラベルの個別指定、同じ name を持つ 2 つの hidden input に対応します。",
    components: ["RangeSlider"],
    keywords: ["RangeSlider", "範囲", "スライダー", "下限", "上限"],
    examples: [
      {
        id: "controlled",
        title: "制御された範囲と書式化",
        description: "formatValue で % 表記にし、5 刻みで操作します。",
        code: `const [range, setRange] = useState<[number, number]>([20, 80]);

<RangeSlider
  ariaLabel={["下限", "上限"]}
  formatValue={(value) => \`\${value}%\`}
  max={100}
  min={0}
  name="budget"
  onValueChange={setRange}
  step={5}
  value={range}
/>`,
        render: () => <RangeSliderDemo />,
      },
    ],
    props: [
      { name: "value", type: "[number, number]", description: "制御された [下限, 上限]。" },
      {
        name: "defaultValue",
        type: "[number, number]",
        defaultValue: "[min, max]",
        description: "非制御時の初期値。省略時は最小値と最大値。",
      },
      {
        name: "onValueChange",
        type: "(value: [number, number]) => void",
        description: "どちらかのつまみが動いたときに呼ばれます。",
      },
      { name: "min", type: "number", defaultValue: "0", description: "下限の最小値。" },
      { name: "max", type: "number", defaultValue: "100", description: "上限の最大値。" },
      { name: "step", type: "number", defaultValue: "1", description: "刻み幅。" },
      {
        name: "minStepsBetweenValues",
        type: "number",
        defaultValue: "0",
        description: "2 つのつまみの間に必要な最小ステップ数。",
      },
      {
        name: "formatValue",
        type: "(value: number) => string",
        description: "上部に表示する数値の書式。既定はロケール書式。",
      },
      {
        name: "ariaLabel",
        type: "[string, string] | string",
        description: "つまみの個別ラベル、または両方に共通のラベル（既定は i18n）。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "両方のつまみを無効化します。",
      },
      {
        name: "name",
        type: "string",
        description: "フォーム送信用の名前。同じ name の hidden input を 2 つ描画します。",
      },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      "各つまみは個別の aria-label を持ち、矢印キー・Home/End で値を調整できます。",
      "minStepsBetweenValues によりつまみ同士が交差しないよう制約できます。",
      "上部の読み取り値は aria-hidden の区切り記号で区別され、支援技術ではつまみの現在値として読まれます。",
    ],
    related: ["slider", "number-input"],
  },
  {
    slug: "number-input",
    title: "NumberInput",
    subtitle: "数値入力",
    group: "forms",
    description:
      "Base UI の NumberField を 3 セルのレールに収めた数値入力。増減ボタンと単位表示を持ち、最小・最大・刻み幅・必須・無効状態とフォーム用の name に対応します。",
    components: ["NumberInput"],
    keywords: ["NumberInput", "数値入力", "ステッパー", "単位", "フォーム"],
    examples: [
      {
        id: "controlled",
        title: "制御された値と単位",
        description: "0〜10 の整数を個単位で入力します。",
        code: `const [value, setValue] = useState<number | null>(1);

<NumberInput
  ariaLabel="注文数"
  max={10}
  min={0}
  name="quantity"
  onValueChange={setValue}
  step={1}
  unit="個"
  value={value}
/>`,
        render: () => <NumberInputDemo />,
      },
      {
        id: "decimal",
        title: "小数ステップと必須",
        description: "0.1 刻み・最大 5・必須の重量入力。",
        code: `<NumberInput
  ariaLabel="重量"
  defaultValue={1.5}
  max={5}
  min={0}
  name="weight"
  required
  step={0.1}
  unit="kg"
/>`,
        render: () => <NumberInputDecimalDemo />,
      },
    ],
    props: [
      { name: "value", type: "number | null", description: "制御された値。null は空を表します。" },
      { name: "defaultValue", type: "number", description: "非制御時の初期値。" },
      {
        name: "onValueChange",
        type: "(value: number | null) => void",
        description: "値が変わったときに呼ばれます。",
      },
      { name: "min", type: "number", description: "入力できる最小値。" },
      { name: "max", type: "number", description: "入力できる最大値。" },
      { name: "step", type: "number", defaultValue: "1", description: "増減の刻み幅。" },
      { name: "unit", type: "string", description: "入力値の横に表示する単位。" },
      { name: "name", type: "string", description: "フォーム送信用の名前。" },
      { name: "required", type: "boolean", description: "必須入力としてマークします。" },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "入力を無効化します。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: "数値入力",
        description: "入力欄のアクセシブル名（i18n 既定値）。",
      },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      "増減ボタンは aria-label（「減らす」「増やす」）を持ち、キーボードで操作できます。",
      "入力欄は aria-label と required / disabled をネイティブに備え、矢印キーで値を増減できます。",
      "単位は表示テキストとして添えられ、値の読み上げを邪魔しません。",
    ],
    related: ["slider", "range-slider", "tag-input"],
  },
  {
    slug: "color-picker",
    title: "ColorPicker",
    subtitle: "カラーピッカー",
    group: "forms",
    description:
      "ネイティブのカラー入力と検証付きの #RRGGBB テキスト欄、プリセットのスウォッチボタンを組み合わせたカラーピッカー。制御・非制御、HEX 欄の表示切り替え、隠しフォーム値に対応します。",
    components: ["ColorPicker"],
    keywords: ["ColorPicker", "カラー", "色", "HEX", "プリセット"],
    examples: [
      {
        id: "controlled",
        title: "制御された色とプリセット",
        description: "プリセットのスウォッチと HEX 入力を表示します。",
        code: `const [color, setColor] = useState("#3b82f6");
const presets = ["#d94f3d", "#3b82f6", "#2f9e6f", "#e0a020", "#7a5bd6"];

<ColorPicker
  ariaLabel="ブランドカラー"
  name="brandColor"
  onValueChange={setColor}
  presets={presets}
  showHex
  value={color}
/>`,
        render: () => <ColorPickerDemo />,
      },
      {
        id: "swatches",
        title: "HEX 入力なしのスウォッチのみ",
        description: "showHex={false} でネイティブの色選択とプリセットだけを表示します。",
        code: `<ColorPicker
  ariaLabel="背景色"
  defaultValue="#e0a020"
  name="backgroundColor"
  presets={presets}
  showHex={false}
/>`,
        render: () => <ColorPickerSwatchesDemo />,
      },
    ],
    props: [
      { name: "value", type: "string", description: "制御された #RRGGBB 色。" },
      { name: "defaultValue", type: "string", description: "非制御時の初期色（既定 #000000）。" },
      {
        name: "onValueChange",
        type: "(hex: string) => void",
        description: "有効な色が確定したときに小文字 #rrggbb で呼ばれます。",
      },
      {
        name: "presets",
        type: "readonly string[]",
        description: "プリセットの #RRGGBB スウォッチ。不正な値は無視されます。",
      },
      {
        name: "showHex",
        type: "boolean",
        defaultValue: "true",
        description: "編集可能な HEX テキスト欄を表示します。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: "色を選択",
        description: "カラー入力のアクセシブル名（i18n 既定値）。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "全コントロールを無効化します。",
      },
      {
        name: "name",
        type: "string",
        description: "フォーム送信用の名前。現在の HEX を hidden input で送ります。",
      },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      'HEX 欄は不正な形式で aria-invalid とエラーメッセージ（role="alert"）を付け、Enter とブラーで確定します。',
      "プリセットは fieldset でまとめられ、各ボタンは aria-pressed と「色 #rrggbb を選択」の aria-label を持ちます。",
      "キーボードだけでネイティブカラー入力・HEX 欄・プリセットを行き来できます。",
    ],
    notes: ["HEX は #RRGGBB の 6 桁のみ受け付けます。省略形やアルファ値は拒否されます。"],
    related: ["multi-select", "number-input"],
  },
  {
    slug: "mentions",
    title: "Mentions",
    subtitle: "メンション入力",
    group: "forms",
    description:
      "テキストエリアで @ などのトリガー文字を入力すると候補リストを開き、説明付きの候補から選択して挿入するメンション入力。矢印キー・Enter・Tab・Escape で候補を操作します。",
    components: ["Mentions"],
    keywords: ["Mentions", "メンション", "@", "候補", "テキストエリア"],
    examples: [
      {
        id: "controlled",
        title: "説明付き候補と onSelect",
        description: "@ の後に文字を入力して候補を絞り込み、選択結果を記録します。",
        code: `const [value, setValue] = useState("");
const [selected, setSelected] = useState<string | null>(null);
const options = [
  { id: "akari", label: "akari", description: "デザイン / レビュー" },
  { id: "sora", label: "sora", description: "フロントエンド" },
  { id: "mika", label: "mika", description: "ドキュメント" },
  { id: "ren", label: "ren", description: "品質保証" },
];

<Mentions
  ariaLabel="コメント"
  maxSuggestions={4}
  name="comment"
  onSelect={(item) => setSelected(item.label)}
  onValueChange={setValue}
  options={options}
  placeholder="@ でメンションを検索..."
  rows={3}
  value={value}
/>`,
        render: () => <MentionsDemo />,
      },
      {
        id: "custom-trigger",
        title: "任意のトリガー文字",
        description: 'trigger="#" に変えてタグ候補を呼び出します。',
        code: `const [value, setValue] = useState("");

<Mentions
  ariaLabel="タグメンション"
  maxSuggestions={3}
  name="note"
  onValueChange={setValue}
  options={[
    { id: "launch", label: "launch", description: "ローンチ準備" },
    { id: "docs", label: "docs", description: "ドキュメント更新" },
    { id: "release", label: "release", description: "リリースノート" },
  ]}
  placeholder="# でタグを検索..."
  rows={2}
  trigger="#"
  value={value}
/>`,
        render: () => <MentionsHashDemo />,
      },
    ],
    props: [
      {
        name: "options",
        type: "MentionOption[]",
        description: "候補。id / label / 任意の description・prefix を持ちます。",
      },
      { name: "value", type: "string", description: "制御された入力値。" },
      { name: "defaultValue", type: "string", description: "非制御時の初期値。" },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        description: "入力値や候補挿入で値が変わるときに呼ばれます。",
      },
      {
        name: "onSelect",
        type: "(item: MentionOption, value: string) => void",
        description: "候補を確定したとき、項目と挿入後の全文で呼ばれます。",
      },
      {
        name: "trigger",
        type: "string",
        defaultValue: '"@"',
        description: "候補を開く単一文字のトリガー。",
      },
      {
        name: "maxSuggestions",
        type: "number",
        defaultValue: "6",
        description: "同時に表示する候補の最大数。",
      },
      { name: "rows", type: "number", defaultValue: "3", description: "テキストエリアの行数。" },
      {
        name: "placeholder",
        type: "string",
        defaultValue: "@ でメンションを検索...",
        description: "入力欄のプレースホルダー（i18n 既定値）。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: "メンション入力",
        description: "テキストエリアと combobox のアクセシブル名（i18n 既定値）。",
      },
      { name: "name", type: "string", description: "フォーム送信用の名前。" },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "入力を無効化します。",
      },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      'ラッパーは role="combobox" と aria-expanded / aria-haspopup="listbox" を持ち、テキストエリアは aria-activedescendant で候補を指します。',
      '候補リストは role="listbox"、各候補は role="option" と aria-selected を持ちます。',
      "IME 変換中はキー操作を横取りせず、Escape で候補を閉じられます。",
    ],
    related: ["tag-input", "multi-select"],
  },
  {
    slug: "transfer",
    title: "Transfer",
    subtitle: "転送リスト",
    group: "forms",
    description:
      "2 つのパネル間で項目をチェック選択して移す転送リスト。検索による絞り込み、件数表示、無効化された項目、非制御・制御の targetKeys とフォーム送信用の隠し入力に対応します。",
    components: ["Transfer"],
    keywords: ["Transfer", "転送", "トランスファー", "リスト", "移動", "検索"],
    examples: [
      {
        id: "controlled",
        title: "制御された移動先と検索",
        description: "検索欄で項目を絞り込み、チェックした項目を左右へ移動します。",
        code: `const [targetKeys, setTargetKeys] = useState<string[]>(["docs"]);

const items = [
  { key: "design", label: "デザインシステム", description: "トークンと基礎コンポーネント" },
  { key: "forms", label: "フォーム", description: "入力と検証" },
  { key: "charts", label: "グラフ", description: "集計と可視化", disabled: true },
  { key: "docs", label: "ドキュメント", description: "ガイドとリファレンス" },
  { key: "a11y", label: "アクセシビリティ", description: "キーボードと読み上げ" },
];

<Transfer
  ariaLabel="モジュールの選択"
  items={items}
  name="modules"
  onChange={(keys, direction) => setTargetKeys(keys)}
  searchable
  showCount
  targetKeys={targetKeys}
  titles={["候補", "選択済み"]}
/>`,
        render: () => <TransferDemo />,
      },
    ],
    props: [
      {
        name: "items",
        type: "readonly TransferItem[]",
        description: "項目。key / label / 任意の description・disabled を持ちます。",
      },
      { name: "targetKeys", type: "readonly string[]", description: "制御された移動先キー。" },
      {
        name: "defaultTargetKeys",
        type: "readonly string[]",
        description: "非制御時の初期の移動先キー。",
      },
      {
        name: "onChange",
        type: '(targetKeys: string[], direction: "left" | "right") => void',
        description: "移動が行われたとき、次の移動先キーと方向で呼ばれます。",
      },
      {
        name: "titles",
        type: "[ReactNode, ReactNode]",
        description: "左右パネルの見出し。省略時は i18n の「移動元」「移動先」。",
      },
      {
        name: "searchable",
        type: "boolean",
        defaultValue: "true",
        description: "各パネルに検索欄を表示するか。",
      },
      {
        name: "searchPlaceholder",
        type: "string",
        defaultValue: "項目を検索...",
        description: "検索欄のプレースホルダー（i18n 既定値）。",
      },
      {
        name: "showCount",
        type: "boolean",
        defaultValue: "true",
        description: "各パネル見出しの横に項目数を表示するか。",
      },
      { name: "ariaLabel", type: "string", description: "fieldset 全体のアクセシブル名。" },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "すべての操作を無効化します。",
      },
      {
        name: "name",
        type: "string",
        description: "フォーム送信用の名前。移動先キーごとに hidden input を描画します。",
      },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      "全体は fieldset でまとめ、各パネルは見出し（h3）と aria-labelledby で関連付けられます。",
      "項目はネイティブ checkbox で、disabled な項目や全体 disabled も伝播します。",
      "検索欄と移動ボタンは状態に応じて無効化され、移動できない場合はボタンが disabled になります。",
    ],
    related: ["multi-select", "tag-input"],
  },
];
