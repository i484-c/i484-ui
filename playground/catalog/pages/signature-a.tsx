import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";

import { Button } from "../../../src/components/button.tsx";
import {
  ConfirmSwapButton,
  DetentSlider,
  HoldConfirmButton,
  KineticCounter,
  KyuponReaction,
  PororonRating,
  StatusPill,
} from "../../../src/components/signature-controls.tsx";
import type { StatusPillTone } from "../../../src/components/signature-controls.tsx";
import { ElasticOtpInput, UndoToastGrain } from "../../../src/components/signature-phase-b.tsx";
import { PororonStack } from "../../../src/components/signature-surfaces.tsx";
import type { CatalogPage } from "../types.ts";
import { DemoCol, DemoRow } from "../ui.tsx";

const READOUT_STYLE: CSSProperties = {
  fontSize: "0.75rem",
  color: "var(--i484-muted)",
};

const HINT_STYLE: CSSProperties = {
  maxWidth: "64ch",
  fontSize: "0.75rem",
  lineHeight: 1.7,
  color: "var(--i484-muted)",
};

const CHIP_STYLE: CSSProperties = {
  padding: "6px 10px",
  fontSize: "0.8125rem",
  color: "var(--i484-ink)",
  background: "var(--i484-grain)",
  border: "1px solid var(--i484-grain-outline)",
  borderRadius: "var(--i484-radius-control)",
  boxShadow: "var(--i484-control-shadow)",
};

const STATUS_TONES: readonly StatusPillTone[] = ["idle", "active", "done", "error"];

const STATUS_TONE_LABELS: Record<StatusPillTone, string> = {
  idle: "待機中",
  active: "処理中",
  done: "完了",
  error: "エラー",
};

/* -------------------------------------------------------------------------- */
/* HoldConfirmButton demos                                                    */
/* -------------------------------------------------------------------------- */

function HoldConfirmDemo() {
  const [confirmed, setConfirmed] = useState(0);

  return (
    <DemoCol>
      <DemoRow>
        <HoldConfirmButton
          confirmedLabel="削除を確定"
          holdingLabel="そのまま長押し..."
          holdMs={800}
          idleLabel="長押しで削除"
          onConfirm={() => setConfirmed((count) => count + 1)}
          tone="danger"
        />
        <span aria-live="polite" style={READOUT_STYLE}>
          確定回数: {confirmed}
        </span>
      </DemoRow>
      <span style={HINT_STYLE}>
        ボタンを押したまま 800ms 保持すると確定します。指を離すとキャンセルされ、確定後は約 1.3
        秒で待機状態へ戻ります。
      </span>
    </DemoCol>
  );
}

function HoldConfirmShortDemo() {
  const [log, setLog] = useState("まだ確定していません");

  return (
    <DemoCol>
      <DemoRow>
        <HoldConfirmButton
          holdMs={400}
          idleLabel="400ms で確定"
          onConfirm={() => setLog("holdMs=400 で確定しました")}
        />
        <HoldConfirmButton
          disabled
          holdMs={400}
          idleLabel="無効な長押しボタン"
          onConfirm={() => setLog("無効時は呼ばれません")}
        />
        <span aria-live="polite" style={READOUT_STYLE}>
          {log}
        </span>
      </DemoRow>
      <span style={HINT_STYLE}>
        holdMs を短くすると保持時間を調整できます。disabled
        の間はポインター・キーボードのどちらからも 確定できません。
      </span>
    </DemoCol>
  );
}

/* -------------------------------------------------------------------------- */
/* ConfirmSwapButton demos                                                    */
/* -------------------------------------------------------------------------- */

function ConfirmSwapDemo() {
  const [log, setLog] = useState("待機中");

  return (
    <DemoCol>
      <DemoRow>
        <ConfirmSwapButton
          autoResetMs={4000}
          cancelAriaLabel="削除をキャンセル"
          confirmLabel="本当に削除する"
          idleLabel="アカウントを削除"
          onConfirm={() => setLog("削除を実行しました")}
        />
        <span aria-live="polite" style={READOUT_STYLE}>
          {log}
        </span>
      </DemoRow>
      <span style={HINT_STYLE}>
        1 回目のクリックで確認状態になり、4 秒以内に 2 回目を押すと確定します。×
        ボタンを押すと待機状態へ戻ります。
      </span>
    </DemoCol>
  );
}

function ConfirmSwapAutoResetDemo() {
  const [log, setLog] = useState("待機中");

  return (
    <DemoCol>
      <DemoRow>
        <ConfirmSwapButton
          autoResetMs={1800}
          confirmLabel="送信を確定"
          idleLabel="送信する"
          onConfirm={() => setLog("送信しました")}
        />
        <span aria-live="polite" style={READOUT_STYLE}>
          {log}
        </span>
      </DemoRow>
      <span style={HINT_STYLE}>
        autoResetMs=1800 の例です。1 回目から 1.8 秒経つと自動的に待機状態へ戻り、onConfirm
        は呼ばれません。
      </span>
    </DemoCol>
  );
}

/* -------------------------------------------------------------------------- */
/* StatusPill demos                                                           */
/* -------------------------------------------------------------------------- */

function StatusPillToneDemo() {
  const [tone, setTone] = useState<StatusPillTone>("active");
  const [detail, setDetail] = useState(true);

  return (
    <DemoCol>
      <DemoRow>
        <StatusPill
          detail={detail ? "3 / 12 件を処理" : undefined}
          label={STATUS_TONE_LABELS[tone]}
          tone={tone}
        />
        <span aria-live="polite" style={READOUT_STYLE}>
          tone: {tone} / detail: {detail ? "あり" : "なし"}
        </span>
      </DemoRow>
      <DemoRow>
        {STATUS_TONES.map((item) => (
          <Button
            key={item}
            onClick={() => setTone(item)}
            size="sm"
            variant={item === tone ? "primary" : "secondary"}
          >
            {STATUS_TONE_LABELS[item]}
          </Button>
        ))}
        <Button onClick={() => setDetail((value) => !value)} size="sm" variant="soft">
          {detail ? "詳細を隠す" : "詳細を表示"}
        </Button>
      </DemoRow>
      <span style={HINT_STYLE}>
        tone を切り替えると dot の色と完了時のアニメーションが変わります。idle では detail
        を渡しても展開されません。
      </span>
    </DemoCol>
  );
}

/* -------------------------------------------------------------------------- */
/* PororonStack demos                                                         */
/* -------------------------------------------------------------------------- */

function PororonStackItemsDemo() {
  const [items, setItems] = useState(["粒 1", "粒 2", "粒 3"]);
  const [triggerKey, setTriggerKey] = useState(0);
  const [direction, setDirection] = useState<"row" | "column">("row");

  return (
    <DemoCol>
      <PororonStack direction={direction} triggerKey={triggerKey}>
        {items.map((item) => (
          <span key={item} style={CHIP_STYLE}>
            {item}
          </span>
        ))}
      </PororonStack>
      <DemoRow>
        <Button
          disabled={items.length >= 8}
          onClick={() => setItems((prev) => [...prev, `粒 ${prev.length + 1}`])}
          size="sm"
          variant="secondary"
        >
          追加
        </Button>
        <Button
          disabled={items.length === 0}
          onClick={() => setItems((prev) => prev.slice(0, -1))}
          size="sm"
          variant="soft"
        >
          末尾を削除
        </Button>
        <Button onClick={() => setTriggerKey((value) => value + 1)} size="sm" variant="secondary">
          カスケードを再生
        </Button>
        <Button
          onClick={() => setDirection((value) => (value === "row" ? "column" : "row"))}
          size="sm"
          variant="soft"
        >
          向き: {direction}
        </Button>
        <span aria-live="polite" style={READOUT_STYLE}>
          {items.length} 件 / triggerKey: {triggerKey}
        </span>
      </DemoRow>
      <span style={HINT_STYLE}>
        要素を追加すると新しい粒が時間差で入り、triggerKey
        を変えると全体がもう一度「ポロロン」と並びます。方向は row / column を切り替えられます。
      </span>
    </DemoCol>
  );
}

