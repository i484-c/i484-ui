import { useState } from "react";

import { Button } from "../../../src/components/button.tsx";
import {
  Container,
  Grid,
  HStack,
  Stack,
  VisuallyHidden,
  VStack,
} from "../../../src/components/layout.tsx";
import type {
  ContainerSize,
  GridGap,
  StackAlign,
  StackDirection,
  StackGap,
  StackJustify,
} from "../../../src/components/layout.tsx";
import { ResizableSplit } from "../../../src/components/resizable.tsx";
import { SplitHero } from "../../../src/components/split-hero.tsx";
import type { SplitHeroBleedTone, SplitHeroRatio } from "../../../src/components/split-hero.tsx";
import { ScrollArea, Separator } from "../../../src/components/surface.tsx";
import { Heading, Text } from "../../../src/components/typography.tsx";
import type { CatalogPage } from "../types.ts";
import { DemoBox, DemoCol, DemoRow } from "../ui.tsx";

const SCROLL_ITEMS = [
  { id: "v1", label: "v1.0.0", note: "レイアウトプリミティブを追加" },
  { id: "v0-9", label: "v0.9.0", note: "タイポグラフィのトーンを統一" },
  { id: "v0-8", label: "v0.8.0", note: "スクロール領域を Base UI 化" },
  { id: "v0-7", label: "v0.7.0", note: "スプリットヒーローを追加" },
  { id: "v0-6", label: "v0.6.0", note: "RTL 対応の論理プロパティを導入" },
  { id: "v0-5", label: "v0.5.0", note: "コンテナクエリで折り返すよう調整" },
  { id: "v0-4", label: "v0.4.0", note: "グリッドの auto-fit を改善" },
  { id: "v0-3", label: "v0.3.0", note: "余白トークンを整理" },
];

/* --- Container demos --- */

function ContainerSizeDemo() {
  const [size, setSize] = useState<ContainerSize>("md");
  const sizes = ["sm", "md", "lg", "xl", "full"] as const;
  return (
    <DemoCol>
      <DemoRow>
        {sizes.map((item) => (
          <Button
            key={item}
            onClick={() => setSize(item)}
            size="sm"
            variant={size === item ? "primary" : "secondary"}
          >
            {item}
          </Button>
        ))}
      </DemoRow>
      <div
        style={{
          width: "100%",
          padding: 10,
          background: "var(--i484-well)",
          border: "1px solid var(--docs-border-sub)",
          borderRadius: "var(--i484-radius-card)",
        }}
      >
        <Container size={size}>
          <div
            style={{
              padding: "16px 12px",
              textAlign: "center",
              background: "var(--i484-grain)",
              border: "1px solid var(--i484-accent-ui)",
              borderRadius: "var(--i484-radius-inner)",
            }}
          >
            <Text size="sm" weight="medium">
              Container size="{size}"
            </Text>
          </div>
        </Container>
      </div>
    </DemoCol>
  );
}

function ContainerPaddingDemo() {
  const [padding, setPadding] = useState(true);
  const [as, setAs] = useState<"div" | "section" | "article">("section");
  const tags = ["div", "section", "article"] as const;
  return (
    <DemoCol>
      <DemoRow>
        <Button
          onClick={() => setPadding((value) => !value)}
          size="sm"
          variant={padding ? "primary" : "secondary"}
        >
          padding {padding ? "on" : "off"}
        </Button>
        {tags.map((tag) => (
          <Button
            key={tag}
            onClick={() => setAs(tag)}
            size="sm"
            variant={as === tag ? "primary" : "secondary"}
          >
            as="{tag}"
          </Button>
        ))}
      </DemoRow>
      <div
        style={{
          width: "100%",
          background: "var(--i484-well)",
          border: "1px solid var(--i484-accent-ui)",
          borderRadius: "var(--i484-radius-card)",
        }}
      >
        <Container as={as} padding={padding} size="md">
          <div
            style={{
              padding: "12px 0",
              textAlign: "center",
              background: "var(--i484-grain)",
            }}
          >
            <Text size="sm" tone="muted">
              gutter は --i484-gutter トークンで左右に入ります
            </Text>
          </div>
        </Container>
      </div>
    </DemoCol>
  );
}

/* --- Stack demos --- */

