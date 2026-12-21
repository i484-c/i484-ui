import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";

import type { ArtFrameFocus } from "../../../src/components/art-frame.tsx";
import { ArtFrame } from "../../../src/components/art-frame.tsx";
import type { I484ArtVariant } from "../../../src/components/art.tsx";
import { I484Art } from "../../../src/components/art.tsx";
import { Button } from "../../../src/components/button.tsx";
import type { CardDeckItemBase } from "../../../src/components/card-deck.tsx";
import { CardDeck } from "../../../src/components/card-deck.tsx";
import { CardDetailSheet } from "../../../src/components/card-detail-sheet.tsx";
import type { StampTone } from "../../../src/components/stamp.tsx";
import { Stamp } from "../../../src/components/stamp.tsx";
import {
  Badge,
  Card,
  CardBand,
  CardBody,
  CardFooter,
  CardHeader,
  CardMedia,
  CardSkeleton,
  CardSpecFooter,
  CardSplit,
  CardWell,
  EmptyState,
  Skeleton,
} from "../../../src/components/surface.tsx";
import { Avatar } from "../../../src/components/utilities.tsx";
import { Watermark } from "../../../src/components/watermark.tsx";
import type { I484AccentId } from "../../../src/tokens/palette.ts";
import type { CatalogPage } from "../types.ts";
import { Callout, DemoBox, DemoCol, DemoGrid, DemoRow, InlineCode } from "../ui.tsx";

/* ---------- Shared local demo helpers ---------- */

const mutedTextStyle: CSSProperties = {
  color: "var(--i484-muted)",
  fontSize: "0.8125rem",
  lineHeight: 1.6,
};

const titleTextStyle: CSSProperties = {
  fontSize: "0.9375rem",
  fontWeight: 600,
  lineHeight: 1.4,
};

const mediaBlockStyle: CSSProperties = {
  position: "relative",
  width: "100%",
  height: "100%",
  minHeight: 96,
  overflow: "hidden",
  background:
    "linear-gradient(135deg, var(--i484-accent-soft) 0%, var(--i484-accent) 58%, var(--i484-well) 100%)",
};

const mediaSquareStyle: CSSProperties = {
  position: "absolute",
  insetBlockStart: "16%",
  insetInlineStart: "12%",
  width: "38%",
  aspectRatio: "1 / 1",
  background: "var(--i484-accent-ink)",
  borderRadius: "var(--i484-radius-sm)",
  opacity: 0.5,
};

const mediaSquareAltStyle: CSSProperties = {
  position: "absolute",
  insetBlockEnd: "14%",
  insetInlineEnd: "10%",
  width: "26%",
  aspectRatio: "1 / 1",
  background: "var(--i484-grain)",
  borderRadius: "var(--i484-radius-sm)",
  opacity: 0.85,
};

function DemoMediaBlock() {
  return (
    <div aria-hidden="true" style={mediaBlockStyle}>
      <span style={mediaSquareStyle} />
      <span style={mediaSquareAltStyle} />
    </div>
  );
}

function FullWidth({ children }: { children: ReactNode }) {
  return <div style={{ width: "100%" }}>{children}</div>;
}

/* ========================================================================== */
/* Card                                                                       */
/* ========================================================================== */

function CardBasicDemo() {
  return (
    <DemoGrid>
      <Card>
        <CardHeader>
          <strong>週次レポート</strong>
          <Badge tone="soft">下書き</Badge>
        </CardHeader>
        <CardBody>
          <p style={{ margin: 0, ...mutedTextStyle }}>今週の変更点を 3 つの観点でまとめました。</p>
          <CardWell>
            <strong>12 件</strong>
            <span style={mutedTextStyle}>レビュー待ちの項目</span>
          </CardWell>
        </CardBody>
        <CardFooter>
          <Button size="sm" variant="secondary">
            あとで
          </Button>
          <Button size="sm" variant="primary">
            開く
          </Button>
        </CardFooter>
      </Card>
      <Card accent="ai" accentEdge elevated>
        <CardMedia style={{ aspectRatio: "16 / 9" }}>
          <DemoMediaBlock />
        </CardMedia>
        <CardHeader style={{ marginBlockStart: 12 }}>
          <strong>メディア付きカード</strong>
          <Badge tone="neutral">media</Badge>
        </CardHeader>
        <CardBody>
          <p style={{ margin: 0, ...mutedTextStyle }}>
            CardMedia にローカルの CSS グラデーションを置いた例です。外部画像は読み込みません。
          </p>
        </CardBody>
      </Card>
    </DemoGrid>
  );
}

function CardPackageDemo() {
  return (
    <DemoGrid>
      <Card variant="package">
        <CardBand index="01" label="カードパッケージ" meta="P3" />
        <CardMedia style={{ aspectRatio: "16 / 9" }}>
          <DemoMediaBlock />
        </CardMedia>
        <CardBody>
          <strong style={titleTextStyle}>CardBand + CardSpecFooter</strong>
          <span style={mutedTextStyle}>
            variant="package" は padding 0 で、帯・本文・フッターを上から積みます。
          </span>
        </CardBody>
        <CardSpecFooter action="開く →" meta="12 項目" />
      </Card>
      <Card variant="package">
        <CardBand index="02" label="分割レイアウト" meta="2:1" />
        <CardBody>
          <CardSplit>
            <CardWell>
              <strong>左カラム</strong>
              <span style={mutedTextStyle}>CardSplit で内側を 2 列に分けます。</span>
            </CardWell>
            <CardWell>
              <strong>右カラム</strong>
              <span style={mutedTextStyle}>幅 600px 以下のデッキ内では 1 列に畳まれます。</span>
            </CardWell>
          </CardSplit>
        </CardBody>
        <CardSpecFooter action="詳細 →" meta="CardSplit + CardWell" />
      </Card>
    </DemoGrid>
  );
}

function CardAccentSolidDemo() {
  return (
    <DemoGrid>
      <Card accent="ai" surface="accent">
        <CardHeader>
          <strong>tint 面</strong>
          <Badge accent="ai" tone="soft">
            tint
          </Badge>
        </CardHeader>
        <CardBody>
          <p style={{ margin: 0, ...mutedTextStyle }}>
            surface="accent" の既定は淡いアクセントティント面です。
          </p>
        </CardBody>
      </Card>
      <Card accent="shu" surface="accent" surfaceFill="solid">
        <CardHeader>
          <strong>solid 面（朱）</strong>
          <Badge tone="neutral">solid</Badge>
        </CardHeader>
        <CardBody>
          <p style={{ margin: 0, fontSize: "0.8125rem", lineHeight: 1.6 }}>
            surfaceFill="solid" はマット顔料面になり、文字色は自動でコントラスト反転します。
          </p>
        </CardBody>
      </Card>
      <Card accent="fukamidori" surface="accent" surfaceFill="solid">
        <CardHeader>
          <strong>solid 面（深緑）</strong>
          <Badge tone="neutral">solid</Badge>
        </CardHeader>
        <CardBody>
          <p style={{ margin: 0, fontSize: "0.8125rem", lineHeight: 1.6 }}>
            カードごとに data-i484-accent で和顔料を上書きできます。
          </p>
        </CardBody>
      </Card>
    </DemoGrid>
  );
}

const SELECTABLE_CARDS: readonly {
  accent: I484AccentId;
  body: string;
  id: string;
  index: string;
  label: string;
  meta: string;
  title: string;
}[] = [
  {
    id: "notes",
    index: "01",
    label: "ノート",
    meta: "NOTE",
    accent: "ai",
    title: "会議メモ",
    body: "決定事項と担当者をまとめたメモ。",
  },
  {
    id: "spec",
    index: "02",
    label: "仕様",
    meta: "SPEC",
    accent: "fukamidori",
    title: "仕様カード",
    body: "コンポーネントの props と状態を整理。",
  },
  {
    id: "assets",
    index: "03",
    label: "素材",
    meta: "ASSET",
    accent: "oudo",
    title: "素材カード",
    body: "画像・図版・トークンの参照メモ。",
  },
];

function CardSelectableDemo() {
  const [selectedId, setSelectedId] = useState<string | null>("notes");
  return (
    <DemoGrid>
      {SELECTABLE_CARDS.map((item) => {
        const selected = selectedId === item.id;
        const toggle = () => setSelectedId(selected ? null : item.id);
        return (
          <Card
            accent={item.accent}
            aria-pressed={selected}
            interactive
            key={item.id}
            onClick={toggle}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                toggle();
              }
            }}
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- Card renders a div; role, tabIndex, and key handlers make it operable.
            role="button"
            selected={selected}
            tabIndex={0}
            variant="package"
          >
            <CardBand index={item.index} label={item.label} meta={item.meta} />
            <CardBody>
              <strong style={titleTextStyle}>{item.title}</strong>
              <span style={mutedTextStyle}>{item.body}</span>
            </CardBody>
            <CardSpecFooter action={selected ? "選択中 →" : "開く →"} meta={item.meta} />
          </Card>
        );
      })}
    </DemoGrid>
  );
}

