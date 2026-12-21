import { useEffect, useRef, useState } from "react";

import { Button, PororonLoader, StatusButton } from "../../../src/components/button.tsx";
import type { StatusButtonState } from "../../../src/components/button.tsx";
import { CollapseGrain } from "../../../src/components/signature-surfaces.tsx";
import { Badge, Card, CardBody } from "../../../src/components/surface.tsx";
import { Code, Heading, Link, Text } from "../../../src/components/typography.tsx";
import { Kbd } from "../../../src/components/utilities.tsx";
import {
  getContrastRatio,
  I484_PALETTE,
  I484_PIGMENT_GROUPS,
  I484_THEMES,
} from "../../../src/tokens/palette.ts";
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

const GROUP_LABELS = new Map<string, string>(
  I484_PIGMENT_GROUPS.map((group) => [group.id, group.label]),
);

function ColorsBody() {
  return (
    <>
      <DocSection
        description="24 色の和顔料はすべて、対応するインクに対して WCAG AA（4.5:1 以上）を満たします。カードやスウォッチの上で実際のコントラスト比を確認できます。"
        title="ライブパレット — 24 和顔料"
      >
        <DemoGrid>
          {I484_PALETTE.map((item) => {
            const ratio = getContrastRatio(item.hex, item.ink).toFixed(2);
            const groupLabel = GROUP_LABELS.get(item.group) ?? item.group;
            return (
              <DemoBox key={item.id}>
                <div
                  style={{
                    alignItems: "center",
                    backgroundColor: item.hex,
                    borderRadius: "var(--i484-radius-control)",
                    color: item.ink,
                    display: "flex",
                    gap: 8,
                    justifyContent: "space-between",
                    padding: "10px 12px",
                  }}
                >
                  <strong>{item.name}</strong>
                  <span
                    style={{
                      fontFamily: "var(--i484-font-mono)",
                      fontSize: "0.7rem",
                    }}
                  >
                    {item.hex}
                  </span>
                </div>
                <dl
                  style={{
                    display: "grid",
                    fontSize: "0.75rem",
                    gap: "2px 8px",
                    gridTemplateColumns: "auto 1fr",
                    margin: "10px 0 0",
                  }}
                >
                  <dt style={{ color: "var(--i484-muted)" }}>id</dt>
                  <dd style={{ fontFamily: "var(--i484-font-mono)", margin: 0 }}>{item.id}</dd>
                  <dt style={{ color: "var(--i484-muted)" }}>name</dt>
                  <dd style={{ margin: 0 }}>{item.name}</dd>
                  <dt style={{ color: "var(--i484-muted)" }}>hex</dt>
                  <dd style={{ fontFamily: "var(--i484-font-mono)", margin: 0 }}>{item.hex}</dd>
                  <dt style={{ color: "var(--i484-muted)" }}>ink</dt>
                  <dd style={{ fontFamily: "var(--i484-font-mono)", margin: 0 }}>{item.ink}</dd>
                  <dt style={{ color: "var(--i484-muted)" }}>group</dt>
                  <dd style={{ margin: 0 }}>
                    {groupLabel}（{item.group}）
                  </dd>
                </dl>
                <DemoRow style={{ marginBlockStart: 8 }}>
                  <Badge tone="success">{`${ratio}:1 AA`}</Badge>
                  {item.highLightness ? <Badge tone="warning">高輝度</Badge> : null}
                  {item.semanticProximity ? (
                    <Badge tone="accent">{item.semanticProximity}</Badge>
                  ) : null}
                </DemoRow>
              </DemoBox>
            );
          })}
        </DemoGrid>
        <Callout title="パレットは JSON からも参照可能" tone="tip">
          <p>
            <InlineCode>I484_PALETTE</InlineCode> は{" "}
            <InlineCode>@ishibashi/i484-ui/tokens</InlineCode> からもエクスポートされます。色の
            ID・名前・HEX・推奨インク・グループ・コントラストは{" "}
            <InlineCode>getContrastRatio(hexA, hexB)</InlineCode> で検証できます。
          </p>
        </Callout>
      </DocSection>

      <DocSection
        description="2 つの土台（light / dark）に、24 顔料と 5 段階の OKLCH シロップ濃度を掛け合わせます。"
        title="テーマと濃度"
      >
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container keeps wide spec tables keyboard-scrollable */}
        <div className="docs-tableScroll" tabIndex={0}>
          <table className="docs-table">
            <thead>
              <tr>
                <th>土台</th>
                <th>表示名</th>
                <th>役割</th>
              </tr>
            </thead>
            <tbody>
              {I484_THEMES.map((theme) => (
                <tr key={theme.id}>
                  <td>
                    <InlineCode>{theme.id}</InlineCode>
                  </td>
                  <td>{theme.name}</td>
                  <td>
                    {theme.mode === "light"
                      ? "明るいグレインを基調に、顔料を淡いシロップとして重ねる既定の土台。"
                      : "暗いチャコールグレインを基調に、彩度を抑えて濁りを防いだ暗色の土台。"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <DemoGrid>
          <DemoBox
            style={{ backgroundColor: "var(--i484-success-bg)", color: "var(--i484-success-fg)" }}
          >
            <strong>success</strong>
            <p style={{ margin: "4px 0 0", fontSize: "0.75rem" }}>--i484-success-fg / -bg</p>
          </DemoBox>
          <DemoBox
            style={{ backgroundColor: "var(--i484-warning-bg)", color: "var(--i484-warning-fg)" }}
          >
            <strong>warning</strong>
            <p style={{ margin: "4px 0 0", fontSize: "0.75rem" }}>--i484-warning-fg / -bg</p>
          </DemoBox>
          <DemoBox
            style={{ backgroundColor: "var(--i484-danger-bg)", color: "var(--i484-danger-fg)" }}
          >
            <strong>danger</strong>
            <p style={{ margin: "4px 0 0", fontSize: "0.75rem" }}>--i484-danger-fg / -bg</p>
          </DemoBox>
        </DemoGrid>
        <p>
          セマンティック色（success / warning / danger）は装飾用の顔料から切り離され、
          ライト・ダーク双方のグレイン上で WCAG AA
          を満たす専用値を持ちます。状態表示には顔料ではなく
          セマンティックトークンを使ってください。
        </p>
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container keeps wide spec tables keyboard-scrollable */}
        <div className="docs-tableScroll" tabIndex={0}>
          <table className="docs-table">
            <thead>
              <tr>
                <th>濃度</th>
                <th>説明</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <InlineCode>minimal</InlineCode>
                </td>
                <td>ごく薄い色寄せ。既定の背景に近く、色の主張を最小限にします。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>standard</InlineCode>
                </td>
                <td>既定。シロップ・ウェル・罫線のバランスが取れた標準濃度です。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>deep</InlineCode>
                </td>
                <td>背景やウェル、罫線へ顔料をしっかり寄せ、面のまとまりを強めます。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>rich</InlineCode>
                </td>
                <td>色画用紙のようにキャンバス全体を発色させ、文字インクを自動クランプします。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>full</InlineCode>
                </td>
                <td>
                  顔料でシロップを満たすベタ面寄りの濃度。高輝度顔料では墨インクに切り替わります。
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </DocSection>

      <DocSection
        description="1 枚のカードやセクションに 1 つの顔料を割り当てます。複数色を使いたい画面でも、テーマ全体を混ぜずに局所オーバーライドで解決します。"
        title="局所アクセントの例"
      >
        <Card accent="toki" surface="accent" surfaceFill="solid">
          <CardBody>
            <strong>鴇（toki）のベタ面カード</strong>
            <p style={{ margin: "4px 0 0" }}>
              surface=&quot;accent&quot; と surfaceFill=&quot;solid&quot;
              で、面のインクと罫線が自動で反転します。
            </p>
          </CardBody>
        </Card>
        <CodeBlock
          filename="local-accent.tsx"
          code={`<Card accent="toki" surface="accent" surfaceFill="solid">
  <CardBody>鴇（toki）のベタ面カード</CardBody>
</Card>

// HTML / CSS での局所指定
<section data-i484-accent="fukamidori" data-i484-tint="deep">…</section>

// カスタム #RRGGBB アクセント
<I484Provider accent="#7A5CFF">…</I484Provider>`}
        />
        <Callout title="テーマ全体を 1 ページに 1 色" tone="note">
          <p>
            ページ全体のアクセントは <InlineCode>I484Provider</InlineCode> で 1
            つに保ち、カード・バッジ・セクションごとの色分けは <InlineCode>accent</InlineCode> prop
            または <InlineCode>data-i484-accent</InlineCode> で行います。テーマの詳細は{" "}
            <a href="#/docs/theming">テーマガイド</a> を参照してください。
          </p>
        </Callout>
        <div className="docs-relatedRow">
          <a className="docs-relatedLink" href="#/docs/theming">
            テーマガイド
          </a>
          <a className="docs-relatedLink" href="#/foundations/tokens">
            トークン一覧
          </a>
        </div>
      </DocSection>
    </>
  );
}

function TypographyBody() {
  return (
    <>
      <DocSection
        description="サイズは 6 段階の text トークン、Heading は 6 段階の視覚サイズを持ちます。本文の既定は --i484-text-md（0.875rem / 14px）です。"
        title="タイプスケール"
      >
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container keeps wide spec tables keyboard-scrollable */}
        <div className="docs-tableScroll" tabIndex={0}>
          <table className="docs-table">
            <thead>
              <tr>
                <th>トークン</th>
                <th>サイズ</th>
                <th>用途</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <InlineCode>--i484-text-xs</InlineCode>
                </td>
                <td>0.75rem（12px）</td>
                <td>キャプション、メタ情報、補助ラベル</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-text-sm</InlineCode>
                </td>
                <td>0.8125rem（13px）</td>
                <td>ヘルパーテキスト、フィールド説明</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-text-md</InlineCode>
                </td>
                <td>0.875rem（14px）</td>
                <td>本文の既定</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-text-lg</InlineCode>
                </td>
                <td>1rem（16px）</td>
                <td>強調本文、カードタイトル</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-text-xl</InlineCode>
                </td>
                <td>1.25rem（20px）</td>
                <td>小見出し</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-text-2xl</InlineCode>
                </td>
                <td>1.5rem（24px）</td>
                <td>
                  見出しの基準（<InlineCode>Heading size="lg"</InlineCode>）
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <DemoBox>
          <DemoCol>
            <Heading level={3} size="2xl">
              Heading 2xl
            </Heading>
            <Heading level={3} size="xl">
              Heading xl
            </Heading>
            <Heading level={3} size="lg">
              Heading lg（既定）
            </Heading>
            <Heading level={3} size="md">
              Heading md
            </Heading>
            <Heading level={3} size="sm">
              Heading sm
            </Heading>
            <Text size="xl">Text xl — 見出しに寄り添う導入文。</Text>
            <Text size="lg">Text lg — カードやセクションのリード。</Text>
            <Text size="md">Text md — 本文の既定サイズ。読みやすさを保ちます。</Text>
            <Text size="sm" tone="muted">
              Text sm / muted — 補足やメタ情報。
            </Text>
            <Text size="xs" tone="muted">
              Text xs / muted — キャプション。
            </Text>
          </DemoCol>
        </DemoBox>
        <p>
          <InlineCode>Heading</InlineCode> は <InlineCode>level</InlineCode>（1〜6）で意味的な
          見出しレベルを、<InlineCode>size</InlineCode>（sm / md / lg / xl / 2xl / 3xl）で
          視覚サイズを独立に指定できます。<InlineCode>size="3xl"</InlineCode> は{" "}
          <InlineCode>--i484-text-2xl</InlineCode> を基準に <InlineCode>clamp()</InlineCode>{" "}
          で伸縮します。
        </p>
      </DocSection>

      <DocSection
        description="同梱の MOBO Patched と Recursive Patched を、外部 CDN なしで読み込みます。"
        title="フォントファミリとウェイト"
      >
        <DemoGrid>
          <DemoBox>
            <Text as="p" size="sm" tone="muted">
              --i484-font-sans / --i484-font-heading
            </Text>
            <p
              style={{
                fontFamily: "var(--i484-font-sans)",
                fontSize: "var(--i484-text-lg)",
                fontWeight: "var(--i484-weight-bold)",
                margin: 0,
              }}
            >
              粒立ちで分ける。MOBO Patched
            </p>
            <p
              style={{
                fontFamily: "var(--i484-font-sans)",
                fontSize: "var(--i484-text-sm)",
                margin: "8px 0 0",
              }}
            >
              Aa Bb Cc 0123456789 — 本文・見出し・UI ラベルの標準書体。
            </p>
          </DemoBox>
          <DemoBox>
            <Text as="p" size="sm" tone="muted">
              --i484-font-mono
            </Text>
            <p
              style={{
                fontFamily: "var(--i484-font-mono)",
                fontVariantNumeric: "tabular-nums",
                margin: 0,
              }}
            >
              Recursive Patched · const grain = 0.98;
            </p>
            <p
              style={{
                fontFamily: "var(--i484-font-mono)",
                fontSize: "var(--i484-text-xs)",
                margin: "8px 0 0",
              }}
            >
              --i484-dur-base: 220ms; / #255091 / 1,234,567.89
            </p>
          </DemoBox>
        </DemoGrid>
        <p>
          <InlineCode>--i484-font-sans</InlineCode> は{" "}
          <InlineCode>
            "MOBO Patched", "Hiragino Kaku Gothic ProN", "Hiragino Sans", "Yu Gothic UI", sans-serif
          </InlineCode>{" "}
          のスタック、<InlineCode>--i484-font-mono</InlineCode> は{" "}
          <InlineCode>
            "Recursive Patched", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace
          </InlineCode>{" "}
          です。<InlineCode>@ishibashi/i484-ui/fonts.css</InlineCode> が{" "}
          <InlineCode>MOBO Patched</InlineCode>（16 unicode-range チャンク × 4 ウェイト = 64 の{" "}
          <InlineCode>@font-face</InlineCode>）と <InlineCode>Recursive Patched</InlineCode>（2{" "}
          <InlineCode>@font-face</InlineCode>
          ）を提供します。
        </p>
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container keeps wide spec tables keyboard-scrollable */}
        <div className="docs-tableScroll" tabIndex={0}>
          <table className="docs-table">
            <thead>
              <tr>
                <th>ウェイトトークン</th>
                <th>値</th>
                <th>用途</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <InlineCode>--i484-weight-extralight</InlineCode>
                </td>
                <td>200</td>
                <td>控えめな補助表示</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-weight-body</InlineCode>
                </td>
                <td>400</td>
                <td>本文の既定</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-weight-medium</InlineCode> /{" "}
                  <InlineCode>--i484-weight-semibold</InlineCode>
                </td>
                <td>600</td>
                <td>ラベル、見出し、操作面の強調</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-weight-bold</InlineCode>
                </td>
                <td>700</td>
                <td>大きな見出し、強い強調</td>
              </tr>
            </tbody>
          </table>
        </div>
        <DemoRow>
          <Text as="span" weight="body">
            body 400
          </Text>
          <Text as="span" weight="medium">
            medium 600
          </Text>
          <Text as="span" weight="bold">
            bold 700
          </Text>
        </DemoRow>
      </DocSection>

      <DocSection
        description="等幅はコード・識別子・数値・ショートカットに限定し、長文の本文には使いません。"
        title="Mono の使いどころ"
      >
        <ul>
          <li>
            コード、CSS 変数、ファイルパス、コマンド、URL には <InlineCode>Code</InlineCode> または{" "}
            <InlineCode>Text mono</InlineCode> を使います。
          </li>
          <li>
            数値の比較や表組みには <InlineCode>mono</InlineCode> と{" "}
            <InlineCode>font-variant-numeric: tabular-nums</InlineCode> を併用します。
          </li>
          <li>
            キーボードショートカットは <InlineCode>Kbd</InlineCode>{" "}
            で表現し、アイコンだけでなくテキストでも伝えます。
          </li>
          <li>
            日本語の本文や長い説明文は <InlineCode>--i484-font-sans</InlineCode>{" "}
            を使い、等幅フォントで組版しないでください。
          </li>
        </ul>
      </DocSection>

      <DocSection
        description="リンク・インラインコード・キーキャップのライブサンプルです。"
        title="Link / Code / Kbd"
      >
        <DemoBox>
          <DemoCol>
            <DemoRow>
              <Link href="#/components/button">内部リンク（Button）</Link>
              <Link href="https://github.com/i484-c/i484-ui" external>
                外部リンク（GitHub）
              </Link>
              <Link href="#/components/heading" tone="muted" underline="always">
                muted / 常時下線
              </Link>
            </DemoRow>
            <DemoRow>
              <Code>var(--i484-grain)</Code>
              <Code>pnpm check</Code>
              <Text as="span" mono>
                --i484-dur-base
              </Text>
              <span>
                <Kbd>⌘</Kbd> + <Kbd>K</Kbd>
              </span>
              <span>
                <Kbd>Shift</Kbd> + <Kbd>Tab</Kbd>
              </span>
            </DemoRow>
          </DemoCol>
        </DemoBox>
        <CodeBlock
          filename="typography.tsx"
          code={`import { Code, Heading, Kbd, Link, Text } from "@ishibashi/i484-ui";

<Heading level={2} size="xl">セクション見出し</Heading>
<Text size="md" tone="muted">補足の本文。</Text>
<Link href="https://example.com" external>外部ドキュメント</Link>
<Code>var(--i484-grain)</Code>
<Kbd>⌘K</Kbd>`}
        />
        <Callout title="Link の安全性" tone="tip">
          <p>
            <InlineCode>Link</InlineCode> は危険なスキーム（<InlineCode>javascript:</InlineCode>{" "}
            など）の <InlineCode>href</InlineCode> を出力しません。
            <InlineCode>external</InlineCode> または <InlineCode>target="_blank"</InlineCode>{" "}
            のときは <InlineCode>rel="noopener noreferrer"</InlineCode> を自動で付与します。詳細は{" "}
            <a href="#/docs/security">セキュリティガイド</a> を参照してください。
          </p>
        </Callout>
      </DocSection>
    </>
  );
}

