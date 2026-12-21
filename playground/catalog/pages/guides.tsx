import { useState } from "react";

import { Button } from "../../../src/components/button.tsx";
import { Field, Input } from "../../../src/components/forms.tsx";
import {
  useI484Direction,
  useI484I18n,
  useI484Locale,
  useI484T,
} from "../../../src/components/i18n.tsx";
import type { I484Direction } from "../../../src/components/i18n.tsx";
import { I484Provider } from "../../../src/components/provider.tsx";
import { ThemeControls } from "../../../src/components/structure.tsx";
import { Badge, Card, CardBody, CardWell } from "../../../src/components/surface.tsx";
import { Code, Heading, Link, Text } from "../../../src/components/typography.tsx";
import type { I484AccentId, I484ThemeId, I484TintStrength } from "../../../src/tokens/palette.ts";
import type { CatalogPage } from "../types.ts";
import {
  Callout,
  CodeBlock,
  DemoBox,
  DemoCol,
  DemoGrid,
  DemoRow,
  DocSection,
  InlineCode,
} from "../ui.tsx";

const COMPONENT_INDEX = [
  {
    id: "layout",
    label: "レイアウト",
    href: "#/components/container",
    description: "ページ骨格と余白を整える配置プリミティブ",
    names: "Container / Stack / Grid / SplitHero / ScrollArea",
  },
  {
    id: "typography",
    label: "タイポグラフィ",
    href: "#/components/heading",
    description: "見出し・本文・リンク・コード・キーキャップ",
    names: "Heading / Text / Link / Code / Kbd",
  },
  {
    id: "actions",
    label: "アクション・状態",
    href: "#/components/button",
    description: "操作ボタン、ローダー、選択レール、結果表示",
    names: "Button / IconButton / StatusButton / PororonLoader",
  },
  {
    id: "forms",
    label: "フォーム",
    href: "#/components/field",
    description: "入力・選択・検証・タグ・カラーピッカー",
    names: "Field / Input / Select / Combobox / Slider",
  },
  {
    id: "date-time",
    label: "日付・時刻",
    href: "#/components/calendar",
    description: "カレンダー、日付ピッカー、時刻ピッカー",
    names: "Calendar / DatePicker / TimePicker",
  },
  {
    id: "cards",
    label: "カード・メディア",
    href: "#/components/card",
    description: "粒立ちカード、デッキ、メディア、アート、バッジ",
    names: "Card / CardDeck / CardDetailSheet / Badge",
  },
  {
    id: "data-display",
    label: "データ表示",
    href: "#/components/data-grid",
    description: "テーブル、グリッド、統計、タイムライン、カルーセル",
    names: "DataGrid / Descriptions / Statistic / Timeline",
  },
  {
    id: "navigation",
    label: "ナビゲーション",
    href: "#/components/tabs",
    description: "タブ、パンくず、ページ送り、ステップ、メニュー",
    names: "Tabs / Breadcrumb / Pagination / Steps",
  },
  {
    id: "overlays",
    label: "オーバーレイ・通知",
    href: "#/components/dialog",
    description: "ダイアログ、ドロワー、ポップオーバー、トースト、ツアー",
    names: "Dialog / Drawer / Popover / ToastProvider / Tour",
  },
  {
    id: "tree",
    label: "ツリー・カスケード",
    href: "#/components/tree-view",
    description: "階層ツリー、ツリー選択、カスケード選択",
    names: "TreeView / TreeSelect / Cascader",
  },
  {
    id: "theming",
    label: "テーマ・プレゼンテーション",
    href: "#/components/theme-bar",
    description: "テーマ操作、色スウォッチ、スライド・カメラ埋め込み",
    names: "ThemeBar / ThemeControls / SwatchStrip / SlideEmbed",
  },
  {
    id: "signature",
    label: "シグネチャー粒",
    href: "#/components/hold-confirm-button",
    description: "5語彙モーションとモバイル操作を備えた固有コンポーネント",
    names: "HoldConfirmButton / CollapseGrain / DetentSlider / ThumbSnapSheet",
  },
] as const;

function IntroductionBody() {
  return (
    <>
      <div className="docs-hero">
        <div className="docs-heroCopy">
          <span className="docs-heroEyebrow">GRAIN &amp; DENSE ELASTICITY</span>
          <Heading level={2} size="3xl">
            粒立ちで分ける。
            <br />
            <em style={{ color: "var(--i484-accent-ui)", fontStyle: "normal" }}>
              同じ構造に、色で違う顔を。
            </em>
          </Heading>
          <p className="docs-heroLead">
            <InlineCode>@ishibashi/i484-ui</InlineCode> は、澄んだ淡色シロップ・角の取れた一粒・ 1px
            の輪郭線・密度のある弾力という「粒立ち」の文法を実装した React
            コンポーネントライブラリと、フレームワーク非依存のデザイントークンです。
          </p>
          <div className="docs-heroActions">
            <a className="docs-relatedLink" href="#/docs/installation">
              インストールする
            </a>
            <a className="docs-relatedLink" href="#/docs/theming">
              テーマを整える
            </a>
            <a className="docs-relatedLink" href="#/foundations/colors">
              24 の和顔料を見る
            </a>
          </div>
        </div>
        <div className="docs-heroVisual">
          <Card accent="fukamidori">
            <CardBody>
              <DemoCol>
                <Badge tone="accent" dot>
                  24 pigments × 5 tints
                </Badge>
                <Heading level={3} size="md">
                  一粒のまとまり
                </Heading>
                <CardWell>枠線なしのウェルで、粒の中をやさしく整えます。</CardWell>
                <DemoRow>
                  <Button variant="ghost">キャンセル</Button>
                  <Button variant="primary">保存する</Button>
                  <Link href="#/docs/installation" underline="always">
                    はじめる
                  </Link>
                </DemoRow>
              </DemoCol>
            </CardBody>
          </Card>
        </div>
      </div>

      <DocSection
        description="同じパッケージを、React アプリにも素の HTML / Astro / Vue / Svelte / Slidev にも持ち込めます。"
        title="アーキテクチャ — 2つの実行モード"
      >
        <DemoGrid>
          <DemoBox>
            <Heading level={3} size="md">
              React Mode
            </Heading>
            <p>
              React 19 + TypeScript + CSS Modules。<InlineCode>@base-ui/react</InlineCode> の
              アクセシブルなプリミティブ、<InlineCode>motion</InlineCode> の 5 語彙モーション、
              <InlineCode>@phosphor-icons/react</InlineCode> を土台にしています。
            </p>
            <CodeBlock
              filename="app.tsx"
              code={`import "@ishibashi/i484-ui/styles.css";
import "@ishibashi/i484-ui/fonts.css";
import { Button, I484Provider } from "@ishibashi/i484-ui";

export function App() {
  return (
    <I484Provider theme="light" accent="ai" tint="standard">
      <Button variant="primary">保存する</Button>
    </I484Provider>
  );
}`}
            />
          </DemoBox>
          <DemoBox>
            <Heading level={3} size="md">
              Token-Only Mode
            </Heading>
            <p>
              <InlineCode>@ishibashi/i484-ui/tokens.css</InlineCode> だけで動作します。CSS 変数と{" "}
              <InlineCode>data-i484-*</InlineCode> 属性だけを使うため、React / JS は不要です。
            </p>
            <CodeBlock
              filename="index.html"
              code={`<html lang="ja" data-i484-theme="light" data-i484-accent="ai" data-i484-tint="standard">
  <head>
    <link rel="stylesheet" href="node_modules/@ishibashi/i484-ui/dist/tokens.css" />
    <link rel="stylesheet" href="node_modules/@ishibashi/i484-ui/dist/fonts/fonts.css" />
  </head>
  <body class="i484-root">
    <div style="background: var(--i484-grain); padding: var(--i484-space-4)">
      粒の上に置くテキスト
    </div>
  </body>
</html>`}
            />
          </DemoBox>
        </DemoGrid>
        <Callout title="単一のトークン層" tone="note">
          <p>
            どちらのモードも <InlineCode>src/tokens/tokens.css</InlineCode> を単一のランタイム
            ソースの真実とします。React コンポーネントも Token-Only も同じ CSS 変数（227
            変数）を参照するため、色・形・モーションの見た目がずれません。
          </p>
        </Callout>
      </DocSection>

      <DocSection
        description="ガイドと基盤から目的のページへ進めます。コンポーネント一覧はカテゴリごとに整理されています。"
        title="カタログマップ"
      >
        <div className="docs-categoryGrid">
          {COMPONENT_INDEX.map((group) => (
            <a className="docs-categoryCard" href={group.href} key={group.id}>
              <div className="docs-categoryTop">
                <h3 className="docs-categoryTitle">{group.label}</h3>
                <span className="docs-categoryCount">components</span>
              </div>
              <p className="docs-categoryDesc">{group.description}</p>
              <div className="docs-categoryNames">{group.names}</div>
            </a>
          ))}
        </div>
        <div className="docs-relatedRow">
          <a className="docs-relatedLink" href="#/docs/installation">
            インストール
          </a>
          <a className="docs-relatedLink" href="#/docs/theming">
            テーマ
          </a>
          <a className="docs-relatedLink" href="#/docs/i18n-rtl">
            i18n / RTL
          </a>
          <a className="docs-relatedLink" href="#/docs/accessibility">
            アクセシビリティ
          </a>
          <a className="docs-relatedLink" href="#/docs/security">
            セキュリティ
          </a>
          <a className="docs-relatedLink" href="#/foundations/colors">
            色
          </a>
          <a className="docs-relatedLink" href="#/foundations/typography">
            書体
          </a>
          <a className="docs-relatedLink" href="#/foundations/motion">
            モーション
          </a>
          <a className="docs-relatedLink" href="#/foundations/tokens">
            トークン
          </a>
        </div>
      </DocSection>

      <DocSection
        description="React Mode の最小構成。スタイル、フォント、プロバイダの順に読み込みます。"
        title="クイックスタート"
      >
        <CodeBlock
          filename="install.sh"
          code={`# まずはこれだけ（React Mode の推奨セット）
pnpm add @ishibashi/i484-ui @base-ui/react @phosphor-icons/react motion react react-dom`}
        />
        <CodeBlock
          filename="app.tsx"
          code={`import "@ishibashi/i484-ui/styles.css";
import "@ishibashi/i484-ui/fonts.css";
import { Button, Card, CardBody, CardWell, I484Provider } from "@ishibashi/i484-ui";

export function App() {
  return (
    <I484Provider accent="ai" locale="ja" theme="light" tint="standard">
      <Card>
        <CardBody>
          <CardWell>枠線なしのウェルで、粒の中をやさしく整えます。</CardWell>
          <Button variant="ghost">キャンセル</Button>
          <Button variant="primary">保存する</Button>
        </CardBody>
      </Card>
    </I484Provider>
  );
}`}
        />
        <Callout title="次に読む" tone="tip">
          <p>
            色とテーマの全体像は <a href="#/foundations/colors">色</a> と{" "}
            <a href="#/docs/theming">テーマ</a>、トークンの一覧は{" "}
            <a href="#/foundations/tokens">トークン</a>、実際の部品は{" "}
            <a href="#/components/button">コンポーネント</a> を参照してください。
          </p>
        </Callout>
      </DocSection>

      <DocSection description="迷ったときはこの 5 点に戻ります。" title="設計原則">
        <ul>
          <li>
            <strong>有粒 / 無面</strong> — 前進・確定の操作は{" "}
            <InlineCode>1px solid var(--i484-grain-outline)</InlineCode> と{" "}
            <InlineCode>--i484-control-shadow</InlineCode> の「有粒」、戻る・閉じる・
            キャンセルは透明地の「無面」で表現します。
          </li>
          <li>
            <strong>5 語彙の弾力モーション</strong> — むにっ（押し込み）、すーっ（滑らかな移動）、
            ぷるん（単一オーバーシュート）、きゅぽんっ（2 拍の収まり）、ポロロン（粒のカスケード）。
            キーボード操作は <InlineCode>0ms</InlineCode> で即応します。
          </li>
          <li>
            <strong>24 和顔料 × 5 濃度和シロップ</strong> — ライト / ダークの 2 土台に、WCAG AA
            を定量検証した 24 顔料と <InlineCode>minimal</InlineCode>〜<InlineCode>full</InlineCode>{" "}
            の 5 濃度を掛け合わせます。
          </li>
          <li>
            <strong>アクセシビリティ</strong> — 意味のある HTML を優先し、フォーカスリング、
            キーボード操作、フィールド配線、<InlineCode>prefers-reduced-motion</InlineCode>{" "}
            対応を標準装備します。
          </li>
          <li>
            <strong>セキュリティ</strong> — 未信頼の SVG は DOMPurify と ID
            名前空間化でサニタイズし、埋め込みは安全な sandbox を既定にします。
          </li>
        </ul>
      </DocSection>
    </>
  );
}