const cardPage: CatalogPage = {
  slug: "card",
  title: "Card",
  subtitle: "粒立ちカード & P3 パッケージ面",
  group: "cards",
  description:
    "Card は粒立ちの面をまとめる基本コンテナです。CardBand / CardBody / CardSpecFooter / CardSplit / CardMedia / CardWell を組み合わせて、P3 パッケージ面からシンプルな情報カードまで構成できます。",
  components: [
    "Card",
    "CardBand",
    "CardHeader",
    "CardBody",
    "CardFooter",
    "CardWell",
    "CardSpecFooter",
    "CardSplit",
    "CardMedia",
  ],
  keywords: [
    "card",
    "カード",
    "Card",
    "CardBand",
    "CardBody",
    "CardFooter",
    "CardHeader",
    "CardWell",
    "CardSpecFooter",
    "CardSplit",
    "CardMedia",
    "package",
    "grain",
    "surface",
  ],
  examples: [
    {
      id: "basic",
      title: "ベーシックな Card",
      description:
        "既定の grain カードに CardHeader / CardBody / CardFooter / CardWell / CardMedia を組み合わせます。",
      code: `import {
  Badge,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  CardMedia,
  CardWell,
} from "@ishibashi/i484-ui";

<Card>
  <CardHeader>
    <strong>週次レポート</strong>
    <Badge tone="soft">下書き</Badge>
  </CardHeader>
  <CardBody>
    <p>今週の変更点を 3 つの観点でまとめました。</p>
    <CardWell>
      <strong>12 件</strong>
      <span>レビュー待ちの項目</span>
    </CardWell>
  </CardBody>
  <CardFooter>
    <Button size="sm" variant="secondary">あとで</Button>
    <Button size="sm" variant="primary">開く</Button>
  </CardFooter>
</Card>

<Card accent="ai" accentEdge elevated>
  <CardMedia style={{ aspectRatio: "16 / 9" }}>
    {/* ローカルの CSS グラデーションブロックなど */}
    <div aria-hidden="true" style={{ width: "100%", height: "100%" }} />
  </CardMedia>
  <CardHeader style={{ marginBlockStart: 12 }}>
    <strong>メディア付きカード</strong>
    <Badge tone="neutral">media</Badge>
  </CardHeader>
  <CardBody>
    <p>CardMedia にローカルの CSS グラデーションを置いた例です。</p>
  </CardBody>
</Card>`,
      render: () => <CardBasicDemo />,
    },
    {
      id: "package",
      title: "P3 パッケージ面（CardBand / CardSpecFooter）",
      description:
        'variant="package" で padding 0 のパッケージ面にし、CardBand と CardSpecFooter、CardSplit を組み合わせます。',
      code: `<Card variant="package">
  <CardBand index="01" label="カードパッケージ" meta="P3" />
  <CardMedia style={{ aspectRatio: "16 / 9" }}>
    {/* CSS グラデーションのメディア */}
    <div aria-hidden="true" style={{ width: "100%", height: "100%" }} />
  </CardMedia>
  <CardBody>
    <strong>CardBand + CardSpecFooter</strong>
    <span>variant="package" は padding 0 で帯・本文・フッターを積みます。</span>
  </CardBody>
  <CardSpecFooter action="開く →" meta="12 項目" />
</Card>

<Card variant="package">
  <CardBand index="02" label="分割レイアウト" meta="2:1" />
  <CardBody>
    <CardSplit>
      <CardWell>
        <strong>左カラム</strong>
        <span>CardSplit で内側を 2 列に分けます。</span>
      </CardWell>
      <CardWell>
        <strong>右カラム</strong>
        <span>幅 600px 以下のデッキ内では 1 列に畳まれます。</span>
      </CardWell>
    </CardSplit>
  </CardBody>
  <CardSpecFooter action="詳細 →" meta="CardSplit + CardWell" />
</Card>`,
      render: () => <CardPackageDemo />,
    },
    {
      id: "accent-solid",
      title: "アクセント面とソリッド面",
      description:
        'surface="accent" の tint 面と、surfaceFill="solid" のマット顔料面（自動コントラスト反転）を並べます。',
      code: `<Card accent="ai" surface="accent">
  <CardHeader>
    <strong>tint 面</strong>
    <Badge accent="ai" tone="soft">tint</Badge>
  </CardHeader>
  <CardBody>
    <p>surface="accent" の既定は淡いアクセントティント面です。</p>
  </CardBody>
</Card>

<Card accent="shu" surface="accent" surfaceFill="solid">
  <CardHeader>
    <strong>solid 面（朱）</strong>
    <Badge tone="neutral">solid</Badge>
  </CardHeader>
  <CardBody>
    <p>surfaceFill="solid" はマット顔料面になり、文字色は自動で反転します。</p>
  </CardBody>
</Card>

<Card accent="fukamidori" surface="accent" surfaceFill="solid">
  <CardHeader>
    <strong>solid 面（深緑）</strong>
    <Badge tone="neutral">solid</Badge>
  </CardHeader>
  <CardBody>
    <p>カードごとに data-i484-accent で和顔料を上書きできます。</p>
  </CardBody>
</Card>`,
      render: () => <CardAccentSolidDemo />,
    },
    {
      id: "selectable",
      title: "インタラクティブ / 選択状態",
      description:
        "interactive と selected を state で切り替えます。クリック・Enter・Space で選択をトグルします。",
      code: `const [selectedId, setSelectedId] = useState<string | null>("notes");

<Card
  accent={item.accent}
  aria-pressed={selected}
  interactive
  onClick={toggle}
  onKeyDown={(event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggle();
    }
  }}
  role="button"
  selected={selected}
  tabIndex={0}
  variant="package"
>
  <CardBand index={item.index} label={item.label} meta={item.meta} />
  <CardBody>
    <strong>{item.title}</strong>
    <span>{item.body}</span>
  </CardBody>
  <CardSpecFooter action={selected ? "選択中 →" : "開く →"} meta={item.meta} />
</Card>`,
      render: () => <CardSelectableDemo />,
    },
  ],
  props: [
    {
      name: "variant",
      type: '"plain" | "package"',
      defaultValue: '"plain"',
      description:
        "package は P3 パッケージ面（padding 0）。CardBand / CardBody / CardSpecFooter と組み合わせる",
    },
    {
      name: "surface",
      type: '"grain" | "accent"',
      defaultValue: '"grain"',
      description:
        'variant="plain" 時に accent で面全体をアクセント顔料で染める（data-i484-surface）',
    },
    {
      name: "surfaceFill",
      type: '"tint" | "solid"',
      defaultValue: '"tint"',
      description:
        'variant="plain" かつ surface="accent" 時の濃度。solid はマット顔料面＋自動インク反転',
    },
    {
      name: "tone",
      type: '"surface" | "bg" | "tinted"',
      defaultValue: '"surface"',
      description: "variant が plain のときの背景トーン（surface / well / selected 相当）",
    },
    {
      name: "accent",
      type: "I484AccentId",
      description: "カード単位の和顔料上書き（data-i484-accent）",
    },
    {
      name: "accentEdge",
      type: "boolean",
      defaultValue: "false",
      description: "plain カードに左 3px のアクセントエッジを付ける",
    },
    {
      name: "elevated",
      type: "boolean",
      defaultValue: "false",
      description: "浮遊面（--i484-float）と浮遊影で持ち上げる",
    },
    {
      name: "interactive",
      type: "boolean",
      defaultValue: "false",
      description: "hover / press フィードバック、focus-visible リング、cursor:pointer を有効化",
    },
    {
      name: "selected",
      type: "boolean",
      defaultValue: "false",
      description: "選択状態（selected 面・枠・CardBand セルのチェックワイプ）",
    },
    {
      name: "span",
      type: "1 | 2",
      defaultValue: "1",
      description: "CardDeck 内での列スパン。2 は 2 列分で、幅 600px 以下のデッキ内では 1 に戻る",
    },
    {
      name: "transitionId",
      type: "string",
      description:
        "View Transitions 用 ID（view-transition-name: i484-card-${id}、class: i484-plate）",
    },
    {
      name: "CardBand.index",
      type: "ReactNode",
      description: '左の四角いインデックスセル内容（例: "01"、アイコン）。省略時はセルなし',
    },
    {
      name: "CardBand.label",
      type: "ReactNode",
      description: "CardBand の主ラベル（必須）",
    },
    {
      name: "CardBand.meta",
      type: "ReactNode",
      description: "CardBand 右端のメタ情報（日付・件数など）",
    },
    {
      name: "CardBand.selectedIndex",
      type: "ReactNode",
      defaultValue: '"✓"',
      description: "親 Card が selected のとき左セルに表示する内容",
    },
    {
      name: "CardBand.slim",
      type: "boolean",
      defaultValue: "false",
      description: "高さ 36px のコンパクト帯にする（メディア／サイドバー向け）",
    },
    {
      name: "CardSpecFooter.meta",
      type: "ReactNode",
      description: "CardSpecFooter 左のメタ情報",
    },
    {
      name: "CardSpecFooter.action",
      type: "ReactNode",
      description: "CardSpecFooter 右のアクションラベル。省略時は左寄せの 1 スロット",
    },
    {
      name: "CardHeader / CardBody / CardFooter / CardWell / CardSplit / CardMedia",
      type: "HTMLAttributes<HTMLDivElement>",
      description: "固有 props はなく、className とネイティブ div 属性をそのまま転送",
    },
  ],
  a11y: [
    'Card は div です。クリック可能にする場合は interactive に加えて role="button"、tabIndex={0}、Enter / Space のハンドラ、aria-pressed などの状態属性を付けてください。ナビゲーションにはリンクや Button を使うのが安全です。',
    "selected は見た目（data-selected）だけを切り替えます。支援技術には aria-pressed・aria-current などを明示的に渡してください。",
    "CardBand の選択時チェック（selectedIndex）は aria-hidden の装飾です。選択状態はテキストや aria 属性でも伝える必要があります。",
    "CardSpecFooter.action はボタンではなくテキストです。操作が必要なら CardFooter に Button を置くか、親 Card にロールとキーボード操作を設定してください。",
    "CardMedia 内の装飾ブロックには aria-hidden を付け、画像には alt を渡します。CardBand → CardBody → Footer の DOM 順がそのまま読み上げ順になります。",
    "interactive な Card の focus-visible は 2px のアクセントアウトラインで表示され、押下時は scale の「むにっ」が付きます。",
  ],
  notes: [
    'variant="package" は padding 0 です。本文の余白は CardBody、フッターは CardSpecFooter が担当します。',
    "パッケージ内の CardMedia は margin: 12px 12px 0 を持ちます。",
    "CardSplit と span={2} の折り返しは CardDeck の container query（600px）で制御されます。",
    'surface="accent" + surfaceFill="solid" は data-i484-accent の顔料に応じてインク色を自動反転します。',
    "Card は高さ 100% なので、グリッドや CardDeck の行内で高さが揃います。",
  ],
  related: ["card-deck", "card-detail-sheet", "empty-state"],
};

/* ========================================================================== */
/* CardDeck                                                                   */
/* ========================================================================== */

interface DeckDemoItem extends CardDeckItemBase {
  category: string;
  code: string;
  summary: string;
  title: string;
}

const DECK_DEMO_ITEMS: readonly DeckDemoItem[] = [
  {
    id: "tokens",
    category: "基盤",
    code: "T-01",
    accent: "ai",
    title: "トークン",
    summary: "色・余白・角丸の基盤。",
  },
  {
    id: "motion",
    category: "モーション",
    code: "M-02",
    accent: "shu",
    title: "モーション",
    summary: "5 語彙の弾みを定義。",
  },
  {
    id: "card",
    category: "カード",
    code: "C-03",
    accent: "fukamidori",
    title: "カード",
    summary: "粒立ちで分ける面。",
  },
  {
    id: "forms",
    category: "フォーム",
    code: "F-04",
    accent: "toki",
    title: "フォーム",
    summary: "入力と検証の部品。",
  },
  {
    id: "navigation",
    category: "ナビ",
    code: "N-05",
    accent: "asagi",
    title: "ナビゲーション",
    summary: "移動と現在地の表示。",
  },
  {
    id: "overlays",
    category: "オーバーレイ",
    code: "O-06",
    accent: "fujizumi",
    title: "オーバーレイ",
    summary: "モーダルと通知。",
  },
];

function CardDeckChildrenDemo() {
  return (
    <FullWidth>
      <CardDeck columns={3} density="compact" minCardWidth={220}>
        {DECK_DEMO_ITEMS.slice(0, 3).map((item, index) => (
          <Card accent={item.accent} key={item.id} variant="package">
            <CardBand
              index={String(index + 1).padStart(2, "0")}
              label={item.category}
              meta={item.code}
            />
            <CardBody>
              <strong style={titleTextStyle}>{item.title}</strong>
              <span style={mutedTextStyle}>{item.summary}</span>
            </CardBody>
            <CardSpecFooter action="開く →" meta={item.accent} />
          </Card>
        ))}
      </CardDeck>
    </FullWidth>
  );
}