function MotionDemo() {
  const [open, setOpen] = useState(true);
  const [status, setStatus] = useState<StatusButtonState>("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    },
    [],
  );

  function handleSave() {
    if (status === "loading") {
      return;
    }
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setStatus("loading");
    timerRef.current = window.setTimeout(() => {
      setStatus("done");
      timerRef.current = window.setTimeout(() => {
        setStatus("idle");
        timerRef.current = null;
      }, 1400);
    }, 900);
  }

  return (
    <DemoGrid>
      <DemoBox>
        <DemoCol>
          <Text as="p" size="sm" weight="bold">
            PororonLoader — ポロロン
          </Text>
          <DemoRow>
            <PororonLoader label="読み込み中" />
            <PororonLoader label="小サイズの読み込み中" size="sm" />
          </DemoRow>
          <Text as="p" size="xs" tone="muted">
            回転スピナーを使わず、3 粒カスケードで待機を表します。
          </Text>
        </DemoCol>
      </DemoBox>
      <DemoBox>
        <DemoCol>
          <Text as="p" size="sm" weight="bold">
            CollapseGrain — すーっ
          </Text>
          <Button
            aria-controls="motion-collapse-demo"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            variant="secondary"
          >
            {open ? "折りたたむ" : "展開する"}
          </Button>
          <CollapseGrain open={open}>
            <div id="motion-collapse-demo" style={{ paddingBlockStart: 8 }}>
              <Text as="p" size="sm" tone="muted">
                CSS Grid の 0fr ↔ 1fr で高さを詰め、レイアウトのジャンプを抑えます。
              </Text>
            </div>
          </CollapseGrain>
        </DemoCol>
      </DemoBox>
      <DemoBox>
        <DemoCol>
          <Text as="p" size="sm" weight="bold">
            StatusButton — ぷるん / きゅぽんっ
          </Text>
          <StatusButton
            doneLabel="保存しました"
            idleLabel="保存する"
            loadingLabel="保存中..."
            onClick={handleSave}
            status={status}
          />
          <Text as="p" size="xs" tone="muted">
            幅を最大ラベルに固定し、状態遷移で高さと幅を揺らしません。
          </Text>
        </DemoCol>
      </DemoBox>
    </DemoGrid>
  );
}

