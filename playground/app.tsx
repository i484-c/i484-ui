import {
  RiAddLine,
  RiEqualizerLine,
  RiMoreLine,
  RiSearchLine,
} from "@remixicon/react";
import { useState } from "react";
import type {
  I484AccentId,
  I484ThemeId,
  I484TintStrength,
  StatusButtonState,
} from "../src/index.ts";
import {
  Accordion,
  Alert,
  AlertDialog,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Checkbox,
  Combobox,
  CommandPalette,
  CopyButton,
  Dialog,
  Drawer,
  EmptyState,
  Field,
  I484_PALETTE,
  I484_THEMES,
  I484Provider,
  IconButton,
  Input,
  Kbd,
  Menu,
  Pagination,
  Popover,
  Progress,
  RadioGroup,
  ScrollArea,
  Select,
  Separator,
  Skeleton,
  Slider,
  StatusButton,
  Switch,
  Table,
  Tabs,
  Textarea,
  ToastBanner,
  ToggleGroup,
  Tooltip,
} from "../src/index.ts";
import styles from "./app.module.css";

const TINT_OPTIONS: Array<{ id: I484TintStrength; label: string }> = [
  { id: "none", label: "なし" },
  { id: "subtle", label: "ほんのり" },
  { id: "strong", label: "しっかり" },
];