function CardDeckDataDemo() {
  const [selectedId, setSelectedId] = useState<string | null>("tokens");
  const [openedId, setOpenedId] = useState<string | null>(null);
  const [rhythm, setRhythm] = useState<"uniform" | "editorial">("uniform");
  const [density, setDensity] = useState<"airy" | "compact">("airy");

  function handleSelect(id: string) {
    setSelectedId((prev) => (prev === id ? null : id));
  }

  const openedItem = DECK_DEMO_ITEMS.find((item) => item.id === openedId);

  return (
    <DemoCol>
      <DemoRow>
        <span style={mutedTextStyle}>rhythm</span>
        <Button
          aria-pressed={rhythm === "uniform"}
          onClick={() => setRhythm("uniform")}
          size="sm"
          variant={rhythm === "uniform" ? "primary" : "secondary"}
        >
          uniform
        </Button>
        <Button
          aria-pressed={rhythm === "editorial"}
          onClick={() => setRhythm("editorial")}
          size="sm"
          variant={rhythm === "editorial" ? "primary" : "secondary"}
        >
          editorial
        </Button>
        <span style={mutedTextStyle}>density</span>
        <Button
          aria-pressed={density === "airy"}
          onClick={() => setDensity("airy")}
          size="sm"
          variant={density === "airy" ? "primary" : "secondary"}
        >
          airy
        </Button>
        <Button
          aria-pressed={density === "compact"}
          onClick={() => setDensity("compact")}
          size="sm"
          variant={density === "compact" ? "primary" : "secondary"}
        >
          compact
        </Button>
      </DemoRow>
      <FullWidth>
        <CardDeck
          columns={3}
          density={density}
          items={DECK_DEMO_ITEMS}
          keyboardNavigation
          onOpen={(id) => setOpenedId(id)}
          onSelect={handleSelect}
          renderCard={(item, ctx) => (
            <Card
              accent={ctx.accent}
              interactive
              onClick={() => handleSelect(item.id)}
              selected={ctx.selected}
              variant="package"
            >
              <CardBand
                index={String(ctx.index + 1).padStart(2, "0")}
                label={item.category}
                meta={item.code}
              />
              <CardBody>
                <strong style={titleTextStyle}>{item.title}</strong>
                <span style={mutedTextStyle}>{item.summary}</span>
              </CardBody>
              <CardSpecFooter action={ctx.selected ? "選択中 →" : "開く →"} meta={item.code} />
            </Card>
          )}
          rhythm={rhythm}
          selectedId={selectedId}
        />
      </FullWidth>
      <span style={mutedTextStyle}>
        {openedItem
          ? `Enter で開いたカード: ${openedItem.title}（${openedItem.code}）`
          : "カードをクリック / Space で選択、Enter で開きます。矢印キーで 2D 移動。"}
      </span>
    </DemoCol>
  );
}

const cardDeckPage: CatalogPage = {
  slug: "card-deck",
  title: "CardDeck",
  subtitle: "レスポンシブなカードグリッド",
  group: "cards",
  description:
    "CardDeck は Card を並べるためのグリッドです。children を直接並べるモードと、items / renderCard でデータから生成するモードの 2 通りがあり、列数・密度・リズム・2D キーボードナビゲーション・レイアウトアニメーションを制御できます。",
  components: ["CardDeck"],
  keywords: [
    "card-deck",
    "CardDeck",
    "deck",
    "grid",
    "カードグリッド",
    "デッキ",
    "renderCard",
    "keyboardNavigation",
    "rhythm",
    "density",
  ],
  examples: [
    {
      id: "children",
      title: "children モード",
      description:
        'Card を children として直接並べます。columns={3} と density="compact" で 3 列・12px ギャップになります。',
      code: `<CardDeck columns={3} density="compact" minCardWidth={220}>
  {items.map((item, index) => (
    <Card accent={item.accent} key={item.id} variant="package">
      <CardBand
        index={String(index + 1).padStart(2, "0")}
        label={item.category}
        meta={item.code}
      />
      <CardBody>
        <strong>{item.title}</strong>
        <span>{item.summary}</span>
      </CardBody>
      <CardSpecFooter action="開く →" meta={item.accent} />
    </Card>
  ))}
</CardDeck>`,
      render: () => <CardDeckChildrenDemo />,
    },
    {
      id: "data-interactive",
      title: "data モード + 選択 / オープン",
      description:
        "items と renderCard で生成し、selectedId / onSelect / onOpen で選択とオープンを扱います。rhythm と density を切り替えられます。",
      code: `const [selectedId, setSelectedId] = useState<string | null>("tokens");
const [openedId, setOpenedId] = useState<string | null>(null);
const [rhythm, setRhythm] = useState<"uniform" | "editorial">("uniform");
const [density, setDensity] = useState<"airy" | "compact">("airy");

<CardDeck
  columns={3}
  density={density}
  items={items}
  keyboardNavigation
  onOpen={(id) => setOpenedId(id)}
  onSelect={(id) => setSelectedId((prev) => (prev === id ? null : id))}
  renderCard={(item, ctx) => (
    <Card
      accent={ctx.accent}
      interactive
      onClick={() => toggleSelect(item.id)}
      selected={ctx.selected}
      variant="package"
    >
      <CardBand
        index={String(ctx.index + 1).padStart(2, "0")}
        label={item.category}
        meta={item.code}
      />
      <CardBody>
        <strong>{item.title}</strong>
        <span>{item.summary}</span>
      </CardBody>
      <CardSpecFooter
        action={ctx.selected ? "選択中 →" : "開く →"}
        meta={item.code}
      />
    </Card>
  )}
  rhythm={rhythm}
  selectedId={selectedId}
/>`,
      render: () => <CardDeckDataDemo />,
    },
  ],
  props: [
    {
      name: "children",
      type: "ReactNode",
      description: "children モード: Card などを直接並べる（items / renderCard とは排他）",
    },
    {
      name: "items",
      type: "readonly T[]",
      description:
        "data モード: id を持つ配列。T は CardDeckItemBase（id、任意で accent・category）を拡張する",
    },
    {
      name: "renderCard",
      type: "(item: T, ctx: CardDeckRenderContext) => ReactNode",
      description: "data モードの描画関数。ctx = { accent, index, selected } を受け取る",
    },
    {
      name: "selectedId",
      type: "string | null",
      defaultValue: "null",
      description: "data モードで選択中として扱う item.id。ctx.selected に反映される",
    },
    {
      name: "onSelect",
      type: "(id: string) => void",
      description: "Space 押下または Enter（onOpen 省略時）で呼ばれる",
    },
    {
      name: "onOpen",
      type: "(id: string) => void",
      description: "data モードで Enter を押したときに呼ばれる。省略時は onSelect にフォールバック",
    },
    {
      name: "autoAccentByCategory",
      type: "boolean",
      defaultValue: "false",
      description: "data モードで category ごとに 24 顔料を循環割り当てする",
    },
    {
      name: "columns",
      type: "2 | 3 | 4",
      description: "固定列数。maxColumns の別名（両方指定時は maxColumns を優先）",
    },
    {
      name: "maxColumns",
      type: "2 | 3 | 4",
      description: "最大列数。狭い画面では 2 列 → 320px 以下で 1 列へ落ちる",
    },
    {
      name: "minCardWidth",
      type: "number",
      defaultValue: "280",
      description: "auto-fill 時の最小カード幅（px、--i484-deck-min に設定）",
    },
    {
      name: "density",
      type: '"airy" | "compact"',
      defaultValue: '"airy"',
      description: "グリッド間隔。airy は 16px、compact は 12px",
    },
    {
      name: "packing",
      type: '"row" | "dense"',
      defaultValue: '"row"',
      description: "CSS grid-auto-flow。dense は空きを詰めて配置する",
    },
    {
      name: "rhythm",
      type: '"uniform" | "lead-wide" | "editorial"',
      defaultValue: '"uniform"',
      description:
        "カードのスパンリズム。lead-wide は先頭を 2 列、editorial は 6n+1 番目を 2 列にする",
    },
    {
      name: "alignRows",
      type: "boolean",
      defaultValue: "false",
      description: "CSS subgrid で Band / Media / Body / Footer の行を兄弟カード間で揃える",
    },
    {
      name: "keyboardNavigation",
      type: "boolean",
      defaultValue: "false（children）/ true（data）",
      description:
        "2D キーボードナビゲーション（↑↓←→・Home/End、Space で onSelect、Enter で onOpen）を有効化",
    },
    {
      name: "keyboardNav",
      type: "boolean",
      description: "data モードでの keyboardNavigation 互換エイリアス",
    },
    {
      name: "animateLayout",
      type: "boolean",
      defaultValue: "false（children）/ true（data）",
      description: "Glide スプリングで並べ替え・フィルター時の位置をアニメーションする",
    },
  ],
  a11y: [
    "data モードでは keyboardNavigation が既定で有効になり、各スロットに tabIndex=0 が付きます。矢印キーで上下左右へ移動し、Space で onSelect、Enter で onOpen（未指定なら onSelect）が呼ばれます。",
    "children モードで keyboardNavigation を使う場合は、子カード側をフォーカス可能にするか、フォーカス可能な要素を置いてください（data モードのようにスロットへ tabIndex は自動付与されません）。",
    "ctx.selected は描画側に渡されるだけです。Card やボタンに aria-pressed / aria-current を明示して選択状態を伝えてください。",
    "フォーカスリングはスロットに 2px のアクセントアウトラインで表示されます。",
    "data モードのアニメーション（popFloat / Glide）は I484Provider の reducedMotion 設定に従います。",
  ],
  notes: [
    "data モードは items 配列が渡されたときに自動で選ばれ、children は使用できません。",
    "CardDeck は inline-size の container（i484-deck）です。CardSplit や span={2} の折り返しもこのコンテナ幅に連動します。",
    "columns={4} は 1024px 以下で 2 列、columns={3} は 820px 以下で 2 列、600px 以下で 2 列、320px 以下で 1 列になります。",
    "alignRows は grid-template-rows: subgrid 対応ブラウザでのみ行を揃えます。",
    "data モードの各スロットには data-i484-deck-id が付き、Enter / Space のコールバック ID に使われます。",
  ],
  related: ["card", "card-detail-sheet", "skeleton"],
};

/* ========================================================================== */
/* CardDetailSheet                                                            */
/* ========================================================================== */

function CardDetailSheetBasicDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} variant="primary">
        詳細シートを開く
      </Button>
      <CardDetailSheet
        accent="ai"
        bandIndex="01"
        bandLabel="カード詳細"
        bandMeta="SPEC"
        footer={
          <Button onClick={() => setOpen(false)} size="sm" variant="secondary">
            閉じる
          </Button>
        }
        onOpenChange={setOpen}
        open={open}
      >
        <p style={{ margin: 0, ...mutedTextStyle }}>
          open と onOpenChange で制御する詳細シートです。Esc・背景クリック・×
          ボタンで閉じられ、フォーカスは元のボタンへ戻ります。
        </p>
        <CardWell>
          <strong>CardWell もそのまま置けます</strong>
          <span style={mutedTextStyle}>
            bandLabel はダイアログのタイトルとして読み上げられます。
          </span>
        </CardWell>
      </CardDetailSheet>
    </>
  );
}

interface SheetDemoCard {
  accent: I484AccentId;
  body: string;
  id: string;
  title: string;
}

