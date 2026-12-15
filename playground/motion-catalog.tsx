import { ArrowCounterClockwise, ArrowsClockwise } from "@phosphor-icons/react";
import { LayoutGroup, MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { memo, useState } from "react";
import { Button, SegmentedControl } from "../src/index.ts";
import styles from "./motion-catalog.module.css";
import {
  OneShapeNeverCutDemo,
  OptimisticUpdateDemo,
  StampLandingDemo,
  SubmitSuccessMorphDemo,
} from "./motion-demos/confirm-demos.tsx";
import {
  FocusGrainInputDemo,
  IconSwapDemo,
  KyuponUnlockDemo,
} from "./motion-demos/control-demos.tsx";
import {
  MiniToastStackDemo,
  SkeletonResolveDemo,
} from "./motion-demos/feedback-demos.tsx";
import {
  CardSpotlightDemo,
  DragReorderGrainDemo,
  FilterReflowDemo,
  GrainAddRemoveDemo,
  SharedDetailMorphDemo,
  StackedDeckDemo,
} from "./motion-demos/surface-demos.tsx";
import { SignatureGrainsSection } from "./signature-showcase.tsx";

type CatalogView = "all" | "signature" | "recipes";
type SpeedPreset = "0.5" | "1" | "1.5";
type VocabKey = "muni" | "glide" | "purun" | "kyupon" | "pororon" | "ng";

interface MotionCardFrameProps {
  badge?: string;
  children: ReactNode;
  desc: string;
  id: string;
  recipe: string;
  title: string;
}

function MotionCardFrameImpl({
  id,
  title,
  recipe,
  desc,
  badge,
  children,
}: MotionCardFrameProps) {
  return (
    <LayoutGroup id={`i484-motion-card-${id}`}>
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
    </LayoutGroup>
  );
}

const MotionCardFrame = memo(MotionCardFrameImpl);

const VOCAB_SPECS: readonly {
  key: VocabKey;
  name: string;
  role: string;
  dots: readonly number[];
}[] = [
  { key: "muni", name: "むにっ", role: "押し込み・0.98×", dots: [0] },
  { key: "glide", name: "すーっ", role: "器・無反射滑走", dots: [0] },
  { key: "purun", name: "ぷるん", role: "単発弾性・復元", dots: [0] },
  { key: "kyupon", name: "きゅぽんっ", role: "2拍子・トグル/確定", dots: [0] },
  {
    key: "pororon",
    name: "ポロロン",
    role: "能動連鎖・上限6粒",
    dots: [0, 1, 2, 3],
  },
  {
    key: "ng",
    name: "NG: 過剰バウンド",
    role: "500ms・2回跳ね（比較用）",
    dots: [0],
  },
];

function VocabInspectorImpl() {
  const [pulse, setPulse] = useState<Record<VocabKey, number>>({
    muni: 0,
    glide: 0,
    purun: 0,
    kyupon: 0,
    pororon: 0,
    ng: 0,
  });

  function trigger(key: VocabKey) {
    setPulse((prev) => ({ ...prev, [key]: prev[key] + 1 }));
  }

  return (
    <section aria-label="5語彙リズム・サンプラー" className={styles.vocabGrid}>
      {VOCAB_SPECS.map((v) => {
        const count = pulse[v.key];
        let pulseClass: string | undefined;
        if (count > 0) {
          if (v.key === "muni") {
            pulseClass = styles.vocabPulseMuni;
          } else if (v.key === "glide") {
            pulseClass = styles.vocabPulseGlide;
          } else if (v.key === "purun") {
            pulseClass = styles.vocabPulsePurun;
          } else if (v.key === "kyupon") {
            pulseClass = styles.vocabPulseKyupon;
          } else if (v.key === "pororon") {
            pulseClass = styles.vocabPulsePororon;
          } else {
            pulseClass = styles.vocabPulseNg;
          }
        }
        return (
          <button
            className={styles.vocabBtn}
            key={v.key}
            onClick={() => trigger(v.key)}
            type="button"
          >
            <span className={styles.vocabName}>{v.name}</span>
            <span className={styles.vocabRole}>{v.role}</span>
            <span
              aria-hidden="true"
              className={styles.vocabSampleRow}
              key={`${v.key}-${count}`}
            >
              {v.dots.map((dotId) => (
                <span
                  className={`${styles.vocabDot} ${pulseClass ?? ""}`}
                  key={`${v.key}-dot-${dotId}`}
                  style={{ ["--i484-i" as string]: dotId }}
                />
              ))}
            </span>
          </button>
        );
      })}
    </section>
  );
}

const VocabInspector = memo(VocabInspectorImpl);

export function MotionCatalogSection() {
  const [view, setView] = useState<CatalogView>("all");
  const [speed, setSpeed] = useState<SpeedPreset>("1");
  const [replayEpoch, setReplayEpoch] = useState(0);

  const scale = Number(speed);
  const cssDurScale = String(Number((1 / scale).toFixed(3)));
  const showSignature = view === "all" || view === "signature";
  const showRecipes = view === "all" || view === "recipes";

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={styles.wrap}
        style={{ ["--i484-dur-scale" as string]: cssDurScale }}
      >
        <section className={styles.heroGrain}>
          <div className={styles.heroTop}>
            <div className={styles.heroLead}>
              <span className={styles.eyebrow}>
                I484-UI MOTION LIBRARY — 19 PROMOTED GRAINS + 15 RECIPES
              </span>
              <h1 className={styles.heroTitle}>
                シグネチャー粒（19種）＆ 実験レシピ集（15種）
              </h1>
              <p className={styles.heroSub}>
                「よく使う × ちょいむず」なモーションは本体コンポーネント（全 19
                種）へ昇格し、画面固有の演出や実験アイデアは下のレシピ集に整理しました。5
                語彙の重複を排し、軽快な動作速度と締まりのある手触りを両立します。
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

          <VocabInspector />

          <div className={styles.filterBar}>
            <SegmentedControl
              ariaLabel="表示切替"
              onValueChange={setView}
              options={[
                { value: "all", label: "すべて", badge: 34 },
                { value: "signature", label: "本体粒", badge: 19 },
                { value: "recipes", label: "レシピ", badge: 15 },
              ]}
              size="md"
              value={view}
            />
          </div>
        </section>

        <div className={styles.wrap} key={replayEpoch}>
          {showSignature ? <SignatureGrainsSection /> : null}

          {showRecipes ? (
            <section className={styles.section}>
              <header className={styles.sectionHead}>
                <h2 className={styles.sectionTitle}>
                  <span aria-hidden="true" className={styles.titleDot} />
                  プレイグラウンド限定・実験レシピ集（厳選 15 パターン）
                </h2>
                <span className={styles.sectionNote}>
                  画面固有のデータ構造に紐づく演出や、今後の昇格候補をここにストック
                </span>
              </header>
              <div className={styles.grid}>
                <MotionCardFrame
                  badge="保存演出"
                  desc="押すと1粒に収束して処理中を示し、完了で広がってチェックを一筆書きします。"
                  id="R-01"
                  recipe="むにっ → すーっ → きゅぽんっ"
                  title="収縮→一筆書き完了モーフ"
                >
                  <SubmitSuccessMorphDemo scale={scale} />
                </MotionCardFrame>
                <MotionCardFrame
                  badge="保存演出"
                  desc="ボタンを切らずに1つの粒のまま進捗バーと完了状態へ連続変形します。"
                  id="R-02"
                  recipe="むにっ → すーっ → ぷるん"
                  title="ひとつの粒が連続変形"
                >
                  <OneShapeNeverCutDemo scale={scale} />
                </MotionCardFrame>
                <MotionCardFrame
                  desc="押した瞬間に PENDING へ即反映し、非同期完了で CONFIRMED チップが確定します。"
                  id="R-03"
                  recipe="すーっ → ぷるん"
                  title="先行反映 → 確定"
                >
                  <OptimisticUpdateDemo scale={scale} />
                </MotionCardFrame>
                <MotionCardFrame
                  desc="押して沈み込んだ瞬間に、言語非依存の完了印アイコンが上から着地します。"
                  id="R-04"
                  recipe="むにっ → きゅぽんっ"
                  title="完了印の着地"
                >
                  <StampLandingDemo scale={scale} />
                </MotionCardFrame>
                <MotionCardFrame
                  desc="わずかに沈み込んでから上へ抜けるように鍵が開き、解放感を伝えます。"
                  id="R-05"
                  recipe="むにっ → きゅぽんっ"
                  title="ロック解除"
                >
                  <KyuponUnlockDemo scale={scale} />
                </MotionCardFrame>
                <MotionCardFrame
                  desc="アイコンの中心軸を固定したまま、押し込みから小気味よく切り替わります。"
                  id="R-06"
                  recipe="むにっ → きゅぽんっ"
                  title="軸固定アイコン切替"
                >
                  <IconSwapDemo scale={scale} />
                </MotionCardFrame>
                <MotionCardFrame
                  desc="フォーカスで左の色粒がぷるんと点灯し、文字がある時だけクリア粒が現れます。"
                  id="R-07"
                  recipe="ぷるん"
                  title="フォーカス粒入力"
                >
                  <FocusGrainInputDemo scale={scale} />
                </MotionCardFrame>
                <MotionCardFrame
                  desc="1px 黒線の内側だけでポインター位置に淡いシロップ色の光が追従します。"
                  id="R-08"
                  recipe="すーっ"
                  title="1px 枠内のやわらか光"
                >
                  <CardSpotlightDemo />
                </MotionCardFrame>
                <MotionCardFrame
                  desc="順序変更やフィルタ時、各粒がスプリングで空いた位置へすーっと再配置されます。"
                  id="R-09"
                  recipe="すーっ + ぷるん"
                  title="粒の自動整列（FLIP）"
                >
                  <FilterReflowDemo scale={scale} />
                </MotionCardFrame>
                <MotionCardFrame
                  desc="追加した粒はぷるんと現れ、削除すると隣の粒が隙間をすーっと詰めて並び直します。"
                  id="R-10"
                  recipe="ぷるん + すーっ"
                  title="粒の追加と削除（隙間詰め）"
                >
                  <GrainAddRemoveDemo scale={scale} />
                </MotionCardFrame>
                <MotionCardFrame
                  desc="クリックすると、同じ 1px 黒線の粒のまま詳細ビューへと途切れなく広がります。"
                  id="R-11"
                  recipe="すーっ + ぷるん"
                  title="一覧 → 詳細モーフ"
                >
                  <SharedDetailMorphDemo scale={scale} />
                </MotionCardFrame>
                <MotionCardFrame
                  desc="重なった粒をタップすると、一番上がすっと横へ抜けて後ろの粒が前へ出ます。"
                  id="R-12"
                  recipe="すーっ → ぷるん"
                  title="重なりカードめくり"
                >
                  <StackedDeckDemo scale={scale} />
                </MotionCardFrame>
                <MotionCardFrame
                  desc="新しい通知粒が下からぷるんと入り、すでにある通知粒だけが1段上へすっとずれます。"
                  id="R-13"
                  recipe="ぷるん + すーっ"
                  title="積み重なりミニトースト"
                >
                  <MiniToastStackDemo scale={scale} />
                </MotionCardFrame>
                <MotionCardFrame
                  desc="同じ寸法のウェル内スケルトンから、レイアウトズレゼロで1px黒線の実粒へ切り替わります。"
                  id="R-14"
                  recipe="すーっ"
                  title="スケルトン → 実粒の解決"
                >
                  <SkeletonResolveDemo scale={scale} />
                </MotionCardFrame>
                <MotionCardFrame
                  badge="ジェスチャー"
                  desc="掴むと1:1で指に追従し、他の粒がすーっと席を譲り、離すと新位置へきゅぽんっと着地します（↑↓キー対応）。"
                  id="R-15"
                  recipe="むにっ → すーっ → きゅぽんっ"
                  title="ドラッグ＆ドロップ並び替え粒"
                >
                  <DragReorderGrainDemo scale={scale} />
                </MotionCardFrame>
              </div>
            </section>
          ) : null}
        </div>

        <footer className={styles.footerNote}>
          <ArrowsClockwise size={14} weight="bold" />
          <span>
            速度を 0.5× に落とすと、5 語彙のバトンタッチや 1px
            輪郭の締まりを細かく観察できます。
          </span>
        </footer>
      </div>
    </MotionConfig>
  );
}
