import {
  Archive,
  Camera,
  Copy,
  PaperPlaneTilt,
  ShareNetwork,
  Star,
  Trash,
} from "@phosphor-icons/react";
import { useState, type CSSProperties } from "react";

import { Button } from "../../../src/components/button.tsx";
import { BatchActionTray, CompareCurtain } from "../../../src/components/signature-phase-b.tsx";
import {
  AutoHeightGrain,
  CollapseGrain,
  FlipGrainCard,
  PeelRevealCard,
  SwipeDismissCard,
  ThumbBloomAction,
} from "../../../src/components/signature-surfaces.tsx";
import type { CatalogPage } from "../types.ts";
import { DemoBox, DemoCol, DemoRow } from "../ui.tsx";

const PANEL_STYLE: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 6,
  padding: 12,
  background: "var(--i484-grain)",
  border: "1px solid var(--i484-grain-outline)",
  borderRadius: "var(--i484-radius-card)",
};

const HINT_STYLE: CSSProperties = {
  fontSize: "0.75rem",
  lineHeight: 1.7,
  color: "var(--i484-muted)",
};

const TITLE_STYLE: CSSProperties = {
  fontSize: "0.8125rem",
  fontWeight: "var(--i484-weight-semibold)",
};

const COLUMN_GROUP_STYLE: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 8,
};

/* ============================================================================
 * CollapseGrain
 * ============================================================================ */

function CollapseGrainBasicDemo() {
  const [open, setOpen] = useState(false);
  return (
    <DemoCol style={{ maxWidth: 420 }}>
      <DemoRow>
        <Button onClick={() => setOpen((v) => !v)} size="sm" variant={open ? "soft" : "primary"}>
          {open ? "詳細を閉じる" : "詳細を開く"}
        </Button>
        <span style={HINT_STYLE}>状態: {open ? "開（1fr）" : "閉（0fr）"}</span>
      </DemoRow>
      <CollapseGrain open={open}>
        <div style={PANEL_STYLE}>
          <strong style={TITLE_STYLE}>粒立ちの補足情報</strong>
          <p style={{ ...HINT_STYLE, margin: 0 }}>
            grid-template-rows を 0fr から 1fr
            へ切り替えるため、開閉時に中の文字が歪まず、周囲の骨格も すーっと滑らかに伸縮します。
          </p>
        </div>
      </CollapseGrain>
    </DemoCol>
  );
}

function CollapseGrainSectionsDemo() {
  const [shortOpen, setShortOpen] = useState(false);
  const [longOpen, setLongOpen] = useState(false);
  return (
    <DemoCol style={{ maxWidth: 420 }}>
      <div style={COLUMN_GROUP_STYLE}>
        <Button
          aria-expanded={shortOpen}
          onClick={() => setShortOpen((v) => !v)}
          size="sm"
          variant="secondary"
        >
          {shortOpen ? "短い補足を閉じる" : "短い補足を開く"}
        </Button>
        <CollapseGrain open={shortOpen}>
          <div style={PANEL_STYLE}>
            <span style={HINT_STYLE}>1 行の補足テキスト。開閉しても周囲の余白は動きません。</span>
          </div>
        </CollapseGrain>
      </div>
      <div style={COLUMN_GROUP_STYLE}>
        <Button
          aria-expanded={longOpen}
          onClick={() => setLongOpen((v) => !v)}
          size="sm"
          variant="secondary"
        >
          {longOpen ? "長い補足を閉じる" : "長い補足を開く"}
        </Button>
        <CollapseGrain open={longOpen}>
          <div style={PANEL_STYLE}>
            <strong style={TITLE_STYLE}>3 行の補足テキスト</strong>
            <p style={{ ...HINT_STYLE, margin: 0 }}>
              CSS Grid の行サイズだけで高さを補間するので、JavaScript
              で高さを計測しません。コンテンツ量が
              違うパネルが並んでも、それぞれの開閉が独立して滑らかに動きます。
            </p>
          </div>
        </CollapseGrain>
      </div>
    </DemoCol>
  );
}

/* ============================================================================
 * FlipGrainCard
 * ============================================================================ */

function FlipGrainCardUncontrolledDemo() {
  const [flipped, setFlipped] = useState(false);
  return (
    <DemoCol style={{ maxWidth: 300 }}>
      <FlipGrainCard
        onFlippedChange={setFlipped}
        front={
          <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ ...HINT_STYLE, fontFamily: "var(--i484-font-mono)", fontSize: "10px" }}>
              FRONT / GRAIN
            </span>
            <strong style={TITLE_STYLE}>タップして裏面を見る</strong>
            <span style={HINT_STYLE}>むにっ → くるん → ぷるん</span>
          </span>
        }
        back={
          <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ ...HINT_STYLE, fontFamily: "var(--i484-font-mono)", fontSize: "10px" }}>
              BACK / SPEC
            </span>
            <strong style={TITLE_STYLE}>裏面の仕様メモ</strong>
            <span style={HINT_STYLE}>もう一度タップで表面へ戻ります</span>
          </span>
        }
      />
      <span style={HINT_STYLE}>
        状態: {flipped ? "裏面" : "表面"}（Tab でフォーカス、Enter / Space でも反転）
      </span>
    </DemoCol>
  );
}

function FlipGrainCardControlledDemo() {
  const [flipped, setFlipped] = useState(true);
  return (
    <DemoCol style={{ maxWidth: 300 }}>
      <FlipGrainCard
        ariaLabel="仕様カードの表裏を切り替える"
        back={
          <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ ...HINT_STYLE, fontFamily: "var(--i484-font-mono)", fontSize: "10px" }}>
              BACK / CONTROLLED
            </span>
            <strong style={TITLE_STYLE}>外側の状態と同期</strong>
            <span style={HINT_STYLE}>flipped と onFlippedChange で制御中</span>
          </span>
        }
        flipped={flipped}
        front={
          <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ ...HINT_STYLE, fontFamily: "var(--i484-font-mono)", fontSize: "10px" }}>
              FRONT / CONTROLLED
            </span>
            <strong style={TITLE_STYLE}>表面に戻りました</strong>
            <span style={HINT_STYLE}>下のボタンからも反転できます</span>
          </span>
        }
        onFlippedChange={setFlipped}
      />
      <DemoRow>
        <Button onClick={() => setFlipped((v) => !v)} size="sm" variant="secondary">
          {flipped ? "表面に戻す" : "裏面を見る"}
        </Button>
        <span style={HINT_STYLE}>flipped: {String(flipped)}</span>
      </DemoRow>
    </DemoCol>
  );
}

/* ============================================================================
 * SwipeDismissCard
 * ============================================================================ */

interface SwipeDemoItem {
  id: string;
  meta: string;
  title: string;
}

const SWIPE_DEMO_ITEMS: readonly SwipeDemoItem[] = [
  { id: "sync", title: "和顔料トークンを同期", meta: "2 分前" },
  { id: "review", title: "モバイル幅の余白を確認", meta: "15 分前" },
  { id: "publish", title: "変更をレビュー待ちにする", meta: "1 時間前" },
];

