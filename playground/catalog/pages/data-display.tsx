import { useState } from "react";

import { Button } from "../../../src/components/button.tsx";
import { Carousel } from "../../../src/components/carousel.tsx";
import type { CarouselSlide } from "../../../src/components/carousel.tsx";
import { Descriptions, Statistic, Timeline } from "../../../src/components/data-display.tsx";
import { DataGrid } from "../../../src/components/data-grid.tsx";
import type { DataGridColumn, DataGridSort } from "../../../src/components/data-grid.tsx";
import { Progress } from "../../../src/components/navigation.tsx";
import { ScaleProgress } from "../../../src/components/scale-progress.tsx";
import { RollingValue, SpecGrid, SpecRow } from "../../../src/components/spec-grid.tsx";
import type { SpecGridItem } from "../../../src/components/spec-grid.tsx";
import { SectionHeader, SpecList } from "../../../src/components/structure.tsx";
import { Table } from "../../../src/components/surface.tsx";
import { Alert } from "../../../src/components/utilities.tsx";
import type { CatalogPage } from "../types.ts";
import { DemoCol, DemoGrid, DemoRow } from "../ui.tsx";

interface GridRow {
  id: string;
  name: string;
  kind: string;
  score: number;
  stock: number;
}

const GRID_ROWS: readonly GridRow[] = [
  { id: "purun", name: "ぷるんグラス", kind: "食器", score: 92, stock: 18 },
  { id: "nata", name: "ナタデココ", kind: "食品", score: 87, stock: 42 },
  { id: "mikan", name: "みかんゼリー", kind: "食品", score: 95, stock: 7 },
  { id: "shiratama", name: "白玉", kind: "食品", score: 78, stock: 24 },
  { id: "matcha", name: "抹茶ムース", kind: "菓子", score: 84, stock: 0 },
];

const GRID_COLUMNS: readonly DataGridColumn<GridRow>[] = [
  {
    id: "name",
    header: "名称",
    sortable: true,
    sortValue: (row) => row.name,
    cell: (row) => <strong>{row.name}</strong>,
  },
  {
    id: "kind",
    header: "区分",
    sortable: true,
    sortValue: (row) => row.kind,
  },
  {
    id: "score",
    header: "粒立ちスコア",
    sortable: true,
    sortValue: (row) => row.score,
    align: "end",
    cell: (row) => <span style={{ fontFamily: "var(--i484-font-mono)" }}>{row.score}</span>,
  },
  {
    id: "stock",
    header: "在庫",
    align: "end",
    cell: (row) => (row.stock === 0 ? "在庫切れ" : `${row.stock} 点`),
  },
];

function DataGridDemo() {
  const [sort, setSort] = useState<DataGridSort | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const sortLabel = sort
    ? `${sort.columnId} / ${sort.direction === "asc" ? "昇順" : "降順"}`
    : "未指定";

  return (
    <DemoCol style={{ width: "100%" }}>
      <DataGrid
        columns={GRID_COLUMNS}
        rows={GRID_ROWS}
        getRowId={(row) => row.id}
        caption="粒立ち商品の一覧"
        selectable
        selectedIds={selectedIds}
        onSelectionChange={(ids) => setSelectedIds(ids)}
        sort={sort}
        onSortChange={(next) => setSort(next)}
        pageSize={3}
        stickyHeader
      />
      <DemoRow>
        <span style={{ fontSize: "0.75rem", color: "inherit" }}>並び替え: {sortLabel}</span>
        <span style={{ fontSize: "0.75rem", color: "inherit" }}>選択: {selectedIds.length} 件</span>
      </DemoRow>
    </DemoCol>
  );
}

function TableDemo() {
  return (
    <div style={{ width: "100%", maxWidth: 620 }}>
      <Table>
        <caption>今週の出荷予定</caption>
        <thead>
          <tr>
            <th scope="col">商品</th>
            <th scope="col">区分</th>
            <th scope="col">出荷数</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>ぷるんグラス</td>
            <td>食器</td>
            <td>18</td>
          </tr>
          <tr>
            <td>ナタデココ</td>
            <td>食品</td>
            <td>42</td>
          </tr>
          <tr>
            <td>みかんゼリー</td>
            <td>食品</td>
            <td>7</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={2}>合計</td>
            <td>67</td>
          </tr>
        </tfoot>
      </Table>
    </div>
  );
}

function DescriptionsDemo() {
  return (
    <DemoCol style={{ width: "100%", maxWidth: 640 }}>
      <Descriptions
        ariaLabel="パッケージ仕様"
        bordered
        columns={2}
        items={[
          { key: "name", label: "名称", value: "i484-ui" },
          { key: "version", label: "バージョン", value: "0.1.0", mono: true },
          { key: "license", label: "ライセンス", value: "MIT" },
          { key: "fonts", label: "同梱フォント", value: "SIL OFL 1.1" },
          {
            key: "theme",
            label: "テーマ構成",
            value: "2 土台テーマ × 和顔料 24 色 × 色寄せ 5 段階",
            span: 2,
          },
        ]}
      />
      <Descriptions
        ariaLabel="表示設定"
        orientation="vertical"
        items={[
          { key: "dir", label: "方向", value: "ltr / rtl" },
          {
            key: "motion",
            label: "モーション",
            value: "prefers-reduced-motion に追従",
            mono: false,
          },
        ]}
      />
    </DemoCol>
  );
}

function StatisticDemo() {
  return (
    <DemoCol style={{ width: "100%" }}>
      <DemoGrid>
        <Statistic label="今週の来場者" trend={{ label: "前週比", value: 12.4 }} value={12840} />
        <Statistic currency="JPY" format="currency" label="売上" precision={0} value={2480000} />
        <Statistic format="percent" label="達成率" precision={1} value={0.873} />
        <Statistic format="date" label="公開日" value={new Date("2026-04-01T09:00:00+09:00")} />
      </DemoGrid>
      <DemoRow>
        <Statistic
          label="平均応答"
          size="lg"
          suffix="ms"
          trend={{ label: "先月比", value: -8.2 }}
          value={184}
        />
        <Statistic label="同期間" prefix="約" size="sm" suffix="日" value={3} />
      </DemoRow>
    </DemoCol>
  );
}