function MotionBody() {
  return (
    <>
      <DocSection
        description="モーションは 5 語彙とキーボードの 0ms 即応に限定します。短い時間、最大 1 回の跳ね、GPU 合成優先の原則を守ります。"
        title="5 語彙のモーション"
      >
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container keeps wide spec tables keyboard-scrollable */}
        <div className="docs-tableScroll" tabIndex={0}>
          <table className="docs-table">
            <thead>
              <tr>
                <th>語彙</th>
                <th>役割</th>
                <th>実装</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>むにっ（Press）</td>
                <td>接触時の 0.98 倍の一様な沈み込み。スクワッシュ＆ストレッチはしません。</td>
                <td>
                  <InlineCode>I484_PRESS_SCALE = 0.98</InlineCode> /{" "}
                  <InlineCode>I484_DURATION.press = 0.08</InlineCode>
                </td>
              </tr>
              <tr>
                <td>すーっ（Glide）</td>
                <td>大きな面・パネル・素早い退出のためのゼロバウンスの滑らかな移動。</td>
                <td>
                  <InlineCode>I484_SPRING_GLIDE</InlineCode>（visualDuration 0.22 / bounce 0）/
                  <InlineCode>I484_EASE_GLIDE</InlineCode>
                </td>
              </tr>
              <tr>
                <td>ぷるん（Purun）</td>
                <td>ボタン・チップ・トースト・ドロップの日常的な収まり。単一オーバーシュート。</td>
                <td>
                  <InlineCode>I484_SPRING_PURUN</InlineCode>（0.22 / bounce 0.14）/
                  <InlineCode>I484_SPRING_PURUN_CARD</InlineCode>（0.24 / 0.07）
                </td>
              </tr>
              <tr>
                <td>きゅぽんっ（Kyupon）</td>
                <td>トグル・チェック・保存・お気に入りの 2 拍の収まり。</td>
                <td>
                  <InlineCode>I484_SPRING_KYUPON</InlineCode>（0.2 / bounce 0.24）/
                  <InlineCode>I484_KYUPON_KEYFRAMES</InlineCode>（1 → 0.88 → 1.06 → 1）
                </td>
              </tr>
              <tr>
                <td>ポロロン（Pororon）</td>
                <td>ユーザー操作で粒が連なるカスケード。待機表示や要素の並びに使います。</td>
                <td>
                  <InlineCode>I484_PORORON</InlineCode>（step 30ms / dropStep 22ms / maxIndex 5）
                </td>
              </tr>
              <tr>
                <td>0ms（Keyboard）</td>
                <td>キーボード操作は待たせません。動作は即時に確定します。</td>
                <td>
                  <InlineCode>prefers-reduced-motion</InlineCode> と{" "}
                  <InlineCode>MotionConfig</InlineCode> で duration を 0ms に畳みます。
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <Callout title="禁止している動き" tone="warning">
          <p>
            <InlineCode>transition</InlineCode> への <InlineCode>all</InlineCode> 指定、
            <InlineCode>ease-in</InlineCode>、回転する スピナー、5
            語彙にないアドホックなモーションは使いません。ローディングには{" "}
            <InlineCode>PororonLoader</InlineCode> を使ってください。
          </p>
        </Callout>
      </DocSection>

      <DocSection
        description="定数は @ishibashi/i484-ui または @ishibashi/i484-ui/motion からインポートできます。"
        title="トークン・スプリング・デュレーション"
      >
        <CodeBlock
          filename="motion.tsx"
          code={`import { m } from "motion/react";
import { I484_MOTION, I484_SPRING_GLIDE, I484_SPRING_PURUN } from "@ishibashi/i484-ui/motion";

<m.div transition={I484_SPRING_PURUN}>…</m.div>
<m.aside transition={I484_SPRING_GLIDE}>…</m.aside>

// I484_MOTION からは同じスプリングを名前で参照できます
I484_MOTION.purun;      // I484_SPRING_PURUN
I484_MOTION.purunCard;  // I484_SPRING_PURUN_CARD
I484_MOTION.kyupon;     // I484_SPRING_KYUPON
I484_MOTION.pororon;    // I484_PORORON
I484_MOTION.combo.accent(0.045);`}
        />
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container keeps wide spec tables keyboard-scrollable */}
        <div className="docs-tableScroll" tabIndex={0}>
          <table className="docs-table">
            <thead>
              <tr>
                <th>定数</th>
                <th>値</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <InlineCode>I484_DURATION</InlineCode>
                </td>
                <td>
                  fade 0.07 / press 0.08 / exit 0.11 / fast 0.14 / pop 0.18 / popModal 0.19 / kyupon
                  0.21 / base 0.22 / purun 0.24 / panel 0.26 / camera 0.4 / comboDelay 0.045 /
                  pororonStep 0.03 / pororonDropStep 0.022（秒）
                </td>
              </tr>
              <tr>
                <td>
                  <InlineCode>I484_SPRING_PURUN</InlineCode> /{" "}
                  <InlineCode>I484_SPRING_PURUN_CARD</InlineCode>
                </td>
                <td>type + spring / visualDuration + bounce（ぷるん系）</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>I484_SPRING_KYUPON</InlineCode>
                </td>
                <td>visualDuration 0.2 / bounce 0.24</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>I484_SPRING_GLIDE</InlineCode> / <InlineCode>I484_SPRING</InlineCode>
                </td>
                <td>visualDuration 0.22 / bounce 0（I484_SPRING は後方互換エイリアス）</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>I484_EASE_GLIDE</InlineCode> /{" "}
                  <InlineCode>I484_EASE_PURUN</InlineCode> /{" "}
                  <InlineCode>I484_EASE_KYUPON</InlineCode>
                </td>
                <td>cubic-bezier 定義（CSS 側は --i484-ease-* と同期）</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>I484_PORORON</InlineCode>
                </td>
                <td>step 0.03 秒、dropStep 0.022 秒、maxIndex 5（最大 6 粒・150ms）</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          CSS 側では <InlineCode>--i484-ease-glide</InlineCode> /{" "}
          <InlineCode>--i484-ease-purun</InlineCode> / <InlineCode>--i484-ease-kyupon</InlineCode>{" "}
          と <InlineCode>--i484-dur-fade</InlineCode> 〜 <InlineCode>--i484-dur-camera</InlineCode>
          、 <InlineCode>--i484-pororon-step</InlineCode> /{" "}
          <InlineCode>--i484-pororon-drop-step</InlineCode> /{" "}
          <InlineCode>--i484-press-scale</InlineCode> を使います。
        </p>
      </DocSection>

      <DocSection
        description="PororonLoader、CollapseGrain、StatusButton のライブデモです。"
        title="ライブデモ"
      >
        <MotionDemo />
      </DocSection>

      <DocSection
        description="モーション配慮と印刷は CSS と Motion の両方で既定から有効です。"
        title="低モーション・印刷ルール"
      >
        <ul>
          <li>
            <InlineCode>@media (prefers-reduced-motion: reduce)</InlineCode> で CSS
            のデュレーションと遷移が 0ms に畳まれ、
            <InlineCode>LazyMotion</InlineCode> /{" "}
            <InlineCode>MotionConfig reducedMotion="user"</InlineCode> が OS 設定を尊重します。
            <InlineCode>reducedMotion</InlineCode> prop で明示的に強制することもできます。
          </li>
          <li>
            印刷時（<InlineCode>@media print</InlineCode>）は duration が 0ms
            になり、アニメーション・遷移・影が抑制されます。
          </li>
          <li>
            <InlineCode>@media (prefers-contrast: more)</InlineCode>{" "}
            では構造線のコントラストが強化されます。
          </li>
          <li>
            シグネチャー粒子コンポーネントも同じ低モーション設定とタッチ衛生（誤選択・コールアウト・
            タップ発光の抑止）を尊重します。
          </li>
        </ul>
      </DocSection>
    </>
  );
}

