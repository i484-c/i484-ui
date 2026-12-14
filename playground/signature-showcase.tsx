import {
  BookmarkSimple,
  Camera,
  Copy,
  PaperPlaneTilt,
  ShareNetwork,
} from "@phosphor-icons/react";
import { memo, useState } from "react";
import {
  Badge,
  Button,
  CopyButton,
  DetentSlider,
  FlipGrainCard,
  HoldConfirmButton,
  KineticCounter,
  KyuponReaction,
  PeelRevealCard,
  PororonRating,
  PororonStack,
  SwipeDismissCard,
  ThumbBloomAction,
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

function SignatureGrainsSectionImpl() {
  const [holdCount, setHoldCount] = useState(0);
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

  return (
    <section className={styles.section}>
      <header className={styles.sectionHead}>
        <h2 className={styles.sectionTitle}>
          <span aria-hidden="true" className={styles.titleDot} />
          シグネチャー粒ライブラリ — そのまま import できる 10 コンポーネント
        </h2>
        <span className={styles.sectionNote}>
          すべてモバイル優先（44px 以上タップ領域）・キーボード対応・GPU
          合成・骨格カクンゼロ
        </span>
      </header>

      <div className={styles.grid}>
        {/* S-01: HoldConfirmButton */}
        <SigCard
          badge="実用"
          componentName="HoldConfirmButton"
          desc="長押しで和顔料ゲージが溜まり、満タンで栓が抜けるように確定。途中離しはすーっと戻ります。"
          id="S-01"
          recipe="ぐーっ → きゅぽんっ"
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
              確定回数: {holdCount}（キーボード Space / Enter 長押し対応）
            </span>
          </div>
        </SigCard>

        {/* S-02: PororonStack */}
        <SigCard
          badge="実用"
          componentName="PororonStack"
          desc="任意の子要素を能動トリガーで上限6粒アルペジオ展開＆下向き粒こぼれ解除できる汎用コンテナ。"
          id="S-02"
          recipe="すーっ → ポロロン / 下"
          title="ポロロン汎用スタック"
        >
          <div className={styles.pororonColumn}>
            <div className={styles.pororonRow}>
              <Button onClick={replayPororon} size="sm" variant="primary">
                ポロロン展開
              </Button>
              <Button onClick={dropPororon} size="sm" variant="secondary">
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

        {/* S-03: KyuponReaction */}
        <SigCard
          badge="実用"
          componentName="KyuponReaction"
          desc="押し込み溜めからアイコン切替＋4粒スパーク＋桁ズレなしの数字ロールを1コンポーネントに凝縮。"
          id="S-03"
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

        {/* S-04: PororonRating */}
        <SigCard
          badge="実用"
          componentName="PororonRating"
          desc="44px 粒ボタンを左から波打って点灯させ、到達した最後の1粒だけきゅぽんっと決めます。"
          id="S-04"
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

        {/* S-05: DetentSlider */}
        <SigCard
          badge="実用"
          componentName="DetentSlider"
          desc="目盛りごとにカチッと吸い付き、タッチ中は指で隠れない位置に現在地ポップが浮き上がります。"
          id="S-05"
          recipe="カチッ → ぷるん"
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

        {/* S-06: FlipGrainCard */}
        <SigCard
          badge="実用"
          componentName="FlipGrainCard"
          desc="1px 黒線の角丸キューブのまま、タップで表面（要約）と裏面（詳細・仕様）を歯切れよく反転。"
          id="S-06"
          recipe="むにっ → くるん → ぷるん"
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

        {/* S-07: SwipeDismissCard */}
        <SigCard
          badge="実用"
          componentName="SwipeDismissCard"
          desc="左へスワイプ（または×）でシャッと抜け、下の粒が CSS Grid 0fr ですーっと滑らかに詰まります。"
          id="S-07"
          recipe="すーっ → シャッ"
          title="スワイプ解除＋骨格詰め"
        >
          <div className={styles.pororonColumn}>
            {swipeItems.length === 0 ? (
              <Button
                onClick={() => setSwipeItems(SWIPE_SEED)}
                size="sm"
                variant="secondary"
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

        {/* S-08: KineticCounter */}
        <SigCard
          badge="実用"
          componentName="KineticCounter"
          desc="i484 Mono の等幅数字が桁ごとに独立して縦ロール。横幅が揺れず骨格を崩しません。"
          id="S-08"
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

        {/* S-09: ThumbBloomAction */}
        <SigCard
          badge="飛び道具"
          componentName="ThumbBloomAction"
          desc="親指タップで4つの小粒アクションが扇状にポロロンと咲き、選んだ瞬間に収まります。"
          id="S-09"
          recipe="むにっ → ポロロン → きゅぽんっ"
          title="親指扇bloomアクション"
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

        {/* S-10: PeelRevealCard */}
        <SigCard
          badge="飛び道具"
          componentName="PeelRevealCard"
          desc="タップまたは左スワイプで和紙ラベルのようにすーっとめくれ、裏側の秘密メモが覗きます。"
          id="S-10"
          recipe="めくっ → すーっ"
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
      </div>
    </section>
  );
}

export const SignatureGrainsSection = memo(SignatureGrainsSectionImpl);