function TimelineDemo() {
  return (
    <DemoCol style={{ width: "100%", maxWidth: 640 }}>
      <Timeline
        ariaLabel="リリース履歴"
        items={[
          {
            id: "design",
            title: "Design tokens 確定",
            description: "和顔料 24 色と 2 土台テーマを確定。",
            tone: "success",
            timestamp: new Date("2026-02-10T10:30:00+09:00"),
          },
          {
            id: "components",
            title: "Components を実装",
            description: "30 以上のコンポーネントを追加。",
            tone: "accent",
            timestamp: new Date("2026-03-04T14:00:00+09:00"),
          },
          {
            id: "docs",
            title: "ドキュメント整備中",
            description: "カタログとアクセシビリティ検証を進行中。",
            tone: "warning",
            timestamp: new Date("2026-03-28T09:15:00+09:00"),
          },
          {
            id: "release",
            title: "v0.1.0 公開",
            description: "初期版を公開予定。",
            tone: "neutral",
            timestamp: new Date("2026-04-01T09:00:00+09:00"),
          },
        ]}
      />
      <div style={{ width: "100%", overflowX: "auto" }}>
        <Timeline
          ariaLabel="一日の進行"
          orientation="horizontal"
          items={[
            { id: "a", title: "準備", time: "09:00", tone: "neutral" },
            { id: "b", title: "出荷", time: "12:30", tone: "accent" },
            { id: "c", title: "検品", time: "17:00", tone: "success" },
          ]}
        />
      </div>
    </DemoCol>
  );
}

const CAROUSEL_SLIDES: readonly CarouselSlide[] = [
  {
    id: "morning",
    label: "第一便",
    content: (
      <div
        style={{
          display: "grid",
          placeItems: "center",
          gap: 6,
          minHeight: 132,
          padding: 20,
          color: "var(--i484-ink)",
          background: "var(--i484-accent-soft)",
          border: "1px solid var(--i484-accent-ui)",
          borderRadius: "var(--i484-radius-card)",
        }}
      >
        <strong>第一便 — 朝の収穫</strong>
        <span style={{ fontSize: "0.75rem", color: "inherit" }}>
          矢印キー・ボタン・ドットで移動
        </span>
      </div>
    ),
  },
  {
    id: "noon",
    label: "第二便",
    content: (
      <div
        style={{
          display: "grid",
          placeItems: "center",
          gap: 6,
          minHeight: 132,
          padding: 20,
          color: "var(--i484-ink)",
          background: "var(--i484-success-bg)",
          border: "1px solid var(--i484-success-ui)",
          borderRadius: "var(--i484-radius-card)",
        }}
      >
        <strong>第二便 — 昼の粒立ち</strong>
        <span style={{ fontSize: "0.75rem", color: "inherit" }}>loop で末尾から先頭へ循環</span>
      </div>
    ),
  },
  {
    id: "evening",
    label: "第三便",
    content: (
      <div
        style={{
          display: "grid",
          placeItems: "center",
          gap: 6,
          minHeight: 132,
          padding: 20,
          color: "var(--i484-ink)",
          background: "var(--i484-warning-bg)",
          border: "1px solid var(--i484-warning-ui)",
          borderRadius: "var(--i484-radius-card)",
        }}
      >
        <strong>第三便 — 夕暮れの余韻</strong>
        <span style={{ fontSize: "0.75rem", color: "inherit" }}>
          autoPlay は hover / focus で一時停止
        </span>
      </div>
    ),
  },
];

function CarouselDemo() {
  return (
    <DemoCol style={{ width: "100%", maxWidth: 520 }}>
      <Carousel ariaLabel="粒立ちの便" loop slides={CAROUSEL_SLIDES} />
      <Carousel
        ariaLabel="自動送りのカルーセル"
        autoPlay={5000}
        loop
        showControls={false}
        slides={CAROUSEL_SLIDES}
      />
    </DemoCol>
  );
}

function ProgressDemo() {
  return (
    <DemoCol style={{ width: "100%", maxWidth: 420 }}>
      <Progress label="アップロード" value={64} />
      <Progress label="仕上げ" max={10} value={8} />
      <Progress label="同期を確認中" value={null} />
    </DemoCol>
  );
}

function ScaleProgressDemo() {
  const [value, setValue] = useState(45);
  const adjust = (delta: number) =>
    setValue((current) => Math.min(100, Math.max(0, current + delta)));

  return (
    <DemoCol style={{ width: "100%", maxWidth: 440 }}>
      <ScaleProgress label="シール貼り進捗" threshold={80} ticks={10} value={value} />
      <DemoRow>
        <Button disabled={value <= 0} onClick={() => adjust(-10)} size="sm" variant="soft">
          -10
        </Button>
        <Button disabled={value >= 100} onClick={() => adjust(10)} size="sm" variant="secondary">
          +10
        </Button>
        <Button disabled={value >= 100} onClick={() => setValue(100)} size="sm" variant="primary">
          完了にする
        </Button>
      </DemoRow>
    </DemoCol>
  );
}

function RollingValueDemo() {
  const [value, setValue] = useState(1280);

  return (
    <DemoCol>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={{ fontSize: "0.75rem", color: "inherit" }}>月額利用料</span>
        <span style={{ fontSize: "1.75rem", fontWeight: "var(--i484-weight-bold)" }}>
          <RollingValue directional minWidth="6ch" prefix="¥" suffix="/月" value={value} />
        </span>
      </div>
      <DemoRow>
        <Button
          onClick={() => setValue((current) => Math.max(0, current - 100))}
          size="sm"
          variant="soft"
        >
          -100
        </Button>
        <Button onClick={() => setValue((current) => current + 100)} size="sm" variant="secondary">
          +100
        </Button>
      </DemoRow>
    </DemoCol>
  );
}

function SpecGridItemsDemo() {
  const items: readonly SpecGridItem[] = [
    {
      key: "components",
      code: "01",
      label: "収録コンポーネント",
      value: 42,
      delta: { label: "+4 先月比", tone: "positive" },
    },
    {
      key: "size",
      code: "02",
      label: "バンドルサイズ",
      value: "18.4",
      mono: true,
      delta: { label: "-2.1% 圧縮", tone: "accent" },
    },
    {
      key: "tests",
      code: "03",
      label: "テスト件数",
      value: 128,
      delta: { label: "±0 前週比", tone: "neutral" },
    },
  ];

  return (
    <DemoCol style={{ width: "100%" }}>
      <SpecGrid columns={3} items={items} />
    </DemoCol>
  );
}

function SpecGridRowsDemo() {
  return (
    <DemoCol style={{ width: "100%", maxWidth: 560 }}>
      <SpecGrid columns={2}>
        <SpecRow label="フレーム時間" unit="ms" value={16.7} />
        <SpecRow label="メモリ" unit="MB" value={142} />
        <SpecRow label="初回描画" unit="s" value={0.8} />
        <SpecRow label="同時選択" unit="件" value={3} />
      </SpecGrid>
    </DemoCol>
  );
}

function SpecListDemo() {
  return (
    <div style={{ width: "100%", maxWidth: 560 }}>
      <SpecList
        labelWidth={120}
        items={[
          { key: "pkg", label: "パッケージ", mono: true, value: "@ishibashi/i484-ui" },
          { key: "version", label: "バージョン", mono: true, value: "0.1.0" },
          { key: "tokens", label: "トークン", value: "24 和顔料 × 2 土台テーマ" },
          { key: "license", label: "ライセンス", value: "MIT（同梱フォントは SIL OFL 1.1）" },
        ]}
      />
    </div>
  );
}

