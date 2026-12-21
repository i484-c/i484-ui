import { FileText, List, Moon, SlidersHorizontal } from "@phosphor-icons/react";
import type { CSSProperties } from "react";
import { useRef, useState } from "react";

import imgA from "../../../docs/assets/01-components-light.webp";
import imgB from "../../../docs/assets/02-motion-catalog.webp";
import imgC from "../../../docs/assets/03-dark-kihada.webp";
import imgD from "../../../docs/assets/04-showcase-seiji.webp";
import { Button } from "../../../src/components/button.tsx";
import type { ImagePreviewItem } from "../../../src/components/image-preview.tsx";
import { ImagePreview } from "../../../src/components/image-preview.tsx";
import {
  AlertDialog,
  Dialog,
  Drawer,
  Popover,
  ToastBanner,
  Tooltip,
} from "../../../src/components/overlays.tsx";
import { ThumbSnapSheet } from "../../../src/components/signature-phase-b.tsx";
import { BottomSheet } from "../../../src/components/signature-surfaces.tsx";
import { ToastProvider, useToast } from "../../../src/components/structure.tsx";
import type { TourStep } from "../../../src/components/tour.tsx";
import { Tour } from "../../../src/components/tour.tsx";
import type { CommandItem } from "../../../src/components/utilities.tsx";
import { CommandPalette } from "../../../src/components/utilities.tsx";
import type { CatalogPage } from "../types.ts";
import { DemoCol, DemoGrid, DemoRow } from "../ui.tsx";

const READOUT_STYLE: CSSProperties = {
  margin: 0,
  fontFamily: "var(--i484-font-mono)",
  fontSize: "0.75rem",
  color: "var(--i484-muted)",
};

const BODY_TEXT_STYLE: CSSProperties = {
  margin: 0,
  fontSize: "0.875rem",
  lineHeight: 1.8,
  color: "var(--i484-muted)",
};

const TOUR_CARD_STYLE: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 6,
  padding: 12,
  fontSize: "0.75rem",
  background: "var(--i484-grain)",
  border: "1px solid var(--i484-stock-line-sub)",
  borderRadius: "var(--i484-radius-card)",
};

const TOUR_CARD_LABEL_STYLE: CSSProperties = {
  margin: 0,
  fontFamily: "var(--i484-font-mono)",
  fontSize: "0.6875rem",
  color: "var(--i484-muted)",
};

/* ---------- Dialog ---------- */

function DialogDemo() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <DemoCol>
      <DemoRow>
        <Dialog
          bandCode="DL"
          description="配信スケジュールと通知先を確認してから保存します。"
          footer={
            <>
              <Button onClick={() => setOpen(false)} variant="ghost">
                キャンセル
              </Button>
              <Button
                onClick={() => {
                  setOpen(false);
                  setSaved(true);
                }}
                variant="primary"
              >
                保存する
              </Button>
            </>
          }
          onOpenChange={setOpen}
          open={open}
          title="配信設定を保存"
          trigger={<Button variant="secondary">ダイアログを開く</Button>}
        >
          <p style={{ margin: 0, fontSize: "0.875rem", lineHeight: 1.8 }}>
            毎週月曜 9:00 に要約メールを配信します。保存後も設定画面から変更できます。
          </p>
        </Dialog>
      </DemoRow>
      <output style={READOUT_STYLE}>
        状態: {open ? "開" : "閉"} / {saved ? "保存済み" : "未保存"}
      </output>
    </DemoCol>
  );
}

function DialogUncontrolledDemo() {
  return (
    <Dialog
      description="トリガーと本文だけの最小構成です。閉じるボタンと Esc で閉じられます。"
      title="お知らせ"
      trigger={<Button variant="soft">最小構成のダイアログ</Button>}
    >
      <p style={BODY_TEXT_STYLE}>
        バンドコードの既定値は「DL」で、閉じるボタンは i18n の「閉じる」を aria-label に持ちます。
      </p>
    </Dialog>
  );
}

/* ---------- AlertDialog ---------- */

function AlertDialogDemo() {
  const [open, setOpen] = useState(false);
  const [deleted, setDeleted] = useState(false);
  return (
    <DemoCol>
      <DemoRow>
        <AlertDialog
          cancelLabel="やめる"
          confirmLabel="削除する"
          description="「下書きメモ」を削除すると元に戻せません。"
          onConfirm={() => setDeleted(true)}
          onOpenChange={setOpen}
          open={open}
          title="下書きメモを削除しますか？"
          trigger={<Button variant="danger">削除を確認</Button>}
        />
        <Button
          onClick={() => {
            setDeleted(false);
            setOpen(false);
          }}
          variant="soft"
        >
          状態をリセット
        </Button>
      </DemoRow>
      <output style={READOUT_STYLE}>
        状態: {deleted ? "削除を実行しました" : "未実行"}（{open ? "確認中" : "閉"}）
      </output>
    </DemoCol>
  );
}

function AlertDialogUncontrolledDemo() {
  const [confirmed, setConfirmed] = useState(false);
  return (
    <DemoCol>
      <DemoRow>
        <AlertDialog
          description="この操作は取り消せません。"
          onConfirm={() => setConfirmed(true)}
          title="このファイルを削除しますか？"
          trigger={<Button variant="danger">ファイルを削除</Button>}
        />
      </DemoRow>
      <output style={READOUT_STYLE}>状態: {confirmed ? "削除を実行しました" : "未実行"}</output>
    </DemoCol>
  );
}

/* ---------- Drawer ---------- */

const DRAWER_CARDS = [
  {
    id: "guide-1",
    title: "粒立ちの基本",
    body: "余白と 1px の輪郭線、4〜8px の角丸が画面の密度を整えます。",
  },
  {
    id: "guide-2",
    title: "余白のリズム",
    body: "トークンのスペースを刻むと、要素のまとまりが自然に伝わります。",
  },
  {
    id: "guide-3",
    title: "動きの語彙",
    body: "すーっと、ぷるん、きゅぽんっ。5 つの語彙から必要な動きだけを選びます。",
  },
] as const;

function DrawerDeckDemo() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<-1 | 1>(1);
  const card = DRAWER_CARDS[index];

  if (!card) {
    return null;
  }

  function goPrev() {
    setDirection(-1);
    setIndex((current) => Math.max(0, current - 1));
  }

  function goNext() {
    setDirection(1);
    setIndex((current) => Math.min(DRAWER_CARDS.length - 1, current + 1));
  }

  return (
    <DemoCol>
      <DemoRow>
        <Drawer
          accent="seiji"
          bandCode="DR"
          deckDirection={direction}
          deckKey={card.id}
          deckPosition={`0${index + 1} / 0${DRAWER_CARDS.length}`}
          footer={
            <Button onClick={() => setOpen(false)} variant="soft">
              閉じる
            </Button>
          }
          onNext={index < DRAWER_CARDS.length - 1 ? goNext : undefined}
          onOpenChange={setOpen}
          onPrev={index > 0 ? goPrev : undefined}
          open={open}
          title={card.title}
          trigger={<Button variant="secondary">デッキドロワーを開く</Button>}
        >
          <p style={{ margin: 0, fontSize: "0.875rem", lineHeight: 1.8, color: "var(--i484-ink)" }}>
            {card.body}
          </p>
        </Drawer>
      </DemoRow>
      <output style={READOUT_STYLE}>
        開閉: {open ? "開" : "閉"} / カード {index + 1} / {DRAWER_CARDS.length}（←→ で移動）
      </output>
    </DemoCol>
  );
}

function DrawerSimpleDemo() {
  const [open, setOpen] = useState(false);
  return (
    <Drawer
      accent="ai"
      footer={
        <Button onClick={() => setOpen(false)} size="sm" variant="ghost">
          閉じる
        </Button>
      }
      onOpenChange={setOpen}
      open={open}
      title="お知らせ"
      trigger={<Button variant="soft">シンプルなドロワー</Button>}
    >
      <p style={BODY_TEXT_STYLE}>
        ローカルの accent を指定すると、バンドと背景の色味が青磁や藍に寄ります。
      </p>
    </Drawer>
  );
}

/* ---------- Popover ---------- */

function PopoverDemo() {
  const [open, setOpen] = useState(false);
  return (
    <DemoCol>
      <Popover
        align="start"
        onOpenChange={setOpen}
        open={open}
        side="bottom"
        title="絞り込み条件"
        trigger={<Button variant="secondary">ポップオーバーを開く</Button>}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 240 }}>
          <p
            style={{
              margin: 0,
              fontSize: "0.8125rem",
              lineHeight: 1.7,
              color: "var(--i484-muted)",
            }}
          >
            表示件数と並び順をここで切り替えられます。
          </p>
          <Button onClick={() => setOpen(false)} size="sm" variant="soft">
            適用する
          </Button>
        </div>
      </Popover>
      <output style={READOUT_STYLE}>開閉状態: {open ? "開" : "閉"}</output>
    </DemoCol>
  );
}