function InstallationBody() {
  return (
    <>
      <DocSection
        description="必要なのは npm 互換のパッケージマネージャーだけです。React Mode では React 19 と関連ピアを一緒に追加します。"
        title="インストール"
      >
        <CodeBlock
          filename="terminal"
          code={`# pnpm
pnpm add @ishibashi/i484-ui @base-ui/react @phosphor-icons/react motion react react-dom

# npm / yarn / bun でも同じ
npm install @ishibashi/i484-ui @base-ui/react @phosphor-icons/react motion react react-dom`}
        />
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container keeps wide spec tables keyboard-scrollable */}
        <div className="docs-tableScroll" tabIndex={0}>
          <table className="docs-table">
            <thead>
              <tr>
                <th>モード</th>
                <th>インポート</th>
                <th>必要なもの</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>React Mode</td>
                <td>
                  <InlineCode>@ishibashi/i484-ui</InlineCode> + <InlineCode>styles.css</InlineCode>{" "}
                  / <InlineCode>fonts.css</InlineCode>
                </td>
                <td>
                  React 19+、TypeScript 推奨。ピア依存はすべて optional として宣言されているため、
                  使う機能に応じて追加できます。
                </td>
              </tr>
              <tr>
                <td>Token-Only Mode</td>
                <td>
                  <InlineCode>@ishibashi/i484-ui/tokens.css</InlineCode>（必要なら{" "}
                  <InlineCode>print.css</InlineCode> / <InlineCode>fonts.css</InlineCode> /
                  bridges）
                </td>
                <td>なし。素の CSS のみで、JavaScript / React に依存しません。</td>
              </tr>
            </tbody>
          </table>
        </div>
        <Callout title="ピア依存とライセンス" tone="note">
          <p>
            <InlineCode>react</InlineCode> / <InlineCode>react-dom</InlineCode> /{" "}
            <InlineCode>@base-ui/react</InlineCode> / <InlineCode>@phosphor-icons/react</InlineCode>{" "}
            / <InlineCode>motion</InlineCode> はすべて optional ピアです。コードは
            MIT、同梱フォント（MOBO Patched / Recursive Patched）は SIL OFL 1.1 です。
          </p>
        </Callout>
      </DocSection>

      <DocSection
        description="スタイル → フォント → プロバイダの順で読み込み、アプリ全体を I484Provider で包みます。"
        title="React Mode"
      >
        <CodeBlock
          filename="app.tsx"
          code={`import "@ishibashi/i484-ui/styles.css";
import "@ishibashi/i484-ui/fonts.css";
import { Button, Card, CardBody, CardWell, I484Provider } from "@ishibashi/i484-ui";

export function App() {
  return (
    <I484Provider theme="light" accent="ai" tint="standard" locale="ja" dir="ltr">
      <Card>
        <CardBody>
          <CardWell>枠線なしのウェルで、粒の中をやさしく整えます。</CardWell>
          <Button variant="ghost">キャンセル</Button>
          <Button variant="primary">保存する</Button>
        </CardBody>
      </Card>
    </I484Provider>
  );
}`}
        />
        <p>
          <InlineCode>I484Provider</InlineCode> はテーマ状態（controlled / uncontrolled）、
          <InlineCode>LazyMotion features=&#123;domMax&#125;</InlineCode> と{" "}
          <InlineCode>MotionConfig</InlineCode>、View Transitions、i18n（
          <InlineCode>locale</InlineCode> / <InlineCode>dir</InlineCode> /{" "}
          <InlineCode>messages</InlineCode>）を配線します。既定では{" "}
          <InlineCode>syncDocument=&#123;true&#125;</InlineCode> で{" "}
          <InlineCode>&lt;html&gt;</InlineCode> にテーマと言語属性を同期します。
        </p>
      </DocSection>

      <DocSection
        description="CSS 変数と data 属性だけで、React を使わない環境にも同じ見た目を持ち込めます。"
        title="Token-Only Mode"
      >
        <CodeBlock
          filename="index.html"
          code={`<html lang="ja" data-i484-theme="light" data-i484-accent="ai" data-i484-tint="standard">
  <head>
    <link rel="stylesheet" href="node_modules/@ishibashi/i484-ui/dist/tokens.css" />
    <link rel="stylesheet" href="node_modules/@ishibashi/i484-ui/dist/fonts/fonts.css" />
  </head>
  <body class="i484-root">
    <!-- var(--i484-syrup), var(--i484-grain), var(--i484-well), var(--i484-accent) がそのまま使えます -->
  </body>
</html>`}
        />
        <CodeBlock
          filename="panel.css"
          code={`.panel {
  background: var(--i484-grain);
  border: 1px solid var(--i484-grain-outline);
  border-radius: var(--i484-radius-card);
  color: var(--i484-ink);
  padding: var(--i484-space-5);
}

/* 領域ごとの局所オーバーライド（JS 不要） */
.card {
  --i484-accent: var(--i484-pigment-toki);
}`}
        />
        <p>
          フォントは同梱です。<InlineCode>@ishibashi/i484-ui/fonts.css</InlineCode> が{" "}
          <InlineCode>MOBO Patched</InlineCode>（16 unicode-range チャンク × 4 ウェイト = 64 の{" "}
          <InlineCode>@font-face</InlineCode>）と <InlineCode>Recursive Patched</InlineCode>（2{" "}
          <InlineCode>@font-face</InlineCode>
          ）をローカルから読み込み、外部 CDN リクエストは発生しません。
        </p>
      </DocSection>

      <DocSection
        description="パッケージエントリには use client バナーが付与されているため、App Router のクライアント境界からそのまま使えます。"
        title="Next.js App Router と SSR"
      >
        <CodeBlock
          filename="app/providers.tsx"
          code={`"use client";

import "@ishibashi/i484-ui/styles.css";
import "@ishibashi/i484-ui/fonts.css";
import { I484Provider } from "@ishibashi/i484-ui";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <I484Provider theme="light" accent="ai" locale="ja">
      {children}
    </I484Provider>
  );
}`}
        />
        <Callout title="SSR の注意点" tone="warning">
          <p>
            React エントリはクライアントコンポーネントです。サーバーコンポーネントから
            テーマ操作やフックを使う場合は、<InlineCode>"use client"</InlineCode> を付けた
            ラッパーに閉じ込めてください。<InlineCode>@ishibashi/i484-ui/tokens</InlineCode> /{" "}
            <InlineCode>motion</InlineCode> と CSS サブパスはサーバー安全で、SSR 時に未サニタイズの
            SVG や DOM 依存の処理は出力されません。
          </p>
        </Callout>
      </DocSection>

      <DocSection
        description="用途に応じてサブパスを使い分けます。CSS は sideEffects として扱われます。"
        title="エントリーポイント"
      >
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container keeps wide spec tables keyboard-scrollable */}
        <div className="docs-tableScroll" tabIndex={0}>
          <table className="docs-table">
            <thead>
              <tr>
                <th>サブパス</th>
                <th>内容</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <InlineCode>@ishibashi/i484-ui</InlineCode>
                </td>
                <td>React コンポーネント、フック、トークン定数、モーション定数、型</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>@ishibashi/i484-ui/tokens</InlineCode>
                </td>
                <td>パレット、テーマ定義、WCAG コントラストヘルパー、アクセントガード</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>@ishibashi/i484-ui/motion</InlineCode>
                </td>
                <td>5 語彙のスプリング、トランジション、バリアント</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>@ishibashi/i484-ui/styles.css</InlineCode>
                </td>
                <td>全コンポーネントスタイル + 同梱 tokens.css</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>@ishibashi/i484-ui/tokens.css</InlineCode>
                </td>
                <td>フレームワーク非依存のトークン層</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>@ishibashi/i484-ui/print.css</InlineCode>
                </td>
                <td>印刷向けユーティリティ</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>@ishibashi/i484-ui/fonts.css</InlineCode>
                </td>
                <td>同梱フォントフェイス（MOBO Patched / Recursive Patched）</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>@ishibashi/i484-ui/tokens.json</InlineCode>
                </td>
                <td>W3C DTCG 形式のトークン出力</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>@ishibashi/i484-ui/tokens.figma.json</InlineCode>
                </td>
                <td>Tokens Studio（Figma プラグイン）用の単一セット出力</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>@ishibashi/i484-ui/bridges/svg-art.css</InlineCode> /{" "}
                  <InlineCode>bridges/slides.css</InlineCode>
                </td>
                <td>i484-svg-art / i484-slides 向けのカラーブリッジ</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>@ishibashi/i484-ui/package.json</InlineCode>
                </td>
                <td>パッケージメタデータ</td>
              </tr>
            </tbody>
          </table>
        </div>
      </DocSection>

      <DocSection description="ローカル開発と検証のためのスクリプトです。" title="スクリプト">
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container keeps wide spec tables keyboard-scrollable */}
        <div className="docs-tableScroll" tabIndex={0}>
          <table className="docs-table">
            <thead>
              <tr>
                <th>コマンド</th>
                <th>内容</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <InlineCode>pnpm dev</InlineCode>
                </td>
                <td>
                  カタログを <InlineCode>http://localhost:4320</InlineCode> で起動
                </td>
              </tr>
              <tr>
                <td>
                  <InlineCode>pnpm check</InlineCode>
                </td>
                <td>
                  lint + typecheck + unit/a11y tests + catalog coverage + contrast + token audit
                </td>
              </tr>
              <tr>
                <td>
                  <InlineCode>pnpm check:catalog</InlineCode>
                </td>
                <td>全エクスポート UI コンポーネントのカタログ掲載を検証</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>pnpm test</InlineCode>
                </td>
                <td>Vitest unit / a11y tests</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>pnpm test:e2e</InlineCode>
                </td>
                <td>Playwright ブラウザスモークテスト</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>pnpm build</InlineCode>
                </td>
                <td>ライブラリ + CSS + tokens JSON + フォントのビルド</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>pnpm build:playground</InlineCode>
                </td>
                <td>カタログの静的ビルド（GitHub Pages 用）</td>
              </tr>
            </tbody>
          </table>
        </div>
      </DocSection>
    </>
  );
}

