import { useState } from "react";

import {
  Checkbox,
  Field,
  Input,
  RadioGroup,
  Select,
  Switch,
  Textarea,
} from "../../../src/components/forms.tsx";
import { FileDropzone, FilterChip, SearchInput } from "../../../src/components/inputs-extra.tsx";
import { Combobox } from "../../../src/components/utilities.tsx";
import type { CatalogPage } from "../types.ts";
import { DemoCol, DemoRow } from "../ui.tsx";

/* ------------------------------------------------------------------ */
/* Demo state components                                               */
/* ------------------------------------------------------------------ */

function FieldWiringDemo() {
  const [name, setName] = useState("佐藤 みかん");
  const [memo, setMemo] = useState("粒立ちのあるUIメモ");
  return (
    <DemoCol style={{ width: 320, maxWidth: "100%", alignItems: "stretch" }}>
      <Field
        counter={{ current: name.length, max: 20 }}
        description="プロフィールに表示する名前です。"
        label="表示名"
        status={name.length >= 2 ? "valid" : "idle"}
      >
        <Input
          onChange={(event) => setName(event.target.value)}
          placeholder="名前を入力"
          value={name}
        />
      </Field>
      <Field
        counter={{ current: memo.length, max: 80 }}
        description="3行の Textarea は rows で高さを調整できます。"
        label="メモ"
      >
        <Textarea onChange={(event) => setMemo(event.target.value)} rows={3} value={memo} />
      </Field>
    </DemoCol>
  );
}

function FieldValidationDemo() {
  const [email, setEmail] = useState("mika@example");
  const valid = email.includes("@") && email.includes(".");
  const invalid = email.length > 0 && !valid;
  return (
    <DemoCol style={{ width: 320, maxWidth: "100%", alignItems: "stretch" }}>
      <Field
        counter={{ current: email.length, max: 40 }}
        description="ドメインまで含めて入力してください。"
        error={invalid ? "メールアドレスの形式が正しくありません。" : undefined}
        id="profile-email"
        label="メールアドレス"
        status={valid ? "valid" : "idle"}
      >
        <Input
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          type="email"
          value={email}
        />
      </Field>
    </DemoCol>
  );
}

const CHECKBOX_ITEMS = ["粒立ち", "つや", "食感"];

function CheckboxSelectionDemo() {
  const [selected, setSelected] = useState<string[]>(["粒立ち"]);
  const allChecked = selected.length === CHECKBOX_ITEMS.length;
  return (
    <DemoCol style={{ width: 240, maxWidth: "100%" }}>
      <Checkbox
        checked={allChecked}
        indeterminate={selected.length > 0 && !allChecked}
        label="すべて選択"
        onCheckedChange={(checked) => setSelected(checked ? CHECKBOX_ITEMS : [])}
      />
      <div style={{ display: "grid", gap: 8, marginInlineStart: 24 }}>
        {CHECKBOX_ITEMS.map((item) => (
          <Checkbox
            checked={selected.includes(item)}
            key={item}
            label={item}
            onCheckedChange={(checked) =>
              setSelected((prev) =>
                checked ? [...prev, item] : prev.filter((value) => value !== item),
              )
            }
          />
        ))}
      </div>
    </DemoCol>
  );
}

function CheckboxStatesDemo() {
  return (
    <DemoCol style={{ width: 320, maxWidth: "100%" }}>
      <Checkbox defaultChecked label="受け取る（未制御・初期オン）" name="newsletter" value="yes" />
      <Checkbox defaultChecked disabled label="通知を送る（無効・オン）" />
      <Checkbox disabled label="規約に同意（無効・オフ）" />
    </DemoCol>
  );
}

function SwitchNotificationDemo() {
  const [on, setOn] = useState(true);
  return (
    <DemoCol style={{ width: 300, maxWidth: "100%" }}>
      <Switch
        checked={on}
        label={on ? "通知を受け取る（オン）" : "通知を受け取る（オフ）"}
        name="notifications"
        onCheckedChange={setOn}
      />
      <span style={{ fontSize: 12, color: "var(--i484-muted)" }}>
        状態: {on ? "checked = true" : "checked = false"}
      </span>
    </DemoCol>
  );
}

function SwitchStatesDemo() {
  return (
    <DemoCol style={{ width: 280, maxWidth: "100%" }}>
      <Switch defaultChecked label="未制御（初期オン）" />
      <Switch defaultChecked disabled label="無効・オン" />
      <Switch disabled label="無効・オフ" />
    </DemoCol>
  );
}

const RADIO_SIZE_OPTIONS = [
  { label: "小（S）", value: "sm" },
  { label: "中（M）", value: "md" },
  { label: "大（L）", value: "lg" },
  { label: "特大（XL・準備中）", value: "xl", disabled: true },
];

function RadioControlledDemo() {
  const [size, setSize] = useState("md");
  return (
    <DemoCol style={{ width: 260, maxWidth: "100%" }}>
      <RadioGroup name="size" onValueChange={setSize} options={RADIO_SIZE_OPTIONS} value={size} />
      <span style={{ fontSize: 12, color: "var(--i484-muted)" }}>選択中: {size}</span>
    </DemoCol>
  );
}

function RadioStatesDemo() {
  return (
    <DemoCol style={{ width: 320, maxWidth: "100%" }}>
      <RadioGroup
        defaultValue="standard"
        name="delivery"
        options={[
          { label: "通常配送", value: "standard" },
          { label: "お急ぎ便", value: "express" },
          { label: "店頭受け取り", value: "pickup" },
        ]}
        orientation="horizontal"
      />
      <RadioGroup
        defaultValue="standard"
        disabled
        options={[
          { label: "無効なグループ", value: "standard" },
          { label: "選択不可", value: "blocked" },
        ]}
      />
    </DemoCol>
  );
}

const SELECT_FRUIT_OPTIONS = [
  {
    label: "蜜柑（高糖度）",
    value: "mikan",
    style: { fontWeight: 700 },
  },
  { label: "瀬戸内レモン", value: "lemon" },
  { label: "宇治抹茶", value: "matcha" },
];

function SelectControlledDemo() {
  const [fruit, setFruit] = useState("mikan");
  return (
    <DemoCol style={{ width: 280, maxWidth: "100%" }}>
      <Select
        ariaLabel="果物の選択"
        name="fruit"
        onValueChange={setFruit}
        options={SELECT_FRUIT_OPTIONS}
        placeholder="果物を選択"
        value={fruit}
      />
      <span style={{ fontSize: 12, color: "var(--i484-muted)" }}>選択中: {fruit}</span>
    </DemoCol>
  );
}

const SELECT_TONE_OPTIONS = [
  { label: "ニュートラル", value: "neutral" },
  { label: "アクセント", value: "accent" },
  { label: "成功", value: "success" },
];