const SHEET_DEMO_CARDS: readonly SheetDemoCard[] = [
  {
    id: "01",
    accent: "ai",
    title: "トークン設計",
    body: "テーマ・顔料・濃度のトークンを切り替えると、シート内の面も同じ色に追従します。",
  },
  {
    id: "02",
    accent: "shu",
    title: "モーション",
    body: "前後のカードへは ← / → キー、または帯の矢印ボタン・フッターのボタンで移動できます。",
  },
  {
    id: "03",
    accent: "fukamidori",
    title: "カード",
    body: "開いたシートのタイトルとアクセントは、選択中のカードに合わせて切り替わります。",
  },
];

function CardDetailSheetNavDemo() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const total = SHEET_DEMO_CARDS.length;
  const current = SHEET_DEMO_CARDS[index] ?? SHEET_DEMO_CARDS[0];

  function step(delta: number) {
    setIndex((prev) => (prev + delta + total) % total);
  }

  if (!current) {
    return null;
  }

  return (
    <DemoCol>
      <DemoRow>
        <Button onClick={() => setOpen(true)} variant="primary">
          前後ナビ付きシートを開く
        </Button>
        <span style={mutedTextStyle}>開いた状態で ← / → または帯の矢印を試せます。</span>
      </DemoRow>
      <CardDetailSheet
        accent={current.accent}
        bandIndex={current.id}
        bandLabel={current.title}
        bandMeta={`${index + 1} / ${total}`}
        footer={
          <>
            <Button onClick={() => step(-1)} size="sm" variant="secondary">
              前のカード
            </Button>
            <Button onClick={() => step(1)} size="sm" variant="primary">
              次のカード
            </Button>
          </>
        }
        onNext={() => step(1)}
        onOpenChange={setOpen}
        onPrev={() => step(-1)}
        open={open}
      >
        <p style={{ margin: 0, ...mutedTextStyle }}>{current.body}</p>
        <CardWell>
          <strong>{current.title}</strong>
          <span style={mutedTextStyle}>
            onPrev / onNext を渡すと、シートを開いている間だけ ← / → キーが有効になります。
          </span>
        </CardWell>
      </CardDetailSheet>
    </DemoCol>
  );
}

const cardDetailSheetPage: CatalogPage = {
  slug: "card-detail-sheet",
  title: "CardDetailSheet",
  subtitle: "カードから引き出す詳細シート",
  group: "cards",
  description:
    "CardDetailSheet は Card から詳細を引き出すためのモーダルシートです。open と onOpenChange で制御し、上部の P3 帯に index / label / meta を表示します。onPrev / onNext を渡すと ← / → キーと帯の矢印ボタンで前後のカードへ移動できます。",
  components: ["CardDetailSheet"],
  keywords: [
    "card-detail-sheet",
    "CardDetailSheet",
    "sheet",
    "detail",
    "モーダル",
    "シート",
    "詳細",
    "onPrev",
    "onNext",
    "bandLabel",
  ],
  examples: [
    {
      id: "basic",
      title: "基本の詳細シート",
      description:
        "Button で open を true にします。onPrev / onNext を渡さない場合は矢印ナビゲーションが表示されません。",
      code: `const [open, setOpen] = useState(false);

<Button onClick={() => setOpen(true)} variant="primary">
  詳細シートを開く
</Button>

<CardDetailSheet
  accent="ai"
  bandIndex="01"
  bandLabel="カード詳細"
  bandMeta="SPEC"
  footer={
    <Button onClick={() => setOpen(false)} size="sm" variant="secondary">
      閉じる
    </Button>
  }
  onOpenChange={setOpen}
  open={open}
>
  <p>open と onOpenChange で制御する詳細シートです。</p>
  <CardWell>
    <strong>CardWell もそのまま置けます</strong>
    <span>bandLabel はダイアログのタイトルとして読み上げられます。</span>
  </CardWell>
</CardDetailSheet>`,
      render: () => <CardDetailSheetBasicDemo />,
    },
    {
      id: "prev-next",
      title: "前後ナビゲーション付き",
      description:
        "onPrev / onNext を渡すと、帯に矢印ボタンが現れ、シートを開いている間は ← / → キーで前後のカードへ移動できます。",
      code: `const [open, setOpen] = useState(false);
const [index, setIndex] = useState(0);
const current = cards[index] ?? cards[0];

function step(delta: number) {
  setIndex((prev) => (prev + delta + cards.length) % cards.length);
}

<Button onClick={() => setOpen(true)} variant="primary">
  前後ナビ付きシートを開く
</Button>

<CardDetailSheet
  accent={current.accent}
  bandIndex={current.id}
  bandLabel={current.title}
  bandMeta={String(index + 1) + " / " + cards.length}
  footer={
    <>
      <Button onClick={() => step(-1)} size="sm" variant="secondary">前のカード</Button>
      <Button onClick={() => step(1)} size="sm" variant="primary">次のカード</Button>
    </>
  }
  onNext={() => step(1)}
  onOpenChange={setOpen}
  onPrev={() => step(-1)}
  open={open}
>
  <p>{current.body}</p>
</CardDetailSheet>`,
      render: () => <CardDetailSheetNavDemo />,
    },
  ],
  props: [
    {
      name: "open",
      type: "boolean",
      description: "制御された開閉状態（必須）",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      description: "Esc・背景クリック・閉じるボタン・制御側からの変更で呼ばれる（必須）",
    },
    {
      name: "bandLabel",
      type: "ReactNode",
      description: "上部 P3 帯の主タイトル（必須、BaseDialog.Title に接続）",
    },
    {
      name: "children",
      type: "ReactNode",
      description: "シート本文（必須）",
    },
    {
      name: "bandIndex",
      type: "ReactNode",
      description: '帯左のインデックスセル内容（例: "01"）',
    },
    {
      name: "bandMeta",
      type: "ReactNode",
      description: '帯右のメタ情報（例: "01 / 06"）',
    },
    {
      name: "footer",
      type: "ReactNode",
      description: "任意の P3 スペックフッター",
    },
    {
      name: "accent",
      type: "I484AccentId",
      description: "元の Card と同期する和顔料アクセント（背景・帯に反映）",
    },
    {
      name: "onPrev",
      type: "() => void",
      description: "前のカードへ移動するハンドラ。渡すと ← キーと前矢印ボタンが有効になる",
    },
    {
      name: "onNext",
      type: "() => void",
      description: "次のカードへ移動するハンドラ。渡すと → キーと次矢印ボタンが有効になる",
    },
    {
      name: "transitionId",
      type: "string",
      description:
        "Card の transitionId と一致させると View Transitions の pull-out モーフィング対象になる",
    },
  ],
  a11y: [
    "Base UI Dialog の上に構築されており、ポータル表示・フォーカストラップ・Esc で閉じる操作を備えます。",
    "bandLabel は BaseDialog.Title に接続されるため、ダイアログの読み上げ名として使われます。",
    "開く前のフォーカス要素を記憶し、閉じるときに元の要素へフォーカスを戻します。",
    "onPrev / onNext を渡しているときは、シートが開いている間だけ ← / → キーで移動できます。入力欄・テキストエリア・select・contentEditable にフォーカスがある間は無視されます。",
    "閉じるボタン・前後ボタンには i18n された aria-label（「前のカード (←)」「次のカード (→)」「閉じる (Esc)」）が付きます。片方のハンドラだけ渡した場合、もう片方の矢印ボタンは disabled になります。",
  ],
  notes: [
    "open / onOpenChange は必須の制御コンポーネントです。",
    "className やネイティブ div 属性は受け取りません（props は上記のみ）。",
    "onPrev と onNext の両方を省略すると、矢印ナビゲーションは表示されず矢印キーハンドラも登録されません。",
    "transitionId は Card の transitionId と同じ値にすると View Transitions でつながります。",
  ],
  related: ["card", "card-deck"],
};

/* ========================================================================== */
/* Skeleton                                                                   */
/* ========================================================================== */

function SkeletonBasicDemo() {
  return (
    <DemoCol>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10,
          width: "100%",
          maxWidth: 360,
        }}
      >
        <Skeleton height={20} width="55%" />
        <Skeleton height={12} />
        <Skeleton height={12} width="86%" />
        <Skeleton height={12} width="68%" />
      </div>
      <DemoRow>
        <Skeleton height={40} style={{ borderRadius: "var(--i484-radius-control)" }} width={40} />
        <Skeleton height={12} width={120} />
        <Skeleton height={12} width={72} />
      </DemoRow>
    </DemoCol>
  );
}

function CardSkeletonDemo() {
  return (
    <DemoGrid>
      <CardSkeleton />
      <CardSkeleton accent="ai" />
      <CardSkeleton accent="fukamidori" slim />
    </DemoGrid>
  );
}

const skeletonPage: CatalogPage = {
  slug: "skeleton",
  title: "Skeleton",
  subtitle: "ローディングプレースホルダー",
  group: "cards",
  description:
    "Skeleton は任意サイズの読み込みプレースホルダー、CardSkeleton は P3 パッケージのシルエットをそのまま模したカード用スケルトンです。CardSkeleton は帯・本文・フッターの構造を保つため、読み込み完了時のレイアウトシフトを抑えます。",
  components: ["Skeleton", "CardSkeleton"],
  keywords: [
    "skeleton",
    "Skeleton",
    "CardSkeleton",
    "loading",
    "placeholder",
    "スケルトン",
    "読み込み",
    "ローディング",
  ],
  examples: [
    {
      id: "skeleton-basic",
      title: "Skeleton のバリエーション",
      description:
        "width / height で線やブロックのサイズを指定します。style で角丸だけ上書きすることもできます。",
      code: `<Skeleton height={20} width="55%" />
<Skeleton height={12} />
<Skeleton height={12} width="86%" />
<Skeleton height={12} width="68%" />

<DemoRow>
  <Skeleton height={40} width={40} style={{ borderRadius: "var(--i484-radius-control)" }} />
  <Skeleton height={12} width={120} />
  <Skeleton height={12} width={72} />
</DemoRow>`,
      render: () => <SkeletonBasicDemo />,
    },
    {
      id: "card-skeleton",
      title: "CardSkeleton のバリエーション",
      description:
        "既定・アクセント付き・slim 帯の 3 パターンです。CardSkeleton は accent で帯の色味を変えられます。",
      code: `<CardSkeleton />
<CardSkeleton accent="ai" />
<CardSkeleton accent="fukamidori" slim />`,
      render: () => <CardSkeletonDemo />,
    },
  ],
  props: [
    {
      name: "Skeleton.width",
      type: "number | string",
      defaultValue: '"100%"',
      description: "プレースホルダーの幅（px 数値または CSS 長さ）",
    },
    {
      name: "Skeleton.height",
      type: "number | string",
      defaultValue: "16",
      description: "プレースホルダーの高さ（px 数値または CSS 長さ）",
    },
    {
      name: "Skeleton.style",
      type: "CSSProperties",
      description: "width / height の後にマージされるインラインスタイル（角丸などの上書き用）",
    },
    {
      name: "Skeleton（その他）",
      type: "HTMLAttributes<HTMLDivElement>",
      description: 'className・aria 属性・data 属性などを転送。既定で aria-hidden="true"',
    },
    {
      name: "CardSkeleton.accent",
      type: "I484AccentId",
      description: "帯とスケルトンの色味に使う和顔料アクセント",
    },
    {
      name: "CardSkeleton.slim",
      type: "boolean",
      defaultValue: "false",
      description: "帯を高さ 36px の slim 形状にする",
    },
    {
      name: "CardSkeleton.className",
      type: "string",
      description: "ルート Card に追加するクラス",
    },
  ],
  a11y: [
    'Skeleton は既定で aria-hidden="true"、CardSkeleton はルートに aria-hidden="true" を持ちます。支援技術には読み込まれません。',
    '読み込み中であることは、親コンテナの aria-busy="true" や role="status" のテキスト（例: 「読み込み中」）で別途伝えてください。',
    "CardSkeleton は pointer-events: none で、クリックやフォーカスを奪いません。",
    'パルスアニメーションは装飾です。I484Provider の reducedMotion が有効なとき、data-i484-reduced-motion="true" 配下のアニメーションは 0ms に抑止されます。',
  ],
  notes: [
    "CardSkeleton は Card と同じく .card と .cardPackage のシルエット（CardBand / CardBody / CardSpecFooter 相当）を再利用します。",
    "CardSkeleton 独自の props は accent / slim / className のみで、children やネイティブ div 属性は受け取りません。",
    "Skeleton の style は width / height の後に展開されるため、同じキーを書くと style が優先されます。",
    "Skeleton は CSS の i484-pulse キーフレームで不透明度を 0.45 ↔ 0.9 に往復させます。",
  ],
  related: ["card", "card-deck", "empty-state"],
};