export function PororonStackGalleryDemo(): ReactNode {
  const [items, setItems] = useState(["粒 1", "粒 2", "粒 3"]);
  const [triggerKey, setTriggerKey] = useState(0);

  function addOrReset() {
    setItems((prev) =>
      prev.length >= 5 ? ["粒 1", "粒 2", "粒 3"] : [...prev, `粒 ${prev.length + 1}`],
    );
    setTriggerKey((value) => value + 1);
  }

  return (
    <DemoCol style={{ width: "100%", maxWidth: 240, gap: 8 }}>
      <PororonStack triggerKey={triggerKey}>
        {items.map((item) => (
          <span key={item} style={CHIP_STYLE}>
            {item}
          </span>
        ))}
      </PororonStack>
      <DemoRow style={{ gap: 8 }}>
        <Button onClick={addOrReset} size="sm" variant="secondary">
          {items.length >= 5 ? "最初から" : "追加"}
        </Button>
        <Button onClick={() => setTriggerKey((value) => value + 1)} size="sm" variant="soft">
          再生
        </Button>
      </DemoRow>
    </DemoCol>
  );
}

function PororonStackDroppingDemo() {
  const [dropping, setDropping] = useState(false);
  const [triggerKey, setTriggerKey] = useState(0);

  function replay(nextDropping: boolean) {
    setDropping(nextDropping);
    setTriggerKey((value) => value + 1);
  }

  return (
    <DemoCol>
      <PororonStack direction="column" dropping={dropping} triggerKey={triggerKey}>
        {["下向きポロロン 1", "下向きポロロン 2", "下向きポロロン 3"].map((item) => (
          <span key={item} style={CHIP_STYLE}>
            {item}
          </span>
        ))}
      </PororonStack>
      <DemoRow>
        <Button onClick={() => replay(false)} size="sm" variant="secondary">
          下向きに入る
        </Button>
        <Button onClick={() => replay(true)} size="sm" variant="soft">
          下へこぼれる
        </Button>
        <Button onClick={() => setTriggerKey((value) => value + 1)} size="sm" variant="soft">
          同じ状態で再生
        </Button>
        <span aria-live="polite" style={READOUT_STYLE}>
          dropping: {String(dropping)} / triggerKey: {triggerKey}
        </span>
      </DemoRow>
      <span style={HINT_STYLE}>
        dropping=true
        では逆順（添字の大きい粒から）に下へ抜ける退場アニメーションになります。要素自体は
        削除されず、透過したまま残ります。
      </span>
    </DemoCol>
  );
}

/* -------------------------------------------------------------------------- */
/* KyuponReaction demos                                                       */
/* -------------------------------------------------------------------------- */

function KyuponReactionDemo() {
  const [active, setActive] = useState(false);
  const [count, setCount] = useState(24);

  return (
    <DemoCol>
      <DemoRow>
        <KyuponReaction
          active={active}
          count={count}
          label="いいね"
          onActiveChange={(next) => {
            setActive(next);
            setCount((value) => value + (next ? 1 : -1));
          }}
        />
        <span aria-live="polite" style={READOUT_STYLE}>
          {active ? "アクティブ" : "未選択"} / カウント {count}
        </span>
      </DemoRow>
      <span style={HINT_STYLE}>
        押すと「きゅぽんっ」と弾み、4 粒のスパークが散ります。選択を解除するとカウントが 1
        減ります。
      </span>
    </DemoCol>
  );
}

function KyuponReactionCustomDemo() {
  const [active, setActive] = useState(false);
  const [log, setLog] = useState("未操作");

  return (
    <DemoCol>
      <DemoRow>
        <KyuponReaction
          active={active}
          count={active ? 128 : 127}
          icon={<span aria-hidden="true">★</span>}
          label="お気に入りに追加"
          onActiveChange={(next) => {
            setActive(next);
            setLog(next ? "お気に入りに追加しました" : "お気に入りを解除しました");
          }}
        />
        <KyuponReaction
          defaultActive
          label="ブックマーク"
          onActiveChange={(next) => setLog(next ? "ブックマーク済み" : "ブックマーク解除")}
        />
        <span aria-live="polite" style={READOUT_STYLE}>
          {log}
        </span>
      </DemoRow>
      <span style={HINT_STYLE}>
        icon を差し替えると絵柄を変更できます。active を渡さない場合は defaultActive
        を初期値として内部で状態を切り替えます。
      </span>
    </DemoCol>
  );
}

/* -------------------------------------------------------------------------- */
/* PororonRating demos                                                        */
/* -------------------------------------------------------------------------- */

function PororonRatingDemo() {
  const [value, setValue] = useState(3);

  return (
    <DemoCol>
      <DemoRow>
        <PororonRating ariaLabel="満足度" max={5} onValueChange={setValue} value={value} />
        <span aria-live="polite" style={READOUT_STYLE}>
          value: {value} / 5
        </span>
        <Button onClick={() => setValue(0)} size="sm" variant="soft">
          0 にリセット
        </Button>
      </DemoRow>
      <span style={HINT_STYLE}>
        星を押すと選んだ星まで「ポロロン」と点灯します。点灯済みの同じ星をもう一度押すと 0
        に戻ります。
      </span>
    </DemoCol>
  );
}

function PororonRatingMaxDemo() {
  const [value, setValue] = useState(2);

  return (
    <DemoCol>
      <DemoRow>
        <PororonRating ariaLabel="7 段階の評価" max={7} onValueChange={setValue} value={value} />
        <span aria-live="polite" style={READOUT_STYLE}>
          value: {value} / 7
        </span>
      </DemoRow>
      <span style={HINT_STYLE}>
        max を 7 にすると星が 7 個並び、各ボタンの aria-label も「1 / 7」〜「7 / 7」になります。
      </span>
    </DemoCol>
  );
}

/* -------------------------------------------------------------------------- */
/* DetentSlider demos                                                         */
/* -------------------------------------------------------------------------- */

function DetentSliderDemo() {
  const [value, setValue] = useState(50);

  return (
    <DemoCol>
      <DetentSlider
        label="音量"
        max={100}
        min={0}
        onValueChange={setValue}
        step={25}
        unit="%"
        value={value}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        value: {value}% / step: 25
      </span>
      <span style={HINT_STYLE}>
        矢印キーで ±25 ずつ移動（RTL では増減方向が反転）、上下キーでも調整できます。トラックを
        ドラッグすると磁石のように刻みへ吸着します。
      </span>
    </DemoCol>
  );
}

function DetentSliderTemperatureDemo() {
  const [value, setValue] = useState(-10);

  return (
    <DemoCol>
      <DetentSlider
        label="設定温度"
        max={20}
        min={-20}
        onValueChange={setValue}
        step={10}
        unit="°C"
        value={value}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        value: {value}°C / range: -20〜20 / step: 10
      </span>
      <span style={HINT_STYLE}>
        負の値を含む範囲でも min を基準に step へ丸め込みます。unit
        はヘッダーと値バッジに表示されます。
      </span>
    </DemoCol>
  );
}

/* -------------------------------------------------------------------------- */
/* KineticCounter demos                                                       */
/* -------------------------------------------------------------------------- */

function KineticCounterDemo() {
  const [value, setValue] = useState(128);

  return (
    <DemoCol>
      <DemoRow>
        <Button onClick={() => setValue((n) => n - 1)} size="sm" variant="secondary">
          -1
        </Button>
        <span style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--i484-ink)" }}>
          <KineticCounter prefix="¥" suffix="円" value={value} />
        </span>
        <Button onClick={() => setValue((n) => n + 1)} size="sm" variant="secondary">
          +1
        </Button>
        <Button onClick={() => setValue(0)} size="sm" variant="soft">
          0 にする
        </Button>
        <span aria-live="polite" style={READOUT_STYLE}>
          value: {value}
        </span>
      </DemoRow>
      <span style={HINT_STYLE}>
        value を親の state
        で制御しています。桁数が同じ間は横幅がほぼ揺れず、数字だけが縦に滑ります。
      </span>
    </DemoCol>
  );
}

function KineticCounterSignedDemo() {
  const [temperature, setTemperature] = useState(-4);

  return (
    <DemoCol>
      <DemoRow>
        <span style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--i484-ink)" }}>
          <KineticCounter suffix="°C" value={temperature} />
        </span>
        <Button onClick={() => setTemperature((n) => n - 1)} size="sm" variant="secondary">
          -1°C
        </Button>
        <Button onClick={() => setTemperature((n) => n + 1)} size="sm" variant="secondary">
          +1°C
        </Button>
        <span aria-live="polite" style={READOUT_STYLE}>
          temperature: {temperature}
        </span>
      </DemoRow>
      <span style={HINT_STYLE}>
        "-" や "."
        など数字以外の文字は静的な文字として前後に表示され、数字部分だけが切り替わります。
      </span>
    </DemoCol>
  );
}

