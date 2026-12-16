import {
  BookmarkSimple,
  Camera,
  Copy,
  PaperPlaneTilt,
  ShareNetwork,
} from "@phosphor-icons/react";
import { memo, useState } from "react";
import type { StatusPillTone } from "../src/index.ts";
import {
  Badge,
  BatchActionTray,
  BottomSheet,
  Button,
  CollapseGrain,
  CompareCurtain,
  ConfirmSwapButton,
  CopyButton,
  DetentSlider,
  ElasticOtpInput,
  FlipGrainCard,
  HoldConfirmButton,
  KineticCounter,
  KyuponReaction,
  PeelRevealCard,
  PororonRating,
  PororonStack,
  StatusPill,
  SwipeDismissCard,
  ThumbBloomAction,
  ThumbSnapSheet,
  UndoToastGrain,
} from "../src/index.ts";
import styles from "./motion-catalog.module.css";

interface SigCardProps {
  badge?: string;
  children: React.ReactNode;
  componentName: string;
  desc: string;
  id: string;
  recipe: string;
  title: string;
}

function SigCard({
  id,
  componentName,
  title,
  recipe,
  desc,
  badge,
  children,
}: SigCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.cardHead}>
        <div className={styles.cardTitleGroup}>
          <div className={styles.cardMetaRow}>
            <span className={styles.cardId}>{id}</span>
            <span className={styles.recipeTag}>{recipe}</span>
            {badge ? <span className={styles.pickBadge}>{badge}</span> : null}
          </div>
          <h3 className={styles.cardTitle}>
            {title}{" "}
            <span className={styles.pororonHint}>({componentName})</span>
          </h3>
        </div>
        <CopyButton
          label="import"
          value={`import { ${componentName} } from "@ishibashi/i484-ui";`}
        />
      </div>
      <div className={styles.stage}>{children}</div>
      <p className={styles.cardDesc}>{desc}</p>
    </article>
  );
}

const SWIPE_SEED = [
  { id: "s1", label: "和顔料トークンを更新" },
  { id: "s2", label: "モバイル幅で44px確認" },
] as const;

const PORORON_CHIPS = ["藍", "朱", "常盤", "黄蘗", "藤墨", "灰茶"] as const;

const PILL_STATES: readonly {
  detail?: string;
  label: string;
  tone: StatusPillTone;
}[] = [
  { tone: "idle", label: "待機中" },
  { tone: "active", label: "同期中", detail: "3ファイルを更新" },
  { tone: "done", label: "完了", detail: "すべて最新です" },
  { tone: "error", label: "再試行", detail: "オフライン検出" },
];

