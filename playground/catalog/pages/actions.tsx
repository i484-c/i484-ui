import { useEffect, useRef, useState } from "react";

import { BackTop } from "../../../src/components/back-top.tsx";
import {
  Button,
  IconButton,
  PororonLoader,
  StatusButton,
} from "../../../src/components/button.tsx";
import type { StatusButtonState } from "../../../src/components/button.tsx";
import { CopyButton } from "../../../src/components/copy-button.tsx";
import { Result } from "../../../src/components/result.tsx";
import { SegmentedControl } from "../../../src/components/segmented-control.tsx";
import type { SegmentedControlOption } from "../../../src/components/segmented-control.tsx";
import { ToggleGroup } from "../../../src/components/toggle-group.tsx";
import type { ToggleGroupOption } from "../../../src/components/toggle-group.tsx";
import type { CatalogPage } from "../types.ts";
import { DemoCol, DemoGrid, DemoRow } from "../ui.tsx";

function PlusIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 16 16" width="16">
      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 16 16" width="16">
      <path
        d="M3.5 3.5l9 9M12.5 3.5l-9 9"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function ReloadIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 16 16" width="16">
      <path
        d="M13 8a5 5 0 1 1-1.6-3.7M13 3.2V6h-2.8"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function StatusButtonDemo() {
  const [status, setStatus] = useState<StatusButtonState>("idle");
  const timersRef = useRef<number[]>([]);

  useEffect(
    () => () => {
      for (const timer of timersRef.current) {
        window.clearTimeout(timer);
      }
    },
    [],
  );

  function start() {
    if (status !== "idle") {
      return;
    }
    setStatus("loading");
    const doneTimer = window.setTimeout(() => {
      setStatus("done");
      const resetTimer = window.setTimeout(() => {
        setStatus("idle");
      }, 1800);
      timersRef.current.push(resetTimer);
    }, 1200);
    timersRef.current.push(doneTimer);
  }

  return (
    <DemoRow>
      <StatusButton
        doneLabel="保存しました"
        idleLabel="保存する"
        loadingLabel="保存中..."
        onClick={start}
        status={status}
      />
      <span style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
        状態: {status}（1.2 秒後に完了、1.8 秒後に idle へ戻ります）
      </span>
    </DemoRow>
  );
}

function CopyButtonDemo() {
  const [copied, setCopied] = useState<string | null>(null);
  return (
    <DemoRow>
      <CopyButton
        copiedLabel="コピーしました"
        label="インストールコマンドをコピー"
        onCopied={setCopied}
        value="pnpm add @ishibashi/i484-ui"
      />
      <span style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
        {copied ?? "まだコピーされていません"}
      </span>
    </DemoRow>
  );
}

type ViewMode = "list" | "grid" | "table" | "compare";

const VIEW_OPTIONS: readonly SegmentedControlOption<ViewMode>[] = [
  { label: "リスト", value: "list" },
  { label: "グリッド", value: "grid", badge: 12 },
  { label: "テーブル", value: "table" },
  { label: "比較", value: "compare", disabled: true },
];

function SegmentedControlDemo() {
  const [view, setView] = useState<ViewMode>("list");
  return (
    <DemoCol>
      <SegmentedControl
        ariaLabel="表示形式"
        onValueChange={setView}
        options={VIEW_OPTIONS}
        value={view}
      />
      <span style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
        選択中: {view}（矢印キーで選択とフォーカスが移動します）
      </span>
    </DemoCol>
  );
}

type RangeMode = "day" | "week" | "month";

const RANGE_OPTIONS: readonly SegmentedControlOption<RangeMode>[] = [
  { label: "日", value: "day" },
  { label: "週", value: "week" },
  { label: "月", value: "month" },
];

function SegmentedControlFullWidthDemo() {
  const [range, setRange] = useState<RangeMode>("week");
  return (
    <div style={{ width: "100%" }}>
      <SegmentedControl
        accent="fukamidori"
        ariaLabel="集計期間"
        fullWidth
        onValueChange={setRange}
        options={RANGE_OPTIONS}
        size="md"
        value={range}
      />
    </div>
  );
}

const TAG_OPTIONS: ToggleGroupOption[] = [
  { label: "デザイン", value: "design" },
  { label: "実装", value: "code" },
  { label: "検証", value: "qa" },
  { label: "アーカイブ", value: "archive", disabled: true },
];

function ToggleGroupMultiDemo() {
  const [selected, setSelected] = useState<string[]>(["design", "code"]);
  return (
    <DemoCol>
      <ToggleGroup
        ariaLabel="担当工程"
        multiple
        onValueChange={setSelected}
        options={TAG_OPTIONS}
        value={selected}
      />
      <span style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
        選択中: {selected.length > 0 ? selected.join(", ") : "なし"}
      </span>
    </DemoCol>
  );
}

const SORT_OPTIONS: ToggleGroupOption[] = [
  { label: "新着順", value: "new" },
  { label: "人気順", value: "popular" },
  { label: "名前順", value: "name" },
];

