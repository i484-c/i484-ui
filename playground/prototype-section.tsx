import {
  ArrowRight,
  Bell,
  Check,
  Cube,
  Drop,
  Eye,
  GridFour,
  Info,
  ListBullets,
  Plus,
  Sparkle,
  Trash,
  Warning,
  XCircle,
} from "@phosphor-icons/react";
import { useState } from "react";
import type { I484AccentId, StatusButtonState } from "../src/index.ts";
import {
  Button,
  Card,
  CardBody,
  CardDeck,
  CardFooter,
  CardHeader,
  CardWell,
  IconButton,
  SegmentedControl,
  StatusButton,
  useToast,
} from "../src/index.ts";
import styles from "./prototype-section.module.css";

interface GrainCardItem {
  accent: I484AccentId;
  count: string;
  desc: string;
  id: string;
  meta: string;
  title: string;
}

const NORMAL_CARDS: readonly GrainCardItem[] = [
  {
    id: "ai",
    accent: "ai",
    title: "粒立ちの設計",
    meta: "AI / 藍",
    count: "14px",
    desc: "枠線を使わず、シロップと粒の明度差と余白だけで輪郭を立てる。",
  },
  {
    id: "fukamidori",
    accent: "fukamidori",
    title: "密度のある弾力",
    meta: "FUKAMIDORI / 深緑",
    count: "0.98×",
    desc: "押すとむにっと沈み、離すと行き過ぎ1回だけでぷるんと収まる。",
  },
  {
    id: "kaki",
    accent: "kaki",
    title: "一粒とウェル",
    meta: "KAKI / 柿",
    count: "4段",
    desc: "見出しは同じ面の上に置き、データや画像は内側のへこみに収める。",
  },
  {
    id: "fujizumi",
    accent: "fujizumi",
    title: "モボと等幅",
    meta: "FUJIZUMI / 藤墨",
    count: "10,164字",
    desc: "本文はモボ、数値は角の丸い i484 Mono でリズムを整える。",
  },
];

const WORST_CARDS: readonly GrainCardItem[] = [
  {
    id: "ai",
    accent: "ai",
    title:
      "とても長い見出しが入って折り返しが複数行にわたる場合の粒立ちと余白の崩れ検証タイトル",
    meta: "extremely-long-unbreakable-identifier@sub.example.i484.design",
    count: "999,999,999",
    desc: "https://example.i484.design/super-long-path-without-any-spaces-or-hyphens-to-verify-overflow-behavior",
  },
  {
    id: "fukamidori",
    accent: "fukamidori",
    title: "粒",
    meta: "0件",
    count: "0",
    desc: "",
  },
  {
    id: "kaki",
    accent: "kaki",
    title: "Mixed 日本語 + English + 🫧🧊 Emoji Heading",
    meta: "UPDATED 2026-12-14 02:30:00",
    count: "-12,345.67%",
    desc: "短い説明と長い数値や記号が混在しても、ウェルの内側が溢れずカード高さが揃うことを確認する。",
  },
  {
    id: "fujizumi",
    accent: "fujizumi",
    title: "空データ・最小構成の粒",
    meta: "EMPTY",
    count: "—",
    desc: "項目が0件のときでも、ウェル面が粒の中でしっかり読み分けられる。",
  },
];

