import { useState } from "react";
import type { ReactNode } from "react";

import { Button } from "../../../src/components/button.tsx";
import { IndexRail } from "../../../src/components/index-rail.tsx";
import {
  ContextMenu,
  Menubar,
  NavigationMenu,
  Steps,
} from "../../../src/components/nav-extras.tsx";
import { Accordion, Tabs } from "../../../src/components/navigation.tsx";
import { Menu } from "../../../src/components/overlays.tsx";
import { Breadcrumb } from "../../../src/components/surface.tsx";
import { Pagination } from "../../../src/components/utilities.tsx";
import type { CatalogPage } from "../types.ts";
import { DemoCol, DemoRow } from "../ui.tsx";

function DemoOutput({ children }: { children: ReactNode }) {
  return (
    <output
      aria-live="polite"
      style={{ display: "block", margin: 0, fontSize: "0.8125rem", color: "var(--i484-muted)" }}
    >
      {children}
    </output>
  );
}

const mutedTextStyle = { margin: 0, fontSize: "0.875rem" } as const;

/* ----------------------------------------------------------------------------
 * Tabs
 * -------------------------------------------------------------------------- */

function TabsBasicDemo() {
  return (
    <DemoCol>
      <Tabs
        ariaLabel="設定タブ"
        defaultValue="general"
        items={[
          {
            value: "general",
            label: "一般",
            content: (
              <p style={mutedTextStyle}>
                基本設定です。最初に開くタブは defaultValue で指定します。
              </p>
            ),
          },
          {
            value: "display",
            label: "表示",
            content: (
              <p style={mutedTextStyle}>
                テーマと文字サイズを調整します。パネルの高さはアニメーションしながら切り替わります。
              </p>
            ),
          },
          {
            value: "privacy",
            label: "プライバシー",
            content: <p style={mutedTextStyle}>公開範囲とデータの扱いを設定します。</p>,
          },
        ]}
      />
    </DemoCol>
  );
}

function TabsControlledDemo() {
  const [value, setValue] = useState("overview");
  const [animateHeight, setAnimateHeight] = useState(true);

  return (
    <DemoCol>
      <Tabs
        animateHeight={animateHeight}
        ariaLabel="製品情報"
        items={[
          {
            value: "overview",
            label: "概要",
            content: <p style={mutedTextStyle}>短い説明です。</p>,
          },
          {
            value: "spec",
            label: "仕様",
            content: (
              <div style={{ display: "grid", gap: 6, fontSize: "0.875rem" }}>
                <p style={mutedTextStyle}>高さが変わる複数行の内容です。</p>
                <p style={mutedTextStyle}>
                  animateHeight を切り替えて自動高さの挙動を確認できます。
                </p>
                <p style={mutedTextStyle}>制御値は value と onValueChange で管理します。</p>
              </div>
            ),
          },
          {
            value: "usage",
            label: "使い方",
            content: <p style={mutedTextStyle}>用途に応じてタブを切り替えてください。</p>,
          },
        ]}
        onValueChange={setValue}
        value={value}
      />
      <DemoRow>
        <Button onClick={() => setAnimateHeight((next) => !next)} size="sm" variant="soft">
          animateHeight: {animateHeight ? "true" : "false"}
        </Button>
        <DemoOutput>選択中: {value}</DemoOutput>
      </DemoRow>
    </DemoCol>
  );
}

/* ----------------------------------------------------------------------------
 * Accordion
 * -------------------------------------------------------------------------- */

function AccordionBasicDemo() {
  return (
    <DemoCol>
      <Accordion
        defaultValue={["grain"]}
        items={[
          {
            value: "grain",
            title: "粒立ちとは？",
            content: (
              <p style={mutedTextStyle}>
                1px の輪郭線と角の取れた一粒、密度のある余白で情報を分けるデザイン文法です。
              </p>
            ),
          },
          {
            value: "surface",
            title: "無面と有粒の使い分け",
            content: (
              <p style={mutedTextStyle}>
                前へ進む操作は有粒、閉じる・戻る操作は無面を基本にします。
              </p>
            ),
          },
          {
            value: "motion",
            title: "モーションの5語彙",
            content: (
              <p style={mutedTextStyle}>
                むにっ / すーっ / ぷるん / きゅぽんっ / ポロロンの5語彙を使い分けます。
              </p>
            ),
          },
        ]}
        multiple
      />
    </DemoCol>
  );
}

function AccordionControlledDemo() {
  const [value, setValue] = useState<string[]>(["spec"]);

  return (
    <DemoCol>
      <Accordion
        items={[
          {
            value: "spec",
            code: "S1",
            title: "仕様",
            content: (
              <p style={mutedTextStyle}>
                multiple=false のため、複数開かずに単一項目だけを開閉します。
              </p>
            ),
          },
          {
            value: "a11y",
            code: "A1",
            title: "アクセシビリティ",
            content: (
              <p style={mutedTextStyle}>
                トリガーは button として描画され、Enter / Space で開閉できます。
              </p>
            ),
          },
          {
            value: "disabled",
            code: "D1",
            title: "無効な項目",
            disabled: true,
            content: <p style={mutedTextStyle}>この内容は開けません。</p>,
          },
        ]}
        multiple={false}
        onValueChange={setValue}
        value={value}
      />
      <DemoRow>
        <Button onClick={() => setValue([])} size="sm" variant="soft">
          すべて閉じる
        </Button>
        <DemoOutput>開いている項目: {value.length > 0 ? value.join(", ") : "なし"}</DemoOutput>
      </DemoRow>
    </DemoCol>
  );
}

/* ----------------------------------------------------------------------------
 * Breadcrumb
 * -------------------------------------------------------------------------- */

function BreadcrumbClickDemo() {
  const [picked, setPicked] = useState("未選択");

  return (
    <DemoCol>
      <Breadcrumb
        ariaLabel="クリック可能なパンくずリスト"
        items={[
          { label: "ホーム", href: "#/" },
          { label: "カタログ", onClick: () => setPicked("カタログ") },
          { label: "ナビゲーション" },
        ]}
      />
      <DemoOutput>クリック: {picked}</DemoOutput>
    </DemoCol>
  );
}

function BreadcrumbUnsafeDemo() {
  const [picked, setPicked] = useState("未選択");

  return (
    <DemoCol>
      <Breadcrumb
        ariaLabel="安全でない href のパンくずリスト"
        items={[
          { label: "安全なリンク", href: "#/components/breadcrumb" },
          { label: "javascript: は破棄", href: "javascript:alert(1)" },
          { label: "data: も破棄", href: "data:text/html,<b>unsafe</b>" },
          {
            label: "onClick にフォールバック",
            href: "javascript:alert(2)",
            onClick: () => setPicked("onClick にフォールバック"),
          },
          { label: "現在地" },
        ]}
      />
      <DemoOutput>安全でない href は破棄されます。クリック: {picked}</DemoOutput>
    </DemoCol>
  );
}

/* ----------------------------------------------------------------------------
 * Pagination
 * -------------------------------------------------------------------------- */

function PaginationBasicDemo() {
  const [page, setPage] = useState(1);

  return (
    <DemoCol>
      <Pagination
        ariaLabel="基本のページネーション"
        onPageChange={setPage}
        page={page}
        totalPages={12}
      />
      <DemoOutput>現在のページ: {page} / 12</DemoOutput>
    </DemoCol>
  );
}

function PaginationRangeDemo() {
  const [page, setPage] = useState(6);
  const [totalPages, setTotalPages] = useState(12);

  function changeTotal(next: number) {
    setTotalPages(next);
    setPage((current) => Math.min(current, next));
  }

  return (
    <DemoCol>
      <Pagination
        ariaLabel="範囲切り替えのページネーション"
        onPageChange={setPage}
        page={page}
        totalPages={totalPages}
      />
      <DemoRow>
        {[5, 12, 24].map((total) => (
          <Button
            key={total}
            onClick={() => changeTotal(total)}
            size="sm"
            variant={total === totalPages ? "primary" : "secondary"}
          >
            {total} ページ
          </Button>
        ))}
        <DemoOutput>
          page {page} / totalPages {totalPages}
        </DemoOutput>
      </DemoRow>
    </DemoCol>
  );
}

