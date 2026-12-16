import {
  ArrowRight,
  Command,
  DotsThree,
  Plus,
  Sparkle,
} from "@phosphor-icons/react";
import { useState } from "react";
import type { StatusButtonState, StatusPillTone } from "../src/index.ts";
import {
  Accordion,
  Alert,
  AlertDialog,
  Badge,
  Button,
  Checkbox,
  Combobox,
  CopyButton,
  DetentSlider,
  Dialog,
  Drawer,
  EmptyState,
  Field,
  FilterChip,
  HoldConfirmButton,
  IconButton,
  Input,
  Kbd,
  KineticCounter,
  Menu,
  NumberInput,
  Popover,
  Progress,
  RadioGroup,
  SearchInput,
  SegmentedControl,
  Select,
  Skeleton,
  Slider,
  StatusButton,
  StatusPill,
  Switch,
  Table,
  Tabs,
  ToggleGroup,
  Tooltip,
  UndoToastGrain,
  useI484Theme,
} from "../src/index.ts";
import styles from "./studio.module.css";

interface ComponentsStudioProps {
  onNotify: (msg: string) => void;
  onOpenCmd: () => void;
  onOpenMotionCatalog: () => void;
}

const COMPONENT_ROWS = [
  {
    name: "Button / StatusButton",
    vocab: "むにっ → ぷるん / きゅぽんっ",
    layer: "操作粒",
  },
  {
    name: "Switch / Checkbox",
    vocab: "むにっ → きゅぽんっ",
    layer: "日常トグル",
  },
  { name: "Select / Menu", vocab: "すーっ → ポロロン", layer: "浮遊層" },
  { name: "Dialog / Drawer", vocab: "すーっ（無反射）", layer: "器・パネル" },
  {
    name: "CommandPalette (⌘K)",
    vocab: "無音（0ms 即応）",
    layer: "キーボード",
  },
] as const;