function PopoverUncontrolledDemo() {
  return (
    <Popover
      align="end"
      side="top"
      title="メモ"
      trigger={<Button variant="soft">上向きポップオーバー</Button>}
    >
      <p
        style={{
          margin: 0,
          maxWidth: 220,
          fontSize: "0.8125rem",
          lineHeight: 1.7,
          color: "var(--i484-muted)",
        }}
      >
        非制御のまま、side="top" と align="end" の配置を確認できます。
      </p>
    </Popover>
  );
}

/* ---------- Tooltip ---------- */

function TooltipDemo() {
  return (
    <DemoRow>
      <Tooltip content="クリップボードへコピー" shortcut="⌘C">
        <Button variant="soft">コピー</Button>
      </Tooltip>
      <Tooltip content="変更を保存" delay={320} shortcut="⌘S" side="bottom">
        <Button variant="primary">保存</Button>
      </Tooltip>
    </DemoRow>
  );
}

function TooltipControlledDemo() {
  const [open, setOpen] = useState(false);
  return (
    <DemoCol>
      <DemoRow>
        <Tooltip content="制御されたツールチップ" onOpenChange={setOpen} open={open} shortcut="⌘K">
          <Button variant="ghost">ホバー / フォーカス対象</Button>
        </Tooltip>
        <Button onClick={() => setOpen((value) => !value)} size="sm" variant="soft">
          {open ? "閉じる" : "開く"}
        </Button>
      </DemoRow>
      <output style={READOUT_STYLE}>開閉状態: {open ? "開" : "閉"}</output>
    </DemoCol>
  );
}

/* ---------- Toast ---------- */

function ToastTriggers() {
  const { dismissAll, toast } = useToast();
  return (
    <DemoRow>
      <Button
        onClick={() => toast({ message: "下書きを保存しました", tone: "success" })}
        variant="secondary"
      >
        成功トースト
      </Button>
      <Button
        onClick={() => toast({ message: "通信が不安定です", tone: "warning" })}
        variant="secondary"
      >
        警告トースト
      </Button>
      <Button
        onClick={() => toast({ message: "削除に失敗しました", tone: "danger" })}
        variant="secondary"
      >
        危険トースト
      </Button>
      <Button onClick={dismissAll} variant="ghost">
        すべて閉じる
      </Button>
    </DemoRow>
  );
}

function ToastStackDemo() {
  return (
    <div
      style={{ position: "relative", width: "100%", minHeight: 280, transform: "translateZ(0)" }}
    >
      <ToastProvider duration={3200} max={3}>
        <ToastTriggers />
      </ToastProvider>
    </div>
  );
}

function ToastBannerDemo() {
  const [message, setMessage] = useState<string | null>(null);
  return (
    <DemoCol>
      <DemoRow>
        <Button onClick={() => setMessage("レポートを書き出しました")} variant="secondary">
          バナーを表示
        </Button>
        <Button onClick={() => setMessage(null)} variant="ghost">
          バナーを閉じる
        </Button>
      </DemoRow>
      <ToastBanner accent="seiji" code="✓" message={message} />
      <output style={READOUT_STYLE}>表示状態: {message ?? "非表示"}</output>
    </DemoCol>
  );
}

/* ---------- CommandPalette ---------- */

const COMMAND_GROUPS = {
  create: "作成",
  view: "表示",
  settings: "設定",
  edit: "編集",
  organize: "整理",
} as const;

function CommandPaletteDemo() {
  const [open, setOpen] = useState(false);
  const [lastAction, setLastAction] = useState("未実行");
  const items: CommandItem[] = [
    {
      id: "new-document",
      label: "新規ドキュメント",
      description: "空のページを作成する",
      group: COMMAND_GROUPS.create,
      icon: <FileText aria-hidden="true" size={15} />,
      keywords: "new document 新規 作成",
      shortcut: "⌘N",
      onSelect: () => setLastAction("新規ドキュメント"),
    },
    {
      id: "show-list",
      label: "一覧を表示",
      description: "ドキュメントの一覧へ移動する",
      group: COMMAND_GROUPS.view,
      icon: <List aria-hidden="true" size={15} />,
      keywords: "list 一覧 移動",
      shortcut: "⌘L",
      onSelect: () => setLastAction("一覧を表示"),
    },
    {
      id: "preferences",
      label: "表示設定",
      description: "テーマと密度を調整する",
      group: COMMAND_GROUPS.settings,
      icon: <SlidersHorizontal aria-hidden="true" size={15} />,
      keywords: "settings preferences 設定 テーマ",
      shortcut: "⌘,",
      onSelect: () => setLastAction("表示設定"),
    },
    {
      id: "toggle-dark",
      label: "ダークモード切替",
      description: "ライトとダークを入れ替える",
      group: COMMAND_GROUPS.view,
      icon: <Moon aria-hidden="true" size={15} />,
      keywords: "dark theme ダーク テーマ",
      shortcut: "⇧⌘D",
      onSelect: () => setLastAction("ダークモード切替"),
    },
  ];
  return (
    <DemoCol>
      <DemoRow>
        <Button onClick={() => setOpen(true)} variant="secondary">
          コマンドパレットを開く
        </Button>
        <span style={READOUT_STYLE}>⌘K グローバルショートカットは無効化済み</span>
      </DemoRow>
      <output style={READOUT_STYLE}>選択: {lastAction}</output>
      <CommandPalette
        enableShortcut={false}
        items={items}
        onOpenChange={setOpen}
        open={open}
        placeholder="コマンドを検索..."
        recentIds={["new-document"]}
        showFooter
      />
    </DemoCol>
  );
}

function CommandPaletteCompactDemo() {
  const [open, setOpen] = useState(false);
  const [lastAction, setLastAction] = useState("未実行");
  const items: CommandItem[] = [
    {
      id: "copy",
      label: "コピー",
      group: COMMAND_GROUPS.edit,
      shortcut: "⌘C",
      onSelect: () => setLastAction("コピー"),
    },
    {
      id: "rename",
      label: "名前を変更",
      group: COMMAND_GROUPS.edit,
      shortcut: "F2",
      onSelect: () => setLastAction("名前を変更"),
    },
    {
      id: "archive",
      label: "アーカイブ",
      description: "一覧から隠す",
      group: COMMAND_GROUPS.organize,
      onSelect: () => setLastAction("アーカイブ"),
    },
  ];
  return (
    <DemoCol>
      <DemoRow>
        <Button onClick={() => setOpen(true)} variant="soft">
          フッターなしのパレットを開く
        </Button>
        <Button onClick={() => setLastAction("未実行")} size="sm" variant="ghost">
          選択をリセット
        </Button>
      </DemoRow>
      <output style={READOUT_STYLE}>選択: {lastAction}</output>
      <CommandPalette
        enableShortcut={false}
        items={items}
        onOpenChange={setOpen}
        open={open}
        placeholder="編集コマンドを検索..."
        showFooter={false}
      />
    </DemoCol>
  );
}

/* ---------- BottomSheet ---------- */

function BottomSheetDemo() {
  const [open, setOpen] = useState(false);
  return (
    <DemoCol>
      <BottomSheet
        closeAriaLabel="配信オプションを閉じる"
        onOpenChange={setOpen}
        open={open}
        title="配信オプション"
        trigger={<Button variant="secondary">ボトムシートを開く</Button>}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <p style={BODY_TEXT_STYLE}>
            ハンドルを下へスワイプ（72px 超）するか、閉じるボタン・Esc・背景タップで閉じられます。
          </p>
          <Button onClick={() => setOpen(false)} size="sm" variant="soft">
            閉じる
          </Button>
        </div>
      </BottomSheet>
      <output style={READOUT_STYLE}>状態: {open ? "開" : "閉"}</output>
    </DemoCol>
  );
}

function BottomSheetUncontrolledDemo() {
  return (
    <BottomSheet
      title="クイックメモ"
      trigger={<Button variant="soft">非制御のボトムシート</Button>}
    >
      <p style={BODY_TEXT_STYLE}>
        open を渡さない場合は内部状態で開閉します。フォーカスは Base UI Dialog
        がシート内に保持します。
      </p>
    </BottomSheet>
  );
}

/* ---------- ThumbSnapSheet ---------- */