function ToggleGroupFormDemo() {
  const [sort, setSort] = useState<string[]>(["new"]);
  const [submitted, setSubmitted] = useState("");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSubmitted(data.getAll("sort").join(", "));
      }}
      style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}
    >
      <ToggleGroup
        ariaLabel="並び順"
        name="sort"
        onValueChange={setSort}
        options={SORT_OPTIONS}
        value={sort}
      />
      <Button size="sm" type="submit">
        送信を確認
      </Button>
      <span style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
        選択中: {sort[0] ?? "なし"}
        {submitted ? ` / FormData: sort=${submitted}` : ""}
      </span>
    </form>
  );
}

function BackTopDemo() {
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const [clicks, setClicks] = useState(0);
  return (
    <DemoCol>
      <div
        style={{
          position: "relative",
          width: "100%",
          overflow: "hidden",
          transform: "translateZ(0)",
          border: "1px solid var(--i484-stock-line-sub)",
          borderRadius: "var(--i484-radius-card)",
        }}
      >
        <section
          aria-label="スクロール可能なデモ領域"
          ref={setContainer}
          style={{
            maxHeight: 180,
            overflowY: "auto",
            padding: 16,
            background: "var(--i484-grain)",
          }}
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container lets keyboard users scroll the demo with arrow keys
          tabIndex={0}
        >
          {Array.from({ length: 10 }, (_, index) => (
            <p
              key={index}
              style={{
                margin: index === 0 ? "0 0 10px" : "10px 0",
                fontSize: "0.8125rem",
                color: "var(--i484-muted)",
              }}
            >
              行 {index + 1}: 80px 以上スクロールすると右下にボタンが現れます。
            </p>
          ))}
        </section>
        <BackTop
          onClick={() => setClicks((count) => count + 1)}
          scrollContainer={container}
          threshold={80}
        >
          先頭へ
        </BackTop>
      </div>
      <span style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
        クリック回数: {clicks}（プレビュー内では transform で固定配置を閉じ込めています）
      </span>
    </DemoCol>
  );
}