function TokensBody() {
  return (
    <>
      <DocSection
        description="tokens.css は単方向の CSS DAG を @layer で定義します。フレームワーク非依存で、React / JS を持ち込みません。"
        title="CSS レイヤー構成"
      >
        <CodeBlock
          filename="tokens.css"
          code={`@layer i484.catalog, i484.theme, i484.roles, i484.derived, i484.surface;`}
        />
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container keeps wide spec tables keyboard-scrollable */}
        <div className="docs-tableScroll" tabIndex={0}>
          <table className="docs-table">
            <thead>
              <tr>
                <th>レイヤー</th>
                <th>内容</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <InlineCode>i484.catalog</InlineCode>
                </td>
                <td>
                  書体、タイプスケール、余白、サイズ、形、モーション、24 顔料のカタログと
                  セマンティック色の基本値。
                </td>
              </tr>
              <tr>
                <td>
                  <InlineCode>i484.theme</InlineCode>
                </td>
                <td>
                  2 土台（light / dark）のベース値と、5 濃度（minimal / standard / deep / rich /
                  full）の重み。
                </td>
              </tr>
              <tr>
                <td>
                  <InlineCode>i484.roles</InlineCode>
                </td>
                <td>
                  <InlineCode>data-i484-accent</InlineCode> に応じた顔料とインクの役割割り当て。
                </td>
              </tr>
              <tr>
                <td>
                  <InlineCode>i484.derived</InlineCode>
                </td>
                <td>
                  ベースとアクセントから 4 層サーフェス、アクセントスケール、罫線・文字色を派生。
                  OKLCH の相対色クランプに対応します。
                </td>
              </tr>
              <tr>
                <td>
                  <InlineCode>i484.surface</InlineCode>
                </td>
                <td>
                  ベタ面アクセント、ルートヘルパー、テーマ遷移、アクセシビリティ、印刷ルール。
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          全体で 227 変数。内訳は 2 土台 × 24 顔料 × 5 濃度の組み合わせを、役割と派生の
          レイヤーで展開したものです。トークンの権威は{" "}
          <InlineCode>src/tokens/tokens.css</InlineCode> にあります。
        </p>
      </DocSection>

      <DocSection
        description="よく使う変数をカテゴリ別に整理しました。変数名はすべて --i484-* 接頭辞を持ちます。"
        title="カテゴリ別トークン"
      >
        <h3 className="docs-sectionTitle">サーフェス</h3>
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container keeps wide spec tables keyboard-scrollable */}
        <div className="docs-tableScroll" tabIndex={0}>
          <table className="docs-table">
            <thead>
              <tr>
                <th>トークン</th>
                <th>役割</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <InlineCode>--i484-syrup</InlineCode>
                </td>
                <td>ページのキャンバス。シロップ濃度がもっとも強く出る面。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-grain</InlineCode> /{" "}
                  <InlineCode>--i484-grain-hover</InlineCode> /{" "}
                  <InlineCode>--i484-grain-selected</InlineCode>
                </td>
                <td>粒のカード面、ホバー、選択状態。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-well</InlineCode> / <InlineCode>--i484-well-hover</InlineCode>
                </td>
                <td>枠線なしのくぼみ面。コードやメタ情報の背景。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-float</InlineCode>
                </td>
                <td>浮遊するオーバーレイ面。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-accent</InlineCode> /{" "}
                  <InlineCode>--i484-accent-soft</InlineCode> /{" "}
                  <InlineCode>--i484-accent-tint</InlineCode> /{" "}
                  <InlineCode>--i484-accent-deep</InlineCode>
                </td>
                <td>アクセントのベタ色と、その淡色・中間・濃色スケール。</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3 className="docs-sectionTitle">インクと罫線</h3>
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container keeps wide spec tables keyboard-scrollable */}
        <div className="docs-tableScroll" tabIndex={0}>
          <table className="docs-table">
            <thead>
              <tr>
                <th>トークン</th>
                <th>役割</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <InlineCode>--i484-ink</InlineCode> / <InlineCode>--i484-muted</InlineCode>
                </td>
                <td>本文の基本インクと補助インク。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-syrup-ink</InlineCode> /{" "}
                  <InlineCode>--i484-syrup-muted</InlineCode>
                </td>
                <td>シロップ面に直接置く文字用のインク。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-accent-ink</InlineCode> /{" "}
                  <InlineCode>--i484-accent-ui</InlineCode>
                </td>
                <td>
                  アクセント面上の文字色と、UI コントロール用にコントラストをクランプした
                  アクセント色。
                </td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-grain-outline</InlineCode> /{" "}
                  <InlineCode>--i484-stock-line</InlineCode> /{" "}
                  <InlineCode>--i484-stock-line-sub</InlineCode>
                </td>
                <td>
                  1px の粒の輪郭線、構造線、弱い区切り線（<InlineCode>--i484-border</InlineCode>{" "}
                  系の別名もあり）。
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3 className="docs-sectionTitle">形・余白・サイズ</h3>
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container keeps wide spec tables keyboard-scrollable */}
        <div className="docs-tableScroll" tabIndex={0}>
          <table className="docs-table">
            <thead>
              <tr>
                <th>トークン</th>
                <th>値 / 役割</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <InlineCode>--i484-radius-none</InlineCode> /{" "}
                  <InlineCode>--i484-radius-sm</InlineCode> /{" "}
                  <InlineCode>--i484-radius-control</InlineCode> /{" "}
                  <InlineCode>--i484-radius-card</InlineCode>
                </td>
                <td>0px / 4px / 6px / 8px。ピルではなく角の取れた立方体。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-space-1</InlineCode> 〜 <InlineCode>--i484-space-6</InlineCode>{" "}
                  / <InlineCode>--i484-space-8</InlineCode>
                </td>
                <td>4px 基準（4 / 8 / 12 / 16 / 20 / 24 / 32px、space-7 はありません）。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-grain-gap</InlineCode> /{" "}
                  <InlineCode>--i484-card-pad</InlineCode>
                </td>
                <td>粒の最小間隔 20px / カード内パディング 20px。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-ctrl-h-sm</InlineCode> /{" "}
                  <InlineCode>--i484-ctrl-h-md</InlineCode> /{" "}
                  <InlineCode>--i484-ctrl-h-lg</InlineCode>
                </td>
                <td>34px / 40px / 46px（粗いポインタでは md が 44px に拡張）。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-text-xs</InlineCode> 〜{" "}
                  <InlineCode>--i484-text-2xl</InlineCode>
                </td>
                <td>0.75rem / 0.8125rem / 0.875rem / 1rem / 1.25rem / 1.5rem。</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3 className="docs-sectionTitle">モーション</h3>
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container keeps wide spec tables keyboard-scrollable */}
        <div className="docs-tableScroll" tabIndex={0}>
          <table className="docs-table">
            <thead>
              <tr>
                <th>トークン</th>
                <th>役割</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <InlineCode>--i484-ease-glide</InlineCode> /{" "}
                  <InlineCode>--i484-ease-purun</InlineCode> /{" "}
                  <InlineCode>--i484-ease-kyupon</InlineCode>
                </td>
                <td>すーっ / ぷるん / きゅぽんっ のイージング。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-dur-fade</InlineCode> 〜{" "}
                  <InlineCode>--i484-dur-camera</InlineCode>
                </td>
                <td>
                  fade 70ms / press 80ms / exit 110ms / fast 140ms / pop 180ms / pop-modal 190ms /
                  kyupon 210ms / base 220ms / purun 240ms / panel 260ms / camera 400ms。
                </td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-pororon-step</InlineCode> /{" "}
                  <InlineCode>--i484-pororon-drop-step</InlineCode> /{" "}
                  <InlineCode>--i484-pororon-max</InlineCode>
                </td>
                <td>ポロロンの間隔 30ms / 退出 22ms / 最大インデックス 5。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-press-scale</InlineCode> /{" "}
                  <InlineCode>--i484-press-y</InlineCode> /{" "}
                  <InlineCode>--i484-dur-scale</InlineCode>
                </td>
                <td>
                  むにっ の 0.98 沈み込み、押し込み移動 0px、デュレーション倍率 1（低モーション時は
                  0ms / スケール 1 に畳まれる）。
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3 className="docs-sectionTitle">セマンティック</h3>
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- focusable scroll container keeps wide spec tables keyboard-scrollable */}
        <div className="docs-tableScroll" tabIndex={0}>
          <table className="docs-table">
            <thead>
              <tr>
                <th>トークン</th>
                <th>役割</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <InlineCode>--i484-success-fg</InlineCode> /{" "}
                  <InlineCode>--i484-success-bg</InlineCode>
                </td>
                <td>成功・完了の文字色と背景色。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-warning-fg</InlineCode> /{" "}
                  <InlineCode>--i484-warning-bg</InlineCode>
                </td>
                <td>警告・注意の文字色と背景色。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-danger-fg</InlineCode> /{" "}
                  <InlineCode>--i484-danger-bg</InlineCode>
                </td>
                <td>危険・エラーの文字色と背景色。</td>
              </tr>
              <tr>
                <td>
                  <InlineCode>--i484-control-shadow</InlineCode> /{" "}
                  <InlineCode>--i484-track-shadow</InlineCode> /{" "}
                  <InlineCode>--i484-press-recess-shadow</InlineCode>
                </td>
                <td>有粒の立体、構造レールの溝、押し込み時のくぼみ。</td>
              </tr>
            </tbody>
          </table>
        </div>
      </DocSection>

      <DocSection
        description="CSS では var(--i484-*) を直接参照し、JavaScript / JSX からは CSS 変数を文字列で渡します。生の HEX を CSS に書かず、意味トークンを経由します。"
        title="コードでの使い方"
      >
        <CodeBlock
          filename="panel.css"
          code={`.panel {
  background: var(--i484-grain);
  border: 1px solid var(--i484-grain-outline);
  border-radius: var(--i484-radius-card);
  color: var(--i484-ink);
  padding: var(--i484-card-pad);
  box-shadow: var(--i484-control-shadow);
}`}
        />
        <CodeBlock
          filename="panel.tsx"
          code={`<section
  style={{
    background: "var(--i484-grain)",
    border: "1px solid var(--i484-grain-outline)",
    borderRadius: "var(--i484-radius-card)",
    color: "var(--i484-ink)",
    padding: "var(--i484-space-4)",
  }}
>
  粒の面
</section>`}
        />
        <DemoBox>
          <div
            style={{
              background: "var(--i484-syrup)",
              border: "1px solid var(--i484-grain-outline)",
              borderRadius: "var(--i484-radius-card)",
              boxShadow: "var(--i484-control-shadow)",
              color: "var(--i484-syrup-ink)",
              padding: "var(--i484-space-4)",
            }}
          >
            <p
              style={{
                fontSize: "var(--i484-text-md)",
                fontWeight: "var(--i484-weight-medium)",
                margin: 0,
              }}
            >
              syrup 面のライブサンプル
            </p>
            <p
              style={{
                color: "var(--i484-syrup-muted)",
                fontSize: "var(--i484-text-sm)",
                margin: "var(--i484-space-2) 0 0",
              }}
            >
              背景・文字・罫線・角丸・余白・影をすべて <code>var(--i484-*)</code> で構成しています。
            </p>
          </div>
          <DemoRow style={{ marginBlockStart: "var(--i484-space-3)" }}>
            <span
              style={{
                background: "var(--i484-grain)",
                border: "1px solid var(--i484-border)",
                borderRadius: "var(--i484-radius-control)",
                fontSize: "var(--i484-text-xs)",
                padding: "6px 10px",
              }}
            >
              --i484-grain
            </span>
            <span
              style={{
                background: "var(--i484-well)",
                border: "1px solid var(--i484-stock-line-sub)",
                borderRadius: "var(--i484-radius-control)",
                fontSize: "var(--i484-text-xs)",
                padding: "6px 10px",
              }}
            >
              --i484-well
            </span>
            <span
              style={{
                background: "var(--i484-accent)",
                borderRadius: "var(--i484-radius-sm)",
                color: "var(--i484-accent-ink)",
                fontSize: "var(--i484-text-xs)",
                padding: "6px 10px",
              }}
            >
              --i484-accent
            </span>
            <span
              style={{
                background: "var(--i484-accent-soft)",
                border: "1px solid var(--i484-grain-outline)",
                borderRadius: "var(--i484-radius-control)",
                color: "var(--i484-accent-ui)",
                fontSize: "var(--i484-text-xs)",
                padding: "6px 10px",
              }}
            >
              --i484-accent-soft
            </span>
          </DemoRow>
        </DemoBox>
        <Callout title="トークン監査" tone="tip">
          <p>
            <InlineCode>pnpm audit:tokens</InlineCode> が CSS 内の生の HEX
            値を検出します。色は必ず意味トークンか <InlineCode>var(--i484-*)</InlineCode>{" "}
            を経由してください。
          </p>
        </Callout>
      </DocSection>

      <DocSection
        description="pnpm build で W3C DTCG 形式と Tokens Studio 形式の JSON を生成します。"
        title="DTCG JSON と Figma エクスポート"
      >
        <CodeBlock
          filename="terminal"
          code={`# ライブラリ・CSS・トークン JSON・フォントを一括ビルド
pnpm build

# 出力
dist/tokens.json        # W3C DTCG（Design Tokens Community Group）形式
dist/tokens.figma.json  # Tokens Studio（Figma プラグイン）単一セット形式`}
        />
        <CodeBlock
          filename="tokens.json（構造の抜粋）"
          code={`{
  "$description": "@ishibashi/i484-ui design tokens (W3C DTCG format).",
  "$extensions": {
    "com.i484": {
      "source": "src/tokens/tokens.css + src/tokens/palette.ts + src/tokens/motion.ts",
      "themes": [{ "id": "light", "name": "ライト", "mode": "light" }],
      "tints": ["minimal", "standard", "deep", "rich", "full"],
      "springs": { "type": "spring", "visualDuration": 0.22, "bounce": 0 }
    }
  },
  "color": {
    "pigment": {
      "ai": {
        "$type": "color",
        "$value": "#255091",
        "$description": "藍（blue） / ink #FFFFFF",
        "$extensions": {
          "com.i484.pigment": {
            "id": "ai",
            "name": "藍",
            "group": "blue",
            "ink": "#FFFFFF",
            "highLightness": false,
            "semanticProximity": null
          }
        }
      }
    },
    "semantic": {
      "successFg": { "$type": "color", "$value": "#166e43" }
    }
  },
  "typography": {
    "fontSize": { "md": { "$type": "dimension", "$value": "0.875rem" } }
  },
  "borderRadius": {
    "card": { "$type": "dimension", "$value": "8px" }
  },
  "motion": {
    "easing": { "glide": { "$type": "cubicBezier", "$value": [0.2, 0.9, 0.3, 1] } },
    "duration": { "durBase": { "$type": "duration", "$value": "220ms" } }
  }
}`}
        />
        <p>
          <InlineCode>dist/tokens.figma.json</InlineCode> は <InlineCode>global</InlineCode> キー の
          Tokens Studio 形式で、色・ フォント・サイズ・角丸・余白・モーションを{" "}
          <InlineCode>value</InlineCode> / <InlineCode>type</InlineCode>{" "}
          のリーフに展開します。ピクセル寸法は <InlineCode>px</InlineCode>{" "}
          を外した数値になり、cubic-bezier は CSS 文字列として 書き出されます。Tokens Studio や
          Figma Variables の取り込みにそのまま使えます。
        </p>
        <div className="docs-relatedRow">
          <a className="docs-relatedLink" href="#/docs/theming">
            テーマガイド
          </a>
          <a className="docs-relatedLink" href="#/foundations/colors">
            色の基盤
          </a>
          <a className="docs-relatedLink" href="#/foundations/motion">
            モーションの基盤
          </a>
        </div>
      </DocSection>
    </>
  );
}