function ThumbSnapSheetDemo() {
  const [open, setOpen] = useState(false);
  return (
    <DemoCol>
      <ThumbSnapSheet
        fullContent={
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <p style={BODY_TEXT_STYLE}>
              全画面デテントでのみ追加表示される詳細です。配送予定と注文番号を確認できます。
            </p>
            <Button onClick={() => setOpen(false)} size="sm" variant="soft">
              閉じる
            </Button>
          </div>
        }
        onOpenChange={setOpen}
        open={open}
        title="注文の詳細"
        trigger={<Button variant="secondary">スナップシートを開く</Button>}
      >
        <p style={BODY_TEXT_STYLE}>
          半開きでは概要だけを表示します。ハンドルを上へスワイプするか「全画面」ボタンで拡張できます。
        </p>
      </ThumbSnapSheet>
      <output style={READOUT_STYLE}>状態: {open ? "開" : "閉"}</output>
    </DemoCol>
  );
}

function ThumbSnapSheetUncontrolledDemo() {
  return (
    <ThumbSnapSheet
      fullContent={<p style={BODY_TEXT_STYLE}>全画面時に現れる追記事項です。</p>}
      title="注文履歴"
      trigger={<Button variant="soft">非制御のスナップシート</Button>}
    >
      <p style={BODY_TEXT_STYLE}>
        open を省略した非制御例です。閉じるとデテントは half に戻ります。
      </p>
    </ThumbSnapSheet>
  );
}

/* ---------- Tour ---------- */

const TOUR_STEPS: readonly TourStep[] = [
  {
    target: "#catalog-tour-filters",
    title: "1. 絞り込み",
    content: "ここで表示するカードの条件を切り替えます。",
    placement: "bottom",
  },
  {
    target: "#catalog-tour-search",
    title: "2. 検索",
    content: "キーワードで目的のカードを探せます。",
    placement: "bottom",
  },
  {
    target: "#catalog-tour-actions",
    title: "3. 一括操作",
    content: "選択したカードにまとめて操作を実行します。",
    placement: "top",
  },
];

function TourDemo() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(0);
  const [status, setStatus] = useState("未開始");
  const finishedRef = useRef(false);

  function start() {
    finishedRef.current = false;
    setCurrent(0);
    setStatus("進行中");
    setOpen(true);
  }

  function handleClose() {
    if (!finishedRef.current) {
      setStatus("中断");
    }
    finishedRef.current = false;
    setOpen(false);
  }

  function handleFinish() {
    finishedRef.current = true;
    setOpen(false);
    setStatus("完了");
  }

  return (
    <DemoCol>
      <DemoRow>
        <Button onClick={start} variant="secondary">
          ツアーを開始
        </Button>
        <Button
          onClick={() => {
            setOpen(false);
            setStatus("未開始");
          }}
          size="sm"
          variant="ghost"
        >
          リセット
        </Button>
        <output style={READOUT_STYLE}>
          状態: {status} / ステップ {current + 1} / {TOUR_STEPS.length}
        </output>
      </DemoRow>
      <DemoGrid>
        <div id="catalog-tour-filters" style={TOUR_CARD_STYLE}>
          <span style={TOUR_CARD_LABEL_STYLE}>FILTER</span>
          <strong>絞り込み</strong>
          <span style={{ color: "var(--i484-muted)" }}>条件でカードを切り替え</span>
        </div>
        <div id="catalog-tour-search" style={TOUR_CARD_STYLE}>
          <span style={TOUR_CARD_LABEL_STYLE}>SEARCH</span>
          <strong>検索</strong>
          <span style={{ color: "var(--i484-muted)" }}>キーワードで絞り込み</span>
        </div>
        <div id="catalog-tour-actions" style={TOUR_CARD_STYLE}>
          <span style={TOUR_CARD_LABEL_STYLE}>ACTION</span>
          <strong>一括操作</strong>
          <span style={{ color: "var(--i484-muted)" }}>選択へまとめて実行</span>
        </div>
      </DemoGrid>
      <Tour
        ariaLabel="カード操作ガイド"
        current={current}
        onClose={handleClose}
        onCurrentChange={setCurrent}
        onFinish={handleFinish}
        open={open}
        steps={TOUR_STEPS}
      />
    </DemoCol>
  );
}

function TourWelcomeDemo() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(0);
  return (
    <DemoCol>
      <DemoRow>
        <Button
          onClick={() => {
            setCurrent(0);
            setOpen(true);
          }}
          variant="soft"
        >
          中央配置ツアーを開始
        </Button>
        <Button onClick={() => setOpen(false)} size="sm" variant="ghost">
          閉じる
        </Button>
      </DemoRow>
      <div id="catalog-tour-welcome-card" style={TOUR_CARD_STYLE}>
        <span style={TOUR_CARD_LABEL_STYLE}>START</span>
        <strong>ようこそ</strong>
        <span style={{ color: "var(--i484-muted)" }}>ここがツアーの対象要素です</span>
      </div>
      <Tour
        ariaLabel="ようこそツアー"
        closeOnEscape={false}
        current={current}
        onClose={() => setOpen(false)}
        onCurrentChange={setCurrent}
        open={open}
        showSkip={false}
        steps={[
          {
            target: "#catalog-tour-welcome-card",
            title: "ようこそ",
            content:
              "showSkip={false} と closeOnEscape={false} の構成です。閉じるボタンで終了できます。",
            placement: "center",
          },
        ]}
      />
    </DemoCol>
  );
}

/* ---------- ImagePreview ---------- */

const GALLERY_IMAGES: readonly ImagePreviewItem[] = [
  {
    src: imgA,
    alt: "Button コンポーネントのモノクロ表示",
    caption: "01 — Button（モノクロ）",
  },
  {
    src: imgB,
    alt: "シグネチャーギャラリー",
    caption: "02 — シグネチャー",
  },
  {
    src: imgC,
    alt: "ダークテーマ × 黄蘗の Card 表示",
    caption: "03 — ダーク × 黄蘗",
  },
  {
    src: imgD,
    alt: "青磁を選択したテーマと色のページ",
    caption: "04 — テーマと色（青磁）",
  },
];

function ImagePreviewDemo() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  return (
    <DemoCol>
      <DemoRow>
        <ImagePreview
          ariaLabel="カタログ画像ギャラリー"
          images={GALLERY_IMAGES}
          index={index}
          onIndexChange={setIndex}
          onOpenChange={setOpen}
          open={open}
          trigger={<Button variant="secondary">ギャラリーを開く</Button>}
        />
      </DemoRow>
      <output style={READOUT_STYLE}>
        開閉: {open ? "開" : "閉"} / 表示画像: {index + 1} / {GALLERY_IMAGES.length}（←→ で移動）
      </output>
    </DemoCol>
  );
}

function ImagePreviewUncontrolledDemo() {
  return (
    <ImagePreview
      images={GALLERY_IMAGES}
      initialIndex={2}
      showThumbnails={false}
      trigger={<Button variant="soft">サムネイルなしで開く</Button>}
    />
  );
}