/* -------------------------------------------------------------------------- */
/* UndoToastGrain demos                                                       */
/* -------------------------------------------------------------------------- */

function UndoToastGrainDemo() {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const [log, setLog] = useState("まだ表示していません");

  function show() {
    setOpen(true);
    setShown(true);
    setLog("表示中: 6 秒後に自動で閉じます");
  }

  return (
    <DemoCol>
      {open ? null : (
        <Button onClick={show} size="sm" variant="secondary">
          {shown ? "もう一度表示" : "トーストを表示"}
        </Button>
      )}
      <UndoToastGrain
        durationMs={6000}
        inline
        message="メッセージをアーカイブしました"
        onDismiss={() => {
          setOpen(false);
          setLog("時間切れで閉じました（onDismiss）");
        }}
        onUndo={() => {
          setOpen(false);
          setLog("元に戻すが押されました（onUndo）");
        }}
        open={open}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        {log}
      </span>
      <span style={HINT_STYLE}>
        inline でプレビュー内に表示しています。元に戻すを押すと onUndo、時間切れで onDismiss が
        呼ばれます。どちらも親で open を false にしています。
      </span>
    </DemoCol>
  );
}

function UndoToastGrainCustomDemo() {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState("まだ表示していません");

  return (
    <DemoCol>
      {open ? null : (
        <Button onClick={() => setOpen(true)} size="sm" variant="secondary">
          トーストを表示
        </Button>
      )}
      <UndoToastGrain
        durationMs={3000}
        inline
        message="下書きを削除しました"
        onDismiss={() => {
          setOpen(false);
          setLog("3 秒経過で閉じました");
        }}
        onUndo={() => {
          setOpen(false);
          setLog("削除を取り消しました");
        }}
        open={open}
        undoLabel="取り消す"
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        {log}
      </span>
      <span style={HINT_STYLE}>
        undoLabel と durationMs をカスタマイズした例です。ゲージが 3
        秒かけて減り、途中で「取り消す」を押すと onUndo だけが呼ばれます。
      </span>
    </DemoCol>
  );
}

/* -------------------------------------------------------------------------- */
/* ElasticOtpInput demos                                                      */
/* -------------------------------------------------------------------------- */

function ElasticOtpInputDemo() {
  const [code, setCode] = useState("");
  const [completed, setCompleted] = useState<string | null>(null);
  const [error, setError] = useState(false);

  return (
    <DemoCol>
      <ElasticOtpInput
        ariaLabel="6 桁の認証コード"
        error={error}
        length={6}
        onComplete={setCompleted}
        onValueChange={(value) => {
          setCode(value);
          if (value.length < 6) {
            setCompleted(null);
          }
        }}
        value={code}
      />
      <DemoRow>
        <Button
          onClick={() => {
            setError((value) => !value);
            setCompleted(null);
          }}
          size="sm"
          variant={error ? "danger" : "secondary"}
        >
          {error ? "エラーを解除" : "エラー状態にする"}
        </Button>
        <Button
          onClick={() => {
            setCode("");
            setError(false);
            setCompleted(null);
          }}
          size="sm"
          variant="soft"
        >
          クリア
        </Button>
        <span aria-live="polite" style={READOUT_STYLE}>
          value: {code || "（空）"} / 完了コールバック: {completed ?? "未完了"}
        </span>
      </DemoRow>
      <span style={HINT_STYLE}>
        全角数字は半角へ正規化され、数字以外は無視されます。error
        を付けると完了スタイルは止まりますが、 桁がそろうと onComplete は呼ばれます。
      </span>
    </DemoCol>
  );
}

function ElasticOtpInputFourDemo() {
  const [code, setCode] = useState("");
  const [completed, setCompleted] = useState<string | null>(null);

  return (
    <DemoCol>
      <ElasticOtpInput
        ariaLabel="4 桁の確認コード"
        length={4}
        onComplete={setCompleted}
        onValueChange={(value) => {
          setCode(value);
          if (value.length < 4) {
            setCompleted(null);
          }
        }}
        value={code}
      />
      <span aria-live="polite" style={READOUT_STYLE}>
        value: {code || "（空）"} / 完了コールバック: {completed ?? "未完了"}
      </span>
      <span style={HINT_STYLE}>
        length=4 の例です。length は 4〜6 にクランプされ、4 桁そろうと完了表示になります。
      </span>
    </DemoCol>
  );
}