const PIGMENT_KEYWORDS = I484_PALETTE.flatMap((item) => [item.id, item.name, item.hex]);

export const foundationsPages: CatalogPage[] = [
  {
    slug: "colors",
    title: "色",
    subtitle: "Colors & Pigments",
    group: "foundations",
    description:
      "24 和顔料のライブパレットと WCAG コントラスト、light / dark の 2 土台、minimal〜full の 5 濃度、セマンティック色、局所アクセント。",
    keywords: [
      "color",
      "色",
      "palette",
      "pigment",
      "顔料",
      "contrast",
      "tint",
      "WCAG",
      ...PIGMENT_KEYWORDS,
    ],
    components: [
      "Badge",
      "Card",
      "CardBody",
      "I484_PALETTE",
      "I484_PIGMENT_GROUPS",
      "I484_THEMES",
      "getContrastRatio",
    ],
    body: () => <ColorsBody />,
  },
  {
    slug: "typography",
    title: "書体",
    subtitle: "Typography",
    group: "foundations",
    description:
      "6 段階のタイプスケール、MOBO Patched と Recursive Patched、ウェイト、等幅の使いどころ、Heading / Text / Link / Code / Kbd のライブサンプル。",
    keywords: [
      "typography",
      "書体",
      "タイポグラフィ",
      "font",
      "フォント",
      "type scale",
      "Mono",
      "Heading",
      "Text",
    ],
    components: ["Code", "Heading", "Kbd", "Link", "Text"],
    body: () => <TypographyBody />,
  },
  {
    slug: "motion",
    title: "モーション",
    subtitle: "Motion Grammar",
    group: "foundations",
    description:
      "むにっ / すーっ / ぷるん / きゅぽんっ / ポロロン の 5 語彙と 0ms キーボード即応、スプリングとデュレーション、低モーション・印刷ルール。",
    keywords: [
      "motion",
      "モーション",
      "アニメーション",
      "animation",
      "spring",
      "easing",
      "reduced-motion",
    ],
    components: ["Button", "CollapseGrain", "PororonLoader", "StatusButton", "Text"],
    body: () => <MotionBody />,
  },
  {
    slug: "tokens",
    title: "トークン",
    subtitle: "Design Tokens",
    group: "foundations",
    description:
      "5 層の CSS @layer、227 変数のカテゴリ別リファレンス、var(--i484-*) の使い方、DTCG tokens.json と Figma tokens.figma.json の構造。",
    keywords: [
      "tokens",
      "トークン",
      "デザイントークン",
      "CSS variables",
      "DTCG",
      "Figma",
      "design tokens",
    ],
    components: [],
    body: () => <TokensBody />,
  },
];