export function PrototypeSection() {
  const { toast } = useToast();
  const [monoBlur, setMonoBlur] = useState(false);
  const [worstCase, setWorstCase] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list" | "layers">("grid");
  const [densityMode, setDensityMode] = useState<"grain" | "well" | "float">(
    "grain"
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(["ai"]);
  const [statusState, setStatusState] = useState<StatusButtonState>("idle");

  const cards = worstCase ? WORST_CARDS : NORMAL_CARDS;

  function toggleCard(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function runStatusDemo() {
    if (statusState === "loading") {
      return;
    }
    if (statusState === "done") {
      setStatusState("idle");
      return;
    }
    setStatusState("loading");
    window.setTimeout(() => {
      setStatusState("done");
      toast({
        tone: "success",
        message: "保存しました（ぷるん通知）",
      });
    }, 800);
  }

  return (
    <div className={styles.wrap}>
      <section className={styles.heroGrain}>
        <div className={styles.heroTop}>
          <div className={styles.heroLead}>
            <span className={styles.eyebrow}>PROTOTYPE — 4 COMPONENTS</span>
            <h1 className={styles.heroTitle}>
              粒立ちで分ける。角の取れた一粒と、密度のある弾力。
            </h1>
            <p className={styles.heroSub}>
              Button・Card・SegmentedControl・Toast
              の4つを試作しています。枠線を使わず、4段の明度差・接地影・20pxの隙間だけで区切り、押したときだけ0.98倍に沈んで単発バウンドで戻ります。
            </p>
          </div>
          <div className={styles.heroControls}>
            <Button
              onClick={() => setMonoBlur((prev) => !prev)}
              size="sm"
              variant={monoBlur ? "primary" : "soft"}
            >
              <Eye size={15} weight="bold" />
              {monoBlur ? "モノクロ＋ぼかし中" : "モノクロ＋ぼかし検証"}
            </Button>
            <Button
              onClick={() => setWorstCase((prev) => !prev)}
              size="sm"
              variant={worstCase ? "primary" : "soft"}
            >
              <Warning size={15} weight="bold" />
              {worstCase ? "極端データ: ON" : "極端データ: OFF"}
            </Button>
          </div>
        </div>

        <div className={styles.tierRow}>
          <div className={`${styles.tierSample} ${styles.tierSyrup}`}>
            <span className={styles.tierNum}>01</span>
            <span className={styles.tierName}>シロップ</span>
            <span className={styles.tierNote}>澄んだ淡色の背景</span>
          </div>
          <div className={`${styles.tierSample} ${styles.tierGrain}`}>
            <span className={styles.tierNum}>02</span>
            <span className={styles.tierName}>粒</span>
            <span className={styles.tierNote}>真っ白な独立面</span>
          </div>
          <div className={`${styles.tierSample} ${styles.tierWell}`}>
            <span className={styles.tierNum}>03</span>
            <span className={styles.tierName}>ウェル</span>
            <span className={styles.tierNote}>少し濃い色のへこみ</span>
          </div>
          <div className={`${styles.tierSample} ${styles.tierFloat}`}>
            <span className={styles.tierNum}>04</span>
            <span className={styles.tierName}>浮遊</span>
            <span className={styles.tierNote}>ここだけ影を付ける</span>
          </div>
        </div>
      </section>

      <div className={monoBlur ? styles.monoBlurCanvas : styles.canvas}>
        {/* 1. Button */}
        <section className={styles.block}>
          <header className={styles.blockHead}>
            <div>
              <h2 className={styles.blockTitle}>
                <span aria-hidden="true" className={styles.titleDot} />
                01. Button
              </h2>
              <p className={styles.blockDesc}>
                枠線ゼロ。ホバーは明るさだけ変わり、押下で 0.98×
                むにっ、離して単発ぷるん。フォーカスリングだけ2px線を残します。
              </p>
            </div>
            <span className={styles.monoChip}>radius: 10px / bounce: 0.15</span>
          </header>

          <div className={styles.btnStage}>
            <div className={styles.btnGroup}>
              <span className={styles.groupLabel}>
                シロップ上（背景直置き）
              </span>
              <div className={styles.row}>
                <Button variant="primary">
                  <Sparkle size={16} weight="bold" />
                  {worstCase
                    ? "とても長いプライマリアクションボタンのラベル検証"
                    : "決定する"}
                </Button>
                <Button variant="secondary">粒ボタン</Button>
                <Button variant="soft">ウェルボタン</Button>
                <Button variant="ghost">ゴースト</Button>
                <Button variant="danger">
                  <Trash size={15} weight="bold" />
                  削除
                </Button>
                <IconButton aria-label="新規追加" variant="secondary">
                  <Plus size={16} weight="bold" />
                </IconButton>
              </div>
              <div className={styles.row}>
                <Button size="sm" variant="primary">
                  Small
                </Button>
                <Button size="md" variant="primary">
                  Medium
                </Button>
                <Button size="lg" variant="primary">
                  Large
                </Button>
                <StatusButton
                  idleLabel="保存して確認"
                  onClick={runStatusDemo}
                  status={statusState}
                  variant="primary"
                />
                <Button disabled variant="secondary">
                  無効状態
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* 2. SegmentedControl */}
        <section className={styles.block}>
          <header className={styles.blockHead}>
            <div>
              <h2 className={styles.blockTitle}>
                <span aria-hidden="true" className={styles.titleDot} />
                02. SegmentedControl
              </h2>
              <p className={styles.blockDesc}>
                外枠も縦線も廃止。へこんだウェルの中に、選択中の白い粒がぷるんと移動します。矢印キーでも操作できます。
              </p>
            </div>
            <span className={styles.monoChip}>well track + grain pill</span>
          </header>

          <Card>
            <CardBody>
              <div className={styles.segRows}>
                <SegmentedControl
                  ariaLabel="表示形式切替"
                  onValueChange={setViewMode}
                  options={[
                    {
                      value: "grid",
                      label: worstCase
                        ? "グリッド表示（とても長いラベルの省略検証）"
                        : "グリッド",
                      icon: <GridFour size={15} weight="bold" />,
                      badge: worstCase ? "9999+" : 4,
                    },
                    {
                      value: "list",
                      label: worstCase ? "一覧" : "リスト",
                      icon: <ListBullets size={15} weight="bold" />,
                      badge: worstCase ? 0 : 12,
                    },
                    {
                      value: "layers",
                      label: "4段サーフェス",
                      icon: <Cube size={15} weight="bold" />,
                    },
                  ]}
                  size="md"
                  value={viewMode}
                />

                <SegmentedControl
                  ariaLabel="面レベル選択"
                  onValueChange={setDensityMode}
                  options={[
                    { value: "grain", label: "粒（Grain）" },
                    { value: "well", label: "ウェル（Well）" },
                    { value: "float", label: "浮遊（Float）" },
                  ]}
                  size="sm"
                  value={densityMode}
                />
              </div>
            </CardBody>
          </Card>
        </section>

        {/* 3. Card */}
        <section className={styles.block}>
          <header className={styles.blockHead}>
            <div>
              <h2 className={styles.blockTitle}>
                <span aria-hidden="true" className={styles.titleDot} />
                03. Card（一粒構造）
              </h2>
              <p className={styles.blockDesc}>
                帯や縦線をやめ、カード全体を「一粒」として扱います。クリックで選択トグル（淡いアクセント染め＋わずかなぷるん）。
              </p>
            </div>
            <span className={styles.monoChip}>
              radius: 14px / gap: 20px / bounce: 0.08
            </span>
          </header>

          <CardDeck minCardWidth={250}>
            {cards.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              return (
                <Card
                  accent={item.accent}
                  interactive
                  key={item.id}
                  onClick={() => toggleCard(item.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      toggleCard(item.id);
                    }
                  }}
                  role="button"
                  selected={isSelected}
                  tabIndex={0}
                >
                  <CardHeader>
                    <div className={styles.cardTitleWrap}>
                      <span className={styles.cardMeta}>{item.meta}</span>
                      <h3 className={styles.cardTitle}>{item.title}</h3>
                    </div>
                    <span
                      className={
                        isSelected
                          ? styles.selectedMarkActive
                          : styles.selectedMark
                      }
                    >
                      {isSelected ? (
                        <Check size={13} weight="bold" />
                      ) : (
                        <Drop size={13} weight="bold" />
                      )}
                    </span>
                  </CardHeader>

                  <CardBody>
                    {item.desc ? (
                      <p className={styles.cardDesc}>{item.desc}</p>
                    ) : null}
                    <CardWell>
                      <span className={styles.wellLabel}>METRIC</span>
                      <span className={styles.wellValue}>{item.count}</span>
                    </CardWell>
                  </CardBody>

                  <CardFooter>
                    <Button
                      onClick={(event) => {
                        event.stopPropagation();
                        toast({
                          accent: item.accent,
                          tone: "accent",
                          message: `「${item.title.slice(0, 24)}」を開きました`,
                        });
                      }}
                      size="sm"
                      variant="soft"
                    >
                      詳細
                      <ArrowRight size={13} weight="bold" />
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </CardDeck>
        </section>

        {/* 4. Toast */}
        <section className={styles.block}>
          <header className={styles.blockHead}>
            <div>
              <h2 className={styles.blockTitle}>
                <span aria-hidden="true" className={styles.titleDot} />
                04. Toast（浮遊の段）
              </h2>
              <p className={styles.blockDesc}>
                浮遊の段にだけ影を付け、下からぷるんと出現します。枠線や縦の仕切りはなく、角丸バッジと
                Phosphor アイコンで意味を伝えます。
              </p>
            </div>
            <span className={styles.monoChip}>tier 04: float + shadow</span>
          </header>

          <Card>
            <CardBody>
              <div className={styles.row}>
                <Button
                  onClick={() =>
                    toast({
                      tone: "accent",
                      message: worstCase
                        ? "とても長い通知メッセージが入ったときに浮遊カードの中で自然に折り返され、閉じるボタンが押し潰されないことを確認します。"
                        : "アクセント通知がぷるんと届きました。",
                    })
                  }
                  variant="primary"
                >
                  <Info size={15} weight="bold" />
                  Accent
                </Button>
                <Button
                  onClick={() =>
                    toast({
                      tone: "success",
                      message: "設定を保存しました。",
                    })
                  }
                  variant="soft"
                >
                  <Check size={15} weight="bold" />
                  Success
                </Button>
                <Button
                  onClick={() =>
                    toast({
                      tone: "warning",
                      message: "未保存の変更があります。",
                    })
                  }
                  variant="soft"
                >
                  <Warning size={15} weight="bold" />
                  Warning
                </Button>
                <Button
                  onClick={() =>
                    toast({
                      tone: "danger",
                      message: "接続に失敗しました。もう一度お試しください。",
                    })
                  }
                  variant="soft"
                >
                  <XCircle size={15} weight="bold" />
                  Danger
                </Button>
                <Button
                  onClick={() => {
                    toast({
                      tone: "accent",
                      message: "1件目：粒立ちトークンを読み込みました",
                    });
                    window.setTimeout(() => {
                      toast({
                        tone: "success",
                        message: "2件目：フォント（MOBO + i484 Mono）準備完了",
                      });
                    }, 180);
                  }}
                  variant="ghost"
                >
                  <Bell size={15} weight="bold" />
                  2件連続で出す
                </Button>
              </div>
            </CardBody>
          </Card>
        </section>
      </div>
    </div>
  );
}
