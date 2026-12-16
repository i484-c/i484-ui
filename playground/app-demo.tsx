import {
  ArrowCounterClockwise,
  Check,
  Eye,
  Notebook,
  Plus,
  Trash,
  X,
} from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import {
  Badge,
  Button,
  DetentSlider,
  Dialog,
  FilterChip,
  Input,
  Progress,
  SearchInput,
  SegmentedControl,
  Select,
  Switch,
  Textarea,
  TrioPicker,
  UndoToastGrain,
} from "../src/index.ts";
import styles from "./app-demo.module.css";

type NoteStatus = "active" | "done";
type NotePriority = "high" | "normal" | "low";
type StatusFilter = "all" | NoteStatus;

interface StudioNote {
  code: string;
  id: string;
  priority: NotePriority;
  progress: number;
  status: NoteStatus;
  summary: string;
  tag: string;
  title: string;
}

const ALL_TAGS = ["UI設計", "書体", "モーション", "実装"] as const;

const PRIORITY_OPTIONS = [
  { value: "high", label: "優先度：高" },
  { value: "normal", label: "優先度：標準" },
  { value: "low", label: "優先度：低" },
];

const INITIAL_NOTES: readonly StudioNote[] = [
  {
    id: "n-1",
    code: "KN-01",
    title: "有粒と無面のアクション文法を仕上げる",
    summary:
      "前に進める・確定する操作は 1px 枠の有粒に、閉じる・戻る・後回しは静止時無面（押下時のみ動的凹み）に統一して視線誘導を整える。",
    tag: "UI設計",
    status: "active",
    priority: "high",
    progress: 75,
  },
  {
    id: "n-2",
    code: "KN-02",
    title: "MOBO Patched の見出しカーニング確認",
    summary:
      "モバイル 390px 幅とデスクトップ 1280px 幅で、日本語見出しと Recursive Patched の等幅連番のバランスを見直す。",
    tag: "書体",
    status: "active",
    priority: "normal",
    progress: 50,
  },
  {
    id: "n-3",
    code: "KN-03",
    title: "スワイプ解除と目盛り吸着の手触り調整",
    summary:
      "ドラッグ中の再レンダリングをなくし、離した瞬間だけ ぷるん・すーっ で滑らかに収束する実装へ刷新済み。",
    tag: "モーション",
    status: "done",
    priority: "normal",
    progress: 100,
  },
  {
    id: "n-4",
    code: "KN-04",
    title: "モバイル誤選択のベース層ガード検証",
    summary:
      "操作要素のテキスト選択とタップ発光を一括抑止しつつ、本文・テーブル・入力欄は問題なくコピーできることを確認。",
    tag: "実装",
    status: "active",
    priority: "low",
    progress: 25,
  },
];

function GuideTag({
  kind,
  show,
}: {
  kind: "convex" | "concave";
  show: boolean;
}) {
  if (!show) {
    return null;
  }
  return (
    <span
      className={
        kind === "convex" ? styles.guideBadgeConvex : styles.guideBadgeConcave
      }
    >
      {kind === "convex" ? "有粒" : "無面"}
    </span>
  );
}