function SwipeDismissCardListDemo() {
  const [items, setItems] = useState<readonly SwipeDemoItem[]>(SWIPE_DEMO_ITEMS);
  const [lastDismissed, setLastDismissed] = useState<string | null>(null);

  function dismiss(id: string) {
    const target = SWIPE_DEMO_ITEMS.find((item) => item.id === id);
    setLastDismissed(target?.title ?? id);
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  function reset() {
    setItems(SWIPE_DEMO_ITEMS);
    setLastDismissed(null);
  }

  return (
    <DemoCol style={{ maxWidth: 360, gap: 8 }}>
      {items.length === 0 ? (
        <DemoBox>
          <div style={COLUMN_GROUP_STYLE}>
            <strong style={TITLE_STYLE}>すべて解除しました</strong>
            <span style={HINT_STYLE}>元に戻すボタンで 3 件を復元できます。</span>
          </div>
        </DemoBox>
      ) : (
        <div>
          {items.map((item) => (
            <SwipeDismissCard dismissLabel="完了" key={item.id} onDismiss={() => dismiss(item.id)}>
              <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <strong style={TITLE_STYLE}>{item.title}</strong>
                <span style={{ ...HINT_STYLE, fontSize: "0.6875rem", lineHeight: 1.4 }}>
                  {item.meta}
                </span>
              </span>
            </SwipeDismissCard>
          ))}
        </div>
      )}
      <DemoRow style={{ gap: 8 }}>
        <Button
          disabled={items.length === SWIPE_DEMO_ITEMS.length}
          onClick={reset}
          size="sm"
          variant="soft"
        >
          元に戻す
        </Button>
        <span style={HINT_STYLE}>
          {lastDismissed ? `解除: ${lastDismissed}` : "スワイプまたは × で解除"}
        </span>
      </DemoRow>
    </DemoCol>
  );
}

function SwipeDismissCardThresholdDemo() {
  const [dismissed, setDismissed] = useState(false);
  const [round, setRound] = useState(0);
  return (
    <DemoCol style={{ maxWidth: 360 }}>
      {dismissed ? (
        <DemoBox>
          <div style={COLUMN_GROUP_STYLE}>
            <strong style={TITLE_STYLE}>カードを解除しました</strong>
            <span style={HINT_STYLE}>しきい値 130px に到達すると完了ピルが点灯します。</span>
          </div>
        </DemoBox>
      ) : (
        <SwipeDismissCard
          dismissLabel="アーカイブ"
          key={round}
          onDismiss={() => setDismissed(true)}
          thresholdPx={130}
        >
          <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <strong style={TITLE_STYLE}>しきい値を 130px に変更</strong>
            <span style={{ ...HINT_STYLE, fontSize: "0.6875rem", lineHeight: 1.4 }}>
              既定より長くスワイプしてから離します
            </span>
          </span>
        </SwipeDismissCard>
      )}
      <DemoRow>
        <Button
          disabled={!dismissed}
          onClick={() => {
            setDismissed(false);
            setRound((n) => n + 1);
          }}
          size="sm"
          variant="secondary"
        >
          カードを戻す
        </Button>
        <span style={HINT_STYLE}>
          {dismissed ? "解除済み" : "閾値: 130px（既定 76px）/ dismissLabel: アーカイブ"}
        </span>
      </DemoRow>
    </DemoCol>
  );
}

/* ============================================================================
 * ThumbBloomAction
 * ============================================================================ */

function ThumbBloomActionDemo() {
  const [selected, setSelected] = useState<string | null>(null);
  const items = [
    {
      id: "camera",
      label: "写真",
      icon: <Camera aria-hidden="true" size={17} weight="bold" />,
      onSelect: () => setSelected("写真"),
    },
    {
      id: "copy",
      label: "コピー",
      icon: <Copy aria-hidden="true" size={17} weight="bold" />,
      onSelect: () => setSelected("コピー"),
    },
    {
      id: "send",
      label: "送信",
      icon: <PaperPlaneTilt aria-hidden="true" size={17} weight="bold" />,
      onSelect: () => setSelected("送信"),
    },
    {
      id: "share",
      label: "共有",
      icon: <ShareNetwork aria-hidden="true" size={17} weight="bold" />,
      onSelect: () => setSelected("共有"),
    },
  ];
  return (
    <DemoCol>
      <ThumbBloomAction items={items} />
      <span style={HINT_STYLE}>
        {selected ? `選択: ${selected}` : "＋ をタップして扇状に展開（4 件）"}
      </span>
    </DemoCol>
  );
}

function ThumbBloomActionCompactDemo() {
  const [selected, setSelected] = useState<string | null>(null);
  const items = [
    {
      id: "favorite",
      label: "お気に入り",
      icon: <Star aria-hidden="true" size={17} weight="bold" />,
      onSelect: () => setSelected("お気に入り"),
    },
    {
      id: "copy",
      label: "コピー",
      icon: <Copy aria-hidden="true" size={17} weight="bold" />,
      onSelect: () => setSelected("コピー"),
    },
  ];
  return (
    <DemoCol>
      <ThumbBloomAction ariaLabel="お気に入りとコピーを展開" items={items} />
      <span style={HINT_STYLE}>
        {selected ? `選択: ${selected}` : "2 件構成（扇の角度が狭くなります）"}
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * PeelRevealCard
 * ============================================================================ */

function PeelRevealCardDemo() {
  const [peeled, setPeeled] = useState(false);
  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <PeelRevealCard
        cover={
          <span style={COLUMN_GROUP_STYLE}>
            <strong style={TITLE_STYLE}>秘密のトークンを見る</strong>
            <span style={HINT_STYLE}>タップ / スワイプ</span>
          </span>
        }
        onPeeledChange={setPeeled}
        peeled={peeled}
        reveal={
          <span style={COLUMN_GROUP_STYLE}>
            <span style={{ ...HINT_STYLE, fontFamily: "var(--i484-font-mono)", fontSize: "10px" }}>
              SECRET TOKEN
            </span>
            <strong style={{ ...TITLE_STYLE, fontFamily: "var(--i484-font-mono)" }}>
              --i484-pororon-step: 30ms
            </strong>
            <span style={HINT_STYLE}>スワイプでカバーを戻せます</span>
          </span>
        }
        tabLabel="めくる"
      />
      <DemoRow>
        <Button disabled={!peeled} onClick={() => setPeeled(false)} size="sm" variant="soft">
          カバーを戻す
        </Button>
        <span style={HINT_STYLE}>状態: {peeled ? "めくれている" : "カバー表示中"}</span>
      </DemoRow>
    </DemoCol>
  );
}

function PeelRevealCardDefaultDemo() {
  const [round, setRound] = useState(0);
  return (
    <DemoCol style={{ maxWidth: 320 }}>
      <PeelRevealCard
        cover={
          <span style={COLUMN_GROUP_STYLE}>
            <strong style={TITLE_STYLE}>開示メモ</strong>
            <span style={HINT_STYLE}>シークレットではなくメモ</span>
          </span>
        }
        defaultPeeled
        key={round}
        reveal={
          <span style={COLUMN_GROUP_STYLE}>
            <strong style={TITLE_STYLE}>defaultPeeled で初期から開示</strong>
            <span style={HINT_STYLE}>カバーは端に 42px だけ残ります</span>
          </span>
        }
        tabLabel="開く"
      />
      <DemoRow>
        <Button onClick={() => setRound((n) => n + 1)} size="sm" variant="secondary">
          初期状態に戻す
        </Button>
        <span style={HINT_STYLE}>非制御 / defaultPeeled = true</span>
      </DemoRow>
    </DemoCol>
  );
}

/* ============================================================================
 * CompareCurtain
 * ============================================================================ */

interface CurtainPanelProps {
  description: string;
  eyebrow: string;
  title: string;
  tone: "accent" | "dark" | "grain";
}

function CurtainPanel({ tone, eyebrow, title, description }: CurtainPanelProps) {
  const isDark = tone === "dark";
  const background =
    tone === "dark"
      ? "var(--i484-syrup)"
      : tone === "accent"
        ? "var(--i484-accent-soft)"
        : "var(--i484-grain)";
  const surfaceProps = isDark ? { "data-i484-theme": "dark" } : {};
  return (
    <div
      {...surfaceProps}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
        justifyContent: "space-between",
        minHeight: 168,
        padding: "42px 18px 16px",
        background,
        color: "var(--i484-ink)",
      }}
    >
      <span
        style={{
          ...HINT_STYLE,
          fontFamily: "var(--i484-font-mono)",
          fontSize: "10px",
          letterSpacing: "0.04em",
        }}
      >
        {eyebrow}
      </span>
      <strong style={{ fontSize: "0.9375rem", fontWeight: "var(--i484-weight-semibold)" }}>
        {title}
      </strong>
      <span style={HINT_STYLE}>{description}</span>
    </div>
  );
}