/* ========================================================================== */
/* EmptyState                                                                 */
/* ========================================================================== */

function EmptyStateActionDemo() {
  const [count, setCount] = useState(0);
  return (
    <DemoCol>
      <FullWidth>
        <EmptyState
          accent="ai"
          action={
            <Button onClick={() => setCount((n) => n + 1)} size="sm" variant="primary">
              新規作成
            </Button>
          }
          bandLabel="NO ITEMS / CREATE"
          description="条件を変えるか、新しい項目を作成して開始します。"
          title="まだ項目がありません"
        />
      </FullWidth>
      <span style={mutedTextStyle}>作成アクションのクリック回数: {count}</span>
    </DemoCol>
  );
}

function EmptyStateArtDemo() {
  return (
    <FullWidth>
      <EmptyState
        accent="shu"
        art={<I484Art aspectRatio="16 / 10" variant="box-empty" />}
        bandLabel="EMPTY / ART"
        description="art スロットには EmptyState 用のイラストや I484Art の組み込みバリアントを渡せます。"
        title="ボックスは空です"
      />
    </FullWidth>
  );
}

const emptyStatePage: CatalogPage = {
  slug: "empty-state",
  title: "EmptyState",
  subtitle: "空状態パネル",
  group: "cards",
  description:
    "EmptyState は一覧が空のときや検索結果がないときに表示するパネルです。破線のパッケージ仕様で、bandLabel・タイトル・説明・アート・アクションのスロットを持ちます。",
  components: ["EmptyState"],
  keywords: ["empty-state", "EmptyState", "empty", "空状態", "からっぽ", "no items", "zero state"],
  examples: [
    {
      id: "basic-action",
      title: "説明とアクション付き",
      description:
        'title・description・action を渡します。bandLabel の既定値は "EMPTY / 00" です。',
      code: `const [count, setCount] = useState(0);

<EmptyState
  accent="ai"
  action={
    <Button onClick={() => setCount((n) => n + 1)} size="sm" variant="primary">
      新規作成
    </Button>
  }
  bandLabel="NO ITEMS / CREATE"
  description="条件を変えるか、新しい項目を作成して開始します。"
  title="まだ項目がありません"
/>`,
      render: () => <EmptyStateActionDemo />,
    },
    {
      id: "art",
      title: "アート付き EmptyState",
      description:
        "art スロットに I484Art の組み込みバリアントを渡します。accent はパネル全体の顔料を決めます。",
      code: `<EmptyState
  accent="shu"
  art={<I484Art aspectRatio="16 / 10" variant="box-empty" />}
  bandLabel="EMPTY / ART"
  description="art スロットには EmptyState 用のイラストや I484Art を渡せます。"
  title="ボックスは空です"
/>`,
      render: () => <EmptyStateArtDemo />,
    },
  ],
  props: [
    {
      name: "title",
      type: "string",
      description: "空状態の主メッセージ（必須、<p> として描画）",
    },
    {
      name: "description",
      type: "string",
      description: "補足説明。省略可",
    },
    {
      name: "action",
      type: "ReactNode",
      description: "アクションスロット（Button やリンクなど）。省略可",
    },
    {
      name: "art",
      type: "ReactNode",
      description: "アートスロット（I484Art など）。幅は max 240px・100% に収まる",
    },
    {
      name: "bandLabel",
      type: "string",
      defaultValue: '"EMPTY / 00"',
      description: '上部帯のラベル。左セルの "00" は固定',
    },
    {
      name: "accent",
      type: "I484AccentId",
      description: "パネルの和顔料アクセント（data-i484-accent）",
    },
  ],
  a11y: [
    "title は見出し要素ではなく <p> で描画されます。セクションの見出しが必要な場合は、親側で見出しを用意してください。",
    'EmptyState 自体には role="status" やライブリージョンはありません。動的に空状態へ切り替わるときは、親コンテナを role="status" にするなどして通知します。',
    "action には Button やリンクなど、フォーカス可能で意味のある操作要素を渡してください。",
    "art に I484Art を渡す場合、装飾なら label を省略（aria-hidden）、意味があるなら label を指定します。",
    '帯の "00" と bandLabel はそのまま読み上げられます。読み上げて自然な短いラベルを選んでください。',
  ],
  notes: [
    "独自 props は上記のみで、className やネイティブ div 属性は受け取りません。",
    "パネル幅いっぱいに広がるブロック要素です。プレビューでは幅 100% のラッパー内に置いています。",
    "破線の外枠と帯は CSS の疑似要素・トークンで描画され、スクリーンリーダーには装飾として影響しません。",
    "art の幅は CSS の .emptyArt で min(240px, 100%) に制限されます。",
  ],
  related: ["i484-art", "skeleton", "card"],
};

/* ========================================================================== */
/* ArtFrame                                                                   */
/* ========================================================================== */

function FocusSampleSvg() {
  return (
    <svg aria-hidden="true" style={{ width: "100%", height: "100%" }} viewBox="0 0 240 320">
      <rect fill="var(--i484-stock-bg)" height="320" width="240" />
      <rect fill="var(--i484-accent)" height="64" width="120" x="60" y="24" />
      <circle cx="120" cy="160" fill="var(--i484-accent-soft)" r="34" />
      <rect fill="var(--i484-accent)" height="60" width="120" x="60" y="236" />
      <path d="M24 0V320" stroke="var(--i484-stock-line-strong)" strokeWidth="1" />
      <path d="M216 0V320" stroke="var(--i484-stock-line-strong)" strokeWidth="1" />
    </svg>
  );
}

const FOCUS_FRAMES: readonly { caption: string; focus: ArtFrameFocus }[] = [
  { focus: "top", caption: "focus='top'（上部基準で切り抜き）" },
  { focus: "bottom", caption: "focus='bottom'（下部基準で切り抜き）" },
];

function ArtFrameRatioDemo() {
  return (
    <DemoGrid>
      <ArtFrame caption="ライブラリの標準プレート" mat="gallery" plateCode="FIG.01" ratio="16/10">
        <DemoMediaBlock />
      </ArtFrame>
      <ArtFrame caption="サムネイル比率 1/1" mat="thin" plateCode="FIG.02" ratio="1/1">
        <DemoMediaBlock />
      </ArtFrame>
      <ArtFrame bleed caption="bleed（枠なし）" mat="none" plateCode="FIG.03" ratio="4/5">
        <DemoMediaBlock />
      </ArtFrame>
    </DemoGrid>
  );
}

function ArtFrameFocusDemo() {
  return (
    <DemoGrid>
      {FOCUS_FRAMES.map((item) => (
        <ArtFrame
          caption={item.caption}
          focus={item.focus}
          key={item.focus}
          mat="thin"
          plateCode="CROP"
          ratio="4/3"
        >
          <FocusSampleSvg />
        </ArtFrame>
      ))}
      <ArtFrame
        caption="fit='contain'（全体を収める）"
        fit="contain"
        mat="none"
        plateCode="FIT"
        ratio="4/3"
      >
        <FocusSampleSvg />
      </ArtFrame>
    </DemoGrid>
  );
}

function ArtFrameWellDemo() {
  return (
    <div style={{ width: "100%", maxWidth: 420 }}>
      <ArtFrame
        accent="fukamidori"
        caption="CardWell を中身に置く"
        mat="thin"
        plateCode="WELL"
        ratio="auto"
      >
        <CardWell style={{ width: "100%" }}>
          <strong>内容に合わせる</strong>
          <span style={mutedTextStyle}>
            ratio="auto" では高さが内容に追従します。CardWell やテキストも置けます。
          </span>
        </CardWell>
      </ArtFrame>
    </div>
  );
}