function ThemingDemo() {
  const [theme, setTheme] = useState<I484ThemeId>("light");
  const [accent, setAccent] = useState<I484AccentId>("ai");
  const [tint, setTint] = useState<I484TintStrength>("standard");

  return (
    <I484Provider accent={accent} syncDocument={false} theme={theme} tint={tint}>
      <DemoBox>
        <DemoCol>
          <ThemeControls
            accent={accent}
            onAccentChange={setAccent}
            onThemeChange={setTheme}
            onTintChange={setTint}
            showHex
            theme={theme}
            tint={tint}
          />
          <Card>
            <CardBody>
              <Text as="p" size="lg" weight="bold">
                ローカルプレビュー
              </Text>
              <Text as="p" size="sm" tone="muted">
                theme=<Code>{theme}</Code> / accent=<Code>{accent}</Code> / tint=
                <Code>{tint}</Code>
              </Text>
              <CardWell>
                このプレビューは <Code>syncDocument=&#123;false&#125;</Code>{" "}
                の入れ子プロバイダで描画しています。
              </CardWell>
            </CardBody>
          </Card>
        </DemoCol>
      </DemoBox>
    </I484Provider>
  );
}

function ThemingBody() {
  return (
    <>
      <DocSection
        description="2 土台 × 24 和顔料 × 5 段階の OKLCH シロップ濃度。掛け合わせはすべて CSS 変数の派生で解決します。"
        title="テーマモデル"
      >
        <DemoGrid>
          <DemoBox>
            <Heading level={3} size="md">
              2 土台
            </Heading>
            <p>
              <InlineCode>light</InlineCode> / <InlineCode>dark</InlineCode>。実際の背景・文字・
              罫線は派生トークン（<InlineCode>--i484-syrup</InlineCode> /{" "}
              <InlineCode>--i484-grain</InlineCode> / <InlineCode>--i484-ink</InlineCode>）が
              受け持ちます。
            </p>
          </DemoBox>
          <DemoBox>
            <Heading level={3} size="md">
              24 和顔料
            </Heading>
            <p>
              <InlineCode>ai</InlineCode>（藍・既定）、<InlineCode>kihada</InlineCode>、
              <InlineCode>fukamidori</InlineCode>、<InlineCode>shu</InlineCode> など 24 色。
              すべて対応するインクに対して WCAG AA（≥ 4.5:1）を満たします。
            </p>
          </DemoBox>
          <DemoBox>
            <Heading level={3} size="md">
              5 濃度
            </Heading>
            <p>
              <InlineCode>minimal</InlineCode> / <InlineCode>standard</InlineCode> /{" "}
              <InlineCode>deep</InlineCode> / <InlineCode>rich</InlineCode> /{" "}
              <InlineCode>full</InlineCode>。シロップ・ウェル・罫線の色寄せを段階的に強めます。
            </p>
          </DemoBox>
        </DemoGrid>
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container keeps wide spec tables keyboard-scrollable */}
        <div className="docs-tableScroll" tabIndex={0}>
          <table className="docs-table">
            <thead>
              <tr>
                <th>濃度</th>
                <th>名前</th>
                <th>役割</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <InlineCode>minimal</InlineCode>
                </td>
                <td>ミニマル</td>
                <td>ごく薄い色寄せ。情報量の多い画面や既存ブランドに馴染ませたいとき。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>standard</InlineCode>
                </td>
                <td>スタンダード</td>
                <td>既定のバランス。粒立ちと余白がもっとも素直に見えます。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>deep</InlineCode>
                </td>
                <td>ディープ</td>
                <td>背景とウェルに顔料をしっかり寄せ、面のまとまりを強調します。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>rich</InlineCode>
                </td>
                <td>色画用紙</td>
                <td>
                  キャンバス全体に発色を出しつつ、文字インクを自動クランプして白飛びを防ぎます。
                </td>
              </tr>
              <tr>
                <td>
                  <InlineCode>full</InlineCode>
                </td>
                <td>フル</td>
                <td>
                  シロップを顔料で満たすベタ面寄りのモード。高輝度顔料では墨インクに切り替わります。
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          高輝度の顔料（<InlineCode>kihada</InlineCode> / <InlineCode>suna</InlineCode> など）は
          インクが自動で墨（<InlineCode>#161616</InlineCode>）になり、
          <InlineCode>rich</InlineCode> / <InlineCode>full</InlineCode> でも白飛びしません。
        </p>
      </DocSection>

      <DocSection
        description="テーマは I484Provider で制御できます。ライブに切り替えて、色寄せとコントラストの変化を確認してください。"
        title="ライブデモ — テーマ・顔料・濃度"
      >
        <ThemingDemo />
        <Callout title="html 属性は effect で同期されます" tone="note">
          <p>
            <InlineCode>I484Provider</InlineCode> は既定の{" "}
            <InlineCode>syncDocument=&#123;true&#125;</InlineCode> のとき、
            <InlineCode>useIsomorphicLayoutEffect</InlineCode>（ブラウザでは{" "}
            <InlineCode>useLayoutEffect</InlineCode>）で <InlineCode>&lt;html&gt;</InlineCode> の{" "}
            <InlineCode>data-i484-theme</InlineCode> / <InlineCode>data-i484-accent</InlineCode> /{" "}
            <InlineCode>data-i484-tint</InlineCode> / <InlineCode>data-i484-print</InlineCode> /{" "}
            <InlineCode>data-i484-reduced-motion</InlineCode> と <InlineCode>lang</InlineCode> /{" "}
            <InlineCode>dir</InlineCode> を書き込みます。ポータルされた Dialog / Popover / Select
            も同じトークンを継承します。 入れ子のプレビューや一部分だけ別テーマにしたい場合は{" "}
            <InlineCode>syncDocument=&#123;false&#125;</InlineCode>{" "}
            とし、プロバイダのラッパー要素に属性を閉じます。
          </p>
        </Callout>
        <p>
          テーマ操作用の部品には、土台・顔料・濃度をまとめて操作する{" "}
          <InlineCode>ThemeControls</InlineCode> のほか、1 行に収まる{" "}
          <InlineCode>ThemeBar</InlineCode>、カスタム <InlineCode>#RRGGBB</InlineCode> も選べる{" "}
          <InlineCode>PigmentPicker</InlineCode>、矢印キーで顔料を移動できる{" "}
          <InlineCode>SwatchStrip</InlineCode> があります。現在のテーマ状態と切り替え関数は{" "}
          <InlineCode>useI484Theme()</InlineCode> から取得できます。
        </p>
      </DocSection>

      <DocSection
        description="I484Provider の全テーマ関連プロパティです。制御・非制御のどちらでも使えます。"
        title="I484Provider の Props"
      >
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container keeps wide spec tables keyboard-scrollable */}
        <div className="docs-tableScroll" tabIndex={0}>
          <table className="docs-table">
            <thead>
              <tr>
                <th>Prop</th>
                <th>型</th>
                <th>既定値</th>
                <th>説明</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <InlineCode>theme</InlineCode>
                </td>
                <td>
                  <InlineCode>I484ThemeId</InlineCode>
                </td>
                <td>—</td>
                <td>
                  制御モードの土台（<InlineCode>"light" | "dark"</InlineCode>）。
                </td>
              </tr>
              <tr>
                <td>
                  <InlineCode>defaultTheme</InlineCode>
                </td>
                <td>
                  <InlineCode>I484ThemeId</InlineCode>
                </td>
                <td>
                  <InlineCode>"light"</InlineCode>
                </td>
                <td>非制御の初期土台。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>accent</InlineCode>
                </td>
                <td>
                  <InlineCode>I484AccentValue</InlineCode>
                </td>
                <td>—</td>
                <td>
                  制御モードの顔料 ID またはカスタム <InlineCode>#RRGGBB</InlineCode>。
                </td>
              </tr>
              <tr>
                <td>
                  <InlineCode>defaultAccent</InlineCode>
                </td>
                <td>
                  <InlineCode>I484AccentValue</InlineCode>
                </td>
                <td>
                  <InlineCode>"ai"</InlineCode>
                </td>
                <td>非制御の初期アクセント。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>tint</InlineCode>
                </td>
                <td>
                  <InlineCode>I484TintStrength</InlineCode>
                </td>
                <td>—</td>
                <td>制御モードのシロップ濃度。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>defaultTint</InlineCode>
                </td>
                <td>
                  <InlineCode>I484TintStrength</InlineCode>
                </td>
                <td>
                  <InlineCode>"standard"</InlineCode>
                </td>
                <td>非制御の初期濃度。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>onThemeChange</InlineCode> / <InlineCode>onAccentChange</InlineCode> /{" "}
                  <InlineCode>onTintChange</InlineCode>
                </td>
                <td>各値のコールバック</td>
                <td>—</td>
                <td>制御・非制御の両方で変更を通知します。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>reducedMotion</InlineCode> /{" "}
                  <InlineCode>onReducedMotionChange</InlineCode>
                </td>
                <td>
                  <InlineCode>boolean</InlineCode>
                </td>
                <td>
                  <InlineCode>false</InlineCode>（OS 設定に従う）
                </td>
                <td>
                  モーションを強制的に抑制。OS の <InlineCode>prefers-reduced-motion</InlineCode>{" "}
                  は既定で尊重されます。
                </td>
              </tr>
              <tr>
                <td>
                  <InlineCode>printMode</InlineCode>
                </td>
                <td>
                  <InlineCode>"default" | "paper-safe"</InlineCode>
                </td>
                <td>
                  <InlineCode>"default"</InlineCode>
                </td>
                <td>
                  印刷時にライトの紙面へ固定する <InlineCode>paper-safe</InlineCode>{" "}
                  を選択できます。
                </td>
              </tr>
              <tr>
                <td>
                  <InlineCode>syncDocument</InlineCode>
                </td>
                <td>
                  <InlineCode>boolean</InlineCode>
                </td>
                <td>
                  <InlineCode>true</InlineCode>
                </td>
                <td>
                  <InlineCode>&lt;html&gt;</InlineCode> へ属性を同期。{" "}
                  <InlineCode>false</InlineCode> ならラッパー内に局所化します。
                </td>
              </tr>
              <tr>
                <td>
                  <InlineCode>locale</InlineCode> / <InlineCode>dir</InlineCode> /{" "}
                  <InlineCode>messages</InlineCode>
                </td>
                <td>
                  <InlineCode>string</InlineCode> / <InlineCode>I484Direction</InlineCode> /{" "}
                  <InlineCode>I484Messages</InlineCode>
                </td>
                <td>
                  <InlineCode>"ja"</InlineCode> / <InlineCode>auto</InlineCode> / —
                </td>
                <td>i18n と文字方向。詳細は i18n / RTL ガイドを参照。</td>
              </tr>
            </tbody>
          </table>
        </div>
        <CodeBlock
          filename="controlled-theme.tsx"
          code={`const [theme, setTheme] = useState<I484ThemeId>("light");
const [accent, setAccent] = useState<I484AccentValue>("ai");
const [tint, setTint] = useState<I484TintStrength>("standard");

<I484Provider
  accent={accent}
  onAccentChange={setAccent}
  onThemeChange={setTheme}
  onTintChange={setTint}
  theme={theme}
  tint={tint}
>
  …
</I484Provider>`}
        />
      </DocSection>

      <DocSection
        description="カスタム色は I484AccentValue の #RRGGBB 形式で渡せます。"
        title="カスタムアクセントと局所オーバーライド"
      >
        <CodeBlock
          filename="custom-accent.tsx"
          code={`<I484Provider accent="#7A5CFF">…</I484Provider>

// 相対輝度 0.197 を境に、インクは #161616 または #FFFFFF に自動決定されます`}
        />
        <p>
          カスタムアクセントでは、プロバイダが <InlineCode>--_i484-accent-src</InlineCode> /{" "}
          <InlineCode>--_i484-accent-ink-src</InlineCode> /{" "}
          <InlineCode>--_i484-accent-hl</InlineCode> を計算して CSS
          変数として渡します。輝度からインクの明暗と高輝度クランプを自動で切り替えるため、
          文字とのコントラストが破綻しにくい構成です。複数色を使いたい画面では、テーマ全体ではなく
          カードやセクション単位の局所オーバーライドを推奨します。
        </p>
        <CodeBlock
          filename="local-overrides.tsx"
          code={`// React: Card の accent / surface props
<Card accent="toki" surface="accent" surfaceFill="solid">
  <CardBody>朱寄りのベタ面カード</CardBody>
</Card>

// HTML / CSS: 属性だけで局所テーマを切り替え
<section data-i484-accent="toki" data-i484-tint="deep">…</section>
<div data-i484-accent="fukamidori" data-i484-surface="accent" data-i484-surface-fill="solid">
  …
</div>`}
        />
        <Callout title="1 枚のカードに 1 つの顔料" tone="tip">
          <p>
            顔料は「面」に 1 色。局所 <InlineCode>data-i484-accent</InlineCode>{" "}
            は派生トークンをその要素のスコープで再計算するため、親テーマと混ざらずに色を切り替えられます。
          </p>
        </Callout>
      </DocSection>

      <DocSection
        description="印刷時は紙面の読みやすさを優先し、ダークテーマからでもライトの紙面へ固定できます。"
        title="印刷（paper-safe）"
      >
        <CodeBlock
          filename="print.tsx"
          code={`<I484Provider printMode="paper-safe">
  …
</I484Provider>

// または属性で直接指定
<html data-i484-print="paper-safe">`}
        />
        <p>
          <InlineCode>printMode="paper-safe"</InlineCode> は{" "}
          <InlineCode>data-i484-print="paper-safe"</InlineCode> を出力し、
          <InlineCode>@media print</InlineCode>{" "}
          下でベース背景・文字・罫線をライトの紙面値に固定します。 さらに{" "}
          <InlineCode>print.css</InlineCode> がアニメーション・影・遷移を落とし、
          <InlineCode>.i484-print-hide</InlineCode> / <InlineCode>.i484-screen-only</InlineCode>{" "}
          で操作系の装飾を隠せます。改ページを避けたい要素には{" "}
          <InlineCode>.i484-print-avoid-break</InlineCode> を付けます。
        </p>
      </DocSection>

      <DocSection
        description="色・形・モーションを機械可読なトークンとしてデザインツールへ持ち出せます。"
        title="DTCG tokens.json と Figma tokens.figma.json"
      >
        <p>
          <InlineCode>pnpm build</InlineCode> が <InlineCode>dist/tokens.json</InlineCode>（W3C
          Design Tokens Community Group 形式）と <InlineCode>dist/tokens.figma.json</InlineCode>
          （Tokens Studio / Figma
          プラグイン用の単一セット形式）を生成します。前者は色（顔料メタデータ付き）・
          セマンティック色・タイポグラフィ・余白・角丸・サイズ・モーションの duration / easing
          を含み、スプリングは <InlineCode>$extensions.com.i484.springs</InlineCode> に入ります。
        </p>
        <div className="docs-relatedRow">
          <a className="docs-relatedLink" href="#/foundations/tokens">
            トークン一覧
          </a>
          <a className="docs-relatedLink" href="#/foundations/colors">
            色の基盤
          </a>
        </div>
      </DocSection>
    </>
  );
}