function CompareCurtainControlledDemo() {
  const [split, setSplit] = useState(50);
  return (
    <DemoCol style={{ maxWidth: 460 }}>
      <CompareCurtain
        after={
          <CurtainPanel
            description="濃シロップで背景を沈めたダーク土台"
            eyebrow="DARK BASE"
            title="ダーク表示"
            tone="dark"
          />
        }
        afterLabel="DARK"
        before={
          <CurtainPanel
            description="生成りの粒面で情報を読みやすく"
            eyebrow="LIGHT BASE"
            title="ライト表示"
            tone="grain"
          />
        }
        beforeLabel="LIGHT"
        onSplitChange={setSplit}
        split={split}
      />
      <DemoRow>
        <Button onClick={() => setSplit(50)} size="sm" variant="soft">
          中央に戻す
        </Button>
        <span style={HINT_STYLE}>分割: {split}%（←→ で 5% ずつ、Home 10 / End 90）</span>
      </DemoRow>
    </DemoCol>
  );
}

function CompareCurtainDefaultDemo() {
  return (
    <DemoCol style={{ maxWidth: 460 }}>
      <CompareCurtain
        after={
          <CurtainPanel
            description="アクセントの淡い面で差分を強調"
            eyebrow="AFTER / ACCENT"
            title="変更後"
            tone="accent"
          />
        }
        afterLabel="AFTER"
        ariaLabel="変更前後の比較スライダー"
        before={
          <CurtainPanel
            description="既定の粒面"
            eyebrow="BEFORE / GRAIN"
            title="変更前"
            tone="grain"
          />
        }
        beforeLabel="BEFORE"
        defaultSplit={30}
      />
      <span style={HINT_STYLE}>
        非制御 / defaultSplit = 30（ノブをドラッグ、またはフォーカスして矢印キー）
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * BatchActionTray
 * ============================================================================ */

function BatchActionTrayDemo() {
  const [count, setCount] = useState(2);
  const [lastAction, setLastAction] = useState<string | null>(null);

  function runAction(label: string) {
    setLastAction(label);
    setCount(0);
  }

  return (
    <DemoCol style={{ maxWidth: 460 }}>
      <DemoRow>
        <Button
          disabled={count >= 9}
          onClick={() => setCount((c) => Math.min(9, c + 1))}
          size="sm"
          variant="secondary"
        >
          +1 選択
        </Button>
        <Button
          disabled={count === 0}
          onClick={() => setCount((c) => Math.max(0, c - 1))}
          size="sm"
          variant="ghost"
        >
          -1 選択
        </Button>
      </DemoRow>
      <BatchActionTray
        actions={[
          {
            id: "archive",
            label: "アーカイブ",
            icon: <Archive aria-hidden="true" size={14} weight="bold" />,
            onSelect: () => runAction("アーカイブ"),
          },
          {
            id: "delete",
            label: "削除",
            danger: true,
            icon: <Trash aria-hidden="true" size={14} weight="bold" />,
            onSelect: () => runAction("削除"),
          },
        ]}
        count={count}
        inline
        onClear={() => {
          setCount(0);
          setLastAction("選択を解除");
        }}
      />
      <span style={HINT_STYLE}>
        {lastAction
          ? `最後の操作: ${lastAction}`
          : count > 0
            ? `${count} 件選択中（インライン表示）`
            : "未選択（トレイは折りたたまれています）"}
      </span>
    </DemoCol>
  );
}

function BatchActionTraySuffixDemo() {
  const [count, setCount] = useState(1);
  const [done, setDone] = useState(false);
  return (
    <DemoCol style={{ maxWidth: 460 }}>
      <DemoRow>
        <Button
          disabled={count >= 5}
          onClick={() => {
            setDone(false);
            setCount((c) => Math.min(5, c + 1));
          }}
          size="sm"
          variant="secondary"
        >
          +1 件
        </Button>
        <Button
          disabled={count <= 1}
          onClick={() => {
            setDone(false);
            setCount((c) => Math.max(1, c - 1));
          }}
          size="sm"
          variant="ghost"
        >
          -1 件
        </Button>
      </DemoRow>
      <BatchActionTray
        actions={[
          {
            id: "read",
            label: "既読にする",
            onSelect: () => setDone(true),
          },
        ]}
        count={count}
        countSuffix="件をまとめて処理"
        inline
      />
      <span style={HINT_STYLE}>
        {done ? "既読にしました（onClear なし・件数は維持）" : `現在 ${count} 件`}
      </span>
    </DemoCol>
  );
}

/* ============================================================================
 * AutoHeightGrain
 * ============================================================================ */

function AutoHeightGrainToggleDemo() {
  const [expanded, setExpanded] = useState(false);
  return (
    <DemoCol style={{ maxWidth: 420 }}>
      <DemoRow>
        <Button
          onClick={() => setExpanded((v) => !v)}
          size="sm"
          variant={expanded ? "soft" : "primary"}
        >
          {expanded ? "短い内容に戻す" : "長い内容に切り替える"}
        </Button>
        <span style={HINT_STYLE}>{expanded ? "長い内容（高さが増加）" : "短い内容"}</span>
      </DemoRow>
      <AutoHeightGrain>
        <DemoBox>
          <div style={COLUMN_GROUP_STYLE}>
            <strong style={TITLE_STYLE}>高さに追従するパネル</strong>
            <p style={{ ...HINT_STYLE, margin: 0 }}>
              短い内容と長い内容を切り替えると、外側の高さが CSS transition で滑らかに変化します。
            </p>
            {expanded ? (
              <ul
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                  margin: 0,
                  paddingInlineStart: 18,
                  ...HINT_STYLE,
                }}
              >
                <li>ResizeObserver で内側のコンテンツ高を実測</li>
                <li>初回描画は transition を切って跳ねを防止</li>
                <li>アニメーション中だけ overflow: hidden を付与</li>
              </ul>
            ) : null}
          </div>
        </DemoBox>
      </AutoHeightGrain>
    </DemoCol>
  );
}

const INITIAL_AUTO_HEIGHT_NOTES: readonly string[] = [
  "粒面の余白を確認",
  "モバイル幅で折り返しを確認",
];