export function PlaygroundApp() {
  const [theme, setTheme] = useState<I484ThemeId>("high-contrast");
  const [accent, setAccent] = useState<I484AccentId>("ai");
  const [tint, setTint] = useState<I484TintStrength>("subtle");
  const [status, setStatus] = useState<StatusButtonState>("idle");
  const [sliderVal, setSliderVal] = useState(64);
  const [selectVal, setSelectVal] = useState("high-contrast");
  const [comboVal, setComboVal] = useState<string | null>("ai");
  const [page, setPage] = useState(2);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [radioVal, setRadioVal] = useState("expo");
  const [toast, setToast] = useState<string | null>(null);

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  }

  function handleStatusDemo() {
    if (status !== "idle") {
      return;
    }
    setStatus("loading");
    window.setTimeout(() => {
      setStatus("done");
      notify("設定を保存しました");
      window.setTimeout(() => setStatus("idle"), 1600);
    }, 900);
  }

  const activeAccentDef =
    I484_PALETTE.find((item) => item.id === accent) ?? I484_PALETTE[0];
  const activeThemeDef =
    I484_THEMES.find((item) => item.id === theme) ?? I484_THEMES[0];

  return (
    <I484Provider
      accent={accent}
      className={styles.page}
      theme={theme}
      tint={tint}
    >
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.brandRow}>
            <div>
              <h1 className={styles.brandTitle}>i484-ui</h1>
              <p className={styles.brandSub}>
                化粧を落とした素体の美しさ — {activeThemeDef?.name}（
                {activeThemeDef?.borderWidth}） × {activeAccentDef?.name}（
                {activeAccentDef?.hex}）
              </p>
            </div>
            <div className={styles.badges}>
              <Badge tone="accent">v0.1.0</Badge>
              <Badge>ゆったり 40px</Badge>
              <Badge>剛体ピタッと着地</Badge>
            </div>
          </div>

          <div className={styles.toolbar}>
            <div className={styles.controlCluster}>
              <span className={styles.clusterLabel}>土台</span>
              <div className={styles.pillRow}>
                {I484_THEMES.map((t) => (
                  <Button
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    size="sm"
                    variant={theme === t.id ? "primary" : "secondary"}
                  >
                    {t.name} {t.borderWidth === "2px" ? "2px" : ""}
                  </Button>
                ))}
              </div>
            </div>

            <div className={styles.controlCluster}>
              <span className={styles.clusterLabel}>色寄せ</span>
              <div className={styles.pillRow}>
                {TINT_OPTIONS.map((opt) => (
                  <Button
                    key={opt.id}
                    onClick={() => setTint(opt.id)}
                    size="sm"
                    variant={tint === opt.id ? "primary" : "secondary"}
                  >
                    {opt.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.paletteRow}>
            {I484_PALETTE.map((swatch) => (
              <button
                aria-pressed={accent === swatch.id}
                className={`${styles.swatchBtn} ${
                  accent === swatch.id ? styles.swatchBtnActive : ""
                }`}
                key={swatch.id}
                onClick={() => setAccent(swatch.id)}
                type="button"
              >
                <span
                  aria-hidden="true"
                  className={styles.swatchDot}
                  style={{ backgroundColor: swatch.hex }}
                />
                <span>{swatch.name}</span>
                <span className={styles.swatchHex}>{swatch.hex}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <Breadcrumb
          items={[
            { label: "i484デザイン", onClick: () => notify("ルートへ移動") },
            { label: "i484-ui", onClick: () => notify("ライブラリ概要") },
            { label: "コンポーネントカタログ" },
          ]}
        />

        {/* Section 1: Signature Actions */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            01. ボタン &amp; シグネチャーモーション
          </h2>
          <Card>
            <CardBody>
              <div className={styles.flexRow}>
                <Button variant="primary">主ボタン</Button>
                <Button variant="secondary">副ボタン</Button>
                <Button variant="ghost">ゴースト</Button>
                <Button variant="danger">削除</Button>
                <Button variant="ink-wipe">インク幕引き（ホバー）</Button>
                <StatusButton
                  doneLabel="保存完了"
                  idleLabel="剛体ステータス保存"
                  loadingLabel="保存中..."
                  onClick={handleStatusDemo}
                  status={status}
                />
                <Tooltip content="新規作成">
                  <IconButton
                    aria-label="新規作成"
                    onClick={() => notify("新規作成をクリック")}
                    variant="secondary"
                  >
                    <RiAddLine aria-hidden="true" size={16} />
                  </IconButton>
                </Tooltip>
              </div>
              <Separator />
              <div className={styles.flexRow}>
                <Button size="sm">小 32px</Button>
                <Button size="md">標準 40px</Button>
                <Button size="lg">大 46px</Button>
                <ToggleGroup
                  defaultValue={["grid"]}
                  options={[
                    { value: "grid", label: "グリッド" },
                    { value: "list", label: "リスト" },
                    { value: "table", label: "テーブル" },
                  ]}
                />
              </div>
            </CardBody>
          </Card>
        </section>

        {/* Section 2: Forms */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>02. フォーム &amp; 入力部品</h2>
          <div className={styles.twoCol}>
            <Card>
              <CardHeader>
                <strong>入力フィールド</strong>
                <Badge>Base UI Field / Select</Badge>
              </CardHeader>
              <CardBody>
                <Field
                  description="4px 微角丸・高さ 40px のゆったり骨格"
                  label="プロジェクト名"
                >
                  <Input defaultValue="i484-ui コンポーネント基盤" />
                </Field>
                <Field label="土台プリセット（Base UI Select）">
                  <Select
                    onValueChange={setSelectVal}
                    options={[
                      { value: "kinari", label: "生成り・紙（1px）" },
                      { value: "pure-white", label: "純白（1px）" },
                      {
                        value: "high-contrast",
                        label: "ハイコントラスト（2px）",
                      },
                      { value: "dark-sumi", label: "ダーク墨（1px）" },
                    ]}
                    value={selectVal}
                  />
                </Field>
                <Field label="メモ">
                  <Textarea
                    defaultValue="装飾を足さず、左軸揃え・tabular-nums で整える。"
                    rows={2}
                  />
                </Field>
              </CardBody>
              <CardFooter>
                <Button variant="secondary">キャンセル</Button>
                <Button
                  onClick={() => notify("フォーム内容を保存しました")}
                  variant="primary"
                >
                  保存する
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <strong>トグル・一筆書きチェック・スライダー</strong>
                <Badge tone="success">稼働中</Badge>
              </CardHeader>
              <CardBody>
                <div className={styles.stack}>
                  <Checkbox
                    defaultChecked
                    label="一筆書きチェック（クリックで描画アニメ）"
                  />
                  <Checkbox label="高明度差し色時の自動コントラスト抑制" />
                  <Switch
                    defaultChecked
                    label="レールスライドスイッチ（変形せず端にピタッと着地）"
                  />
                </div>
                <Separator />
                <RadioGroup
                  onValueChange={setRadioVal}
                  options={[
                    { value: "expo", label: "ゆったりスムース（Expo-out）" },
                    { value: "instant", label: "キーボード即応（0ms）" },
                  ]}
                  orientation="horizontal"
                  value={radioVal}
                />
                <Separator />
                <Field label={`色寄せ強度プレビュー値: ${sliderVal}%`}>
                  <Slider onValueChange={setSliderVal} value={sliderVal} />
                </Field>
                <Progress label="コンポーネント実装進捗" value={sliderVal} />
              </CardBody>
            </Card>
          </div>
        </section>

        {/* Section 3: Navigation & Overlays */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            03. タブスライド・開閉・オーバーレイ（極薄影）
          </h2>
          <div className={styles.twoCol}>
            <Card>
              <CardHeader>
                <strong>Motion layoutId スライドタブ</strong>
                <Badge>bounce: 0 / 0.36s</Badge>
              </CardHeader>
              <CardBody>
                <Tabs
                  items={[
                    {
                      value: "overview",
                      label: "概要",
                      content:
                        "反転ブロックが隣のタブへ継ぎ目なく滑ります。途中で別タブを押しても割り込み反転します。",
                    },
                    {
                      value: "tokens",
                      label: "トークン",
                      content:
                        "非React案件でも i484-ui/tokens.css を読み込むだけで4土台×12色×OKLCH色寄せがそのまま動きます。",
                    },
                    {
                      value: "motion",
                      label: "動き",
                      content:
                        "Expo-out (0.19, 1, 0.22, 1) で初速は遅れず、終盤だけ静かに減速して収まります。",
                    },
                  ]}
                />
                <Separator />
                <Accordion
                  defaultValue={["a1"]}
                  items={[
                    {
                      value: "a1",
                      title: "なぜ Base UI と Motion を内蔵しているのか？",
                      content:
                        "裏側の操作性・アクセシビリティを Base UI、連続レイアウト移動を Motion に任せ、外装と手触りの味付けだけを i484-ui で統一するためです。",
                    },
                    {
                      value: "a2",
                      title: "シトロン選択時のコントラスト対策は？",
                      content:
                        "高明度の差し色時は自動でボタン文字を墨（#161616）にし、ライト土台での線・補・墨の色寄せ比率を抑制します。",
                    },
                  ]}
                />
              </CardBody>
            </Card>

            <Card>
              <CardHeader>
                <strong>オーバーレイ &amp; 共有ハイライトメニュー</strong>
                <Badge>極薄影</Badge>
              </CardHeader>
              <CardBody>
                <div className={styles.flexRow}>
                  <Menu
                    items={[
                      {
                        label: "CSS変数をコピー",
                        shortcut: "⌘C",
                        onSelect: () => notify("CSS変数をコピーしました"),
                      },
                      {
                        label: "複製して編集",
                        shortcut: "⌘D",
                        onSelect: () => notify("複製しました"),
                      },
                      {
                        label: "削除する",
                        shortcut: "⌫",
                        danger: true,
                        onSelect: () => notify("削除アクション"),
                      },
                    ]}
                    trigger={
                      <Button variant="secondary">
                        <RiMoreLine aria-hidden="true" size={16} />
                        滑るメニュー
                      </Button>
                    }
                  />

                  <Popover
                    title="フィルタ設定"
                    trigger={
                      <Button variant="secondary">
                        <RiEqualizerLine aria-hidden="true" size={16} />
                        ポップオーバー
                      </Button>
                    }
                  >
                    <p className={styles.mutedText}>
                      トリガー起点から 320ms Expo-out で静かに展開します。
                    </p>
                  </Popover>

                  <Dialog
                    description="背景フェードと同時に本体が 97% → 100% で静かに立ち上がります。"
                    footer={
                      <Button
                        onClick={() => notify("モーダル確定")}
                        variant="primary"
                      >
                        確定
                      </Button>
                    }
                    title="確認ダイアログ"
                    trigger={<Button variant="secondary">モーダル</Button>}
                  >
                    <Field label="ボード名">
                      <Input defaultValue="i484デザイン" />
                    </Field>
                  </Dialog>

                  <Drawer
                    footer={
                      <Button
                        onClick={() => notify("ドロワー保存")}
                        variant="primary"
                      >
                        適用
                      </Button>
                    }
                    title="詳細ドロワー"
                    trigger={<Button variant="secondary">ドロワー</Button>}
                  >
                    <p className={styles.mutedText}>
                      右端から 400ms Expo-out で滑らかにスライドインします。
                    </p>
                  </Drawer>

                  <AlertDialog
                    description="この操作は取り消せません。本当に削除しますか？"
                    onConfirm={() => notify("削除を実行しました")}
                    title="削除の確認"
                    trigger={<Button variant="danger">確認アラート</Button>}
                  />
                </div>
                <Separator />
                <div className={styles.flexRow}>
                  <Badge tone="neutral">中立</Badge>
                  <Badge tone="accent">差し色</Badge>
                  <Badge tone="success">成功（深緑）</Badge>
                  <Badge tone="warning">警告（黄土）</Badge>
                  <Badge tone="danger">危険（朱）</Badge>
                </div>
              </CardBody>
            </Card>
          </div>
        </section>

        {/* Section 4: Data Display */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            04. テーブル・スクロール・スケルトン・空状態
          </h2>
          <div className={styles.twoCol}>
            <Table>
              <thead>
                <tr>
                  <th>トークン</th>
                  <th>値</th>
                  <th>更新</th>
                  <th>状態</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>--i484-ctrl-h-md</td>
                  <td>40px</td>
                  <td>11/29 23:40</td>
                  <td>
                    <Badge tone="success">確定</Badge>
                  </td>
                </tr>
                <tr>
                  <td>--i484-radius-outer</td>
                  <td>4px</td>
                  <td>11/29 23:40</td>
                  <td>
                    <Badge tone="success">確定</Badge>
                  </td>
                </tr>
                <tr>
                  <td>--i484-dur-base</td>
                  <td>320ms</td>
                  <td>11/29 23:40</td>
                  <td>
                    <Badge tone="accent">ゆったり</Badge>
                  </td>
                </tr>
              </tbody>
            </Table>

            <div className={styles.stack}>
              <Card tone="bg">
                <CardBody>
                  <Skeleton height={18} width="45%" />
                  <Skeleton height={14} width="90%" />
                  <Skeleton height={14} width="72%" />
                </CardBody>
              </Card>
              <ScrollArea maxHeight={110}>
                <div className={styles.scrollInner}>
                  <EmptyState
                    action={
                      <Button
                        onClick={() => notify("検索をリセット")}
                        size="sm"
                      >
                        <RiSearchLine aria-hidden="true" size={15} />
                        条件をリセット
                      </Button>
                    }
                    description="条件に一致する項目はまだありません。"
                    title="データなし（EmptyState）"
                  />
                </div>
              </ScrollArea>
            </div>
          </div>
        </section>
        {/* Section 5: Practical Utilities */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            05. 実用コンポーネント（Alert / Combobox / ⌘K / Copy / Pagination /
            Avatar）
          </h2>
          <div className={styles.twoCol}>
            <Card>
              <CardHeader>
                <strong>Alert（インライン通知枠）</strong>
                <Badge>Remix Icon 24px反転印</Badge>
              </CardHeader>
              <CardBody>
                <Alert
                  description="色・枠線・余白トークンは i484-ui/tokens.css 単体で非React案件でも利用できます。"
                  title="トークン単体利用が可能"
                  tone="accent"
                />
                <Alert
                  description="実用12色の深緑・黄土・朱でトーンを統一しています。"
                  title="ビルドが正常に完了しました"
                  tone="success"
                />
                <Alert
                  action={
                    <Button
                      onClick={() => notify("再チェックを実行")}
                      size="sm"
                    >
                      確認
                    </Button>
                  }
                  description="シトロン等の高明度差し色時は自動でコントラスト抑制が働きます。"
                  title="高明度アクセントの注意"
                  tone="warning"
                />
                <Alert
                  description="この操作は取り消せません。"
                  title="設定の競合を検出"
                  tone="danger"
                />
              </CardBody>
            </Card>

            <Card>
              <CardHeader>
                <strong>Combobox / ⌘K パレット / 小物類</strong>
                <Button
                  onClick={() => setCmdOpen(true)}
                  size="sm"
                  variant="secondary"
                >
                  コマンド <Kbd>⌘K</Kbd>
                </Button>
              </CardHeader>
              <CardBody>
                <Field label="検索付きセレクト（Base UI Combobox）">
                  <Combobox
                    onValueChange={(next) => {
                      setComboVal(next);
                      if (next) {
                        setAccent(next as I484AccentId);
                      }
                    }}
                    options={I484_PALETTE.map((swatch) => ({
                      value: swatch.id,
                      label: `${swatch.name}（${swatch.hex}）`,
                    }))}
                    placeholder="色名やHEXで絞り込み..."
                    value={comboVal}
                  />
                </Field>
                <Separator />
                <div className={styles.flexRow}>
                  <CopyButton
                    label="#2B4C7E をコピー"
                    onCopied={(val) => notify(`${val} をコピーしました`)}
                    value={activeAccentDef?.hex ?? "#2B4C7E"}
                  />
                  <Avatar alt="i484" fallback="i4" size="sm" />
                  <Avatar alt="Koudai" fallback="KD" size="md" />
                  <Avatar alt="Design" fallback="DS" size="lg" />
                  <Kbd>⌘</Kbd>
                  <Kbd>K</Kbd>
                  <Kbd>ESC</Kbd>
                </div>
                <Separator />
                <div className={styles.flexRow}>
                  <Pagination
                    onPageChange={(next) => {
                      setPage(next);
                      notify(`ページ ${next} へ移動`);
                    }}
                    page={page}
                    totalPages={5}
                  />
                </div>
              </CardBody>
            </Card>
          </div>
        </section>
      </main>

      <CommandPalette
        items={[
          ...I484_THEMES.map((t) => ({
            id: `theme-${t.id}`,
            group: "土台",
            label: `${t.name}（${t.borderWidth}）に切替`,
            keywords: t.id,
            onSelect: () => {
              setTheme(t.id);
              notify(`土台を「${t.name}」に変更しました`);
            },
          })),
          ...I484_PALETTE.slice(0, 6).map((swatch) => ({
            id: `accent-${swatch.id}`,
            group: "差し色",
            label: `${swatch.name}（${swatch.hex}）を適用`,
            keywords: `${swatch.id} ${swatch.hex}`,
            onSelect: () => {
              setAccent(swatch.id);
              notify(`差し色を「${swatch.name}」に変更しました`);
            },
          })),
        ]}
        onOpenChange={setCmdOpen}
        open={cmdOpen}
      />

      <ToastBanner message={toast} />
    </I484Provider>
  );
}