function I18nReadout() {
  const { formatDate, formatNumber, locale } = useI484I18n();
  const t = useI484T();
  const direction = useI484Direction();
  const activeLocale = useI484Locale();

  return (
    <DemoCol>
      <Text as="p" size="sm">
        locale: <Code>{locale}</Code>（useI484Locale: <Code>{activeLocale}</Code>） / dir:{" "}
        <Code>{direction}</Code>
      </Text>
      <Text as="p" size="sm">
        t("close"): <strong>{t("close", "閉じる")}</strong> / t("save"):{" "}
        <strong>{t("save", "保存する")}</strong>
      </Text>
      <Text as="p" size="sm">
        formatNumber: <Code>{formatNumber(1234567.89)}</Code> / formatDate:{" "}
        <Code>
          {formatDate(new Date(2026, 3, 1), {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </Code>
      </Text>
    </DemoCol>
  );
}

function I18nDemo() {
  const [locale, setLocale] = useState<"ja" | "en">("ja");
  const [dir, setDir] = useState<I484Direction>("auto");
  const messages = locale === "en" ? { close: "Dismiss", save: "Keep" } : undefined;

  return (
    <DemoCol>
      <DemoRow>
        <Button onClick={() => setLocale("ja")} variant={locale === "ja" ? "primary" : "secondary"}>
          日本語
        </Button>
        <Button onClick={() => setLocale("en")} variant={locale === "en" ? "primary" : "secondary"}>
          English
        </Button>
        <Button onClick={() => setDir("auto")} variant={dir === "auto" ? "primary" : "secondary"}>
          dir="auto"
        </Button>
        <Button onClick={() => setDir("ltr")} variant={dir === "ltr" ? "primary" : "secondary"}>
          dir="ltr"
        </Button>
        <Button onClick={() => setDir("rtl")} variant={dir === "rtl" ? "primary" : "secondary"}>
          dir="rtl"
        </Button>
      </DemoRow>
      <DemoBox>
        <I484Provider dir={dir} locale={locale} messages={messages} syncDocument={false}>
          <I18nReadout />
        </I484Provider>
      </DemoBox>
    </DemoCol>
  );
}

function I18nBody() {
  return (
    <>
      <DocSection
        description="言語・文字方向・文言辞書はすべて I484Provider から配ります。既定は日本語（ja）です。"
        title="locale / dir / messages"
      >
        <CodeBlock
          filename="i18n.tsx"
          code={`<I484Provider locale="en" dir="ltr" messages={{ close: "Dismiss" }}>
  …
</I484Provider>`}
        />
        <ul>
          <li>
            <InlineCode>locale</InlineCode> — BCP 47 のロケール。既定は{" "}
            <InlineCode>"ja"</InlineCode>。組込辞書は <InlineCode>ja</InlineCode> と{" "}
            <InlineCode>en</InlineCode>{" "}
            があり、未知のロケールは日本語の既定値にフォールバックします。
          </li>
          <li>
            <InlineCode>dir</InlineCode> — <InlineCode>"ltr" | "rtl" | "auto"</InlineCode>。
            <InlineCode>"auto"</InlineCode>（省略時も同じ）は <InlineCode>ar</InlineCode> /{" "}
            <InlineCode>fa</InlineCode> / <InlineCode>he</InlineCode> / <InlineCode>ur</InlineCode>{" "}
            などの RTL ロケールから方向を解決します。
          </li>
          <li>
            <InlineCode>messages</InlineCode> —
            ロケール辞書の上に個別キーを上書きします。コンポーネントは{" "}
            <InlineCode>t(key, fallback, vars?)</InlineCode> で参照し、未知キーは呼び出し側の
            日本語フォールバックに戻ります。
          </li>
        </ul>
        <p>
          解決された <InlineCode>lang</InlineCode> と <InlineCode>dir</InlineCode> は
          プロバイダのルートに適用され、<InlineCode>syncDocument=&#123;true&#125;</InlineCode>{" "}
          のとき <InlineCode>&lt;html&gt;</InlineCode> にも書き込まれます。
        </p>
      </DocSection>

      <DocSection
        description="ボタンで言語・方向・messages の上書きを切り替えられます。プレビューは入れ子の I484Provider（syncDocument=false）で描画しています。"
        title="ライブデモ — locale / dir"
      >
        <I18nDemo />
        <Callout title="messages の上書き" tone="note">
          <p>
            デモでは <InlineCode>locale="en"</InlineCode> のときに{" "}
            <InlineCode>
              messages=&#123;&#123; close: "Dismiss", save: "Keep" &#125;&#125;
            </InlineCode>{" "}
            を重ねています。<InlineCode>t("close", "閉じる")</InlineCode> の結果が{" "}
            <InlineCode>Dismiss</InlineCode> に変わり、未指定キーは英語辞書のままです。
          </p>
        </Callout>
      </DocSection>

      <DocSection
        description="コンポーネント内外から同じ i18n 値にアクセスできます。"
        title="フックとフォーマッタ"
      >
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container keeps wide spec tables keyboard-scrollable */}
        <div className="docs-tableScroll" tabIndex={0}>
          <table className="docs-table">
            <thead>
              <tr>
                <th>API</th>
                <th>返り値 / 役割</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <InlineCode>useI484I18n()</InlineCode>
                </td>
                <td>
                  <InlineCode>&#123; locale, dir, t, formatNumber, formatDate &#125;</InlineCode>
                  。プロバイダ外でも安全に既定値で動作します。
                </td>
              </tr>
              <tr>
                <td>
                  <InlineCode>useI484T()</InlineCode>
                </td>
                <td>翻訳関数のみを返すショートカット。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>useI484Locale()</InlineCode> /{" "}
                  <InlineCode>useI484Direction()</InlineCode>
                </td>
                <td>
                  ロケール文字列 / 解決済み方向（<InlineCode>"ltr" | "rtl"</InlineCode>）。
                </td>
              </tr>
              <tr>
                <td>
                  <InlineCode>createI484I18n(locale, dir?, messages?)</InlineCode>
                </td>
                <td>React 外の命令的コード向け i18n ヘルパー。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>formatNumber</InlineCode> / <InlineCode>formatDate</InlineCode>
                </td>
                <td>
                  <InlineCode>Intl.NumberFormat</InlineCode> /{" "}
                  <InlineCode>Intl.DateTimeFormat</InlineCode>{" "}
                  をラップし、無効な入力や例外をガードします。
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <CodeBlock
          filename="price.tsx"
          code={`function Price({ value }: { value: number }) {
  const { formatNumber, formatDate, locale } = useI484I18n();
  return (
    <p>
      {formatNumber(value, { style: "currency", currency: "JPY" })} /{" "}
      {formatDate(new Date(2026, 3, 1), { year: "numeric", month: "short", day: "numeric" })}
    </p>
  );
}`}
        />
      </DocSection>

      <DocSection
        description="辞書は ja / en の 2 つを同期させて保守します。"
        title="文字列キーを追加する"
      >
        <ol>
          <li>
            コンポーネントで <InlineCode>t("yourKey", "日本語の既定値")</InlineCode> を呼ぶか、prop
            で上書きできるようにします。
          </li>
          <li>
            <InlineCode>src/components/i18n.tsx</InlineCode> の{" "}
            <InlineCode>I484_JA_MESSAGES</InlineCode> と <InlineCode>I484_EN_MESSAGES</InlineCode>{" "}
            の両方にキーを追加します。
          </li>
          <li>
            呼び出し側のフォールバックは <InlineCode>ja</InlineCode>{" "}
            エントリと同じ文言に保ち、プロバイダ外でも表示が安定するようにします。
          </li>
        </ol>
        <Callout title="既存の組込辞書" tone="tip">
          <p>
            <InlineCode>I484_JA_MESSAGES</InlineCode> / <InlineCode>I484_EN_MESSAGES</InlineCode>{" "}
            はパッケージルートからエクスポートされ、
            <InlineCode>I484MessageKey</InlineCode> 型でキーを型チェックできます。
          </p>
        </Callout>
      </DocSection>

      <DocSection
        description="RTL は CSS 論理プロパティと方向を意識した操作で支えます。"
        title="RTL 対応のルール"
      >
        <ul>
          <li>
            新しいスタイルは <InlineCode>margin-inline</InlineCode> /{" "}
            <InlineCode>padding-inline</InlineCode> / <InlineCode>inset-inline-start</InlineCode> /{" "}
            <InlineCode>border-inline-start</InlineCode> /{" "}
            <InlineCode>text-align: start</InlineCode> などの論理プロパティを使います。
          </li>
          <li>
            横方向の差分を扱う操作（スプリットドラッグ、スワイプ、スライダー、カルーセル）は{" "}
            <InlineCode>useI484Direction()</InlineCode>{" "}
            で方向を読み、必要に応じて水平デルタを反転します。
          </li>
          <li>
            <InlineCode>ResizableSplit</InlineCode> / <InlineCode>DetentSlider</InlineCode> /{" "}
            <InlineCode>RangeSlider</InlineCode> / <InlineCode>Carousel</InlineCode> /{" "}
            <InlineCode>Calendar</InlineCode> などは RTL を考慮したキー操作・配置を持ちます。
            カレンダーの週開始は <InlineCode>weekStartsOn</InlineCode> で調整できます。
          </li>
        </ul>
        <CodeBlock
          filename="rtl-aware.tsx"
          code={`const direction = useI484Direction();
const sign = direction === "rtl" ? -1 : 1;

// 横方向のジェスチャー量を論理方向へ揃える
const logicalDelta = deltaX * sign;`}
        />
      </DocSection>
    </>
  );
}

function AccessibilityFieldDemo() {
  const [handle, setHandle] = useState("");

  return (
    <DemoBox>
      <Field description="公開プロフィールに表示されます。3〜16文字。" label="ハンドル名">
        <Input
          onChange={(event) => setHandle(event.target.value)}
          placeholder="grain-user"
          value={handle}
        />
      </Field>
    </DemoBox>
  );
}

function AccessibilityBody() {
  return (
    <>
      <DocSection
        description="意味のある HTML を土台に、足りないところだけ ARIA とフォーカス管理を重ねます。"
        title="ベースライン"
      >
        <ul>
          <li>
            セマンティック HTML を優先し、ARIA はネイティブの意味論で足りない場合（カスタム combobox
            / tree など）にのみ使います。
          </li>
          <li>
            すべてのインタラクティブ要素にアクセシブルな名前（可視ラベル、{" "}
            <InlineCode>aria-label</InlineCode>、または <InlineCode>aria-labelledby</InlineCode>
            ）を付け、キーボードで到達可能にし、
            <InlineCode>--i484-accent-ui</InlineCode> を使った{" "}
            <InlineCode>:focus-visible</InlineCode> リングを表示します。
          </li>
          <li>
            タッチターゲットは約 40〜44px（<InlineCode>--i484-ctrl-h-*</InlineCode>
            ）。粗いポインタでは <InlineCode>--i484-ctrl-h-md</InlineCode> が 44px
            に上がります。ドラッグ操作はポインタキャプチャに加え、キーボードやボタンの代替手段を持ちます。
          </li>
          <li>
            <InlineCode>prefers-reduced-motion: reduce</InlineCode> は{" "}
            <InlineCode>MotionConfig</InlineCode> と CSS / WAAPI の両方で尊重され、 duration は 0ms
            に畳まれます。<InlineCode>prefers-contrast: more</InlineCode>{" "}
            では構造線のコントラストが上がります。
          </li>
        </ul>
      </DocSection>

      <DocSection
        description="Field が label / description / error / aria-invalid を自動で配線します。"
        title="フォームの配線"
      >
        <CodeBlock
          filename="field.tsx"
          code={`<Field label="メールアドレス" description="通知の送り先" error={error}>
  <Input type="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} />
</Field>`}
        />
        <AccessibilityFieldDemo />
        <ul>
          <li>
            <InlineCode>Field</InlineCode> はコントロール ID を生成し、{" "}
            <InlineCode>label</InlineCode> / <InlineCode>description</InlineCode> /{" "}
            <InlineCode>error</InlineCode> / <InlineCode>aria-invalid</InlineCode> を{" "}
            <InlineCode>Input</InlineCode> と <InlineCode>Textarea</InlineCode> に自動配線します。
            カスタムコントロールは props 経由で同じ ID を受け取れます。
          </li>
          <li>
            ネイティブ送信に参加するフォーム部品（Checkbox / Switch / RadioGroup / Select / Combobox
            / Slider / NumberInput / ToggleGroup など）は <InlineCode>name</InlineCode> を転送し、
            <InlineCode>FormData</InlineCode> やリセットが機能します。
          </li>
          <li>
            エラー表示は <InlineCode>role="alert"</InlineCode> を持ち、説明文は{" "}
            <InlineCode>aria-describedby</InlineCode> で結び付きます。
          </li>
        </ul>
      </DocSection>

      <DocSection
        description="オーバーレイとメニューは Base UI のプリミティブを土台に、フォーカス管理とキーボード操作を継承します。"
        title="オーバーレイとフォーカス"
      >
        <p>
          <InlineCode>Dialog</InlineCode> / <InlineCode>AlertDialog</InlineCode> /{" "}
          <InlineCode>Drawer</InlineCode> / <InlineCode>Popover</InlineCode> /{" "}
          <InlineCode>Menu</InlineCode> / <InlineCode>Tooltip</InlineCode> /{" "}
          <InlineCode>Select</InlineCode> / <InlineCode>Combobox</InlineCode> /{" "}
          <InlineCode>BottomSheet</InlineCode> / <InlineCode>ThumbSnapSheet</InlineCode> は{" "}
          <InlineCode>@base-ui/react</InlineCode> を使い、フォーカストラップ、Escape
          での閉じる操作、外側クリックでの解除、閉じた後のフォーカス復帰を備えます。
        </p>
        <p>
          <InlineCode>ContextMenu</InlineCode> / <InlineCode>Menubar</InlineCode> /{" "}
          <InlineCode>NavigationMenu</InlineCode> / <InlineCode>TreeView</InlineCode> は roving
          focus（ロービングフォーカス）と標準キー割り当てを実装しています。
        </p>
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container keeps wide spec tables keyboard-scrollable */}
        <div className="docs-tableScroll" tabIndex={0}>
          <table className="docs-table">
            <thead>
              <tr>
                <th>対象</th>
                <th>キーボード操作</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Dialog / Drawer / Popover</td>
                <td>Escape で閉じる、Tab はフォーカストラップ内、閉じた後は起点へ復帰</td>
              </tr>
              <tr>
                <td>Menu / ContextMenu / Menubar</td>
                <td>
                  矢印キーで移動、Enter / Space で選択、Escape で閉じる。ContextMenu はメニュー
                  キーまたは Shift+F10 でも開けます。
                </td>
              </tr>
              <tr>
                <td>CommandPalette / Combobox</td>
                <td>combobox / listbox の ARIA と矢印キー・Enter で候補を移動・実行</td>
              </tr>
              <tr>
                <td>TreeView / TreeSelect / Cascader</td>
                <td>上下で移動、左右で開閉・階層移動、Home / End で端へ</td>
              </tr>
              <tr>
                <td>Calendar</td>
                <td>
                  矢印キーで日移動、Home / End、PageUp / PageDown（Shift で年）、Enter / Space
                  で選択
                </td>
              </tr>
              <tr>
                <td>ResizableSplit</td>
                <td>
                  <InlineCode>role="separator"</InlineCode>。矢印キーで ±2%（Shift で ±5%）、Home /
                  End で端へ。RTL では左右が反転します。
                </td>
              </tr>
              <tr>
                <td>DetentSlider / RangeSlider / CompareCurtain</td>
                <td>
                  <InlineCode>role="slider"</InlineCode>。矢印キー、Home / End で規格値へ移動。
                </td>
              </tr>
              <tr>
                <td>HoldConfirmButton / SwipeDismissCard</td>
                <td>Space / Enter の長押しやボタン操作で同じ確定・解除を行える代替経路を提供。</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          画面内のラベルや通知も i18n 層（<InlineCode>useI484T</InlineCode>）を通すため、
          日本語以外のロケールでも文言を差し替えられます。
        </p>
      </DocSection>

      <DocSection
        description="アクセシビリティはテストとコントラスト検証で継続的に確認します。"
        title="検証方法"
      >
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container keeps wide spec tables keyboard-scrollable */}
        <div className="docs-tableScroll" tabIndex={0}>
          <table className="docs-table">
            <thead>
              <tr>
                <th>コマンド</th>
                <th>内容</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <InlineCode>pnpm test</InlineCode>
                </td>
                <td>
                  Vitest + Testing Library + axe-core。<InlineCode>src/test/axe.ts</InlineCode> の{" "}
                  <InlineCode>expectNoAxeViolations</InlineCode>{" "}
                  を各コンポーネントのメインレンダーに適用。
                </td>
              </tr>
              <tr>
                <td>
                  <InlineCode>pnpm check:contrast</InlineCode>
                </td>
                <td>
                  <InlineCode>scripts/check-contrast.mjs</InlineCode> が 24
                  顔料と各インク、セマンティック色のペアを WCAG AA 基準で検証。
                </td>
              </tr>
              <tr>
                <td>
                  <InlineCode>pnpm test:e2e</InlineCode>
                </td>
                <td>
                  Playwright で実ブラウザのスモークテスト（ライト / ダーク、kihada
                  ストレス、モバイル幅、印刷メディア、コンソールエラーなし、横スクロールなし）。
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </DocSection>

      <DocSection description="現時点の既知の制約です。" title="既知の制限">
        <Callout title="jsdom の axe とコントラスト" tone="warning">
          <p>
            axe は jsdom 上で <InlineCode>color-contrast</InlineCode> ルールを無効にして実行します。
            実際のコントラストはパレット単位の検証と、カスタム <InlineCode>#RRGGBB</InlineCode>{" "}
            アクセントの目視スポットチェックで補います。
          </p>
        </Callout>
        <ul>
          <li>
            スワイプ・長押し・比較カーテンなどのジェスチャー主体のサーフェスはボタンやキーボードの
            代替手段を備えますが、ドラッグ進行状況のスクリーンリーダー向けライブアナウンスは最小限です。
          </li>
          <li>
            コントラスト計算はパレットとセマンティック色のペアを対象にしており、任意の背景画像の上に
            重ねた文字は自動では保証しません。
          </li>
        </ul>
      </DocSection>
    </>
  );
}