function AutoHeightGrainListDemo() {
  const [notes, setNotes] = useState<readonly string[]>(INITIAL_AUTO_HEIGHT_NOTES);
  return (
    <DemoCol style={{ maxWidth: 420 }}>
      <DemoRow>
        <Button
          disabled={notes.length >= 4}
          onClick={() =>
            setNotes((prev) => (prev.length >= 4 ? prev : [...prev, `確認項目 ${prev.length + 1}`]))
          }
          size="sm"
          variant="secondary"
        >
          項目を追加
        </Button>
        <Button
          disabled={notes.length <= 1}
          onClick={() => setNotes((prev) => (prev.length <= 1 ? prev : prev.slice(0, -1)))}
          size="sm"
          variant="ghost"
        >
          項目を削除
        </Button>
        <span style={HINT_STYLE}>{notes.length} 項目</span>
      </DemoRow>
      <AutoHeightGrain>
        <DemoBox>
          <div style={COLUMN_GROUP_STYLE}>
            <span style={{ ...HINT_STYLE, fontFamily: "var(--i484-font-mono)", fontSize: "10px" }}>
              CHECKLIST
            </span>
            <ul
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
                margin: 0,
                paddingInlineStart: 18,
                ...HINT_STYLE,
              }}
            >
              {notes.map((note, index) => (
                <li key={index}>{note}</li>
              ))}
            </ul>
          </div>
        </DemoBox>
      </AutoHeightGrain>
    </DemoCol>
  );
}