/* ----------------------------------------------------------------------------
 * IndexRail
 * -------------------------------------------------------------------------- */

const railItems = [
  { id: "overview", label: "概要", code: "01", accent: "ai" },
  { id: "tokens", label: "トークン", code: "02", accent: "asagi" },
  { id: "motion", label: "モーション", code: "03", accent: "wakakusa" },
  { id: "a11y", label: "アクセシビリティ", code: "04", accent: "fuji" },
] as const;

function IndexRailHorizontalDemo() {
  const [value, setValue] = useState("overview");

  return (
    <DemoCol>
      <IndexRail items={railItems} onChange={setValue} value={value} />
      <DemoOutput>選択中: {value}</DemoOutput>
    </DemoCol>
  );
}

function IndexRailVerticalDemo() {
  const [value, setValue] = useState("tokens");

  return (
    <DemoCol>
      <div style={{ width: "min(100%, 260px)" }}>
        <IndexRail
          ariaLabel="ドキュメント内セクション"
          items={railItems}
          onChange={setValue}
          orientation="vertical"
          value={value}
        />
      </div>
      <DemoOutput>選択中: {value}</DemoOutput>
    </DemoCol>
  );
}

/* ----------------------------------------------------------------------------
 * Steps
 * -------------------------------------------------------------------------- */

const stepItems = [
  { id: "account", title: "アカウント", description: "メールアドレスを入力" },
  { id: "profile", title: "プロフィール", description: "表示名と地域を設定" },
  { id: "review", title: "確認", description: "内容を確認する" },
  { id: "done", title: "完了", description: "設定を保存" },
] as const;

function StepsInteractiveDemo() {
  const [current, setCurrent] = useState(1);

  return (
    <DemoCol>
      <Steps clickable current={current} items={stepItems} onStepClick={setCurrent} />
      <DemoOutput>
        現在のステップ: {current + 1} / {stepItems.length}
      </DemoOutput>
    </DemoCol>
  );
}

function StepsStatusDemo() {
  return (
    <DemoCol>
      <Steps
        ariaLabel="入力チェック手順"
        items={[
          { id: "check", title: "入力チェック", description: "完了", status: "complete" },
          { id: "build", title: "ビルド", description: "確認中", status: "current" },
          { id: "test", title: "テスト", description: "失敗を検出", status: "error" },
          { id: "deploy", title: "デプロイ", description: "未着手", status: "upcoming" },
        ]}
        orientation="vertical"
      />
    </DemoCol>
  );
}

/* ----------------------------------------------------------------------------
 * NavigationMenu
 * -------------------------------------------------------------------------- */

function NavigationMenuControlledDemo() {
  const [value, setValue] = useState("overview");

  return (
    <DemoCol>
      <NavigationMenu
        ariaLabel="横並びナビゲーション"
        items={[
          { id: "overview", label: "概要" },
          { id: "tabs", label: "Tabs", href: "#/components/tabs" },
          { id: "accordion", label: "Accordion", href: "#/components/accordion" },
          { id: "steps", label: "Steps", href: "#/components/steps" },
        ]}
        onValueChange={setValue}
        value={value}
      />
      <DemoOutput>value: {value}</DemoOutput>
    </DemoCol>
  );
}

function NavigationMenuVerticalDemo() {
  const [value, setValue] = useState("inbox");

  return (
    <DemoCol>
      <div style={{ width: "min(100%, 240px)" }}>
        <NavigationMenu
          ariaLabel="縦並びナビゲーション"
          items={[
            { id: "inbox", label: "受信箱" },
            { id: "starred", label: "スター付き" },
            { id: "drafts", label: "下書き" },
            { id: "archive", label: "アーカイブ", disabled: true },
          ]}
          onValueChange={setValue}
          orientation="vertical"
          value={value}
        />
      </div>
      <DemoOutput>value: {value}（無効な項目は選択できません）</DemoOutput>
    </DemoCol>
  );
}

/* ----------------------------------------------------------------------------
 * Menubar
 * -------------------------------------------------------------------------- */

function MenubarDemo() {
  const [last, setLast] = useState("未選択");

  return (
    <DemoCol>
      <Menubar
        ariaLabel="デモ用メニューバー"
        menus={[
          {
            id: "file",
            label: "ファイル",
            items: [
              { label: "新規作成", shortcut: "⌘N", onSelect: () => setLast("新規作成") },
              { label: "開く", shortcut: "⌘O", onSelect: () => setLast("開く") },
              {
                label: "共有",
                shortcut: "⌘S",
                disabled: true,
                onSelect: () => setLast("共有"),
              },
              {
                label: "削除",
                shortcut: "Del",
                danger: true,
                onSelect: () => setLast("削除"),
              },
            ],
          },
          {
            id: "edit",
            label: "編集",
            items: [
              { label: "元に戻す", shortcut: "⌘Z", onSelect: () => setLast("元に戻す") },
              { label: "やり直す", shortcut: "⇧⌘Z", onSelect: () => setLast("やり直す") },
            ],
          },
        ]}
      />
      <DemoOutput>直近の操作: {last}</DemoOutput>
    </DemoCol>
  );
}

/* ----------------------------------------------------------------------------
 * ContextMenu
 * -------------------------------------------------------------------------- */

function ContextMenuDemo() {
  const [last, setLast] = useState("未選択");

  return (
    <DemoCol>
      <ContextMenu
        items={[
          { label: "コピー", shortcut: "⌘C", onSelect: () => setLast("コピー") },
          { label: "名前を変更", onSelect: () => setLast("名前を変更") },
          {
            label: "共有",
            shortcut: "⌘U",
            disabled: true,
            onSelect: () => setLast("共有"),
          },
          { label: "削除", shortcut: "Del", danger: true, onSelect: () => setLast("削除") },
        ]}
      >
        <div
          style={{
            display: "grid",
            gap: 6,
            placeItems: "center",
            width: "100%",
            padding: "22px 16px",
            textAlign: "center",
            background: "var(--i484-grain)",
            border: "1px dashed var(--i484-stock-line)",
            borderRadius: "var(--i484-radius-card)",
          }}
        >
          <strong>右クリックでメニューを開く</strong>
          <span style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
            またはフォーカスして ContextMenu キー / Shift+F10
          </span>
        </div>
      </ContextMenu>
      <DemoOutput>直近の操作: {last}</DemoOutput>
    </DemoCol>
  );
}

function ContextMenuInputDemo() {
  const [last, setLast] = useState("未選択");

  return (
    <DemoCol>
      <ContextMenu
        ariaLabel="テキスト編集メニュー"
        items={[
          { label: "切り取り", shortcut: "⌘X", onSelect: () => setLast("切り取り") },
          { label: "コピー", shortcut: "⌘C", onSelect: () => setLast("コピー") },
          { label: "貼り付け", shortcut: "⌘V", onSelect: () => setLast("貼り付け") },
        ]}
      >
        <div
          style={{
            display: "grid",
            gap: 8,
            padding: 12,
            background: "var(--i484-grain)",
            border: "1px dashed var(--i484-stock-line)",
            borderRadius: "var(--i484-radius-card)",
          }}
        >
          <label
            htmlFor="context-menu-demo-input"
            style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}
          >
            右クリックするか、入力欄の外で ContextMenu / Shift+F10
          </label>
          <input
            defaultValue="選択して右クリック"
            id="context-menu-demo-input"
            style={{
              height: 34,
              paddingInline: 10,
              color: "var(--i484-ink)",
              background: "var(--i484-well)",
              border: "1px solid var(--i484-stock-line)",
              borderRadius: "var(--i484-radius-control)",
            }}
          />
        </div>
      </ContextMenu>
      <DemoOutput>直近の操作: {last}</DemoOutput>
    </DemoCol>
  );
}

/* ----------------------------------------------------------------------------
 * Menu
 * -------------------------------------------------------------------------- */