export function ComponentsStudioSection({
  onNotify,
  onOpenCmd,
  onOpenMotionCatalog,
}: ComponentsStudioProps) {
  const { theme, accent, tint } = useI484Theme();

  // Live Hero & Section 01 states
  const [saveState, setSaveState] = useState<StatusButtonState>("idle");
  const [heroToggle, setHeroToggle] = useState(true);
  const [autoSync, setAutoSync] = useState(true);
  const [strictOutline, setStrictOutline] = useState(true);
  const [density, setDensity] = useState("standard");
  const [align, setAlign] = useState<string[]>(["grid"]);
  const [selectedTags, setSelectedTags] = useState<string[]>([
    "粒立ち",
    "和顔料",
  ]);
  const [intensity, setIntensity] = useState(72);

  // Section 02 overlay states
  const [selectVal, setSelectVal] = useState("pororon");
  const [comboVal, setComboVal] = useState<string | null>("ai");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Section 03 input & data states
  const [projectName, setProjectName] = useState("i484-ui Studio");
  const [searchText, setSearchText] = useState("");
  const [countVal, setCountVal] = useState<number | null>(5);
  const [showSkeleton, setShowSkeleton] = useState(false);

  // Killer Demo: One-hand Coffee Stand Order Ticket
  const [roast, setRoast] = useState<"light" | "medium" | "dark">("medium");
  const [brewStrength, setBrewStrength] = useState(75);
  const [toppings, setToppings] = useState<string[]>(["オーツミルク"]);
  const [orderTone, setOrderTone] = useState<StatusPillTone>("idle");
  const [orderUndoOpen, setOrderUndoOpen] = useState(false);

  const coffeePrice =
    480 +
    (roast === "dark" ? 40 : 0) +
    toppings.length * 80 +
    (brewStrength === 100 ? 50 : 0);

  function toggleTopping(item: string) {
    setToppings((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  }

  function submitCoffeeOrder() {
    setOrderTone("active");
    setOrderUndoOpen(true);
    window.setTimeout(() => {
      setOrderTone((prev) => (prev === "active" ? "done" : prev));
    }, 900);
  }

  let orderLabel = "注文前";
  let orderDetail: string | undefined;
  if (orderTone === "active") {
    orderLabel = "受付済み";
    orderDetail = "抽出準備中...";
  } else if (orderTone === "done") {
    orderLabel = "抽出完了";
    orderDetail = "カウンターでお受け取り";
  }

  function triggerSave() {
    if (saveState === "loading") {
      return;
    }
    setSaveState("loading");
    window.setTimeout(() => {
      setSaveState("done");
      onNotify("保存完了（きゅぽんっ）");
      window.setTimeout(() => setSaveState("idle"), 1400);
    }, 520);
  }

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  return (
    <div className={styles.wrap}>
      {/* Hero: Live interactive studio */}
      <section className={styles.hero}>
        <div className={styles.heroLead}>
          <span className={styles.eyebrow}>
            GRAIN &amp; DENSE ELASTICITY — 2 THEMES × 12 PIGMENTS × 5 MOTIONS
          </span>
          <h1 className={styles.heroTitle}>
            線ではなく「粒立ち」で分け、
            <br />
            5つのオノマトペで締まりよく動く UI。
          </h1>
          <p className={styles.heroDesc}>
            澄んだシロップの上に、1px
            外枠の角丸キューブ粒と無枠のウェルを並べる設計です。
            上のバーで土台・和顔料・色寄せを切り替えると、画面全体の空気が OKLCH
            で一斉に染まります。
          </p>
          <div className={styles.heroActions}>
            <Button onClick={onOpenMotionCatalog} size="md" variant="primary">
              <Sparkle size={15} weight="bold" />
              5語彙モーション辞典を見る
              <ArrowRight size={14} weight="bold" />
            </Button>
            <Button onClick={onOpenCmd} size="md" variant="secondary">
              <Command size={15} weight="bold" />
              コマンドパレット（0ms）
              <Kbd>⌘K</Kbd>
            </Button>
          </div>
        </div>

        <div className={styles.liveWell}>
          <div className={styles.liveWellHead}>
            <span className={styles.liveWellLabel}>LIVE GRAIN SANDBOX</span>
            <Badge tone="accent">
              {theme} / {String(accent)} / {tint}
            </Badge>
          </div>
          <div className={styles.liveMiniCard}>
            <div className={styles.liveMiniRow}>
              <Switch
                checked={heroToggle}
                label="きゅぽんっトグル"
                onCheckedChange={setHeroToggle}
              />
              <Menu
                items={[
                  {
                    label: "リンクをコピー",
                    shortcut: "⌘C",
                    onSelect: () => onNotify("リンクをコピーしました"),
                  },
                  {
                    label: "複製して試す",
                    shortcut: "⌘D",
                    onSelect: () => onNotify("複製しました"),
                  },
                  {
                    label: "モーション辞典を開く",
                    onSelect: onOpenMotionCatalog,
                  },
                ]}
                trigger={
                  <Button size="sm" variant="secondary">
                    ポロロンメニュー
                    <DotsThree size={16} weight="bold" />
                  </Button>
                }
              />
            </div>
            <div className={styles.liveMiniRow}>
              <StatusButton
                doneLabel="保存しました"
                idleLabel="変更を保存"
                loadingLabel="保存中..."
                onClick={triggerSave}
                size="sm"
                status={saveState}
                variant="primary"
              />
              <CopyButton
                label="npm コマンド"
                value="pnpm add @ishibashi/i484-ui"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 01. Controls */}
      <section className={styles.section}>
        <header className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>
            <span aria-hidden="true" className={styles.titleDot} />
            01. 触れる操作粒（ボタン・トグル・選択）
          </h2>
          <span className={styles.sectionNote}>
            押下は「むにっ」、復元は「ぷるん」、状態切替は「きゅぽんっ」
          </span>
        </header>

        <div className={styles.twoCol}>
          <article className={styles.grainCard}>
            <div className={styles.cardHead}>
              <h3 className={styles.cardTitle}>Button &amp; StatusButton</h3>
              <span className={styles.recipeTag}>
                むにっ → ぷるん / きゅぽんっ
              </span>
            </div>
            <div className={styles.row}>
              <Button
                onClick={() => onNotify("Primary 押下")}
                variant="primary"
              >
                Primary
              </Button>
              <Button
                onClick={() => onNotify("Secondary 押下")}
                variant="secondary"
              >
                Secondary
              </Button>
              <Button onClick={() => onNotify("Soft 押下")} variant="soft">
                Soft
              </Button>
              <Button onClick={() => onNotify("Ghost 押下")} variant="ghost">
                Ghost
              </Button>
              <Button onClick={() => onNotify("Danger 押下")} variant="danger">
                Danger
              </Button>
              <Tooltip content="新規追加" shortcut="N">
                <IconButton
                  aria-label="新規追加"
                  onClick={() => onNotify("新規粒を追加")}
                  variant="secondary"
                >
                  <Plus size={16} weight="bold" />
                </IconButton>
              </Tooltip>
            </div>
            <div className={styles.wellBox}>
              <span className={styles.monoMeta}>
                最大ラベル幅を固定したまま状態遷移（横ズレゼロ）
              </span>
              <div className={styles.row}>
                <StatusButton
                  doneLabel="デプロイ完了"
                  idleLabel="変更を反映する"
                  loadingLabel="反映中..."
                  onClick={triggerSave}
                  status={saveState}
                  variant="primary"
                />
                <Badge tone="soft">status: {saveState}</Badge>
              </div>
            </div>
          </article>

          <article className={styles.grainCard}>
            <div className={styles.cardHead}>
              <h3 className={styles.cardTitle}>日常トグル &amp; スライダー</h3>
              <span className={styles.recipeTag}>むにっ → きゅぽんっ</span>
            </div>
            <div className={styles.row}>
              <Switch
                checked={autoSync}
                label="和顔料の自動同期"
                onCheckedChange={setAutoSync}
              />
              <Checkbox
                checked={strictOutline}
                label="1px 外枠を強調"
                onCheckedChange={setStrictOutline}
              />
            </div>
            <RadioGroup
              onValueChange={setDensity}
              options={[
                { value: "minimal", label: "ミニマル" },
                { value: "standard", label: "スタンダード" },
                { value: "deep", label: "ディープ" },
              ]}
              orientation="horizontal"
              value={density}
            />
            <div className={styles.row}>
              <ToggleGroup
                onValueChange={setAlign}
                options={[
                  { value: "grid", label: "グリッド" },
                  { value: "list", label: "リスト" },
                  { value: "compact", label: "コンパクト" },
                ]}
                value={align}
              />
              {["粒立ち", "和顔料", "120fps"].map((tag) => (
                <FilterChip
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  selected={selectedTags.includes(tag)}
                >
                  {tag}
                </FilterChip>
              ))}
            </div>
            <div className={styles.stack}>
              <div className={styles.liveMiniRow}>
                <span className={styles.monoMeta}>弾力バランス</span>
                <span className={styles.monoMeta}>{intensity}%</span>
              </div>
              <Slider
                max={100}
                min={0}
                onValueChange={setIntensity}
                value={intensity}
              />
            </div>
          </article>
        </div>
      </section>

      {/* 02. Overlays & Cascade */}
      <section className={styles.section}>
        <header className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>
            <span aria-hidden="true" className={styles.titleDot} />
            02. 選択・展開・浮遊層（メニュー・モーダル・ドロワー）
          </h2>
          <span className={styles.sectionNote}>
            器は「すーっ」と開き、中の項目は純 GPU の「ポロロン」で連なる
          </span>
        </header>

        <div className={styles.twoCol}>
          <article className={styles.grainCard}>
            <div className={styles.cardHead}>
              <h3 className={styles.cardTitle}>Select / Menu / Combobox</h3>
              <span className={styles.recipeTag}>すーっ → ポロロン</span>
            </div>
            <div className={styles.row}>
              <Select
                ariaLabel="モーション語彙を選択"
                onValueChange={setSelectVal}
                options={[
                  { value: "muni", label: "むにっ（押し込み）" },
                  { value: "glide", label: "すーっ（無反射滑走）" },
                  { value: "purun", label: "ぷるん（単発弾性）" },
                  { value: "kyupon", label: "きゅぽんっ（2拍子確定）" },
                  { value: "pororon", label: "ポロロン（能動連鎖）" },
                ]}
                value={selectVal}
              />
              <Menu
                items={[
                  {
                    label: "新しい粒を作成",
                    shortcut: "⌘N",
                    onSelect: () => onNotify("新しい粒を作成"),
                  },
                  {
                    label: "トークンをコピー",
                    shortcut: "⌘C",
                    onSelect: () => onNotify("トークンをコピー"),
                  },
                  {
                    label: "アーカイブへ移動",
                    shortcut: "E",
                    onSelect: () => onNotify("アーカイブしました"),
                  },
                  {
                    label: "削除する",
                    danger: true,
                    onSelect: () => onNotify("削除アクション"),
                  },
                ]}
                trigger={
                  <Button variant="secondary">アクションメニュー</Button>
                }
              />
            </div>
            <Combobox
              onValueChange={setComboVal}
              options={[
                { value: "ai", label: "藍（ai）" },
                { value: "shu", label: "朱（shu）" },
                { value: "fukamidori", label: "深緑（fukamidori）" },
                { value: "fujizumi", label: "藤墨（fujizumi）" },
                { value: "kihada", label: "黄蘗（kihada）" },
              ]}
              placeholder="和顔料を検索..."
              value={comboVal}
            />
          </article>

          <article className={styles.grainCard}>
            <div className={styles.cardHead}>
              <h3 className={styles.cardTitle}>Dialog / Drawer / Popover</h3>
              <span className={styles.recipeTag}>すーっ / 無音 0ms</span>
            </div>
            <div className={styles.row}>
              <Popover
                title="粒立ちクイックメモ"
                trigger={<Button variant="secondary">Popover</Button>}
              >
                <p className={styles.monoMeta}>
                  浮遊層（--i484-float）はシロップから一段浮いた1px輪郭の粒です。
                </p>
              </Popover>

              <Dialog
                bandCode="DL"
                description="大きな器は跳ねさせず、すーっと静かに開きます。"
                footer={
                  <>
                    <Button
                      onClick={() => setDialogOpen(false)}
                      variant="ghost"
                    >
                      閉じる
                    </Button>
                    <Button
                      onClick={() => {
                        setDialogOpen(false);
                        onNotify("ダイアログ確定");
                      }}
                      variant="primary"
                    >
                      了解
                    </Button>
                  </>
                }
                onOpenChange={setDialogOpen}
                open={dialogOpen}
                title="粒立ちダイアログ"
                trigger={<Button variant="secondary">Dialog</Button>}
              >
                <p className={styles.monoMeta}>
                  Esc キーまたは外側クリックで 110ms でキレよく閉じます。
                </p>
              </Dialog>

              <AlertDialog
                confirmLabel="削除を実行"
                description="取り消せない操作は朱（shu）の危険帯で明確に区切ります。"
                onConfirm={() => onNotify("削除を実行しました")}
                title="この項目を削除しますか？"
                trigger={<Button variant="danger">AlertDialog</Button>}
              />

              <Button onClick={() => setDrawerOpen(true)} variant="secondary">
                Drawer
              </Button>
            </div>
            <div className={styles.wellBox}>
              <div className={styles.liveMiniRow}>
                <span className={styles.monoMeta}>
                  キーボード操作は思考を遮らない 0ms 即応
                </span>
                <Button onClick={onOpenCmd} size="sm" variant="secondary">
                  ⌘K を開く
                </Button>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* 03. Inputs & Data */}
      <section className={styles.section}>
        <header className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>
            <span aria-hidden="true" className={styles.titleDot} />
            03. 入力・構造・データ表示
          </h2>
          <span className={styles.sectionNote}>
            ウェル（溝）と粒（1px外枠）のコントラストで情報階層を整理
          </span>
        </header>

        <div className={styles.twoCol}>
          <article className={styles.grainCard}>
            <div className={styles.cardHead}>
              <h3 className={styles.cardTitle}>Field &amp; Inputs</h3>
              <span className={styles.recipeTag}>ぷるん / すーっ</span>
            </div>
            <Field
              counter={{ current: projectName.length, max: 32 }}
              error={
                projectName.trim().length === 0
                  ? "プロジェクト名を入力してください"
                  : undefined
              }
              label="プロジェクト名"
              status={projectName.trim().length > 0 ? "valid" : "error"}
            >
              <Input
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="例: i484-ui Studio"
                value={projectName}
              />
            </Field>
            <div className={styles.row}>
              <SearchInput
                onValueChange={setSearchText}
                placeholder="キーワードで絞り込み..."
                value={searchText}
              />
              <NumberInput
                max={20}
                min={1}
                onValueChange={setCountVal}
                value={countVal}
              />
            </div>
            <Alert title="5語彙ルール適用中" tone="accent">
              状態変化で幅や高さがカクンと跳ねないよう、骨格伸縮は CSS Grid
              のすーっで制御します。
            </Alert>
          </article>

          <article className={styles.grainCard}>
            <div className={styles.cardHead}>
              <h3 className={styles.cardTitle}>Tabs / Accordion / Table</h3>
              <Switch
                checked={showSkeleton}
                label="読込中プレビュー"
                onCheckedChange={setShowSkeleton}
              />
            </div>
            <Tabs
              defaultValue="table"
              items={[
                {
                  value: "table",
                  label: "語彙対応表",
                  content: showSkeleton ? (
                    <div className={styles.stack}>
                      <Skeleton height={28} />
                      <Skeleton height={28} />
                      <Skeleton height={28} />
                    </div>
                  ) : (
                    <Table>
                      <thead>
                        <tr>
                          <th>コンポーネント</th>
                          <th>モーション連句</th>
                          <th>層</th>
                        </tr>
                      </thead>
                      <tbody>
                        {COMPONENT_ROWS.map((row) => (
                          <tr key={row.name}>
                            <td>{row.name}</td>
                            <td>{row.vocab}</td>
                            <td>{row.layer}</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  ),
                },
                {
                  value: "accordion",
                  label: "FAQ（骨格すーっ）",
                  content: (
                    <Accordion
                      items={[
                        {
                          value: "q1",
                          title: "なぜ 1px の外枠を残しているのか？",
                          content:
                            "ナタデココのような弾力と淡いシロップ背景に対して、1px のくっきりした輪郭があることで全体の締まりと粒の独立性が際立ちます。",
                        },
                        {
                          value: "q2",
                          title: "React 以外でも使えますか？",
                          content:
                            "はい。tokens.css と fonts.css は完全フレームワーク非依存なので、Astro や素の HTML でもそのまま利用できます。",
                        },
                      ]}
                    />
                  ),
                },
                {
                  value: "empty",
                  label: "空状態",
                  content: (
                    <EmptyState
                      action={
                        <Button
                          onClick={() => onNotify("サンプルを追加しました")}
                          size="sm"
                          variant="primary"
                        >
                          最初の粒をつくる
                        </Button>
                      }
                      description="まだデータがありません。ここから追加できます。"
                      title="空のコレクション"
                    />
                  ),
                },
              ]}
            />
            <Progress label="デザインシステム完成度" value={96} />
          </article>
        </div>
      </section>

      {/* 04. Killer Demo: One-Hand Coffee Stand Order Ticket */}
      <section className={styles.section}>
        <header className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>
            <span aria-hidden="true" className={styles.titleDot} />
            04. 片手完結ミニアプリ体験（和顔料コーヒースタンド注文票）
          </h2>
          <span className={styles.sectionNote}>
            既存シグネチャー粒だけで組む、390px 片手操作の一気通貫デモ
          </span>
        </header>

        <article className={styles.grainCard}>
          <div className={styles.cardHead}>
            <h3 className={styles.cardTitle}>本日のハンドドリップ注文票</h3>
            <StatusPill
              detail={orderDetail}
              label={orderLabel}
              tone={orderTone}
            />
          </div>

          <div className={styles.twoCol}>
            <div className={styles.stack}>
              <span className={styles.monoMeta}>1. 焙煎を選ぶ（すーっ）</span>
              <SegmentedControl
                ariaLabel="焙煎度"
                onValueChange={(v) =>
                  setRoast(v as "light" | "medium" | "dark")
                }
                options={[
                  { value: "light", label: "浅煎り" },
                  { value: "medium", label: "中煎り" },
                  { value: "dark", label: "深煎り +¥40" },
                ]}
                size="sm"
                value={roast}
              />

              <DetentSlider
                label="2. 濃さ（カチッ → ぷるん）"
                max={100}
                min={25}
                onValueChange={setBrewStrength}
                step={25}
                unit="%"
                value={brewStrength}
              />
            </div>

            <div className={styles.stack}>
              <span className={styles.monoMeta}>
                3. トッピング +¥80（むにっ → きゅぽんっ）
              </span>
              <div className={styles.row}>
                {["オーツミルク", "黒蜜", "氷少なめ"].map((item) => (
                  <FilterChip
                    key={item}
                    onClick={() => toggleTopping(item)}
                    selected={toppings.includes(item)}
                  >
                    {item}
                  </FilterChip>
                ))}
              </div>

              <div className={styles.wellBox}>
                <div className={styles.liveMiniRow}>
                  <span className={styles.monoMeta}>お会計（桁ロール）</span>
                  <KineticCounter prefix="¥" value={coffeePrice} />
                </div>
                <div className={styles.liveMiniRow}>
                  <HoldConfirmButton
                    confirmedLabel="注文を受け付けました"
                    holdingLabel="長押しで注文確定..."
                    idleLabel="長押しで注文する"
                    onConfirm={submitCoffeeOrder}
                  />
                </div>
              </div>
            </div>
          </div>

          <UndoToastGrain
            durationMs={4500}
            inline
            message={`注文を受け付けました（¥${coffeePrice}）`}
            onDismiss={() => setOrderUndoOpen(false)}
            onUndo={() => {
              setOrderUndoOpen(false);
              setOrderTone("idle");
              onNotify("注文を取り消しました");
            }}
            open={orderUndoOpen}
            undoLabel="注文を取消"
          />
        </article>
      </section>

      <Drawer
        bandCode="DR"
        footer={
          <Button onClick={() => setDrawerOpen(false)} variant="soft">
            閉じる
          </Button>
        }
        onOpenChange={setDrawerOpen}
        open={drawerOpen}
        title="右端スライドドロワー（すーっ）"
      >
        <p className={styles.heroDesc}>
          大きな面はバウンドさせず、無反射の「すーっ」で画面端から滑らかに引き出します。
        </p>
        <div className={styles.wellBox}>
          <span className={styles.monoMeta}>
            現在のテーマ：{theme} × {String(accent)} × {tint}
          </span>
        </div>
      </Drawer>
    </div>
  );
}