function SecurityBody() {
  return (
    <>
      <Callout title="セキュリティモデルの要約" tone="security">
        <p>
          未信頼の SVG と埋め込み URL は、ライブラリの境界で検証・無害化してから描画します。
          安全性の既定値（サニタイザー、sandbox、URL 検査）を迂回する変更は行わないでください。
        </p>
      </Callout>

      <DocSection
        description="I484Art と prepareI484ArtSvg() は、DOMPurify と追加の正規化パスで未信頼 SVG を処理します。"
        title="SVG サニタイザーパイプライン"
      >
        <p>
          <InlineCode>&lt;I484Art svg="..." /&gt;</InlineCode> と{" "}
          <InlineCode>prepareI484ArtSvg(rawSvg, idPrefix)</InlineCode>（
          <InlineCode>src/utils/svg-sanitizer.ts</InlineCode>）は、DOMPurify
          を次のプロファイルで実行します。
        </p>
        <ul>
          <li>
            <InlineCode>USE_PROFILES: &#123; svg: true, svgFilters: true &#125;</InlineCode>
          </li>
          <li>
            禁止タグ: <InlineCode>script</InlineCode> / <InlineCode>style</InlineCode> /{" "}
            <InlineCode>foreignObject</InlineCode> / <InlineCode>iframe</InlineCode> /{" "}
            <InlineCode>object</InlineCode> / <InlineCode>embed</InlineCode> / SMIL
            アニメーションタグ / <InlineCode>form</InlineCode> / <InlineCode>input</InlineCode> /{" "}
            <InlineCode>button</InlineCode> / <InlineCode>textarea</InlineCode> /{" "}
            <InlineCode>select</InlineCode> / メディア / <InlineCode>a</InlineCode> など
          </li>
          <li>
            禁止属性: インライン <InlineCode>style</InlineCode> / <InlineCode>src</InlineCode> /{" "}
            <InlineCode>srcset</InlineCode> / <InlineCode>action</InlineCode> /{" "}
            <InlineCode>formaction</InlineCode> / <InlineCode>xlink:actuate</InlineCode> /{" "}
            <InlineCode>form</InlineCode>
          </li>
          <li>
            <InlineCode>ALLOW_DATA_ATTR: false</InlineCode> と{" "}
            <InlineCode>RETURN_DOM_FRAGMENT: true</InlineCode>
          </li>
        </ul>
        <p>DOMPurify の後段で、追加の正規化を行います。</p>
        <ul>
          <li>
            すべての内部 ID をコンポーネントインスタンスごとの接頭辞（<InlineCode>useId</InlineCode>{" "}
            由来）で名前空間化し、衝突時は連番サフィックスを付けます。
          </li>
          <li>
            <InlineCode>href</InlineCode> / <InlineCode>xlink:href</InlineCode>{" "}
            は同一ドキュメントのフラグメント参照（<InlineCode>#...</InlineCode>）のみ許可し、
            名前空間化後の ID へ書き換えます。外部参照は削除します。
          </li>
          <li>
            値にバックスラッシュを含む属性は、CSS エスケープによる <InlineCode>url(...)</InlineCode>{" "}
            やスキーム偽装を防ぐため属性ごと削除します。
          </li>
          <li>
            <InlineCode>javascript:</InlineCode> / <InlineCode>vbscript:</InlineCode> /{" "}
            <InlineCode>data:</InlineCode> スキームを検出して削除します。
          </li>
          <li>
            <InlineCode>url(...)</InlineCode> は大文字小文字を区別せず照合し、許可されたローカル
            フラグメント参照のみに書き換え、それ以外は <InlineCode>none</InlineCode> に置換します。
          </li>
          <li>
            <InlineCode>aria-labelledby</InlineCode> / <InlineCode>aria-describedby</InlineCode> の
            ID 参照も名前空間化に追従させます。
          </li>
        </ul>
        <p>
          サイズ上限は 2,000,000 文字（<InlineCode>MAX_SVG_LENGTH</InlineCode>）。空文字・上限超過・
          DOM 非搭載環境・例外時は <InlineCode>""</InlineCode> を返します。処理済みの SVG には{" "}
          <InlineCode>data-i484-sanitized="true"</InlineCode> が付きます。
        </p>
        <CodeBlock
          filename="prepare.ts"
          code={`import { prepareI484ArtSvg } from "@ishibashi/i484-ui";

// ブラウザでのみ有効。SSR/Node では "" を返します
const safeMarkup = prepareI484ArtSvg(untrustedSvg, "i484-art-page");`}
        />
        <Callout title="SSR では展開を遅延" tone="security">
          <p>
            <InlineCode>&lt;I484Art&gt;</InlineCode> は{" "}
            <InlineCode>useSyncExternalStore</InlineCode>{" "}
            でクライアントマウントを検知してからサニタイズ済みマークアップを描画します。 SSR
            の出力には未サニタイズの HTML が含まれません。独自の生 HTML / SVG
            を渡したい場合は、事前に自分でサニタイズしてください。
          </p>
        </Callout>
      </DocSection>

      <DocSection
        description="SlideEmbed は URL を厳格に検査し、既定の sandbox から allow-same-origin を外しています。"
        title="埋め込み（SlideEmbed）"
      >
        <ul>
          <li>
            許可するのはホスト付きの明示的な <InlineCode>http://</InlineCode> /{" "}
            <InlineCode>https://</InlineCode> URL と、同一オリジンの相対パスのみです。
          </li>
          <li>
            <InlineCode>javascript:</InlineCode> / <InlineCode>data:</InlineCode> /{" "}
            <InlineCode>vbscript:</InlineCode> / <InlineCode>file:</InlineCode> /{" "}
            <InlineCode>blob:</InlineCode> / <InlineCode>filesystem:</InlineCode>、プロトコル相対
            URL（<InlineCode>{"//"}</InlineCode>）、バックスラッシュ、制御文字、権限部のない{" "}
            <InlineCode>http:evil</InlineCode> 形式は拒否し、アクセシブルなフォールバック（
            <InlineCode>role="alert"</InlineCode>）を表示します。
          </li>
          <li>
            既定の sandbox は{" "}
            <InlineCode>allow-scripts allow-presentation allow-popups allow-forms</InlineCode>（
            <InlineCode>allow-same-origin</InlineCode> なし）。{" "}
            <InlineCode>referrerPolicy="no-referrer"</InlineCode> が既定です。
          </li>
          <li>
            信頼できるデッキに限り <InlineCode>sandbox</InlineCode>{" "}
            を上書きできますが、未信頼コンテンツで <InlineCode>allow-scripts</InlineCode> と{" "}
            <InlineCode>allow-same-origin</InlineCode> を併用してはいけません。
          </li>
        </ul>
        <CodeBlock
          filename="slide-embed.tsx"
          code={`<SlideEmbed
  src="/decks/architecture/index.html"
  title="設計レビュー資料"
  initialSlide={3}
  totalSlides={12}
/>`}
        />
        <p>
          <InlineCode>initialSlide</InlineCode> は URL に <InlineCode>#</InlineCode>{" "}
          が含まれていない場合のみハッシュとして付与されます。フルスクリーンが使えない環境では{" "}
          <InlineCode>noopener,noreferrer</InlineCode> 付きで別タブへフォールバックします。
        </p>
      </DocSection>

      <DocSection
        description="Link は href をサニタイズし、新しいタブで開く場合は rel を自動付与します。"
        title="sanitizeHref と Link のルール"
      >
        <ul>
          <li>
            <InlineCode>sanitizeHref()</InlineCode>（<InlineCode>src/utils/safe-url.ts</InlineCode>
            ）は、制御文字・空白を除いた値でスキームを 検査します。
            <InlineCode>javascript:</InlineCode> / <InlineCode>vbscript:</InlineCode> /{" "}
            <InlineCode>data:</InlineCode> / <InlineCode>file:</InlineCode> /{" "}
            <InlineCode>filesystem:</InlineCode> / <InlineCode>blob:</InlineCode> を拒否し、
            <InlineCode>http(s)</InlineCode> / <InlineCode>mailto</InlineCode> /{" "}
            <InlineCode>tel</InlineCode> と相対 URL
            のみを通します。未知のカスタムスキームも拒否されます。
          </li>
          <li>
            <InlineCode>Link</InlineCode> は危険な href に対して <InlineCode>href</InlineCode>{" "}
            属性を出力しません。
          </li>
          <li>
            <InlineCode>external</InlineCode> または <InlineCode>target="_blank"</InlineCode>{" "}
            のときは <InlineCode>rel="noopener noreferrer"</InlineCode>{" "}
            を自動で追加し、外部アイコンを <InlineCode>aria-hidden</InlineCode> で添えます。
          </li>
        </ul>
        <CodeBlock
          filename="link.tsx"
          code={`<Link href="https://example.com" external>
  外部ドキュメント
</Link>
// → target="_blank" rel="noopener noreferrer" + aria-hidden icon

<Link href="javascript:alert(1)">危険なリンク</Link>
// → href が出力されない`}
        />
      </DocSection>

      <DocSection
        description="CSP と依存関係の運用はアプリ側の責務です。ライブラリは安全な既定値を提供します。"
        title="CSP とサプライチェーン"
      >
        <CodeBlock
          filename="csp.conf"
          code={`Content-Security-Policy:
  default-src 'self';
  script-src 'self';
  object-src 'none';
  frame-src https://trusted-decks.example;`}
        />
        <ul>
          <li>
            アプリには制限の強い CSP を設定し、<InlineCode>SlideEmbed</InlineCode>{" "}
            を使う場合は許可する外部ホストだけを <InlineCode>frame-src</InlineCode>{" "}
            に列挙します。外部コンテンツは自分が管理するか信頼できるオリジンからのみ読み込みます。
          </li>
          <li>
            CI（<InlineCode>.github/workflows/ci.yml</InlineCode>）は lint・型検査・ unit/a11y
            テスト・コントラスト検証・トークン監査・ビルド・パッケージ検証に加え、
            <InlineCode>pnpm audit --prod --audit-level high</InlineCode> を実行します。
          </li>
          <li>
            CodeQL（<InlineCode>.github/workflows/codeql.yml</InlineCode>）は{" "}
            <InlineCode>javascript-typescript</InlineCode> を{" "}
            <InlineCode>build-mode: none</InlineCode> で解析し、Dependabot は npm と GitHub Actions
            を週次で更新グループ化します。
          </li>
          <li>
            GitHub Actions はすべてコミット SHA でピン留めされます。リリースは{" "}
            <InlineCode>.github/workflows/publish.yml</InlineCode> が保護された{" "}
            <InlineCode>npm</InlineCode> 環境と <InlineCode>id-token: write</InlineCode> を使い、npm
            Trusted Publishing（OIDC）と <InlineCode>--provenance</InlineCode>{" "}
            で公開します。長期有効な npm トークンは不要です。
          </li>
          <li>
            公開はバージョンタグから実行され、タグ名と <InlineCode>package.json</InlineCode>{" "}
            のバージョン一致を検証してから{" "}
            <InlineCode>npm publish --provenance --access public --ignore-scripts</InlineCode>{" "}
            を行います。
          </li>
        </ul>
        <Callout title="脆弱性の報告" tone="security">
          <p>
            このリポジトリは外部 PR を積極的には受け付けていません。セキュリティ上の問題は公開 Issue
            ではなく GitHub の非公開脆弱性報告（Private Vulnerability
            Reporting）で連絡してください。 詳細は <InlineCode>SECURITY.md</InlineCode>{" "}
            を参照してください。
          </p>
        </Callout>
      </DocSection>
    </>
  );
}