export const signatureAPages: CatalogPage[] = [
  {
    slug: "hold-confirm-button",
    title: "HoldConfirmButton",
    subtitle: "長押し確定ボタン",
    group: "signature",
    description:
      "押し続けて確定する、誤操作を防ぐための長押し確定ボタンです。pointerdown / keydown で保持を開始し、holdMs 保持すると onConfirm が呼ばれて確定表示へ移り、約 1.3 秒後に待機状態へ自動で戻ります。",
    components: ["HoldConfirmButton"],
    keywords: [
      "hold",
      "confirm",
      "long press",
      "長押し",
      "確定",
      "削除",
      "holdMs",
      "danger",
      "押し続け",
    ],
    examples: [
      {
        id: "hold",
        title: "長押しで確定する（holdMs=800）",
        description:
          "押したまま 800ms 保持すると onConfirm が呼ばれ、確定回数が増えます。離すとキャンセルされ、確定後は約 1.3 秒で待機状態へ戻ります。",
        code: `function HoldConfirmDemo() {
  const [confirmed, setConfirmed] = useState(0);

  return (
    <DemoCol>
      <DemoRow>
        <HoldConfirmButton
          idleLabel="長押しで削除"
          holdingLabel="そのまま長押し..."
          confirmedLabel="削除を確定"
          holdMs={800}
          tone="danger"
          onConfirm={() => setConfirmed((count) => count + 1)}
        />
        <span aria-live="polite" style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
          確定回数: {confirmed}
        </span>
      </DemoRow>
    </DemoCol>
  );
}`,
        render: () => <HoldConfirmDemo />,
      },
      {
        id: "short-disabled",
        title: "短い holdMs と disabled",
        description:
          "holdMs=400 の短い保持と、無効化されたボタンを並べています。disabled 中は確定できません。",
        code: `function HoldConfirmShortDemo() {
  const [log, setLog] = useState("まだ確定していません");

  return (
    <DemoCol>
      <DemoRow>
        <HoldConfirmButton
          idleLabel="400ms で確定"
          holdMs={400}
          onConfirm={() => setLog("holdMs=400 で確定しました")}
        />
        <HoldConfirmButton
          disabled
          idleLabel="無効な長押しボタン"
          holdMs={400}
          onConfirm={() => setLog("無効時は呼ばれません")}
        />
        <span aria-live="polite" style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
          {log}
        </span>
      </DemoRow>
    </DemoCol>
  );
}`,
        render: () => <HoldConfirmShortDemo />,
      },
    ],
    props: [
      {
        name: "idleLabel",
        type: "string",
        description: "必須。待機状態のラベル。aria-label にも使われます。",
      },
      {
        name: "holdingLabel",
        type: "string",
        defaultValue: 'i18n 既定 "そのまま長押し..."',
        description: "保持中に表示するラベル。",
      },
      {
        name: "confirmedLabel",
        type: "string",
        defaultValue: 'i18n 既定 "確定しました"',
        description: "確定後に表示するラベル。",
      },
      {
        name: "holdMs",
        type: "number",
        defaultValue: "700",
        description: "確定に必要な保持時間（ミリ秒）。ゲージの遷移時間にも使われます。",
      },
      {
        name: "tone",
        type: '"accent" | "danger"',
        defaultValue: '"accent"',
        description: "確定時の配色。danger は破壊的操作向けの危険色になります。",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "無効化。押下・キー操作ともに無視されます。",
      },
      {
        name: "onConfirm",
        type: "() => void",
        description: "必須。保持時間を満たしたときに 1 回呼ばれます。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
    ],
    a11y: [
      "ネイティブの <button> で、Space / Enter の keydown で保持を開始し、keyup でキャンセルします（key repeat は無視します）。キーボードでも同じ holdMs の長押しが必要です。",
      "ポインターは pointerdown で開始し、pointerup / pointercancel でキャンセルします。タッチ時は pointerdown の既定動作を抑え、touch-action: none・user-select: none・touch-callout 無効化で長押し中のスクロールや文字選択を防ぎます。",
      '保持中は aria-busy="true" になりますが、アクセシブル名は常に idleLabel（aria-label）です。確定ラベルへの変化は視覚表示のみなので、確定結果は周囲の status テキストや aria-live で伝えてください。',
      "フォーカスリングは 2px のアクセントアウトライン。44px 以上の高さを確保しています。",
      "確定後は約 1300ms のタイマーで自動的に idle へ戻ります。アンマウント時や再押下時はタイマーがクリアされます。",
    ],
    notes: [
      'tone="accent" は確定時に success 色、tone="danger" は danger 色で確定します。',
      "holdMs は判定タイマーとゲージの CSS transition の両方に使われます。",
      "無効中（disabled）は不透明度が下がり、操作を受け付けません。",
    ],
    related: ["confirm-swap-button", "status-pill"],
  },
  {
    slug: "confirm-swap-button",
    title: "ConfirmSwapButton",
    subtitle: "2 段階確認スワップボタン",
    group: "signature",
    description:
      "1 回目の押下で確認状態に切り替わり、2 回目で実行する 2 段階確認ボタンです。確認状態ではキャンセル用の × ボタンが展開し、autoResetMs 経過で自動的に待機状態へ戻ります。",
    components: ["ConfirmSwapButton"],
    keywords: ["confirm", "swap", "two step", "2段階", "確認", "キャンセル", "autoResetMs", "削除"],
    examples: [
      {
        id: "swap",
        title: "2 回押しで確定・× でキャンセル",
        description:
          "1 回目で確認状態になり、4 秒以内の 2 回目で onConfirm が呼ばれます。× ボタンで待機状態へ戻ります。",
        code: `function ConfirmSwapDemo() {
  const [log, setLog] = useState("待機中");

  return (
    <DemoCol>
      <DemoRow>
        <ConfirmSwapButton
          idleLabel="アカウントを削除"
          confirmLabel="本当に削除する"
          cancelAriaLabel="削除をキャンセル"
          autoResetMs={4000}
          onConfirm={() => setLog("削除を実行しました")}
        />
        <span aria-live="polite" style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
          {log}
        </span>
      </DemoRow>
    </DemoCol>
  );
}`,
        render: () => <ConfirmSwapDemo />,
      },
      {
        id: "auto-reset",
        title: "短い autoResetMs",
        description:
          "autoResetMs=1800 の例です。1 回目から 1.8 秒経つと自動的に待機状態へ戻ります。",
        code: `function ConfirmSwapAutoResetDemo() {
  const [log, setLog] = useState("待機中");

  return (
    <DemoCol>
      <DemoRow>
        <ConfirmSwapButton
          idleLabel="送信する"
          confirmLabel="送信を確定"
          autoResetMs={1800}
          onConfirm={() => setLog("送信しました")}
        />
        <span aria-live="polite" style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
          {log}
        </span>
      </DemoRow>
    </DemoCol>
  );
}`,
        render: () => <ConfirmSwapAutoResetDemo />,
      },
    ],
    props: [
      {
        name: "idleLabel",
        type: "string",
        description: "必須。待機状態のラベル。",
      },
      {
        name: "confirmLabel",
        type: "string",
        defaultValue: 'i18n 既定 "本当に実行"',
        description: "確認状態（1 回目押下後）のラベル。",
      },
      {
        name: "cancelAriaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "キャンセル"',
        description: "展開する × キャンセルボタンの aria-label。",
      },
      {
        name: "autoResetMs",
        type: "number",
        defaultValue: "4000",
        description: "確認状態を自動解除するまでのミリ秒。0 以下なら自動リセットしません。",
      },
      {
        name: "onConfirm",
        type: "() => void",
        description: "必須。確認状態で 2 回目を押したときに呼ばれます。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
    ],
    a11y: [
      "ネイティブ button でクリック / Enter / Space に対応します。1 回目はラベルが confirmLabel に変わり、2 回目で onConfirm を呼びます。",
      "確認状態でのみキャンセルボタンが tabIndex=0 になり、Tab で移動して Enter / Space で解除できます。待機中は tabIndex=-1 でタブ順から外れます。",
      "キャンセルボタンは 44×44px で aria-label を持ち、フォーカスリングは既定のアクセントアウトラインです。",
      "状態変化はラベルで伝わりますが aria-live はないため、結果を読み上げたい場合は周囲に status テキストを配置してください。",
      "autoResetMs 経過で自動的に待機状態へ戻ります（0 以下なら自動リセットなし）。タイマーは確定・キャンセル・アンマウント時にクリアされます。",
    ],
    notes: [
      "1 回目の押下では onConfirm は呼ばれません。autoResetMs の既定は 4000ms です。",
      "ボタン幅は idleLabel と confirmLabel の広い方に固定され、ラベル切替で横に揺れません。",
      "armed 時のきゅぽんっアニメーションとキャンセル列の展開は prefers-reduced-motion で抑制されます。",
    ],
    related: ["hold-confirm-button", "undo-toast-grain"],
  },
  {
    slug: "status-pill",
    title: "StatusPill",
    subtitle: "状態ピル",
    group: "signature",
    description:
      "状態の粒（ドット）・ラベル・詳細を 1 行で示すステータス表示です。tone に応じて配色と完了時のきゅぽんっアニメーションが変わり、active / done / error のときに detail が横へ展開します。",
    components: ["StatusPill"],
    keywords: ["status", "pill", "状態", "進捗", "完了", "エラー", "tone", "detail", "aria-live"],
    examples: [
      {
        id: "tones",
        title: "4 つの tone と detail",
        description:
          "idle / active / done / error を並べています。idle 以外では detail が横に展開します。",
        code: `<DemoRow>
  <StatusPill label="待機中" tone="idle" />
  <StatusPill label="同期中" detail="3 / 12 件" tone="active" />
  <StatusPill label="完了" detail="12 件を保存" tone="done" />
  <StatusPill label="失敗" detail="再試行してください" tone="error" />
</DemoRow>`,
        render: () => (
          <DemoRow>
            <StatusPill label="待機中" tone="idle" />
            <StatusPill detail="3 / 12 件" label="同期中" tone="active" />
            <StatusPill detail="12 件を保存" label="完了" tone="done" />
            <StatusPill detail="再試行してください" label="失敗" tone="error" />
          </DemoRow>
        ),
      },
      {
        id: "switcher",
        title: "tone と detail の切り替え",
        description: "ボタンで tone を切り替え、detail の表示・非表示を切り替えられます。",
        code: `const TONES = ["idle", "active", "done", "error"];

function StatusPillToneDemo() {
  const [tone, setTone] = useState("active");
  const [detail, setDetail] = useState(true);

  return (
    <DemoCol>
      <DemoRow>
        <StatusPill
          label={tone}
          tone={tone}
          detail={detail ? "3 / 12 件を処理" : undefined}
        />
        <span aria-live="polite" style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
          tone: {tone} / detail: {detail ? "あり" : "なし"}
        </span>
      </DemoRow>
      <DemoRow>
        {TONES.map((item) => (
          <Button
            key={item}
            size="sm"
            variant={item === tone ? "primary" : "secondary"}
            onClick={() => setTone(item)}
          >
            {item}
          </Button>
        ))}
        <Button size="sm" variant="soft" onClick={() => setDetail((value) => !value)}>
          {detail ? "詳細を隠す" : "詳細を表示"}
        </Button>
      </DemoRow>
    </DemoCol>
  );
}`,
        render: () => <StatusPillToneDemo />,
      },
    ],
    props: [
      {
        name: "label",
        type: "string",
        description: "必須。状態を表す短いラベル。",
      },
      {
        name: "tone",
        type: '"idle" | "active" | "done" | "error"',
        defaultValue: '"idle"',
        description: "状態のトーン。done は success 色、error は danger 色になります。",
      },
      {
        name: "detail",
        type: "string",
        description: "補足テキスト。idle 以外のときに横へ展開して表示します。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
    ],
    a11y: [
      '<output> 要素に aria-live="polite" を明示しており、ラベルや detail の変化が読み上げ対象になります。頻繁に更新する場合は連続読み上げに注意してください。',
      '先頭の粒（ドット）は装飾で aria-hidden="true" です。状態は label と detail のテキストで伝えます。',
      'tone="idle" では detail を渡しても表示上は折りたたまれますが、テキストは DOM 内に残ります（CSS の grid 0fr で非表示）。',
      "クリック操作は持たない表示専用コンポーネントです。操作が必要なら StatusButton や Button を併用してください。",
    ],
    notes: [
      "detail が空文字または未指定の場合は展開領域が空になります。",
      "tone は idle / active / done / error の 4 種です。",
      "detail の展開は grid-template-columns の遷移で、prefers-reduced-motion では即時になります。",
    ],
    related: ["hold-confirm-button", "kinetic-counter"],
  },
  {
    slug: "pororon-stack",
    title: "PororonStack",
    subtitle: "ポロロン積み重ね",
    group: "signature",
    description:
      "子要素を順番に「ポロロン」と時間差で表示するスタックです。triggerKey を変えるとカスケードを再生し、dropping を true にすると逆順で下へこぼれる退場アニメーションになります。",
    components: ["PororonStack"],
    keywords: [
      "pororon",
      "stack",
      "cascade",
      "stagger",
      "ポロロン",
      "積み重ね",
      "triggerKey",
      "dropping",
      "リスト",
    ],
    examples: [
      {
        id: "add-remove",
        title: "追加・削除とカスケード再生",
        description:
          "粒を追加・削除し、triggerKey で全体のカスケードを再生できます。向きは row / column を切り替えられます。",
        code: `function PororonStackItemsDemo() {
  const [items, setItems] = useState(["粒 1", "粒 2", "粒 3"]);
  const [triggerKey, setTriggerKey] = useState(0);
  const [direction, setDirection] = useState("row");

  return (
    <DemoCol>
      <PororonStack triggerKey={triggerKey} direction={direction}>
        {items.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </PororonStack>
      <DemoRow>
        <Button
          size="sm"
          variant="secondary"
          disabled={items.length >= 8}
          onClick={() => setItems((prev) => [...prev, "粒 " + (prev.length + 1)])}
        >
          追加
        </Button>
        <Button
          size="sm"
          variant="soft"
          disabled={items.length === 0}
          onClick={() => setItems((prev) => prev.slice(0, -1))}
        >
          末尾を削除
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setTriggerKey((value) => value + 1)}
        >
          カスケードを再生
        </Button>
        <Button
          size="sm"
          variant="soft"
          onClick={() => setDirection((value) => (value === "row" ? "column" : "row"))}
        >
          向き: {direction}
        </Button>
      </DemoRow>
      <span style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
        {items.length} 件 / triggerKey: {triggerKey}
      </span>
    </DemoCol>
  );
}`,
        render: () => <PororonStackItemsDemo />,
      },
      {
        id: "dropping",
        title: "column と dropping の退場",
        description:
          "dropping=true にすると、添字の大きい粒から順に下へこぼれて透過します。要素は削除されず DOM に残ります。",
        code: `function PororonStackDroppingDemo() {
  const [dropping, setDropping] = useState(false);
  const [triggerKey, setTriggerKey] = useState(0);

  function replay(nextDropping) {
    setDropping(nextDropping);
    setTriggerKey((value) => value + 1);
  }

  return (
    <DemoCol>
      <PororonStack direction="column" dropping={dropping} triggerKey={triggerKey}>
        {["下向きポロロン 1", "下向きポロロン 2", "下向きポロロン 3"].map((item) => (
          <span key={item}>{item}</span>
        ))}
      </PororonStack>
      <DemoRow>
        <Button size="sm" variant="secondary" onClick={() => replay(false)}>
          下向きに入る
        </Button>
        <Button size="sm" variant="soft" onClick={() => replay(true)}>
          下へこぼれる
        </Button>
        <span style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
          dropping: {String(dropping)} / triggerKey: {triggerKey}
        </span>
      </DemoRow>
    </DemoCol>
  );
}`,
        render: () => <PororonStackDroppingDemo />,
      },
    ],
    props: [
      {
        name: "children",
        type: "ReactNode",
        description: "必須。時間差で表示する子要素。要素の key がそのまま使われます。",
      },
      {
        name: "direction",
        type: '"row" | "column"',
        defaultValue: '"row"',
        description: "並べる方向。row は折り返しあり、column は縦一列です。",
      },
      {
        name: "dropping",
        type: "boolean",
        defaultValue: "false",
        description:
          "true で下向きの退場アニメーション（逆順・pointer-events: none）に切り替えます。",
      },
      {
        name: "triggerKey",
        type: "number | string",
        defaultValue: "0",
        description: "変更するとカスケードを最初から再生します（ラッパーも再マウントされます）。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
    ],
    a11y: [
      "表示ラッパーは role を持たない div で、子要素のセマンティクスと DOM 順（読み上げ順）をそのまま保ちます。アニメーションは装飾です。",
      "キーボード操作やジェスチャーは持ちません。子要素にフォーカス可能な要素を入れた場合も Tab 順は DOM 順のままです。",
      "triggerKey を変更するとラッパーが再マウントされるため、子要素の入力値やフォーカス、開閉状態もリセットされます。実行前に利用者の入力状態を保存してください。",
      "dropping=true は pointer-events: none を適用し、退場アニメーション後の要素は透過したまま DOM に残ります。操作可能な要素は dropping 中に押せなくなるため、必ずアンマウントしてから使います。",
      "prefers-reduced-motion ではポロロン / ドロップのアニメーションが無効になります。遅延は最大 6 粒（index 0〜5）までで、150ms 前後に収まります。",
    ],
    notes: [
      'direction="row" が既定で flex-wrap: wrap、direction="column" は縦一列です。',
      "children は Children.toArray で展開され、要素の key がそのまま React の key に使われます。動的に追加・削除する場合は安定した key を指定してください。",
      "dropping は退場専用の見た目で、子要素の削除は行いません。",
    ],
    related: ["pororon-rating", "status-pill"],
  },
  {
    slug: "kyupon-reaction",
    title: "KyuponReaction",
    subtitle: "きゅぽんっリアクション",
    group: "signature",
    description:
      "「いいね」などのリアクションを切り替えるボタンです。押すと「きゅぽんっ」と弾み、4 粒のスパークが散って、count を渡すと KineticCounter で件数がくるっと切り替わります。",
    components: ["KyuponReaction"],
    keywords: [
      "reaction",
      "like",
      "favorite",
      "いいね",
      "リアクション",
      "カウント",
      "aria-pressed",
      "spark",
    ],
    examples: [
      {
        id: "counter",
        title: "リアクションとカウンター",
        description:
          "押すと選択状態が切り替わり、カウントが 1 ずつ増減します。onActiveChange で親の state を更新しています。",
        code: `function KyuponReactionDemo() {
  const [active, setActive] = useState(false);
  const [count, setCount] = useState(24);

  return (
    <DemoCol>
      <DemoRow>
        <KyuponReaction
          active={active}
          count={count}
          label="いいね"
          onActiveChange={(next) => {
            setActive(next);
            setCount((value) => value + (next ? 1 : -1));
          }}
        />
        <span aria-live="polite" style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
          {active ? "アクティブ" : "未選択"} / カウント {count}
        </span>
      </DemoRow>
    </DemoCol>
  );
}`,
        render: () => <KyuponReactionDemo />,
      },
      {
        id: "custom",
        title: "カスタム icon と未制御状態",
        description:
          "icon を差し替える例と、active を渡さず defaultActive から始める未制御の例です。",
        code: `function KyuponReactionCustomDemo() {
  const [active, setActive] = useState(false);
  const [log, setLog] = useState("未操作");

  return (
    <DemoCol>
      <DemoRow>
        <KyuponReaction
          active={active}
          count={active ? 128 : 127}
          label="お気に入りに追加"
          icon={<span aria-hidden="true">★</span>}
          onActiveChange={(next) => {
            setActive(next);
            setLog(next ? "お気に入りに追加しました" : "お気に入りを解除しました");
          }}
        />
        <KyuponReaction
          defaultActive
          label="ブックマーク"
          onActiveChange={(next) => setLog(next ? "ブックマーク済み" : "ブックマーク解除")}
        />
        <span aria-live="polite" style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
          {log}
        </span>
      </DemoRow>
    </DemoCol>
  );
}`,
        render: () => <KyuponReactionCustomDemo />,
      },
    ],
    props: [
      {
        name: "active",
        type: "boolean",
        description: "制御用の選択状態。省略時は内部 state で管理します。",
      },
      {
        name: "defaultActive",
        type: "boolean",
        defaultValue: "false",
        description: "未制御時の初期選択状態。",
      },
      {
        name: "count",
        type: "number",
        description: "表示する件数。KineticCounter で描画します。省略時は件数を表示しません。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: 'i18n 既定 "いいね"',
        description: "aria-label として使うアクセシブル名。",
      },
      {
        name: "icon",
        type: "ReactNode",
        description: "既定のハートアイコンを置き換えるカスタムアイコン。",
      },
      {
        name: "onActiveChange",
        type: "(active: boolean) => void",
        description: "押下で選択状態が変わるたびに、次の選択状態を受け取ります。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
    ],
    a11y: [
      "ネイティブ button で Enter / Space から切り替えられ、aria-pressed に選択状態を反映します。",
      "アクセシブル名は label（既定は i18n の「いいね」）で、aria-label として設定されます。スパークは aria-hidden の装飾です。",
      "count の数字は aria-label に含まれず、KineticCounter も aria-live ではないため読み上げられません。件数を伝える必要がある場合はボタン外に aria-live のテキストを置いてください。",
      'カスタム icon を渡す場合は装飾として aria-hidden="true" を付けてください。既定のハートは装飾として描画されます。',
      "44px 以上のタップ領域と touch-action: manipulation を確保し、きゅぽんっ・スパークは prefers-reduced-motion で無効になります。",
    ],
    notes: [
      "active を渡すと制御コンポーネント、defaultActive は未制御時の初期値になります。",
      "count は表示専用です。押下に合わせて増減させるには、親で active と count の state を更新し onActiveChange で受け取ります。",
      "スパークは active になった瞬間に再生されます。active のまま count だけ変えてもスパークは出ません。",
    ],
    related: ["kinetic-counter", "pororon-rating"],
  },
  {
    slug: "pororon-rating",
    title: "PororonRating",
    subtitle: "ポロロン評価",
    group: "signature",
    description:
      "星を押して 1〜max の評価を選ぶ評価コンポーネントです。選んだ星までが「ポロロン」と時間差で点灯し、同じ星をもう一度押すと 0 に戻ります。",
    components: ["PororonRating"],
    keywords: ["rating", "star", "評価", "星", "スター", "max", "aria-pressed", "fieldset"],
    examples: [
      {
        id: "controlled",
        title: "制御値と読み取り",
        description:
          "value を親の state で制御しています。星を押すと value が更新され、リセットボタンで 0 に戻せます。",
        code: `function PororonRatingDemo() {
  const [value, setValue] = useState(3);

  return (
    <DemoCol>
      <DemoRow>
        <PororonRating
          ariaLabel="満足度"
          max={5}
          value={value}
          onValueChange={setValue}
        />
        <span aria-live="polite" style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
          value: {value} / 5
        </span>
        <Button size="sm" variant="soft" onClick={() => setValue(0)}>
          0 にリセット
        </Button>
      </DemoRow>
    </DemoCol>
  );
}`,
        render: () => <PororonRatingDemo />,
      },
      {
        id: "max-seven",
        title: "max=7 の 7 段階評価",
        description: "max を増やすと星の数と各ボタンの aria-label が「n / 7」に変わります。",
        code: `function PororonRatingMaxDemo() {
  const [value, setValue] = useState(2);

  return (
    <DemoCol>
      <DemoRow>
        <PororonRating
          ariaLabel="7 段階の評価"
          max={7}
          value={value}
          onValueChange={setValue}
        />
        <span aria-live="polite" style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
          value: {value} / 7
        </span>
      </DemoRow>
    </DemoCol>
  );
}`,
        render: () => <PororonRatingMaxDemo />,
      },
    ],
    props: [
      {
        name: "value",
        type: "number",
        description: "制御用の評価値（0〜max）。",
      },
      {
        name: "defaultValue",
        type: "number",
        defaultValue: "0",
        description: "未制御時の初期評価値。",
      },
      {
        name: "max",
        type: "number",
        defaultValue: "5",
        description: "星の最大数。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "評価"',
        description: "fieldset に付与するグループのアクセシブル名。",
      },
      {
        name: "onValueChange",
        type: "(value: number) => void",
        description: "選択が変わるたびに次の評価値を受け取ります。同じ星を再選択すると 0 です。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
    ],
    a11y: [
      'fieldset に aria-label（既定は i18n の「評価」）を付けてグループ化し、各星ボタンは aria-label="n / max" と aria-pressed を持ちます。',
      "各星は個別の button です。Tab で星を順に移動し、Enter / Space で選択します（矢印キーによるローミングフォーカスはありません）。",
      "同じ値を再度選ぶと 0 にリセットされる仕様です。制御時は onValueChange(0) を state に反映してください。",
      "星ボタンは 44×44px、touch-action: manipulation。点灯ウェーブは WAAPI で 30ms 間隔、prefers-reduced-motion では再生しません。",
      "値の読み上げは各ボタンの aria-pressed と周囲のテキストで補います。評価値そのものを読み上げたい場合は外側に出力を置いてください。",
    ],
    notes: [
      "max は既定 5。value を渡すと制御、defaultValue は未制御の初期値です。",
      "点灯ウェーブは先頭の星が 210ms、後続が 200ms で 30ms ずつ遅延します。max が大きいと遅延も増えます。",
      "星の見た目は Phosphor の Star アイコン（点灯時 fill）です。",
    ],
    related: ["kyupon-reaction", "pororon-stack"],
  },
  {
    slug: "detent-slider",
    title: "DetentSlider",
    subtitle: "刻みスライダー",
    group: "signature",
    description:
      "決まった刻みに吸着するスライダーです。ポインターのドラッグ中は磁石のように連続追従し、離すと最も近い step へ「すーっ」と収まって「ぷるん」と着地します。",
    components: ["DetentSlider"],
    keywords: [
      "slider",
      "detent",
      "step",
      "スライダー",
      "刻み",
      "音量",
      "磁石",
      "role=slider",
      "unit",
    ],
    examples: [
      {
        id: "volume",
        title: "制御値・単位・刻み",
        description:
          "音量 0〜100 を 25 刻みで制御しています。矢印キーまたはドラッグで値を変更できます。",
        code: `function DetentSliderDemo() {
  const [value, setValue] = useState(50);

  return (
    <DemoCol>
      <DetentSlider
        label="音量"
        unit="%"
        min={0}
        max={100}
        step={25}
        value={value}
        onValueChange={setValue}
      />
      <span aria-live="polite" style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
        value: {value}% / step: 25
      </span>
    </DemoCol>
  );
}`,
        render: () => <DetentSliderDemo />,
      },
      {
        id: "temperature",
        title: "負の値を含む範囲と °C 単位",
        description: "-20〜20 を 10 刻みで制御しています。min を基準に step へ丸め込まれます。",
        code: `function DetentSliderTemperatureDemo() {
  const [value, setValue] = useState(-10);

  return (
    <DemoCol>
      <DetentSlider
        label="設定温度"
        unit="°C"
        min={-20}
        max={20}
        step={10}
        value={value}
        onValueChange={setValue}
      />
      <span aria-live="polite" style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
        value: {value}°C / range: -20〜20 / step: 10
      </span>
    </DemoCol>
  );
}`,
        render: () => <DetentSliderTemperatureDemo />,
      },
    ],
    props: [
      {
        name: "value",
        type: "number",
        description: "制御用の現在値。",
      },
      {
        name: "defaultValue",
        type: "number",
        defaultValue: "50",
        description: "未制御時の初期値。",
      },
      {
        name: "min",
        type: "number",
        defaultValue: "0",
        description: "最小値。",
      },
      {
        name: "max",
        type: "number",
        defaultValue: "100",
        description: "最大値。",
      },
      {
        name: "step",
        type: "number",
        defaultValue: "25",
        description: "刻み幅。値は min を基準に step へ丸め込まれます。",
      },
      {
        name: "label",
        type: "string",
        description:
          "ヘッダーに表示するラベル。省略時はヘッダー非表示で、アクセシブル名は i18n の「刻みスライダー」になります。",
      },
      {
        name: "unit",
        type: "string",
        defaultValue: '""',
        description: "値の後ろに付ける単位（% や °C など）。",
      },
      {
        name: "onValueChange",
        type: "(value: number) => void",
        description: "値が変わるときに、丸め込み済みの値を通知します。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
    ],
    a11y: [
      'role="slider" と tabIndex=0 を持ち、aria-valuemin / aria-valuemax / aria-valuenow を現在値に合わせて更新します。アクセシブル名は label、未指定時は i18n の「刻みスライダー」です。',
      "キーボードは ArrowLeft / ArrowRight で ±step（RTL では左右の増減が反転）、ArrowUp / ArrowDown でも ±step 移動します。Home / End / PageUp / PageDown は未実装です。",
      "ドラッグは pointer capture で追従し、トラックは 44px 高・touch-action: pan-y のため、縦スクロールを許可します。",
      "ドラッグ中の値バッジは視覚表示のみで、aria-valuetext は設定されません。unit を含めて読み上げたい場合は周囲のテキストで補ってください。",
      "ツマミの着地アニメーションは WAAPI / CSS ともに prefers-reduced-motion で抑制されます。",
    ],
    notes: [
      "commitValue は min を基準に step へ丸め込み、min〜max にクランプします。現在値と同じ場合は onValueChange を呼びません。",
      "label を渡すとヘッダーに label と現在値（unit 付き）を表示します。未指定ならヘッダーは描画されません。",
      "目盛りの数は (max - min) / step + 1 を 2〜9 個にクランプして描画します。",
    ],
    related: ["kinetic-counter", "status-pill"],
  },
  {
    slug: "kinetic-counter",
    title: "KineticCounter",
    subtitle: "キネティックカウンター",
    group: "signature",
    description:
      "数値の数字だけを縦方向に滑らせて切り替えるカウンターです。各桁を固定高さのマスクに閉じ込めることで、同じ桁数内での更新時に横幅が揺れないようにしています。",
    components: ["KineticCounter"],
    keywords: [
      "counter",
      "number",
      "digit",
      "カウンター",
      "数字",
      "桁",
      "prefix",
      "suffix",
      "tabular",
    ],
    examples: [
      {
        id: "controlled",
        title: "制御値の増減",
        description:
          "value を親の state で制御し、+/- ボタンで増減させています。prefix / suffix を付けられます。",
        code: `function KineticCounterDemo() {
  const [value, setValue] = useState(128);

  return (
    <DemoCol>
      <DemoRow>
        <Button size="sm" variant="secondary" onClick={() => setValue((n) => n - 1)}>
          -1
        </Button>
        <span style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--i484-ink)" }}>
          <KineticCounter prefix="¥" suffix="円" value={value} />
        </span>
        <Button size="sm" variant="secondary" onClick={() => setValue((n) => n + 1)}>
          +1
        </Button>
        <Button size="sm" variant="soft" onClick={() => setValue(0)}>
          0 にする
        </Button>
        <span aria-live="polite" style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
          value: {value}
        </span>
      </DemoRow>
    </DemoCol>
  );
}`,
        render: () => <KineticCounterDemo />,
      },
      {
        id: "signed",
        title: "符号と単位",
        description:
          "負の値や小数点など、数字以外の文字は静的な文字として表示され、数字部分だけが滑ります。",
        code: `function KineticCounterSignedDemo() {
  const [temperature, setTemperature] = useState(-4);

  return (
    <DemoCol>
      <DemoRow>
        <span style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--i484-ink)" }}>
          <KineticCounter suffix="°C" value={temperature} />
        </span>
        <Button size="sm" variant="secondary" onClick={() => setTemperature((n) => n - 1)}>
          -1°C
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setTemperature((n) => n + 1)}>
          +1°C
        </Button>
        <span aria-live="polite" style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
          temperature: {temperature}
        </span>
      </DemoRow>
    </DemoCol>
  );
}`,
        render: () => <KineticCounterSignedDemo />,
      },
    ],
    props: [
      {
        name: "value",
        type: "number",
        description: "必須。表示する数値。文字列化して 1 文字ずつ描画します。",
      },
      {
        name: "prefix",
        type: "string",
        description: "数値の前に表示する文字列（通貨記号など）。",
      },
      {
        name: "suffix",
        type: "string",
        description: "数値の後ろに表示する文字列（単位など）。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
    ],
    a11y: [
      "表示専用のインライン要素（span）で、キーボード操作・フォーカス・タップ領域を持ちません。数値を更新する操作は親側のボタンなどで用意してください。",
      "aria-live や role は付きません。さらに各桁は 0〜9 の数字を縦に並べたトラックで描画されるため、読み上げでは全数字が含まれる可能性があります。値の読み上げが必要なら親側で aria-label / aria-live のテキストを別途用意してください。",
      "数字トラックの変化は transform のみで、prefers-reduced-motion では transition-duration が 0.01ms になります。",
      "数字は等幅フォント（tabular-nums）で描画され、レイアウトシフトを抑えます。ただし桁数が変わるとマスクの数が増減するため幅は変化します。",
    ],
    notes: [
      'value は数値必須。String(value) を 1 文字ずつ分割し、数字以外の文字（"-" や "." など）は静的な文字として表示します。',
      "prefix / suffix は前後に付加する文字列です。桁区切りや通貨記号の整形は呼び出し側で行います。",
      "同じ桁数の範囲では横幅が変わらず、数字だけが切り替わります。",
    ],
    related: ["status-pill", "kyupon-reaction"],
  },
  {
    slug: "undo-toast-grain",
    title: "UndoToastGrain",
    subtitle: "元に戻すトースト",
    group: "signature",
    description:
      "元に戻す操作を備えたトースト通知です。表示中は下部のゲージが durationMs かけて減っていき、時間切れで onDismiss、元に戻すボタンで onUndo が呼ばれます。",
    components: ["UndoToastGrain"],
    keywords: [
      "toast",
      "undo",
      "snackbar",
      "トースト",
      "元に戻す",
      "通知",
      "durationMs",
      "aria-live",
    ],
    examples: [
      {
        id: "inline",
        title: "インライン表示・元に戻す・再表示",
        description:
          "inline でプレビュー内に表示します。ボタンから表示し、元に戻すを押すと onUndo、時間切れで onDismiss が呼ばれます。閉じた後は再表示できます。",
        code: `function UndoToastGrainDemo() {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const [log, setLog] = useState("まだ表示していません");

  function show() {
    setOpen(true);
    setShown(true);
    setLog("表示中: 6 秒後に自動で閉じます");
  }

  return (
    <DemoCol>
      {open ? null : (
        <Button size="sm" variant="secondary" onClick={show}>
          {shown ? "もう一度表示" : "トーストを表示"}
        </Button>
      )}
      <UndoToastGrain
        inline
        open={open}
        durationMs={6000}
        message="メッセージをアーカイブしました"
        onDismiss={() => {
          setOpen(false);
          setLog("時間切れで閉じました（onDismiss）");
        }}
        onUndo={() => {
          setOpen(false);
          setLog("元に戻すが押されました（onUndo）");
        }}
      />
      <span aria-live="polite" style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
        {log}
      </span>
    </DemoCol>
  );
}`,
        render: () => <UndoToastGrainDemo />,
      },
      {
        id: "custom-label",
        title: "undoLabel と短い durationMs",
        description:
          'ボタンから表示する例です。undoLabel="取り消す"、durationMs=3000 に設定しています。',
        code: `function UndoToastGrainCustomDemo() {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState("まだ表示していません");

  return (
    <DemoCol>
      {open ? null : (
        <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
          トーストを表示
        </Button>
      )}
      <UndoToastGrain
        inline
        open={open}
        undoLabel="取り消す"
        durationMs={3000}
        message="下書きを削除しました"
        onDismiss={() => {
          setOpen(false);
          setLog("3 秒経過で閉じました");
        }}
        onUndo={() => {
          setOpen(false);
          setLog("削除を取り消しました");
        }}
      />
      <span aria-live="polite" style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
        {log}
      </span>
    </DemoCol>
  );
}`,
        render: () => <UndoToastGrainCustomDemo />,
      },
    ],
    props: [
      {
        name: "open",
        type: "boolean",
        description: "必須。true の間だけ表示し、ゲージのカウントダウンを開始します。",
      },
      {
        name: "message",
        type: "string",
        description: "必須。トーストに表示するメッセージ。",
      },
      {
        name: "onUndo",
        type: "() => void",
        description: "必須。元に戻すボタンが押されたときに呼ばれます。",
      },
      {
        name: "onDismiss",
        type: "() => void",
        description: "必須。ゲージが尽きて時間切れになったときに呼ばれます。",
      },
      {
        name: "undoLabel",
        type: "string",
        defaultValue: 'i18n 既定 "元に戻す"',
        description: "元に戻すボタンのラベル。",
      },
      {
        name: "durationMs",
        type: "number",
        defaultValue: "4000",
        description: "自動で閉じるまでの時間（ミリ秒）。ゲージのアニメーション時間にも使われます。",
      },
      {
        name: "inline",
        type: "boolean",
        defaultValue: "false",
        description:
          "true でビューポート下部の固定表示ではなく、親コンテナ内のインライン表示になります。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。",
      },
    ],
    a11y: [
      '<output aria-live="polite"> でメッセージとボタンを通知します。自動消去される通知は、必要に応じて durationMs を延ばすか inline で常時表示にして時間切れを避けてください。',
      "元に戻すボタンはネイティブ button で、Tab で移動し Enter / Space で実行できます。ボタンの高さは 36px のため、モバイルで重要な操作なら余白を確保してください。",
      'ゲージ（残り時間）は aria-hidden="true" の装飾で、時間の経過は読み上げられません。自動消去する場合は、消える前に操作できる時間を十分に取ってください。',
      "元に戻すボタンを押してもトーストは自動で閉じません。onUndo 内で open を false にする必要があります。閉じる瞬間にフォーカスがボタン上にある場合、フォーカスは失われるため、親側でフォーカス戻しを検討してください。",
      "inline=false の固定表示は下部に safe-area を考慮して配置されます。prefers-reduced-motion では CSS の浮上アニメーションが無効になりますが、残り時間ゲージの WAAPI は durationMs で進行します。",
    ],
    notes: [
      "open が false のときは null を返します。true の間だけ WAAPI のゲージが動き、finish 時に onDismiss を 1 回呼びます。",
      "onUndo はゲージのアニメーションをキャンセルしてから呼ばれます。open を false にしないと表示されたままになります。",
      "同じトーストを再表示するには、一度 open を false にしてから true に戻すか、再マウントしてください。",
    ],
    related: ["confirm-swap-button", "status-pill"],
  },
  {
    slug: "elastic-otp-input",
    title: "ElasticOtpInput",
    subtitle: "伸縮 OTP 入力",
    group: "signature",
    description:
      "1 つのネイティブ入力に文字を集約し、見た目は桁ごとのセルで表示する OTP 入力です。全角数字を半角へ正規化し、桁がそろうと「ポロロン」と完了表示になって onComplete が呼ばれます。",
    components: ["ElasticOtpInput"],
    keywords: [
      "otp",
      "one-time-code",
      "verification",
      "認証コード",
      "ワンタイム",
      "入力",
      "inputMode",
      "error",
    ],
    examples: [
      {
        id: "full",
        title: "6 桁入力・エラー切り替え・クリア",
        description:
          "制御値として扱い、onComplete とエラー状態の切り替え、クリアを確認できます。全角数字は半角へ正規化されます。",
        code: `function ElasticOtpInputDemo() {
  const [code, setCode] = useState("");
  const [completed, setCompleted] = useState(null);
  const [error, setError] = useState(false);

  return (
    <DemoCol>
      <ElasticOtpInput
        ariaLabel="6 桁の認証コード"
        length={6}
        value={code}
        error={error}
        onValueChange={(value) => {
          setCode(value);
          if (value.length < 6) {
            setCompleted(null);
          }
        }}
        onComplete={setCompleted}
      />
      <DemoRow>
        <Button
          size="sm"
          variant={error ? "danger" : "secondary"}
          onClick={() => {
            setError((value) => !value);
            setCompleted(null);
          }}
        >
          {error ? "エラーを解除" : "エラー状態にする"}
        </Button>
        <Button
          size="sm"
          variant="soft"
          onClick={() => {
            setCode("");
            setError(false);
            setCompleted(null);
          }}
        >
          クリア
        </Button>
        <span aria-live="polite" style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
          value: {code || "（空）"} / 完了コールバック: {completed ?? "未完了"}
        </span>
      </DemoRow>
    </DemoCol>
  );
}`,
        render: () => <ElasticOtpInputDemo />,
      },
      {
        id: "four-digits",
        title: "4 桁のコード",
        description:
          "length=4 の例です。length は 4〜6 にクランプされ、4 桁そろうと完了表示になります。",
        code: `function ElasticOtpInputFourDemo() {
  const [code, setCode] = useState("");
  const [completed, setCompleted] = useState(null);

  return (
    <DemoCol>
      <ElasticOtpInput
        ariaLabel="4 桁の確認コード"
        length={4}
        value={code}
        onValueChange={(value) => {
          setCode(value);
          if (value.length < 4) {
            setCompleted(null);
          }
        }}
        onComplete={setCompleted}
      />
      <span aria-live="polite" style={{ fontSize: "0.75rem", color: "var(--i484-muted)" }}>
        value: {code || "（空）"} / 完了コールバック: {completed ?? "未完了"}
      </span>
    </DemoCol>
  );
}`,
        render: () => <ElasticOtpInputFourDemo />,
      },
    ],
    props: [
      {
        name: "value",
        type: "string",
        description: "制御用の入力値。省略時は内部 state で管理します。",
      },
      {
        name: "length",
        type: "number",
        defaultValue: "6",
        description: "桁数。4〜6 にクランプされます。",
      },
      {
        name: "error",
        type: "boolean",
        defaultValue: "false",
        description: "エラー表示。枠線が danger 色になりシェイクし、完了スタイルを抑止します。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: 'i18n 既定 "認証コード"',
        description: "内部の input に付与するアクセシブル名。",
      },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        description: "正規化済みの入力値が変わるたびに通知します。",
      },
      {
        name: "onComplete",
        type: "(code: string) => void",
        description: "桁が maxLen に達したときに、完成したコードを受け取ります。",
      },
      {
        name: "className",
        type: "string",
        description: "追加クラス。外側の label ラッパーに適用されます。",
      },
    ],
    a11y: [
      '実際にフォーカスを受けるのは 1 つの input（opacity 0.001 で重ねたネイティブ入力）で、aria-label（既定は i18n の「認証コード」）、inputMode="numeric"、autoComplete="one-time-code"、maxLength を持ちます。スクリーンリーダーでは 1 つの認証コード入力として扱われます。',
      '桁ごとのセルは aria-hidden="true" の視覚表示で、フォーカス中のセルは枠線とアクセントカラーで示されます。Tab は入力全体で 1 停止です。',
      "error は枠線とシェイクの視覚表現のみで、aria-invalid やエラーテキストは自動付与されません。呼び出し側でエラー説明を表示し、必要なら周囲に関連付けを用意してください。",
      "onComplete は桁が maxLen に達した時点で呼ばれ、error=true でも発火します。完了の可否は呼び出し側で error を含めて判定してください。",
      "入力セルは高さ 46px。エラーシェイクと粒のポップは prefers-reduced-motion で無効になります（キャレットの点滅は残ります）。",
    ],
    notes: [
      "length は 4〜6 にクランプされ、既定は 6 です。6 桁を超える指定は 6、4 桁未満は 4 になります。",
      "全角数字（０〜９）は半角へ変換され、数字以外の文字は除去して先頭から maxLen 桁まで使います。ペースト時も同様に正規化されます。",
      "value を渡すと制御、未指定時は内部 state で管理します。onValueChange で正規化済みの値を通知します。",
      "className は外側の label ラッパーに適用されます。name や disabled は持たないため、ネイティブフォーム送信には別途 hidden input などを用意してください。",
    ],
    related: ["status-pill", "undo-toast-grain"],
  },
];