export function AppDemoSection({
  onNotify,
}: {
  onNotify: (msg: string) => void;
}) {
  const [notes, setNotes] = useState<readonly StudioNote[]>(INITIAL_NOTES);
  const [selectedId, setSelectedId] = useState<string>(
    INITIAL_NOTES[0]?.id ?? ""
  );
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedTags, setSelectedTags] = useState<readonly string[]>([]);
  const [showGuide, setShowGuide] = useState(false);

  // Draft editor state synced to selected note
  const selectedNote = notes.find((n) => n.id === selectedId) ?? notes[0];
  const [draftTitle, setDraftTitle] = useState(selectedNote?.title ?? "");
  const [draftSummary, setDraftSummary] = useState(selectedNote?.summary ?? "");
  const [draftPriority, setDraftPriority] = useState<NotePriority>(
    selectedNote?.priority ?? "normal"
  );
  const [draftProgress, setDraftProgress] = useState(
    selectedNote?.progress ?? 50
  );

  // Modals & undo toast
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSummary, setNewSummary] = useState("");
  const [newTag, setNewTag] = useState<string>(ALL_TAGS[0]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [archivedNote, setArchivedNote] = useState<StudioNote | null>(null);

  function loadIntoEditor(note: StudioNote) {
    setSelectedId(note.id);
    setDraftTitle(note.title);
    setDraftSummary(note.summary);
    setDraftPriority(note.priority);
    setDraftProgress(note.progress);
  }

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  function resetFilters() {
    setQuery("");
    setStatusFilter("all");
    setSelectedTags([]);
  }

  function handleArchive(note: StudioNote) {
    setNotes((prev) => prev.filter((n) => n.id !== note.id));
    setArchivedNote(note);
    if (selectedNote?.id === note.id) {
      const next = notes.find((n) => n.id !== note.id);
      if (next) {
        loadIntoEditor(next);
      }
    }
  }

  function handleUndoArchive() {
    if (!archivedNote) {
      return;
    }
    const restored = archivedNote;
    setNotes((prev) => [restored, ...prev]);
    loadIntoEditor(restored);
    setArchivedNote(null);
    onNotify(`「${restored.title}」を復元しました`);
  }

  function handleToggleStatus(note: StudioNote) {
    const nextStatus: NoteStatus = note.status === "done" ? "active" : "done";
    const nextProgress = nextStatus === "done" ? 100 : 50;
    setNotes((prev) =>
      prev.map((n) =>
        n.id === note.id
          ? { ...n, status: nextStatus, progress: nextProgress }
          : n
      )
    );
    if (selectedNote?.id === note.id) {
      setDraftProgress(nextProgress);
    }
    onNotify(
      nextStatus === "done"
        ? `「${note.title}」を完了にしました`
        : `「${note.title}」を進行中へ戻しました`
    );
  }

  function handleSaveDraft() {
    if (!selectedNote) {
      return;
    }
    const trimmed = draftTitle.trim() || selectedNote.title;
    setNotes((prev) =>
      prev.map((n) =>
        n.id === selectedNote.id
          ? {
              ...n,
              title: trimmed,
              summary: draftSummary.trim(),
              priority: draftPriority,
              progress: draftProgress,
              status: draftProgress === 100 ? "done" : "active",
            }
          : n
      )
    );
    onNotify(`「${trimmed}」を保存しました`);
  }

  function handleRevertDraft() {
    if (!selectedNote) {
      return;
    }
    loadIntoEditor(selectedNote);
    onNotify("編集内容を元に戻しました");
  }

  function handleDeleteSelected() {
    if (!selectedNote) {
      return;
    }
    handleArchive(selectedNote);
  }

  function handleCreateNote() {
    const title = newTitle.trim() || "無題の制作ノート";
    const nextNum = notes.length + 1;
    const created: StudioNote = {
      id: `n-${Date.now()}`,
      code: `KN-0${nextNum}`,
      title,
      summary:
        newSummary.trim() ||
        "新規作成した制作ノートです。右のパネルから詳細と進捗を更新できます。",
      tag: newTag,
      status: "active",
      priority: "normal",
      progress: 25,
    };
    setNotes((prev) => [created, ...prev]);
    loadIntoEditor(created);
    setNewTitle("");
    setNewSummary("");
    setCreateOpen(false);
    onNotify(`「${title}」を作成しました`);
  }

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes.filter((n) => {
      if (statusFilter !== "all" && n.status !== statusFilter) {
        return false;
      }
      if (selectedTags.length > 0 && !selectedTags.includes(n.tag)) {
        return false;
      }
      if (q.length > 0) {
        const hay = `${n.title} ${n.summary} ${n.tag} ${n.code}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [notes, query, selectedTags, statusFilter]);

  const hasFilters =
    query.trim().length > 0 ||
    statusFilter !== "all" ||
    selectedTags.length > 0;

  return (
    <section aria-label="Kobo Note デモアプリ" className={styles.appShell}>
      {/* App Header */}
      <div className={styles.appBar}>
        <div className={styles.appBrand}>
          <span aria-hidden="true" className={styles.appLogo}>
            <Notebook size={20} weight="bold" />
          </span>
          <div className={styles.appTitleGroup}>
            <h2 className={styles.appTitle}>Kobo Note</h2>
            <p className={styles.appSubtitle}>
              個人制作スタジオのノート＆進行ボード（有粒＝前・確定 ／
              無面＝戻・閉じる）
            </p>
          </div>
        </div>
        <div className={styles.appBarActions}>
          <Switch
            checked={showGuide}
            label="有粒／無面ガイド"
            onCheckedChange={setShowGuide}
          />
          <Button
            onClick={() => setCreateOpen(true)}
            size="sm"
            variant="primary"
          >
            <Plus aria-hidden="true" size={14} weight="bold" />
            新規ノート
            <GuideTag kind="convex" show={showGuide} />
          </Button>
        </div>
      </div>

      {/* Quick 3-Color Trio Bar */}
      <TrioPicker ariaLabel="Kobo Note の 3 色トリオ切替" />

      {showGuide ? (
        <div className={styles.guideLegend}>
          <span className={styles.guideLegendItem}>
            <span className={styles.guideBadgeConvex}>有粒</span>
            <span>
              1px 枠＋接地影 ＝ 前に進める・立ち上げる・確定・選択中の粒
            </span>
          </span>
          <span className={styles.guideLegendItem}>
            <span className={styles.guideBadgeConcave}>無面</span>
            <span>
              面なし（ホバー時のみ淡面） ＝ 戻る・閉じる・後回し・解除
            </span>
          </span>
        </div>
      ) : null}

      {/* Search & Filter Toolbar */}
      <div className={styles.toolbarGrain}>
        <div className={styles.toolbarTop}>
          <div className={styles.searchWrap}>
            <SearchInput
              ariaLabel="ノートを検索"
              onValueChange={setQuery}
              placeholder="タイトル・メモ・コードで検索…"
              size="sm"
              value={query}
            />
          </div>
          <div className={styles.actionGroup}>
            <GuideTag kind="concave" show={showGuide} />
            <SegmentedControl
              ariaLabel="ステータスで絞り込み"
              onValueChange={(next) => setStatusFilter(next)}
              options={[
                { value: "all", label: `すべて (${notes.length})` },
                {
                  value: "active",
                  label: `進行中 (${notes.filter((n) => n.status === "active").length})`,
                },
                {
                  value: "done",
                  label: `完了 (${notes.filter((n) => n.status === "done").length})`,
                },
              ]}
              size="sm"
              value={statusFilter}
            />
          </div>
        </div>

        <div className={styles.toolbarBottom}>
          <div className={styles.chipRow}>
            {ALL_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <FilterChip
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  selected={active}
                >
                  {tag}
                </FilterChip>
              );
            })}
          </div>
          {hasFilters ? (
            <Button onClick={resetFilters} size="sm" variant="soft">
              <ArrowCounterClockwise
                aria-hidden="true"
                size={14}
                weight="bold"
              />
              条件を戻す
              <GuideTag kind="concave" show={showGuide} />
            </Button>
          ) : null}
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className={styles.workspace}>
        {/* Left: Note cards list */}
        <div className={styles.noteList}>
          {filteredNotes.length === 0 ? (
            <div className={styles.emptyGrain}>
              <h3 className={styles.emptyTitle}>該当するノートがありません</h3>
              <p className={styles.emptyDesc}>
                検索条件を戻すか、新しい制作ノートを作成してください。
              </p>
              <div className={styles.actionGroup}>
                {hasFilters ? (
                  <Button onClick={resetFilters} size="sm" variant="soft">
                    条件を戻す
                  </Button>
                ) : null}
                <Button
                  onClick={() => setCreateOpen(true)}
                  size="sm"
                  variant="primary"
                >
                  <Plus aria-hidden="true" size={14} weight="bold" />
                  新規ノート
                </Button>
              </div>
            </div>
          ) : (
            filteredNotes.map((note) => {
              const isSelected = selectedNote?.id === note.id;
              return (
                <article
                  className={`${styles.noteCard} ${isSelected ? styles.noteCardSelected : ""}`}
                  key={note.id}
                >
                  <div className={styles.noteHead}>
                    <div>
                      <div className={styles.noteMeta}>
                        <span className={styles.noteCode}>{note.code}</span>
                        <Badge tone="neutral">{note.tag}</Badge>
                        {note.priority === "high" ? (
                          <Badge tone="spark">注目</Badge>
                        ) : null}
                        {note.status === "done" ? (
                          <Badge tone="success">完了</Badge>
                        ) : null}
                      </div>
                      <h3 className={styles.noteTitle}>{note.title}</h3>
                    </div>
                    <button
                      aria-label={`${note.title} をアーカイブ`}
                      className={styles.archiveBtn}
                      onClick={() => handleArchive(note)}
                      title="アーカイブ（無面：閉じる・引く）"
                      type="button"
                    >
                      <X aria-hidden="true" size={15} weight="bold" />
                    </button>
                  </div>

                  <p className={styles.noteSummary}>{note.summary}</p>

                  <Progress label="進捗" value={note.progress} />

                  <div className={styles.noteFooter}>
                    <Button
                      onClick={() => handleArchive(note)}
                      size="sm"
                      variant="ghost"
                    >
                      後回し
                      <GuideTag kind="concave" show={showGuide} />
                    </Button>
                    <div className={styles.actionGroup}>
                      <Button
                        onClick={() => loadIntoEditor(note)}
                        size="sm"
                        variant="secondary"
                      >
                        編集する
                        <GuideTag kind="convex" show={showGuide} />
                      </Button>
                      <Button
                        onClick={() => handleToggleStatus(note)}
                        size="sm"
                        variant={note.status === "done" ? "soft" : "primary"}
                      >
                        <Check aria-hidden="true" size={14} weight="bold" />
                        {note.status === "done" ? "進行中へ戻す" : "完了にする"}
                        <GuideTag
                          kind={note.status === "done" ? "concave" : "convex"}
                          show={showGuide}
                        />
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Right: Active note editor panel */}
        {selectedNote ? (
          <aside aria-label="ノート編集パネル" className={styles.editorGrain}>
            <div className={styles.editorHead}>
              <div>
                <span className={styles.noteCode}>{selectedNote.code}</span>
                <h3 className={styles.editorHeading}>ノートを編集</h3>
              </div>
              <Badge
                tone={selectedNote.status === "done" ? "success" : "accent"}
              >
                {selectedNote.status === "done" ? "完了" : "進行中"}
              </Badge>
            </div>

            <div className={styles.formStack}>
              <div className={styles.fieldLabel}>
                <label htmlFor="kobo-draft-title">タイトル</label>
                <Input
                  id="kobo-draft-title"
                  onChange={(e) => setDraftTitle(e.target.value)}
                  value={draftTitle}
                />
              </div>

              <div className={styles.fieldLabel}>
                <label htmlFor="kobo-draft-summary">メモ</label>
                <Textarea
                  id="kobo-draft-summary"
                  onChange={(e) => setDraftSummary(e.target.value)}
                  rows={3}
                  value={draftSummary}
                />
              </div>

              <div className={styles.fieldLabel}>
                <span>優先度</span>
                <Select
                  ariaLabel="優先度を選択"
                  onValueChange={(v) => setDraftPriority(v as NotePriority)}
                  options={PRIORITY_OPTIONS}
                  value={draftPriority}
                />
              </div>

              <DetentSlider
                label="進捗ステップ"
                max={100}
                min={0}
                onValueChange={setDraftProgress}
                step={25}
                unit="%"
                value={draftProgress}
              />
            </div>

            <div className={styles.editorFooter}>
              <Button onClick={handleRevertDraft} size="sm" variant="ghost">
                変更を戻す
                <GuideTag kind="concave" show={showGuide} />
              </Button>
              <div className={styles.actionGroup}>
                <Button
                  onClick={() => setPreviewOpen(true)}
                  size="sm"
                  variant="secondary"
                >
                  <Eye aria-hidden="true" size={14} weight="bold" />
                  プレビュー
                  <GuideTag kind="convex" show={showGuide} />
                </Button>
                <Button onClick={handleSaveDraft} size="sm" variant="primary">
                  保存する
                  <GuideTag kind="convex" show={showGuide} />
                </Button>
              </div>
            </div>

            <div className={styles.dangerWell}>
              <div className={styles.dangerCopy}>
                <strong>ノートの破棄</strong>
                <span>不可逆な確定操作は視認性のため有粒（1px 枠）で明示</span>
              </div>
              <Button onClick={handleDeleteSelected} size="sm" variant="danger">
                <Trash aria-hidden="true" size={14} weight="bold" />
                削除する
                <GuideTag kind="convex" show={showGuide} />
              </Button>
            </div>
          </aside>
        ) : null}
      </div>

      {/* Create Note Dialog */}
      <Dialog
        bandCode="NW"
        description="進める操作（作成する）は有粒、引く操作（閉じる・キャンセル）は無面で対比されます。"
        footer={
          <div className={styles.modalFooter}>
            <Button
              onClick={() => setCreateOpen(false)}
              size="sm"
              variant="ghost"
            >
              キャンセル
            </Button>
            <Button onClick={handleCreateNote} size="sm" variant="primary">
              <Plus aria-hidden="true" size={14} weight="bold" />
              作成する
            </Button>
          </div>
        }
        onOpenChange={setCreateOpen}
        open={createOpen}
        title="新規制作ノート"
      >
        <div className={styles.formStack}>
          <div className={styles.fieldLabel}>
            <label htmlFor="kobo-new-title">タイトル</label>
            <Input
              id="kobo-new-title"
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="例：ダークテーマ時の黄蘗コントラスト確認"
              value={newTitle}
            />
          </div>
          <div className={styles.fieldLabel}>
            <label htmlFor="kobo-new-summary">メモ</label>
            <Textarea
              id="kobo-new-summary"
              onChange={(e) => setNewSummary(e.target.value)}
              placeholder="進め方や確認ポイントを記入…"
              rows={3}
              value={newSummary}
            />
          </div>
          <div className={styles.fieldLabel}>
            <span>カテゴリ（未選択＝破線スロット ／ 選択＝有粒）</span>
            <div className={styles.chipRow}>
              {ALL_TAGS.map((tag) => (
                <FilterChip
                  key={tag}
                  onClick={() => setNewTag(tag)}
                  selected={newTag === tag}
                >
                  {tag}
                </FilterChip>
              ))}
            </div>
          </div>
        </div>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog
        bandCode="PV"
        description="右上 × と下部の「閉じる」は無面（引く操作）、保存ボタンは有粒（進める操作）です。"
        footer={
          <div className={styles.modalFooter}>
            <Button
              onClick={() => setPreviewOpen(false)}
              size="sm"
              variant="ghost"
            >
              閉じる
            </Button>
            <Button
              onClick={() => {
                handleSaveDraft();
                setPreviewOpen(false);
              }}
              size="sm"
              variant="primary"
            >
              確定して保存
            </Button>
          </div>
        }
        onOpenChange={setPreviewOpen}
        open={previewOpen}
        title={draftTitle || "プレビュー"}
      >
        <div className={styles.previewMeta}>
          {selectedNote ? (
            <>
              <span className={styles.noteCode}>{selectedNote.code}</span>
              <Badge tone="neutral">{selectedNote.tag}</Badge>
              <Badge tone="accent">{draftProgress}%</Badge>
            </>
          ) : null}
        </div>
        <p className={styles.previewBody}>{draftSummary}</p>
      </Dialog>

      {/* Undo Toast when archiving */}
      <UndoToastGrain
        durationMs={4500}
        message={
          archivedNote ? `「${archivedNote.title}」をアーカイブしました` : ""
        }
        onDismiss={() => setArchivedNote(null)}
        onUndo={handleUndoArchive}
        open={archivedNote !== null}
      />
    </section>
  );
}