function SelectStatesDemo() {
  return (
    <DemoCol style={{ width: 280, maxWidth: "100%" }}>
      <Select ariaLabel="トーン" defaultValue="accent" name="tone" options={SELECT_TONE_OPTIONS} />
      <Select
        ariaLabel="無効なトーン"
        disabled
        options={SELECT_TONE_OPTIONS}
        placeholder="無効化された選択"
      />
      <Select
        ariaLabel="未選択のトーン"
        options={SELECT_TONE_OPTIONS}
        placeholder="未選択のまま開始"
      />
    </DemoCol>
  );
}

const COMBO_PREFECTURE_OPTIONS = [
  { label: "東京都", value: "tokyo" },
  { label: "京都府", value: "kyoto" },
  { label: "大阪府", value: "osaka" },
  { label: "北海道", value: "hokkaido" },
];

function ComboboxControlledDemo() {
  const [value, setValue] = useState<string | null>("kyoto");
  const selectedLabel =
    COMBO_PREFECTURE_OPTIONS.find((item) => item.value === value)?.label ?? "未選択";
  return (
    <DemoCol style={{ width: 300, maxWidth: "100%", alignItems: "stretch" }}>
      <Combobox
        ariaLabel="都道府県"
        emptyText="該当する都道府県がありません"
        name="prefecture"
        onValueChange={setValue}
        options={COMBO_PREFECTURE_OPTIONS}
        placeholder="都道府県を検索"
        value={value}
      />
      <span style={{ fontSize: 12, color: "var(--i484-muted)" }}>選択中: {selectedLabel}</span>
    </DemoCol>
  );
}

const COMBO_ROLE_OPTIONS = [
  { label: "編集者", value: "editor" },
  { label: "閲覧者", value: "viewer" },
  { label: "管理者", value: "admin" },
];

function ComboboxStatesDemo() {
  const [role, setRole] = useState<string | null>(null);
  const selectedLabel = COMBO_ROLE_OPTIONS.find((item) => item.value === role)?.label ?? "未選択";
  return (
    <DemoCol style={{ width: 300, maxWidth: "100%", alignItems: "stretch" }}>
      <Combobox
        ariaLabel="権限"
        emptyText="一致する権限がありません"
        name="role"
        onValueChange={setRole}
        options={COMBO_ROLE_OPTIONS}
        placeholder="権限を検索（入力で絞り込み）"
        value={role}
      />
      <Combobox
        ariaLabel="無効な権限"
        disabled
        options={COMBO_ROLE_OPTIONS}
        placeholder="無効化された Combobox"
        value="editor"
      />
      <span style={{ fontSize: 12, color: "var(--i484-muted)" }}>選択中: {selectedLabel}</span>
    </DemoCol>
  );
}

function SearchShortcutDemo() {
  const [query, setQuery] = useState("粒立ち");
  return (
    <DemoCol style={{ width: 320, maxWidth: "100%", alignItems: "stretch" }}>
      <SearchInput
        ariaLabel="キーワード検索"
        clearLabel="キーワードをクリア"
        enableShortcut
        onValueChange={setQuery}
        placeholder="キーワードで検索..."
        shortcut="/"
        value={query}
      />
      <span style={{ fontSize: 12, color: "var(--i484-muted)" }}>入力値: {query || "（空）"}</span>
    </DemoCol>
  );
}

function SearchSizesDemo() {
  const [small, setSmall] = useState("");
  const [medium, setMedium] = useState("");
  const [large, setLarge] = useState("");
  const [disabledValue, setDisabledValue] = useState("無効化");
  return (
    <DemoCol style={{ width: 320, maxWidth: "100%", alignItems: "stretch" }}>
      <SearchInput
        ariaLabel="小サイズ検索"
        enableShortcut
        onValueChange={setSmall}
        placeholder="sm（/ でフォーカス）"
        shortcut="/"
        size="sm"
        value={small}
      />
      <SearchInput
        ariaLabel="中サイズ検索"
        onValueChange={setMedium}
        placeholder="md"
        size="md"
        value={medium}
      />
      <SearchInput
        ariaLabel="大サイズ検索"
        onValueChange={setLarge}
        placeholder="lg"
        size="lg"
        value={large}
      />
      <SearchInput
        ariaLabel="無効な検索"
        disabled
        onValueChange={setDisabledValue}
        placeholder="disabled"
        value={disabledValue}
      />
    </DemoCol>
  );
}

interface CatalogFilterTag {
  count: number;
  dot?: boolean;
  id: string;
  label: string;
}

const FILTER_TAG_SEEDS: CatalogFilterTag[] = [
  { id: "citrus", label: "柑橘", count: 12, dot: true },
  { id: "tea", label: "お茶", count: 4 },
  { id: "sweets", label: "和菓子", count: 8 },
  { id: "seasonal", label: "季節限定", count: 0 },
];

function FilterChipInteractiveDemo() {
  const [tags, setTags] = useState<CatalogFilterTag[]>(() => [...FILTER_TAG_SEEDS]);
  const [selected, setSelected] = useState<string[]>(["citrus"]);
  return (
    <DemoRow style={{ width: 380, maxWidth: "100%" }}>
      {tags.map((tag) => (
        <FilterChip
          count={tag.count}
          dot={tag.dot}
          key={tag.id}
          onClick={() =>
            setSelected((prev) =>
              prev.includes(tag.id) ? prev.filter((id) => id !== tag.id) : [...prev, tag.id],
            )
          }
          onRemove={() => {
            setTags((prev) => prev.filter((item) => item.id !== tag.id));
            setSelected((prev) => prev.filter((id) => id !== tag.id));
          }}
          selected={selected.includes(tag.id)}
        >
          {tag.label}
        </FilterChip>
      ))}
    </DemoRow>
  );
}

function FilterChipStatesDemo() {
  return (
    <DemoRow style={{ width: 360, maxWidth: "100%" }}>
      <FilterChip selected>選択済み</FilterChip>
      <FilterChip>未選択</FilterChip>
      <FilterChip accent="ai" count={3} dot>
        藍・ドット
      </FilterChip>
      <FilterChip accent="shu" count={12} selected>
        朱・選択
      </FilterChip>
      <FilterChip disabled selected>
        無効・選択済み
      </FilterChip>
      <FilterChip disabled>無効・未選択</FilterChip>
    </DemoRow>
  );
}

function createDropzoneMockFile(name: string, bytes: number, type: string): File {
  return new File([new Uint8Array(bytes)], name, {
    type,
    lastModified: Date.now(),
  });
}

function FileDropzoneListDemo() {
  const [files, setFiles] = useState<File[]>(() => [
    createDropzoneMockFile("grain-pattern.png", 24 * 1024, "image/png"),
    createDropzoneMockFile("motion-spec.pdf", 180 * 1024, "application/pdf"),
  ]);
  return (
    <DemoCol style={{ width: 360, maxWidth: "100%", alignItems: "stretch" }}>
      <FileDropzone
        accept="image/*,.pdf"
        bandLabel="素材登録"
        description="PNG / JPG / WebP / PDF（ローカルのみ・送信しません）"
        files={files}
        multiple
        onFiles={(next) => setFiles((prev) => [...prev, ...next])}
        onRemoveFile={(index) =>
          setFiles((prev) => prev.filter((_, itemIndex) => itemIndex !== index))
        }
        title="素材をドロップ、またはクリックして選択"
      />
      <span style={{ fontSize: 12, color: "var(--i484-muted)" }}>登録済み: {files.length} 件</span>
    </DemoCol>
  );
}