const artFramePage: CatalogPage = {
  slug: "art-frame",
  title: "ArtFrame",
  subtitle: "額縁付きメディアプレート",
  group: "cards",
  description:
    "ArtFrame は画像・動画・SVG を額縁とマットで整える情報ファーストのプレートです。比率・マットの厚さ・フォーカス位置・キャプションを指定でき、ホバーズームやパララックスは持ちません。",
  components: ["ArtFrame"],
  keywords: [
    "art-frame",
    "ArtFrame",
    "frame",
    "media",
    "額縁",
    "プレート",
    "ratio",
    "mat",
    "focus",
    "caption",
  ],
  examples: [
    {
      id: "ratio-mat",
      title: "比率とマット",
      description:
        "ratio で固定比率、mat で周囲の余白（none / thin / gallery）を指定します。中身はローカルの CSS グラデーションブロックです。",
      code: `<ArtFrame
  caption="ライブラリの標準プレート"
  mat="gallery"
  plateCode="FIG.01"
  ratio="16/10"
>
  {/* CSS グラデーションブロックなどのローカルメディア */}
  <div aria-hidden="true" style={{ width: "100%", height: "100%" }} />
</ArtFrame>

<ArtFrame caption="サムネイル比率 1/1" mat="thin" plateCode="FIG.02" ratio="1/1">
  <div aria-hidden="true" style={{ width: "100%", height: "100%" }} />
</ArtFrame>

<ArtFrame bleed caption="bleed（枠なし）" mat="none" plateCode="FIG.03" ratio="4/5">
  <div aria-hidden="true" style={{ width: "100%", height: "100%" }} />
</ArtFrame>`,
      render: () => <ArtFrameRatioDemo />,
    },
    {
      id: "focus-fit",
      title: "focus と fit",
      description:
        'インライン SVG を縦長にし、ratio="4/3" の枠に収めたときの切り抜き位置を focus で変えます。fit="contain" は全体を収めます。',
      code: `<ArtFrame focus="top" mat="thin" plateCode="CROP" ratio="4/3" caption="focus='top'">
  <svg viewBox="0 0 240 320" aria-hidden="true">
    {/* 上部・中央・下部に図形を置いた縦長 SVG */}
  </svg>
</ArtFrame>

<ArtFrame focus="bottom" mat="thin" plateCode="CROP" ratio="4/3" caption="focus='bottom'">
  <svg viewBox="0 0 240 320" aria-hidden="true">
    {/* 同じ SVG。下部を基準に viewBox が切り抜かれる */}
  </svg>
</ArtFrame>

<ArtFrame fit="contain" mat="none" plateCode="FIT" ratio="4/3" caption="fit='contain'">
  <svg viewBox="0 0 240 320" aria-hidden="true">
    {/* 全体を収める */}
  </svg>
</ArtFrame>`,
      render: () => <ArtFrameFocusDemo />,
    },
    {
      id: "cardwell-content",
      title: "CardWell を中身に置く",
      description:
        'ratio="auto" では高さが内容に追従します。CardWell やテキストをそのまま入れて仕様パネルとしても使えます。',
      code: `<ArtFrame
  accent="fukamidori"
  caption="CardWell を中身に置く"
  mat="thin"
  plateCode="WELL"
  ratio="auto"
>
  <CardWell style={{ width: "100%" }}>
    <strong>内容に合わせる</strong>
    <span>ratio="auto" では高さが内容に追従します。</span>
  </CardWell>
</ArtFrame>`,
      render: () => <ArtFrameWellDemo />,
    },
  ],
  props: [
    {
      name: "ratio",
      type: '"auto" | "16/9" | "16/10" | "4/3" | "3/2" | "1/1" | "4/5"',
      defaultValue: '"auto"',
      description: "枠のアスペクト比。auto は中身の高さに追従",
    },
    {
      name: "mat",
      type: '"none" | "thin" | "gallery"',
      defaultValue: '"none"',
      description:
        "余白の厚さ（0px / 12px / 24px）。幅 400px 以下のコンテナでは gallery が 12px に圧縮",
    },
    {
      name: "focus",
      type: '"center" | "top" | "bottom" | "left" | "right" | "top-left" | "top-right" | "bottom-left" | "bottom-right" | `${number}% ${number}%`',
      defaultValue: '"center"',
      description:
        "切り抜きの基準点。object-position と、インライン SVG の viewBox 調整の両方に使われる",
    },
    {
      name: "fit",
      type: '"cover" | "contain"',
      defaultValue: '"cover"',
      description: "メディアの収め方。cover は枠を埋め、contain は全体を見せる",
    },
    {
      name: "accent",
      type: "I484AccentId",
      description: "枠のヘアラインとネストされた SVG アートに同期する和顔料",
    },
    {
      name: "bleed",
      type: "boolean",
      defaultValue: "false",
      description: "外周のボーダーと角丸を外し、親スロットに端から端まで敷き詰める",
    },
    {
      name: "plateCode",
      type: "string",
      description: 'キャプションバー左に表示するモノスペースのプレートコード（例: "FIG.01"）',
    },
    {
      name: "caption",
      type: "ReactNode",
      description: "プレート下に表示するキャプション",
    },
    {
      name: "（ネイティブ属性）",
      type: "HTMLAttributes<HTMLDivElement>",
      description: "className・style・aria 属性などを転送",
    },
  ],
  a11y: [
    'ArtFrame 自体には暗黙のロールはありません。メディアの代替テキストは子要素側で指定してください（img の alt、インライン SVG の role="img" とタイトル／aria-label）。',
    '装飾的なメディアや SVG は aria-hidden="true" にして読み上げ対象から外します。',
    "plateCode と caption は可視テキストとして描画されますが、メディアと自動的に aria-describedby で結び付くわけではありません。意味が重要な場合は alt や周囲の本文にも書いてください。",
    "非インタラクティブで、ホバーズームやパララックスはありません。フォーカス移動の対象にもなりません。",
    "比率を固定すると読み込み前から高さが確保され、レイアウトシフトを防げます。",
  ],
  notes: [
    "focus は CSS 変数 --i484-art-focus として object-position に反映され、インライン SVG では ResizeObserver で viewBox を切り抜きます。",
    'fit="contain" のときは SVG の元の viewBox に戻し、切り抜きません。',
    'mat="gallery" はコンテナクエリ（max-width: 400px）で 12px に自動圧縮されます。',
    "bleed は枠線と角丸を消しますが、キャプションバーは残ります。",
    "aria 用のクラス i484-art-slot がルートに付与され、svg-art ブリッジのトークン同期を受けられます。",
  ],
  related: ["i484-art", "card", "empty-state"],
};

/* ========================================================================== */
/* I484Art                                                                    */
/* ========================================================================== */

const I484_ART_VARIANTS: readonly {
  label: string;
  note: string;
  variant: I484ArtVariant;
}[] = [
  { variant: "box-empty", label: "空のボックス", note: "空状態・未作成" },
  { variant: "search-none", label: "検索結果なし", note: "該当なし" },
  { variant: "inbox-zero", label: "受信箱ゼロ", note: "処理完了" },
  { variant: "folder-draft", label: "フォルダ下書き", note: "下書き・未整理" },
  { variant: "error-broken", label: "壊れたカード", note: "エラー・破損" },
];

const customArtSvg = `<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
  <script>alert("blocked")</script>
  <rect width="320" height="200" fill="var(--i484-stock-bg)" />
  <rect x="36" y="48" width="84" height="84" fill="var(--i484-accent)" />
  <rect x="200" y="84" width="84" height="84" fill="var(--i484-accent-soft)" onload="alert(1)" />
  <path d="M24 168H296" stroke="var(--i484-stock-line-strong)" stroke-width="1.5" />
</svg>`;

const artFigureStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 8,
  minWidth: 0,
  margin: 0,
};

const artFrameWrapperStyle: CSSProperties = {
  width: "100%",
  overflow: "hidden",
  background: "var(--i484-surface)",
  border: "1px solid var(--i484-stock-line)",
  borderRadius: "var(--i484-radius-card)",
};

const artCaptionStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "4px 8px",
  alignItems: "center",
  fontSize: "0.75rem",
  color: "var(--i484-muted)",
};

function I484ArtVariantsDemo() {
  return (
    <DemoGrid>
      {I484_ART_VARIANTS.map((item) => (
        <figure key={item.variant} style={artFigureStyle}>
          <div style={artFrameWrapperStyle}>
            <I484Art aspectRatio="16 / 10" label={item.label} variant={item.variant} />
          </div>
          <figcaption style={artCaptionStyle}>
            <InlineCode>{item.variant}</InlineCode>
            <span>{item.note}</span>
          </figcaption>
        </figure>
      ))}
    </DemoGrid>
  );
}

function I484ArtCustomDemo() {
  return (
    <DemoCol>
      <div style={{ width: "100%", maxWidth: 380 }}>
        <div style={artFrameWrapperStyle}>
          <I484Art
            aspectRatio="16 / 10"
            label="独自の幾何学アート（サニタイズ済み）"
            svg={customArtSvg}
          />
        </div>
      </div>
      <div style={{ width: "100%" }}>
        <Callout tone="security" title="script と onload は除去されます">
          <InlineCode>prepareI484ArtSvg</InlineCode> が DOMPurify の SVG
          プロファイルでサニタイズし、内部 ID
          を接頭辞付きで名前空間化します。イベントハンドラ・外部参照・script は残りません。SSR
          では空文字を返し、マウント後に展開されます。
        </Callout>
      </div>
    </DemoCol>
  );
}

const i484ArtPage: CatalogPage = {
  slug: "i484-art",
  title: "I484Art",
  subtitle: "テーマ追従のインライン SVG アート",
  group: "cards",
  description:
    "I484Art はテーマの和顔料に追従するインライン SVG アートのコンテナです。5 種類の組み込みバリアント（box-empty / search-none / inbox-zero / folder-draft / error-broken）と、サニタイズされた独自 SVG 文字列の svg prop を持ちます。",
  components: ["I484Art", "prepareI484ArtSvg"],
  keywords: [
    "i484-art",
    "I484Art",
    "art",
    "svg",
    "inline svg",
    "アート",
    "イラスト",
    "box-empty",
    "search-none",
    "inbox-zero",
    "folder-draft",
    "error-broken",
    "prepareI484ArtSvg",
    "sanitize",
  ],
  examples: [
    {
      id: "variants",
      title: "組み込みバリアント",
      description:
        "5 種類の 1px 幾何線画を aspectRatio 付きで表示します。外枠はラッパー div のボーダーで付けています。",
      code: `<I484Art
  aspectRatio="16 / 10"
  label="空のボックス"
  variant="box-empty"
/>

<I484Art aspectRatio="16 / 10" label="検索結果なし" variant="search-none" />
<I484Art aspectRatio="16 / 10" label="受信箱ゼロ" variant="inbox-zero" />
<I484Art aspectRatio="16 / 10" label="フォルダ下書き" variant="folder-draft" />
<I484Art aspectRatio="16 / 10" label="壊れたカード" variant="error-broken" />`,
      render: () => <I484ArtVariantsDemo />,
    },
    {
      id: "custom-svg",
      title: "独自 SVG 文字列（サニタイズ）",
      description:
        "svg prop に渡した文字列は prepareI484ArtSvg でサニタイズされます。下の例では script タグと onload 属性が除去され、図形だけが描画されます。",
      code: `const customSvg = \`<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
  <script>alert("blocked")</script>
  <rect width="320" height="200" fill="var(--i484-stock-bg)" />
  <rect x="36" y="48" width="84" height="84" fill="var(--i484-accent)" />
  <rect x="200" y="84" width="84" height="84" fill="var(--i484-accent-soft)" onload="alert(1)" />
</svg>\`;

// script と onload は prepareI484ArtSvg により除去される
<I484Art
  aspectRatio="16 / 10"
  label="独自の幾何学アート（サニタイズ済み）"
  svg={customSvg}
/>`,
      render: () => <I484ArtCustomDemo />,
    },
  ],
  props: [
    {
      name: "variant",
      type: '"box-empty" | "search-none" | "inbox-zero" | "folder-draft" | "error-broken"',
      description: "組み込みの 1px 幾何線画バリアント",
    },
    {
      name: "svg",
      type: "string",
      description:
        "独自のインライン SVG マークアップ文字列。マウント後にサニタイズ・ID 名前空間化して展開される",
    },
    {
      name: "aspectRatio",
      type: "string",
      description: 'CSS の aspect-ratio（例: "16 / 10"、"4 / 3"）',
    },
    {
      name: "fit",
      type: '"cover" | "contain"',
      defaultValue: '"cover"',
      description: "SVG の収め方（object-fit）",
    },
    {
      name: "label",
      type: "string",
      description:
        '支援技術向けのラベル。指定すると role="img" と aria-label が付き、未指定なら aria-hidden',
    },
    {
      name: "reveal",
      type: "boolean",
      defaultValue: "false",
      description: "マウント時に 6px 下から opacity 0 → 1 で登場させる",
    },
    {
      name: "className",
      type: "string",
      description: "ルートに追加するクラス",
    },
    {
      name: "style",
      type: "CSSProperties",
      description: "ルートのインラインスタイル（aspectRatio とマージされる）",
    },
  ],
  a11y: [
    'label を指定するとルートに role="img" と aria-label が付きます。省略すると aria-hidden="true" になり、装飾として扱われます。',
    '組み込みバリアントの内部 SVG は aria-hidden="true" で、ラベルは外側のルートが提供します。',
    "独自 SVG はマウント後にクライアント側でサニタイズされます。ユーザー入力を dangerouslySetInnerHTML などで直接埋め込まず、必ず I484Art を通してください。",
    "reveal の演出は情報を伝えません。I484Provider の reducedMotion 設定に従います。",
    "色は和顔料トークンに追従します。色だけで状態を伝えず、隣接するテキストでも説明してください。",
  ],
  notes: [
    "prepareI484ArtSvg(rawSvg: string, idPrefix: string): string は I484Art が内部で使うサニタイザーです。DOMPurify の SVG プロファイルに加え、script / style / foreignObject / iframe / a / animation 系タグと、style・src・イベントハンドラなどの属性を禁止します。href は同一ドキュメントのフラグメントのみ許可し、内部 ID を接頭辞付きで名前空間化します。",
    "prepareI484ArtSvg は DOM のない環境（SSR）や 2,000,000 文字を超える入力、svg ルートが無い入力では空文字を返します。I484Art は useSyncExternalStore でマウント後に展開するため、SSR でも未サニタイズのマークアップを注入しません。",
    "svg と variant の両方を渡した場合は svg が優先されます。どちらも無い場合は空のアート枠が描画されます。",
    "ルートは width: 100% のブロックです。aspectRatio を指定しない場合は親や中身から高さを決めてください。",
    "枠付きで見せたい場合は、ラッパーにボーダーと角丸を付けるか ArtFrame と組み合わせます。",
  ],
  related: ["art-frame", "empty-state", "card"],
};