export const guidesPages: CatalogPage[] = [
  {
    slug: "introduction",
    title: "はじめに",
    subtitle: "Grain & Dense Elasticity",
    group: "docs",
    description:
      "i484-ui の考え方、2つの実行モード（React / Token-Only）、カタログマップ、クイックスタート、設計原則。",
    keywords: ["introduction", "はじめに", "概要", "architecture", "design system", "粒立ち"],
    components: [
      "Badge",
      "Button",
      "Card",
      "CardBody",
      "CardWell",
      "Heading",
      "I484Provider",
      "Link",
      "Text",
    ],
    body: () => <IntroductionBody />,
  },
  {
    slug: "installation",
    title: "インストール",
    subtitle: "Getting Started",
    group: "docs",
    description:
      "pnpm / npm でのインストール、React Mode と Token-Only Mode、フォントとスタイル、Next.js App Router、SSR、エントリーポイント、開発スクリプト。",
    keywords: ["installation", "install", "セットアップ", "React", "Token-Only", "Next.js", "SSR"],
    components: ["Button", "Card", "CardBody", "CardWell", "I484Provider"],
    body: () => <InstallationBody />,
  },
  {
    slug: "theming",
    title: "テーマ",
    subtitle: "Theming",
    group: "docs",
    description:
      "2 土台 × 24 和顔料 × 5 濃度、I484Provider の制御 / 非制御プロパティ、カスタム #RRGGBB アクセント、局所オーバーライド、印刷、DTCG / Figma トークン出力。",
    keywords: ["theme", "theming", "テーマ", "色", "pigment", "tint", "dark", "print", "figma"],
    components: [
      "Card",
      "CardBody",
      "CardWell",
      "I484Provider",
      "PigmentPicker",
      "SwatchStrip",
      "Text",
      "ThemeBar",
      "ThemeControls",
      "useI484Theme",
    ],
    body: () => <ThemingBody />,
  },
  {
    slug: "i18n-rtl",
    title: "i18n と RTL",
    subtitle: "Internationalization & RTL",
    group: "docs",
    description:
      "locale / dir / messages の設定、組込の ja / en 辞書、useI484I18n とフォーマッタ、キー追加手順、RTL 向けの論理 CSS と方向対応のジェスチャー。",
    keywords: ["i18n", "locale", "rtl", "translation", "Intl", "日本語", "English"],
    components: [
      "Button",
      "Code",
      "I484Provider",
      "I484_EN_MESSAGES",
      "I484_JA_MESSAGES",
      "Text",
      "createI484I18n",
      "useI484Direction",
      "useI484I18n",
      "useI484Locale",
      "useI484T",
    ],
    body: () => <I18nBody />,
  },
  {
    slug: "accessibility",
    title: "アクセシビリティ",
    subtitle: "Accessibility",
    group: "docs",
    description:
      "フォームのラベル配線、Base UI オーバーレイのフォーカス管理、キーボードパターン、Vitest + axe-core とコントラスト検証、モーション配慮、既知の制限。",
    keywords: ["accessibility", "a11y", "axe", "keyboard", "focus", "contrast", "reduced-motion"],
    components: [
      "AlertDialog",
      "BottomSheet",
      "Calendar",
      "Checkbox",
      "Combobox",
      "CommandPalette",
      "ContextMenu",
      "CompareCurtain",
      "Cascader",
      "DetentSlider",
      "Dialog",
      "Drawer",
      "Field",
      "HoldConfirmButton",
      "Input",
      "Menu",
      "Menubar",
      "NavigationMenu",
      "NumberInput",
      "Popover",
      "RadioGroup",
      "RangeSlider",
      "ResizableSplit",
      "Select",
      "Slider",
      "SwipeDismissCard",
      "Switch",
      "Textarea",
      "ThumbSnapSheet",
      "ToggleGroup",
      "Tooltip",
      "TreeSelect",
      "TreeView",
      "useI484T",
    ],
    body: () => <AccessibilityBody />,
  },
  {
    slug: "security",
    title: "セキュリティ",
    subtitle: "Security",
    group: "docs",
    description:
      "DOMPurify による SVG サニタイズと ID 名前空間化、SlideEmbed の URL 検証と sandbox、sanitizeHref と Link の rel、CSP、サプライチェーン保護。",
    keywords: ["security", "セキュリティ", "svg", "sanitize", "DOMPurify", "sandbox", "CSP"],
    components: ["I484Art", "Link", "SlideEmbed", "prepareI484ArtSvg"],
    body: () => <SecurityBody />,
  },
];