function SectionHeaderDemo() {
  return (
    <DemoCol style={{ width: "100%" }}>
      <div style={{ width: "100%" }}>
        <SectionHeader
          action={
            <Button size="sm" variant="secondary">
              エクスポート
            </Button>
          }
          code="02"
          description="表・統計・タイムラインで情報の密度を揃えるセクション。"
          title="データ表示"
        />
      </div>
      <div style={{ width: "100%" }}>
        <SectionHeader title="補足情報" />
      </div>
    </DemoCol>
  );
}

function AlertTonesDemo() {
  return (
    <DemoCol style={{ width: "100%" }}>
      <Alert description="通常の補足やお知らせに使います。" title="お知らせ" />
      <Alert description="注目してほしい情報を強調します。" title="アクセント" tone="accent" />
      <Alert description="変更は自動で同期されます。" title="保存しました" tone="success" />
      <Alert
        description="不要な下書きを整理してください。"
        title="残り容量が少なくなっています"
        tone="warning"
      />
      <Alert
        description="接続を確認して再試行してください。"
        title="同期に失敗しました"
        tone="danger"
      />
    </DemoCol>
  );
}

function AlertActionDemo() {
  const [saved, setSaved] = useState(false);

  return (
    <div style={{ width: "100%", maxWidth: 620 }}>
      <Alert
        action={
          <Button
            onClick={() => setSaved((current) => !current)}
            size="sm"
            variant={saved ? "soft" : "primary"}
          >
            {saved ? "元に戻す" : "保存する"}
          </Button>
        }
        description={
          saved ? "変更はローカルに保存されました。" : "保存するまでこのタブを閉じないでください。"
        }
        title={saved ? "保存しました" : "未保存の変更があります"}
        tone={saved ? "success" : "warning"}
      />
    </div>
  );
}

