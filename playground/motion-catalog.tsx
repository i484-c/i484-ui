import { ArrowCounterClockwise, ArrowsClockwise } from "@phosphor-icons/react";
import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { useState } from "react";
import { Button, SegmentedControl } from "../src/index.ts";
import styles from "./motion-catalog.module.css";
import {
  KyuponSaveDemo,
  OneShapeNeverCutDemo,
  OptimisticUpdateDemo,
  StampLandingDemo,
  SubmitSuccessMorphDemo,
  TwoBeatSaveDemo,
  TwoStepConfirmDemo,
} from "./motion-demos/confirm-demos.tsx";
import {
  CheckboxStrokeDemo,
  FocusGrainInputDemo,
  IconSwapDemo,
  KyuponFavoriteDemo,
  KyuponUnlockDemo,
  MultiChipDemo,
  SplitEdgePillDemo,
  SpringySwitchDemo,
  StepperGrainDemo,
} from "./motion-demos/control-demos.tsx";
import {
  DynamicIslandDemo,
  KyuponPinDemo,
  MiniToastStackDemo,
  NumberTickerDemo,
  ShakeAndBadgeDemo,
  SkeletonResolveDemo,
  StepDotsDemo,
} from "./motion-demos/feedback-demos.tsx";
import {
  BreadcrumbGrainDemo,
  CascadeMenuDemo,
  MiniSheetDemo,
  OriginPopoverDemo,
  RadialBloomDemo,
  SnappyTooltipDemo,
} from "./motion-demos/overlay-demos.tsx";
import {
  CardSpotlightDemo,
  FilterReflowDemo,
  GrainAddRemoveDemo,
  HoverLiftDemo,
  IntrinsicExpandDemo,
  SharedDetailMorphDemo,
  StackedDeckDemo,
} from "./motion-demos/surface-demos.tsx";

type CatalogCategory =
  | "all"
  | "confirm"
  | "controls"
  | "surface"
  | "overlay"
  | "feedback";

type SpeedPreset = "0.5" | "1" | "1.5";

interface MotionCardFrameProps {
  badge?: string;
  children: ReactNode;
  desc: string;
  id: string;
  recipe: string;
  title: string;
}

function MotionCardFrame({
  id,
  title,
  recipe,
  desc,
  badge,
  children,
}: MotionCardFrameProps) {
  return (
    <article className={styles.card}>
      <div className={styles.cardHead}>
        <div className={styles.cardTitleGroup}>
          <div className={styles.cardMetaRow}>
            <span className={styles.cardId}>{id}</span>
            <span className={styles.recipeTag}>{recipe}</span>
            {badge ? <span className={styles.pickBadge}>{badge}</span> : null}
          </div>
          <h3 className={styles.cardTitle}>{title}</h3>
        </div>
      </div>
      <div className={styles.stage}>{children}</div>
      <p className={styles.cardDesc}>{desc}</p>
    </article>
  );
}