function SignatureGrainsSectionImpl() {
  const [holdCount, setHoldCount] = useState(0);
  const [swapCount, setSwapCount] = useState(0);
  const [collapseOpen, setCollapseOpen] = useState(false);
  const [pillIdx, setPillIdx] = useState(0);
  const [pororonKey, setPororonKey] = useState(0);
  const [pororonDropping, setPororonDropping] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(24);
  const [saved, setSaved] = useState(true);
  const [rating, setRating] = useState(4);
  const [detentVal, setDetentVal] = useState(50);
  const [swipeItems, setSwipeItems] =
    useState<readonly { id: string; label: string }[]>(SWIPE_SEED);
  const [counterVal, setCounterVal] = useState(128);
  const [bloomMsg, setBloomMsg] = useState("＋ボタンをタップして扇展開");
  const [undoOpen, setUndoOpen] = useState(false);
  const [undoMsg, setUndoMsg] = useState("削除後に元へ戻せます");
  const [otpVal, setOtpVal] = useState("");
  const [otpDone, setOtpDone] = useState(false);
  const [batchCount, setBatchCount] = useState(2);

  function replayPororon() {
    setPororonDropping(false);
    setPororonKey((n) => n + 1);
  }

  function dropPororon() {
    setPororonDropping(true);
    window.setTimeout(() => {
      setPororonDropping(false);
      setPororonKey((n) => n + 1);
    }, 360);
  }

  const activePill = PILL_STATES[pillIdx] ?? PILL_STATES[0];

  return (
    <section className={styles.section}>
      <header className={styles.sectionHead}>
        <h2 className={styles.sectionTitle}>
          <span aria-hidden="true" className={styles.titleDot} />
          本体昇格済みシグネチャー粒（19 コンポーネント・import 可）
        </h2>
        <span className={styles.sectionNote}>
          「よく使う × ちょいむず」を本体へ集約。44px
          タップ領域・キーボード対応・GPU 合成
        </span>
      </header>

      <div className={styles.grid}>
        {/* S-01: BottomSheet */}
        <SigCard
          badge="モバイル本命"
          componentName="BottomSheet"
          desc="下端からすーっとせり上がり、上部ハンドルを下スワイプで閉じられるモバイル標準シート。"
          id="S-01"
          recipe="すーっ"
          title="スワイプ閉じボトムシート"
        >
          <BottomSheet
            title="モバイル用ボトムシート"
            trigger={
              <Button size="md" variant="primary">
                シートを開く
              </Button>
            }
          >
            <p className={styles.cardDesc}>
              上のバーを下方向へスワイプすると、指に 1:1
              追従して閉じられます。iOS の safe-area と Esc キーにも対応。
            </p>
            <PororonStack>
              <Badge tone="accent">safe-area 対応</Badge>
              <Badge tone="soft">下スワイプ閉じ</Badge>
              <Badge tone="soft">無反射すーっ</Badge>
            </PororonStack>
          </BottomSheet>
        </SigCard>

        {/* S-02: ConfirmSwapButton */}
        <SigCard
          badge="誤操作防止"
          componentName="ConfirmSwapButton"
          desc="1回押すと「本当に削除 / ×」へ幅ロックのまま切替。4秒経過または × で自動解除されます。"
          id="S-02"
          recipe="むにっ → ぷるん / きゅぽんっ"
          title="2段階確認スワップボタン"
        >
          <div className={styles.pororonColumn}>
            <ConfirmSwapButton
              confirmLabel="本当に削除"
              idleLabel="項目を削除"
              onConfirm={() => setSwapCount((n) => n + 1)}
            />
            <span className={styles.pororonFixedHint}>
              実行回数: {swapCount}
            </span>
          </div>
        </SigCard>

        {/* S-03: HoldConfirmButton */}
        <SigCard
          badge="誤操作防止"
          componentName="HoldConfirmButton"
          desc="長押しで和顔料ゲージが溜まり、満タンで栓が抜けるように確定。途中離しはすーっと戻ります。"
          id="S-03"
          recipe="むにっ → すーっ → きゅぽんっ"
          title="長押しゲージ確定ボタン"
        >
          <div className={styles.pororonColumn}>
            <HoldConfirmButton
              confirmedLabel="実行しました"
              holdingLabel="そのまま長押し..."
              idleLabel="長押しで確定"
              onConfirm={() => setHoldCount((n) => n + 1)}
            />
            <span className={styles.pororonFixedHint}>
              確定回数: {holdCount}（Space / Enter 長押し対応）
            </span>
          </div>
        </SigCard>

        {/* S-04: CollapseGrain */}
        <SigCard
          badge="骨格すーっ"
          componentName="CollapseGrain"
          desc="CSS Grid 0fr ↔ 1fr で開閉時のカクンをゼロにする汎用コンテナ。フィルタや補足欄にそのまま使えます。"
          id="S-04"
          recipe="すーっ"
          title="歪まない高さ開閉コンテナ"
        >
          <div className={styles.pororonColumn}>
            <Button
              onClick={() => setCollapseOpen((v) => !v)}
              size="sm"
              variant="secondary"
            >
              {collapseOpen ? "詳細を閉じる" : "詳細を開く"}
            </Button>
            <CollapseGrain open={collapseOpen}>
              <div className={styles.pororonNotifCard}>
                開閉しても中の文字が歪まず、周囲の骨格もすーっと滑らかに伸縮します。
              </div>
            </CollapseGrain>
          </div>
        </SigCard>

        {/* S-05: StatusPill */}
        <SigCard
          badge="実用"
          componentName="StatusPill"
          desc="待機中はコンパクトな粒で、処理中・完了・エラー時だけ横にすーっと伸びて詳細を表示します。"
          id="S-05"
          recipe="すーっ + きゅぽんっ"
          title="伸縮ステータス粒"
        >
          <div className={styles.pororonColumn}>
            <StatusPill
              detail={activePill?.detail}
              label={activePill?.label ?? "待機中"}
              tone={activePill?.tone ?? "idle"}
            />
            <Button
              onClick={() => setPillIdx((i) => (i + 1) % PILL_STATES.length)}
              size="sm"
              variant="soft"
            >
              状態を次へ進める
            </Button>
          </div>
        </SigCard>

        {/* S-06: PororonStack */}
        <SigCard
          badge="実用"
          componentName="PororonStack"
          desc="任意の子要素を能動トリガーで上限6粒アルペジオ展開＆下向き粒こぼれ解除できる汎用コンテナ。"
          id="S-06"
          recipe="すーっ → ポロロン / 下"
          title="ポロロン汎用スタック"
        >
          <div className={styles.pororonColumn}>
            <div className={styles.pororonRow}>
              <Button onClick={replayPororon} size="sm" variant="primary">
                ポロロン展開
              </Button>
              <Button onClick={dropPororon} size="sm" variant="ghost">
                粒こぼれ
              </Button>
            </div>
            <PororonStack dropping={pororonDropping} triggerKey={pororonKey}>
              {PORORON_CHIPS.map((label) => (
                <Badge key={label} tone="soft">
                  {label}
                </Badge>
              ))}
            </PororonStack>
          </div>
        </SigCard>

        {/* S-07: KyuponReaction */}
        <SigCard
          badge="実用"
          componentName="KyuponReaction"
          desc="押し込み溜めからアイコン切替＋4粒スパーク＋桁ズレなしの数字ロールを1コンポーネントに凝縮。"
          id="S-07"
          recipe="むにっ → きゅぽんっ"
          title="感情リアクション粒"
        >
          <div className={styles.pororonRow}>
            <KyuponReaction
              active={liked}
              count={likeCount}
              label="いいね"
              onActiveChange={(next) => {
                setLiked(next);
                setLikeCount((c) => (next ? c + 1 : c - 1));
              }}
            />
            <KyuponReaction
              active={saved}
              icon={
                <BookmarkSimple size={16} weight={saved ? "fill" : "bold"} />
              }
              label="保存"
              onActiveChange={setSaved}
            />
          </div>
        </SigCard>

        {/* S-08: PororonRating */}
        <SigCard
          badge="実用"
          componentName="PororonRating"
          desc="44px 粒ボタンを左から波打って点灯させ、到達した最後の1粒だけきゅぽんっと決めます。"
          id="S-08"
          recipe="ポロロン → きゅぽんっ"
          title="波及レーティング粒"
        >
          <div className={styles.pororonColumn}>
            <PororonRating onValueChange={setRating} value={rating} />
            <span className={styles.pororonFixedHint}>
              現在の評価: ★ {rating} / 5
            </span>
          </div>
        </SigCard>

        {/* S-09: DetentSlider */}
        <SigCard
          badge="実用"
          componentName="DetentSlider"
          desc="指にすーっと連続追従しながら目盛り付近で柔らかく引き寄せられ、離すとぷるんと弾性着地します。"
          id="S-09"
          recipe="すーっ → ぷるん"
          title="目盛り吸着スライダー"
        >
          <DetentSlider
            label="色寄せステップ"
            max={100}
            min={0}
            onValueChange={setDetentVal}
            step={25}
            unit="%"
            value={detentVal}
          />
        </SigCard>

        {/* S-10: FlipGrainCard */}
        <SigCard
          badge="実用"
          componentName="FlipGrainCard"
          desc="1px 黒線の角丸キューブのまま、タップで表面（要約）と裏面（詳細・仕様）を歯切れよく反転。"
          id="S-10"
          recipe="むにっ → すーっ → ぷるん"
          title="表裏反転キューブカード"
        >
          <FlipGrainCard
            back={
              <>
                <span className={styles.cardId}>BACK / SPEC</span>
                <strong>radius: 14px / outline: 1px</strong>
                <span className={styles.pororonHint}>もう一度タップで戻る</span>
              </>
            }
            front={
              <>
                <span className={styles.cardId}>FRONT / GRAIN</span>
                <strong>タップして裏返す</strong>
                <span className={styles.pororonHint}>3D くるん反転</span>
              </>
            }
          />
        </SigCard>

        {/* S-11: SwipeDismissCard */}
        <SigCard
          badge="実用"
          componentName="SwipeDismissCard"
          desc="掴むとむにっと沈み、左へすーっと引くと閾値で完了粒がきゅぽんっ。離すと実測高さをすーっと詰め、未満ならぷるんと戻ります。"
          id="S-11"
          recipe="むにっ → きゅぽんっ → すーっ"
          title="スワイプ解除＋骨格詰め"
        >
          <div className={styles.pororonColumn} style={{ gap: 0 }}>
            {swipeItems.length === 0 ? (
              <Button
                onClick={() => setSwipeItems(SWIPE_SEED)}
                size="sm"
                variant="soft"
              >
                カードを戻す
              </Button>
            ) : (
              swipeItems.map((item) => (
                <SwipeDismissCard
                  dismissLabel="完了"
                  key={item.id}
                  onDismiss={() =>
                    setSwipeItems((prev) =>
                      prev.filter((x) => x.id !== item.id)
                    )
                  }
                >
                  <span>{item.label}</span>
                </SwipeDismissCard>
              ))
            )}
          </div>
        </SigCard>

        {/* S-12: KineticCounter */}
        <SigCard
          badge="実用"
          componentName="KineticCounter"
          desc="Recursive Patched の等幅数字が桁ごとに独立して縦ロール。横幅が揺れず骨格を崩しません。"
          id="S-12"
          recipe="すーっ + ぷるん"
          title="桁独立ロールカウンター"
        >
          <div className={styles.pororonColumn}>
            <KineticCounter prefix="¥" value={counterVal} />
            <div className={styles.pororonRow}>
              <Button
                onClick={() => setCounterVal((n) => Math.max(0, n - 17))}
                size="sm"
                variant="secondary"
              >
                -17
              </Button>
              <Button
                onClick={() => setCounterVal((n) => n + 23)}
                size="sm"
                variant="primary"
              >
                +23
              </Button>
            </div>
          </div>
        </SigCard>

        {/* S-13: ThumbBloomAction */}
        <SigCard
          badge="飛び道具"
          componentName="ThumbBloomAction"
          desc="親指タップで4つの小粒アクションが扇状にポロロンと咲き、選んだ瞬間に収まります。"
          id="S-13"
          recipe="むにっ → ポロロン → きゅぽんっ"
          title="親指扇 bloom アクション"
        >
          <div className={styles.pororonColumn}>
            <ThumbBloomAction
              items={[
                {
                  id: "cam",
                  label: "写真",
                  icon: <Camera size={17} weight="bold" />,
                  onSelect: () => setBloomMsg("「写真」を選択"),
                },
                {
                  id: "copy",
                  label: "コピー",
                  icon: <Copy size={17} weight="bold" />,
                  onSelect: () => setBloomMsg("「コピー」を選択"),
                },
                {
                  id: "send",
                  label: "送信",
                  icon: <PaperPlaneTilt size={17} weight="bold" />,
                  onSelect: () => setBloomMsg("「送信」を選択"),
                },
                {
                  id: "share",
                  label: "共有",
                  icon: <ShareNetwork size={17} weight="bold" />,
                  onSelect: () => setBloomMsg("「共有」を選択"),
                },
              ]}
            />
            <span className={styles.pororonFixedHint}>{bloomMsg}</span>
          </div>
        </SigCard>

        {/* S-14: PeelRevealCard */}
        <SigCard
          badge="飛び道具"
          componentName="PeelRevealCard"
          desc="タップまたは左スワイプで和紙ラベルのようにすーっとめくれ、裏側の秘密メモが覗きます。"
          id="S-14"
          recipe="むにっ → すーっ"
          title="和紙めくりリビール粒"
        >
          <PeelRevealCard
            cover={
              <div>
                <strong>秘密のトークンを見る</strong>
                <div className={styles.pororonHint}>タップ or 左スワイプ</div>
              </div>
            }
            reveal={
              <div>
                <span className={styles.cardId}>SECRET TOKEN</span>
                <div>
                  <code>--i484-pororon-step: 38ms</code>
                </div>
              </div>
            }
            tabLabel="めくる"
          />
        </SigCard>

        {/* S-15: UndoToastGrain */}
        <SigCard
          badge="Phase B"
          componentName="UndoToastGrain"
          desc="WAAPI scaleX で残時間ゲージを同期。ゲージが尽きる前に押下で即復元できます。"
          id="S-15"
          recipe="ぷるん + すーっ → きゅぽんっ"
          title="取り消しゲージ付きトースト"
        >
          <div className={styles.pororonColumn}>
            {undoOpen ? (
              <UndoToastGrain
                durationMs={4500}
                inline
                message="1件アーカイブしました"
                onDismiss={() => {
                  setUndoOpen(false);
                  setUndoMsg("時間経過で確定しました");
                }}
                onUndo={() => {
                  setUndoOpen(false);
                  setUndoMsg("元に戻しました（きゅぽんっ）");
                }}
                open={undoOpen}
              />
            ) : (
              <Button
                onClick={() => {
                  setUndoOpen(true);
                  setUndoMsg("ゲージ進行中（押下で即復元）");
                }}
                size="sm"
                variant="primary"
              >
                アーカイブを実行して試す
              </Button>
            )}
            <span className={styles.pororonFixedHint}>{undoMsg}</span>
          </div>
        </SigCard>

        {/* S-16: CompareCurtain */}
        <SigCard
          badge="Phase B"
          componentName="CompareCurtain"
          desc="clip-path と pan-y で縦スクロールを邪魔せず2面比較。矢印キーの0ms微調整にも対応。"
          id="S-16"
          recipe="すーっ + むにっ → ぷるん"
          title="2面スライド比較カーテン"
        >
          <CompareCurtain
            after={
              <div
                data-i484-theme="dark"
                style={{
                  padding: "40px 10px 12px 54px",
                  textAlign: "right",
                  background: "var(--i484-syrup)",
                  color: "var(--i484-ink)",
                  fontSize: "11px",
                }}
              >
                <strong>ダーク土台</strong>
                <div>濃シロップ</div>
              </div>
            }
            afterLabel="DARK"
            before={
              <div
                data-i484-theme="light"
                style={{
                  padding: "40px 54px 12px 10px",
                  background: "var(--i484-syrup)",
                  color: "var(--i484-ink)",
                  fontSize: "11px",
                }}
              >
                <strong>ライト土台</strong>
                <div>澄シロップ</div>
              </div>
            }
            beforeLabel="LIGHT"
          />
        </SigCard>

        {/* S-17: ElasticOtpInput */}
        <SigCard
          badge="Phase B"
          componentName="ElasticOtpInput"
          desc="透過単一input＋6粒角丸キューブ。ペースト・自動補完対応、6桁完了でポロロン点灯します。"
          id="S-17"
          recipe="むにっ → きゅぽんっ → ポロロン"
          title="6粒弾力 OTP 入力"
        >
          <div className={styles.pororonColumn}>
            <ElasticOtpInput
              onComplete={() => setOtpDone(true)}
              onValueChange={(next) => {
                setOtpVal(next);
                if (next.length < 6) {
                  setOtpDone(false);
                }
              }}
              value={otpVal}
            />
            <span className={styles.pororonFixedHint}>
              {otpDone
                ? "6桁完了！（ポロロン点灯）"
                : "数字6桁を入力 / ペースト"}
            </span>
          </div>
        </SigCard>

        {/* S-18: BatchActionTray */}
        <SigCard
          badge="Phase B"
          componentName="BatchActionTray"
          desc="複数選択で浮上し、KineticCounter で件数をロールしつつ操作粒をポロロン展開。"
          id="S-18"
          recipe="きゅぽんっ → ポロロン → すーっ"
          title="複数選択アクション・トレイ"
        >
          <div className={styles.pororonColumn}>
            <div className={styles.pororonRow}>
              <Button
                onClick={() => setBatchCount((n) => n + 1)}
                size="sm"
                variant="secondary"
              >
                +1 選択
              </Button>
              <Button
                onClick={() => setBatchCount(0)}
                size="sm"
                variant="ghost"
              >
                0件にする
              </Button>
            </div>
            <BatchActionTray
              actions={[
                {
                  id: "tag",
                  label: "タグ",
                  onSelect: () => setBatchCount((n) => n),
                },
                {
                  id: "del",
                  label: "削除",
                  danger: true,
                  onSelect: () => setBatchCount(0),
                },
              ]}
              count={batchCount}
              inline
              onClear={() => setBatchCount(0)}
            />
          </div>
        </SigCard>

        {/* S-19: ThumbSnapSheet */}
        <SigCard
          badge="Phase B"
          componentName="ThumbSnapSheet"
          desc="高さ84dvh固定＋translate3dでハーフ／フル2段階吸着。フル到達時に追加ツールがポロロン展開。"
          id="S-19"
          recipe="すーっ → ぷるん → ポロロン"
          title="2段階デテント吸着シート"
        >
          <ThumbSnapSheet
            fullContent={
              <>
                <span className={styles.cardId}>FULL DETENT TOOLS</span>
                <PororonStack>
                  <Badge tone="accent">詳細フィルタ</Badge>
                  <Badge tone="soft">書き出し</Badge>
                  <Badge tone="soft">共有リンク</Badge>
                </PororonStack>
              </>
            }
            title="ハーフ / フル吸着シート"
            trigger={
              <Button size="md" variant="primary">
                2段階シートを開く
              </Button>
            }
          >
            <p className={styles.cardDesc}>
              上のバーを上へ引き上げる（または「全画面」タップ）とフル展開し、下部に追加ツールがポロロン展開します。
            </p>
          </ThumbSnapSheet>
        </SigCard>
      </div>
    </section>
  );
}

export const SignatureGrainsSection = memo(SignatureGrainsSectionImpl);