export const dataDisplayPages: CatalogPage[] = [
  {
    slug: "data-grid",
    title: "DataGrid",
    group: "data-display",
    description:
      "列定義と行データから、並び替え・行選択・ページ分割を備えたデータテーブルを生成する汎用グリッド。ヘッダーは sticky に固定でき、選択状態は制御・非制御のどちらでも扱えます。",
    keywords: [
      "DataGrid",
      "data table",
      "sort",
      "select",
      "pagination",
      "sticky",
      "テーブル",
      "データグリッド",
      "並び替え",
      "ページ分割",
    ],
    components: ["DataGrid"],
    examples: [
      {
        id: "controlled",
        title: "制御ソート・選択・ページ分割",
        description: "5 行を pageSize=3 で分割し、ソート状態と選択 ID を外部 state で保持します。",
        code: `const [sort, setSort] = useState<DataGridSort | null>(null);
const [selectedIds, setSelectedIds] = useState<string[]>([]);

const columns: DataGridColumn<Row>[] = [
  {
    id: "name",
    header: "名称",
    sortable: true,
    sortValue: (row) => row.name,
    cell: (row) => <strong>{row.name}</strong>,
  },
  {
    id: "score",
    header: "粒立ちスコア",
    sortable: true,
    sortValue: (row) => row.score,
    align: "end",
    cell: (row) => <span>{row.score}</span>,
  },
];

<DataGrid
  columns={columns}
  rows={rows}
  getRowId={(row) => row.id}
  caption="粒立ち商品の一覧"
  selectable
  selectedIds={selectedIds}
  onSelectionChange={setSelectedIds}
  sort={sort}
  onSortChange={setSort}
  pageSize={3}
  stickyHeader
/>`,
        render: () => <DataGridDemo />,
      },
    ],
    props: [
      {
        name: "columns",
        type: "readonly DataGridColumn<T>[]",
        description:
          "列定義。id・header・cell/accessor・sortable・sortValue・align・width・className を指定できます。",
      },
      { name: "rows", type: "readonly T[]", description: "表示する行データ。" },
      {
        name: "getRowId",
        type: "(row: T, index: number) => string",
        description: "行を一意に識別する ID を返します。",
      },
      { name: "caption", type: "string", description: "<caption> に表示するテーブル見出し。" },
      {
        name: "ariaLabel",
        type: "string",
        description:
          "テーブルの aria-label。caption も ariaLabel もない場合は「データグリッド」が既定になります。",
      },
      {
        name: "emptyText",
        type: "string",
        description: "行が空のときのメッセージ。既定は「データがありません」。",
      },
      {
        name: "loading",
        type: "boolean",
        defaultValue: "false",
        description: "スケルトン行を表示し、aria-busy を付与します。",
      },
      {
        name: "loadingRows",
        type: "number",
        defaultValue: "3",
        description: "ローディング時に表示するスケルトン行数。",
      },
      {
        name: "selectable",
        type: "boolean",
        defaultValue: "false",
        description: "行チェックボックス列と全選択チェックボックスを表示します。",
      },
      {
        name: "selectedIds",
        type: "readonly string[]",
        description: "選択中の行 ID（制御）。指定すると内部 state の代わりにこの配列が使われます。",
      },
      {
        name: "defaultSelectedIds",
        type: "readonly string[]",
        description: "非制御時の初期選択 ID。",
      },
      {
        name: "onSelectionChange",
        type: "(ids: string[]) => void",
        description: "選択変更時に、行順に整列した ID 配列を返します。",
      },
      {
        name: "getRowLabel",
        type: "(row: T, index: number) => string",
        description: "行チェックボックスの読み上げラベル。既定は行 ID。",
      },
      {
        name: "sort",
        type: "DataGridSort | null",
        description: '並び替え状態（制御）。{ columnId, direction: "asc" | "desc" } を渡します。',
      },
      { name: "defaultSort", type: "DataGridSort | null", description: "非制御時の初期ソート。" },
      {
        name: "onSortChange",
        type: "(sort: DataGridSort | null) => void",
        description: "ヘッダー押下で asc → desc → 未指定の順に循環し、変更を通知します。",
      },
      {
        name: "pageSize",
        type: "number",
        description:
          "1 以上の整数を渡すとページ分割し、2 ページ以上のとき Pagination を表示します。",
      },
      {
        name: "stickyHeader",
        type: "boolean",
        defaultValue: "false",
        description: "スクロール時に thead を固定表示します。",
      },
      {
        name: "dense",
        type: "boolean",
        defaultValue: "false",
        description: "セルの高さを詰めた高密度表示にします。",
      },
      {
        name: "rowClassName",
        type: "(row: T, index: number) => string | undefined",
        description: "行ごとに追加する className。",
      },
      { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
      {
        name: "columns[].id",
        type: "string",
        description: "列を一意に識別する ID（必須）。ソート状態の columnId にも使われます。",
      },
      {
        name: "columns[].header",
        type: "ReactNode",
        description: "ヘッダーセルに表示する内容（必須）。",
      },
      {
        name: "columns[].sortable",
        type: "boolean",
        defaultValue: "false",
        description: "ヘッダーをソートボタンにします。",
      },
      {
        name: "columns[].cell",
        type: "(row: T, rowIndex: number) => ReactNode",
        description: "セルの描画関数。accessor より優先されます。",
      },
      {
        name: "columns[].accessor",
        type: "(row: T) => ReactNode",
        description: "cell がないときに使う値取得関数。",
      },
      {
        name: "columns[].sortValue",
        type: "(row: T) => string | number | Date | null | undefined",
        description: "並び替えキー。null/undefined は末尾に置かれます。",
      },
      {
        name: "columns[].align",
        type: '"start" | "center" | "end"',
        defaultValue: '"start"',
        description: "セルとヘッダーの水平揃え。",
      },
      {
        name: "columns[].width",
        type: "number | string",
        description: "列幅。数値は px、文字列はそのまま CSS 値として使われます。",
      },
      {
        name: "columns[].className",
        type: "string",
        description: "ヘッダーセルと本体セルに付与するクラス。",
      },
    ],
    a11y: [
      "並び替え可能な列ヘッダーはボタンになり、aria-sort に ascending / descending / none を設定します。",
      "行選択チェックボックスは getRowLabel（既定は行 ID）で「{label} を選択」という aria-label を持ちます。",
      'loading 中はテーブルに aria-busy="true" と読み上げ用の出力を追加します。',
      "caption または ariaLabel のどちらかでテーブルの名前を提供してください。",
    ],
    related: ["table", "spec-grid", "spec-list"],
  },
  {
    slug: "table",
    title: "Table",
    group: "data-display",
    description:
      "ネイティブな <table> を横スクロール可能なラッパーで包むシンプルなテーブル。見出し・本文・フッターの構造はそのまま HTML で記述します。",
    keywords: ["Table", "table", "caption", "thead", "tbody", "テーブル", "表"],
    components: ["Table"],
    examples: [
      {
        id: "native",
        title: "caption と thead / tbody / tfoot",
        description: "小さな出荷データを、ネイティブの表構造と scope 属性つきで表示します。",
        code: `<Table>
  <caption>今週の出荷予定</caption>
  <thead>
    <tr>
      <th scope="col">商品</th>
      <th scope="col">区分</th>
      <th scope="col">出荷数</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>ぷるんグラス</td>
      <td>食器</td>
      <td>18</td>
    </tr>
  </tbody>
  <tfoot>
    <tr>
      <td colSpan={2}>合計</td>
      <td>67</td>
    </tr>
  </tfoot>
</Table>`,
        render: () => <TableDemo />,
      },
    ],
    props: [
      { name: "className", type: "string", description: "<table> 要素に付与するクラス。" },
      {
        name: "...props",
        type: "TableHTMLAttributes<HTMLTableElement>",
        description: "caption・style・aria-* などのネイティブな <table> 属性をそのまま渡せます。",
      },
    ],
    a11y: [
      "ネイティブな table / thead / tbody / th / td のセマンティクスをそのまま利用します。",
      '表の内容が文脈から自明でない場合は <caption> を付け、列見出しには scope="col" を指定してください。',
      "幅が足りないときは内側のスクローラーが横スクロールするため、ページ全体の横溢れを防ぎます。",
    ],
    related: ["data-grid", "descriptions", "spec-list"],
  },
  {
    slug: "descriptions",
    title: "Descriptions",
    group: "data-display",
    description:
      "ラベルと値の組を <dl> として並べる、キー・バリュー表示。列数・枠線・横／縦の向きを選べ、コンテナ幅に応じて折り返します。",
    keywords: ["Descriptions", "description list", "dl", "key value", "仕様", "定義リスト"],
    components: ["Descriptions"],
    examples: [
      {
        id: "bordered",
        title: "枠線つき・2 列・横並び",
        description: "span: 2 の項目を末尾に置き、長い値を 2 列分に広げます。",
        code: `<Descriptions
  ariaLabel="パッケージ仕様"
  bordered
  columns={2}
  items={[
    { key: "name", label: "名称", value: "i484-ui" },
    { key: "version", label: "バージョン", value: "0.1.0", mono: true },
    { key: "license", label: "ライセンス", value: "MIT" },
    { key: "fonts", label: "同梱フォント", value: "SIL OFL 1.1" },
    {
      key: "theme",
      label: "テーマ構成",
      value: "2 土台テーマ × 和顔料 24 色 × 色寄せ 5 段階",
      span: 2,
    },
  ]}
/>

<Descriptions
  ariaLabel="表示設定"
  orientation="vertical"
  items={[
    { key: "dir", label: "方向", value: "ltr / rtl" },
    { key: "motion", label: "モーション", value: "prefers-reduced-motion に追従" },
  ]}
/>`,
        render: () => <DescriptionsDemo />,
      },
    ],
    props: [
      {
        name: "items",
        type: "readonly DescriptionItem[]",
        description: "key・label・value を必須とし、任意で mono / span を持つ項目の配列。",
      },
      {
        name: "columns",
        type: "1 | 2 | 3",
        defaultValue: "1",
        description: "広いコンテナでの列数。コンテナクエリで狭い幅では 1 列に折り返します。",
      },
      {
        name: "bordered",
        type: "boolean",
        defaultValue: "false",
        description: "1px の格子状仕様シート枠を表示します。",
      },
      {
        name: "orientation",
        type: "horizontal | vertical",
        defaultValue: "horizontal",
        description: "ラベルを値の横に置くか、値の上に置くかを選択します。",
      },
      { name: "ariaLabel", type: "string", description: "<dl> に付与するアクセシブルな名前。" },
      { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
      {
        name: "items[].key",
        type: "string",
        description: "項目を一意に識別するキー（必須）。",
      },
      {
        name: "items[].label",
        type: "ReactNode",
        description: "項目のラベル（必須）。",
      },
      {
        name: "items[].value",
        type: "ReactNode",
        description: "項目の値（必須）。",
      },
      {
        name: "items[].mono",
        type: "boolean",
        defaultValue: "false",
        description: "値を等幅フォントで表示します。",
      },
      {
        name: "items[].span",
        type: "1 | 2",
        defaultValue: "1",
        description: "columns が 2 以上のとき、2 で 2 列分にまたがります。",
      },
    ],
    a11y: [
      "<dl> / <dt> / <dd> の定義リストとしてマークアップされます。複数項目に ariaLabel を付けると読み上げ時に区別しやすくなります。",
      "mono は見た目の指定だけで、値のテキストはそのまま読み上げられます。",
      "多列の表形式データ（行と列の交点に意味があるデータ）には DataGrid や Table を使ってください。",
    ],
    related: ["spec-list", "table", "data-grid"],
  },
  {
    slug: "statistic",
    title: "Statistic",
    group: "data-display",
    description:
      "数値・通貨・割合・日付をロケールに合わせて整形し、増減トレンドと接頭辞・接尾辞を添えて表示する KPI コンポーネント。",
    keywords: ["Statistic", "KPI", "currency", "percent", "trend", "統計", "数値"],
    components: ["Statistic"],
    examples: [
      {
        id: "formats",
        title: "数値・通貨・割合・日付とトレンド",
        description: "format ごとの表示と、aria-label 付きの増減トレンド。",
        code: `<Statistic
  label="今週の来場者"
  trend={{ label: "前週比", value: 12.4 }}
  value={12840}
/>
<Statistic label="売上" format="currency" currency="JPY" precision={0} value={2480000} />
<Statistic label="達成率" format="percent" precision={1} value={0.873} />
<Statistic label="公開日" format="date" value={new Date("2026-04-01T09:00:00+09:00")} />
<Statistic
  label="平均応答"
  size="lg"
  suffix="ms"
  trend={{ label: "先月比", value: -8.2 }}
  value={184}
/>
<Statistic label="同期間" prefix="約" size="sm" suffix="日" value={3} />`,
        render: () => <StatisticDemo />,
      },
    ],
    props: [
      { name: "label", type: "ReactNode", description: "指標のラベル。" },
      { name: "value", type: "number | string | Date", description: "表示する値。" },
      {
        name: "format",
        type: "number | currency | percent | date | none",
        description:
          "表示形式。省略時は Date なら date、数値なら number、それ以外は none に解決されます。",
      },
      {
        name: "currency",
        type: "string",
        defaultValue: "JPY",
        description: 'format="currency" のときに使う ISO 4217 通貨コード。',
      },
      {
        name: "precision",
        type: "number",
        description: "数値系フォーマットに適用する小数桁数（最小・最大とも固定）。",
      },
      { name: "prefix", type: "ReactNode", description: "値の前に添える文字列や要素。" },
      { name: "suffix", type: "ReactNode", description: "値の後に添える単位など。" },
      {
        name: "trend",
        type: '{ value: number; direction?: "up" | "down"; label?: string }',
        description:
          '増減トレンド。direction 省略時は value の符号で決まり、ラベルと符号つき数値を role="img" で読み上げます。',
      },
      { name: "size", type: "sm | md | lg", defaultValue: "md", description: "表示サイズ。" },
      { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
    ],
    a11y: [
      'トレンドは role="img" でまとめ、"前週比: 上昇 +12.4" のような aria-label を持ちます。色だけでなく矢印と符号でも方向を示します。',
      "値の整形にはロケール対応の formatNumber / formatDate を使うため、言語設定に追従します。",
      'trend の direction を省略すると value の符号から自動判定されます。下降を明示したい場合は direction="down" を指定してください。',
    ],
    related: ["spec-grid", "rolling-value", "data-grid"],
  },
  {
    slug: "timeline",
    title: "Timeline",
    group: "data-display",
    description:
      "イベントを時系列に並べるリスト。縦向き・横向きを選べ、項目ごとにトーンや時刻・説明・独自アイコンを設定できます。",
    keywords: ["Timeline", "timeline", "events", "chronology", "タイムライン", "履歴"],
    components: ["Timeline"],
    examples: [
      {
        id: "vertical",
        title: "縦向きタイムライン（トーン・日時）",
        description: "Date の timestamp はロケール書式で表示し、5 種類のトーンで粒の色を変えます。",
        code: `<Timeline
  ariaLabel="リリース履歴"
  items={[
    {
      id: "design",
      title: "Design tokens 確定",
      description: "和顔料 24 色と 2 土台テーマを確定。",
      tone: "success",
      timestamp: new Date("2026-02-10T10:30:00+09:00"),
    },
    {
      id: "components",
      title: "Components を実装",
      description: "30 以上のコンポーネントを追加。",
      tone: "accent",
      timestamp: new Date("2026-03-04T14:00:00+09:00"),
    },
  ]}
/>`,
        render: () => <TimelineDemo />,
      },
    ],
    props: [
      {
        name: "items",
        type: "readonly TimelineItem[]",
        description: "id・title を必須とするイベント項目の配列。",
      },
      {
        name: "orientation",
        type: "vertical | horizontal",
        defaultValue: "vertical",
        description: "並べる向き。",
      },
      { name: "ariaLabel", type: "string", description: "<ol> に付与するアクセシブルな名前。" },
      { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
      {
        name: "items[].description",
        type: "ReactNode",
        description: "見出しの下に表示する補足文。",
      },
      {
        name: "items[].time",
        type: "ReactNode",
        description: "時刻として表示する内容。timestamp より優先されます。",
      },
      {
        name: "items[].timestamp",
        type: "Date | string | number",
        description: "Date と number は formatDate で整形し、string はそのまま表示します。",
      },
      {
        name: "items[].tone",
        type: "neutral | success | warning | danger | accent",
        defaultValue: "neutral",
        description: "マーカーのトーン。",
      },
      {
        name: "items[].icon",
        type: "ReactNode",
        description: "ドットの代わりに表示するアイコン要素。",
      },
    ],
    a11y: [
      "順序のあるリスト <ol> として実装されており、項目の順序が読み上げに反映されます。",
      "マーカーやアイコンは装飾として aria-hidden になっており、見出しと説明が本文になります。",
      "Date / number の timestamp はロケールに合わせて整形され、time を渡した場合はその文字列がそのまま使われます。",
    ],
    related: ["descriptions", "alert", "progress"],
  },
  {
    slug: "carousel",
    title: "Carousel",
    group: "data-display",
    description:
      "複数のスライドを左右に切り替えるアクセシブルなカルーセル。前後ボタン・ドット・矢印キーに対応し、ループや自動送り、RTL 方向も扱えます。",
    keywords: ["Carousel", "slider", "slides", "autoplay", "loop", "カルーセル", "スライド"],
    components: ["Carousel"],
    examples: [
      {
        id: "loop",
        title: "ループ・コントロール・ドット",
        description: "3 枚のスライドを loop で循環させ、矢印キーまたはボタン・ドットで移動します。",
        code: `const slides: CarouselSlide[] = [
  {
    id: "morning",
    label: "第一便",
    content: (
      <div style={{ display: "grid", placeItems: "center", minHeight: 132 }}>
        <strong>第一便 — 朝の収穫</strong>
      </div>
    ),
  },
  // ...第二便・第三便
];

<Carousel ariaLabel="粒立ちの便" loop slides={slides} />
<Carousel
  ariaLabel="自動送りのカルーセル"
  autoPlay={5000}
  loop
  showControls={false}
  slides={slides}
/>`,
        render: () => <CarouselDemo />,
      },
    ],
    props: [
      {
        name: "slides",
        type: "readonly CarouselSlide[]",
        description:
          "id・content を必須、label を任意とするスライドの配列。空配列のときは何も描画しません。",
      },
      {
        name: "initialIndex",
        type: "number",
        defaultValue: "0",
        description: "初期表示スライドのインデックス（範囲内にクランプ）。",
      },
      {
        name: "loop",
        type: "boolean",
        defaultValue: "false",
        description: "末尾と先頭を循環するかどうか。",
      },
      {
        name: "showControls",
        type: "boolean",
        defaultValue: "true",
        description: "前後ボタンを表示します。",
      },
      {
        name: "showDots",
        type: "boolean",
        defaultValue: "true",
        description: "ドット式のインジケーターを表示します。",
      },
      {
        name: "autoPlay",
        type: "number",
        description:
          "自動送りの間隔（ミリ秒）。hover / focus で一時停止し、loop なしで末尾に達すると停止、prefers-reduced-motion 時は無効になります。",
      },
      {
        name: "onIndexChange",
        type: "(index: number) => void",
        description: "表示スライドが変わったときに呼ばれます。",
      },
      {
        name: "ariaLabel",
        type: "string",
        description: "リージョンのアクセシブルな名前。既定は「カルーセル」。",
      },
      { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
      {
        name: "slides[].id",
        type: "string",
        description: "スライドを一意に識別する ID（必須）。",
      },
      {
        name: "slides[].content",
        type: "ReactNode",
        description: "スライドに表示する内容（必須）。",
      },
      {
        name: "slides[].label",
        type: "string",
        description:
          "任意のスライドラベル。読み上げでは「ラベル 1 / 3」のように位置と組み合わされ、下部キャプションにも使われます。",
      },
    ],
    a11y: [
      'リージョンは aria-roledescription="carousel" と tabIndex=0 を持ち、フォーカス中は ArrowLeft / ArrowRight で移動できます（RTL では左右が反転）。',
      "非アクティブなスライドは inert と aria-hidden になり、内部のリンクやボタンはフォーカス対象から外れます。",
      "前後ボタンは「前のスライド」「次のスライド」、ドットは「スライド 1 / 3」のラベルと aria-current を持ちます。",
      "autoPlay は hover / focus で一時停止し、prefers-reduced-motion: reduce の環境では動作しません。",
    ],
    related: ["timeline", "progress", "data-grid"],
  },
  {
    slug: "progress",
    title: "Progress",
    group: "data-display",
    description:
      "Base UI の Progress を土台にした進捗バー。数値指定の確定バーと、value={null} の不確定バーの両方を扱えます。",
    keywords: ["Progress", "progress bar", "indeterminate", "loading", "進捗", "プログレス"],
    components: ["Progress"],
    examples: [
      {
        id: "determinate",
        title: "確定バーと不確定バー",
        description:
          "label を渡すとヘッダーにパーセントが表示され、value={null} ではインジケーターが不確定になります。",
        code: `<Progress label="アップロード" value={64} />
<Progress label="仕上げ" max={10} value={8} />
<Progress label="同期を確認中" value={null} />`,
        render: () => <ProgressDemo />,
      },
    ],
    props: [
      {
        name: "value",
        type: "number | null",
        description: "進捗値。null を渡すと不確定（indeterminate）になります。",
      },
      { name: "max", type: "number", defaultValue: "100", description: "最大値。" },
      {
        name: "label",
        type: "string",
        description: "バー上部のラベル。確定時はパーセント表示も併記されます。",
      },
      { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
    ],
    a11y: [
      'Base UI の Progress プリミティブをそのまま使うため、role="progressbar" と aria-valuemin / max / now が付与されます。',
      "value={null} の不確定バーには値が設定されず、読み込み中として扱われます。",
      "label を省略すると視覚的なヘッダーは出ません。画面から文脈が読み取れない場合は label を渡すか、外側で見出しを用意してください。",
    ],
    related: ["scale-progress", "timeline", "alert"],
  },
  {
    slug: "scale-progress",
    title: "ScaleProgress",
    group: "data-display",
    description:
      "目盛り線と目標しきい値マーカーを備えた進捗バー。100% に到達すると右端の値セルがチェックスタンプに切り替わります。",
    keywords: ["ScaleProgress", "progress", "ticks", "threshold", "stamp", "進捗", "目盛り"],
    components: ["ScaleProgress"],
    examples: [
      {
        id: "interactive",
        title: "ボタンで進捗を動かす",
        description: "しきい値 80%、目盛り 10 分割。100% まで進めると完了スタンプが現れます。",
        code: `function ScaleProgressDemo() {
  const [value, setValue] = useState(45);
  const adjust = (delta: number) =>
    setValue((current) => Math.min(100, Math.max(0, current + delta)));

  return (
    <>
      <ScaleProgress label="シール貼り進捗" threshold={80} ticks={10} value={value} />
      <Button onClick={() => adjust(-10)}>-10</Button>
      <Button onClick={() => adjust(10)}>+10</Button>
      <Button onClick={() => setValue(100)}>完了にする</Button>
    </>
  );
}`,
        render: () => <ScaleProgressDemo />,
      },
    ],
    props: [
      { name: "value", type: "number", description: "現在の進捗値。0〜max にクランプされます。" },
      { name: "max", type: "number", defaultValue: "100", description: "最大値。" },
      {
        name: "ticks",
        type: "number",
        defaultValue: "10",
        description: "目盛りの区分数。2〜20 にクランプされます。",
      },
      {
        name: "threshold",
        type: "number",
        description: "目標しきい値の位置にマーカーを表示します。",
      },
      {
        name: "unit",
        type: "string",
        defaultValue: "%",
        description:
          '値の単位。"%" のときは丸めたパーセント、それ以外は「値 + 単位」を表示します。',
      },
      {
        name: "label",
        type: "string",
        description: "バー上部のラベル。省略時は読み上げ名が「進捗」になります。",
      },
      {
        name: "completeStamp",
        type: "boolean",
        defaultValue: "true",
        description: "100% 到達時に右端の値セルをチェックスタンプへ切り替えます。",
      },
      { name: "accent", type: "I484AccentId", description: "バーに適用する和顔料アクセント。" },
      { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
    ],
    a11y: [
      'トラックには role="progressbar" と aria-valuemin / aria-valuemax / aria-valuenow が設定されます。',
      "目盛り線としきい値マーカーは装飾として aria-hidden になっています。",
      "完了スタンプは視覚的な切り替えで、progressbar の aria-valuenow は引き続き 100 を示します。label があるときはそのまま読み上げ名になります。",
    ],
    related: ["progress", "rolling-value", "spec-grid"],
  },
  {
    slug: "rolling-value",
    title: "RollingValue",
    group: "data-display",
    description:
      "数字が変わると 1 桁ずつ縦にローリングして切り替わる値表示。接頭辞・接尾辞や最小幅を指定でき、SpecGrid の中でも使われます。",
    keywords: ["RollingValue", "counter", "number", "animation", "ローリング", "数値"],
    components: ["RollingValue"],
    examples: [
      {
        id: "interactive",
        title: "ボタンで値を増減",
        description: "directional を有効にすると、増加で上、減少で下へローリングします。",
        code: `function RollingValueDemo() {
  const [value, setValue] = useState(1280);

  return (
    <>
      <span style={{ fontSize: "1.75rem" }}>
        <RollingValue
          directional
          minWidth="6ch"
          prefix="¥"
          suffix="/月"
          value={value}
        />
      </span>
      <Button onClick={() => setValue((v) => Math.max(0, v - 100))}>-100</Button>
      <Button onClick={() => setValue((v) => v + 100)}>+100</Button>
    </>
  );
}`,
        render: () => <RollingValueDemo />,
      },
    ],
    props: [
      {
        name: "value",
        type: "string | number",
        description: "表示する値。文字列は桁ごとに、数値は文字列化して桁ごとにローリングします。",
      },
      { name: "prefix", type: "string", description: "値の前に表示する接頭辞。" },
      { name: "suffix", type: "string", description: "値の後に表示する接尾辞。" },
      {
        name: "directional",
        type: "boolean",
        defaultValue: "false",
        description: "数値として解釈できる場合に、増加は上向き・減少は下向きのローリングにします。",
      },
      {
        name: "minWidth",
        type: "string",
        description: '桁数の変化で幅が揺れないようにする最小幅（例: "6ch"）。',
      },
      { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
    ],
    a11y: [
      "値はスパン内のテキストとして DOM に存在し、接頭辞と接尾辞を含めてそのまま読み上げられます。",
      "ローリングの向きは視覚的な演出で、値の意味は変わりません。",
      "値の更新を支援技術へ即時に通知したい場合は、外側の要素を aria-live などでラップしてください。",
    ],
    related: ["statistic", "scale-progress", "spec-grid"],
  },
  {
    slug: "spec-grid",
    title: "SpecGrid / SpecRow",
    group: "data-display",
    description:
      "仕様シート向けの数値グリッド。SpecGrid は items 配列か SpecRow の子要素から構成でき、コード・増減デルタ・等幅表示・数値ローリングを備えます。",
    keywords: ["SpecGrid", "SpecRow", "spec", "delta", "metrics", "仕様", "グリッド"],
    components: ["SpecGrid", "SpecRow"],
    examples: [
      {
        id: "items",
        title: "items 配列とデルタ表示",
        description: "コード・ローリング値・トーンつきデルタを 3 列で並べます。",
        code: `const items: SpecGridItem[] = [
  {
    key: "components",
    code: "01",
    label: "収録コンポーネント",
    value: 42,
    delta: { label: "+4 先月比", tone: "positive" },
  },
  {
    key: "size",
    code: "02",
    label: "バンドルサイズ",
    value: "18.4",
    mono: true,
    delta: { label: "-2.1% 圧縮", tone: "accent" },
  },
  {
    key: "tests",
    code: "03",
    label: "テスト件数",
    value: 128,
    delta: { label: "±0 前週比", tone: "neutral" },
  },
];

<SpecGrid columns={3} items={items} />`,
        render: () => <SpecGridItemsDemo />,
      },
      {
        id: "rows",
        title: "子要素に SpecRow を並べる",
        description:
          "items を省略し、SpecRow に label / value / unit を渡して 2 列グリッドにします。",
        code: `<SpecGrid columns={2}>
  <SpecRow label="フレーム時間" unit="ms" value={16.7} />
  <SpecRow label="メモリ" unit="MB" value={142} />
  <SpecRow label="初回描画" unit="s" value={0.8} />
  <SpecRow label="同時選択" unit="件" value={3} />
</SpecGrid>`,
        render: () => <SpecGridRowsDemo />,
      },
    ],
    props: [
      {
        name: "items",
        type: "readonly SpecGridItem[]",
        description: "指定すると配列から項目を描画します。省略時は children を描画します。",
      },
      {
        name: "columns",
        type: "1 | 2 | 3 | 4",
        description: "列数。省略時は items 指定で 3、children 指定で 1 になります。",
      },
      {
        name: "accent",
        type: "I484AccentId",
        description: "グリッド全体に適用する和顔料アクセント。",
      },
      { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
      {
        name: "children",
        type: "ReactNode",
        description: "items を省略したときに配置する SpecRow など。",
      },
      { name: "items[].code", type: "string", description: "ラベルの前に置くコード番号。" },
      {
        name: "items[].mono",
        type: "boolean",
        description: "値の等幅表示。文字列・数値では既定で true、それ以外は false。",
      },
      {
        name: "items[].rolling",
        type: "boolean",
        defaultValue: "true",
        description: "文字列・数値の変化を RollingValue でローリング表示します（false で無効）。",
      },
      {
        name: "items[].delta",
        type: '{ label: string; tone?: "neutral" | "positive" | "negative" | "accent" }',
        description: "値の横に表示する増減ラベル。tone の既定は neutral。",
      },
      {
        name: "items[].accent",
        type: "I484AccentId",
        description: "項目単位で上書きするアクセント。",
      },
      { name: "SpecRow label", type: "string", description: "項目の見出し。" },
      {
        name: "SpecRow value",
        type: "ReactNode",
        description: "表示する値。文字列・数値は既定でローリングします。",
      },
      { name: "SpecRow unit", type: "string", description: "値の後に添える単位。" },
      {
        name: "SpecRow animateValue",
        type: "boolean",
        defaultValue: "true",
        description: "文字列・数値の変化を RollingValue でアニメーションします。",
      },
      { name: "SpecRow minValueWidth", type: "string", description: '値の最小幅（例: "4ch"）。' },
      { name: "SpecRow className", type: "string", description: "行要素に付与するクラス。" },
    ],
    a11y: [
      "SpecGrid は <dl>、SpecRow は <div> 内の <dt>/<dd> として実装され、ラベルと値の対応が読み上げられます。",
      "コード番号はラベルと同じ <dt> 内にあるため、ラベルと一緒に読み上げられます。",
      "デルタのトーンは色の指定なので、符号や「前月比」などの文言を delta.label に含めて色だけに頼らないようにしてください。",
      "items の文字列・数値は RollingValue を通り、値はテキストとしてそのまま読み上げられます。",
    ],
    related: ["spec-list", "statistic", "rolling-value"],
  },
  {
    slug: "spec-list",
    title: "SpecList",
    group: "data-display",
    description:
      "ラベル幅を揃えたキー・バリューの仕様リスト。ラベル列の幅を数値または CSS 値で指定でき、値ごとに等幅表示を選べます。",
    keywords: ["SpecList", "spec", "key value", "labelWidth", "mono", "仕様リスト", "定義リスト"],
    components: ["SpecList"],
    examples: [
      {
        id: "width-mono",
        title: "labelWidth と mono 指定",
        description: "ラベル幅 120px に固定し、パッケージ名とバージョンを等幅で表示します。",
        code: `<SpecList
  labelWidth={120}
  items={[
    { key: "pkg", label: "パッケージ", mono: true, value: "@ishibashi/i484-ui" },
    { key: "version", label: "バージョン", mono: true, value: "0.1.0" },
    { key: "tokens", label: "トークン", value: "24 和顔料 × 2 土台テーマ" },
    { key: "license", label: "ライセンス", value: "MIT（同梱フォントは SIL OFL 1.1）" },
  ]}
/>`,
        render: () => <SpecListDemo />,
      },
    ],
    props: [
      {
        name: "items",
        type: "SpecListItem[]",
        description: "key・label・value（任意で mono）を持つ項目の配列。",
      },
      {
        name: "labelWidth",
        type: "number | string",
        defaultValue: "148",
        description: "ラベル列の幅。数値は px として、文字列はそのまま CSS 値として使われます。",
      },
      {
        name: "accent",
        type: "I484AccentId",
        description: "仕様リストに適用する和顔料アクセント。",
      },
      { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
      {
        name: "items[].mono",
        type: "boolean",
        defaultValue: "false",
        description: "値を等幅フォントで表示します。",
      },
    ],
    a11y: [
      "<dl> / <dt> / <dd> としてマークアップされ、ラベルと値の組が読み上げられます。",
      "labelWidth はレイアウト用の指定で、読み上げ順や内容には影響しません。",
      "mono は見た目の指定のみで、値のテキストはそのまま読み上げられます。",
    ],
    related: ["descriptions", "spec-grid", "table"],
  },
  {
    slug: "section-header",
    title: "SectionHeader",
    group: "data-display",
    description:
      "セクションの見出しにコード番号・説明・右側の操作スロットを添えるヘッダーバー。見出しレベル 2 の <h2> として描画されます。",
    keywords: ["SectionHeader", "heading", "section", "action", "見出し", "セクション"],
    components: ["SectionHeader"],
    examples: [
      {
        id: "with-action",
        title: "コード・説明・アクションつき",
        description: "タイトルの前にコード番号、下に説明、右側に操作ボタンを配置します。",
        code: `<SectionHeader
  code="02"
  title="データ表示"
  description="表・統計・タイムラインで情報の密度を揃えるセクション。"
  action={<Button size="sm" variant="secondary">エクスポート</Button>}
/>

<SectionHeader title="補足情報" />`,
        render: () => <SectionHeaderDemo />,
      },
    ],
    props: [
      { name: "title", type: "string", description: "セクションの見出しテキスト。" },
      { name: "code", type: "string", description: "見出しの前に「コード.」として表示する番号。" },
      { name: "description", type: "string", description: "見出しの下に表示する説明文。" },
      { name: "action", type: "ReactNode", description: "右端に配置する操作ボタンなどの要素。" },
      {
        name: "accent",
        type: "I484AccentId",
        description: "見出しマークなどに適用する和顔料アクセント。",
      },
      { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
    ],
    a11y: [
      "見出しは <h2> として描画されるため、ページの見出し階層を飛ばさない順序で配置してください（h1 の下など）。",
      "code は見出し内に「02.」のように含まれ、タイトルと一緒に読み上げられます。",
      "action に置くボタンやリンクには、内容が伝わるテキストまたは aria-label を付けてください。",
    ],
    related: ["alert", "descriptions", "spec-list"],
  },
  {
    slug: "alert",
    title: "Alert",
    group: "data-display",
    description:
      "ページ内のメッセージを伝えるインラインの通知帯。neutral / accent / success / warning / danger の 5 トーンと、説明・操作ボタンのスロットを備えます。",
    keywords: ["Alert", "callout", "banner", "notification", "通知", "アラート"],
    components: ["Alert"],
    examples: [
      {
        id: "tones",
        title: "5 トーンの表示",
        description: "neutral から danger まで、アイコンと枠の色がトーンに応じて切り替わります。",
        code: `<Alert title="お知らせ" description="通常の補足やお知らせに使います。" />
<Alert tone="accent" title="アクセント" description="注目してほしい情報を強調します。" />
<Alert tone="success" title="保存しました" description="変更は自動で同期されます。" />
<Alert
  tone="warning"
  title="残り容量が少なくなっています"
  description="不要な下書きを整理してください。"
/>
<Alert
  tone="danger"
  title="同期に失敗しました"
  description="接続を確認して再試行してください。"
/>`,
        render: () => <AlertTonesDemo />,
      },
      {
        id: "action",
        title: "操作ボタン付き",
        description: "action スロットにボタンを置き、状態に応じてトーンと文言を切り替えます。",
        code: `function AlertActionDemo() {
  const [saved, setSaved] = useState(false);

  return (
    <Alert
      tone={saved ? "success" : "warning"}
      title={saved ? "保存しました" : "未保存の変更があります"}
      description={
        saved
          ? "変更はローカルに保存されました。"
          : "保存するまでこのタブを閉じないでください。"
      }
      action={
        <Button
          size="sm"
          variant={saved ? "soft" : "primary"}
          onClick={() => setSaved((current) => !current)}
        >
          {saved ? "元に戻す" : "保存する"}
        </Button>
      }
    />
  );
}`,
        render: () => <AlertActionDemo />,
      },
    ],
    props: [
      { name: "title", type: "ReactNode", description: "通知の見出し（<strong> で表示）。" },
      { name: "description", type: "ReactNode", description: "見出しの下に表示する説明文。" },
      {
        name: "tone",
        type: "neutral | accent | success | warning | danger",
        defaultValue: "neutral",
        description:
          '色とアイコンのトーン。danger は role="alert"、それ以外は role="status" になります。',
      },
      { name: "action", type: "ReactNode", description: "右側に配置する操作ボタンなど。" },
      { name: "className", type: "string", description: "ルート要素に付与するクラス。" },
      {
        name: "...props",
        type: "HTMLAttributes<HTMLDivElement>",
        description: "title を除く div のネイティブ属性（id・onClick・aria-* など）。",
      },
    ],
    a11y: [
      'tone="danger" のときは role="alert" になり、それ以外は role="status" として読み上げられます。',
      "左端のアイコンは aria-hidden で、色やアイコンに頼らず title と description のテキストで内容を伝えます。",
      "title は <strong> であり見出し要素ではないため、ページ構造の見出しとしては使えません。",
      "action のボタンには、見た目とは別に内容が分かるテキストや aria-label を用意してください。",
    ],
    related: ["section-header", "progress", "timeline"],
  },
];