export function MotionCatalogSection() {
  const [category, setCategory] = useState<CatalogCategory>("all");
  const [speed, setSpeed] = useState<SpeedPreset>("1");
  const [replayEpoch, setReplayEpoch] = useState(0);

  const scale = Number(speed);

  const showConfirm = category === "all" || category === "confirm";
  const showControls = category === "all" || category === "controls";
  const showSurface = category === "all" || category === "surface";
  const showOverlay = category === "all" || category === "overlay";
  const showFeedback = category === "all" || category === "feedback";

  return (
    <MotionConfig reducedMotion="user">
      <div className={styles.wrap} key={replayEpoch}>
        <section className={styles.heroGrain}>
          <div className={styles.heroTop}>
            <div className={styles.heroLead}>
              <span className={styles.eyebrow}>
                I484-UI MOTION CATALOG — 4 VOCABULARIES × 36 PATTERNS
              </span>
              <h1 className={styles.heroTitle}>
                i484-ui モーション辞典（全 36 パターン）
              </h1>
              <p className={styles.heroSub}>
                「むにっ（沈む）」「すーっ（滑る）」「ぷるん（落ち着く）」「きゅぽんっ（抜ける）」の
                4 語彙が、1 つの操作のなかで混ざり合って i484-ui
                の手触りをつくります。各カードに語彙の組み合わせを記しています。
              </p>
            </div>
            <div className={styles.heroTools}>
              <SegmentedControl
                ariaLabel="再生速度"
                onValueChange={setSpeed}
                options={[
                  { value: "0.5", label: "0.5×" },
                  { value: "1", label: "1×" },
                  { value: "1.5", label: "1.5×" },
                ]}
                size="sm"
                value={speed}
              />
              <Button
                onClick={() => setReplayEpoch((n) => n + 1)}
                size="sm"
                variant="soft"
              >
                <ArrowCounterClockwise size={14} weight="bold" />
                状態リセット
              </Button>
            </div>
          </div>

          <div className={styles.filterBar}>
            <SegmentedControl
              ariaLabel="モーションカテゴリ"
              onValueChange={setCategory}
              options={[
                { value: "all", label: "すべて", badge: 36 },
                { value: "confirm", label: "保存・確定", badge: 7 },
                { value: "controls", label: "選択・入力", badge: 9 },
                { value: "surface", label: "粒・レイアウト", badge: 7 },
                { value: "overlay", label: "メニュー・層", badge: 6 },
                { value: "feedback", label: "通知・数値", badge: 7 },
              ]}
              size="md"
              value={category}
            />
          </div>
        </section>

        {showConfirm ? (
          <section className={styles.section}>
            <header className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>
                <span aria-hidden="true" className={styles.titleDot} />
                01. 保存・確定・アクション（7種）
              </h2>
              <span className={styles.sectionNote}>
                触る → 処理する → 決まる の流れを語彙のバトンタッチで表現
              </span>
            </header>
            <div className={styles.grid}>
              <MotionCardFrame
                badge="保存本命 1"
                desc="押すと1粒に収束して処理中を示し、完了で広がってチェックを一筆書きします。"
                id="M-01"
                recipe="むにっ → すーっ → きゅぽんっ"
                title="収縮→一筆書き完了モーフ"
              >
                <SubmitSuccessMorphDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                badge="保存本命 2"
                desc="ボタンを切らずに1つの粒のまま進捗バーと完了状態へ連続変形します。"
                id="M-02"
                recipe="むにっ → すーっ → ぷるん"
                title="ひとつの粒が連続変形"
              >
                <OneShapeNeverCutDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="押し込んで溜めたあと、離した瞬間に緑の完了粒へ小気味よく抜けます。"
                id="M-03"
                recipe="むにっ → きゅぽんっ"
                title="栓が抜ける完了ボタン"
              >
                <KyuponSaveDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="押した瞬間に PENDING へ即反映し、非同期完了で CONFIRMED チップが確定します。"
                id="M-04"
                recipe="すーっ → ぷるん"
                title="先行反映 → 確定"
              >
                <OptimisticUpdateDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="1回押すと「本当に削除 / ×」へ軽快に展開。誤操作を防ぎつつリズムを崩しません。"
                id="M-05"
                recipe="むにっ → ぷるん"
                title="2段階確認スワップ"
              >
                <TwoStepConfirmDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="押して沈み込んだ瞬間に、言語非依存の完了印アイコンが上から着地します。"
                id="M-06"
                recipe="むにっ → きゅぽんっ"
                title="完了印の着地"
              >
                <StampLandingDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="本体がすーっと落ち着いた60msあとに、右端のチェック粒だけ小気味よく弾みます。"
                id="M-07"
                recipe="すーっ → きゅぽんっ"
                title="2拍子セーブ"
              >
                <TwoBeatSaveDemo scale={scale} />
              </MotionCardFrame>
            </div>
          </section>
        ) : null}

        {showControls ? (
          <section className={styles.section}>
            <header className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>
                <span aria-hidden="true" className={styles.titleDot} />
                02. 選択・トグル・入力（9種）
              </h2>
              <span className={styles.sectionNote}>
                溝（ウェル）と1px黒線の粒が連動する操作フィードバック
              </span>
            </header>
            <div className={styles.grid}>
              <MotionCardFrame
                desc="ラベルを動かさず、背面の1px黒線粒がばねで弾みながら移動します。"
                id="M-08"
                recipe="すーっ + ぷるん"
                title="弾力スライド粒"
              >
                <SplitEdgePillDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="押している間だけノブがわずかに伸び、離すと反対側へぷるんと着地します。"
                id="M-09"
                recipe="むにっ → ぷるん"
                title="わずかに伸びるトグル"
              >
                <SpringySwitchDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="枠が色で満ちたあと、チェック記号を短い画から長い画へ一筆書きします。"
                id="M-10"
                recipe="むにっ → きゅぽんっ"
                title="一筆書きチェック"
              >
                <CheckboxStrokeDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="押し込んで離した瞬間に塗りつぶしハートが抜け、4つの小粒が軽やかに散ります。"
                id="M-11"
                recipe="むにっ → きゅぽんっ"
                title="お気に入り粒"
              >
                <KyuponFavoriteDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="わずかに沈み込んでから上へ抜けるように鍵が開き、解放感を伝えます。"
                id="M-12"
                recipe="むにっ → きゅぽんっ"
                title="ロック解除"
              >
                <KyuponUnlockDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="アイコンの中心軸を固定したまま、押し込みから小気味よく切り替わります。"
                id="M-13"
                recipe="むにっ → きゅぽんっ"
                title="軸固定アイコン切替"
              >
                <IconSwapDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="選ぶと左からチェックが現れて粒の幅が滑らかに広がり、周囲の粒も追従します。"
                id="M-14"
                recipe="むにっ → すーっ + ぷるん"
                title="複数タグ粒トグル"
              >
                <MultiChipDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="増やすときは上へ、減らすときは下へ。操作の向きと数字の動きを一致させています。"
                id="M-15"
                recipe="むにっ → ぷるん"
                title="方向付きステッパー粒"
              >
                <StepperGrainDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="フォーカスで左の色粒がぷるんと点灯し、文字がある時だけクリア粒が現れます。"
                id="M-16"
                recipe="ぷるん"
                title="フォーカス粒入力"
              >
                <FocusGrainInputDemo scale={scale} />
              </MotionCardFrame>
            </div>
          </section>
        ) : null}

        {showSurface ? (
          <section className={styles.section}>
            <header className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>
                <span aria-hidden="true" className={styles.titleDot} />
                03. 粒カード・レイアウト（7種）
              </h2>
              <span className={styles.sectionNote}>
                1px輪郭を保ったまま面・空間・順序を動かすパターン
              </span>
            </header>
            <div className={styles.grid}>
              <MotionCardFrame
                desc="ホバーで静かに持ち上がり、押下で 0.98× に沈み込む手応えのある粒。"
                id="M-17"
                recipe="すーっ + むにっ"
                title="接地からの持ち上がり"
              >
                <HoverLiftDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="1px 黒線の内側だけでポインター位置に淡いシロップ色の光が追従します。"
                id="M-18"
                recipe="すーっ"
                title="1px 枠内のやわらか光"
              >
                <CardSpotlightDemo />
              </MotionCardFrame>
              <MotionCardFrame
                desc="CSS Grid の 0fr → 1fr で、中の文字を歪めずになめらかに高さを開きます。"
                id="M-19"
                recipe="すーっ"
                title="歪まない高さ展開"
              >
                <IntrinsicExpandDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="順序変更やフィルタ時、各粒がスプリングで空いた位置へすーっと再配置されます。"
                id="M-20"
                recipe="すーっ + ぷるん"
                title="粒の自動整列（FLIP）"
              >
                <FilterReflowDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="追加した粒はぷるんと現れ、削除すると隣の粒が隙間をすーっと詰めて並び直します。"
                id="M-21"
                recipe="ぷるん + すーっ"
                title="粒の追加と削除（隙間詰め）"
              >
                <GrainAddRemoveDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="クリックすると、同じ 1px 黒線の粒のまま詳細ビューへと途切れなく広がります。"
                id="M-22"
                recipe="すーっ + ぷるん"
                title="一覧 → 詳細モーフ"
              >
                <SharedDetailMorphDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="重なった粒をタップすると、一番上がすっと横へ抜けて後ろの粒が前へ出ます。"
                id="M-23"
                recipe="すーっ → ぷるん"
                title="重なりカードめくり"
              >
                <StackedDeckDemo scale={scale} />
              </MotionCardFrame>
            </div>
          </section>
        ) : null}

        {showOverlay ? (
          <section className={styles.section}>
            <header className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>
                <span aria-hidden="true" className={styles.titleDot} />
                04. メニュー・ツールチップ・オーバーレイ（6種）
              </h2>
              <span className={styles.sectionNote}>
                起点とのつながりを保ち、閉じるときは開くときより速く
              </span>
            </header>
            <div className={styles.grid}>
              <MotionCardFrame
                desc="トリガー直下を起点に、1px黒線の浮遊粒が小さく開いてすっと閉じます。"
                id="M-24"
                recipe="ぷるん → すーっ"
                title="起点からひらくミニポップ"
              >
                <OriginPopoverDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="中央の＋粒を押すと、3つの小粒アクションが35ms差でポン・ポン・ポンと展開します。"
                id="M-25"
                recipe="むにっ → きゅぽんっ"
                title="放射ミニアクション"
              >
                <RadialBloomDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="乗せると4px浮き上がって現れ、離すと登場より短い時間でキレよく消えます。"
                id="M-26"
                recipe="ぷるん → すーっ"
                title="退場が速いツールチップ"
              >
                <SnappyTooltipDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="外枠が先に開き、中の項目が35msずつ段差で滑り込む2層カスケードメニュー。"
                id="M-27"
                recipe="ぷるん → すーっ"
                title="2層カスケードメニュー"
              >
                <CascadeMenuDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="大きな面はバウンドさせず、下端からすーっとせり上がりつつ背面をわずかに沈めます。"
                id="M-28"
                recipe="すーっ"
                title="ミニシート引き出し"
              >
                <MiniSheetDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="階層を進めると右から新しい粒がぷるんと加わり、戻るとすっと畳まれます。"
                id="M-29"
                recipe="ぷるん + すーっ"
                title="パンくず粒の伸縮"
              >
                <BreadcrumbGrainDemo scale={scale} />
              </MotionCardFrame>
            </div>
          </section>
        ) : null}

        {showFeedback ? (
          <section className={styles.section}>
            <header className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>
                <span aria-hidden="true" className={styles.titleDot} />
                05. 通知・数値・状態フィードバック（7種）
              </h2>
              <span className={styles.sectionNote}>
                視線を奪いすぎず変化を伝えるマイクロフィードバック
              </span>
            </header>
            <div className={styles.grid}>
              <MotionCardFrame
                desc="待機中の小さな粒が、イベント時に横へすっと伸びて詳細を表示します。"
                id="M-30"
                recipe="すーっ + ぷるん"
                title="伸縮ステータス粒"
              >
                <DynamicIslandDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="i484 Mono の等幅数字が、横幅を揺らさず縦にころっとロール更新します。"
                id="M-31"
                recipe="すーっ + ぷるん"
                title="桁ズレなし数値ロール"
              >
                <NumberTickerDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="エラー時は減衰横揺れ、通知件数は本体を動かさず右上バッジだけ弾ませます。"
                id="M-32"
                recipe="ぷるん / きゅぽんっ"
                title="減衰シェイク / バッジ単体"
              >
                <ShakeAndBadgeDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="小さな点からポンッと飛び出して着地する、ピン留めや新着マークの出現。"
                id="M-33"
                recipe="むにっ → きゅぽんっ"
                title="ピン留め小粒の出現"
              >
                <KyuponPinDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="新しい通知粒が下からぷるんと入り、すでにある通知粒だけが1段上へすっとずれます。"
                id="M-34"
                recipe="ぷるん + すーっ"
                title="積み重なりミニトースト"
              >
                <MiniToastStackDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="現在地のステップ粒だけが横にぷるんと伸びて、進行状況をひと目で伝えます。"
                id="M-35"
                recipe="ぷるん"
                title="段階ステップドット"
              >
                <StepDotsDemo scale={scale} />
              </MotionCardFrame>
              <MotionCardFrame
                desc="同じ寸法のウェル内スケルトンから、レイアウトズレゼロで1px黒線の実粒へ切り替わります。"
                id="M-36"
                recipe="すーっ"
                title="スケルトン → 実粒の解決"
              >
                <SkeletonResolveDemo scale={scale} />
              </MotionCardFrame>
            </div>
          </section>
        ) : null}

        <footer className={styles.footerNote}>
          <ArrowsClockwise size={14} weight="bold" />
          <span>
            速度を 0.5× に落とすと、各語彙のバトンタッチや 1px
            輪郭との相性を細かく観察できます。
          </span>
        </footer>
      </div>
    </MotionConfig>
  );
}