function MenuDemo() {
  const [last, setLast] = useState("未選択");

  return (
    <DemoCol>
      <Menu
        items={[
          { label: "編集", shortcut: "⌘E", onSelect: () => setLast("編集") },
          { label: "複製", shortcut: "⌘D", onSelect: () => setLast("複製") },
          {
            label: "共有",
            disabled: true,
            onSelect: () => setLast("共有"),
          },
          { label: "削除", danger: true, onSelect: () => setLast("削除") },
        ]}
        trigger={<Button variant="secondary">操作メニュー</Button>}
      />
      <DemoOutput>直近の操作: {last}</DemoOutput>
    </DemoCol>
  );
}

function MenuControlledDemo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState("未選択");

  return (
    <DemoCol>
      <DemoRow>
        <Menu
          align="end"
          items={[
            { label: "複製", onSelect: () => setLast("複製") },
            { label: "アーカイブ", onSelect: () => setLast("アーカイブ") },
            { label: "削除", danger: true, onSelect: () => setLast("削除") },
          ]}
          onOpenChange={setOpen}
          open={open}
          side="bottom"
          trigger={<Button variant="primary">開閉制御メニュー</Button>}
        />
        <Button onClick={() => setOpen((value) => !value)} size="sm" variant="soft">
          外部から{open ? "閉じる" : "開く"}
        </Button>
      </DemoRow>
      <DemoOutput>
        open: {String(open)} / 直近の操作: {last}
      </DemoOutput>
    </DemoCol>
  );
}

/* ----------------------------------------------------------------------------
 * Catalog pages
 * -------------------------------------------------------------------------- */