export const overlaysPages: CatalogPage[] = [
  {
    slug: "dialog",
    title: "Dialog",
    subtitle: "ダイアログ",
    group: "overlays",
    description:
      "Base UI Dialog を P3 のバンドヘッダー付きモーダルに仕上げた確認・設定用ダイアログ。トリガー、タイトル、説明、フッター、バンドコード、制御・非制御の開閉に対応します。",
    components: ["Dialog"],
    keywords: ["Dialog", "ダイアログ", "モーダル", "確認", "オーバーレイ"],
    examples: [
      {
        id: "controlled",
        title: "制御されたダイアログ",
        description:
          "trigger から開き、footer の操作で閉じます。開閉状態と保存結果を読み取り値に表示します。",
        code: `const [open, setOpen] = useState(false);
const [saved, setSaved] = useState(false);

<Dialog
  bandCode="DL"
  description="配信スケジュールと通知先を確認してから保存します。"
  footer={
    <>
      <Button onClick={() => setOpen(false)} variant="ghost">
        キャンセル
      </Button>
      <Button
        onClick={() => {
          setOpen(false);
          setSaved(true);
        }}
        variant="primary"
      >
        保存する
      </Button>
    </>
  }
  onOpenChange={setOpen}
  open={open}
  title="配信設定を保存"
  trigger={<Button variant="secondary">ダイアログを開く</Button>}
>
  <p>毎週月曜 9:00 に要約メールを配信します。</p>
</Dialog>`,
        render: () => <DialogDemo />,
      },
      {
        id: "uncontrolled",
        title: "非制御の最小構成",
        description: "open を渡さず、trigger と閉じるボタンだけで開閉します。",
        code: `<Dialog
  description="トリガーと本文だけの最小構成です。"
  title="お知らせ"
  trigger={<Button variant="soft">最小構成のダイアログ</Button>}
>
  <p>バンドコードの既定値は「DL」です。</p>
</Dialog>`,
        render: () => <DialogUncontrolledDemo />,
      },
    ],
    props: [
      {
        name: "open",
        type: "boolean",
        description: "制御された開閉状態。省略時は非制御になります。",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "開閉要求時（トリガー、閉じるボタン、Esc、背景クリック）に呼ばれます。",
      },
      {
        name: "trigger",
        type: "ReactElement",
        description: "Base UI の Trigger として描画されるトリガー要素。",
      },
      { name: "title", type: "string", description: "バンドに表示するタイトル（Base UI Title）。" },
      {
        name: "description",
        type: "string",
        description: "タイトル下に表示する説明文（Base UI Description）。",
      },
      { name: "children", type: "ReactNode", description: "ダイアログ本文。" },
      { name: "footer", type: "ReactNode", description: "下部に表示する操作フッター。" },
      {
        name: "bandCode",
        type: "string",
        defaultValue: '"DL"',
        description: "上部バンド左の 2 文字インデックスコード（装飾・aria-hidden）。",
      },
      {
        name: "deckDirection",
        type: "-1 | 1",
        description: "インターフェース上の共通フィールド。Dialog の現行実装では未使用です。",
      },
      {
        name: "deckKey",
        type: "string | number",
        description: "インターフェース上の共通フィールド。Dialog の現行実装では未使用です。",
      },
      { name: "className", type: "string", description: "ポップアップ要素に追加するクラス名。" },
    ],
    a11y: [
      "Base UI Dialog がフォーカスをポップアップ内に閉じ込め、閉じるとトリガーへフォーカスを戻します。",
      "タイトルは aria-labelledby、description は aria-describedby に関連付けられます。",
      "閉じるボタンは i18n の「閉じる」を aria-label に持ち、Esc と背景クリックでも閉じられます。",
      "フッターの操作は Button で提供し、破壊的操作は danger バリアントで示します。",
    ],
    notes: [
      "bandCode は 2 文字のインデックスコードで、aria-hidden の装飾セルに表示されます。",
      "deckDirection と deckKey は DialogProps に宣言されていますが、スライド遷移は Drawer 側でのみ実装されています。",
      "フッターに閉じる操作を置く場合は、制御 open の onOpenChange で状態を更新してください（Dialog 自体はフッターのボタンを閉じません）。",
    ],
    related: ["alert-dialog", "drawer", "popover", "bottom-sheet"],
  },
  {
    slug: "alert-dialog",
    title: "AlertDialog",
    subtitle: "確認ダイアログ",
    group: "overlays",
    description:
      "破壊的操作の前に使う Base UI AlertDialog ベースの確認ダイアログ。確認・キャンセルラベルを差し替えられ、onConfirm で実行、Esc やキャンセルで安全に閉じます。",
    components: ["AlertDialog"],
    keywords: ["AlertDialog", "確認", "削除", "破壊的", "モーダル"],
    examples: [
      {
        id: "controlled",
        title: "制御された削除確認",
        description:
          "confirmLabel / cancelLabel を差し替え、確認後に onConfirm で状態を更新します。",
        code: `const [open, setOpen] = useState(false);
const [deleted, setDeleted] = useState(false);

<AlertDialog
  cancelLabel="やめる"
  confirmLabel="削除する"
  description="「下書きメモ」を削除すると元に戻せません。"
  onConfirm={() => setDeleted(true)}
  onOpenChange={setOpen}
  open={open}
  title="下書きメモを削除しますか？"
  trigger={<Button variant="danger">削除を確認</Button>}
/>`,
        render: () => <AlertDialogDemo />,
      },
      {
        id: "defaults",
        title: "既定ラベルの非制御確認",
        description:
          "confirmLabel と cancelLabel を省略し、既定の「削除する」「キャンセル」を使います。",
        code: `const [confirmed, setConfirmed] = useState(false);

<AlertDialog
  description="この操作は取り消せません。"
  onConfirm={() => setConfirmed(true)}
  title="このファイルを削除しますか？"
  trigger={<Button variant="danger">ファイルを削除</Button>}
/>`,
        render: () => <AlertDialogUncontrolledDemo />,
      },
    ],
    props: [
      {
        name: "open",
        type: "boolean",
        description: "制御された開閉状態。省略時は非制御になります。",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "開閉要求時（トリガー、キャンセル、確認、Esc）に呼ばれます。",
      },
      {
        name: "trigger",
        type: "ReactElement",
        description: "AlertDialog.Trigger として描画されるトリガー要素。",
      },
      { name: "title", type: "string", description: "確認内容の見出し（Base UI Title）。" },
      {
        name: "description",
        type: "string",
        description: "影響を説明する本文（Base UI Description、必須）。",
      },
      {
        name: "confirmLabel",
        type: "string",
        defaultValue: '"削除する"',
        description: "danger ボタンのラベル。省略時は i18n の「削除する」。",
      },
      {
        name: "cancelLabel",
        type: "string",
        defaultValue: '"キャンセル"',
        description: "キャンセルボタンのラベル。省略時は i18n の「キャンセル」。",
      },
      {
        name: "onConfirm",
        type: "() => void",
        description: "確認ボタン押下時に呼ばれます。呼び出し後ダイアログは閉じます。",
      },
      { name: "className", type: "string", description: "ポップアップ要素に追加するクラス名。" },
    ],
    a11y: [
      "Base UI AlertDialog はモーダルとしてフォーカスを管理し、Esc とキャンセルで閉じたあとトリガーへフォーカスを戻します。",
      "title と description がそれぞれ Title / Description として関連付けられ、読み上げで確認内容が伝わります。",
      "確認ボタンは danger バリアントに data-i484-danger-solid を付けた明示的な操作、キャンセルは ghost の戻る操作です。",
      "破壊的操作の実行前に必ずこの確認を挟み、キャンセルをキーボードで選べる状態にしてください。",
    ],
    notes: [
      "確認ボタンは Base UI の Close で包まれているため、onConfirm のあとダイアログは自動的に閉じます。制御 open の場合は onOpenChange(false) も通知されます。",
      "確認・キャンセルラベルを省略した場合の既定値は、i18n の delete / cancel キーから解決されます。",
      "キャンセル側は ghost、確認側は danger で、危険な確定と安全な取り消しを視覚的に分けています。",
    ],
    related: ["dialog", "toast", "popover"],
  },
  {
    slug: "drawer",
    title: "Drawer",
    subtitle: "ドロワー",
    group: "overlays",
    description:
      "右端からすーっと現れる Base UI Dialog ベースのドロワー。デッキ用の前後キーとバンド位置カウンター、ローカルなアクセント指定、フッターに対応します。",
    components: ["Drawer"],
    keywords: ["Drawer", "ドロワー", "サイドパネル", "デッキ", "オーバーレイ"],
    examples: [
      {
        id: "deck",
        title: "デッキナビゲーション付きドロワー",
        description:
          "onPrev / onNext を渡すとバンドに前後ボタンが現れ、開いている間は ← / → キーでも移動できます。",
        code: `const [open, setOpen] = useState(false);
const [index, setIndex] = useState(0);
const [direction, setDirection] = useState<-1 | 1>(1);
const card = DRAWER_CARDS[index];
const goPrev = () => {
  setDirection(-1);
  setIndex((current) => Math.max(0, current - 1));
};
const goNext = () => {
  setDirection(1);
  setIndex((current) => Math.min(DRAWER_CARDS.length - 1, current + 1));
};

<Drawer
  accent="seiji"
  bandCode="DR"
  deckDirection={direction}
  deckKey={card.id}
  deckPosition="01 / 03"
  footer={<Button onClick={() => setOpen(false)} variant="soft">閉じる</Button>}
  onNext={index < DRAWER_CARDS.length - 1 ? goNext : undefined}
  onOpenChange={setOpen}
  onPrev={index > 0 ? goPrev : undefined}
  open={open}
  title={card.title}
  trigger={<Button variant="secondary">デッキドロワーを開く</Button>}
>
  <p>{card.body}</p>
</Drawer>`,
        render: () => <DrawerDeckDemo />,
      },
      {
        id: "accent",
        title: "ローカルアクセントのドロワー",
        description: "accent でバンドと背景の色味だけをローカルに寄せます。",
        code: `const [open, setOpen] = useState(false);

<Drawer
  accent="ai"
  footer={<Button onClick={() => setOpen(false)} size="sm" variant="ghost">閉じる</Button>}
  onOpenChange={setOpen}
  open={open}
  title="お知らせ"
  trigger={<Button variant="soft">シンプルなドロワー</Button>}
>
  <p>ローカルの accent がバンドと背景に適用されます。</p>
</Drawer>`,
        render: () => <DrawerSimpleDemo />,
      },
    ],
    props: [
      {
        name: "open",
        type: "boolean",
        description: "制御された開閉状態。省略時は内部状態で開閉します。",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "開閉が変わるとき（トリガー、閉じるボタン、Esc、背景クリック）に呼ばれます。",
      },
      {
        name: "trigger",
        type: "ReactElement",
        description: "Base UI Dialog の Trigger として描画される要素。",
      },
      { name: "title", type: "string", description: "バンドに表示するタイトル。" },
      { name: "children", type: "ReactNode", description: "ドロワー本文。" },
      { name: "footer", type: "ReactNode", description: "下部に表示する操作フッター。" },
      {
        name: "accent",
        type: "I484AccentId",
        description: "ドロワーのバンドと背景にローカル適用する和顔料アクセント。",
      },
      {
        name: "bandCode",
        type: "string",
        defaultValue: '"DR"',
        description: "上部バンド左の 2 文字インデックスコード。",
      },
      {
        name: "onPrev",
        type: "() => void",
        description:
          "前のカードへの移動ハンドラー。渡すと ← キーとバンドの前ボタンが有効になります。",
      },
      {
        name: "onNext",
        type: "() => void",
        description:
          "次のカードへの移動ハンドラー。渡すと → キーとバンドの次ボタンが有効になります。",
      },
      {
        name: "deckPosition",
        type: "string",
        description: 'バンドに表示するデッキ位置（例: "03 / 06"）。RollingValue で描画されます。',
      },
      {
        name: "deckKey",
        type: "string | number",
        description: "カードが変わったときにスライド遷移を再生するためのキー。",
      },
      {
        name: "deckDirection",
        type: "-1 | 1",
        defaultValue: "1",
        description: "deckKey 変更時のスライド方向（-1 が前、1 が次）。",
      },
      { name: "className", type: "string", description: "ポップアップ要素に追加するクラス名。" },
    ],
    a11y: [
      "Base UI Dialog をベースにしたモーダルで、フォーカスがドロワー内に保持され、閉じるとトリガーへ戻ります。",
      "開いている間は ArrowLeft / ArrowRight が onPrev / onNext に割り当てられ、入力要素（INPUT / TEXTAREA / SELECT）では発火しません。",
      "閉じるボタンは「閉じる」、前後ボタンは (←) / (→) を含む aria-label を持ちます。",
      "バンドコードは装飾セル（aria-hidden）で、deckPosition は読み取り可能なテキストとして表示されます。",
    ],
    notes: [
      "accent は data-i484-accent としてポップアップと背景にローカル適用され、テーマ全体のアクセントは変更しません。",
      "deckKey を渡すと本文が m.div で包まれ、deckDirection に従って 16px のスライドとフェードで切り替わります。",
      "矢印キー処理は window の capture リスナーで動作するため、ドロワーを閉じると自動的に解除されます。",
    ],
    related: ["dialog", "bottom-sheet", "thumb-snap-sheet"],
  },
  {
    slug: "popover",
    title: "Popover",
    subtitle: "ポップオーバー",
    group: "overlays",
    description:
      "Base UI Popover を P3 の細いヘッダーバンド付きパネルにしたポップオーバー。トリガー要素、タイトル、配置（side/align）、制御・非制御の開閉を提供します。",
    components: ["Popover"],
    keywords: ["Popover", "ポップオーバー", "フロート", "パネル", "フィルター"],
    examples: [
      {
        id: "controlled",
        title: "制御されたポップオーバー",
        description:
          "trigger に Button を渡し、side と align を指定します。開閉状態は親が管理し、内側のボタンで閉じられます。",
        code: `const [open, setOpen] = useState(false);

<Popover
  align="start"
  onOpenChange={setOpen}
  open={open}
  side="bottom"
  title="絞り込み条件"
  trigger={<Button variant="secondary">ポップオーバーを開く</Button>}
>
  <p>表示件数と並び順をここで切り替えられます。</p>
  <Button onClick={() => setOpen(false)} size="sm" variant="soft">
    適用する
  </Button>
</Popover>`,
        render: () => <PopoverDemo />,
      },
      {
        id: "uncontrolled",
        title: "非制御・上向き配置",
        description: 'open を省略して非制御で使い、side="top" と align="end" の配置を確認します。',
        code: `<Popover
  align="end"
  side="top"
  title="メモ"
  trigger={<Button variant="soft">上向きポップオーバー</Button>}
>
  <p>side="top" と align="end" の配置です。</p>
</Popover>`,
        render: () => <PopoverUncontrolledDemo />,
      },
    ],
    props: [
      {
        name: "trigger",
        type: "ReactElement",
        description: "Base UI Popover の Trigger として描画される要素（必須）。",
      },
      { name: "title", type: "string", description: "省略可能な細いヘッダーバンドのタイトル。" },
      { name: "children", type: "ReactNode", description: "ポップオーバーの本文。" },
      {
        name: "open",
        type: "boolean",
        description: "制御された開閉状態。省略時は非制御になります。",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        description: "非制御時の初期開閉状態。",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "開閉要求時（トリガー、外側クリック、Esc）に呼ばれます。",
      },
      {
        name: "side",
        type: '"top" | "bottom" | "left" | "right"',
        description: "トリガーに対する表示方向（sideOffset は 8px）。",
      },
      {
        name: "align",
        type: '"start" | "center" | "end"',
        description: "トリガーに沿った配置の揃え方。",
      },
      { name: "className", type: "string", description: "ポップアップ要素に追加するクラス名。" },
    ],
    a11y: [
      "Base UI Popover がトリガーに aria-expanded / aria-controls を付与し、開閉状態を支援技術へ伝えます。",
      "Esc と外側クリックで閉じ、フォーカスはトリガーへ戻ります。",
      "title を渡すと Base UI の Title としてポップアップに名前が付きます。",
      "side / align は視覚位置だけを決め、DOM 順序やフォーカス順は変えません。",
    ],
    notes: [
      "open を渡す制御モードでは onOpenChange で必ず状態を返し、defaultOpen とは併用しないでください。",
      "タイトルを省略するとヘッダーバンドは描画されず、本文だけのパネルになります。",
      "ポップアップは Base UI の Portal 経由で body に描画されます。",
    ],
    related: ["tooltip", "dialog", "menu"],
  },
  {
    slug: "tooltip",
    title: "Tooltip",
    subtitle: "ツールチップ",
    group: "overlays",
    description:
      "ホバーとキーボードフォーカスで補足を表示する Base UI Tooltip。コンテンツに加えてショートカット表記と表示遅延、配置方向を指定できます。",
    components: ["Tooltip"],
    keywords: ["Tooltip", "ツールチップ", "ヒント", "補足", "ショートカット"],
    examples: [
      {
        id: "basic",
        title: "ショートカット付きツールチップ",
        description:
          "content と shortcut を組み合わせ、delay と side で表示タイミングと位置を変えます。",
        code: `<Tooltip content="クリップボードへコピー" shortcut="⌘C">
  <Button variant="soft">コピー</Button>
</Tooltip>
<Tooltip content="変更を保存" delay={320} shortcut="⌘S" side="bottom">
  <Button variant="primary">保存</Button>
</Tooltip>`,
        render: () => <TooltipDemo />,
      },
      {
        id: "controlled",
        title: "制御されたツールチップ",
        description: "open と onOpenChange で開閉を制御し、外側のボタンからも開閉できます。",
        code: `const [open, setOpen] = useState(false);

<Tooltip
  content="制御されたツールチップ"
  onOpenChange={setOpen}
  open={open}
  shortcut="⌘K"
>
  <Button variant="ghost">ホバー / フォーカス対象</Button>
</Tooltip>
<Button onClick={() => setOpen((value) => !value)} size="sm" variant="soft">
  {open ? "閉じる" : "開く"}
</Button>`,
        render: () => <TooltipControlledDemo />,
      },
    ],
    props: [
      {
        name: "content",
        type: "ReactNode",
        description: "ツールチップに表示する補足内容（必須）。",
      },
      {
        name: "children",
        type: "ReactElement",
        description: "Base UI Tooltip の Trigger として描画される単一の要素。",
      },
      {
        name: "shortcut",
        type: "string",
        description: "内容の右にモノスペースで併記するショートカット表記。",
      },
      {
        name: "delay",
        type: "number",
        defaultValue: "240",
        description: "表示までの遅延（ミリ秒）。内部の Tooltip.Provider に渡されます。",
      },
      {
        name: "side",
        type: '"top" | "bottom" | "left" | "right"',
        description: "トリガーに対する表示方向（sideOffset は 8px）。",
      },
      {
        name: "open",
        type: "boolean",
        description: "制御された開閉状態。省略時は内部状態で開閉します。",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "ホバー・フォーカス・Esc による開閉要求時に呼ばれます。",
      },
      { name: "className", type: "string", description: "ツールチップ本体に追加するクラス名。" },
    ],
    a11y: [
      'ツールチップは role="tooltip" を持ち、開いている間はトリガーの aria-describedby に id が接続されます。',
      "ホバーだけでなくキーボードフォーカスでも表示され、Esc で閉じられます。",
      "補足情報の提示に限定し、ボタンやリンクの唯一のラベルとしてツールチップに頼らないでください。",
      "shortcut は視覚的な併記で、操作自体はトリガー側のボタンで実行できます。",
    ],
    notes: [
      "Tooltip は内部で Base UI の Tooltip.Provider を生成するため、delay はツールチップごとに設定されます。",
      "children には ref を受け取れる単一の要素を渡してください（Button など）。",
      "制御 open では onOpenChange を省略すると開閉状態が更新されません。",
    ],
    related: ["popover", "command-palette", "button"],
  },
  {
    slug: "toast",
    title: "Toast",
    subtitle: "トースト通知",
    group: "overlays",
    description:
      "画面右下に積み重なるミニバンド通知の ToastProvider / useToast と、単発表示の ToastBanner。tone と code で成功・警告・危険を伝え、自動消滅と手動クローズに対応します。",
    components: ["ToastProvider", "ToastBanner"],
    keywords: ["Toast", "トースト", "通知", "ToastProvider", "useToast", "ToastBanner"],
    examples: [
      {
        id: "provider",
        title: "ToastProvider と useToast",
        description:
          "ToastProvider 内のコンポーネントから useToast() を呼び、success / warning / danger のトーストを出します。",
        code: `function ToastTriggers() {
  const { dismissAll, toast } = useToast();
  return (
    <>
      <Button onClick={() => toast({ message: "下書きを保存しました", tone: "success" })}>
        成功トースト
      </Button>
      <Button onClick={() => toast({ message: "通信が不安定です", tone: "warning" })}>
        警告トースト
      </Button>
      <Button onClick={() => toast({ message: "削除に失敗しました", tone: "danger" })}>
        危険トースト
      </Button>
      <Button onClick={dismissAll} variant="ghost">
        すべて閉じる
      </Button>
    </>
  );
}

<ToastProvider duration={3200} max={3}>
  <ToastTriggers />
</ToastProvider>`,
        render: () => <ToastStackDemo />,
      },
      {
        id: "banner",
        title: "単発の ToastBanner",
        description: "message に文字列を渡すと表示し、null で非表示にします。",
        code: `const [message, setMessage] = useState<string | null>(null);

<ToastBanner accent="seiji" code="✓" message={message} />
<Button onClick={() => setMessage("レポートを書き出しました")} variant="secondary">
  バナーを表示
</Button>
<Button onClick={() => setMessage(null)} variant="ghost">
  バナーを閉じる
</Button>`,
        render: () => <ToastBannerDemo />,
      },
    ],
    props: [
      {
        name: "children",
        type: "ReactNode",
        description: "ToastProvider 配下に置くアプリケーション要素（useToast を使う範囲）。",
      },
      {
        name: "duration",
        type: "number",
        defaultValue: "3600",
        description: "ToastProvider の既定の自動消滅時間（ミリ秒）。0 以下で無効。",
      },
      {
        name: "max",
        type: "number",
        defaultValue: "4",
        description: "ToastProvider が同時に保持する最大件数。超過すると古いものから破棄します。",
      },
      {
        name: "message",
        type: "string | null",
        description: "ToastBanner に表示するメッセージ。null で非表示になります。",
      },
      {
        name: "code",
        type: "string",
        defaultValue: '"✓"',
        description: "ToastBanner の左セルに表示する 1 文字程度のコード。",
      },
      {
        name: "accent",
        type: "I484AccentId",
        description: "ToastBanner にローカル適用する和顔料アクセント。",
      },
      {
        name: "useToast().toast",
        type: "(input: ToastInput) => string",
        description:
          "トーストを追加して id を返します。input は message 必須で、tone / code / accent / duration を指定できます。",
      },
      {
        name: "useToast().dismiss / dismissAll",
        type: "(id: string) => void / () => void",
        description: "指定したトーストを閉じる、またはすべて閉じます。",
      },
    ],
    a11y: [
      'ToastProvider の通知一覧は aria-live="polite" の section で、通知が追加されると読み上げられます。',
      "tone は色だけでなく Check / Warning / XCircle / Info のアイコンでも区別され、各トーストの閉じるボタンは「通知を閉じる」の aria-label を持ちます。",
      'ToastBanner は output 要素に aria-live="polite" を持ち、装飾コードセルは aria-hidden です。',
      "通知は自動消滅しますが、useToast().toast に duration: 0 を渡すと手動で閉じるまで残せます。",
    ],
    notes: [
      "useToast は ToastProvider の外で呼ぶとエラーを投げます。通知を使う部分を必ず ToastProvider で包んでください。",
      'ToastInput では message が必須で、tone の既定値は "accent" です。duration を省略すると ToastProvider の duration が使われます。',
      "max を超えると古いトーストのタイマーを解除して破棄し、新しいトーストを残します。",
      "ToastBanner はタイマーを持たない単発表示で、親が message を null にすることで非表示になります。",
    ],
    related: ["alert-dialog", "dialog", "alert"],
  },
  {
    slug: "command-palette",
    title: "CommandPalette",
    subtitle: "コマンドパレット",
    group: "overlays",
    description:
      "⌘K / Ctrl+K で開くコマンドパレット。グループ・アイコン・ショートカット付きのコマンド候補を検索し、矢印キーと Enter で実行します。",
    components: ["CommandPalette"],
    keywords: ["CommandPalette", "コマンドパレット", "検索", "⌘K", "ショートカット"],
    examples: [
      {
        id: "controlled",
        title: "グループ・アイコン・ショートカット付き",
        description:
          "トリガーボタンから開き、selected なコマンドを読み取り値に表示します。カタログでは enableShortcut={false} でグローバル ⌘K を登録しません。",
        code: `const [open, setOpen] = useState(false);
const [lastAction, setLastAction] = useState("未実行");
const items: CommandItem[] = [
  {
    id: "new-document",
    label: "新規ドキュメント",
    description: "空のページを作成する",
    group: '作成',
    icon: <FileText aria-hidden="true" size={15} />,
    keywords: "new document 新規 作成",
    shortcut: "⌘N",
    onSelect: () => setLastAction("新規ドキュメント"),
  },
  {
    id: "show-list",
    label: "一覧を表示",
    group: '表示',
    icon: <List aria-hidden="true" size={15} />,
    shortcut: "⌘L",
    onSelect: () => setLastAction("一覧を表示"),
  },
];

<Button onClick={() => setOpen(true)} variant="secondary">
  コマンドパレットを開く
</Button>
<CommandPalette
  enableShortcut={false}
  items={items}
  onOpenChange={setOpen}
  open={open}
  placeholder="コマンドを検索..."
  recentIds={["new-document"]}
  showFooter
/>`,
        render: () => <CommandPaletteDemo />,
      },
      {
        id: "compact",
        title: "フッターなしのコンパクト表示",
        description:
          "showFooter={false} でキーガイドと件数を省略し、編集系コマンドだけを並べます。",
        code: `const [open, setOpen] = useState(false);

<CommandPalette
  enableShortcut={false}
  items={items}
  onOpenChange={setOpen}
  open={open}
  placeholder="編集コマンドを検索..."
  showFooter={false}
/>`,
        render: () => <CommandPaletteCompactDemo />,
      },
    ],
    props: [
      {
        name: "open",
        type: "boolean",
        description: "制御された開閉状態（必須）。",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "開閉要求時（候補選択、Esc、背景クリック、⌘K）に呼ばれます（必須）。",
      },
      {
        name: "items",
        type: "CommandItem[]",
        description:
          "コマンド候補の配列。id / label / onSelect が必須で、description / group / icon / keywords / shortcut を任意指定できます。",
      },
      {
        name: "enableShortcut",
        type: "boolean",
        defaultValue: "true",
        description:
          "⌘K / Ctrl+K のグローバルリスナーを登録するか。宿主側でショートカットを持つ場合は false にします。",
      },
      {
        name: "placeholder",
        type: "string",
        defaultValue: "コマンドを検索...",
        description: "検索入力のプレースホルダー（i18n 既定値）。",
      },
      {
        name: "recentIds",
        type: "readonly string[]",
        description: "検索語が空のときに「最近使用」グループとして先頭へ表示するコマンド ID。",
      },
      {
        name: "showFooter",
        type: "boolean",
        defaultValue: "true",
        description: "下部のキーボードガイドと件数カウンターを表示します。",
      },
    ],
    a11y: [
      "ポップアップは Base UI Dialog で、aria-label「コマンドパレット」を持ちます。",
      '検索入力は role="combobox"、aria-controls、aria-activedescendant、aria-expanded を持ち、候補リストは role="listbox"、各項目は role="option" と aria-selected を持ちます。',
      "ArrowUp / ArrowDown で候補を移動し、Enter で実行、Esc で閉じます。開くと検索入力へフォーカスします。",
      "一致しない場合は「一致するコマンドがありません」を表示し、候補が 0 件でも入力は操作できます。",
    ],
    notes: [
      "CommandItem の keywords にはラベル・説明・グループに加えて検索語を追加でき、部分一致でハイライトされます。",
      "recentIds は検索語が空のときだけ「最近使用」として先頭にまとめられ、重複は除かれます。",
      "このカタログでは enableShortcut={false} を指定し、カタログシェル自身の ⌘K 検索と競合しないようにしています。",
      "候補選択時は item.onSelect() を呼んだあと onOpenChange(false) が通知されます。",
    ],
    related: ["dialog", "tooltip", "menu", "popover"],
  },
  {
    slug: "bottom-sheet",
    title: "BottomSheet",
    subtitle: "ボトムシート",
    group: "overlays",
    description:
      "画面下から現れるモバイル向けボトムシート。Base UI Dialog のフォーカス管理とスワイプ・トゥ・ディスミス（下へ 72px 超）を備えます。",
    components: ["BottomSheet"],
    keywords: ["BottomSheet", "ボトムシート", "スワイプ", "モバイル", "シート"],
    examples: [
      {
        id: "controlled",
        title: "制御されたボトムシート",
        description:
          "trigger から開き、閉じるボタンまたはハンドルの下スワイプで閉じます。closeAriaLabel で閉じるボタンの名前を変えます。",
        code: `const [open, setOpen] = useState(false);

<BottomSheet
  closeAriaLabel="配信オプションを閉じる"
  onOpenChange={setOpen}
  open={open}
  title="配信オプション"
  trigger={<Button variant="secondary">ボトムシートを開く</Button>}
>
  <p>ハンドルを下へスワイプ（72px 超）するか、閉じるボタン・Esc・背景タップで閉じます。</p>
  <Button onClick={() => setOpen(false)} size="sm" variant="soft">
    閉じる
  </Button>
</BottomSheet>`,
        render: () => <BottomSheetDemo />,
      },
      {
        id: "uncontrolled",
        title: "非制御のボトムシート",
        description: "open を省略してトリガーだけで開閉する最小構成です。",
        code: `<BottomSheet
  title="クイックメモ"
  trigger={<Button variant="soft">非制御のボトムシート</Button>}
>
  <p>open を渡さない場合は内部状態で開閉します。</p>
</BottomSheet>`,
        render: () => <BottomSheetUncontrolledDemo />,
      },
    ],
    props: [
      { name: "title", type: "string", description: "シート見出し（Base UI Title）。" },
      { name: "children", type: "ReactNode", description: "シート本文。" },
      {
        name: "open",
        type: "boolean",
        description: "制御された開閉状態。省略時は内部状態で開閉します。",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "開閉が変わるとき（トリガー、閉じる、スワイプ、Esc、背景）に呼ばれます。",
      },
      {
        name: "trigger",
        type: "ReactElement",
        description: "Base UI Dialog の Trigger として描画される要素。",
      },
      {
        name: "closeAriaLabel",
        type: "string",
        defaultValue: "閉じる",
        description: "閉じるボタンの aria-label。省略時は i18n の「閉じる」。",
      },
    ],
    a11y: [
      "Base UI Dialog ベースのモーダルで、フォーカスはシート内に閉じ込められ、閉じるとトリガーへ戻ります。",
      "閉じるボタンは closeAriaLabel（既定は「閉じる」）を aria-label に持ち、Esc と背景クリックでも閉じられます。",
      "ドラッグハンドルはポインター操作用の領域で、装飾バーは aria-hidden です。キーボード操作は閉じるボタン / Esc を利用します。",
      "title は Base UI の Title としてシートに割り当てられます。",
    ],
    notes: [
      "ハンドル領域を下へ 72px 超ドラッグすると onOpenChange(false) が呼ばれます。ドラッグ中は translate3d を直接適用し、RAF で更新します。",
      "閉じるボタン・Esc・背景クリックは Base UI Dialog の標準動作をそのまま利用します。",
      "モバイルのセーフエリアとスワイプ時のテキスト選択防止はコンポーネント側の CSS で処理されます。",
    ],
    related: ["drawer", "thumb-snap-sheet", "dialog"],
  },
  {
    slug: "thumb-snap-sheet",
    title: "ThumbSnapSheet",
    subtitle: "スナップシート",
    group: "overlays",
    description:
      "ハンドル操作で half / full の 2 デテントを切り替えるスナップシート。上スワイプで全画面、下スワイプで半開き・閉じるに遷移し、full 時のみ fullContent を表示します。",
    components: ["ThumbSnapSheet"],
    keywords: ["ThumbSnapSheet", "スナップシート", "デテント", "ボトムシート", "スワイプ"],
    examples: [
      {
        id: "two-detent",
        title: "2 デテントのスナップシート",
        description:
          "ハンドルを上へスワイプするか「全画面」ボタンで full に伸ばすと、fullContent の追記が現れます。",
        code: `const [open, setOpen] = useState(false);

<ThumbSnapSheet
  fullContent={
    <>
      <p>全画面デテントでのみ追加表示される詳細です。</p>
      <Button onClick={() => setOpen(false)} size="sm" variant="soft">
        閉じる
      </Button>
    </>
  }
  onOpenChange={setOpen}
  open={open}
  title="注文の詳細"
  trigger={<Button variant="secondary">スナップシートを開く</Button>}
>
  <p>半開きでは概要だけを表示します。</p>
</ThumbSnapSheet>`,
        render: () => <ThumbSnapSheetDemo />,
      },
      {
        id: "uncontrolled",
        title: "非制御のスナップシート",
        description: "open を省略した非制御例。閉じるとデテントは自動的に half へ戻ります。",
        code: `<ThumbSnapSheet
  fullContent={<p>全画面時に現れる追記事項です。</p>}
  title="注文履歴"
  trigger={<Button variant="soft">非制御のスナップシート</Button>}
>
  <p>open を省略した非制御例です。</p>
</ThumbSnapSheet>`,
        render: () => <ThumbSnapSheetUncontrolledDemo />,
      },
    ],
    props: [
      { name: "title", type: "string", description: "シート見出し（Base UI Title）。" },
      {
        name: "children",
        type: "ReactNode",
        description: "half / full の両方で表示する基本本文。",
      },
      {
        name: "fullContent",
        type: "ReactNode",
        description: "full デテントのときだけ本文末尾に追加表示する内容。",
      },
      {
        name: "open",
        type: "boolean",
        description: "制御された開閉状態。省略時は内部状態で開閉します。",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "開閉が変わるとき（トリガー、閉じる、スワイプ、Esc、背景）に呼ばれます。",
      },
      {
        name: "trigger",
        type: "ReactElement",
        description: "Base UI Dialog の Trigger として描画される要素。",
      },
    ],
    a11y: [
      "Base UI Dialog ベースのモーダルで、フォーカスはシート内に保持され、Esc と背景クリックで閉じられます。",
      "ヘッダーの「全画面」「半開き」ボタンでデテントを切り替えられるため、ドラッグなしでもキーボード操作できます。",
      "閉じるボタンは i18n の「閉じる」を aria-label に持ち、ハンドルバーは aria-hidden です。",
      "フルスクリーン時の追記 fullContent は full のときだけ DOM に現れます。",
    ],
    notes: [
      "デテントはコンポーネント内部の状態（half / full）で、detent という props は存在しません。閉じると half にリセットされます。",
      "ドラッグしきい値は上へ 60px 超で full、下へ 90px 超で full から half、half から閉じる、です。",
      "ヘッダーの切り替えボタンの文言は i18n の「全画面」「半開き」キーから取得されます。",
      "SnapDetent 型はエクスポートされていますが、現行の props では外部から指定しません。",
    ],
    related: ["bottom-sheet", "drawer", "dialog"],
  },
  {
    slug: "tour",
    title: "Tour",
    subtitle: "ガイドツアー",
    group: "overlays",
    description:
      "セレクターで指定した対象要素にカードとハイライトを重ねるガイドツアー。手順ごとの配置、前後キー、Esc・スキップ・完了、フォーカス復帰に対応します。",
    components: ["Tour"],
    keywords: ["Tour", "ツアー", "オンボーディング", "ガイド", "ステップ"],
    examples: [
      {
        id: "anchored",
        title: "対象要素に固定された 3 ステップツアー",
        description:
          "プレビュー内のカードに一意な id を付け、ステップの target から document.querySelector で解決します。完了と中断で状態を出し分けます。",
        code: `const [open, setOpen] = useState(false);
const [current, setCurrent] = useState(0);
const steps: TourStep[] = [
  {
    target: "#catalog-tour-filters",
    title: "1. 絞り込み",
    content: "ここで表示するカードの条件を切り替えます。",
    placement: "bottom",
  },
  {
    target: "#catalog-tour-search",
    title: "2. 検索",
    content: "キーワードで目的のカードを探せます。",
    placement: "bottom",
  },
  {
    target: "#catalog-tour-actions",
    title: "3. 一括操作",
    content: "選択したカードにまとめて操作を実行します。",
    placement: "top",
  },
];

<div id="catalog-tour-filters">…</div>
<div id="catalog-tour-search">…</div>
<div id="catalog-tour-actions">…</div>
<Tour
  ariaLabel="カード操作ガイド"
  current={current}
  onClose={handleClose}
  onCurrentChange={setCurrent}
  onFinish={handleFinish}
  open={open}
  steps={steps}
/>`,
        render: () => <TourDemo />,
      },
      {
        id: "centered",
        title: "中央配置と Esc / スキップ無効",
        description:
          'placement="center" でカードを画面中央に置き、closeOnEscape={false} と showSkip={false} を指定します。',
        code: `<Tour
  ariaLabel="ようこそツアー"
  closeOnEscape={false}
  current={current}
  onClose={() => setOpen(false)}
  onCurrentChange={setCurrent}
  open={open}
  showSkip={false}
  steps={[
    {
      target: "#catalog-tour-welcome-card",
      title: "ようこそ",
      content: "閉じるボタンで終了できます。",
      placement: "center",
    },
  ]}
/>`,
        render: () => <TourWelcomeDemo />,
      },
    ],
    props: [
      {
        name: "steps",
        type: "readonly TourStep[]",
        description:
          "手順の配列。各 TourStep は target（CSS セレクター）、title、content、任意の placement を持ちます。",
      },
      { name: "open", type: "boolean", description: "ツアーの表示状態（必須）。" },
      {
        name: "current",
        type: "number",
        description: "制御された現在のステップ番号。省略時は内部状態で進みます。",
      },
      {
        name: "defaultCurrent",
        type: "number",
        description: "非制御時の開始ステップ番号。範囲外はクランプされます。",
      },
      {
        name: "onCurrentChange",
        type: "(index: number) => void",
        description: "ステップ移動時に新しいインデックスで呼ばれます。",
      },
      {
        name: "onClose",
        type: "() => void",
        description: "閉じるボタン、スキップ、Esc、完了後に呼ばれます。",
      },
      {
        name: "onFinish",
        type: "() => void",
        description: "最終ステップの「完了」で onClose より先に呼ばれます。",
      },
      {
        name: "closeOnEscape",
        type: "boolean",
        defaultValue: "true",
        description: "Esc キーでツアーを閉じるか。",
      },
      {
        name: "showSkip",
        type: "boolean",
        defaultValue: "true",
        description: "「スキップ」ボタンを表示するか。",
      },
      {
        name: "ariaLabel",
        type: "string",
        description:
          "ダイアログカードのアクセシブル名。未指定時は見出しに aria-labelledby で関連付けます。",
      },
      { name: "className", type: "string", description: "カード要素に追加するクラス名。" },
    ],
    a11y: [
      'カードは role="dialog" aria-modal="false" で、本文に aria-describedby が付きます。ariaLabel 未指定時は見出しに aria-labelledby、指定時は aria-label がアクセシブル名になります。',
      "開くとカードへフォーカスし、閉じると直前にフォーカスしていた要素へ戻します。",
      "ArrowLeft / ArrowRight でステップを移動し、Esc で閉じます（closeOnEscape=false で無効化）。入力要素や contenteditable では矢印キー処理を行いません。",
      "進捗は「1 / 3」形式のテキストで示され、前へ・次へ・完了・スキップ・閉じるはすべてボタンです。",
    ],
    notes: [
      "target は document.querySelector に渡す CSS セレクターです。不正なセレクターは例外を握りつぶして対象なしとして扱います。",
      "対象要素は resize / scroll のたびに再計測してカード位置とハイライトを更新します。対象が見つからない場合は画面中央にフォールバックします。",
      'ステップの placement は未指定時に "bottom" になります。スクロールロックやモーダル背景は持たない非モーダルなオーバーレイです。',
      "onFinish は onClose の直前に呼ばれるため、完了と中断を区別するにはフラグか専用状態を併用してください。",
      "対象要素の id はページ内で一意にし、複数ツアーを同時に開かないでください。",
    ],
    related: ["popover", "dialog", "steps"],
  },
  {
    slug: "image-preview",
    title: "ImagePreview",
    subtitle: "画像プレビュー",
    group: "overlays",
    description:
      "Base UI Dialog で画像を大きく表示するギャラリーライトボックス。キャプション、サムネイル、矢印キーでのループ移動、画像 URL の安全なフィルタリングを備えます。",
    components: ["ImagePreview"],
    keywords: ["ImagePreview", "画像", "ライトボックス", "ギャラリー", "プレビュー"],
    examples: [
      {
        id: "controlled",
        title: "制御されたギャラリー",
        description:
          "open / index を制御し、キャプションとサムネイル付きでカタログ画像を表示します。左右矢印キーでも移動できます。",
        code: `import imgA from "../../../docs/assets/01-components-light.webp";
import imgB from "../../../docs/assets/02-motion-catalog.webp";

const images: ImagePreviewItem[] = [
  { src: imgA, alt: "Button コンポーネントのモノクロ表示", caption: "01 — Button" },
  { src: imgB, alt: "シグネチャーギャラリー", caption: "02 — シグネチャー" },
];

const [open, setOpen] = useState(false);
const [index, setIndex] = useState(0);

<ImagePreview
  ariaLabel="カタログ画像ギャラリー"
  images={images}
  index={index}
  onIndexChange={setIndex}
  onOpenChange={setOpen}
  open={open}
  trigger={<Button variant="secondary">ギャラリーを開く</Button>}
/>`,
        render: () => <ImagePreviewDemo />,
      },
      {
        id: "uncontrolled",
        title: "非制御・サムネイルなし",
        description:
          "open と index を省略し、initialIndex={2} から始めて showThumbnails={false} にします。",
        code: `<ImagePreview
  images={images}
  initialIndex={2}
  showThumbnails={false}
  trigger={<Button variant="soft">サムネイルなしで開く</Button>}
/>`,
        render: () => <ImagePreviewUncontrolledDemo />,
      },
    ],
    props: [
      {
        name: "images",
        type: "readonly ImagePreviewItem[]",
        description: "画像配列。各項目は src と alt が必須で、caption を任意指定できます。",
      },
      {
        name: "trigger",
        type: "ReactElement",
        description: "Base UI Dialog の Trigger として描画される要素。",
      },
      {
        name: "open",
        type: "boolean",
        description: "制御された開閉状態。省略時は defaultOpen を使う非制御になります。",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        defaultValue: "false",
        description: "非制御時の初期開閉状態。",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description:
          "ダイアログの開閉が変わるとき（トリガー、閉じる、Esc、背景）に呼ばれます。画像の移動では呼ばれません。",
      },
      {
        name: "index",
        type: "number",
        description: "制御された表示画像のインデックス。省略時は内部状態を使用します。",
      },
      {
        name: "initialIndex",
        type: "number",
        defaultValue: "0",
        description: "非制御時の開始インデックス。範囲外はクランプされます。",
      },
      {
        name: "onIndexChange",
        type: "(index: number) => void",
        description:
          "前後移動・サムネイル選択で表示画像のインデックスが変わったときにのみ呼ばれます。",
      },
      {
        name: "showThumbnails",
        type: "boolean",
        description: "下部のサムネイル列を表示するか。省略時は画像が 2 枚以上のときに表示します。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: "画像プレビュー",
        description: "ダイアログのアクセシブル名（i18n 既定値）。",
      },
      { name: "className", type: "string", description: "ポップアップ要素に追加するクラス名。" },
    ],
    a11y: [
      "Base UI Dialog のポップアップに ariaLabel（既定「画像プレビュー」）が付き、フォーカスはダイアログ内に保持されます。",
      '閉じる・前の画像・次の画像の各ボタンに aria-label があり、画像の alt は必須です。装飾サムネイルは alt="" aria-hidden です。',
      "左右矢印キーで前後に移動し（ArrowRight=次 / ArrowLeft=前）、入力要素や contenteditable では処理しません。RTL ではキー方向はそのままに前後アイコンのみ入れ替えます。",
      "上部に「{current} / {total}」のカウンター、サムネイルに aria-current と「画像 N を表示」の aria-label があります。",
    ],
    notes: [
      "src は sanitizeImageSrc で検証され、http(s) / blob / 相対パス / 安全なラスター画像 data URL だけが残ります。javascript: や SVG の data URL などは除外されます。",
      "不正な src の項目は描画前に取り除かれ、有効な画像が 0 枚の場合は何も描画されません。",
      "index を制御する場合は onIndexChange で状態を更新してください。省略時は initialIndex を起点に内部状態でループします。",
      "前後移動は端で折り返します（最後の次は先頭）。",
    ],
    related: ["dialog", "carousel", "card"],
  },
];
