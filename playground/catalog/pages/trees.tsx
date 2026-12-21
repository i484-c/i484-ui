import { FileText, Folder, FolderOpen } from "@phosphor-icons/react";
import type { CSSProperties } from "react";
import { useState } from "react";

import { Cascader } from "../../../src/components/cascader.tsx";
import type { CascaderOption } from "../../../src/components/cascader.tsx";
import { TreeSelect, TreeView } from "../../../src/components/tree.tsx";
import type { TreeNode } from "../../../src/components/tree.tsx";
import type { CatalogPage } from "../types.ts";
import { DemoCol } from "../ui.tsx";

const READOUT_STYLE: CSSProperties = {
  margin: 0,
  fontFamily: "var(--i484-font-mono)",
  fontSize: "0.75rem",
  color: "var(--i484-muted)",
};

const TREE_NODES: readonly TreeNode[] = [
  {
    id: "products",
    label: "プロダクト",
    icon: <Folder size={14} />,
    children: [
      {
        id: "design-system",
        label: "デザインシステム",
        icon: <FolderOpen size={14} />,
        children: [
          { id: "tokens", label: "トークン", icon: <FileText size={14} /> },
          { id: "components", label: "コンポーネント", icon: <FileText size={14} /> },
          { id: "docs", label: "ドキュメント", icon: <FileText size={14} /> },
        ],
      },
      { id: "playground", label: "プレイグラウンド", icon: <FileText size={14} /> },
    ],
  },
  {
    id: "archive",
    label: "アーカイブ（閲覧不可）",
    icon: <Folder size={14} />,
    disabled: true,
    children: [{ id: "legacy", label: "旧デザイン", icon: <FileText size={14} /> }],
  },
  {
    id: "settings",
    label: "設定",
    icon: <Folder size={14} />,
    children: [
      { id: "account", label: "アカウント", icon: <FileText size={14} /> },
      { id: "billing", label: "請求", icon: <FileText size={14} />, disabled: true },
    ],
  },
];

const SITE_NODES: readonly TreeNode[] = [
  {
    id: "docs",
    label: "ドキュメント",
    children: [
      { id: "guide", label: "はじめに" },
      { id: "theme", label: "テーマ" },
      { id: "changelog", label: "変更履歴", disabled: true },
    ],
  },
  {
    id: "examples",
    label: "サンプル",
    children: [
      { id: "basic", label: "基本例" },
      { id: "advanced", label: "応用例" },
    ],
  },
  { id: "github", label: "GitHub リポジトリ" },
];

const REGION_OPTIONS: readonly CascaderOption[] = [
  {
    value: "kanto",
    label: "関東",
    children: [
      {
        value: "tokyo",
        label: "東京都",
        children: [
          { value: "shinjuku", label: "新宿区" },
          { value: "shibuya", label: "渋谷区" },
          { value: "setagaya", label: "世田谷区" },
        ],
      },
      {
        value: "kanagawa",
        label: "神奈川県",
        children: [
          { value: "yokohama", label: "横浜市" },
          { value: "kamakura", label: "鎌倉市" },
          { value: "hakone", label: "箱根町", disabled: true },
        ],
      },
    ],
  },
  {
    value: "kansai",
    label: "関西",
    children: [
      {
        value: "osaka",
        label: "大阪府",
        children: [
          { value: "osaka-city", label: "大阪市" },
          { value: "sakai", label: "堺市" },
        ],
      },
      {
        value: "kyoto",
        label: "京都府",
        children: [
          { value: "kyoto-city", label: "京都市" },
          { value: "uji", label: "宇治市" },
        ],
      },
    ],
  },
  {
    value: "hokkaido",
    label: "北海道",
    children: [
      {
        value: "ishikari",
        label: "石狩振興局",
        children: [
          { value: "sapporo", label: "札幌市" },
          { value: "chitose", label: "千歳市" },
        ],
      },
    ],
  },
];

function TreeViewControlledDemo() {
  const [expandedIds, setExpandedIds] = useState<string[]>(["products", "design-system"]);
  const [selectedId, setSelectedId] = useState<string | null>("components");
  return (
    <DemoCol style={{ width: "min(100%, 340px)" }}>
      <TreeView
        ariaLabel="ナレッジベース"
        expandedIds={expandedIds}
        nodes={TREE_NODES}
        onExpandedChange={setExpandedIds}
        onSelectedChange={setSelectedId}
        selectedId={selectedId}
      />
      <output style={READOUT_STYLE}>
        選択中: {selectedId ?? "なし"} / 展開: {expandedIds.length} 件
      </output>
    </DemoCol>
  );
}