export const signatureBPages: CatalogPage[] = [
  {
    slug: "collapse-grain",
    title: "CollapseGrain",
    subtitle: "歪まない高さ開閉コンテナ",
    group: "signature",
    description:
      "CSS Grid の grid-template-rows を 0fr ↔ 1fr で切り替える、高さ開閉用のコンテナです。開閉トリガーは内蔵せず、呼び出し側のボタンと aria-expanded を組み合わせて使います。",
    components: ["CollapseGrain"],
    keywords: [
      "collapse",
      "collapse-grain",
      "grain",
      "accordion",
      "grid",
      "0fr",
      "1fr",
      "height",
      "開閉",
      "折りたたみ",
      "詳細",
      "高さ",
      "motion",
    ],
    examples: [
      {
        id: "basic",
        title: "開閉トグル",
        description:
          "open を切り替えると 0fr と 1fr の間で行サイズが補間され、本文の高さに合わせて滑らかに開閉します。",
        code: `const [open, setOpen] = useState(false);

<DemoCol style={{ maxWidth: 420 }}>
  <Button onClick={() => setOpen((v) => !v)} size="sm" variant={open ? "soft" : "primary"}>
    {open ? "詳細を閉じる" : "詳細を開く"}
  </Button>
  <CollapseGrain open={open}>
    <div
      style={{
        padding: 12,
        background: "var(--i484-grain)",
        border: "1px solid var(--i484-grain-outline)",
        borderRadius: "var(--i484-radius-card)",
      }}
    >
      <strong>粒立ちの補足情報</strong>
      <p style={{ margin: "6px 0 0", fontSize: "0.75rem", color: "var(--i484-muted)" }}>
        開閉時に中の文字が歪まず、周囲の骨格も滑らかに伸縮します。
      </p>
    </div>
  </CollapseGrain>
</DemoCol>`,
        render: () => <CollapseGrainBasicDemo />,
      },
      {
        id: "sections",
        title: "高さの異なる 2 セクション",
        description:
          "短い補足と複数行の補足をそれぞれ独立に開閉。トリガー側で aria-expanded を同期しています。",
        code: `<CollapseGrain open={shortOpen}>
  <div style={{ padding: 12 }}>1 行の補足テキスト。</div>
</CollapseGrain>

<CollapseGrain open={longOpen}>
  <div style={{ padding: 12 }}>
    <strong>3 行の補足テキスト</strong>
    <p>コンテンツ量が違うパネルが並んでも、開閉が独立して滑らかに動きます。</p>
  </div>
</CollapseGrain>`,
        render: () => <CollapseGrainSectionsDemo />,
      },
    ],
    props: [
      {
        name: "children",
        type: "ReactNode",
        description: "開閉する本文。0fr のときは内側の collapseInner が高さ 0 で切り取ります。",
      },
      {
        name: "open",
        type: "boolean",
        description:
          "必須。true で grid-template-rows: 1fr、false で 0fr。ルートの aria-hidden も連動します。",
      },
      {
        name: "className",
        type: "string",
        description: "ルート要素に追加するクラス。",
      },
    ],
    a11y: [
      "ルート要素に aria-hidden={!open} が付与され、閉じている間は支援技術から内容が隠れます。",
      "開閉トリガーは内蔵していません。呼び出し側のボタンに aria-expanded と aria-controls を付けて状態を伝えてください（デモでは Button の aria-expanded を使用）。",
      "閉じた状態でも子孫のフォーカス可能要素は残るため、ボタンやリンクを中に入れる場合は閉時に inert や tabIndex={-1} を併用するか、フォーカス可能な要素を置かないでください。",
      "prefers-reduced-motion: reduce では .collapseGrid の transition-duration が 0.01ms になり、開閉は即時反映されます。",
    ],
    notes: [
      "高さは grid-template-rows の 0fr ↔ 1fr と opacity だけで補間し、JavaScript の計測や固定 px は使いません。",
      "内側の .collapseInner は min-height: 0 / overflow: hidden。中のコンテンツに外側の余白がある場合でも、閉時はその余白ごと 0 に畳まれます。",
    ],
    related: ["auto-height-grain", "batch-action-tray"],
  },
  {
    slug: "flip-grain-card",
    title: "FlipGrainCard",
    subtitle: "表裏反転キューブカード",
    group: "signature",
    description:
      "front と back の 2 面を 1 枚のカードとして重ね、タップや Enter / Space で 3D 反転するカードです。制御 flipped と非制御 defaultFlipped の両方に対応します。",
    components: ["FlipGrainCard"],
    keywords: [
      "flip",
      "flip-grain-card",
      "card",
      "grain",
      "3d",
      "toggle",
      "front",
      "back",
      "表裏",
      "反転",
      "カード",
      "motion",
    ],
    examples: [
      {
        id: "uncontrolled",
        title: "非制御の表裏トグル",
        description:
          "カード全体がボタンになり、タップで表面と裏面を反転。onFlippedChange で状態を読み取れます。",
        code: `<FlipGrainCard
  onFlippedChange={setFlipped}
  front={
    <span>
      <strong>タップして裏面を見る</strong>
      <span>むにっ → くるん → ぷるん</span>
    </span>
  }
  back={
    <span>
      <strong>裏面の仕様メモ</strong>
      <span>もう一度タップで表面へ戻ります</span>
    </span>
  }
/>`,
        render: () => <FlipGrainCardUncontrolledDemo />,
      },
      {
        id: "controlled",
        title: "制御モードと外部ボタン",
        description:
          "flipped と onFlippedChange を渡すと、外側のボタンからも同じ状態を操作できます。",
        code: `const [flipped, setFlipped] = useState(true);

<FlipGrainCard
  flipped={flipped}
  onFlippedChange={setFlipped}
  ariaLabel="仕様カードの表裏を切り替える"
  front={<span>表面に戻りました</span>}
  back={<span>外側の状態と同期</span>}
/>
<Button onClick={() => setFlipped((v) => !v)} size="sm">
  {flipped ? "表面に戻す" : "裏面を見る"}
</Button>`,
        render: () => <FlipGrainCardControlledDemo />,
      },
    ],
    props: [
      {
        name: "front",
        type: "ReactNode",
        description:
          "表面の内容。カード内のボタンの子として描画されるため、非対話要素を渡してください。",
      },
      {
        name: "back",
        type: "ReactNode",
        description:
          "裏面の内容。同じくボタン内に描画されるため、ボタンやリンクを入れないでください。",
      },
      {
        name: "flipped",
        type: "boolean",
        description: "制御用の反転状態。指定すると defaultFlipped より優先されます。",
      },
      {
        name: "defaultFlipped",
        type: "boolean",
        defaultValue: "false",
        description: "非制御時の初期反転状態。",
      },
      {
        name: "onFlippedChange",
        type: "(flipped: boolean) => void",
        description: "反転状態が変わるたびに次の値を通知。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: '"カードを表裏反転"',
        description: "カードボタンの aria-label。省略時は i18n の flipCardAria。",
      },
      {
        name: "className",
        type: "string",
        description: "外側の flipScene に追加するクラス。",
      },
    ],
    a11y: [
      'カード全体が単一の <button type="button"> で、aria-pressed={isFlipped} により表裏のトグル状態を通知します。クリック・タップ・Enter / Space で反転できます。',
      "隠れている面は aria-hidden で除外され、表示中の面の内容だけが読み上げ対象になります。",
      "front / back はボタンの内側に描画されるため、ボタンやリンクを入れないでください（入れ子の対話要素は無効な HTML になります）。",
      "フォーカス時は accent-ui の 2px アウトラインを表示。prefers-reduced-motion: reduce では flip の transition-duration が 0.01ms になります。",
    ],
    notes: [
      "反転は rotateY(180deg) と backface-visibility: hidden による 3D 変形。外側に perspective: 900px を確保しています。",
      "2 面とも absolute 配置で、カードの高さは min-height: 132px が基準です。内容が極端に多いと枠からはみ出すため、要約と詳細のように分量を揃えてください。",
      "flipped を渡している間は内部 state を使わず、onFlippedChange のみで変更を通知します。",
    ],
    related: ["peel-reveal-card", "swipe-dismiss-card"],
  },
  {
    slug: "swipe-dismiss-card",
    title: "SwipeDismissCard",
    subtitle: "スワイプ解除＋骨格詰めカード",
    group: "signature",
    description:
      "左へのポインタースワイプ（RTL では右）でカードを解除できるインタラクションです。解除ボタンも内蔵し、確定後は実測高さを 0px まで縮めてから onDismiss を呼びます。",
    components: ["SwipeDismissCard"],
    keywords: [
      "swipe",
      "dismiss",
      "swipe-dismiss-card",
      "gesture",
      "pointer",
      "remove",
      "card",
      "スワイプ",
      "解除",
      "削除",
      "カード",
      "motion",
    ],
    examples: [
      {
        id: "list",
        title: "解除できるカード一覧",
        description:
          "カードをスワイプして離すか、× ボタンで解除。解除後は元に戻すボタンで復元できます。",
        code: `const [items, setItems] = useState(SWIPE_DEMO_ITEMS);
const [lastDismissed, setLastDismissed] = useState<string | null>(null);

{items.map((item) => (
  <SwipeDismissCard
    key={item.id}
    dismissLabel="完了"
    onDismiss={() => {
      setLastDismissed(item.title);
      setItems((prev) => prev.filter((x) => x.id !== item.id));
    }}
  >
    <strong>{item.title}</strong>
    <span>{item.meta}</span>
  </SwipeDismissCard>
))}
<Button
  disabled={items.length === SWIPE_DEMO_ITEMS.length}
  onClick={() => {
    setItems(SWIPE_DEMO_ITEMS);
    setLastDismissed(null);
  }}
  size="sm"
  variant="soft"
>
  元に戻す
</Button>
<span aria-live="polite">
  {lastDismissed ? \`解除: \${lastDismissed}\` : "スワイプまたは × で解除"}
</span>`,
        render: () => <SwipeDismissCardListDemo />,
      },
      {
        id: "threshold",
        title: "しきい値とラベルの変更",
        description:
          "thresholdPx を 130 に伸ばし、確認ピルと × ボタンのラベルを「アーカイブ」に変更した単体カードです。",
        code: `<SwipeDismissCard
  dismissLabel="アーカイブ"
  thresholdPx={130}
  onDismiss={() => setDismissed(true)}
>
  <strong>しきい値を 130px に変更</strong>
  <span>既定より長くスワイプしてから離します</span>
</SwipeDismissCard>`,
        render: () => <SwipeDismissCardThresholdDemo />,
      },
    ],
    props: [
      {
        name: "children",
        type: "ReactNode",
        description: "カード本文。× ボタンを除いた領域に描画されます。",
      },
      {
        name: "onDismiss",
        type: "() => void",
        description:
          "必須。スワイプ確定または × 押下で、縮小アニメーション完了後に呼ばれます。reduced-motion 時は即時呼び出し。",
      },
      {
        name: "dismissLabel",
        type: "string",
        defaultValue: '"完了"',
        description: "スワイプ中に現れる確認ピルと × ボタンの aria-label。省略時は i18n の done。",
      },
      {
        name: "thresholdPx",
        type: "number",
        defaultValue: "76",
        description:
          "確定に必要なスワイプ方向の移動量（px。LTR は左、RTL は右）。超えた分は 0.28 倍に減衰して伸びます。",
      },
      {
        name: "className",
        type: "string",
        description: "外側の swipeSlot に追加するクラス。",
      },
    ],
    a11y: [
      "カードの端に 44×44px の × ボタンを内蔵し、aria-label に dismissLabel を設定。キーボードでも Tab → Enter / Space で解除できます。",
      "ポインター操作は Pointer Events で左方向へ追従し、RTL では useI484Direction() により右方向へ反転します。",
      "縦方向の移動が先に 4px を超えた場合は横スワイプを開始せず、touch-action: pan-y で縦スクロールを優先します。",
      "ドラッグ中は React を再描画せず ref 経由で transform を直接更新。prefers-reduced-motion: reduce では復帰・縮小アニメーションを省略して即座に onDismiss を呼びます。",
    ],
    notes: [
      "確定すると 150ms のフェード（きゅぽんっ）に続き、実測 height と margin-bottom を 210ms で 0px に縮めてから onDismiss を呼びます。リスト側で即座に state から除去しても高さの跳ねは出ません。",
      "カード本体には user-select: none・-webkit-touch-callout: none・tap highlight 透明が適用されます。",
      "onDismiss 後は呼び出し側でリストから除去するか、key を変えて再マウントしてください。",
    ],
    related: ["peel-reveal-card", "batch-action-tray"],
  },
  {
    slug: "thumb-bloom-action",
    title: "ThumbBloomAction",
    subtitle: "親指扇 bloom アクション",
    group: "signature",
    description:
      "＋ トリガーをタップすると、登録したアクション粒が扇状にポロロンと展開する親指向けのアクションボタンです。項目を選ぶと自動で閉じます。",
    components: ["ThumbBloomAction"],
    keywords: [
      "thumb",
      "bloom",
      "thumb-bloom-action",
      "fab",
      "speed-dial",
      "actions",
      "扇",
      "展開",
      "親指",
      "アクション",
      "モバイル",
      "motion",
    ],
    examples: [
      {
        id: "four-items",
        title: "4 件のアクション",
        description:
          "＋ を押すと 4 つのアイコンボタンが扇状に広がります。選ぶと onSelect が呼ばれ、メニューが閉じます。",
        code: `const [selected, setSelected] = useState<string | null>(null);

<ThumbBloomAction
  items={[
    { id: "camera", label: "写真", icon: <Camera aria-hidden="true" size={17} />, onSelect: () => setSelected("写真") },
    { id: "copy", label: "コピー", icon: <Copy aria-hidden="true" size={17} />, onSelect: () => setSelected("コピー") },
    { id: "send", label: "送信", icon: <PaperPlaneTilt aria-hidden="true" size={17} />, onSelect: () => setSelected("送信") },
    { id: "share", label: "共有", icon: <ShareNetwork aria-hidden="true" size={17} />, onSelect: () => setSelected("共有") },
  ]}
/>
<span>選択: {selected ?? "なし"}</span>`,
        render: () => <ThumbBloomActionDemo />,
      },
      {
        id: "compact",
        title: "2 件構成と ariaLabel",
        description:
          "項目が 3 件以下だと扇の角度が 110° に狭まります。ここでは ariaLabel もカスタムしています。",
        code: `<ThumbBloomAction
  ariaLabel="お気に入りとコピーを展開"
  items={[
    { id: "favorite", label: "お気に入り", icon: <Star aria-hidden="true" size={17} />, onSelect: () => setSelected("お気に入り") },
    { id: "copy", label: "コピー", icon: <Copy aria-hidden="true" size={17} />, onSelect: () => setSelected("コピー") },
  ]}
/>`,
        render: () => <ThumbBloomActionCompactDemo />,
      },
    ],
    props: [
      {
        name: "items",
        type: "readonly ThumbBloomItem[]",
        description: "必須。扇状に展開するアクション。1 件以上を渡します。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: '"アクションを展開"',
        description: "＋ トリガーの aria-label。省略時は i18n の bloomActionAria。",
      },
      {
        name: "className",
        type: "string",
        description: "外側の bloomAnchor に追加するクラス。",
      },
      {
        name: "items[].id",
        type: "string",
        description: "必須。各粒ボタンの React key と識別子。",
      },
      {
        name: "items[].label",
        type: "string",
        description: "必須。粒ボタンの aria-label と title に使う読み上げ用ラベル。",
      },
      {
        name: "items[].icon",
        type: "ReactNode",
        description:
          "必須。粒ボタンの中に表示するアイコン。装飾なら aria-hidden を付けて渡します。",
      },
      {
        name: "items[].onSelect",
        type: "() => void",
        description: "必須。粒ボタンを押したときの処理。呼び出し後にメニューが閉じます。",
      },
    ],
    a11y: [
      "＋ トリガーは 48×48px のボタンで、aria-expanded と aria-label により展開状態を通知します。",
      "展開した各粒ボタンは 44×44px で、aria-label と title に items[].label を持ちます。Tab で移動し、Enter / Space で選択できます。",
      "項目を選ぶとメニューが閉じて aria-expanded=false に戻ります。閉じた後はトリガーへフォーカスを戻す実装が親指・キーボード双方で安心です。",
      "Escape キーでの閉じる処理は内蔵していないため、必要なら呼び出し側でキーハンドリングを追加してください。",
    ],
    notes: [
      "粒ボタンの位置は CSS 変数 --bx / --by を計算してインライン指定し、--i484-i で展開のずらしを制御します。",
      "項目数が 3 以下なら扇の角度は 110°、4 件以上は 136°。半径は 64px 固定です。",
      "prefers-reduced-motion: reduce では粒の展開アニメーションが無効になり、最終位置に即時表示されます。",
    ],
    related: ["batch-action-tray", "flip-grain-card"],
  },
  {
    slug: "peel-reveal-card",
    title: "PeelRevealCard",
    subtitle: "和紙めくりリビール粒",
    group: "signature",
    description:
      "カバー面をタップまたは左スワイプ（RTL は右）でめくり、下の reveal 面を見せるカードです。制御 peeled と非制御 defaultPeeled の両方に対応します。",
    components: ["PeelRevealCard"],
    keywords: [
      "peel",
      "reveal",
      "peel-reveal-card",
      "card",
      "swipe",
      "tap",
      "めくる",
      "開示",
      "カバー",
      "カード",
      "motion",
    ],
    examples: [
      {
        id: "controlled",
        title: "タップ / スワイプでめくる",
        description:
          "カバーをタップするかスワイプすると開きます。めくれた状態で逆向きにスワイプするか、下のボタンでカバーに戻せます。",
        code: `const [peeled, setPeeled] = useState(false);

<PeelRevealCard
  peeled={peeled}
  onPeeledChange={setPeeled}
  tabLabel="めくる"
  cover={
    <span>
      <strong>秘密のトークンを見る</strong>
      <span>タップ / スワイプ</span>
    </span>
  }
  reveal={
    <span>
      <strong>--i484-pororon-step: 30ms</strong>
      <span>スワイプでカバーを戻せます</span>
    </span>
  }
/>
<Button disabled={!peeled} onClick={() => setPeeled(false)} size="sm" variant="soft">
  カバーを戻す
</Button>`,
        render: () => <PeelRevealCardDemo />,
      },
      {
        id: "default-peeled",
        title: "初期からめくれた状態とタブ文言",
        description:
          "defaultPeeled で最初から reveal を見せ、tabLabel を「開く」に変更。key の更新で初期状態に戻します。",
        code: `<PeelRevealCard
  key={round}
  defaultPeeled
  tabLabel="開く"
  cover={<span><strong>開示メモ</strong><span>シークレットではなくメモ</span></span>}
  reveal={
    <span>
      <strong>defaultPeeled で初期から開示</strong>
      <span>カバーは端に 42px だけ残ります</span>
    </span>
  }
/>`,
        render: () => <PeelRevealCardDefaultDemo />,
      },
    ],
    props: [
      {
        name: "cover",
        type: "ReactNode",
        description:
          "必須。めくられるカバー面。カバー全体がボタンになるため、対話要素は入れずに渡してください。",
      },
      {
        name: "reveal",
        type: "ReactNode",
        description: "必須。カバーの下に常に描画される開示面。",
      },
      {
        name: "peeled",
        type: "boolean",
        description: "制御用のめくり状態。指定すると defaultPeeled より優先されます。",
      },
      {
        name: "defaultPeeled",
        type: "boolean",
        defaultValue: "false",
        description: "非制御時の初期めくり状態。",
      },
      {
        name: "onPeeledChange",
        type: "(peeled: boolean) => void",
        description: "タップ・スワイプ・クリックでめくり状態が変わるたびに通知。",
      },
      {
        name: "tabLabel",
        type: "string",
        defaultValue: '"めくる"',
        description: "カバーの端に表示するアクセント色タブの文言。省略時は i18n の peelTabLabel。",
      },
      {
        name: "className",
        type: "string",
        description: "外側の peelCard に追加するクラス。",
      },
    ],
    a11y: [
      'カバーは <button type="button"> で、aria-expanded={isPeeled} を持ち、タップ・クリック・Enter / Space で開閉できます。',
      "左スワイプは 36px を超えると開き、めくれた状態で右スワイプすると閉じます（RTL では useI484Direction() により左右が反転）。タップだけで完結するためジェスチャーは補助です。",
      "カバーは touch-action: pan-y・user-select: none・-webkit-touch-callout: none で、縦スクロールやテキスト選択の誤動作を抑えます。",
      "reveal はカバーの下に常に DOM 上存在し、カバー状態でも読み上げ対象になります。内容を隠したい場合は呼び出し側で aria-hidden / inert を制御してください。",
    ],
    notes: [
      "めくれたカバーは translate3d で端に 42px 残り、アクセント色のタブが見えます。transform は GPU 合成されます。",
      "prefers-reduced-motion: reduce では .peelCover の transition-duration が 0.01ms になり即時切り替えになります。",
      "ポインタースワイプは onPointerDown / onPointerUp のみを見ており、pointer capture は使いません。カバー外で指を離すとキャンセル扱いになります。",
    ],
    related: ["flip-grain-card", "compare-curtain"],
  },
  {
    slug: "compare-curtain",
    title: "CompareCurtain",
    subtitle: "2 面スライド比較カーテン",
    group: "signature",
    description:
      "before 面を after 面の上に重ね、分割線をドラッグまたは矢印キーで動かして 2 つの表示を比較するスライダーです。4–96% の範囲にクランプされます。",
    components: ["CompareCurtain"],
    keywords: [
      "compare",
      "curtain",
      "compare-curtain",
      "slider",
      "before-after",
      "split",
      "比較",
      "カーテン",
      "スライダー",
      "前後",
      "motion",
    ],
    examples: [
      {
        id: "controlled",
        title: "ライト / ダークの比較（制御）",
        description:
          "中央のノブをドラッグするか、フォーカスして矢印キーを押すと分割位置が変わります。split と onSplitChange で制御しています。",
        code: `const [split, setSplit] = useState(50);

<CompareCurtain
  split={split}
  onSplitChange={setSplit}
  beforeLabel="LIGHT"
  afterLabel="DARK"
  before={
    <div style={{ minHeight: 168, padding: 16, background: "var(--i484-grain)", color: "var(--i484-ink)" }}>
      <strong>ライト表示</strong>
      <p>生成りの粒面で情報を読みやすく</p>
    </div>
  }
  after={
    <div
      data-i484-theme="dark"
      style={{ minHeight: 168, padding: 16, background: "var(--i484-syrup)", color: "var(--i484-ink)" }}
    >
      <strong>ダーク表示</strong>
      <p>濃シロップで背景を沈めたダーク土台</p>
    </div>
  }
/>
<Button onClick={() => setSplit(50)} size="sm" variant="soft">中央に戻す</Button>`,
        render: () => <CompareCurtainControlledDemo />,
      },
      {
        id: "default-split",
        title: "非制御と defaultSplit",
        description:
          "defaultSplit を 30 にした非制御モード。ariaLabel で比較対象を説明しています。",
        code: `<CompareCurtain
  defaultSplit={30}
  ariaLabel="変更前後の比較スライダー"
  beforeLabel="BEFORE"
  afterLabel="AFTER"
  before={<div style={{ minHeight: 168, padding: 16, background: "var(--i484-grain)" }}>変更前</div>}
  after={<div style={{ minHeight: 168, padding: 16, background: "var(--i484-accent-soft)" }}>変更後</div>}
/>`,
        render: () => <CompareCurtainDefaultDemo />,
      },
    ],
    props: [
      {
        name: "before",
        type: "ReactNode",
        description:
          "必須。クリップされて上に重なる比較前の面。トップ層は aria-hidden のため読み上げ対象から外れます。",
      },
      {
        name: "after",
        type: "ReactNode",
        description: "必須。ベースとして全面に描画される比較後の面。",
      },
      {
        name: "beforeLabel",
        type: "string",
        description: "インライン始端に表示する比較前のラベル。指定時のみ描画。",
      },
      {
        name: "afterLabel",
        type: "string",
        description: "インライン終端に表示する比較後のラベル。指定時のみ描画。",
      },
      {
        name: "split",
        type: "number",
        description: "制御用の分割位置（%）。内部で 4–96 の整数に丸められます。",
      },
      {
        name: "defaultSplit",
        type: "number",
        defaultValue: "50",
        description: "非制御時の初期分割位置（%）。",
      },
      {
        name: "onSplitChange",
        type: "(split: number) => void",
        description: "ポインター操作・キーボード操作で分割位置が変わるたびに、丸め後の整数を通知。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: '"2面比較スライダー"',
        description: "ノブの aria-label。省略時は i18n の compareCurtainAria。",
      },
      {
        name: "className",
        type: "string",
        description: "外側の curtainWrap に追加するクラス。",
      },
    ],
    a11y: [
      'ノブは role="slider"・tabIndex={0}・aria-valuemin={4}・aria-valuemax={96}・aria-valuenow={split} を持ち、aria-label 既定は「2面比較スライダー」です。',
      "キーボードは ArrowLeft / ArrowRight で 5% ずつ（RTL では物理方向が反転）、Home で 10、End で 90 に移動します。",
      "ポインター操作は setPointerCapture で 1:1 追従し、ドラッグ中はきゅぽんっ系の沈み込みを表示。touch-action: pan-y で縦スクロールを妨げません。",
      'before 面は aria-hidden="true" の重ね層なので、読み上げでは after 面の内容とラベルが対象になります。aria-valuetext は未設定で、値は 4–96 の数値として読み上げられます。',
    ],
    notes: [
      "分割線の描画は CSS 変数 --split に対する clip-path で、before 面は pointer-events: none です。",
      "ドラッグ・キーボードのどちらでも 4–96% にクランプされるため、両端で面が完全に消えることはありません。",
      "prefers-reduced-motion: reduce では .curtainKnob の transition-duration が 0.01ms になります。",
    ],
    related: ["peel-reveal-card", "collapse-grain"],
  },
  {
    slug: "batch-action-tray",
    title: "BatchActionTray",
    subtitle: "複数選択アクション・トレイ",
    group: "signature",
    description:
      "count が 1 以上のときだけ浮上し、選択件数と一括操作ボタンを並べるトレイです。既定は画面下部固定ですが、inline で親要素内に収めて表示できます。",
    components: ["BatchActionTray"],
    keywords: [
      "batch",
      "action",
      "tray",
      "batch-action-tray",
      "selection",
      "toolbar",
      "一括",
      "複数選択",
      "トレイ",
      "アクション",
      "motion",
    ],
    examples: [
      {
        id: "inline",
        title: "インライン表示と一括操作",
        description:
          "＋ / − で選択件数を変えるとトレイが開閉します。「アーカイブ」「削除」を押すと件数が 0 になり、× は onClear を呼びます。",
        code: `const [count, setCount] = useState(2);

<Button onClick={() => setCount((c) => c + 1)} size="sm" variant="secondary">+1 選択</Button>
<Button onClick={() => setCount((c) => Math.max(0, c - 1))} size="sm" variant="ghost">-1 選択</Button>
<BatchActionTray
  inline
  count={count}
  countSuffix="件選択中"
  actions={[
    {
      id: "archive",
      label: "アーカイブ",
      icon: <Archive aria-hidden="true" size={14} />,
      onSelect: () => setCount(0),
    },
    {
      id: "delete",
      label: "削除",
      danger: true,
      icon: <Trash aria-hidden="true" size={14} />,
      onSelect: () => setCount(0),
    },
  ]}
  onClear={() => setCount(0)}
/>`,
        render: () => <BatchActionTrayDemo />,
      },
      {
        id: "suffix",
        title: "件数サフィックスと onClear なし",
        description:
          "countSuffix を「件をまとめて処理」に変更し、onClear を省略して × ボタンを出さない構成です。",
        code: `<BatchActionTray
  inline
  count={count}
  countSuffix="件をまとめて処理"
  actions={[
    { id: "read", label: "既読にする", onSelect: () => setDone(true) },
  ]}
/>`,
        render: () => <BatchActionTraySuffixDemo />,
      },
    ],
    props: [
      {
        name: "count",
        type: "number",
        description:
          '必須。選択中件数。0 のときは折りたたまれて aria-hidden="true" になり、1 以上で開きます。',
      },
      {
        name: "actions",
        type: "readonly BatchActionItem[]",
        description: "必須。一括操作として並べるボタン定義。",
      },
      {
        name: "countSuffix",
        type: "string",
        defaultValue: '"件選択中"',
        description: "件数の後ろに付く文言。省略時は i18n の batchCountSuffix。",
      },
      {
        name: "inline",
        type: "boolean",
        defaultValue: "false",
        description:
          "true で親要素内にインライン表示。false は画面下部固定（safe-area 対応の bottom 位置）。",
      },
      {
        name: "onClear",
        type: "() => void",
        description: "指定すると端に選択解除の × ボタンを表示し、クリックで呼び出します。",
      },
      {
        name: "className",
        type: "string",
        description: "外側の batchTrayShell に追加するクラス。",
      },
      {
        name: "actions[].id",
        type: "string",
        description: "必須。各操作ボタンの React key。",
      },
      {
        name: "actions[].label",
        type: "string",
        description: "必須。操作ボタンのラベル。",
      },
      {
        name: "actions[].onSelect",
        type: "() => void",
        description: "必須。操作ボタンを押したときの処理。",
      },
      {
        name: "actions[].icon",
        type: "ReactNode",
        description: "操作ボタンの先頭に表示する任意のアイコン。",
      },
      {
        name: "actions[].danger",
        type: "boolean",
        defaultValue: "false",
        description: "true で削除など破壊的操作の danger 配色になります。",
      },
    ],
    a11y: [
      'count=0 のときルートが aria-hidden="true" になり、操作ボタンの tabIndex は -1。count>0 で開き、role="toolbar" のバーと tabIndex=0 のボタンが操作可能になります。',
      "onClear 指定時の × ボタンには i18n の aria-label「選択を解除」が付き、アイコンは装飾として扱われます。",
      'role="toolbar" には aria-label が付かないため、複数のツールバーが並ぶ画面では周囲の見出しやランドマークで区別してください。',
      "件数は KineticCounter でロール表示されますが、aria-live は持たないため、件数変化を読み上げたい場合は呼び出し側で status 領域を併設してください。",
    ],
    notes: [
      "開閉は grid-template-rows の 0fr ↔ 1fr と opacity、操作ボタンは --i484-i によるポロロン風の時間差で現れます。",
      "操作ボタンの最小高は 36px、クリアボタンはアイコンのみです。モバイルで押しやすくしたい場合はボタン数を絞ってください。",
      "prefers-reduced-motion: reduce では操作ボタンの animation が none、シェルの transition-duration が 0.01ms になります。",
    ],
    related: ["swipe-dismiss-card", "collapse-grain"],
  },
  {
    slug: "auto-height-grain",
    title: "AutoHeightGrain",
    subtitle: "高さ追従の滑らかコンテナ",
    group: "signature",
    description:
      "ResizeObserver で内側のコンテンツ高を実測し、外側の height を CSS transition で追従させる汎用コンテナです。内容の追加・削除や折り返しの変化で高さが滑らかに伸縮します。",
    components: ["AutoHeightGrain"],
    keywords: [
      "auto-height",
      "auto-height-grain",
      "grain",
      "height",
      "resize-observer",
      "transition",
      "高さ",
      "追従",
      "伸縮",
      "コンテナ",
      "motion",
    ],
    examples: [
      {
        id: "toggle",
        title: "短い内容と長い内容の切り替え",
        description:
          "ボタンで内容を切り替えると、パネルの高さが実測値に合わせて滑らかに伸縮します。",
        code: `const [expanded, setExpanded] = useState(false);

<Button onClick={() => setExpanded((v) => !v)} size="sm" variant={expanded ? "soft" : "primary"}>
  {expanded ? "短い内容に戻す" : "長い内容に切り替える"}
</Button>
<AutoHeightGrain>
  <DemoBox>
    <strong>高さに追従するパネル</strong>
    <p>短い内容と長い内容で、外側の高さが滑らかに変化します。</p>
    {expanded ? (
      <ul>
        <li>ResizeObserver で内側のコンテンツ高を実測</li>
        <li>初回描画は transition を切って跳ねを防止</li>
        <li>アニメーション中だけ overflow: hidden を付与</li>
      </ul>
    ) : null}
  </DemoBox>
</AutoHeightGrain>`,
        render: () => <AutoHeightGrainToggleDemo />,
      },
      {
        id: "list",
        title: "リスト項目の追加・削除",
        description: "項目を追加・削除すると、内側のリストの高さ変化に合わせて外側が追従します。",
        code: `const [notes, setNotes] = useState(["粒面の余白を確認", "モバイル幅で折り返しを確認"]);

<Button onClick={() => setNotes((prev) => [...prev, "追加の確認項目"])} size="sm">
  項目を追加
</Button>
<Button onClick={() => setNotes((prev) => prev.slice(0, -1))} size="sm" variant="ghost">
  項目を削除
</Button>
<AutoHeightGrain>
  <DemoBox>
    <ul>
      {notes.map((note, index) => (
        <li key={index}>{note}</li>
      ))}
    </ul>
  </DemoBox>
</AutoHeightGrain>`,
        render: () => <AutoHeightGrainListDemo />,
      },
    ],
    props: [
      {
        name: "children",
        type: "ReactNode",
        description: "必須。高さの変化を計測して外側に反映する内側の内容。",
      },
      {
        name: "className",
        type: "string",
        description: "外側の autoHeightWrap に追加するクラス。",
      },
    ],
    a11y: [
      "高さ計測のためのラッパーで、追加の ARIA ロールやライブ通知は持ちません。内容の変化を読み上げたい場合は呼び出し側で aria-live を付けてください。",
      "初回計測までは transition を無効化し、requestAnimationFrame 後に ready にして初回描画の跳ねを防ぎます。",
      "アニメーション中だけ overflow: hidden を付与します。高さの計測は ResizeObserver が使えない環境では行われず、通常の自動高さのまま表示されます。",
      "prefers-reduced-motion: reduce では .autoHeightWrap の transition-duration が 0.01ms になり、高さは即時反映されます。",
    ],
    notes: [
      "外側の height は内側の getBoundingClientRect().height を Math.ceil した値に固定し、transition は height var(--i484-dur-base) var(--i484-ease-glide) です。",
      'transitionend（propertyName === "height"）で overflow: hidden を解除します。連続で高さが変わる場合は前のアニメーションを上書きして新しい実測値へ追従します。',
      "横幅が変わって折り返しが変化した場合も ResizeObserver が反応するため、レスポンシブな文章ブロックにも使えます。",
    ],
    related: ["collapse-grain", "compare-curtain"],
  },
];