export const navigationPages: CatalogPage[] = [
  {
    slug: "tabs",
    title: "Tabs",
    subtitle: "タブとパネルの切り替え",
    group: "navigation",
    components: ["Tabs"],
    description:
      "タブの並びと内容パネルをまとめて切り替えるナビゲーションコンポーネントです。Base UI の Tabs を土台に、アクティブタブの背景がすーっと滑走し、パネルの高さ変化は AutoHeightGrain でなめらかに追従します。",
    keywords: [
      "タブ",
      "tabs",
      "TabItem",
      "パネル",
      "切り替え",
      "animateHeight",
      "制御",
      "defaultValue",
    ],
    examples: [
      {
        id: "basic",
        title: "基本的なタブ",
        description:
          "items に value / label / content を並べ、defaultValue で初期タブを指定します。",
        code: `import { Tabs } from "@ishibashi/i484-ui";

export function Example() {
  return (
    <Tabs
      ariaLabel="設定タブ"
      defaultValue="general"
      items={[
        {
          value: "general",
          label: "一般",
          content: <p>基本設定です。最初に開くタブは defaultValue で指定します。</p>,
        },
        {
          value: "display",
          label: "表示",
          content: <p>テーマと文字サイズを調整します。</p>,
        },
        {
          value: "privacy",
          label: "プライバシー",
          content: <p>公開範囲とデータの扱いを設定します。</p>,
        },
      ]}
    />
  );
}`,
        render: () => <TabsBasicDemo />,
      },
      {
        id: "controlled",
        title: "制御値と animateHeight",
        description:
          "value と onValueChange で選択タブを制御し、animateHeight を false にすると高さアニメーションを止められます。",
        code: `import { useState } from "react";
import { Button, Tabs } from "@ishibashi/i484-ui";

export function Example() {
  const [value, setValue] = useState("overview");
  const [animateHeight, setAnimateHeight] = useState(true);

  return (
    <div>
      <Tabs
        animateHeight={animateHeight}
        ariaLabel="製品情報"
        items={[
          { value: "overview", label: "概要", content: <p>短い説明です。</p> },
          {
            value: "spec",
            label: "仕様",
            content: <p>高さが変わる複数行の内容です。</p>,
          },
          {
            value: "usage",
            label: "使い方",
            content: <p>用途に応じてタブを切り替えてください。</p>,
          },
        ]}
        onValueChange={setValue}
        value={value}
      />
      <Button onClick={() => setAnimateHeight((next) => !next)} size="sm" variant="soft">
        animateHeight: {animateHeight ? "true" : "false"}
      </Button>
      <p>選択中: {value}</p>
    </div>
  );
}`,
        render: () => <TabsControlledDemo />,
      },
    ],
    props: [
      {
        name: "items",
        type: "TabItem[]",
        description:
          "タブ項目の配列。各項目は value（識別子）、label（タブ見出し）、content（パネル内容）を持ちます。",
      },
      {
        name: "value",
        type: "string",
        description:
          "制御された選択タブの value。指定時は内部状態を使わず onValueChange と併用します。",
      },
      {
        name: "defaultValue",
        type: "string",
        defaultValue: "items[0]?.value",
        description: "非制御時の初期タブの value。省略時は先頭項目が選ばれます。",
      },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        description: "選択タブが変わったときに呼ばれます。",
      },
      {
        name: "animateHeight",
        type: "boolean",
        defaultValue: "true",
        description:
          "パネル高さの変化を AutoHeightGrain でアニメーションします。false で即時切り替え。",
      },
      {
        name: "ariaLabel",
        type: "string",
        description: "タブリスト（BaseTabs.List）に付与する aria-label。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素へ追加するクラス名。",
      },
      {
        name: "items[].value",
        type: "string",
        description: "タブとパネルを対応付ける識別子。",
      },
      {
        name: "items[].label",
        type: "ReactNode",
        description: "タブボタンに表示する見出し。",
      },
      {
        name: "items[].content",
        type: "ReactNode",
        description: "選択時に表示するパネル内容。",
      },
    ],
    a11y: [
      'Base UI の Tabs により、タブリストは role="tablist"、各タブは role="tab"、内容は role="tabpanel" として関連付けられます。',
      "タブリストにフォーカスがあるとき、左右矢印キーと Home / End でフォーカスを移動できます。activateOnFocus は既定で false のため、Enter / Space で選択を確定します。",
      "ariaLabel を渡すとタブリストに aria-label が付与されます。省略時は明示名が付かないため、用途に応じて指定してください。",
      "タブリスト内は roving tabindex で管理され、Tab キーではタブリストに 1 回だけ停止します。矢印キーで移動したタブにフォーカスが移ります。",
    ],
    notes: [
      "選択中タブの背景は Motion の layoutId で滑走し、パネル内容は I484_TRANSITION_FAST で切り替わります。",
      "items の value は一意にしてください。value が現在の items に存在しない場合、パネルは表示されません。",
      "制御モードでは value を更新しない限りアクティブタブは変わりません。",
    ],
    related: ["accordion", "navigation-menu", "steps"],
  },
  {
    slug: "accordion",
    title: "Accordion",
    subtitle: "開閉式のインデックスリスト",
    group: "navigation",
    components: ["Accordion"],
    description:
      "番号セル付きのトリガーで内容を開閉するアコーディオンです。複数同時に開く multiple と、開いている value 配列を制御する value / defaultValue を備えています。",
    keywords: [
      "アコーディオン",
      "accordion",
      "開閉",
      "折りたたみ",
      "multiple",
      "defaultValue",
      "制御",
    ],
    examples: [
      {
        id: "basic",
        title: "複数開閉の基本形",
        description:
          "defaultValue に開いておきたい項目の value 配列を渡します。multiple の既定値は true です。",
        code: `import { Accordion } from "@ishibashi/i484-ui";

export function Example() {
  return (
    <Accordion
      defaultValue={["grain"]}
      items={[
        {
          value: "grain",
          title: "粒立ちとは？",
          content: <p>1px の輪郭線と角の取れた一粒、密度のある余白で情報を分けるデザイン文法です。</p>,
        },
        {
          value: "surface",
          title: "無面と有粒の使い分け",
          content: <p>前へ進む操作は有粒、閉じる・戻る操作は無面を基本にします。</p>,
        },
        {
          value: "motion",
          title: "モーションの5語彙",
          content: <p>むにっ / すーっ / ぷるん / きゅぽんっ / ポロロンの5語彙を使い分けます。</p>,
        },
      ]}
      multiple
    />
  );
}`,
        render: () => <AccordionBasicDemo />,
      },
      {
        id: "controlled",
        title: "単一開閉と制御値",
        description:
          "multiple={false} で単一開閉にし、value / onValueChange で開閉状態を制御します。code で番号セルを上書きし、disabled で項目を無効化できます。",
        code: `import { useState } from "react";
import { Accordion, Button } from "@ishibashi/i484-ui";

export function Example() {
  const [value, setValue] = useState<string[]>(["spec"]);

  return (
    <div>
      <Accordion
        items={[
          {
            value: "spec",
            code: "S1",
            title: "仕様",
            content: <p>multiple=false のため、単一項目だけを開閉します。</p>,
          },
          {
            value: "a11y",
            code: "A1",
            title: "アクセシビリティ",
            content: <p>トリガーは button として描画され、Enter / Space で開閉できます。</p>,
          },
          {
            value: "disabled",
            code: "D1",
            title: "無効な項目",
            disabled: true,
            content: <p>この内容は開けません。</p>,
          },
        ]}
        multiple={false}
        onValueChange={setValue}
        value={value}
      />
      <Button onClick={() => setValue([])} size="sm" variant="soft">
        すべて閉じる
      </Button>
      <p>開いている項目: {value.length > 0 ? value.join(", ") : "なし"}</p>
    </div>
  );
}`,
        render: () => <AccordionControlledDemo />,
      },
    ],
    props: [
      {
        name: "items",
        type: "AccordionItemDef[]",
        description:
          "アコーディオン項目の配列。value / title / content と任意の code / disabled を持ちます。",
      },
      {
        name: "value",
        type: "string[]",
        description: "制御された開いている項目の value 配列。",
      },
      {
        name: "defaultValue",
        type: "string[]",
        description: "非制御時に初期状態で開いておく項目の value 配列。",
      },
      {
        name: "onValueChange",
        type: "(value: string[]) => void",
        description: "開閉状態が変わったときに呼ばれます。",
      },
      {
        name: "multiple",
        type: "boolean",
        defaultValue: "true",
        description: "複数項目を同時に開くことを許可します。false で単一開閉になります。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素へ追加するクラス名。",
      },
      {
        name: "items[].value",
        type: "string",
        description: "項目を識別する値。開閉状態の配列に含まれます。",
      },
      {
        name: "items[].title",
        type: "ReactNode",
        description: "トリガーに表示する見出し。",
      },
      {
        name: "items[].content",
        type: "ReactNode",
        description: "展開時に表示するパネル内容。",
      },
      {
        name: "items[].code",
        type: "string",
        defaultValue: '"01", "02", ...',
        description: "先頭に表示する番号セルの文字列。省略時は 1 始まりの 2 桁ゼロ埋め番号。",
      },
      {
        name: "items[].disabled",
        type: "boolean",
        defaultValue: "false",
        description: "項目のトリガーを無効化し、開閉できないようにします。",
      },
    ],
    a11y: [
      "各トリガーはネイティブの button として描画され、Enter / Space で開閉できます。",
      "Base UI の Accordion がトリガーとパネルの関係（aria-expanded / aria-controls など）を管理します。",
      "disabled な項目のトリガーは無効化され、フォーカスや開閉の対象から外れます。",
      "番号セルとシェブロンは aria-hidden の装飾要素です。",
    ],
    notes: [
      '開閉状態は string[] で扱います。初期値を開いておきたい場合は defaultValue={["value"]} を指定します（defaultOpen というプロップはありません）。',
      "既定の multiple は true です。単一開閉にするには multiple={false} を明示してください。",
      "項目の key には item.value が使われるため、value は一意にしてください。",
    ],
    related: ["tabs", "steps", "navigation-menu"],
  },
  {
    slug: "breadcrumb",
    title: "Breadcrumb",
    subtitle: "現在地を示すパンくずリスト",
    group: "navigation",
    components: ["Breadcrumb"],
    description:
      "階層内の現在地を ol / li で示すパンくずリストです。末尾の項目は現在ページとして span で描画され、安全でない href は sanitizeHref で破棄されます。",
    keywords: [
      "パンくず",
      "パンくずリスト",
      "breadcrumb",
      "ナビゲーション",
      "href",
      "sanitizeHref",
      "現在地",
    ],
    examples: [
      {
        id: "basic",
        title: "リンクとクリック可能な項目",
        description:
          "href を持つ項目はリンクに、持たない項目は onClick があればボタンに、末尾は常に現在地の span になります。",
        code: `import { Breadcrumb } from "@ishibashi/i484-ui";

export function Example() {
  return (
    <Breadcrumb
      ariaLabel="クリック可能なパンくずリスト"
      items={[
        { label: "ホーム", href: "#/" },
        { label: "カタログ", onClick: () => console.log("カタログ") },
        { label: "ナビゲーション" },
      ]}
    />
  );
}`,
        render: () => <BreadcrumbClickDemo />,
      },
      {
        id: "unsafe-href",
        title: "安全でない href の破棄",
        description:
          "javascript: や data: などの危険なスキーム、制御文字で難読化された href は破棄され、onClick があればボタンへフォールバックします。",
        code: `import { Breadcrumb } from "@ishibashi/i484-ui";

export function Example() {
  return (
    <Breadcrumb
      ariaLabel="安全でない href のパンくずリスト"
      items={[
        { label: "安全なリンク", href: "#/components/breadcrumb" },
        { label: "javascript: は破棄", href: "javascript:alert(1)" },
        { label: "data: も破棄", href: "data:text/html,<b>unsafe</b>" },
        {
          label: "onClick にフォールバック",
          href: "javascript:alert(2)",
          onClick: () => console.log("安全に実行"),
        },
        { label: "現在地" },
      ]}
    />
  );
}`,
        render: () => <BreadcrumbUnsafeDemo />,
      },
    ],
    props: [
      {
        name: "items",
        type: "BreadcrumbItem[]",
        description: "パンくず項目の配列。先頭から順に表示し、末尾の項目が現在ページになります。",
      },
      {
        name: "items[].label",
        type: "string",
        description: "パンくずに表示するラベル。",
      },
      {
        name: "items[].href",
        type: "string",
        description:
          "リンク先 href。安全なスキーム（http / https / mailto / tel / 相対 URL）のみ採用され、危険な href は破棄されます。",
      },
      {
        name: "items[].onClick",
        type: "() => void",
        description:
          "href が安全でない、または未指定で末尾でない場合にボタンの onClick として使われます。",
      },
      {
        name: "ariaLabel",
        type: "string",
        description: "nav 要素の aria-label。省略時は i18n の「パンくずリスト」。",
      },
      {
        name: "className",
        type: "string",
        description: "nav 要素に付与するクラス。",
      },
    ],
    a11y: [
      "ルートは nav 要素で、aria-label は ariaLabel があればそれを、なければ i18n の「パンくずリスト」を使います。",
      "項目は ol / li で構造化され、区切り文字の / は aria-hidden です。",
      '末尾の項目は aria-current="page" を持つ span として描画されます。',
      "href も onClick もない中間項目は span になり、操作対象ではありません。",
    ],
    notes: [
      "安全でない href（javascript: / vbscript: / data: / file: / filesystem: / blob:、制御文字で難読化されたもの、未知のカスタムスキーム）は sanitizeHref で破棄されます。",
      "href が安全な場合は onClick よりリンクが優先されます。onClick が使われるのは href が破棄された、または href 未指定の場合だけです。",
      "末尾の項目は href や onClick を指定しても常に現在地の span になります。",
    ],
    related: ["navigation-menu", "pagination", "tabs"],
  },
  {
    slug: "pagination",
    title: "Pagination",
    subtitle: "ページ送りナビゲーション",
    group: "navigation",
    components: ["Pagination"],
    description:
      "ページ番号、前後ボタン、省略記号を備えたページネーションです。7 ページ以下なら全件を、それ以上なら現在ページ周辺を省略記号付きで表示します。",
    keywords: ["ページ送り", "ページネーション", "pagination", "ページ", "省略", "onPageChange"],
    examples: [
      {
        id: "basic",
        title: "ページ状態の制御",
        description: "page と totalPages を渡し、onPageChange で新しいページ番号を受け取ります。",
        code: `import { useState } from "react";
import { Pagination } from "@ishibashi/i484-ui";

export function Example() {
  const [page, setPage] = useState(1);

  return (
    <Pagination
      ariaLabel="基本のページネーション"
      onPageChange={setPage}
      page={page}
      totalPages={12}
    />
  );
}`,
        render: () => <PaginationBasicDemo />,
      },
      {
        id: "range",
        title: "ページ数と省略表示",
        description:
          "totalPages が 7 を超えると省略記号が現れ、現在ページが境界付近か中央かで表示される番号の並びが変わります。",
        code: `import { useState } from "react";
import { Pagination } from "@ishibashi/i484-ui";

export function Example() {
  const [page, setPage] = useState(6);
  const [totalPages, setTotalPages] = useState(12);

  return (
    <Pagination
      ariaLabel="範囲切り替えのページネーション"
      onPageChange={setPage}
      page={page}
      totalPages={totalPages}
    />
  );
}`,
        render: () => <PaginationRangeDemo />,
      },
    ],
    props: [
      {
        name: "page",
        type: "number",
        description: "現在のページ番号（1 始まり）。",
      },
      {
        name: "totalPages",
        type: "number",
        description: "総ページ数。ページ番号の生成では 1 未満が 1 として扱われます。",
      },
      {
        name: "onPageChange",
        type: "(page: number) => void",
        description: "ページ番号ボタンまたは前後ボタンが押されたときに次のページ番号で呼ばれます。",
      },
      {
        name: "ariaLabel",
        type: "string",
        description: "nav 要素の aria-label。省略時は i18n の「ページネーション」。",
      },
    ],
    a11y: [
      "ルートは nav 要素で、aria-label は ariaLabel があればそれを、なければ i18n の「ページネーション」を使います。",
      "前へ / 次へボタンにはそれぞれ「前のページ」「次のページ」の aria-label が付きます。",
      '現在のページボタンには aria-current="page" が付与されます。',
      "省略記号は aria-hidden の装飾で、読み上げ対象になりません。",
    ],
    notes: [
      "page は 1..totalPages の範囲で渡してください。範囲外の値ではアクティブなページ番号が表示されず、前後ボタンの disabled 判定も境界値基準になります。",
      "totalPages が 7 以下の場合は省略記号なしで全ページ番号を表示します。8 以上では現在ページが先頭付近（1..4）・末尾付近（totalPages-3..totalPages）・中央で表示窓が切り替わります。",
    ],
    related: ["tabs", "index-rail", "steps"],
  },
  {
    slug: "index-rail",
    title: "IndexRail",
    subtitle: "セクション切替レール",
    group: "navigation",
    components: ["IndexRail"],
    description:
      "番号付きの項目を横並びまたは縦並びにしたセクション切替レールです。active インジケータがすーっと滑走し、項目ごとに和顔料アクセントを指定できます。",
    keywords: [
      "インデックス",
      "レール",
      "index-rail",
      "IndexRail",
      "セクション",
      "横",
      "縦",
      "accent",
    ],
    examples: [
      {
        id: "horizontal",
        title: "横並びレール",
        description: "value と onChange で選択中の項目を制御します。",
        code: `import { useState } from "react";
import { IndexRail } from "@ishibashi/i484-ui";

const items = [
  { id: "overview", label: "概要", code: "01", accent: "ai" },
  { id: "tokens", label: "トークン", code: "02", accent: "asagi" },
  { id: "motion", label: "モーション", code: "03", accent: "wakakusa" },
  { id: "a11y", label: "アクセシビリティ", code: "04", accent: "fuji" },
] as const;

export function Example() {
  const [value, setValue] = useState("overview");

  return <IndexRail items={items} onChange={setValue} value={value} />;
}`,
        render: () => <IndexRailHorizontalDemo />,
      },
      {
        id: "vertical",
        title: "縦並びレールと ariaLabel",
        description:
          'orientation="vertical" で縦並びにし、ariaLabel でナビゲーションに名前を付けます。',
        code: `import { useState } from "react";
import { IndexRail } from "@ishibashi/i484-ui";

const items = [
  { id: "overview", label: "概要", code: "01", accent: "ai" },
  { id: "tokens", label: "トークン", code: "02", accent: "asagi" },
  { id: "motion", label: "モーション", code: "03", accent: "wakakusa" },
  { id: "a11y", label: "アクセシビリティ", code: "04", accent: "fuji" },
] as const;

export function Example() {
  const [value, setValue] = useState("tokens");

  return (
    <div style={{ width: "min(100%, 260px)" }}>
      <IndexRail
        ariaLabel="ドキュメント内セクション"
        items={items}
        onChange={setValue}
        orientation="vertical"
        value={value}
      />
    </div>
  );
}`,
        render: () => <IndexRailVerticalDemo />,
      },
    ],
    props: [
      {
        name: "items",
        type: "readonly IndexRailItem[]",
        description: "レール項目の配列。id / label と任意の code / accent を持ちます。",
      },
      {
        name: "value",
        type: "string",
        description: "選択中項目の id。必須の制御プロップです。",
      },
      {
        name: "onChange",
        type: "(id: string) => void",
        description: "項目がクリックされたときにその id で呼ばれます。",
      },
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        defaultValue: '"horizontal"',
        description: "レールの並び方向。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: "i18n: セクション切替",
        description: "nav 要素の aria-label。省略時は i18n の「セクション切替」。",
      },
      {
        name: "className",
        type: "string",
        description: "nav 要素へ追加するクラス名。",
      },
      {
        name: "items[].id",
        type: "string",
        description: "項目を識別する id。value と照合されます。",
      },
      {
        name: "items[].label",
        type: "string",
        description: "項目に表示するラベル。",
      },
      {
        name: "items[].code",
        type: "string",
        defaultValue: '"01", "02", ...',
        description: "番号セルの表示文字列。省略時は 1 始まりの 2 桁ゼロ埋め番号。",
      },
      {
        name: "items[].accent",
        type: "I484AccentId",
        description: "項目ごとに適用する和顔料アクセントの id。",
      },
    ],
    a11y: [
      "nav 要素の aria-label は ariaLabel があればそれを、なければ i18n の「セクション切替」を使います。",
      '各項目は type="button" のネイティブボタンで、Tab / Enter / Space で操作できます。',
      '選択中の項目には aria-current="page" が付与されます。',
      "背景バンドは aria-hidden の装飾です。番号（code）はボタン内のテキストとして読み上げられます。",
    ],
    notes: [
      "IndexRail は常に制御コンポーネントです。内部状態を持たないため、value と onChange の両方を渡してください。",
      "value がどの item.id とも一致しない場合、選択中の項目はありません。",
      'accent は I484AccentId（例: "ai" / "asagi" / "shu"）を指定します。項目ごとに色を変えられます。',
    ],
    related: ["tabs", "pagination", "navigation-menu"],
  },
  {
    slug: "steps",
    title: "Steps",
    subtitle: "手順・ステップ表示",
    group: "navigation",
    components: ["Steps"],
    description:
      "順序付きリストで手順の進捗を示すステップ表示です。current から完了・現在・未着手の状態を導出し、items[].status で明示的な complete / current / upcoming / error を指定できます。",
    keywords: ["ステップ", "手順", "steps", "進捗", "current", "clickable", "error", "縦"],
    examples: [
      {
        id: "interactive",
        title: "クリック可能なステップ",
        description:
          "clickable と onStepClick を指定すると各ステップがボタンになり、current を更新して任意のステップへ移動できます。",
        code: `import { useState } from "react";
import { Steps } from "@ishibashi/i484-ui";

const items = [
  { id: "account", title: "アカウント", description: "メールアドレスを入力" },
  { id: "profile", title: "プロフィール", description: "表示名と地域を設定" },
  { id: "review", title: "確認", description: "内容を確認する" },
  { id: "done", title: "完了", description: "設定を保存" },
] as const;

export function Example() {
  const [current, setCurrent] = useState(1);

  return (
    <Steps clickable current={current} items={items} onStepClick={setCurrent} />
  );
}`,
        render: () => <StepsInteractiveDemo />,
      },
      {
        id: "statuses",
        title: "明示的なステータスと縦並び",
        description:
          'items[].status に complete / current / error / upcoming を指定し、orientation="vertical" で縦並びにできます。',
        code: `import { Steps } from "@ishibashi/i484-ui";

export function Example() {
  return (
    <Steps
      ariaLabel="入力チェック手順"
      items={[
        { id: "check", title: "入力チェック", description: "完了", status: "complete" },
        { id: "build", title: "ビルド", description: "確認中", status: "current" },
        { id: "test", title: "テスト", description: "失敗を検出", status: "error" },
        { id: "deploy", title: "デプロイ", description: "未着手", status: "upcoming" },
      ]}
      orientation="vertical"
    />
  );
}`,
        render: () => <StepsStatusDemo />,
      },
    ],
    props: [
      {
        name: "items",
        type: "readonly StepItem[]",
        description: "ステップ項目の配列。id / title と任意の description / status を持ちます。",
      },
      {
        name: "current",
        type: "number",
        description:
          '現在のステップの 0 始まりインデックス。省略時は status="current" の項目から導出します。',
      },
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        defaultValue: '"horizontal"',
        description: "ステップの並び方向。",
      },
      {
        name: "clickable",
        type: "boolean",
        defaultValue: "false",
        description: "true にすると各ステップがボタンになり、onStepClick を呼び出せます。",
      },
      {
        name: "onStepClick",
        type: "(index: number) => void",
        description:
          "clickable 時にステップがクリックされたとき、その 0 始まりインデックスで呼ばれます。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: "i18n: ステップ",
        description: "ol 要素の aria-label。省略時は i18n の「ステップ」。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素へ追加するクラス名。",
      },
      {
        name: "items[].id",
        type: "string",
        description: "ステップを識別する値（key に使用）。",
      },
      {
        name: "items[].title",
        type: "ReactNode",
        description: "ステップの見出し。",
      },
      {
        name: "items[].description",
        type: "ReactNode",
        description: "見出しの下に表示する補足説明。",
      },
      {
        name: "items[].status",
        type: '"complete" | "current" | "upcoming" | "error"',
        defaultValue: "current から導出（未指定なら upcoming）",
        description: "item ごとの明示的な状態。指定時は current より優先されます。",
      },
    ],
    a11y: [
      "ol 要素に aria-label（既定は i18n の「ステップ」）が付き、各手順は li で構造化されます。",
      'current が有効な範囲にあるとき、aria-live="polite" の視覚非表示テキストで「ステップ X / Y」が通知されます。',
      '現在のステップの li（および clickable 時のボタン）には aria-current="step" が付与されます。',
      "完了・エラー・番号のインジケーターは aria-hidden です。状態を読み上げで伝えたい場合は title / description に状態を含めてください。",
    ],
    notes: [
      "items[].status を指定した項目は current による自動導出より優先されます。status 未指定かつ current 指定時、index < current は complete、index === current は current、それ以降は upcoming になります。",
      "clickable を true にすると現在のステップも含めすべてのステップがボタンになります。onStepClick を渡さない場合、クリックしても状態は変わりません。",
      "current が範囲外（負数や items.length 以上）の場合、ライブ通知は表示されません。",
    ],
    related: ["tabs", "pagination", "index-rail"],
  },
  {
    slug: "navigation-menu",
    title: "NavigationMenu",
    subtitle: "横・縦のナビゲーションリスト",
    group: "navigation",
    components: ["NavigationMenu"],
    description:
      "リンク（href）とボタン（href なし）を混在できるナビゲーションリストです。value で制御したアクティブ項目、または value 未指定時の items[].active で現在地を表示します。",
    keywords: [
      "ナビゲーション",
      "navigation",
      "NavigationMenu",
      "メニュー",
      "横",
      "縦",
      "href",
      "active",
    ],
    examples: [
      {
        id: "controlled",
        title: "制御された横並びナビゲーション",
        description:
          "value と onValueChange で制御します。href を持つ項目はリンク、持たない項目はボタンとして描画されます。",
        code: `import { useState } from "react";
import { NavigationMenu } from "@ishibashi/i484-ui";

export function Example() {
  const [value, setValue] = useState("overview");

  return (
    <NavigationMenu
      ariaLabel="横並びナビゲーション"
      items={[
        { id: "overview", label: "概要" },
        { id: "tabs", label: "Tabs", href: "#/components/tabs" },
        { id: "accordion", label: "Accordion", href: "#/components/accordion" },
        { id: "steps", label: "Steps", href: "#/components/steps" },
      ]}
      onValueChange={setValue}
      value={value}
    />
  );
}`,
        render: () => <NavigationMenuControlledDemo />,
      },
      {
        id: "vertical",
        title: "縦並びと無効化",
        description:
          'orientation="vertical" で縦並びにし、disabled な項目は選択・フォーカス対象から外れます。',
        code: `import { useState } from "react";
import { NavigationMenu } from "@ishibashi/i484-ui";

export function Example() {
  const [value, setValue] = useState("inbox");

  return (
    <NavigationMenu
      ariaLabel="縦並びナビゲーション"
      items={[
        { id: "inbox", label: "受信箱" },
        { id: "starred", label: "スター付き" },
        { id: "drafts", label: "下書き" },
        { id: "archive", label: "アーカイブ", disabled: true },
      ]}
      onValueChange={setValue}
      orientation="vertical"
      value={value}
    />
  );
}`,
        render: () => <NavigationMenuVerticalDemo />,
      },
    ],
    props: [
      {
        name: "items",
        type: "readonly NavigationMenuItem[]",
        description:
          "ナビゲーション項目の配列。id / label と任意の href / icon / active / disabled を持ちます。",
      },
      {
        name: "value",
        type: "string",
        description: "制御されたアクティブ項目の id。指定時は items[].active より優先されます。",
      },
      {
        name: "onValueChange",
        type: "(id: string) => void",
        description: "項目がクリックされたときにその id で呼ばれます。無効な項目では呼ばれません。",
      },
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        defaultValue: '"horizontal"',
        description: "ナビゲーションの並び方向。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: "i18n: ナビゲーション",
        description: "nav 要素の aria-label。省略時は i18n の「ナビゲーション」。",
      },
      {
        name: "className",
        type: "string",
        description: "nav 要素へ追加するクラス名。",
      },
      {
        name: "items[].id",
        type: "string",
        description: "項目を識別する id。",
      },
      {
        name: "items[].label",
        type: "ReactNode",
        description: "項目に表示するラベル。",
      },
      {
        name: "items[].href",
        type: "string",
        description:
          "指定すると anchor として描画します。安全でないスキームは sanitizeHref で破棄されます。",
      },
      {
        name: "items[].icon",
        type: "ReactNode",
        description: "ラベルの前に表示する装飾アイコン（aria-hidden の span に包まれます）。",
      },
      {
        name: "items[].active",
        type: "boolean",
        defaultValue: "false",
        description: "value 未指定時にアクティブ表示するかどうか。",
      },
      {
        name: "items[].disabled",
        type: "boolean",
        defaultValue: "false",
        description:
          "項目を無効化します。リンクは aria-disabled と tabIndex=-1 になりクリックを抑止、ボタンは disabled になります。",
      },
    ],
    a11y: [
      "nav 要素に aria-label（既定は i18n の「ナビゲーション」）が付き、項目は ul / li で構造化されます。",
      'アクティブな項目には aria-current="page" が付与されます。',
      "href のない項目はネイティブ button、href のある項目は anchor として描画されます。",
      'disabled なリンクは aria-disabled="true" と tabIndex={-1} でフォーカス対象から外れ、クリック時に preventDefault されます。disabled なボタンはネイティブに無効化されます。',
    ],
    notes: [
      'value を指定すると制御モードになります（内部状態なし）。value が "" など項目と一致しない場合、items[].active が true でもアクティブ表示になりません。',
      "value を省略すると各 item の active で表示を決めます。クリック時は onValueChange が呼ばれますが、親が active を更新しない限り表示は変わりません。",
      "href が安全でないスキームの場合、href 属性は破棄されます。それでも href プロップが渡されている項目は anchor として描画されますが、href のない anchor はキーボードフォーカスできないため、操作可能な項目には安全な href か href なしのボタンを使ってください。",
    ],
    related: ["menubar", "tabs", "breadcrumb"],
  },
  {
    slug: "menubar",
    title: "Menubar",
    subtitle: "トップレベルのメニューバー",
    group: "navigation",
    components: ["Menubar"],
    description:
      "トップレベルのトリガーを横に並べ、クリックまたはキーボードでドロップダウンメニューを開くメニューバーです。左右矢印でトリガー間を移動し、開いた状態のまま隣のメニューへ切り替えられます。",
    keywords: [
      "メニューバー",
      "menubar",
      "メニュー",
      "ドロップダウン",
      "矢印キー",
      "shortcut",
      "danger",
    ],
    examples: [
      {
        id: "basic",
        title: "ファイルと編集のメニュー",
        description:
          "menus に id / label / items を渡します。items には label / onSelect / shortcut / disabled / danger を指定できます。",
        code: `import { useState } from "react";
import { Menubar } from "@ishibashi/i484-ui";

export function Example() {
  const [last, setLast] = useState("未選択");

  return (
    <Menubar
      ariaLabel="デモ用メニューバー"
      menus={[
        {
          id: "file",
          label: "ファイル",
          items: [
            { label: "新規作成", shortcut: "⌘N", onSelect: () => setLast("新規作成") },
            { label: "開く", shortcut: "⌘O", onSelect: () => setLast("開く") },
            {
              label: "共有",
              shortcut: "⌘S",
              disabled: true,
              onSelect: () => setLast("共有"),
            },
            {
              label: "削除",
              shortcut: "Del",
              danger: true,
              onSelect: () => setLast("削除"),
            },
          ],
        },
        {
          id: "edit",
          label: "編集",
          items: [
            { label: "元に戻す", shortcut: "⌘Z", onSelect: () => setLast("元に戻す") },
            { label: "やり直す", shortcut: "⇧⌘Z", onSelect: () => setLast("やり直す") },
          ],
        },
      ]}
    />
  );
}`,
        render: () => <MenubarDemo />,
      },
    ],
    props: [
      {
        name: "menus",
        type: "readonly MenubarMenu[]",
        description: "メニュー定義の配列。各メニューは id / label / items を持ちます。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: "i18n: メニューバー",
        description: 'role="menubar" 要素の aria-label。省略時は i18n の「メニューバー」。',
      },
      {
        name: "className",
        type: "string",
        description: "メニューバーへ追加するクラス名。",
      },
      {
        name: "menus[].id",
        type: "string",
        description: "メニューを識別する id（トリガーの key に使用）。",
      },
      {
        name: "menus[].label",
        type: "string",
        description: "トップレベルトリガーに表示するラベル。",
      },
      {
        name: "menus[].items",
        type: "readonly ContextMenuItem[]",
        description: "ドロップダウン内の項目配列。",
      },
      {
        name: "menus[].items[].label",
        type: "string",
        description: "メニュー項目のラベル。",
      },
      {
        name: "menus[].items[].onSelect",
        type: "() => void",
        description: "項目選択時に呼ばれるコールバック。",
      },
      {
        name: "menus[].items[].shortcut",
        type: "string",
        description: "項目右側に表示するショートカット表記（表示のみでキー登録はしません）。",
      },
      {
        name: "menus[].items[].disabled",
        type: "boolean",
        defaultValue: "false",
        description: "項目を無効化し、フォーカスと選択の対象から外します。",
      },
      {
        name: "menus[].items[].danger",
        type: "boolean",
        defaultValue: "false",
        description: "削除などの危険な操作として danger の見た目にします。",
      },
    ],
    a11y: [
      'ルートは role="menubar" を持ち、トリガーは role="menuitem"、aria-haspopup="menu"、aria-expanded、aria-controls で状態を伝えます。',
      "トリガーにフォーカスがあるとき、左右矢印キーで隣のトリガーへ移動します（循環）。メニューが開いていれば移動先のメニューも開きます。",
      "ArrowDown または Enter / Space で開閉し、開いたポップアップではフォーカスが最初の有効な項目に移ります。",
      "ポップアップ内では上下矢印・Home / End で項目移動、Enter / Space で選択、Escape で閉じてトリガーへフォーカスを戻します。Tab で閉じる場合はフォーカスを戻しません。",
      "無効な項目は disabled かつ aria-disabled となり、フォーカス対象から外れます。",
    ],
    notes: [
      "Menubar は開閉状態を制御するプロップを持ちません。開閉は内部状態で管理されます。",
      "ポップアップは document.body へ portal され、fixed 配置で viewport 内に収まるよう水平位置が調整されます。",
      "項目の shortcut は見た目上のヒントであり、グローバルなキーボードショートカットは登録されません。",
      "メニュー外のポインター押下で閉じます。",
    ],
    related: ["menu", "context-menu", "navigation-menu"],
  },
  {
    slug: "context-menu",
    title: "ContextMenu",
    subtitle: "右クリックで開くコンテキストメニュー",
    group: "navigation",
    components: ["ContextMenu"],
    description:
      "任意の領域を右クリック、またはフォーカスして ContextMenu キー / Shift+F10 で開けるコンテキストメニューです。ポップアップはポインター位置に表示され、キーボード操作とフォーカス復帰を備えます。",
    keywords: [
      "コンテキストメニュー",
      "context menu",
      "ContextMenu",
      "右クリック",
      "Shift+F10",
      "menu",
    ],
    examples: [
      {
        id: "basic",
        title: "右クリック領域とメニュー",
        description:
          "children が右クリック領域になります。項目の onSelect は選択後にフォーカスを領域へ戻します。",
        code: `import { useState } from "react";
import { ContextMenu } from "@ishibashi/i484-ui";

export function Example() {
  const [last, setLast] = useState("未選択");

  return (
    <ContextMenu
      items={[
        { label: "コピー", shortcut: "⌘C", onSelect: () => setLast("コピー") },
        { label: "名前を変更", onSelect: () => setLast("名前を変更") },
        { label: "共有", shortcut: "⌘U", disabled: true, onSelect: () => setLast("共有") },
        { label: "削除", shortcut: "Del", danger: true, onSelect: () => setLast("削除") },
      ]}
    >
      <div>
        <strong>右クリックでメニューを開く</strong>
        <p>フォーカスして ContextMenu キー / Shift+F10 でも開けます。</p>
      </div>
    </ContextMenu>
  );
}`,
        render: () => <ContextMenuDemo />,
      },
      {
        id: "input-area",
        title: "入力欄を含む領域と ariaLabel",
        description:
          "入力欄内では ContextMenu キー / Shift+F10 によるキーボード開閉は無視されますが、右クリックではメニューを開けます。",
        code: `import { useState } from "react";
import { ContextMenu } from "@ishibashi/i484-ui";

export function Example() {
  const [last, setLast] = useState("未選択");

  return (
    <ContextMenu
      ariaLabel="テキスト編集メニュー"
      items={[
        { label: "切り取り", shortcut: "⌘X", onSelect: () => setLast("切り取り") },
        { label: "コピー", shortcut: "⌘C", onSelect: () => setLast("コピー") },
        { label: "貼り付け", shortcut: "⌘V", onSelect: () => setLast("貼り付け") },
      ]}
    >
      <div>
        <label htmlFor="context-menu-demo-input">
          右クリックするか、入力欄の外で ContextMenu / Shift+F10
        </label>
        <input id="context-menu-demo-input" defaultValue="選択して右クリック" />
      </div>
    </ContextMenu>
  );
}`,
        render: () => <ContextMenuInputDemo />,
      },
    ],
    props: [
      {
        name: "items",
        type: "readonly ContextMenuItem[]",
        description:
          "メニュー項目の配列。label / onSelect と任意の shortcut / disabled / danger を持ちます。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "右クリック領域として fieldset 内に描画する内容。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: "i18n: 右クリックでメニューを開く領域 / コンテキストメニュー",
        description:
          "領域とポップアップに使う aria-label。領域は「右クリックでメニューを開く領域」、ポップアップは「コンテキストメニュー」が既定です。",
      },
      {
        name: "className",
        type: "string",
        description: "ラッパーの fieldset へ追加するクラス名。",
      },
      {
        name: "items[].label",
        type: "string",
        description: "メニュー項目のラベル。",
      },
      {
        name: "items[].onSelect",
        type: "() => void",
        description: "項目選択時に呼ばれるコールバック。",
      },
      {
        name: "items[].shortcut",
        type: "string",
        description: "項目右側に表示するショートカット表記（aria-hidden の表示のみ）。",
      },
      {
        name: "items[].disabled",
        type: "boolean",
        defaultValue: "false",
        description: "項目を無効化し、フォーカスと選択の対象から外します。",
      },
      {
        name: "items[].danger",
        type: "boolean",
        defaultValue: "false",
        description: "危険な操作として danger の見た目にします。",
      },
    ],
    a11y: [
      "ラッパーは focusable な fieldset（tabIndex=0）で、aria-label により「右クリックでメニューを開く領域」と名前が付きます。",
      "右クリック（contextmenu イベント）に加え、フォーカス中に ContextMenu キーまたは Shift+F10 でメニューを開けます。",
      'ポップアップは role="menu"、項目は role="menuitem" のボタンで、開くと最初の有効な項目へフォーカスします。',
      "ポップアップ内では上下矢印・Home / End で項目移動、Enter / Space で選択、Escape で閉じて領域へフォーカスを戻します。Tab で閉じる場合はフォーカスを戻しません。",
      "disabled な項目は disabled かつ aria-disabled となり、矢印キーの移動先からも除外されます。",
    ],
    notes: [
      "入力要素（INPUT / TEXTAREA / SELECT / contentEditable）にフォーカスがある間は、ContextMenu キー / Shift+F10 による開閉は無視されます。右クリックでは開けます。",
      "キーボードで開いた場合は領域の左上付近（矩形の left+8 / top+8）に表示され、右クリック時はポインター位置に表示されて viewport 内にクランプされます。",
      "開閉状態を制御する open プロップはありません。メニュー外のポインター押下で閉じます。",
      "項目の shortcut は表示のみで、キーボードショートカットの登録は行いません。",
    ],
    related: ["menu", "menubar", "navigation-menu"],
  },
  {
    slug: "menu",
    title: "Menu",
    subtitle: "ドロップダウンメニュー",
    group: "navigation",
    components: ["Menu"],
    description:
      "トリガー要素からドロップダウンメニューを開く Base UI ベースのメニューです。ホバー中の項目には浮遊するハイライト背景がすーっと移動し、制御・非制御のどちらでも使えます。",
    keywords: ["メニュー", "menu", "Menu", "ドロップダウン", "onSelect", "open", "align", "side"],
    examples: [
      {
        id: "uncontrolled",
        title: "非制御のドロップダウン",
        description:
          "trigger に単一の React 要素を渡します。items には label / onSelect / shortcut / disabled / danger を指定できます。",
        code: `import { useState } from "react";
import { Button, Menu } from "@ishibashi/i484-ui";

export function Example() {
  const [last, setLast] = useState("未選択");

  return (
    <Menu
      items={[
        { label: "編集", shortcut: "⌘E", onSelect: () => setLast("編集") },
        { label: "複製", shortcut: "⌘D", onSelect: () => setLast("複製") },
        { label: "共有", disabled: true, onSelect: () => setLast("共有") },
        { label: "削除", danger: true, onSelect: () => setLast("削除") },
      ]}
      trigger={<Button variant="secondary">操作メニュー</Button>}
    />
  );
}`,
        render: () => <MenuDemo />,
      },
      {
        id: "controlled",
        title: "制御された開閉と配置",
        description:
          "open と onOpenChange で開閉を制御し、align / side でポップアップの配置を指定します。",
        code: `import { useState } from "react";
import { Button, Menu } from "@ishibashi/i484-ui";

export function Example() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <Menu
        align="end"
        items={[
          { label: "複製", onSelect: () => console.log("複製") },
          { label: "アーカイブ", onSelect: () => console.log("アーカイブ") },
          { label: "削除", danger: true, onSelect: () => console.log("削除") },
        ]}
        onOpenChange={setOpen}
        open={open}
        side="bottom"
        trigger={<Button variant="primary">開閉制御メニュー</Button>}
      />
      <Button onClick={() => setOpen((value) => !value)} size="sm" variant="soft">
        外部から{open ? "閉じる" : "開く"}
      </Button>
      <p>open: {String(open)}</p>
    </div>
  );
}`,
        render: () => <MenuControlledDemo />,
      },
    ],
    props: [
      {
        name: "items",
        type: "MenuItemDef[]",
        description:
          "メニュー項目の配列。label / onSelect と任意の shortcut / disabled / danger を持ちます。",
      },
      {
        name: "trigger",
        type: "ReactElement",
        description:
          "メニューを開閉するトリガー要素。Base UI の Trigger に render され、単一の React 要素を渡します。",
      },
      {
        name: "open",
        type: "boolean",
        description: "制御された開閉状態。指定時は onOpenChange と併用します。",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "開閉状態が変化するときに呼ばれます。",
      },
      {
        name: "align",
        type: '"start" | "center" | "end"',
        defaultValue: '"start"',
        description: "トリガーに対するポップアップの水平揃え。",
      },
      {
        name: "side",
        type: '"top" | "bottom" | "left" | "right"',
        description: "ポップアップを表示する方向。",
      },
      {
        name: "className",
        type: "string",
        description: "ポップアップ（BaseMenu.Popup）へ追加するクラス名。",
      },
      {
        name: "items[].label",
        type: "string",
        description: "メニュー項目のラベル。",
      },
      {
        name: "items[].onSelect",
        type: "() => void",
        description: "項目選択時に呼ばれるコールバック。",
      },
      {
        name: "items[].shortcut",
        type: "string",
        description: "項目右側に表示するショートカット表記（表示のみ）。",
      },
      {
        name: "items[].disabled",
        type: "boolean",
        defaultValue: "false",
        description: "項目を無効化します。",
      },
      {
        name: "items[].danger",
        type: "boolean",
        defaultValue: "false",
        description: "危険な操作として danger の見た目にします。",
      },
    ],
    a11y: [
      'Base UI の Menu により、トリガーには aria-haspopup="menu" と aria-expanded が設定され、ポップアップは role="menu"、項目は role="menuitem" になります。',
      "トリガーをクリックするか、ArrowDown / Enter / Space で開き、ポップアップでは上下矢印・Home / End で項目移動、Enter / Space で選択、Escape で閉じてトリガーへフォーカスを戻します。",
      "無効な項目は選択・フォーカス対象から外れます。",
      "ホバーハイライトの背景は aria-hidden の装飾要素です。",
    ],
    notes: [
      "open を渡すと制御モード、省略すると Base UI が内部状態で非制御に管理します。",
      "trigger は Base UI の render プロップに渡されるため、onClick / aria-* / ref を受け取れる単一の React 要素にしてください。ライブラリの Button はそのまま利用できます。",
      "項目の shortcut は表示のみで、グローバルなキーボードショートカットは登録されません。",
      "ポップアップは Base UI の Portal 経由で document.body に描画されます。",
    ],
    related: ["context-menu", "menubar", "navigation-menu"],
  },
];