export const actionsPages: CatalogPage[] = [
  {
    slug: "button",
    title: "Button",
    subtitle: "操作ボタン",
    group: "actions",
    description:
      "有粒・無面の操作文法に沿った 5 種類のバリアントと 3 サイズを持つ基本のアクションボタンです。",
    components: ["Button"],
    keywords: [
      "button",
      "ボタン",
      "action",
      "variant",
      "primary",
      "secondary",
      "soft",
      "ghost",
      "danger",
      "size",
      "disabled",
    ],
    examples: [
      {
        id: "variants",
        title: "5 つのバリアント",
        description: "実行・取り消し・破壊的操作など、意味に応じて見た目を選びます。",
        code: `<DemoRow>
  <Button variant="primary">保存する</Button>
  <Button variant="secondary">キャンセル</Button>
  <Button variant="soft">元に戻す</Button>
  <Button variant="ghost">閉じる</Button>
  <Button variant="danger">削除する</Button>
</DemoRow>`,
        render: () => (
          <DemoRow>
            <Button variant="primary">保存する</Button>
            <Button variant="secondary">キャンセル</Button>
            <Button variant="soft">元に戻す</Button>
            <Button variant="ghost">閉じる</Button>
            <Button variant="danger">削除する</Button>
          </DemoRow>
        ),
      },
      {
        id: "sizes",
        title: "サイズ",
        description: "sm / md / lg の 3 段階。既定は md です。",
        code: `<DemoRow>
  <Button size="sm">Small</Button>
  <Button size="md">Medium</Button>
  <Button size="lg">Large</Button>
</DemoRow>`,
        render: () => (
          <DemoRow>
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </DemoRow>
        ),
      },
      {
        id: "disabled",
        title: "無効状態とローディング",
        description:
          "Button 自体に loading プロパティはありません。処理中は disabled と PororonLoader を組み合わせるか、StatusButton を使います。",
        code: `<DemoRow>
  <Button disabled>無効なボタン</Button>
  <Button aria-busy="true" disabled>
    <PororonLoader size="sm" />
    処理中...
  </Button>
</DemoRow>`,
        render: () => (
          <DemoRow>
            <Button disabled>無効なボタン</Button>
            <Button aria-busy="true" disabled>
              <PororonLoader size="sm" />
              処理中...
            </Button>
          </DemoRow>
        ),
      },
    ],
    props: [
      {
        name: "variant",
        type: '"primary" | "secondary" | "soft" | "ghost" | "danger" | "ink-wipe"',
        defaultValue: '"secondary"',
        description: "見た目のバリアント。ink-wipe は primary の別名（後方互換）。",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        defaultValue: '"md"',
        description: "高さと文字サイズ。",
      },
      {
        name: "type",
        type: '"button" | "submit" | "reset"',
        defaultValue: '"button"',
        description: "ネイティブ button の type。フォーム送信時は submit を指定します。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "無効化。押下不可になり、不透明度が下がります。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "ボタンのラベル内容。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
      {
        name: "...props",
        type: "ButtonHTMLAttributes<HTMLButtonElement>",
        description: "onClick・aria-*・data-* などネイティブ属性をそのまま転送します。",
      },
    ],
    a11y: [
      "ネイティブの <button> を描画するため、Enter / Space で実行できます。",
      "フォーカスリングは 2px のアクセントアウトラインで表示されます。",
      "アイコンのみのボタンは Button ではなく IconButton を使い、必須の aria-label を指定してください。",
      '読み込み中は disabled に加えて aria-busy="true" を指定すると状態が伝わります。',
    ],
    notes: [
      "primary / secondary / danger は有粒（輪郭線 + control shadow）、ghost は無面、soft は凹み（well）表現です。",
      "ink-wipe は後方互換のための別名で、内部で primary として描画されます。",
    ],
    related: ["icon-button", "status-button", "copy-button"],
  },
  {
    slug: "icon-button",
    title: "IconButton",
    subtitle: "アイコンボタン",
    group: "actions",
    description:
      "アイコンだけを表示する正方形のボタンです。aria-label が必須で、Button と同じバリアントとサイズを持ちます。",
    components: ["IconButton"],
    keywords: ["icon button", "アイコン", "icon-only", "aria-label", "square", "action"],
    examples: [
      {
        id: "variants",
        title: "バリアント",
        description:
          "primary / secondary / soft / ghost / danger を指定できます（ink-wipe は除く）。",
        code: `<DemoRow>
  <IconButton aria-label="追加" variant="primary"><PlusIcon /></IconButton>
  <IconButton aria-label="閉じる"><CloseIcon /></IconButton>
  <IconButton aria-label="再読み込み" variant="soft"><ReloadIcon /></IconButton>
  <IconButton aria-label="閉じる" variant="ghost"><CloseIcon /></IconButton>
  <IconButton aria-label="削除" variant="danger"><CloseIcon /></IconButton>
</DemoRow>`,
        render: () => (
          <DemoRow>
            <IconButton aria-label="追加" variant="primary">
              <PlusIcon />
            </IconButton>
            <IconButton aria-label="閉じる">
              <CloseIcon />
            </IconButton>
            <IconButton aria-label="再読み込み" variant="soft">
              <ReloadIcon />
            </IconButton>
            <IconButton aria-label="閉じる" variant="ghost">
              <CloseIcon />
            </IconButton>
            <IconButton aria-label="削除" variant="danger">
              <CloseIcon />
            </IconButton>
          </DemoRow>
        ),
      },
      {
        id: "sizes",
        title: "サイズと無効状態",
        description: "sm / md / lg は正方形の一辺が変わります。",
        code: `<DemoRow>
  <IconButton aria-label="追加 (sm)" size="sm"><PlusIcon /></IconButton>
  <IconButton aria-label="追加 (md)" size="md"><PlusIcon /></IconButton>
  <IconButton aria-label="追加 (lg)" size="lg"><PlusIcon /></IconButton>
  <IconButton aria-label="追加 (disabled)" disabled><PlusIcon /></IconButton>
</DemoRow>`,
        render: () => (
          <DemoRow>
            <IconButton aria-label="追加 (sm)" size="sm">
              <PlusIcon />
            </IconButton>
            <IconButton aria-label="追加 (md)" size="md">
              <PlusIcon />
            </IconButton>
            <IconButton aria-label="追加 (lg)" size="lg">
              <PlusIcon />
            </IconButton>
            <IconButton aria-label="追加 (disabled)" disabled>
              <PlusIcon />
            </IconButton>
          </DemoRow>
        ),
      },
    ],
    props: [
      {
        name: "aria-label",
        type: "string",
        description: "必須。アイコンが表す操作を伝えるアクセシブル名。",
      },
      {
        name: "variant",
        type: 'Exclude<ButtonVariant, "ink-wipe">',
        defaultValue: '"secondary"',
        description: "見た目のバリアント。",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        defaultValue: '"md"',
        description: "ボタンの一辺のサイズ。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: 'アイコン要素。装飾アイコンには aria-hidden="true" を付けます。',
      },
      {
        name: "type",
        type: '"button" | "submit" | "reset"',
        defaultValue: '"button"',
        description: "ネイティブ button の type。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "無効化。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
      {
        name: "...props",
        type: "ButtonHTMLAttributes<HTMLButtonElement>",
        description: "onClick・aria-* などネイティブ属性を転送します。",
      },
    ],
    a11y: [
      "aria-label は必須です。アイコンだけでは操作の意味が伝わらないため、必ず指定してください。",
      'アイコン SVG には aria-hidden="true" を付け、ボタンのアクセシブル名は aria-label に委ねます。',
      "フォーカスリングとキーボード操作は Button と共通です。",
    ],
    related: ["button", "status-button"],
  },
  {
    slug: "status-button",
    title: "StatusButton",
    subtitle: "状態遷移ボタン",
    group: "actions",
    description:
      "idle → loading → done の状態を持つ、幅固定のアクションボタンです。最も広いラベル幅に固定されるため、処理中のレイアウト崩れを防ぎます。",
    components: ["StatusButton"],
    keywords: ["status", "loading", "done", "状態", "処理中", "完了", "保存", "async"],
    examples: [
      {
        id: "simulation",
        title: "idle → loading → done のシミュレーション",
        description:
          "クリックすると 1.2 秒のローディング後に完了へ切り替わり、1.8 秒後に idle へ戻ります。",
        code: `function StatusButtonDemo() {
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  function start() {
    if (status !== "idle") {
      return;
    }
    setStatus("loading");
    window.setTimeout(() => setStatus("done"), 1200);
    window.setTimeout(() => setStatus("idle"), 3000);
  }

  return (
    <StatusButton
      status={status}
      idleLabel="保存する"
      loadingLabel="保存中..."
      doneLabel="保存しました"
      onClick={start}
    />
  );
}`,
        render: () => <StatusButtonDemo />,
      },
      {
        id: "states",
        title: "状態の見た目",
        description: 'loading 中は自動的に無効化され、aria-busy="true" が付与されます。',
        code: `<DemoRow>
  <StatusButton status="idle" idleLabel="送信する" />
  <StatusButton status="loading" idleLabel="送信する" loadingLabel="送信中..." />
  <StatusButton status="done" idleLabel="送信する" doneLabel="送信しました" />
</DemoRow>`,
        render: () => (
          <DemoRow>
            <StatusButton status="idle" idleLabel="送信する" />
            <StatusButton status="loading" idleLabel="送信する" loadingLabel="送信中..." />
            <StatusButton status="done" idleLabel="送信する" doneLabel="送信しました" />
          </DemoRow>
        ),
      },
    ],
    props: [
      {
        name: "status",
        type: '"idle" | "loading" | "done"',
        description: "必須。ボタンの状態。loading 中は自動で disabled になります。",
      },
      {
        name: "idleLabel",
        type: "ReactNode",
        description: "必須。待機状態のラベル。",
      },
      {
        name: "loadingLabel",
        type: "ReactNode",
        defaultValue: '"処理中..."',
        description: "読み込み中のラベル。省略時は i18n の loading メッセージ。",
      },
      {
        name: "doneLabel",
        type: "ReactNode",
        defaultValue: '"完了"',
        description: "完了状態のラベル。省略時は i18n の done メッセージ。",
      },
      {
        name: "variant",
        type: 'Exclude<ButtonVariant, "ink-wipe">',
        defaultValue: '"primary"',
        description: "ボタンの見た目。",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        defaultValue: '"md"',
        description: "ボタンの高さと文字サイズ。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "無効化。loading 中は常に無効になります。",
      },
      {
        name: "onClick",
        type: "MouseEventHandler<HTMLButtonElement>",
        description: "クリックハンドラ。状態遷移は呼び出し側で制御します。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
      {
        name: "...props",
        type: 'Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">',
        description: "ネイティブ属性を転送します。aria-busy は loading 時に true になります。",
      },
    ],
    a11y: [
      'loading 中は disabled と aria-busy="true" が自動で付与され、二重送信を防ぎます。',
      "idle / loading / done の幅は隠しシザーで最も広いラベルに固定されるため、状態変化でボタン幅が揺れません。",
      "done のチェックアイコンは aria-hidden で、ラベル文字列が状態を伝えます。",
      "既定ラベルは i18n 辞書の loading / done を参照し、loadingLabel・doneLabel で上書きできます。",
    ],
    notes: [
      "状態遷移（タイマーや API 呼び出し）は利用側で管理し、status を切り替えてください。",
      "done 状態では成功色の背景（--i484-success）に切り替わります。",
    ],
    related: ["button", "pororon-loader", "copy-button"],
  },
  {
    slug: "copy-button",
    title: "CopyButton",
    subtitle: "コピーボタン",
    group: "actions",
    description:
      "クリップボードへ文字列をコピーし、チェックアイコンとラベル変化でフィードバックするボタンです。",
    components: ["CopyButton"],
    keywords: ["copy", "clipboard", "コピー", "クリップボード", "feedback"],
    examples: [
      {
        id: "basic",
        title: "基本的な使い方",
        description: "onCopied でコピーされた値を通知できます。",
        code: `function CopyDemo() {
  const [copied, setCopied] = useState<string | null>(null);
  return (
    <DemoRow>
      <CopyButton
        value="pnpm add @ishibashi/i484-ui"
        label="インストールコマンドをコピー"
        copiedLabel="コピーしました"
        onCopied={setCopied}
      />
      <span>{copied ?? "まだコピーされていません"}</span>
    </DemoRow>
  );
}`,
        render: () => <CopyButtonDemo />,
      },
      {
        id: "sizes",
        title: "サイズとカスタムラベル",
        description: "size は sm / md / lg に対応します。既定は sm です。",
        code: `<DemoRow>
  <CopyButton size="sm" value="sm" />
  <CopyButton size="md" label="コピー (md)" value="md" />
  <CopyButton size="lg" label="コピー (lg)" copiedLabel="完了" value="lg" />
</DemoRow>`,
        render: () => (
          <DemoRow>
            <CopyButton size="sm" value="sm" />
            <CopyButton size="md" label="コピー (md)" value="md" />
            <CopyButton size="lg" label="コピー (lg)" copiedLabel="完了" value="lg" />
          </DemoRow>
        ),
      },
    ],
    props: [
      {
        name: "value",
        type: "string",
        description: "必須。クリップボードへ書き込む文字列。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: '"コピー"',
        description: "通常時のボタンラベル。省略時は i18n の copy メッセージ。",
      },
      {
        name: "copiedLabel",
        type: "string",
        defaultValue: '"コピー済み"',
        description: "コピー後のラベル。省略時は i18n の copied メッセージ。",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        defaultValue: '"sm"',
        description: "ボタンサイズ。",
      },
      {
        name: "onCopied",
        type: "(value: string) => void",
        description: "コピー処理後にコピーした値で呼ばれます。",
      },
    ],
    a11y: [
      "ラベル文字列が「コピー」→「コピー済み」に切り替わるため、状態変化が視覚・読み上げの両方に伝わります。",
      "フォーカスはボタンに保持され、キーボードからそのまま再実行できます。",
      "コピー後のチェックアイコンは aria-hidden です。",
    ],
    notes: [
      "navigator.clipboard が使えない環境ではエラーを握りつぶし、UI 上はコピー済み表示になります。",
      "className は受け付けません。ボタンの外観は label / copiedLabel / size で調整します。",
    ],
    related: ["button", "status-button"],
  },
  {
    slug: "pororon-loader",
    title: "PororonLoader",
    subtitle: "ローディングインジケーター",
    group: "actions",
    description:
      "回転スピナーの代わりに 3 粒の立方体がポロロンと連鎖するローディング表示です。label を渡すと output 要素として読み上げ対象になります。",
    components: ["PororonLoader"],
    keywords: ["loader", "loading", "spinner", "ローダー", "読み込み中", "ポロロン", "output"],
    examples: [
      {
        id: "sizes",
        title: "サイズとラベル",
        description:
          "label を指定すると <output aria-label> として描画されます。ラベルは視覚的には表示されません。",
        code: `<DemoRow>
  <PororonLoader size="sm" label="読み込み中 (sm)" />
  <PororonLoader size="md" label="読み込み中 (md)" />
  <PororonLoader size="lg" label="読み込み中 (lg)" />
</DemoRow>`,
        render: () => (
          <DemoRow>
            {(["sm", "md", "lg"] as const).map((size) => (
              <DemoCol key={size} style={{ width: "auto", alignItems: "center", gap: 6 }}>
                <PororonLoader label={`読み込み中 (${size})`} size={size} />
                <span style={{ fontSize: "0.6875rem", color: "var(--i484-muted)" }}>{size}</span>
              </DemoCol>
            ))}
          </DemoRow>
        ),
      },
      {
        id: "decorative",
        title: "装飾用（label なし）",
        description:
          'label を省略すると aria-hidden="true" の span になり、隣のテキストで状態を伝えます。',
        code: `<DemoRow>
  <PororonLoader />
  <span>読み込み中...</span>
</DemoRow>`,
        render: () => (
          <DemoRow>
            <PororonLoader />
            <span style={{ fontSize: "0.8125rem", color: "var(--i484-muted)" }}>読み込み中...</span>
          </DemoRow>
        ),
      },
    ],
    props: [
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        defaultValue: '"md"',
        description: "3 粒のスケール。",
      },
      {
        name: "label",
        type: "string",
        description:
          "指定すると <output aria-label={label}> として描画されます。省略時は aria-hidden の装飾要素です。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
    ],
    a11y: [
      'label なしの場合は aria-hidden="true" になり、スクリーンリーダーには隣接テキストだけが伝わります。',
      "label ありの場合は <output> 要素に aria-label が付与されます。",
      "prefers-reduced-motion: reduce では粒のアニメーションが停止します。",
    ],
    notes: [
      "回転スピナーは使わず、3 粒が 0→1→2 の順に跳ねるポロロン語彙で表現します。",
      "label は aria-label であり、可視テキストではありません。必要なら隣にテキストを置いてください。",
    ],
    related: ["status-button", "button"],
  },
  {
    slug: "segmented-control",
    title: "SegmentedControl",
    subtitle: "セグメント選択",
    group: "actions",
    description:
      "凹んだトラック上で 1 つを選ぶ制御コンポーネントです。選択中の粒がぷるんと移動し、矢印キーで選択とフォーカスを移動できます。",
    components: ["SegmentedControl"],
    keywords: [
      "segmented",
      "control",
      "toggle",
      "tab",
      "セグメント",
      "選択",
      "キーボード",
      "arrow",
    ],
    examples: [
      {
        id: "controlled",
        title: "制御状態とキーボード操作",
        description:
          "value と onValueChange で制御します。フォーカスは選択項目にのみ乗り、矢印キー（左右上下）で選択が移動します。",
        code: `function ViewSwitch() {
  const [view, setView] = useState("list");
  return (
    <SegmentedControl
      ariaLabel="表示形式"
      value={view}
      onValueChange={setView}
      options={[
        { label: "リスト", value: "list" },
        { label: "グリッド", value: "grid", badge: 12 },
        { label: "テーブル", value: "table" },
        { label: "比較", value: "compare", disabled: true },
      ]}
    />
  );
}`,
        render: () => <SegmentedControlDemo />,
      },
      {
        id: "full-width",
        title: "md サイズ・全幅・アクセント",
        description:
          "fullWidth で親幅いっぱいに広げ、accent でこのコントロールだけ色を変えられます。",
        code: `<SegmentedControl
  ariaLabel="集計期間"
  value={range}
  onValueChange={setRange}
  options={[
    { label: "日", value: "day" },
    { label: "週", value: "week" },
    { label: "月", value: "month" },
  ]}
  size="md"
  fullWidth
  accent="fukamidori"
/>`,
        render: () => <SegmentedControlFullWidthDemo />,
      },
    ],
    props: [
      {
        name: "options",
        type: "readonly SegmentedControlOption<T>[]",
        description: "必須。{ value, label, icon?, badge?, disabled? } の配列。",
      },
      {
        name: "value",
        type: "T extends string",
        description: "必須。選択中の値（制御コンポーネント）。",
      },
      {
        name: "onValueChange",
        type: "(value: T) => void",
        description: "必須。クリックまたは矢印キーで選択が変わったときに呼ばれます。",
      },
      {
        name: "size",
        type: '"sm" | "md"',
        defaultValue: '"sm"',
        description: "高さと文字サイズ。",
      },
      {
        name: "fullWidth",
        type: "boolean",
        defaultValue: "false",
        description: "親幅いっぱいに広げます。",
      },
      {
        name: "accent",
        type: "I484AccentId",
        description: "このコントロールだけに適用する和顔料アクセント。",
      },
      {
        name: "ariaLabel",
        type: "string",
        description: "fieldset の aria-label。グループの目的を指定します。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
    ],
    a11y: [
      "fieldset に aria-label を渡してグループの目的を伝えます。",
      "各項目は aria-pressed で選択状態を通知する button です。",
      "ロービング tabIndex（選択項目のみ 0）で、Tab では 1 回だけ止まります。",
      "ArrowRight / ArrowDown で次、ArrowLeft / ArrowUp で前へ移動し、端はループし disabled はスキップします（Home / End は未対応）。",
    ],
    notes: [
      "制御コンポーネントです。value と onValueChange の両方が必須です。",
      "選択中項目は粒の移動に layout animation（ぷるん）を使います。",
    ],
    related: ["toggle-group", "button"],
  },
  {
    slug: "toggle-group",
    title: "ToggleGroup",
    subtitle: "トグルグループ",
    group: "actions",
    description:
      "複数選択・単一選択を切り替えられるトグルグループです。Base UI の ToggleGroup をベースに、name を渡すと hidden input を生成してフォーム送信に対応します。",
    components: ["ToggleGroup"],
    keywords: [
      "toggle",
      "group",
      "multi",
      "single",
      "form",
      "hidden input",
      "トグル",
      "複数選択",
      "単一選択",
    ],
    examples: [
      {
        id: "multiple",
        title: "複数選択",
        description: "multiple を指定すると複数の値を選択できます。",
        code: `function TagToggle() {
  const [selected, setSelected] = useState(["design", "code"]);
  return (
    <ToggleGroup
      ariaLabel="担当工程"
      multiple
      value={selected}
      onValueChange={setSelected}
      options={[
        { label: "デザイン", value: "design" },
        { label: "実装", value: "code" },
        { label: "検証", value: "qa" },
        { label: "アーカイブ", value: "archive", disabled: true },
      ]}
    />
  );
}`,
        render: () => <ToggleGroupMultiDemo />,
      },
      {
        id: "single-form",
        title: "単一選択と hidden input",
        description:
          "name を指定すると選択値ごとに hidden input が描画され、ネイティブフォームの送信データに含まれます。",
        code: `function SortForm() {
  const [sort, setSort] = useState(["new"]);
  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      console.log(data.getAll("sort"));
    }}>
      <ToggleGroup
        ariaLabel="並び順"
        name="sort"
        value={sort}
        onValueChange={setSort}
        options={[
          { label: "新着順", value: "new" },
          { label: "人気順", value: "popular" },
          { label: "名前順", value: "name" },
        ]}
      />
      <Button type="submit">送信を確認</Button>
    </form>
  );
}`,
        render: () => <ToggleGroupFormDemo />,
      },
    ],
    props: [
      {
        name: "options",
        type: "ToggleGroupOption[]",
        description: "必須。{ value, label, disabled? } の配列。",
      },
      {
        name: "value",
        type: "string[]",
        description: "選択値の配列（制御）。",
      },
      {
        name: "defaultValue",
        type: "string[]",
        description: "非制御の初期値。",
      },
      {
        name: "onValueChange",
        type: "(value: string[]) => void",
        description: "選択変更時に呼ばれます。",
      },
      {
        name: "multiple",
        type: "boolean",
        defaultValue: "false",
        description: "複数選択を許可します。false は単一選択です。",
      },
      {
        name: "name",
        type: "string",
        description: "指定すると選択値ごとに hidden input を描画し、フォーム送信に含めます。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "グループ全体を無効化します。",
      },
      {
        name: "ariaLabel",
        type: "string",
        description: "グループの aria-label。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
    ],
    a11y: [
      "各項目は Base UI の Toggle（button）として描画され、選択状態は aria-pressed で通知されます。",
      "ariaLabel でグループの目的を伝えてください。",
      "グループ全体は disabled、個別項目は option の disabled で無効化できます。",
      "hidden input は視覚・フォーカス対象外ですが、フォーム送信には参加します。",
    ],
    notes: [
      "value と defaultValue のどちらも省略すると空配列から始まる非制御動作になります。",
      "name を指定した場合、選択値の数だけ同じ name の hidden input が出力されます。",
    ],
    related: ["segmented-control", "button"],
  },
  {
    slug: "back-top",
    title: "BackTop",
    subtitle: "ページ先頭へ戻るボタン",
    group: "actions",
    description:
      "指定したスクロールコンテナ（省略時は window）を監視し、しきい値を超えてスクロールしたときだけ右下に現れる固定ボタンです。",
    components: ["BackTop"],
    keywords: ["back to top", "scroll", "fixed", "トップへ戻る", "スクロール", "threshold"],
    examples: [
      {
        id: "scroll-container",
        title: "スクロールコンテナで表示",
        description:
          "デモでは threshold を 80px に下げ、ローカルのスクロールコンテナを scrollContainer に渡しています。80px 以上スクロールするとボタンが現れ、クリックで先頭へ戻ります。",
        code: `function ScrollBox() {
  const [container, setContainer] = useState<HTMLElement | null>(null);
  return (
    <div style={{ position: "relative", transform: "translateZ(0)" }}>
      <section
        aria-label="スクロール可能なデモ領域"
        ref={setContainer}
        style={{ maxHeight: 180, overflowY: "auto" }}
        tabIndex={0}
      >
        {/* スクロールする内容 */}
      </section>
      <BackTop scrollContainer={container} threshold={80}>
        先頭へ
      </BackTop>
    </div>
  );
}`,
        render: () => <BackTopDemo />,
      },
    ],
    props: [
      {
        name: "scrollContainer",
        type: "HTMLElement | null",
        defaultValue: "window",
        description: "監視するスクロール要素。省略または null のときは window を監視します。",
      },
      {
        name: "threshold",
        type: "number",
        defaultValue: "400",
        description: "ボタンを表示するまでに必要なスクロール距離（px）。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: '"ページの先頭へ戻る"',
        description: "ボタンの aria-label。省略時は i18n メッセージ。",
      },
      {
        name: "onClick",
        type: "() => void",
        description: "クリック時にスクロール前に呼ばれるコールバック。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "矢印アイコンの横に表示する任意のラベル。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
    ],
    a11y: [
      "label（既定は「ページの先頭へ戻る」）が aria-label になります。children を渡すと可視ラベルも追加されます。",
      "矢印アイコンは aria-hidden です。",
      'prefers-reduced-motion: reduce または data-i484-reduced-motion="true" のときは滑らかなスクロールではなく即時移動になります。',
      "クリック時は onClick を呼んでから対象コンテナを先頭へスクロールします。",
    ],
    notes: [
      "実アプリではビューポート右下に固定（position: fixed）表示されます。デモではプレビュー内に閉じ込めるため、transform を付けたラッパーを基準にしています。",
      "scrollContainer を省略すると window のスクロールを監視します。",
    ],
    related: ["button"],
  },
  {
    slug: "result",
    title: "Result",
    subtitle: "結果・ステータスパネル",
    group: "actions",
    description:
      "成功・エラー・警告・情報・404・403 の 6 ステータスをアイコンと配色で示す結果パネルです。extra スロットにアクションを置けます。",
    components: ["Result"],
    keywords: [
      "result",
      "status",
      "success",
      "error",
      "warning",
      "404",
      "403",
      "結果",
      "ステータス",
      "エラー",
    ],
    examples: [
      {
        id: "statuses",
        title: "全ステータスと extra",
        description:
          "success / error / warning / info / 404 / 403。success と 404 では extra にアクションボタンを置いています。",
        code: `<DemoGrid>
  <Result
    size="sm"
    status="success"
    title="保存しました"
    description="保存が完了しました。"
    extra={<Button size="sm" variant="primary">ダッシュボードへ</Button>}
  />
  <Result size="sm" status="error" title="保存に失敗しました" description="入力内容を確認してください。" />
  <Result size="sm" status="warning" title="容量が不足しそうです" description="残りの容量が少なくなっています。" />
  <Result size="sm" status="info" title="お知らせ" description="新しいバージョンが利用可能です。" />
  <Result
    size="sm"
    status="404"
    title="ページが見つかりません"
    description="ページが見つかりませんでした。"
    extra={<Button size="sm" variant="secondary">ホームへ戻る</Button>}
  />
  <Result size="sm" status="403" title="アクセスが拒否されました" description="このページを表示する権限がありません。" />
</DemoGrid>`,
        render: () => (
          <DemoGrid>
            <Result
              description="保存が完了しました。"
              extra={
                <Button size="sm" variant="primary">
                  ダッシュボードへ
                </Button>
              }
              size="sm"
              status="success"
              title="保存しました"
            />
            <Result
              description="入力内容を確認してください。"
              size="sm"
              status="error"
              title="保存に失敗しました"
            />
            <Result
              description="残りの容量が少なくなっています。"
              size="sm"
              status="warning"
              title="容量が不足しそうです"
            />
            <Result
              description="新しいバージョンが利用可能です。"
              size="sm"
              status="info"
              title="お知らせ"
            />
            <Result
              description="ページが見つかりませんでした。"
              extra={
                <Button size="sm" variant="secondary">
                  ホームへ戻る
                </Button>
              }
              size="sm"
              status="404"
              title="ページが見つかりません"
            />
            <Result
              description="このページを表示する権限がありません。"
              size="sm"
              status="403"
              title="アクセスが拒否されました"
            />
          </DemoGrid>
        ),
      },
      {
        id: "sizes",
        title: "サイズとカスタムアイコン",
        description:
          "size は sm / md / lg。icon スロットに任意の ReactNode を渡して既定アイコンを置き換えられます。",
        code: `<DemoRow>
  <Result size="sm" status="info" title="small" description="余白と文字が最小。" />
  <Result size="md" status="info" title="medium" description="既定のサイズ。" />
  <Result
    size="lg"
    status="success"
    title="large"
    description="カスタムアイコン付き。"
    icon={<span aria-hidden="true">粒</span>}
    extra={<Button size="sm">次へ</Button>}
  />
</DemoRow>`,
        render: () => (
          <DemoRow>
            <div style={{ flex: "1 1 200px", minWidth: 0 }}>
              <Result description="余白と文字が最小。" size="sm" status="info" title="small" />
            </div>
            <div style={{ flex: "1 1 200px", minWidth: 0 }}>
              <Result description="既定のサイズ。" size="md" status="info" title="medium" />
            </div>
            <div style={{ flex: "1 1 200px", minWidth: 0 }}>
              <Result
                description="カスタムアイコン付き。"
                extra={<Button size="sm">次へ</Button>}
                icon={<span aria-hidden="true">粒</span>}
                size="lg"
                status="success"
                title="large"
              />
            </div>
          </DemoRow>
        ),
      },
    ],
    props: [
      {
        name: "status",
        type: '"success" | "error" | "warning" | "info" | "404" | "403"',
        defaultValue: '"info"',
        description: "アイコン・配色・role を決定するステータス。",
      },
      {
        name: "title",
        type: "ReactNode",
        description: "必須。見出し。size=sm は h3、md/lg は h2 で描画されます。",
      },
      {
        name: "description",
        type: "ReactNode",
        description: "補足説明。",
      },
      {
        name: "extra",
        type: "ReactNode",
        description: "アクションボタンなどの追加スロット。",
      },
      {
        name: "icon",
        type: "ReactNode",
        description: "カスタムアイコン。省略時は status に応じた Phosphor アイコン。",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        defaultValue: '"md"',
        description: "余白・アイコン枠・文字サイズ。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
    ],
    a11y: [
      'error と warning は role="alert"、それ以外は role="status" で描画されます。',
      "見出しタグは size=sm で h3、md/lg で h2 になります。ページの見出し階層に合わせて size を選んでください。",
      "既定アイコンは aria-hidden で、title と description が内容を伝えます。",
      "extra 内の操作要素には通常のフォーカス移動とキーボード操作が効きます。",
    ],
    notes: [
      'role="alert" は表示直後に読み上げられるため、頻繁に再描画される箇所では使い方に注意してください。',
      "404 / 403 のアイコンは ink と well の配色になります。",
    ],
    related: ["button", "status-button"],
  },
];