function FileDropzoneStatesDemo() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <DemoCol style={{ width: 340, maxWidth: "100%", alignItems: "stretch" }}>
      <FileDropzone
        accept="image/*"
        description="multiple={false} の場合は先頭の 1 件だけを受け取ります。"
        files={files}
        multiple={false}
        onFiles={(next) => setFiles(next)}
        onRemoveFile={() => setFiles([])}
        title="表紙画像を 1 点選択"
      />
      <FileDropzone
        accept="image/*"
        description="disabled 中はクリック・ドロップによる追加を止めます。"
        disabled
        onFiles={(next) => setFiles(next)}
        title="無効化されたドロップゾーン"
      />
    </DemoCol>
  );
}

/* ------------------------------------------------------------------ */
/* Catalog pages                                                       */
/* ------------------------------------------------------------------ */

export const formsBasicPages: CatalogPage[] = [
  {
    slug: "field",
    title: "Field / Input / Textarea",
    subtitle: "フォーム入力の基本",
    group: "forms",
    description:
      "ラベル・説明・エラー・文字数カウンターをまとめて結線する Field と、Field のコンテキストから id と ARIA 属性を自動で受け取る Input / Textarea です。",
    components: ["Field", "Input", "Textarea"],
    keywords: [
      "Field",
      "Input",
      "Textarea",
      "フォーム",
      "入力",
      "ラベル",
      "バリデーション",
      "カウンター",
      "aria-invalid",
    ],
    examples: [
      {
        id: "wiring",
        title: "ラベル・説明・カウンターの自動結線",
        description:
          "Field が id・aria-describedby・aria-invalid を子の Input / Textarea に自動で渡します。",
        code: `import { useState } from "react";
import { Field, Input, Textarea } from "@ishibashi/i484-ui";

function ProfileFields() {
  const [name, setName] = useState("佐藤 みかん");
  const [memo, setMemo] = useState("粒立ちのあるUIメモ");
  return (
    <div style={{ width: 320, maxWidth: "100%", display: "grid", gap: 12 }}>
      <Field
        counter={{ current: name.length, max: 20 }}
        description="プロフィールに表示する名前です。"
        label="表示名"
        status={name.length >= 2 ? "valid" : "idle"}
      >
        <Input
          onChange={(event) => setName(event.target.value)}
          placeholder="名前を入力"
          value={name}
        />
      </Field>
      <Field
        counter={{ current: memo.length, max: 80 }}
        description="3行の Textarea は rows で高さを調整できます。"
        label="メモ"
      >
        <Textarea
          onChange={(event) => setMemo(event.target.value)}
          rows={3}
          value={memo}
        />
      </Field>
    </div>
  );
}`,
        render: () => <FieldWiringDemo />,
      },
      {
        id: "validation",
        title: "エラーと検証状態",
        description:
          "入力を変えると error / valid が切り替わり、エラーバンドとチェック印が表示されます。",
        code: `import { useState } from "react";
import { Field, Input } from "@ishibashi/i484-ui";

function EmailField() {
  const [email, setEmail] = useState("mika@example");
  const valid = email.includes("@") && email.includes(".");
  const invalid = email.length > 0 && !valid;
  return (
    <div style={{ width: 320, maxWidth: "100%" }}>
      <Field
        counter={{ current: email.length, max: 40 }}
        description="ドメインまで含めて入力してください。"
        error={invalid ? "メールアドレスの形式が正しくありません。" : undefined}
        id="profile-email"
        label="メールアドレス"
        status={valid ? "valid" : "idle"}
      >
        <Input
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          type="email"
          value={email}
        />
      </Field>
    </div>
  );
}`,
        render: () => <FieldValidationDemo />,
      },
    ],
    props: [
      {
        name: "label",
        type: "string",
        description:
          "上部に表示するラベル。htmlFor と子の Input / Textarea の id に自動で結線されます。",
      },
      {
        name: "description",
        type: "string",
        description: "補足説明。error が無いときのみ表示され、aria-describedby に含まれます。",
      },
      {
        name: "error",
        type: "string",
        description:
          'エラーメッセージ。指定すると status が error になり、role="alert" と aria-invalid が付きます。',
      },
      {
        name: "status",
        type: '"idle" | "valid" | "error"',
        defaultValue: '"idle"',
        description:
          "検証状態。error prop がある場合は error が優先されます。valid では末尾にチェック印が表示されます。",
      },
      {
        name: "counter",
        type: "FieldCounter",
        description:
          "{ current, max } 形式の文字数カウンター。current が max を超えると警告色になります。",
      },
      {
        name: "id",
        type: "string",
        description:
          "入力コントロールに使う id。省略時は useId から生成されるため、ラベルとの対応が崩れません。",
      },
      {
        name: "controlSize",
        type: '"sm" | "md" | "lg"',
        defaultValue: '"md"',
        description: "Input の高さと文字サイズ（InputProps）。",
      },
      {
        name: "rows",
        type: "number",
        defaultValue: "3",
        description: "Textarea の表示行数（TextareaProps）。",
      },
    ],
    a11y: [
      "Field が生成する controlId を label の htmlFor と Input / Textarea の id に自動で渡すため、手動で id を揃えなくてもラベルと入力が結線されます。",
      'description と error は aria-describedby に結線され、error 表示中は入力に aria-invalid="true" が付きます。error は role="alert" の段落として読み上げられます。',
      'status="valid" のチェック印は aria-hidden の装飾です。検証結果は error のテキストや description でも伝えてください。',
      "Input は InputHTMLAttributes、Textarea は TextareaHTMLAttributes を継承し、name / required / autoComplete などのネイティブ属性をそのまま渡せます。",
    ],
    related: ["checkbox", "select", "combobox"],
  },
  {
    slug: "checkbox",
    title: "Checkbox",
    subtitle: "同意と複数選択のチェックボックス",
    group: "forms",
    description:
      "同意や複数選択に使う Checkbox です。1 本線のチェック描画と弾むインジケーターを備え、制御・未制御、indeterminate、label、disabled に対応します。",
    components: ["Checkbox"],
    keywords: [
      "Checkbox",
      "チェックボックス",
      "同意",
      "複数選択",
      "indeterminate",
      "すべて選択",
      "フォーム",
    ],
    examples: [
      {
        id: "controlled",
        title: "制御されたグループ選択と indeterminate",
        description:
          "親の「すべて選択」は子の選択数に応じて checked / indeterminate を切り替えます。",
        code: `import { useState } from "react";
import { Checkbox } from "@ishibashi/i484-ui";

const ITEMS = ["粒立ち", "つや", "食感"];

function ToppingCheckboxes() {
  const [selected, setSelected] = useState<string[]>(["粒立ち"]);
  const allChecked = selected.length === ITEMS.length;
  return (
    <div style={{ width: 240, maxWidth: "100%", display: "grid", gap: 12 }}>
      <Checkbox
        checked={allChecked}
        indeterminate={selected.length > 0 && !allChecked}
        label="すべて選択"
        onCheckedChange={(checked) => setSelected(checked ? ITEMS : [])}
      />
      <div style={{ display: "grid", gap: 8, marginInlineStart: 24 }}>
        {ITEMS.map((item) => (
          <Checkbox
            checked={selected.includes(item)}
            key={item}
            label={item}
            onCheckedChange={(checked) =>
              setSelected((prev) =>
                checked ? [...prev, item] : prev.filter((value) => value !== item),
              )
            }
          />
        ))}
      </div>
    </div>
  );
}`,
        render: () => <CheckboxSelectionDemo />,
      },
      {
        id: "states",
        title: "未制御・無効・label 付き",
        description: "defaultChecked で初期状態を設定し、disabled で操作とフォーカスを止めます。",
        code: `import { Checkbox } from "@ishibashi/i484-ui";

function CheckboxStates() {
  return (
    <div style={{ width: 320, maxWidth: "100%", display: "grid", gap: 12 }}>
      <Checkbox
        defaultChecked
        label="受け取る（未制御・初期オン）"
        name="newsletter"
        value="yes"
      />
      <Checkbox defaultChecked disabled label="通知を送る（無効・オン）" />
      <Checkbox disabled label="規約に同意（無効・オフ）" />
    </div>
  );
}`,
        render: () => <CheckboxStatesDemo />,
      },
    ],
    props: [
      {
        name: "checked",
        type: "boolean",
        description: "制御状態。親が onCheckedChange で更新します。",
      },
      {
        name: "defaultChecked",
        type: "boolean",
        description: "未制御時の初期選択状態。",
      },
      {
        name: "onCheckedChange",
        type: "(checked: boolean) => void",
        description: "選択状態が変わったときに呼ばれます。",
      },
      {
        name: "indeterminate",
        type: "boolean",
        description: '一部選択のような混在状態。視覚の横棒と aria-checked="mixed" で表されます。',
      },
      {
        name: "label",
        type: "ReactNode",
        description: "横に表示するラベル。クリック対象とアクセシブル名の両方になります。",
      },
      {
        name: "disabled",
        type: "boolean",
        description: "操作とフォーカスを無効化し、行全体の透明度を下げます。",
      },
      {
        name: "name",
        type: "string",
        description: "ネイティブフォーム送信用のフィールド名。",
      },
      {
        name: "value",
        type: "string",
        description: "フォーム送信時に name と対で送られる値。",
      },
      {
        name: "required",
        type: "boolean",
        defaultValue: "false",
        description: "必須項目としてフォーム送信時に検証します。",
      },
    ],
    a11y: [
      'label を渡すと role="checkbox" のアクセシブル名になり、Tab でフォーカスして Space で切り替えられます。ラベル部分のクリックでも切り替わります。',
      'indeterminate は Base UI を通じて aria-checked="mixed" として支援技術に伝わります。checked とは別の prop として管理してください。',
      "disabled は操作とフォーカスを無効化し、行の opacity を下げます。",
      "label を受け取る専用の props はないため、ラベルなしで使うとアクセシブル名が付きません。必ず label を渡してください。",
    ],
    related: ["switch", "radio-group", "filter-chip"],
  },
  {
    slug: "switch",
    title: "Switch",
    subtitle: "オン・オフの即時切り替え",
    group: "forms",
    description:
      "設定のオン・オフを即時に切り替える Switch です。弾力のあるサムのスライドと、制御・未制御の両方の状態管理に対応します。",
    components: ["Switch"],
    keywords: ["Switch", "スイッチ", "トグル", "オン・オフ", "設定", "通知", "フォーム"],
    examples: [
      {
        id: "controlled",
        title: "制御されたオン・オフ",
        description: "checked と onCheckedChange を state で管理し、ラベルと表示値が連動します。",
        code: `import { useState } from "react";
import { Switch } from "@ishibashi/i484-ui";

function NotificationSwitch() {
  const [on, setOn] = useState(true);
  return (
    <div style={{ width: 300, maxWidth: "100%", display: "grid", gap: 12 }}>
      <Switch
        checked={on}
        label={on ? "通知を受け取る（オン）" : "通知を受け取る（オフ）"}
        name="notifications"
        onCheckedChange={setOn}
      />
      <span style={{ fontSize: 12, color: "var(--i484-muted)" }}>
        状態: {on ? "checked = true" : "checked = false"}
      </span>
    </div>
  );
}`,
        render: () => <SwitchNotificationDemo />,
      },
      {
        id: "states",
        title: "未制御・無効・label 付き",
        description: "defaultChecked と disabled の組み合わせです。",
        code: `import { Switch } from "@ishibashi/i484-ui";

function SwitchStates() {
  return (
    <div style={{ width: 280, maxWidth: "100%", display: "grid", gap: 12 }}>
      <Switch defaultChecked label="未制御（初期オン）" />
      <Switch defaultChecked disabled label="無効・オン" />
      <Switch disabled label="無効・オフ" />
    </div>
  );
}`,
        render: () => <SwitchStatesDemo />,
      },
    ],
    props: [
      {
        name: "checked",
        type: "boolean",
        description: "制御状態。親が onCheckedChange で更新します。",
      },
      {
        name: "defaultChecked",
        type: "boolean",
        description: "未制御時の初期オン状態。",
      },
      {
        name: "onCheckedChange",
        type: "(checked: boolean) => void",
        description: "オン・オフが切り替わったときに呼ばれます。",
      },
      {
        name: "label",
        type: "ReactNode",
        description: "スイッチ横に表示するラベル。クリック対象とアクセシブル名になります。",
      },
      {
        name: "disabled",
        type: "boolean",
        description: "操作とフォーカスを無効化します。",
      },
      {
        name: "name",
        type: "string",
        description: "ネイティブフォーム送信用のフィールド名。",
      },
      {
        name: "required",
        type: "boolean",
        description: "必須項目として支援技術とフォーム検証に伝えます。",
      },
      {
        name: "value",
        type: "string",
        description: "フォーム送信時に name と対で送られる値。",
      },
    ],
    a11y: [
      'label を渡すと role="switch" のアクセシブル名になり、Tab でフォーカスして Space またはクリックで切り替えられます。オン・オフは aria-checked で通知されます。',
      "label を受け取る専用の props はないため、必ず label を渡して名前を付けてください。",
      "disabled は操作とフォーカスを無効化します。",
      "即時反映される設定に使い、送信ボタンで確定する一括設定には Checkbox を検討してください。",
    ],
    related: ["checkbox", "radio-group"],
  },
  {
    slug: "radio-group",
    title: "RadioGroup",
    subtitle: "排他選択のラジオグループ",
    group: "forms",
    description:
      "1 つだけ選ぶ選択肢をまとめる RadioGroup です。縦・横のレイアウト、制御・未制御、選択肢ごと・グループ全体の disabled に対応します。",
    components: ["RadioGroup"],
    keywords: [
      "RadioGroup",
      "ラジオ",
      "ラジオボタン",
      "単一選択",
      "排他選択",
      "フォーム",
      "orientation",
    ],
    examples: [
      {
        id: "controlled",
        title: "制御された縦並び",
        description:
          "value と onValueChange を state で管理し、選択中の値を表示します。無効な選択肢は含まれますが選べません。",
        code: `import { useState } from "react";
import { RadioGroup } from "@ishibashi/i484-ui";

const SIZE_OPTIONS = [
  { label: "小（S）", value: "sm" },
  { label: "中（M）", value: "md" },
  { label: "大（L）", value: "lg" },
  { label: "特大（XL・準備中）", value: "xl", disabled: true },
];

function SizeRadio() {
  const [size, setSize] = useState("md");
  return (
    <div style={{ width: 260, maxWidth: "100%", display: "grid", gap: 12 }}>
      <RadioGroup
        name="size"
        onValueChange={setSize}
        options={SIZE_OPTIONS}
        value={size}
      />
      <span style={{ fontSize: 12, color: "var(--i484-muted)" }}>
        選択中: {size}
      </span>
    </div>
  );
}`,
        render: () => <RadioControlledDemo />,
      },
      {
        id: "horizontal-disabled",
        title: "横並びと無効化されたグループ",
        description:
          'orientation="horizontal" で横に並べ、defaultValue の未制御グループと disabled のグループを表示します。',
        code: `import { RadioGroup } from "@ishibashi/i484-ui";

function DeliveryRadio() {
  return (
    <div style={{ width: 320, maxWidth: "100%", display: "grid", gap: 12 }}>
      <RadioGroup
        defaultValue="standard"
        name="delivery"
        orientation="horizontal"
        options={[
          { label: "通常配送", value: "standard" },
          { label: "お急ぎ便", value: "express" },
          { label: "店頭受け取り", value: "pickup" },
        ]}
      />
      <RadioGroup
        defaultValue="standard"
        disabled
        options={[
          { label: "無効なグループ", value: "standard" },
          { label: "選択不可", value: "blocked" },
        ]}
      />
    </div>
  );
}`,
        render: () => <RadioStatesDemo />,
      },
    ],
    props: [
      {
        name: "options",
        type: "RadioOption[]",
        description: "{ label, value, disabled? } の配列。label は各ラジオの表示名になります。",
      },
      {
        name: "value",
        type: "string",
        description: "制御された選択値。",
      },
      {
        name: "defaultValue",
        type: "string",
        description: "未制御時の初期選択値。",
      },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        description: "選択が変わったときに選ばれた value を受け取ります。",
      },
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        defaultValue: '"vertical"',
        description: "選択肢の並び方向（縦 / 横）。",
      },
      {
        name: "disabled",
        type: "boolean",
        description: "グループ全体の操作を無効化します。",
      },
      {
        name: "name",
        type: "string",
        description: "ネイティブフォーム送信用のフィールド名。",
      },
      {
        name: "required",
        type: "boolean",
        description: "グループに必須属性を付与します。",
      },
    ],
    a11y: [
      'role="radiogroup" の各選択肢は label をアクセシブル名に持ち、Tab でグループへ入り、矢印キーで項目を移動、Space で選択できます。',
      "選択肢ごとの disabled は aria-disabled になり、キーボード移動とクリックの対象から外れます。グループ全体の disabled は全項目を無効化します。",
      "RadioGroup 自体には aria-label を受け取る props がないため、グループの見出しは周囲のテキストで示し、options には必ず label を渡してください。",
      "orientation は見た目の並び方向を切り替えます。項目の並び順と読み上げ順が一致するように配置してください。",
    ],
    related: ["select", "checkbox"],
  },
  {
    slug: "select",
    title: "Select",
    subtitle: "単一選択のドロップダウン",
    group: "forms",
    description:
      "Base UI の Select を使った単一選択のドロップダウンです。制御・未制御、プレースホルダー、選択肢ごとのスタイル、name によるフォーム送信に対応します。",
    components: ["Select"],
    keywords: [
      "Select",
      "セレクト",
      "ドロップダウン",
      "単一選択",
      "placeholder",
      "フォーム",
      "name",
    ],
    examples: [
      {
        id: "controlled",
        title: "制御された選択と選択肢のスタイル",
        description: "options の style はトリガー表示とポップアップ項目の両方に適用されます。",
        code: `import { useState } from "react";
import { Select } from "@ishibashi/i484-ui";

const FRUIT_OPTIONS = [
  {
    label: "蜜柑（高糖度）",
    value: "mikan",
    style: { fontWeight: 700 },
  },
  { label: "瀬戸内レモン", value: "lemon" },
  { label: "宇治抹茶", value: "matcha" },
];

function FruitSelect() {
  const [fruit, setFruit] = useState("mikan");
  return (
    <div style={{ width: 280, maxWidth: "100%", display: "grid", gap: 12 }}>
      <Select
        ariaLabel="果物の選択"
        name="fruit"
        onValueChange={setFruit}
        options={FRUIT_OPTIONS}
        placeholder="果物を選択"
        value={fruit}
      />
      <span style={{ fontSize: 12, color: "var(--i484-muted)" }}>
        選択中: {fruit}
      </span>
    </div>
  );
}`,
        render: () => <SelectControlledDemo />,
      },
      {
        id: "states",
        title: "未制御・プレースホルダー・無効化",
        description: "defaultValue の未制御、placeholder の表示、disabled の状態を並べています。",
        code: `import { Select } from "@ishibashi/i484-ui";

const TONE_OPTIONS = [
  { label: "ニュートラル", value: "neutral" },
  { label: "アクセント", value: "accent" },
  { label: "成功", value: "success" },
];

function SelectStates() {
  return (
    <div style={{ width: 280, maxWidth: "100%", display: "grid", gap: 12 }}>
      <Select
        ariaLabel="トーン"
        defaultValue="accent"
        name="tone"
        options={TONE_OPTIONS}
      />
      <Select
        ariaLabel="無効なトーン"
        disabled
        options={TONE_OPTIONS}
        placeholder="無効化された選択"
      />
      <Select
        ariaLabel="未選択のトーン"
        options={TONE_OPTIONS}
        placeholder="未選択のまま開始"
      />
    </div>
  );
}`,
        render: () => <SelectStatesDemo />,
      },
    ],
    props: [
      {
        name: "options",
        type: "SelectOption[]",
        description: "{ label, value, style? } の配列。style は表示ラベルと項目に反映されます。",
      },
      {
        name: "value",
        type: "string",
        description: "制御された選択値。",
      },
      {
        name: "defaultValue",
        type: "string",
        description: "未制御時の初期選択値。",
      },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        description: "選択が変わったときに選ばれた value を受け取ります。",
      },
      {
        name: "placeholder",
        type: "string",
        description: "未選択時に表示する文言。既定は「選択してください」。",
      },
      {
        name: "disabled",
        type: "boolean",
        description: "トリガーと選択操作を無効化します。",
      },
      {
        name: "name",
        type: "string",
        description: "ネイティブフォーム送信用のフィールド名。",
      },
      {
        name: "required",
        type: "boolean",
        defaultValue: "false",
        description: "必須項目としてフォーム送信時に検証します。",
      },
      {
        name: "ariaLabel",
        type: "string",
        description: "トリガー（combobox）のアクセシブル名。",
      },
    ],
    a11y: [
      'トリガーは role="combobox" を持ち、ariaLabel がアクセシブル名になります。可視ラベルを別に置けない場合は ariaLabel を必ず指定してください。',
      "キーボードは Space / Enter / 矢印でポップアップを開き、矢印で項目を移動、Enter で選択、Escape で閉じられます。",
      "選択中の項目は Check アイコンと Base UI の選択状態で示されます。色や style だけで選択状態を伝えないでください。",
      "disabled はトリガーをフォーカス不能にし、ポップアップも開けなくします。",
    ],
    related: ["combobox", "radio-group"],
  },
  {
    slug: "combobox",
    title: "Combobox",
    subtitle: "入力で絞り込む単一選択",
    group: "forms",
    description:
      "入力欄で候補を絞り込み、1 件を選ぶ Base UI ベースの Combobox です。選択値は value と onValueChange で制御し、候補がないときの emptyText を指定できます。",
    components: ["Combobox"],
    keywords: [
      "Combobox",
      "コンボボックス",
      "検索",
      "絞り込み",
      "単一選択",
      "emptyText",
      "フォーム",
    ],
    examples: [
      {
        id: "controlled",
        title: "制御された値と選択中表示",
        description: "入力で候補を絞り込み、一致しない文字列では emptyText が表示されます。",
        code: `import { useState } from "react";
import { Combobox } from "@ishibashi/i484-ui";

const PREFECTURES = [
  { label: "東京都", value: "tokyo" },
  { label: "京都府", value: "kyoto" },
  { label: "大阪府", value: "osaka" },
  { label: "北海道", value: "hokkaido" },
];

function PrefectureCombobox() {
  const [value, setValue] = useState<string | null>("kyoto");
  const selectedLabel =
    PREFECTURES.find((item) => item.value === value)?.label ?? "未選択";
  return (
    <div style={{ width: 300, maxWidth: "100%", display: "grid", gap: 12 }}>
      <Combobox
        ariaLabel="都道府県"
        emptyText="該当する都道府県がありません"
        name="prefecture"
        onValueChange={setValue}
        options={PREFECTURES}
        placeholder="都道府県を検索"
        value={value}
      />
      <span style={{ fontSize: 12, color: "var(--i484-muted)" }}>
        選択中: {selectedLabel}
      </span>
    </div>
  );
}`,
        render: () => <ComboboxControlledDemo />,
      },
      {
        id: "states",
        title: "未選択・無効化・emptyText",
        description:
          "value に null を渡した未選択の状態と、disabled の状態です。候補が無いときは emptyText が表示されます。",
        code: `import { useState } from "react";
import { Combobox } from "@ishibashi/i484-ui";

const ROLES = [
  { label: "編集者", value: "editor" },
  { label: "閲覧者", value: "viewer" },
  { label: "管理者", value: "admin" },
];

function RoleCombobox() {
  const [role, setRole] = useState<string | null>(null);
  const selectedLabel =
    ROLES.find((item) => item.value === role)?.label ?? "未選択";
  return (
    <div style={{ width: 300, maxWidth: "100%", display: "grid", gap: 12 }}>
      <Combobox
        ariaLabel="権限"
        emptyText="一致する権限がありません"
        name="role"
        onValueChange={setRole}
        options={ROLES}
        placeholder="権限を検索（入力で絞り込み）"
        value={role}
      />
      <Combobox
        ariaLabel="無効な権限"
        disabled
        options={ROLES}
        placeholder="無効化された Combobox"
        value="editor"
      />
      <span style={{ fontSize: 12, color: "var(--i484-muted)" }}>
        選択中: {selectedLabel}
      </span>
    </div>
  );
}`,
        render: () => <ComboboxStatesDemo />,
      },
    ],
    props: [
      {
        name: "options",
        type: "ComboboxOption[]",
        description: "{ label, value } の候補配列。入力文字列で絞り込まれます。",
      },
      {
        name: "value",
        type: "string | null",
        description: "選択中の value。未選択は null です（制御専用）。",
      },
      {
        name: "onValueChange",
        type: "(value: string | null) => void",
        description: "選択が変わったときに value を受け取ります。",
      },
      {
        name: "placeholder",
        type: "string",
        description: "入力欄のプレースホルダー。既定は「検索して選択...」。",
      },
      {
        name: "emptyText",
        type: "string",
        description: "候補が 0 件のときにポップアップに表示する文言。",
      },
      {
        name: "name",
        type: "string",
        description: "ネイティブフォーム送信用のフィールド名。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "入力欄と候補を開くトリガーを無効化します。",
      },
      {
        name: "ariaLabel",
        type: "string",
        description: "入力欄のアクセシブル名。既定は placeholder と同じ文言です。",
      },
    ],
    a11y: [
      "入力欄は combobox ロールと listbox の関係を持ち、ariaLabel（未指定なら placeholder）がアクセシブル名になります。",
      "入力で候補が絞り込まれ、矢印キーで候補を移動、Enter で選択、Escape で閉じられます。候補が無いときは emptyText が表示されます。",
      "value と onValueChange を対にした制御コンポーネントです。onValueChange がないと選択が反映されません。",
      "候補を開くボタンには既定で「候補を開く」の aria-label が付きます。",
    ],
    related: ["select", "search-input"],
  },
  {
    slug: "search-input",
    title: "SearchInput",
    subtitle: "クリアボタンとショートカット付き検索",
    group: "forms",
    description:
      "検索アイコン・クリアボタン・キーボードショートカットのヒントを備えた検索入力です。value と onValueChange で制御し、sm / md / lg の 3 サイズを選べます。",
    components: ["SearchInput"],
    keywords: ["SearchInput", "検索", "サーチ", "クリア", "ショートカット", "size", "スラッシュ"],
    examples: [
      {
        id: "shortcut-clear",
        title: "値・クリアボタン・ショートカット",
        description:
          "値があるときはクリアボタンが表示され、空のときはショートカットヒントを表示します。「/」キーで入力欄へフォーカスします。",
        code: `import { useState } from "react";
import { SearchInput } from "@ishibashi/i484-ui";

function QuickSearch() {
  const [query, setQuery] = useState("粒立ち");
  return (
    <div style={{ width: 320, maxWidth: "100%", display: "grid", gap: 12 }}>
      <SearchInput
        ariaLabel="キーワード検索"
        clearLabel="キーワードをクリア"
        enableShortcut
        onValueChange={setQuery}
        placeholder="キーワードで検索..."
        shortcut="/"
        value={query}
      />
      <span style={{ fontSize: 12, color: "var(--i484-muted)" }}>
        入力値: {query || "（空）"}
      </span>
    </div>
  );
}`,
        render: () => <SearchShortcutDemo />,
      },
      {
        id: "sizes",
        title: "3 サイズと無効化",
        description:
          "sm / md / lg は高さと文字サイズが変わります。disabled は入力とクリアボタンを無効化します。",
        code: `import { useState } from "react";
import { SearchInput } from "@ishibashi/i484-ui";

function SearchSizes() {
  const [small, setSmall] = useState("");
  const [medium, setMedium] = useState("");
  const [large, setLarge] = useState("");
  const [disabledValue, setDisabledValue] = useState("無効化");
  return (
    <div style={{ width: 320, maxWidth: "100%", display: "grid", gap: 12 }}>
      <SearchInput
        ariaLabel="小サイズ検索"
        enableShortcut
        onValueChange={setSmall}
        placeholder="sm（/ でフォーカス）"
        shortcut="/"
        size="sm"
        value={small}
      />
      <SearchInput
        ariaLabel="中サイズ検索"
        onValueChange={setMedium}
        placeholder="md"
        size="md"
        value={medium}
      />
      <SearchInput
        ariaLabel="大サイズ検索"
        onValueChange={setLarge}
        placeholder="lg"
        size="lg"
        value={large}
      />
      <SearchInput
        ariaLabel="無効な検索"
        disabled
        onValueChange={setDisabledValue}
        placeholder="disabled"
        value={disabledValue}
      />
    </div>
  );
}`,
        render: () => <SearchSizesDemo />,
      },
    ],
    props: [
      {
        name: "value",
        type: "string",
        description: "制御された入力値（必須）。",
      },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        description: "入力やクリアで値が変わったときに呼ばれます（必須）。",
      },
      {
        name: "placeholder",
        type: "string",
        description: "プレースホルダー。既定は「キーワードで検索...」。",
      },
      {
        name: "enableShortcut",
        type: "boolean",
        defaultValue: "false",
        description: "shortcut で指定したキーから入力欄へフォーカスできるようにします。",
      },
      {
        name: "shortcut",
        type: "string",
        description: 'フォーカス用のキー（例: "/"）。空のときは右端にキーヒントを表示します。',
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        defaultValue: '"md"',
        description: "高さと文字サイズ。",
      },
      {
        name: "ariaLabel",
        type: "string",
        description: "入力欄のアクセシブル名。既定は「検索」。",
      },
      {
        name: "clearLabel",
        type: "string",
        defaultValue: '"検索語をクリア"',
        description: "値があるときに表示するクリアボタンの aria-label。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "入力・クリア・ショートカットを無効化します。",
      },
    ],
    a11y: [
      'input は type="search" で、ariaLabel（既定「検索」）をアクセシブル名に持ちます。',
      "値があるときに現れるクリアボタンは clearLabel（既定「検索語をクリア」）を aria-label に持ち、押すと値を空にして入力欄へフォーカスを戻します。",
      "ショートカットは修飾キーなしで、入力欄や textarea など編集可能な要素にフォーカスがないときだけ発火します。右端のキーヒントは aria-hidden の装飾です。",
      "フォーカスリングはラッパーの focus-within で表示され、disabled は入力欄とボタンを無効化します。",
    ],
    related: ["combobox", "filter-chip"],
  },
  {
    slug: "filter-chip",
    title: "FilterChip",
    subtitle: "選択・解除できる絞り込みチップ",
    group: "forms",
    description:
      "絞り込み条件やタグに使う FilterChip です。選択状態、件数カウント、ドット、アクセント上書き、解除ボタン、disabled に対応し、onClick の有無で操作可能なボタンと静的なタグを切り替えます。",
    components: ["FilterChip"],
    keywords: ["FilterChip", "チップ", "タグ", "フィルター", "絞り込み", "選択", "解除", "accent"],
    examples: [
      {
        id: "interactive",
        title: "選択・解除・件数・ドット",
        description:
          "チップ本体で選択を切り替え、右端の × でタグ自体を削除します。件数とドットも表示します。",
        code: `import { useState } from "react";
import { FilterChip } from "@ishibashi/i484-ui";

const INITIAL_TAGS = [
  { id: "citrus", label: "柑橘", count: 12, dot: true },
  { id: "tea", label: "お茶", count: 4 },
  { id: "sweets", label: "和菓子", count: 8 },
  { id: "seasonal", label: "季節限定", count: 0 },
];

function CategoryChips() {
  const [tags, setTags] = useState(INITIAL_TAGS);
  const [selected, setSelected] = useState<string[]>(["citrus"]);
  return (
    <div style={{ width: 380, maxWidth: "100%", display: "flex", flexWrap: "wrap", gap: 12 }}>
      {tags.map((tag) => (
        <FilterChip
          count={tag.count}
          dot={tag.dot}
          key={tag.id}
          onClick={() =>
            setSelected((prev) =>
              prev.includes(tag.id)
                ? prev.filter((id) => id !== tag.id)
                : [...prev, tag.id],
            )
          }
          onRemove={() => {
            setTags((prev) => prev.filter((item) => item.id !== tag.id));
            setSelected((prev) => prev.filter((id) => id !== tag.id));
          }}
          selected={selected.includes(tag.id)}
        >
          {tag.label}
        </FilterChip>
      ))}
    </div>
  );
}`,
        render: () => <FilterChipInteractiveDemo />,
      },
      {
        id: "states",
        title: "選択・未選択・アクセント・無効",
        description:
          "静的チップ（onClick なし）でも selected の見た目を出せます。accent は局所的にアクセント色を上書きします。",
        code: `import { FilterChip } from "@ishibashi/i484-ui";

function FilterChipStates() {
  return (
    <div style={{ width: 360, maxWidth: "100%", display: "flex", flexWrap: "wrap", gap: 12 }}>
      <FilterChip selected>選択済み</FilterChip>
      <FilterChip>未選択</FilterChip>
      <FilterChip accent="ai" count={3} dot>
        藍・ドット
      </FilterChip>
      <FilterChip accent="shu" count={12} selected>
        朱・選択
      </FilterChip>
      <FilterChip disabled selected>
        無効・選択済み
      </FilterChip>
      <FilterChip disabled>無効・未選択</FilterChip>
    </div>
  );
}`,
        render: () => <FilterChipStatesDemo />,
      },
    ],
    props: [
      {
        name: "children",
        type: "ReactNode",
        description: "チップに表示するラベル。",
      },
      {
        name: "selected",
        type: "boolean",
        defaultValue: "false",
        description: "選択状態。選択時は実線枠とアクセント面になります。",
      },
      {
        name: "onClick",
        type: "() => void",
        description:
          '指定すると本体が <button type="button" aria-pressed> になり、未指定なら静的な span になります。',
      },
      {
        name: "onRemove",
        type: "() => void",
        description: "解除ボタン（×）を表示し、押されたときに呼ばれます。",
      },
      {
        name: "removeLabel",
        type: "string",
        defaultValue: '"解除"',
        description: "解除ボタンの aria-label。",
      },
      {
        name: "count",
        type: "number",
        description: "ラベル横に表示する件数。",
      },
      {
        name: "dot",
        type: "boolean",
        defaultValue: "false",
        description: "チェック印の代わりに小さなドットを表示します。",
      },
      {
        name: "accent",
        type: "I484AccentId",
        description: "data-i484-accent でアクセントトークンを局所的に上書きします。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "本体ボタンと解除ボタンの両方を無効化します。",
      },
    ],
    a11y: [
      'onClick を渡したときだけ本体が <button type="button" aria-pressed={selected}> になり、Tab と Space / Enter で操作できます。onClick なしのチップは静的な span でフォーカス対象外です。',
      "onRemove は独立した解除ボタンを追加し、aria-label は removeLabel（既定「解除」）になります。無効化時は解除ボタンも disabled になります。",
      "dot とチェック印は aria-hidden の装飾です。件数はラベルに続くテキストとして読み上げられるため、ラベルだけで意味が通るようにしてください。",
      "accent は data-i484-accent による局所的なトークン上書きで、アクセシブル名には影響しません。",
    ],
    related: ["checkbox", "search-input", "file-dropzone"],
  },
  {
    slug: "file-dropzone",
    title: "FileDropzone",
    subtitle: "ファイル選択・ドロップと一覧表示",
    group: "forms",
    description:
      "クリック選択とドラッグ＆ドロップでローカルファイルを受け取り、名前・サイズ付きの一覧を表示する FileDropzone です。onFiles で File[] を親へ渡し、onRemoveFile で行ごとの削除を行います。実際のアップロードは行いません。",
    components: ["FileDropzone"],
    keywords: [
      "FileDropzone",
      "アップロード",
      "ドロップゾーン",
      "ファイル",
      "ドラッグ＆ドロップ",
      "accept",
      "multiple",
    ],
    examples: [
      {
        id: "files",
        title: "モックファイル一覧と追加・削除",
        description:
          "File の name / size / lastModified を持たせたモックを初期表示し、追加は onFiles、削除は onRemoveFile で state を更新します。",
        code: `import { useState } from "react";
import { FileDropzone } from "@ishibashi/i484-ui";

function mockFile(name: string, bytes: number, type: string) {
  return new File([new Uint8Array(bytes)], name, {
    type,
    lastModified: Date.now(),
  });
}

function AssetDropzone() {
  const [files, setFiles] = useState<File[]>(() => [
    mockFile("grain-pattern.png", 24 * 1024, "image/png"),
    mockFile("motion-spec.pdf", 180 * 1024, "application/pdf"),
  ]);
  return (
    <div style={{ width: 360, maxWidth: "100%", display: "grid", gap: 12 }}>
      <FileDropzone
        accept="image/*,.pdf"
        bandLabel="素材登録"
        description="PNG / JPG / WebP / PDF（ローカルのみ・送信しません）"
        files={files}
        multiple
        onFiles={(next) => setFiles((prev) => [...prev, ...next])}
        onRemoveFile={(index) =>
          setFiles((prev) => prev.filter((_, itemIndex) => itemIndex !== index))
        }
        title="素材をドロップ、またはクリックして選択"
      />
      <span style={{ fontSize: 12, color: "var(--i484-muted)" }}>
        登録済み: {files.length} 件
      </span>
    </div>
  );
}`,
        render: () => <FileDropzoneListDemo />,
      },
      {
        id: "states",
        title: "単一ファイルと無効化",
        description:
          "multiple={false} では先頭 1 件だけを受け取ります。disabled 中はクリック・ドロップによる追加を止めます。",
        code: `import { useState } from "react";
import { FileDropzone } from "@ishibashi/i484-ui";

function DropzoneStates() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <div style={{ width: 340, maxWidth: "100%", display: "grid", gap: 12 }}>
      <FileDropzone
        accept="image/*"
        description="multiple={false} の場合は先頭の 1 件だけを受け取ります。"
        files={files}
        multiple={false}
        onFiles={(next) => setFiles(next)}
        onRemoveFile={() => setFiles([])}
        title="表紙画像を 1 点選択"
      />
      <FileDropzone
        accept="image/*"
        description="disabled 中はクリック・ドロップによる追加を止めます。"
        disabled
        onFiles={(next) => setFiles(next)}
        title="無効化されたドロップゾーン"
      />
    </div>
  );
}`,
        render: () => <FileDropzoneStatesDemo />,
      },
    ],
    props: [
      {
        name: "files",
        type: "File[]",
        description: "表示するファイル一覧。親が state で管理して渡します。",
      },
      {
        name: "onFiles",
        type: "(files: File[]) => void",
        description:
          "ファイル選択・ドロップで受け取った File[] を渡します（必須）。multiple={false} なら先頭 1 件だけです。",
      },
      {
        name: "onRemoveFile",
        type: "(index: number) => void",
        description:
          "各行の削除ボタンが押されたときに、その index で呼ばれます。指定すると削除ボタンが表示されます。",
      },
      {
        name: "accept",
        type: "string",
        description: "ネイティブのファイル選択ダイアログに渡す accept 属性。",
      },
      {
        name: "multiple",
        type: "boolean",
        defaultValue: "true",
        description: "複数ファイルの選択を許可するか。false では先頭 1 件に切り詰めます。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "クリック選択・ドロップ・ドラッグ中の強調を止めます。",
      },
      {
        name: "title",
        type: "string",
        description:
          "ドロップ領域の主要文言。既定は「ファイルをドロップ、またはクリックして選択」。",
      },
      {
        name: "description",
        type: "string",
        description:
          "ドロップ領域の補足文言。既定は「PNG / JPG / WebP / MP4 などのローカル素材に対応」。",
      },
      {
        name: "accent",
        type: "I484AccentId",
        description: "data-i484-accent でアクセントトークンを局所的に上書きします。",
      },
      {
        name: "bandCode",
        type: "string",
        defaultValue: '"+"',
        description: "上部バンド左端のコード表示。",
      },
      {
        name: "bandLabel",
        type: "string",
        defaultValue: '"ファイル登録"',
        description: "上部バンドに表示するラベル。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に付与するクラス。",
      },
    ],
    a11y: [
      'クリック領域はテキスト内容を名前とする <button type="button"> で、Tab でフォーカスして Enter / Space でネイティブのファイル選択ダイアログを開けます。',
      '非表示の input[type="file"] には aria-label（既定「ファイルを選択」）があり、ドロップ操作はボタン上の drag / drop ハンドラーで受け取ります。',
      "ファイル一覧は <ul> で、削除ボタンには「{name} を削除」の aria-label が付きます。disabled は追加操作を止めますが、既存行の削除ボタンには disabled が伝わらないため、無効化中に削除させない場合は親側で onRemoveFile を渡さないでください。",
      "ファイル追加後の件数表示は自動で読み上げられません。必要に応じて親側で aria-live のステータスを用意してください。",
    ],
    related: ["filter-chip", "search-input"],
  },
];
