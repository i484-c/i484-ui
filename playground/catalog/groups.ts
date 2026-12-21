import type { CatalogGroupDef } from "./types.ts";

export const CATALOG_GROUPS: readonly CatalogGroupDef[] = [
  {
    id: "docs",
    label: "ガイド",
    section: "docs",
    description: "導入・テーマ・i18n/RTL・アクセシビリティ・セキュリティのガイド",
  },
  {
    id: "foundations",
    label: "基盤",
    section: "foundations",
    description: "色・書体・モーション・トークンの設計基盤",
  },
  {
    id: "layout",
    label: "レイアウト",
    section: "components",
    description: "ページ骨格と余白を整える配置プリミティブ",
  },
  {
    id: "typography",
    label: "タイポグラフィ",
    section: "components",
    description: "見出し・本文・リンク・コード・キーキャップ",
  },
  {
    id: "actions",
    label: "アクション・状態",
    section: "components",
    description: "操作ボタン、ローダー、選択レール、結果表示",
  },
  {
    id: "forms",
    label: "フォーム",
    section: "components",
    description: "入力・選択・検証・タグ・カラーピッカー",
  },
  {
    id: "date-time",
    label: "日付・時刻",
    section: "components",
    description: "カレンダー、日付ピッカー、時刻ピッカー",
  },
  {
    id: "cards",
    label: "カード・メディア",
    section: "components",
    description: "粒立ちカード、デッキ、メディア、アート、バッジ",
  },
  {
    id: "data-display",
    label: "データ表示",
    section: "components",
    description: "テーブル、グリッド、統計、タイムライン、カルーセル",
  },
  {
    id: "navigation",
    label: "ナビゲーション",
    section: "components",
    description: "タブ、パンくず、ページ送り、ステップ、メニュー",
  },
  {
    id: "overlays",
    label: "オーバーレイ・通知",
    section: "components",
    description: "ダイアログ、ドロワー、ポップオーバー、トースト、ツアー",
  },
  {
    id: "tree",
    label: "ツリー・カスケード",
    section: "components",
    description: "階層ツリー、ツリー選択、カスケード選択",
  },
  {
    id: "theming",
    label: "テーマ・プレゼンテーション",
    section: "components",
    description: "テーマ操作、色スウォッチ、スライド・カメラ埋め込み",
  },
  {
    id: "signature",
    label: "シグネチャー粒",
    section: "components",
    description: "5語彙モーションとモバイル操作を備えた固有コンポーネント",
  },
] as const;

export const GROUP_MAP = new Map(CATALOG_GROUPS.map((group) => [group.id, group]));

export const DOCS_GROUP_ORDER = ["docs", "foundations"] as const;
export const COMPONENT_GROUP_ORDER = [
  "layout",
  "typography",
  "actions",
  "forms",
  "date-time",
  "cards",
  "data-display",
  "navigation",
  "overlays",
  "tree",
  "theming",
  "signature",
] as const;