function TreeViewUncontrolledDemo() {
  const [selectedId, setSelectedId] = useState<string | null>("guide");
  return (
    <DemoCol style={{ width: "min(100%, 340px)" }}>
      <TreeView
        ariaLabel="サイト内ナビゲーション"
        defaultExpandedIds={["docs"]}
        defaultSelectedId="guide"
        nodes={SITE_NODES}
        onSelectedChange={setSelectedId}
      />
      <output style={READOUT_STYLE}>選択中: {selectedId ?? "なし"}</output>
    </DemoCol>
  );
}

function TreeSelectControlledDemo() {
  const [value, setValue] = useState<string | null>("components");
  return (
    <DemoCol style={{ width: "min(100%, 320px)" }}>
      <TreeSelect
        ariaLabel="ドキュメントの項目"
        clearable
        name="docSection"
        nodes={TREE_NODES}
        onValueChange={setValue}
        placeholder="項目を選択"
        value={value}
      />
      <output style={READOUT_STYLE}>選択中: {value ?? "なし"}</output>
    </DemoCol>
  );
}

function TreeSelectUncontrolledDemo() {
  const [value, setValue] = useState<string | null>("guide");
  return (
    <DemoCol style={{ width: "min(100%, 320px)" }}>
      <TreeSelect
        ariaLabel="サイト内のページ"
        clearable={false}
        defaultValue="guide"
        name="page"
        nodes={SITE_NODES}
        onValueChange={setValue}
        placeholder="ページを選択"
      />
      <output style={READOUT_STYLE}>選択中: {value ?? "なし"}</output>
    </DemoCol>
  );
}

function CascaderControlledDemo() {
  const [value, setValue] = useState<string[]>(["kanto", "tokyo", "shibuya"]);
  return (
    <DemoCol style={{ width: "min(100%, 520px)" }}>
      <Cascader
        ariaLabel="都道府県・市区町村"
        name="region"
        onValueChange={setValue}
        options={REGION_OPTIONS}
        showPath
        value={value}
      />
      <output style={READOUT_STYLE}>
        選択パス: {value.length > 0 ? value.join(" / ") : "未選択"}
      </output>
    </DemoCol>
  );
}

function CascaderUncontrolledDemo() {
  const [value, setValue] = useState<string[]>(["kansai", "kyoto", "uji"]);
  return (
    <DemoCol style={{ width: "min(100%, 520px)" }}>
      <Cascader
        ariaLabel="配送地域"
        defaultValue={["kansai", "kyoto", "uji"]}
        name="deliveryRegion"
        onValueChange={setValue}
        options={REGION_OPTIONS}
        placeholder="地域を選択"
      />
      <output style={READOUT_STYLE}>
        選択パス: {value.length > 0 ? value.join(" / ") : "未選択"}
      </output>
    </DemoCol>
  );
}