/* ========================================================================== */
/* Stamp                                                                      */
/* ========================================================================== */

const STAMP_TONES: readonly { label: string; tone: StampTone }[] = [
  { tone: "accent", label: "新着" },
  { tone: "neutral", label: "控えめ" },
  { tone: "success", label: "成功" },
  { tone: "warning", label: "注意" },
  { tone: "danger", label: "エラー" },
  { tone: "ink", label: "確定" },
];

function StampTonesDemo() {
  return (
    <DemoCol>
      <DemoRow>
        {STAMP_TONES.map((item) => (
          <Stamp key={item.tone} label={item.label} tone={item.tone} />
        ))}
      </DemoRow>
      <DemoRow>
        <Stamp code="01" label="確認済" tone="accent" />
        <Stamp code="OK" label="保存完了" tone="success" />
        <Stamp code="WARN" label="未確認" tone="warning" />
        <Stamp code="NG" label="却下" tone="danger" />
        <Stamp code="INK" label="確定" tone="ink" />
      </DemoRow>
    </DemoCol>
  );
}

function StampPopDemo() {
  const [round, setRound] = useState(1);
  return (
    <DemoCol>
      <DemoRow>
        <Stamp key={round} code="OK" label="検証済み" rotate={-3} />
        <Stamp animate={false} code="STATIC" label="静的表示" rotate={2} tone="neutral" />
        <Stamp accent="fukamidori" code="A" label="顔料上書き" tone="accent" />
      </DemoRow>
      <Button onClick={() => setRound((n) => n + 1)} size="sm" variant="secondary">
        もう一度ポンと落とす（{round}）
      </Button>
    </DemoCol>
  );
}

const stampPage: CatalogPage = {
  slug: "stamp",
  title: "Stamp",
  subtitle: "判子風のスタンプバッジ",
  group: "cards",
  description:
    "Stamp は 1.5px の二重枠を持つ判子風のスタンプバッジです。tone で色を切り替え、code と label を横並びにでき、マウント時に 1.35 → 1 の「ぷるん」としたポップ着地を再生します。",
  components: ["Stamp"],
  keywords: [
    "stamp",
    "Stamp",
    "badge",
    "seal",
    "hanko",
    "スタンプ",
    "判子",
    "tone",
    "code",
    "label",
  ],
  examples: [
    {
      id: "tones",
      title: "トーンの一覧",
      description:
        "accent / neutral / success / warning / danger / ink の 6 トーンと、code 付きの表示です。",
      code: `<Stamp tone="accent" label="新着" />
<Stamp tone="neutral" label="控えめ" />
<Stamp tone="success" label="成功" />
<Stamp tone="warning" label="注意" />
<Stamp tone="danger" label="エラー" />
<Stamp tone="ink" label="確定" />

<Stamp code="01" label="確認済" tone="accent" />
<Stamp code="OK" label="保存完了" tone="success" />
<Stamp code="NG" label="却下" tone="danger" />`,
      render: () => <StampTonesDemo />,
    },
    {
      id: "pop",
      title: "回転・アニメーション・アクセント",
      description:
        "key を変えるとポップ着地を再生します。animate={false} で静的表示、rotate で傾き、accent で顔料を上書きできます。",
      code: `const [round, setRound] = useState(1);

<Stamp key={round} code="OK" label="検証済み" rotate={-3} />
<Stamp animate={false} code="STATIC" label="静的表示" rotate={2} tone="neutral" />
<Stamp accent="fukamidori" code="A" label="顔料上書き" tone="accent" />

<Button onClick={() => setRound((n) => n + 1)} size="sm" variant="secondary">
  もう一度ポンと落とす
</Button>`,
      render: () => <StampPopDemo />,
    },
  ],
  props: [
    {
      name: "tone",
      type: '"accent" | "neutral" | "success" | "warning" | "danger" | "ink"',
      defaultValue: '"accent"',
      description: "スタンプの色トーン",
    },
    {
      name: "code",
      type: "string",
      description: 'ラベルの前に置く短いコードセル（例: "01"、"OK"）',
    },
    {
      name: "label",
      type: "ReactNode",
      description: "ラベル内容。省略時は children にフォールバック",
    },
    {
      name: "children",
      type: "ReactNode",
      description: "label 省略時のラベル内容",
    },
    {
      name: "rotate",
      type: "number",
      defaultValue: "0",
      description: "傾き角度（度、例: -3）",
    },
    {
      name: "animate",
      type: "boolean",
      defaultValue: "true",
      description: "マウント・変化時に 1.35 → 1 のポップ着地アニメーションを再生する",
    },
    {
      name: "accent",
      type: "I484AccentId",
      description: "ローカルの和顔料上書き（data-i484-accent）",
    },
    {
      name: "className",
      type: "string",
      description: "ルート span に追加するクラス",
    },
  ],
  a11y: [
    "インラインの <span> として描画され、暗黙のロールはありません。code と label のテキストがそのまま読み上げ順になります（例: 「01 確認済」）。",
    "色トーンだけで状態を伝えず、必ずテキストラベルを入れてください。",
    "ポップ着地は装飾のモーションで、情報は伝えません。動きを止めたい場合は animate={false} を指定できます。I484Provider の reducedMotion 設定下では transform 系の動きが抑止されます。",
    "label も children も省略すると空の内枠だけが残るため、必ず内容を渡してください。",
  ],
  notes: [
    "label が指定されている場合は children より優先されます。",
    "tone / code / 文字列ラベルが変わると内部 key が変わり、ポップ着地が再再生されます。ReactNode ラベルでは key が変わらないため再生されません。",
    "ネイティブ HTML 属性は className 以外転送されません。",
    "二重枠は外側 1.5px・内側 1px のボーダーで描画されます。",
  ],
  related: ["badge", "card"],
};

/* ========================================================================== */
/* Badge                                                                      */
/* ========================================================================== */

function BadgeTonesDemo() {
  return (
    <DemoCol>
      <DemoRow>
        <Badge tone="neutral">ニュートラル</Badge>
        <Badge tone="soft">ソフト</Badge>
        <Badge tone="accent">アクセント</Badge>
        <Badge tone="success">成功</Badge>
        <Badge tone="warning">注意</Badge>
        <Badge tone="danger">エラー</Badge>
      </DemoRow>
      <DemoRow>
        <Badge dot={false} tone="success">
          ドットなし成功
        </Badge>
        <Badge dot tone="neutral">
          ドット付き中立
        </Badge>
        <Badge dot tone="accent">
          ドット付きアクセント
        </Badge>
        <Badge dot tone="warning">
          ドット付き注意
        </Badge>
      </DemoRow>
    </DemoCol>
  );
}

function BadgeAccentDemo() {
  return (
    <DemoRow>
      <Badge accent="ai" tone="soft">
        デザイン
      </Badge>
      <Badge accent="shu" tone="accent">
        重要
      </Badge>
      <Badge accent="fukamidori" dot tone="soft">
        実装
      </Badge>
      <Badge accent="oudo" dot tone="accent">
        進行中
      </Badge>
      <Badge accent="ai" dot={false} tone="soft">
        ドットなし
      </Badge>
    </DemoRow>
  );
}

const badgePage: CatalogPage = {
  slug: "badge",
  title: "Badge",
  subtitle: "ステータス / ジャンルバッジ",
  group: "cards",
  description:
    "Badge は 24px 高のインライン状態バッジです。neutral / soft / accent / success / warning / danger の 6 トーンと、6px の幾何ドット、和顔料アクセントの上書きを持ちます。",
  components: ["Badge"],
  keywords: ["badge", "Badge", "tag", "chip", "status", "バッジ", "ラベル", "tone", "dot"],
  examples: [
    {
      id: "tones",
      title: "トーンとドット",
      description:
        "semantic な success / warning / danger は既定でドットが付きます。dot={false} で消し、他のトーンでは dot を渡すと表示されます。",
      code: `<Badge tone="neutral">ニュートラル</Badge>
<Badge tone="soft">ソフト</Badge>
<Badge tone="accent">アクセント</Badge>
<Badge tone="success">成功</Badge>
<Badge tone="warning">注意</Badge>
<Badge tone="danger">エラー</Badge>

<Badge dot={false} tone="success">ドットなし成功</Badge>
<Badge dot tone="neutral">ドット付き中立</Badge>
<Badge dot tone="accent">ドット付きアクセント</Badge>`,
      render: () => <BadgeTonesDemo />,
    },
    {
      id: "accent",
      title: "アクセントの上書き",
      description: "accent で soft / accent トーンの顔料をカードやセクションごとに上書きできます。",
      code: `<Badge accent="ai" tone="soft">デザイン</Badge>
<Badge accent="shu" tone="accent">重要</Badge>
<Badge accent="fukamidori" tone="soft" dot>実装</Badge>
<Badge accent="oudo" tone="accent" dot>進行中</Badge>`,
      render: () => <BadgeAccentDemo />,
    },
  ],
  props: [
    {
      name: "tone",
      type: '"neutral" | "soft" | "accent" | "success" | "warning" | "danger"',
      defaultValue: '"neutral"',
      description: "バッジの色トーン",
    },
    {
      name: "accent",
      type: "I484AccentId",
      description: "ローカルの和顔料上書き（data-i484-accent）。soft / accent トーンに効く",
    },
    {
      name: "dot",
      type: "boolean",
      description: "6px のドットを表示する。省略時は success / warning / danger のみ true",
    },
    {
      name: "（ネイティブ属性）",
      type: "HTMLAttributes<HTMLSpanElement>",
      description: "className・title・aria 属性などを span に転送",
    },
  ],
  a11y: [
    "インラインの <span> として描画されます。テキストがそのままアクセシブル名になるため、色やドットだけでなく言葉で状態を書いてください。",
    'ドットは aria-hidden="true" の装飾です。',
    'ライブリージョンではないため、非同期に状態が変わったことを通知したい場合は、親側で role="status" や aria-live を付けてください。',
    "高さ 24px 固定・white-space: nowrap です。狭い領域では長いテキストがはみ出すことがあります。",
  ],
  notes: [
    "tone が neutral の場合は stock 系トークン、soft は accent-soft、accent はアクセント塗り、semantic はステータストークンを使います。",
    "accent は soft / accent トーンに反映され、neutral と semantic トーンはテーマの固定トークンを使います。",
    "dot は dot ?? (success | warning | danger) で決まり、明示的な dot={false} は semantic トーンでもドットを消します。",
    "ルートに data-i484-accent が設定されるため、親の和顔料とも連動します。",
  ],
  related: ["stamp", "card"],
};