function StackControlsDemo() {
  const [direction, setDirection] = useState<StackDirection>("row");
  const [gap, setGap] = useState<StackGap>(4);
  const [align, setAlign] = useState<StackAlign>("center");
  const [justify, setJustify] = useState<StackJustify>("start");
  const [wrap, setWrap] = useState(true);
  const directions = ["row", "column", "row-reverse"] as const;
  const gaps = [2, 4, 6] as const;
  const aligns = ["start", "center", "end"] as const;
  const justifies = ["start", "center", "between"] as const;
  const items = [
    { label: "01", width: 64, height: 52 },
    { label: "02", width: 92, height: 40 },
    { label: "03", width: 72, height: 68 },
    { label: "04", width: 84, height: 48 },
  ];
  return (
    <DemoCol>
      <DemoRow>
        {directions.map((item) => (
          <Button
            key={item}
            onClick={() => setDirection(item)}
            size="sm"
            variant={direction === item ? "primary" : "secondary"}
          >
            {item}
          </Button>
        ))}
        {gaps.map((item) => (
          <Button
            key={item}
            onClick={() => setGap(item)}
            size="sm"
            variant={gap === item ? "primary" : "secondary"}
          >
            gap {item}
          </Button>
        ))}
        <Button
          onClick={() => setWrap((value) => !value)}
          size="sm"
          variant={wrap ? "primary" : "secondary"}
        >
          wrap {wrap ? "on" : "off"}
        </Button>
      </DemoRow>
      <DemoRow>
        {aligns.map((item) => (
          <Button
            key={item}
            onClick={() => setAlign(item)}
            size="sm"
            variant={align === item ? "primary" : "secondary"}
          >
            align={item}
          </Button>
        ))}
        {justifies.map((item) => (
          <Button
            key={item}
            onClick={() => setJustify(item)}
            size="sm"
            variant={justify === item ? "primary" : "secondary"}
          >
            justify={item}
          </Button>
        ))}
      </DemoRow>
      <Stack
        align={align}
        direction={direction}
        gap={gap}
        justify={justify}
        style={{
          width: "100%",
          minHeight: 150,
          padding: 16,
          background: "var(--i484-well)",
          border: "1px solid var(--docs-border-sub)",
          borderRadius: "var(--i484-radius-card)",
        }}
        wrap={wrap}
      >
        {items.map((item, index) => (
          <div
            key={item.label}
            style={{
              display: "grid",
              placeItems: "center",
              width: item.width,
              height: item.height,
              background: index === 1 ? "var(--i484-accent)" : "var(--i484-grain)",
              color: index === 1 ? "var(--i484-accent-ink)" : "var(--i484-ink)",
              border: "1px solid var(--docs-border-sub)",
              borderRadius: "var(--i484-radius-inner)",
              fontFamily: "var(--i484-font-mono)",
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {item.label}
          </div>
        ))}
      </Stack>
    </DemoCol>
  );
}

function StackCompositionDemo() {
  const [saved, setSaved] = useState(false);
  return (
    <VStack
      gap={3}
      style={{
        width: "100%",
        padding: 16,
        background: "var(--i484-grain)",
        border: "1px solid var(--docs-border-sub)",
        borderRadius: "var(--i484-radius-card)",
      }}
    >
      <HStack align="center" gap={4} justify="between" wrap>
        <VStack gap={1}>
          <Text weight="bold">リリースノート</Text>
          <Text size="sm" tone="muted">
            v1.0.0 ・ 4 項目
          </Text>
        </VStack>
        <HStack gap={2} wrap>
          <Button onClick={() => setSaved((value) => !value)} size="sm" variant="secondary">
            {saved ? "保存済み" : "下書き保存"}
          </Button>
          <Button size="sm" variant="primary">
            公開する
          </Button>
        </HStack>
      </HStack>
      <VStack gap={2}>
        <Text size="sm">・レイアウトプリミティブを追加</Text>
        <Text size="sm">・タイポグラフィのトーンを統一</Text>
        <Text size="sm">・スクロール領域を Base UI 化</Text>
      </VStack>
    </VStack>
  );
}

/* --- Grid demos --- */

function GridColumnsDemo() {
  const [columns, setColumns] = useState(3);
  const [gap, setGap] = useState<GridGap>(4);
  const columnOptions = [2, 3, 4] as const;
  const gapOptions = [2, 4, 6] as const;
  const cells = ["01", "02", "03", "04", "05", "06"];
  return (
    <DemoCol>
      <DemoRow>
        {columnOptions.map((item) => (
          <Button
            key={item}
            onClick={() => setColumns(item)}
            size="sm"
            variant={columns === item ? "primary" : "secondary"}
          >
            columns={item}
          </Button>
        ))}
        {gapOptions.map((item) => (
          <Button
            key={item}
            onClick={() => setGap(item)}
            size="sm"
            variant={gap === item ? "primary" : "secondary"}
          >
            gap={item}
          </Button>
        ))}
      </DemoRow>
      <Grid columns={columns} gap={gap} style={{ width: "100%" }}>
        {cells.map((label) => (
          <DemoBox key={label}>
            <Text mono size="sm" weight="medium">
              {label}
            </Text>
          </DemoBox>
        ))}
      </Grid>
    </DemoCol>
  );
}

function GridAutoFitDemo() {
  const [count, setCount] = useState(4);
  const cells = ["和紙", "藍", "朱", "墨", "若草", "山吹"];
  return (
    <DemoCol>
      <DemoRow>
        <Button
          onClick={() => setCount((value) => (value === 4 ? 6 : 4))}
          size="sm"
          variant="secondary"
        >
          表示数: {count} 件
        </Button>
      </DemoRow>
      <Grid gap={3} minItemWidth={170} style={{ width: "100%" }}>
        {cells.slice(0, count).map((label) => (
          <DemoBox key={label}>
            <Text size="sm" weight="medium">
              {label}
            </Text>
          </DemoBox>
        ))}
      </Grid>
    </DemoCol>
  );
}

/* --- Separator demos --- */

function SeparatorHorizontalDemo() {
  return (
    <VStack gap={4} style={{ width: "100%" }}>
      <VStack gap={1}>
        <Text weight="bold">リリース v1.0</Text>
        <Text size="sm" tone="muted">
          新しいレイアウトプリミティブを追加しました。
        </Text>
      </VStack>
      <Separator />
      <Text size="sm" tone="muted">
        最終更新: 2026年
      </Text>
    </VStack>
  );
}

function SeparatorOrientationDemo() {
  const [orientation, setOrientation] = useState<"horizontal" | "vertical">("vertical");
  return (
    <DemoCol>
      <DemoRow>
        <Button
          onClick={() => setOrientation("vertical")}
          size="sm"
          variant={orientation === "vertical" ? "primary" : "secondary"}
        >
          vertical
        </Button>
        <Button
          onClick={() => setOrientation("horizontal")}
          size="sm"
          variant={orientation === "horizontal" ? "primary" : "secondary"}
        >
          horizontal
        </Button>
      </DemoRow>
      <Stack
        align="center"
        direction={orientation === "vertical" ? "row" : "column"}
        gap={4}
        style={{
          width: "100%",
          minHeight: 96,
          padding: 16,
          background: "var(--i484-grain)",
          border: "1px solid var(--docs-border-sub)",
          borderRadius: "var(--i484-radius-card)",
        }}
      >
        <Text size="sm" tone="muted">
          左のメタ情報
        </Text>
        <Separator orientation={orientation} />
        <Text size="sm" tone="muted">
          右のメタ情報
        </Text>
      </Stack>
    </DemoCol>
  );
}

/* --- ScrollArea demos --- */

function ScrollAreaListDemo() {
  return (
    <DemoCol>
      <div style={{ width: "100%" }}>
        <ScrollArea maxHeight={168}>
          <VStack gap={2} style={{ padding: 14 }}>
            {SCROLL_ITEMS.map((item) => (
              <HStack key={item.id} align="center" gap={3} justify="between">
                <Text as="span" mono size="sm" weight="medium">
                  {item.label}
                </Text>
                <Text as="span" size="xs" tone="muted">
                  {item.note}
                </Text>
              </HStack>
            ))}
          </VStack>
        </ScrollArea>
      </div>
    </DemoCol>
  );
}

function ScrollAreaHeightDemo() {
  const [compact, setCompact] = useState(true);
  const maxHeight = compact ? 120 : 220;
  return (
    <DemoCol>
      <DemoRow>
        <Button
          onClick={() => setCompact(true)}
          size="sm"
          variant={compact ? "primary" : "secondary"}
        >
          maxHeight=120
        </Button>
        <Button
          onClick={() => setCompact(false)}
          size="sm"
          variant={!compact ? "primary" : "secondary"}
        >
          maxHeight=220
        </Button>
      </DemoRow>
      <div style={{ width: "100%" }}>
        <ScrollArea maxHeight={maxHeight}>
          <VStack gap={2} style={{ padding: 14 }}>
            {SCROLL_ITEMS.slice(0, 4).map((item) => (
              <HStack key={item.id} align="center" gap={3} justify="between">
                <Text as="span" mono size="sm" weight="medium">
                  {item.label}
                </Text>
                <Text as="span" size="xs" tone="muted">
                  {item.note}
                </Text>
              </HStack>
            ))}
          </VStack>
        </ScrollArea>
      </div>
    </DemoCol>
  );
}

/* --- SplitHero demos --- */

function SplitHeroControlsDemo() {
  const [ratio, setRatio] = useState<SplitHeroRatio>("5-7");
  const [bleedSide, setBleedSide] = useState<"left" | "right">("right");
  const [bleedTone, setBleedTone] = useState<SplitHeroBleedTone>("stock");
  const ratios = ["1-1", "2-3", "3-2", "5-7", "7-5"] as const;
  const sides = ["right", "left"] as const;
  const tones = ["stock", "accent", "ink", "subtle"] as const;
  return (
    <DemoCol>
      <DemoRow>
        {ratios.map((item) => (
          <Button
            key={item}
            onClick={() => setRatio(item)}
            size="sm"
            variant={ratio === item ? "primary" : "secondary"}
          >
            {item}
          </Button>
        ))}
      </DemoRow>
      <DemoRow>
        {sides.map((item) => (
          <Button
            key={item}
            onClick={() => setBleedSide(item)}
            size="sm"
            variant={bleedSide === item ? "primary" : "secondary"}
          >
            bleedSide={item}
          </Button>
        ))}
        {tones.map((item) => (
          <Button
            key={item}
            onClick={() => setBleedTone(item)}
            size="sm"
            variant={bleedTone === item ? "primary" : "secondary"}
          >
            {item}
          </Button>
        ))}
      </DemoRow>
      <SplitHero
        bleedSide={bleedSide}
        bleedTone={bleedTone}
        lead={
          <>
            <Text as="span" mono size="xs" tone="muted">
              SPLIT HERO
            </Text>
            <Heading level={3} size="xl">
              余白と比率で語るヒーロー
            </Heading>
            <Text size="sm" tone="muted">
              比率とトーンを切り替えると、メディアペインの見え方が変わります。
            </Text>
            <HStack gap={2} wrap>
              <Button size="sm" variant="primary">
                はじめる
              </Button>
              <Button size="sm" variant="secondary">
                詳細を見る
              </Button>
            </HStack>
          </>
        }
        media={
          <div
            aria-hidden="true"
            style={{
              display: "grid",
              placeItems: "center",
              width: "100%",
              minHeight: 180,
              background:
                "repeating-linear-gradient(135deg, transparent 0 14px, var(--i484-stock-line) 14px 15px)",
            }}
          >
            <div
              style={{
                display: "grid",
                placeItems: "center",
                width: 104,
                height: 104,
                background: "var(--i484-grain)",
                border: "1px solid var(--i484-stock-line)",
                borderRadius: "var(--i484-radius-outer)",
                color: "var(--i484-accent-ui)",
                fontFamily: "var(--i484-font-mono)",
                fontWeight: 700,
              }}
            >
              {ratio}
            </div>
          </div>
        }
        minHeight="220px"
        ratio={ratio}
        style={{ width: "100%" }}
      />
    </DemoCol>
  );
}

function SplitHeroLeftDemo() {
  return (
    <SplitHero
      accent="ai"
      bleedSide="left"
      bleedTone="accent"
      fullBleed
      lead={
        <>
          <Text as="span" mono size="xs" tone="muted">
            FULL BLEED / LEFT
          </Text>
          <Heading level={3} size="lg">
            左メディアとフルブリード
          </Heading>
          <Text size="sm" tone="muted">
            accent="ai" で藍の顔料を局所的に当て、罫線を外して端まで広げます。
          </Text>
        </>
      }
      media={
        <div
          aria-hidden="true"
          style={{
            display: "grid",
            placeItems: "center",
            width: "100%",
            minHeight: 200,
            color: "var(--i484-accent-ink)",
            fontFamily: "var(--i484-font-mono)",
            fontWeight: 700,
            letterSpacing: "0.12em",
          }}
        >
          7-5
        </div>
      }
      minHeight="200px"
      ratio="7-5"
      ruled={false}
      stackOrder="media-first"
      style={{ width: "100%" }}
    />
  );
}

/* --- ResizableSplit demos --- */

function ResizableSplitControlledDemo() {
  const [ratio, setRatio] = useState(0.4);
  const percent = Math.round(ratio * 100);
  return (
    <DemoCol>
      <DemoRow>
        <Text as="span" size="sm" tone="muted">
          比率: {percent}% / {100 - percent}%
        </Text>
        <Button onClick={() => setRatio(0.4)} size="sm" variant="soft">
          0.4 に戻す
        </Button>
      </DemoRow>
      <div
        style={{
          width: "100%",
          height: 180,
          overflow: "hidden",
          background: "var(--i484-grain)",
          border: "1px solid var(--docs-border-sub)",
          borderRadius: "var(--i484-radius-card)",
        }}
      >
        <ResizableSplit
          first={
            <div style={{ height: "100%", padding: 14, background: "var(--i484-well)" }}>
              <VStack gap={1}>
                <Text as="span" mono size="xs" tone="muted">
                  FIRST PANE
                </Text>
                <Text size="sm" weight="medium">
                  原稿エディタ
                </Text>
              </VStack>
            </div>
          }
          maxRatio={0.8}
          minRatio={0.2}
          onRatioChange={setRatio}
          ratio={ratio}
          second={
            <div style={{ height: "100%", padding: 14 }}>
              <VStack gap={1}>
                <Text as="span" mono size="xs" tone="muted">
                  SECOND PANE
                </Text>
                <Text size="sm" weight="medium">
                  プレビュー
                </Text>
              </VStack>
            </div>
          }
        />
      </div>
    </DemoCol>
  );
}

function ResizableSplitVerticalDemo() {
  return (
    <DemoCol>
      <Text size="xs" tone="muted">
        ハンドルへ Tab で移動し、↑↓ キー（Shift で ±5%）でも比率を変更できます。
      </Text>
      <div
        style={{
          width: "100%",
          height: 220,
          overflow: "hidden",
          background: "var(--i484-grain)",
          border: "1px solid var(--docs-border-sub)",
          borderRadius: "var(--i484-radius-card)",
        }}
      >
        <ResizableSplit
          defaultRatio={0.45}
          direction="vertical"
          first={
            <div style={{ height: "100%", padding: 14, background: "var(--i484-well)" }}>
              <Text size="sm" weight="medium">
                エディタ
              </Text>
            </div>
          }
          handleLabel="エディタとプレビューの高さを変更"
          second={
            <div style={{ height: "100%", padding: 14 }}>
              <Text size="sm" weight="medium">
                プレビュー
              </Text>
            </div>
          }
        />
      </div>
    </DemoCol>
  );
}

/* --- VisuallyHidden demos --- */

function VisuallyHiddenButtonDemo() {
  const [saved, setSaved] = useState(false);
  return (
    <DemoCol>
      <DemoRow>
        <Button
          aria-pressed={saved}
          onClick={() => setSaved((value) => !value)}
          size="sm"
          variant={saved ? "primary" : "soft"}
        >
          <span aria-hidden="true">{saved ? "★" : "☆"}</span>
          <VisuallyHidden>お気に入り</VisuallyHidden>
        </Button>
        <Text size="xs" tone="muted">
          見た目は星だけですが、支援技術には「お気に入り」と読み上げられます。
        </Text>
      </DemoRow>
    </DemoCol>
  );
}

function VisuallyHiddenStatusDemo() {
  const [done, setDone] = useState(false);
  return (
    <DemoCol>
      <HStack align="center" gap={3}>
        <span
          aria-hidden="true"
          style={{
            display: "inline-flex",
            width: 24,
            height: 24,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "var(--i484-radius-sm)",
            border: "1px solid var(--docs-border-sub)",
            background: done ? "var(--i484-accent)" : "var(--i484-well)",
            color: done ? "var(--i484-accent-ink)" : "var(--i484-muted)",
            fontWeight: 700,
          }}
        >
          {done ? "✓" : "–"}
        </span>
        <Text size="sm">同期ステータス: {done ? "完了" : "待機中"}</Text>
        <VisuallyHidden>{done ? "同期は完了しています" : "同期は待機中です"}</VisuallyHidden>
      </HStack>
      <Button onClick={() => setDone((value) => !value)} size="sm" variant="secondary">
        {done ? "待機中に戻す" : "完了にする"}
      </Button>
    </DemoCol>
  );
}

export const layoutPages: CatalogPage[] = [
  {
    slug: "container",
    title: "Container",
    group: "layout",
    description:
      "中央寄せと最大幅、左右の gutter を一手に引き受けるレイアウトコンテナ。sm〜xl の段階と full を切り替え、必要なら as で意味のあるランドマーク要素にもなります。",
    keywords: ["Container", "container", "レイアウト", "最大幅", "中央寄せ", "gutter", "コンテナ"],
    components: ["Container"],
    examples: [
      {
        id: "sizes",
        title: "サイズ段階の切り替え",
        description: "sm / md / lg / xl / full を切り替えて最大幅の変化を確認できます。",
        code: `function ContainerSizeDemo() {
  const [size, setSize] = useState<ContainerSize>("md");
  const sizes = ["sm", "md", "lg", "xl", "full"] as const;
  return (
    <DemoCol>
      <DemoRow>
        {sizes.map((item) => (
          <Button
            key={item}
            onClick={() => setSize(item)}
            size="sm"
            variant={size === item ? "primary" : "secondary"}
          >
            {item}
          </Button>
        ))}
      </DemoRow>
      <div
        style={{
          width: "100%",
          padding: 10,
          background: "var(--i484-well)",
          border: "1px solid var(--docs-border-sub)",
          borderRadius: "var(--i484-radius-card)",
        }}
      >
        <Container size={size}>
          <div
            style={{
              padding: "16px 12px",
              textAlign: "center",
              background: "var(--i484-grain)",
              border: "1px solid var(--i484-accent-ui)",
              borderRadius: "var(--i484-radius-inner)",
            }}
          >
            <Text size="sm" weight="medium">
              Container size="{size}"
            </Text>
          </div>
        </Container>
      </div>
    </DemoCol>
  );
}`,
        render: () => <ContainerSizeDemo />,
      },
      {
        id: "padding-as",
        title: "gutter と as の変更",
        description: "padding の有無で左右の gutter が入り、as で出力要素を変更できます。",
        code: `function ContainerPaddingDemo() {
  const [padding, setPadding] = useState(true);
  const [as, setAs] = useState<"div" | "section" | "article">("section");
  const tags = ["div", "section", "article"] as const;
  return (
    <DemoCol>
      <DemoRow>
        <Button
          onClick={() => setPadding((value) => !value)}
          size="sm"
          variant={padding ? "primary" : "secondary"}
        >
          padding {padding ? "on" : "off"}
        </Button>
        {tags.map((tag) => (
          <Button
            key={tag}
            onClick={() => setAs(tag)}
            size="sm"
            variant={as === tag ? "primary" : "secondary"}
          >
            as="{tag}"
          </Button>
        ))}
      </DemoRow>
      <div
        style={{
          width: "100%",
          background: "var(--i484-well)",
          border: "1px solid var(--i484-accent-ui)",
          borderRadius: "var(--i484-radius-card)",
        }}
      >
        <Container as={as} padding={padding} size="md">
          <div style={{ padding: "12px 0", textAlign: "center", background: "var(--i484-grain)" }}>
            <Text size="sm" tone="muted">
              gutter は --i484-gutter トークンで左右に入ります
            </Text>
          </div>
        </Container>
      </div>
    </DemoCol>
  );
}`,
        render: () => <ContainerPaddingDemo />,
      },
    ],
    props: [
      {
        name: "as",
        type: "ElementType",
        defaultValue: '"div"',
        description: "出力する要素。ランドマークにしたい場合は main や section を指定します。",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg" | "xl" | "full"',
        defaultValue: '"lg"',
        description:
          "最大幅の段階。sm=640px、md=768px、lg=1024px、xl=--i484-container-max、full=無制限。",
      },
      {
        name: "padding",
        type: "boolean",
        defaultValue: "true",
        description: "左右に --i484-gutter のパディングを付ける。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラスを付与します。",
      },
      {
        name: "style",
        type: "CSSProperties",
        description: "インラインスタイル。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "中央寄せして配置するコンテンツ。",
      },
    ],
    a11y: [
      'ランドマーク用途では as="main" や as="section" を選び、必要なら aria-labelledby で名前を付けます。',
      "幅と余白は視覚的な制約のみで、DOM 順・読み上げ順・フォーカス順は変えません。",
      "padding は padding-inline と --i484-gutter を使うため、RTL でも左右対称に機能します。",
      'size="full" は幅の制約がなくなるため、長文では行長が読みにくくならないよう併用を検討します。',
    ],
    related: ["stack", "grid", "split-hero"],
  },
  {
    slug: "stack",
    title: "Stack / HStack / VStack",
    group: "layout",
    description:
      "direction・gap・align・justify・wrap をトークンで制御するフレックススタック。HStack は row、VStack は column に固定した簡略版で、どちらも as で要素を変更できます。",
    keywords: ["Stack", "HStack", "VStack", "フレックス", "余白", "gap", "整列", "レイアウト"],
    components: ["Stack", "HStack", "VStack"],
    examples: [
      {
        id: "controls",
        title: "direction / gap / align / justify / wrap",
        description: "ボタンで各プロパティを切り替えて、チップの並びを確認できます。",
        code: `function StackControlsDemo() {
  const [direction, setDirection] = useState<StackDirection>("row");
  const [gap, setGap] = useState<StackGap>(4);
  const [align, setAlign] = useState<StackAlign>("center");
  const [justify, setJustify] = useState<StackJustify>("start");
  const [wrap, setWrap] = useState(true);
  const directions = ["row", "column", "row-reverse"] as const;
  const gaps = [2, 4, 6] as const;
  const aligns = ["start", "center", "end"] as const;
  const justifies = ["start", "center", "between"] as const;
  const items = [
    { label: "01", width: 64, height: 52 },
    { label: "02", width: 92, height: 40 },
    { label: "03", width: 72, height: 68 },
    { label: "04", width: 84, height: 48 },
  ];
  return (
    <DemoCol>
      <DemoRow>
        {directions.map((item) => (
          <Button key={item} onClick={() => setDirection(item)} size="sm"
            variant={direction === item ? "primary" : "secondary"}>{item}</Button>
        ))}
        {gaps.map((item) => (
          <Button key={item} onClick={() => setGap(item)} size="sm"
            variant={gap === item ? "primary" : "secondary"}>gap {item}</Button>
        ))}
        <Button onClick={() => setWrap((value) => !value)} size="sm"
          variant={wrap ? "primary" : "secondary"}>wrap {wrap ? "on" : "off"}</Button>
      </DemoRow>
      <DemoRow>
        {aligns.map((item) => (
          <Button key={item} onClick={() => setAlign(item)} size="sm"
            variant={align === item ? "primary" : "secondary"}>align={item}</Button>
        ))}
        {justifies.map((item) => (
          <Button key={item} onClick={() => setJustify(item)} size="sm"
            variant={justify === item ? "primary" : "secondary"}>justify={item}</Button>
        ))}
      </DemoRow>
      <Stack align={align} direction={direction} gap={gap} justify={justify} wrap={wrap}
        style={{
          width: "100%",
          minHeight: 150,
          padding: 16,
          background: "var(--i484-well)",
          border: "1px solid var(--docs-border-sub)",
          borderRadius: "var(--i484-radius-card)",
        }}>
        {items.map((item, index) => (
          <div key={item.label} style={{
            display: "grid",
            placeItems: "center",
            width: item.width,
            height: item.height,
            background: index === 1 ? "var(--i484-accent)" : "var(--i484-grain)",
            color: index === 1 ? "var(--i484-accent-ink)" : "var(--i484-ink)",
            border: "1px solid var(--docs-border-sub)",
            borderRadius: "var(--i484-radius-inner)",
            fontFamily: "var(--i484-font-mono)",
            fontSize: 12,
            fontWeight: 600,
          }}>{item.label}</div>
        ))}
      </Stack>
    </DemoCol>
  );
}`,
        render: () => <StackControlsDemo />,
      },
      {
        id: "composition",
        title: "HStack と VStack の組み合わせ",
        description: "ヘッダー行を HStack、本文を VStack で積層した実用的な構成です。",
        code: `function StackCompositionDemo() {
  const [saved, setSaved] = useState(false);
  return (
    <VStack gap={3} style={{
      width: "100%", padding: 16, background: "var(--i484-grain)",
      border: "1px solid var(--docs-border-sub)", borderRadius: "var(--i484-radius-card)",
    }}>
      <HStack align="center" gap={4} justify="between" wrap>
        <VStack gap={1}>
          <Text weight="bold">リリースノート</Text>
          <Text size="sm" tone="muted">v1.0.0 ・ 4 項目</Text>
        </VStack>
        <HStack gap={2} wrap>
          <Button onClick={() => setSaved((value) => !value)} size="sm" variant="secondary">
            {saved ? "保存済み" : "下書き保存"}
          </Button>
          <Button size="sm" variant="primary">公開する</Button>
        </HStack>
      </HStack>
      <VStack gap={2}>
        <Text size="sm">・レイアウトプリミティブを追加</Text>
        <Text size="sm">・タイポグラフィのトーンを統一</Text>
        <Text size="sm">・スクロール領域を Base UI 化</Text>
      </VStack>
    </VStack>
  );
}`,
        render: () => <StackCompositionDemo />,
      },
    ],
    props: [
      {
        name: "direction",
        type: '"row" | "column" | "row-reverse" | "column-reverse"',
        defaultValue: '"column"',
        description:
          "並べる方向。HStack は row、VStack は column に固定され、このプロパティを受け取りません。",
      },
      {
        name: "gap",
        type: "0 | 1 | 2 | 3 | 4 | 5 | 6 | 8",
        defaultValue: "4",
        description: "--i484-space-* に対応する間隔段階。",
      },
      {
        name: "align",
        type: '"start" | "center" | "end" | "stretch" | "baseline"',
        description: "交差軸の揃え方（align-items）。",
      },
      {
        name: "justify",
        type: '"start" | "center" | "end" | "between" | "around"',
        description: "主軸の分布（justify-content）。",
      },
      {
        name: "wrap",
        type: "boolean",
        defaultValue: "false",
        description: "子要素を複数行に折り返す（flex-wrap: wrap）。",
      },
      {
        name: "as",
        type: "ElementType",
        defaultValue: '"div"',
        description: "出力する要素。ul や nav なども指定できます。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラスを付与します。",
      },
      {
        name: "style",
        type: "CSSProperties",
        description: "インラインスタイル。--i484-stack-gap はコンポーネントが設定します。",
      },
    ],
    a11y: [
      "row-reverse / column-reverse は見た目だけを反転し、DOM 順や読み上げ順は変えないため装飾用途に限ります。",
      "as で ul / ol / nav にした場合は、子要素も li やリンクなど対応する要素にします。",
      "gap はレイアウトのみに影響し、フォーカス順とスクリーンリーダーの読み上げ順を保ちます。",
      "HStack と VStack は direction を受け取らず方向を固定します。入れ子でも DOM 順を意図した順序にします。",
    ],
    related: ["container", "grid", "separator"],
  },
  {
    slug: "grid",
    title: "Grid",
    group: "layout",
    description:
      "固定列数・生の grid-template-columns・auto-fit の最小幅指定に対応する CSS グリッド。gap は Stack と同じトークン段階で指定します。",
    keywords: ["Grid", "grid", "グリッド", "columns", "auto-fit", "minItemWidth", "レスポンシブ"],
    components: ["Grid"],
    examples: [
      {
        id: "columns",
        title: "列数と gap の切り替え",
        description: "columns と gap を切り替えて、6 つのセルの並びを確認できます。",
        code: `function GridColumnsDemo() {
  const [columns, setColumns] = useState(3);
  const [gap, setGap] = useState<GridGap>(4);
  const columnOptions = [2, 3, 4] as const;
  const gapOptions = [2, 4, 6] as const;
  const cells = ["01", "02", "03", "04", "05", "06"];
  return (
    <DemoCol>
      <DemoRow>
        {columnOptions.map((item) => (
          <Button key={item} onClick={() => setColumns(item)} size="sm"
            variant={columns === item ? "primary" : "secondary"}>columns={item}</Button>
        ))}
        {gapOptions.map((item) => (
          <Button key={item} onClick={() => setGap(item)} size="sm"
            variant={gap === item ? "primary" : "secondary"}>gap={item}</Button>
        ))}
      </DemoRow>
      <Grid columns={columns} gap={gap} style={{ width: "100%" }}>
        {cells.map((label) => (
          <DemoBox key={label}>
            <Text mono size="sm" weight="medium">{label}</Text>
          </DemoBox>
        ))}
      </Grid>
    </DemoCol>
  );
}`,
        render: () => <GridColumnsDemo />,
      },
      {
        id: "auto-fit",
        title: "minItemWidth による自動折り返し",
        description: "表示件数を 4 件と 6 件で切り替え、auto-fit の折り返しを確認できます。",
        code: `function GridAutoFitDemo() {
  const [count, setCount] = useState(4);
  const cells = ["和紙", "藍", "朱", "墨", "若草", "山吹"];
  return (
    <DemoCol>
      <DemoRow>
        <Button onClick={() => setCount((value) => (value === 4 ? 6 : 4))} size="sm" variant="secondary">
          表示数: {count} 件
        </Button>
      </DemoRow>
      <Grid gap={3} minItemWidth={170} style={{ width: "100%" }}>
        {cells.slice(0, count).map((label) => (
          <DemoBox key={label}>
            <Text size="sm" weight="medium">{label}</Text>
          </DemoBox>
        ))}
      </Grid>
    </DemoCol>
  );
}`,
        render: () => <GridAutoFitDemo />,
      },
    ],
    props: [
      {
        name: "columns",
        type: "number | string",
        description:
          "数値は repeat(n, minmax(0, 1fr))、文字列は grid-template-columns の生値。minItemWidth 指定時はそちらが優先されます。",
      },
      {
        name: "minItemWidth",
        type: "number | string",
        description: "auto-fit + minmax(min(N, 100%), 1fr) の最小幅。数値は px として扱います。",
      },
      {
        name: "gap",
        type: "0 | 1 | 2 | 3 | 4 | 5 | 6 | 8",
        defaultValue: "4",
        description: "--i484-space-* に対応する間隔段階。",
      },
      {
        name: "as",
        type: "ElementType",
        defaultValue: '"div"',
        description: "出力する要素。ul などのリスト要素も指定できます。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラスを付与します。",
      },
      {
        name: "style",
        type: "CSSProperties",
        description:
          "インラインスタイル。--i484-grid-columns と --i484-grid-gap はコンポーネントが設定します。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "グリッドセルとして並べる子要素。",
      },
    ],
    a11y: [
      "表形式のデータには使わず、Table や DataGrid を検討します（Grid はレイアウト用で表の意味を持ちません）。",
      "DOM 順が読み上げ順・フォーカス順になるため、視覚的な並びと一致させます。",
      "minItemWidth は auto-fit で列を折り返しますが、DOM 順は維持されます。",
      "columns に文字列を渡す場合は CSS グリッドの生値なので、視覚順が DOM 順とずれないよう注意します。",
    ],
    related: ["stack", "container", "scroll-area"],
  },
  {
    slug: "separator",
    title: "Separator",
    group: "layout",
    description:
      '横・縦の区切り線を描くネイティブ hr ベースのセパレータ。orientation="vertical" では aria-orientation="vertical" が付与されます。',
    keywords: ["Separator", "separator", "区切り線", "hr", "divider", "境界"],
    components: ["Separator"],
    examples: [
      {
        id: "horizontal",
        title: "セクションの水平区切り",
        description: "見出しと本文、フッター情報の間に区切り線を入れています。",
        code: `function SeparatorHorizontalDemo() {
  return (
    <VStack gap={4} style={{ width: "100%" }}>
      <VStack gap={1}>
        <Text weight="bold">リリース v1.0</Text>
        <Text size="sm" tone="muted">新しいレイアウトプリミティブを追加しました。</Text>
      </VStack>
      <Separator />
      <Text size="sm" tone="muted">最終更新: 2026年</Text>
    </VStack>
  );
}`,
        render: () => <SeparatorHorizontalDemo />,
      },
      {
        id: "orientation",
        title: "vertical / horizontal の切り替え",
        description: "縦向きのメタ情報の間の区切れ線を、ボタンで向きごと切り替えられます。",
        code: `function SeparatorOrientationDemo() {
  const [orientation, setOrientation] = useState<"horizontal" | "vertical">("vertical");
  return (
    <DemoCol>
      <DemoRow>
        <Button onClick={() => setOrientation("vertical")} size="sm"
          variant={orientation === "vertical" ? "primary" : "secondary"}>vertical</Button>
        <Button onClick={() => setOrientation("horizontal")} size="sm"
          variant={orientation === "horizontal" ? "primary" : "secondary"}>horizontal</Button>
      </DemoRow>
      <Stack align="center" direction={orientation === "vertical" ? "row" : "column"} gap={4}
        style={{
          width: "100%",
          minHeight: 96,
          padding: 16,
          background: "var(--i484-grain)",
          border: "1px solid var(--docs-border-sub)",
          borderRadius: "var(--i484-radius-card)",
        }}>
        <Text size="sm" tone="muted">左のメタ情報</Text>
        <Separator orientation={orientation} />
        <Text size="sm" tone="muted">右のメタ情報</Text>
      </Stack>
    </DemoCol>
  );
}`,
        render: () => <SeparatorOrientationDemo />,
      },
    ],
    props: [
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        defaultValue: '"horizontal"',
        description: '区切り線の向き。vertical では aria-orientation="vertical" が付与されます。',
      },
      {
        name: "className",
        type: "string",
        description: "追加クラスを付与します。",
      },
      {
        name: "style",
        type: "CSSProperties",
        description: "インラインスタイル（HTMLAttributes<HTMLHRElement> 由来）。",
      },
      {
        name: "aria-label",
        type: "string",
        description: "区切りに意味がある場合の読み上げラベル。",
      },
      {
        name: "aria-hidden",
        type: 'boolean | "true" | "false"',
        description: "装飾目的の区切りを支援技術から隠す。",
      },
    ],
    a11y: [
      'hr は暗黙に separator ロールを持ち、orientation="vertical" では aria-orientation="vertical" が付きます。',
      '装飾だけの区切りには aria-hidden="true" を渡し、意味のあるセクション境界にのみ使います。',
      "区切りの意味を伝えたい場合は aria-label で名前を付けます（例: 「セクション区切り」）。",
      "色と太さは --i484-border と --i484-border-width に従い、テーマや RTL でも論理プロパティで描画されます。",
    ],
    related: ["stack", "container", "resizable-split"],
  },
  {
    slug: "scroll-area",
    title: "ScrollArea",
    group: "layout",
    description:
      "Base UI の ScrollArea をラップし、maxHeight でビューポートの高さを制限するスタイル付きスクロール領域。件数が多い一覧やログの表示に使います。",
    keywords: ["ScrollArea", "scroll", "スクロール", "maxHeight", "一覧", "Base UI"],
    components: ["ScrollArea"],
    examples: [
      {
        id: "list",
        title: "一覧を高さ 168px に収める",
        description: "8 件のリリースノートをスクロール領域に収めています。",
        code: `const items = [
  { id: "v1", label: "v1.0.0", note: "レイアウトプリミティブを追加" },
  { id: "v0-9", label: "v0.9.0", note: "タイポグラフィのトーンを統一" },
  { id: "v0-8", label: "v0.8.0", note: "スクロール領域を Base UI 化" },
  { id: "v0-7", label: "v0.7.0", note: "スプリットヒーローを追加" },
  { id: "v0-6", label: "v0.6.0", note: "RTL 対応の論理プロパティを導入" },
  { id: "v0-5", label: "v0.5.0", note: "コンテナクエリで折り返すよう調整" },
  { id: "v0-4", label: "v0.4.0", note: "グリッドの auto-fit を改善" },
  { id: "v0-3", label: "v0.3.0", note: "余白トークンを整理" },
];

function ScrollAreaListDemo() {
  return (
    <DemoCol>
      <div style={{ width: "100%" }}>
        <ScrollArea maxHeight={168}>
          <VStack gap={2} style={{ padding: 14 }}>
            {items.map((item) => (
              <HStack key={item.id} align="center" gap={3} justify="between">
                <Text as="span" mono size="sm" weight="medium">{item.label}</Text>
                <Text as="span" size="xs" tone="muted">{item.note}</Text>
              </HStack>
            ))}
          </VStack>
        </ScrollArea>
      </div>
    </DemoCol>
  );
}`,
        render: () => <ScrollAreaListDemo />,
      },
      {
        id: "max-height",
        title: "maxHeight の切り替え",
        description: "120px と 220px を切り替えて、スクロールバーの有無を確認できます。",
        code: `function ScrollAreaHeightDemo() {
  const [compact, setCompact] = useState(true);
  const maxHeight = compact ? 120 : 220;
  const items = [
    { id: "v1", label: "v1.0.0", note: "レイアウトプリミティブを追加" },
    { id: "v0-9", label: "v0.9.0", note: "タイポグラフィのトーンを統一" },
    { id: "v0-8", label: "v0.8.0", note: "スクロール領域を Base UI 化" },
    { id: "v0-7", label: "v0.7.0", note: "スプリットヒーローを追加" },
  ];
  return (
    <DemoCol>
      <DemoRow>
        <Button onClick={() => setCompact(true)} size="sm"
          variant={compact ? "primary" : "secondary"}>maxHeight=120</Button>
        <Button onClick={() => setCompact(false)} size="sm"
          variant={!compact ? "primary" : "secondary"}>maxHeight=220</Button>
      </DemoRow>
      <div style={{ width: "100%" }}>
        <ScrollArea maxHeight={maxHeight}>
          <VStack gap={2} style={{ padding: 14 }}>
            {items.map((item) => (
              <HStack key={item.id} align="center" gap={3} justify="between">
                <Text as="span" mono size="sm" weight="medium">{item.label}</Text>
                <Text as="span" size="xs" tone="muted">{item.note}</Text>
              </HStack>
            ))}
          </VStack>
        </ScrollArea>
      </div>
    </DemoCol>
  );
}`,
        render: () => <ScrollAreaHeightDemo />,
      },
    ],
    props: [
      {
        name: "children",
        type: "ReactNode",
        description: "スクロール領域に収めるコンテンツ（必須）。",
      },
      {
        name: "maxHeight",
        type: "number | string",
        defaultValue: "240",
        description:
          "ビューポートの最大高さ。数値は px、文字列はそのまま CSS 長さとして扱われます。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス。",
      },
    ],
    a11y: [
      "スクロール領域内にはキーボードで到達できるリンクやボタンが必要です。フォーカス可能な要素がないと、キーボードだけではスクロールできません。",
      "見出しやフォームを含む場合は、内側の要素に aria-labelledby や aria-label を付けて領域を特定できるようにします。",
      "maxHeight はビューポートの高さだけを制限し、読み上げは隠れている項目にも及びます。",
      "スクロールバーの操作だけに頼らず、フォーカス移動で全項目へ到達できるようにします。",
    ],
    related: ["container", "stack", "separator"],
  },
  {
    slug: "split-hero",
    title: "SplitHero",
    group: "layout",
    description:
      "lead と media を比率付きの 2 ペインに分けるスプリットヒーロー。5 種類の比率、左右のメディア配置、4 トーンのブリード面、コンテナクエリによる 1 カラム折り返しを備えます。",
    keywords: ["SplitHero", "hero", "ヒーロー", "split", "比率", "ブリード", "コンテナクエリ"],
    components: ["SplitHero"],
    examples: [
      {
        id: "controls",
        title: "比率・ブリード側・トーンの切り替え",
        description: "ratio、bleedSide、bleedTone を切り替えてペインの構成を確認できます。",
        code: `function SplitHeroControlsDemo() {
  const [ratio, setRatio] = useState<SplitHeroRatio>("5-7");
  const [bleedSide, setBleedSide] = useState<"left" | "right">("right");
  const [bleedTone, setBleedTone] = useState<SplitHeroBleedTone>("stock");
  const ratios = ["1-1", "2-3", "3-2", "5-7", "7-5"] as const;
  const sides = ["right", "left"] as const;
  const tones = ["stock", "accent", "ink", "subtle"] as const;
  return (
    <DemoCol>
      <DemoRow>
        {ratios.map((item) => (
          <Button key={item} onClick={() => setRatio(item)} size="sm"
            variant={ratio === item ? "primary" : "secondary"}>{item}</Button>
        ))}
      </DemoRow>
      <DemoRow>
        {sides.map((item) => (
          <Button key={item} onClick={() => setBleedSide(item)} size="sm"
            variant={bleedSide === item ? "primary" : "secondary"}>bleedSide={item}</Button>
        ))}
        {tones.map((item) => (
          <Button key={item} onClick={() => setBleedTone(item)} size="sm"
            variant={bleedTone === item ? "primary" : "secondary"}>{item}</Button>
        ))}
      </DemoRow>
      <SplitHero
        bleedSide={bleedSide}
        bleedTone={bleedTone}
        ratio={ratio}
        minHeight="220px"
        style={{ width: "100%" }}
        lead={
          <>
            <Text as="span" mono size="xs" tone="muted">SPLIT HERO</Text>
            <Heading level={3} size="xl">余白と比率で語るヒーロー</Heading>
            <Text size="sm" tone="muted">
              比率とトーンを切り替えると、メディアペインの見え方が変わります。
            </Text>
            <HStack gap={2} wrap>
              <Button size="sm" variant="primary">はじめる</Button>
              <Button size="sm" variant="secondary">詳細を見る</Button>
            </HStack>
          </>
        }
        media={
          <div aria-hidden="true" style={{
            display: "grid",
            placeItems: "center",
            width: "100%",
            minHeight: 180,
            background:
              "repeating-linear-gradient(135deg, transparent 0 14px, var(--i484-stock-line) 14px 15px)",
          }}>
            <div style={{
              display: "grid",
              placeItems: "center",
              width: 104,
              height: 104,
              background: "var(--i484-grain)",
              border: "1px solid var(--i484-stock-line)",
              borderRadius: "var(--i484-radius-outer)",
              color: "var(--i484-accent-ui)",
              fontFamily: "var(--i484-font-mono)",
              fontWeight: 700,
            }}>{ratio}</div>
          </div>
        }
      />
    </DemoCol>
  );
}`,
        render: () => <SplitHeroControlsDemo />,
      },
      {
        id: "left-full-bleed",
        title: "左メディア・フルブリード・局所アクセント",
        description:
          'bleedSide="left"、fullBleed、ruled={false}、accent="ai"、stackOrder="media-first" を組み合わせた構成です。',
        code: `<SplitHero
  accent="ai"
  bleedSide="left"
  bleedTone="accent"
  fullBleed
  ruled={false}
  stackOrder="media-first"
  ratio="7-5"
  minHeight="200px"
  style={{ width: "100%" }}
  lead={
    <>
      <Text as="span" mono size="xs" tone="muted">FULL BLEED / LEFT</Text>
      <Heading level={3} size="lg">左メディアとフルブリード</Heading>
      <Text size="sm" tone="muted">
        accent="ai" で藍の顔料を局所的に当て、罫線を外して端まで広げます。
      </Text>
    </>
  }
  media={
    <div aria-hidden="true" style={{
      display: "grid",
      placeItems: "center",
      width: "100%",
      minHeight: 200,
      color: "var(--i484-accent-ink)",
      fontFamily: "var(--i484-font-mono)",
      fontWeight: 700,
      letterSpacing: "0.12em",
    }}>
      7-5
    </div>
  }
/>`,
        render: () => <SplitHeroLeftDemo />,
      },
    ],
    props: [
      {
        name: "lead",
        type: "ReactNode",
        description: "必須。見出し・本文・アクションを含む主要ペインのコンテンツ。",
      },
      {
        name: "media",
        type: "ReactNode",
        description: "必須。アートや画像を置くメディアペインのコンテンツ。",
      },
      {
        name: "ratio",
        type: '"1-1" | "2-3" | "3-2" | "5-7" | "7-5"',
        defaultValue: '"5-7"',
        description: "2 ペインの列比率。720px 以下では 1 カラムに折り返します。",
      },
      {
        name: "bleedSide",
        type: '"left" | "right"',
        defaultValue: '"right"',
        description: "メディアペインとブリードトーンを置く側。",
      },
      {
        name: "bleedTone",
        type: '"accent" | "ink" | "stock" | "subtle"',
        defaultValue: '"stock"',
        description: "メディアペインの背景トーン。",
      },
      {
        name: "accent",
        type: "I484AccentId",
        description:
          "data-i484-accent として設定する局所的な和顔料。未指定時はテーマのアクセントを継承します。",
      },
      {
        name: "minHeight",
        type: "string",
        description: 'CSS 長さ（例: "360px"、"52vh"）。--i484-hero-min-h にマップされます。',
      },
      {
        name: "ruled",
        type: "boolean",
        defaultValue: "true",
        description: "ペイン間と外枠に 1px のヘアラインを描く。",
      },
      {
        name: "fullBleed",
        type: "boolean",
        defaultValue: "false",
        description: "外枠の角丸と左右のボーダーを外して端まで広げる。",
      },
      {
        name: "stackOrder",
        type: '"natural" | "media-first"',
        defaultValue: '"natural"',
        description: "1 カラムに折り返したときのメディアの表示順。",
      },
      {
        name: "className",
        type: "string",
        description: "section 要素に追加するクラス。",
      },
      {
        name: "style",
        type: "CSSProperties",
        description: "インラインスタイル。minHeight と合わせてセクションに適用されます。",
      },
    ],
    a11y: [
      "section として出力されるため、aria-labelledby か lead 内の見出しで名前を付けます。",
      'メディアが装飾のみなら aria-hidden="true" にし、意味のある画像には代替テキストを付けます。',
      'bleedSide="left" は DOM 上もメディアが先になります。見出しと本文の順序で内容が伝わるようにします。',
      "accent は data-i484-accent で局所テーマを当てるだけで、色だけで意味を伝えないようにします。",
    ],
    related: ["container", "resizable-split", "grid"],
  },
  {
    slug: "resizable-split",
    title: "ResizableSplit",
    group: "layout",
    description:
      "2 つのペインをドラッグとキーボードで比率変更できるスプリッター。first / second に左右（または上下）の内容を渡し、親ラッパーに確定したサイズを設定して使います。",
    keywords: [
      "ResizableSplit",
      "split",
      "リサイザブル",
      "ドラッグ",
      "separator",
      "比率",
      "キーボード",
    ],
    components: ["ResizableSplit"],
    examples: [
      {
        id: "horizontal-controlled",
        title: "水平スプリット（制御比率）",
        description:
          "ハンドルをドラッグするか Tab でフォーカスして ←→ キーで移動。比率表示と 0.4 へのリセットも動作します。",
        code: `function ResizableSplitControlledDemo() {
  const [ratio, setRatio] = useState(0.4);
  const percent = Math.round(ratio * 100);
  return (
    <DemoCol>
      <DemoRow>
        <Text as="span" size="sm" tone="muted">
          比率: {percent}% / {100 - percent}%
        </Text>
        <Button onClick={() => setRatio(0.4)} size="sm" variant="soft">
          0.4 に戻す
        </Button>
      </DemoRow>
      <div style={{
        width: "100%",
        height: 180,
        overflow: "hidden",
        background: "var(--i484-grain)",
        border: "1px solid var(--docs-border-sub)",
        borderRadius: "var(--i484-radius-card)",
      }}>
        <ResizableSplit
          ratio={ratio}
          defaultRatio={0.4}
          minRatio={0.2}
          maxRatio={0.8}
          onRatioChange={setRatio}
          first={
            <div style={{ height: "100%", padding: 14, background: "var(--i484-well)" }}>
              <VStack gap={1}>
                <Text as="span" mono size="xs" tone="muted">FIRST PANE</Text>
                <Text size="sm" weight="medium">原稿エディタ</Text>
              </VStack>
            </div>
          }
          second={
            <div style={{ height: "100%", padding: 14 }}>
              <VStack gap={1}>
                <Text as="span" mono size="xs" tone="muted">SECOND PANE</Text>
                <Text size="sm" weight="medium">プレビュー</Text>
              </VStack>
            </div>
          }
        />
      </div>
    </DemoCol>
  );
}`,
        render: () => <ResizableSplitControlledDemo />,
      },
      {
        id: "vertical",
        title: "垂直スプリット（非制御）",
        description:
          'direction="vertical" と defaultRatio を使った上下分割。高さ 220px のラッパーの中でドラッグできます。',
        code: `function ResizableSplitVerticalDemo() {
  return (
    <DemoCol>
      <Text size="xs" tone="muted">
        ハンドルへ Tab で移動し、↑↓ キー（Shift で ±5%）でも比率を変更できます。
      </Text>
      <div style={{
        width: "100%",
        height: 220,
        overflow: "hidden",
        background: "var(--i484-grain)",
        border: "1px solid var(--docs-border-sub)",
        borderRadius: "var(--i484-radius-card)",
      }}>
        <ResizableSplit
          direction="vertical"
          defaultRatio={0.45}
          handleLabel="エディタとプレビューの高さを変更"
          first={
            <div style={{ height: "100%", padding: 14, background: "var(--i484-well)" }}>
              <Text size="sm" weight="medium">エディタ</Text>
            </div>
          }
          second={
            <div style={{ height: "100%", padding: 14 }}>
              <Text size="sm" weight="medium">プレビュー</Text>
            </div>
          }
        />
      </div>
    </DemoCol>
  );
}`,
        render: () => <ResizableSplitVerticalDemo />,
      },
    ],
    props: [
      {
        name: "first",
        type: "ReactNode",
        description: "必須。先頭（水平なら左、垂直なら上）ペインの内容。",
      },
      {
        name: "second",
        type: "ReactNode",
        description: "必須。後続（水平なら右、垂直なら下）ペインの内容。",
      },
      {
        name: "direction",
        type: '"horizontal" | "vertical"',
        defaultValue: '"horizontal"',
        description: "分割軸。",
      },
      {
        name: "ratio",
        type: "number",
        description: "制御時の比率（0..1）。minRatio〜maxRatio にクランプされます。",
      },
      {
        name: "defaultRatio",
        type: "number",
        defaultValue: "0.5",
        description: "非制御時の初期比率（0..1）。",
      },
      {
        name: "onRatioChange",
        type: "(ratio: number) => void",
        description: "ドラッグやキーボード操作で比率が変わったときに呼ばれます。",
      },
      {
        name: "minRatio",
        type: "number",
        defaultValue: "0.15",
        description: "最小比率（0..1）。",
      },
      {
        name: "maxRatio",
        type: "number",
        defaultValue: "0.85",
        description: "最大比率（0..1）。",
      },
      {
        name: "handleLabel",
        type: "string",
        defaultValue: '"パネルのサイズを変更"',
        description: "セパレータの aria-label。未指定時は i18n の既定値が使われます。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス。",
      },
    ],
    a11y: [
      'ハンドルは role="separator"、tabIndex={0}、aria-label、aria-valuemin / aria-valuemax / aria-valuenow / aria-valuetext を持ちます。aria-orientation は分割軸と逆になります。',
      "キーボードは水平 ←→・垂直 ↑↓ で ±2%（Shift で ±5%）、Home / End で最小・最大へ移動します。RTL では水平方向の矢印が反転します。",
      "ルートは width: 100%; height: 100% のため、親ラッパーに確定した高さや幅を与えないと領域が潰れます。",
      "ドラッグはポインターキャプチャと touch-action: none でモバイルのスクロールと競合しにくく、フォーカスリングも表示されます。",
    ],
    related: ["split-hero", "separator", "stack"],
  },
  {
    slug: "visually-hidden",
    title: "VisuallyHidden",
    group: "layout",
    description:
      "視覚的には 1px のクリップ領域に隠しつつ、スクリーンリーダーには読み上げられるユーティリティ。アイコンだけのボタンやグラフィカルな状態表示にテキストの意味を補います。",
    keywords: ["VisuallyHidden", "スクリーンリーダー", "sr-only", "アクセシビリティ", "ラベル"],
    components: ["VisuallyHidden"],
    examples: [
      {
        id: "button-label",
        title: "アイコンのみのボタンにラベルを補う",
        description:
          "星の見た目は装飾として aria-hidden にし、ボタン名は VisuallyHidden のテキストで提供しています。",
        code: `function VisuallyHiddenButtonDemo() {
  const [saved, setSaved] = useState(false);
  return (
    <DemoCol>
      <DemoRow>
        <Button
          aria-pressed={saved}
          onClick={() => setSaved((value) => !value)}
          size="sm"
          variant={saved ? "primary" : "soft"}
        >
          <span aria-hidden="true">{saved ? "★" : "☆"}</span>
          <VisuallyHidden>お気に入り</VisuallyHidden>
        </Button>
        <Text size="xs" tone="muted">
          見た目は星だけですが、支援技術には「お気に入り」と読み上げられます。
        </Text>
      </DemoRow>
    </DemoCol>
  );
}`,
        render: () => <VisuallyHiddenButtonDemo />,
      },
      {
        id: "status",
        title: "グラフィカルな状態表示を補足する",
        description: "チェックマークの色と形だけに頼らず、状態をテキストでも伝えます。",
        code: `function VisuallyHiddenStatusDemo() {
  const [done, setDone] = useState(false);
  return (
    <DemoCol>
      <HStack align="center" gap={3}>
        <span aria-hidden="true" style={{
          display: "inline-flex",
          width: 24,
          height: 24,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "var(--i484-radius-sm)",
          border: "1px solid var(--docs-border-sub)",
          background: done ? "var(--i484-accent)" : "var(--i484-well)",
          color: done ? "var(--i484-accent-ink)" : "var(--i484-muted)",
          fontWeight: 700,
        }}>
          {done ? "✓" : "–"}
        </span>
        <Text size="sm">同期ステータス: {done ? "完了" : "待機中"}</Text>
        <VisuallyHidden>
          {done ? "同期は完了しています" : "同期は待機中です"}
        </VisuallyHidden>
      </HStack>
      <Button onClick={() => setDone((value) => !value)} size="sm" variant="secondary">
        {done ? "待機中に戻す" : "完了にする"}
      </Button>
    </DemoCol>
  );
}`,
        render: () => <VisuallyHiddenStatusDemo />,
      },
    ],
    props: [
      {
        name: "as",
        type: "ElementType",
        defaultValue: '"span"',
        description: "出力する要素。div や p なども指定できます。",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "視覚表示せず支援技術へ伝えるテキスト。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラスを付与します。",
      },
      {
        name: "style",
        type: "CSSProperties",
        description: "インラインスタイル（位置調整など）。",
      },
      {
        name: "...rest",
        type: "ComponentPropsWithoutRef<C>",
        description: "id や data-* などのネイティブ属性を受け取ります。",
      },
    ],
    a11y: [
      "display: none や visibility: hidden ではなく 1px のクリップ領域に置く方式なので、スクリーンリーダーには読み上げられます。",
      "フォーカス可能な要素を常時隠す用途には使わないでください。スキップリンクなどフォーカス時に見せる要素は専用の表示パターンを使います。",
      '装飾アイコンには aria-hidden="true" を付け、その分のテキストを VisuallyHidden で補うと二重読み上げを防げます。',
      "長すぎる補足は読み上げ負荷になるため、操作に必要な短いラベルに絞ります。",
    ],
    related: ["separator", "text", "kbd"],
  },
];