export const treesPages: CatalogPage[] = [
  {
    slug: "tree-view",
    title: "TreeView",
    subtitle: "階層ツリー",
    group: "tree",
    description:
      "入れ子のノードを展開・折りたたみし、1 つのノードを選択できるアクセシブルなツリー。制御・非制御の展開状態と選択状態、無効ノード、任意のアイコン、roving focus によるキーボード移動に対応します。",
    components: ["TreeView"],
    keywords: ["TreeView", "ツリー", "階層", "展開", "選択", "TreeNode"],
    examples: [
      {
        id: "controlled",
        title: "制御された展開状態と選択",
        description:
          "expandedIds と selectedId を状態で管理し、展開・折りたたみと選択の結果を読み取り値で確認できます。アイコン付きノードと無効ノードを含みます。",
        code: `const [expandedIds, setExpandedIds] = useState(["products", "design-system"]);
const [selectedId, setSelectedId] = useState<string | null>("components");

const nodes = [
  {
    id: "products",
    label: "プロダクト",
    icon: <Folder size={14} />,
    children: [
      {
        id: "design-system",
        label: "デザインシステム",
        children: [
          { id: "tokens", label: "トークン" },
          { id: "components", label: "コンポーネント" },
          { id: "docs", label: "ドキュメント" },
        ],
      },
      { id: "playground", label: "プレイグラウンド" },
    ],
  },
  {
    id: "archive",
    label: "アーカイブ（閲覧不可）",
    disabled: true,
    children: [{ id: "legacy", label: "旧デザイン" }],
  },
];

<TreeView
  ariaLabel="ナレッジベース"
  expandedIds={expandedIds}
  nodes={nodes}
  onExpandedChange={setExpandedIds}
  onSelectedChange={setSelectedId}
  selectedId={selectedId}
/>`,
        render: () => <TreeViewControlledDemo />,
      },
      {
        id: "uncontrolled",
        title: "非制御の初期状態とアイコンなしノード",
        description:
          "defaultExpandedIds と defaultSelectedId で初期状態を設定します。icon を省略したノードと disabled なノードも同じように操作できます。",
        code: `const [selectedId, setSelectedId] = useState<string | null>("guide");

const nodes = [
  {
    id: "docs",
    label: "ドキュメント",
    children: [
      { id: "guide", label: "はじめに" },
      { id: "theme", label: "テーマ" },
      { id: "changelog", label: "変更履歴", disabled: true },
    ],
  },
  {
    id: "examples",
    label: "サンプル",
    children: [
      { id: "basic", label: "基本例" },
      { id: "advanced", label: "応用例" },
    ],
  },
  { id: "github", label: "GitHub リポジトリ" },
];

<TreeView
  ariaLabel="サイト内ナビゲーション"
  defaultExpandedIds={["docs"]}
  defaultSelectedId="guide"
  nodes={nodes}
  onSelectedChange={setSelectedId}
/>`,
        render: () => <TreeViewUncontrolledDemo />,
      },
    ],
    props: [
      {
        name: "nodes",
        type: "readonly TreeNode[]",
        description:
          "表示するノード配列。各ノードは id / label と任意の children / disabled / icon を持ちます。",
      },
      {
        name: "expandedIds",
        type: "readonly string[]",
        description:
          "制御された展開中ノードの id 配列。指定時は内部状態を使わず onExpandedChange と組み合わせます。",
      },
      {
        name: "defaultExpandedIds",
        type: "readonly string[]",
        description: "非制御時の初期展開ノード id。",
      },
      {
        name: "onExpandedChange",
        type: "(ids: string[]) => void",
        description: "展開・折りたたみが行われたときに次の展開 id 配列で呼ばれます。",
      },
      {
        name: "selectedId",
        type: "string | null",
        description: "制御された選択ノード id。null は未選択、undefined は非制御。",
      },
      {
        name: "defaultSelectedId",
        type: "string | null",
        description: "非制御時の初期選択ノード id。",
      },
      {
        name: "onSelectedChange",
        type: "(id: string | null) => void",
        description: "選択ノードが変わったときに呼ばれます。",
      },
      {
        name: "selectable",
        type: "boolean",
        defaultValue: "true",
        description:
          "false にするとノードを選択できなくなり、選択用のボタンと aria-selected を省略します。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: "選択",
        description: 'role="tree" のアクセシブル名（i18n 既定値）。',
      },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      'ルートは role="tree"、各項目は role="treeitem"、子リストは role="group" で、aria-level・aria-expanded・aria-selected・aria-disabled が付与されます。',
      "上下矢印と Home/End で表示中の有効ノードを移動し、ArrowRight で展開または子へ移動、ArrowLeft で折りたたみまたは親へ移動します。Enter/Space で選択します。",
      "フォーカスは roving tabindex（1 つの treeitem のみ tabIndex=0）で管理され、無効ノードはフォーカス移動から除外されます。",
      "展開トグルは aria-expanded と「展開」「折りたたむ」の aria-label を持ち、無効ノードでは disabled になります。",
      "nodes が空のときは output 要素で「該当する項目がありません」を表示します。",
    ],
    notes: [
      "TreeNode の icon は aria-hidden の装飾として描画され、読み上げは label のみです。",
      "onExpandedChange / onSelectedChange は制御・非制御どちらでも呼ばれるため、制御時は expandedIds / selectedId と組み合わせてください。",
    ],
    related: ["tree-select", "cascader"],
  },
  {
    slug: "tree-select",
    title: "TreeSelect",
    subtitle: "ツリー選択",
    group: "tree",
    description:
      "ツリー構造のノードをポップオーバーで開いて 1 件選択するフォームコントロール。制御・非制御の値、プレースホルダー、クリア、無効化、hidden input によるフォーム送信に対応します。",
    components: ["TreeSelect"],
    keywords: ["TreeSelect", "ツリー", "選択", "ポップオーバー", "フォーム", "TreeNode"],
    examples: [
      {
        id: "controlled",
        title: "制御された値とクリア",
        description:
          "value を状態で持ち、placeholder と clearable を指定します。name により選択 id が hidden input で送信されます。",
        code: `const [value, setValue] = useState<string | null>("components");

const nodes = [
  {
    id: "products",
    label: "プロダクト",
    children: [
      {
        id: "design-system",
        label: "デザインシステム",
        children: [
          { id: "tokens", label: "トークン" },
          { id: "components", label: "コンポーネント" },
          { id: "docs", label: "ドキュメント" },
        ],
      },
      { id: "playground", label: "プレイグラウンド" },
    ],
  },
  {
    id: "archive",
    label: "アーカイブ（閲覧不可）",
    disabled: true,
    children: [{ id: "legacy", label: "旧デザイン" }],
  },
];

<TreeSelect
  ariaLabel="ドキュメントの項目"
  clearable
  name="docSection"
  nodes={nodes}
  onValueChange={setValue}
  placeholder="項目を選択"
  value={value}
/>`,
        render: () => <TreeSelectControlledDemo />,
      },
      {
        id: "uncontrolled",
        title: "非制御の初期値とクリア無効",
        description:
          "defaultValue で初期選択を渡し、clearable={false} でクリアボタンを表示しません。",
        code: `const [value, setValue] = useState<string | null>("guide");

const nodes = [
  {
    id: "docs",
    label: "ドキュメント",
    children: [
      { id: "guide", label: "はじめに" },
      { id: "theme", label: "テーマ" },
      { id: "changelog", label: "変更履歴", disabled: true },
    ],
  },
  {
    id: "examples",
    label: "サンプル",
    children: [
      { id: "basic", label: "基本例" },
      { id: "advanced", label: "応用例" },
    ],
  },
  { id: "github", label: "GitHub リポジトリ" },
];

<TreeSelect
  ariaLabel="サイト内のページ"
  clearable={false}
  defaultValue="guide"
  name="page"
  nodes={nodes}
  onValueChange={setValue}
  placeholder="ページを選択"
/>`,
        render: () => <TreeSelectUncontrolledDemo />,
      },
    ],
    props: [
      {
        name: "nodes",
        type: "readonly TreeNode[]",
        description:
          "選択肢となるツリーノード。各ノードは id / label と任意の children / disabled / icon を持ちます。",
      },
      {
        name: "value",
        type: "string | null",
        description: "制御された選択ノード id。null は未選択、undefined は非制御。",
      },
      {
        name: "defaultValue",
        type: "string | null",
        description: "非制御時の初期選択ノード id。",
      },
      {
        name: "onValueChange",
        type: "(id: string | null) => void",
        description: "ノード選択時は id、クリア時は null で呼ばれます。",
      },
      {
        name: "placeholder",
        type: "string",
        defaultValue: "選択してください",
        description: "未選択時にトリガーへ表示するテキスト（i18n 既定値）。",
      },
      {
        name: "clearable",
        type: "boolean",
        defaultValue: "true",
        description: "選択済みのときクリアボタンを表示します。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "トリガーとポップオーバーを無効化し、クリアボタンも表示しません。",
      },
      {
        name: "name",
        type: "string",
        description:
          "指定すると選択 id を value に持つ hidden input を描画します（未選択は空文字）。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: "選択",
        description: "トリガーとポップオーバー内ツリーのアクセシブル名（i18n 既定値）。",
      },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      'トリガーはネイティブ button で aria-haspopup="tree" を持ち、ポップアップはトリガーの id を aria-labelledby で参照します。',
      "開くと選択中（なければ先頭）の有効な treeitem にフォーカスし、TreeView と同じ矢印・Home/End・Enter/Space の操作ができます。",
      "Escape でポップアップを閉じてトリガーへフォーカスを戻し、ノード選択でもポップアップが閉じます。",
      "クリアボタンは「選択を解除」の aria-label を持ち、押すとトリガーへフォーカスが戻ります。",
    ],
    notes: [
      "ポップオーバーを開くと、選択中ノードの祖先ノードが自動的に展開されます。",
      "無効ノードは選択できず、TreeView のキーボード移動からもスキップされます。",
      "disabled 中はポップオーバーを開かず、クリアボタンも描画されません。",
    ],
    related: ["tree-view", "cascader"],
  },
  {
    slug: "cascader",
    title: "Cascader",
    subtitle: "カスケード選択",
    group: "tree",
    description:
      "都道府県・市区町村のような階層を列でたどるインラインの多列パスセレクター。制御・非制御のパス配列（string[]）、showPath による選択パス表示、無効項目、スラッシュ区切りの hidden input に対応します。",
    components: ["Cascader"],
    keywords: ["Cascader", "カスケーダー", "階層", "地域", "パス", "選択"],
    examples: [
      {
        id: "controlled",
        title: "制御されたパスと showPath",
        description:
          "関東 → 東京都 → 渋谷区 を初期値にした制御パス。showPath で選択中の階層を上部に表示し、name で hidden input に送信します。",
        code: `const [value, setValue] = useState(["kanto", "tokyo", "shibuya"]);

const options = [
  {
    value: "kanto",
    label: "関東",
    children: [
      {
        value: "tokyo",
        label: "東京都",
        children: [
          { value: "shinjuku", label: "新宿区" },
          { value: "shibuya", label: "渋谷区" },
          { value: "setagaya", label: "世田谷区" },
        ],
      },
      {
        value: "kanagawa",
        label: "神奈川県",
        children: [
          { value: "yokohama", label: "横浜市" },
          { value: "kamakura", label: "鎌倉市" },
          { value: "hakone", label: "箱根町", disabled: true },
        ],
      },
    ],
  },
  // 関西・北海道など
];

<Cascader
  ariaLabel="都道府県・市区町村"
  name="region"
  onValueChange={setValue}
  options={options}
  showPath
  value={value}
/>`,
        render: () => <CascaderControlledDemo />,
      },
      {
        id: "uncontrolled",
        title: "非制御の初期値とプレースホルダー",
        description:
          "defaultValue で関西 → 京都府 → 宇治市 を初期選択し、showPath なしの列表示で placeholder を指定します。",
        code: `const [value, setValue] = useState(["kansai", "kyoto", "uji"]);

const options = [
  {
    value: "kansai",
    label: "関西",
    children: [
      {
        value: "osaka",
        label: "大阪府",
        children: [
          { value: "osaka-city", label: "大阪市" },
          { value: "sakai", label: "堺市" },
        ],
      },
      {
        value: "kyoto",
        label: "京都府",
        children: [
          { value: "kyoto-city", label: "京都市" },
          { value: "uji", label: "宇治市" },
        ],
      },
    ],
  },
  // 関東・北海道など
];

<Cascader
  ariaLabel="配送地域"
  defaultValue={["kansai", "kyoto", "uji"]}
  name="deliveryRegion"
  onValueChange={setValue}
  options={options}
  placeholder="地域を選択"
/>`,
        render: () => <CascaderUncontrolledDemo />,
      },
    ],
    props: [
      {
        name: "options",
        type: "readonly CascaderOption[]",
        description:
          "階層の選択肢。各項目は value / label と任意の children / disabled を持ちます。",
      },
      {
        name: "value",
        type: "readonly string[]",
        description: "制御された選択パス。根から順に value を並べた配列で、undefined は非制御。",
      },
      {
        name: "defaultValue",
        type: "readonly string[]",
        description: "非制御時の初期選択パス。",
      },
      {
        name: "onValueChange",
        type: "(path: string[]) => void",
        description: "項目選択でパスが変わったときに新しいパス配列で呼ばれます。",
      },
      {
        name: "showPath",
        type: "boolean",
        defaultValue: "false",
        description:
          "選択中のパスをパンくず風に上部へ表示します。未選択時は placeholder を表示します。",
      },
      {
        name: "placeholder",
        type: "string",
        defaultValue: "選択してください",
        description: "showPath 時、未選択のときに表示するテキスト（i18n 既定値）。",
      },
      {
        name: "expandTrigger",
        type: '"click"',
        description: '列展開のトリガー。現状は "click" のみを受け付けます。',
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "全列の操作と選択を無効化します。",
      },
      {
        name: "name",
        type: "string",
        description: '指定すると選択パスを "/" で連結した hidden input を描画します。',
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: "選択",
        description: "fieldset と各列 listbox のアクセシブル名の基底（i18n 既定値）。",
      },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      'ルートは fieldset で aria-label を持ち、各列は role="listbox"、項目は role="option" と aria-selected / aria-disabled で示されます。',
      "各列は roving tabindex で、矢印上下・Home/End で列内を移動、ArrowRight で子列へ、ArrowLeft で親列へ移動し、Enter/Space で選択します。",
      'showPath のパス表示は aria-live="polite" で更新され、選択中の階層が読み上げられます。',
      "無効な項目はフォーカス移動と選択から除外され、aria-disabled が付与されます。",
    ],
    notes: [
      "選択すると、その階層までのパスに置き換わります。上位の項目を選び直すと下位の選択は破棄されます。",
      "各列の listbox には ariaLabel と「階層 1」のような列ラベル（i18n の cascaderColumn）が付きます。",
      "options が空の場合は output 要素で「該当する項目がありません」を表示します。",
      'expandTrigger は型上 "click" のみで、クリック・キーボード操作の両方で列を展開します。',
    ],
    related: ["tree-select", "tree-view"],
  },
];