/* ========================================================================== */
/* Avatar                                                                     */
/* ========================================================================== */

function AvatarSizesDemo() {
  return (
    <DemoRow>
      <Avatar alt="i484 UI" fallback="i4" size="sm" />
      <Avatar alt="i484 UI" fallback="i4" size="md" />
      <Avatar alt="i484 UI" fallback="i4" size="lg" />
    </DemoRow>
  );
}

function AvatarFallbackDemo() {
  return (
    <DemoRow>
      <Avatar alt="佐藤 花子" fallback="佐藤" />
      <Avatar alt="Design System" />
      <Avatar alt="Motion" fallback="Mo" size="lg" />
      <Avatar alt="Card Deck" size="sm" />
    </DemoRow>
  );
}

const avatarPage: CatalogPage = {
  slug: "avatar",
  title: "Avatar",
  subtitle: "イニシャル / 画像アバター",
  group: "cards",
  description:
    "Avatar は 28 / 40 / 52px の 3 サイズを持つ正方系のアバターです。src を渡すと画像を表示し、省略すると fallback（または alt）の先頭 2 文字をイニシャルとして表示します。",
  components: ["Avatar"],
  keywords: [
    "avatar",
    "Avatar",
    "profile",
    "initials",
    "アバター",
    "アイコン",
    "イニシャル",
    "fallback",
  ],
  examples: [
    {
      id: "sizes",
      title: "3 サイズとイニシャル",
      description:
        'size="sm"（28px）/ "md"（40px）/ "lg"（52px）の比較です。fallback の先頭 2 文字が大文字化されて表示されます。',
      code: `<Avatar alt="i484 UI" fallback="i4" size="sm" />
<Avatar alt="i484 UI" fallback="i4" size="md" />
<Avatar alt="i484 UI" fallback="i4" size="lg" />`,
      render: () => <AvatarSizesDemo />,
    },
    {
      id: "fallback",
      title: "fallback の省略と派生",
      description:
        'fallback を省略すると alt の先頭 2 文字が使われます（例: "Design System" → "DE"）。',
      code: `<Avatar alt="佐藤 花子" fallback="佐藤" />
<Avatar alt="Design System" />
<Avatar alt="Motion" fallback="Mo" size="lg" />
<Avatar alt="Card Deck" size="sm" />`,
      render: () => <AvatarFallbackDemo />,
    },
  ],
  props: [
    {
      name: "alt",
      type: "string",
      description:
        "必須。ルートの aria-label として使われ、fallback 省略時はイニシャルの元にもなる",
    },
    {
      name: "fallback",
      type: "string",
      description: "イニシャルの元にする文字列。省略時は alt を使う",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "サイズ。sm=28px、md=40px、lg=52px",
    },
    {
      name: "src",
      type: "string",
      description: "画像 URL。指定すると img を表示し、イニシャルは描画しない",
    },
  ],
  a11y: [
    'ルートは role="img" と aria-label={alt} を持ち、alt が必須です。',
    'src 省略時のイニシャルは aria-hidden="true" の子 span に入るため、読み上げには使われません。ルートの alt だけが読み上げられます。',
    "src 指定時の img には alt={alt} と等倍の width / height が付きます。",
    '隣に同じ名前のテキストがある装飾的なアバターでは、alt="" を渡すか配置を見直してください。',
  ],
  notes: [
    "className やネイティブ属性は受け取りません。独自 props は alt / fallback / size / src のみです。",
    "src はそのまま <img> に渡されます。サニタイズや遅延読み込みは行わないため、信頼できる URL を渡してください。外部 URL はブラウザが取得します。",
    "イニシャルは (fallback ?? alt).trim().slice(0, 2).toUpperCase() で作られます。絵文字など複数のコード単位をまたぐ文字は途中で切れることがあるため、必要なら fallback を明示してください。",
    "このデモは外部ネットワークを避けるため fallback 表示のみを載せています。",
  ],
  related: ["badge", "card"],
};

/* ========================================================================== */
/* Watermark                                                                  */
/* ========================================================================== */

function WatermarkCardDemo() {
  const [clicks, setClicks] = useState(0);
  return (
    <FullWidth>
      <Watermark content="DRAFT" gap={88} opacity={0.12} rotate={-18}>
        <Card>
          <CardHeader>
            <strong>社外秘のドラフト</strong>
            <Badge tone="warning">DRAFT</Badge>
          </CardHeader>
          <CardBody>
            <p style={{ margin: 0, ...mutedTextStyle }}>
              透かしは入力を遮りません。下のボタンはそのまま操作できます。
            </p>
          </CardBody>
          <CardFooter>
            <Button onClick={() => setClicks((n) => n + 1)} size="sm" variant="secondary">
              クリック {clicks}
            </Button>
          </CardFooter>
        </Card>
      </Watermark>
    </FullWidth>
  );
}

function WatermarkArrayDemo() {
  return (
    <FullWidth>
      <Watermark
        color="var(--i484-accent-ui)"
        content={["社外秘", "CONFIDENTIAL"]}
        gap={72}
        opacity={0.16}
        rotate={-8}
      >
        <DemoBox>
          <strong>配列の content はセルごとに交互に繰り返されます</strong>
          <p style={{ margin: "8px 0 0", ...mutedTextStyle }}>
            色は color prop で指定でき、既定は var(--i484-ink) です。
          </p>
        </DemoBox>
      </Watermark>
    </FullWidth>
  );
}

const watermarkPage: CatalogPage = {
  slug: "watermark",
  title: "Watermark",
  subtitle: "非インタラクティブな透かしオーバーレイ",
  group: "cards",
  description:
    "Watermark は children の上に繰り返しテキストの透かしを重ねるラッパーです。単一文字列または配列をセルごとに巡回表示し、opacity・rotate・gap・color を制御できます。オーバーレイは aria-hidden かつ pointer-events: none です。",
  components: ["Watermark"],
  keywords: [
    "watermark",
    "Watermark",
    "overlay",
    "透かし",
    "すかし",
    "draft",
    "confidential",
    "opacity",
    "rotate",
  ],
  examples: [
    {
      id: "string-card",
      title: "カードに文字列の透かし",
      description:
        'Card をラップして "DRAFT" を斜めに繰り返します。オーバーレイはポインター入力を遮らないので、フッターのボタンをそのまま操作できます。',
      code: `const [clicks, setClicks] = useState(0);

<Watermark content="DRAFT" gap={88} opacity={0.12} rotate={-18}>
  <Card>
    <CardHeader>
      <strong>社外秘のドラフト</strong>
      <Badge tone="warning">DRAFT</Badge>
    </CardHeader>
    <CardBody>
      <p>透かしは入力を遮りません。下のボタンはそのまま操作できます。</p>
    </CardBody>
    <CardFooter>
      <Button onClick={() => setClicks((n) => n + 1)} size="sm" variant="secondary">
        クリック {clicks}
      </Button>
    </CardFooter>
  </Card>
</Watermark>`,
      render: () => <WatermarkCardDemo />,
    },
    {
      id: "array-text",
      title: "配列 content と色の指定",
      description:
        "content に配列を渡すとセルごとに交互表示されます。color と opacity でテキストブロックに合わせた透かしにできます。",
      code: `<Watermark
  color="var(--i484-accent-ui)"
  content={["社外秘", "CONFIDENTIAL"]}
  gap={72}
  opacity={0.16}
  rotate={-8}
>
  <DemoBox>
    <strong>配列の content はセルごとに交互に繰り返されます</strong>
    <p>色は color prop で指定でき、既定は var(--i484-ink) です。</p>
  </DemoBox>
</Watermark>`,
      render: () => <WatermarkArrayDemo />,
    },
  ],
  props: [
    {
      name: "content",
      type: "string | readonly string[]",
      description: "透かしとして繰り返す文字列、またはセルごとに巡回する文字列配列（必須）",
    },
    {
      name: "children",
      type: "ReactNode",
      description: "透かしを重ねるコンテンツ",
    },
    {
      name: "opacity",
      type: "number",
      defaultValue: "0.08",
      description: "オーバーレイの不透明度（0〜1 にクランプ、非有限値は 0.08）",
    },
    {
      name: "rotate",
      type: "number",
      defaultValue: "-24",
      description: "テキストの回転角度（度、非有限値は -24）",
    },
    {
      name: "gap",
      type: "number",
      defaultValue: "96",
      description: "セル間のギャップ（px、負値は 0 にクランプ、非有限値は 96）",
    },
    {
      name: "color",
      type: "string",
      defaultValue: '"var(--i484-ink)"',
      description: "テキスト色の CSS 値",
    },
    {
      name: "zIndex",
      type: "number",
      description: "オーバーレイの z-index。省略時は CSS の既定（1）",
    },
    {
      name: "className",
      type: "string",
      description: "ラッパー要素に追加するクラス",
    },
  ],
  a11y: [
    'オーバーレイは aria-hidden="true" なので、透かし文字が重複して読み上げられることはありません。',
    "オーバーレイは pointer-events: none と user-select: none を持ち、children のクリック・フォーカス・テキスト選択を妨げません。",
    "透かしは装飾であり、アクセス制御や情報保護の仕組みではありません。機密表示が必須の情報は、通常のテキストとしても記載してください。",
    "低い不透明度はコントラスト基準を満たさない前提の装飾です。必須情報を透かしだけで伝えないでください。",
  ],
  notes: [
    "オーバーレイのグリッドは gap から列数 ceil(640 / gap) を 2〜6、行数 ceil(480 / gap) を 2〜8 にクランプして作られます。",
    "配列の空文字は除外され、残った要素がセルごとに巡回します。すべて空の場合は空のセルになります。",
    "ラッパーは position: relative で、className はラッパーに付きます。オーバーレイは absolute でラッパー全体を覆います。",
    "zIndex を省略すると CSS の z-index: 1 が使われます。children 側に高いスタッキングコンテキストがある場合は調整してください。",
  ],
  related: ["card", "badge"],
};

export const cardsPages: CatalogPage[] = [
  cardPage,
  cardDeckPage,
  cardDetailSheetPage,
  skeletonPage,
  emptyStatePage,
  artFramePage,
  i484ArtPage,
  stampPage,
  badgePage,
  avatarPage,
  watermarkPage,
];
