import {
  Bell,
  Check,
  Funnel,
  ListBullets,
  Sparkle,
  Star,
  Tag,
  Trash,
} from "@phosphor-icons/react";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import styles from "../motion-catalog.module.css";

interface DemoProps {
  scale: number;
}

/**
 * Locks button label width to the widest candidate so toggling text
 * never shifts button geometry ("カクン" prevention).
 */
function StableLabel({
  active,
  candidates,
}: {
  active: string;
  candidates: readonly string[];
}) {
  return (
    <span className={styles.stableLabel}>
      {candidates.map((text) => (
        <span aria-hidden="true" className={styles.stableSizer} key={text}>
          {text}
        </span>
      ))}
      <span className={styles.stableActive}>{active}</span>
    </span>
  );
}

const MENU_ITEMS = [
  { id: "copy", label: "リンクをコピー", shortcut: "⌘C" },
  { id: "dup", label: "複製して編集", shortcut: "⌘D" },
  { id: "pin", label: "上部にピン留め", shortcut: "P" },
  { id: "export", label: "PNG で書き出す", shortcut: "⌘E" },
  { id: "archive", label: "アーカイブへ移動", shortcut: "E" },
] as const;

/** P-01: Menu arpeggio — skeleton glides (すーっ 0fr↔1fr), items cascade in (ポロロン) */
export const PororonMenuDemo = memo(function PororonMenuDemoImpl(
  _props: DemoProps
) {
  const [open, setOpen] = useState(false);
  const [openEpoch, setOpenEpoch] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  const toggle = useCallback(() => {
    setOpen((prev) => {
      if (!prev) {
        setOpenEpoch((n) => n + 1);
      }
      return !prev;
    });
  }, []);

  return (
    <div className={styles.pororonColumn}>
      <button
        aria-expanded={open}
        className={styles.demoBtnPrimary}
        onClick={toggle}
        type="button"
      >
        <ListBullets size={14} weight="bold" />
        <StableLabel
          active={open ? "メニューを閉じる" : "メニューを開く"}
          candidates={["メニューを開く", "メニューを閉じる"]}
        />
      </button>

      <div
        className={`${styles.glideCollapse} ${
          open ? styles.glideCollapseOpen : ""
        }`}
      >
        <div className={styles.glideCollapseInner}>
          <div
            aria-hidden={!open}
            className={styles.pororonMenuPanel}
            key={openEpoch}
            role="menu"
          >
            {MENU_ITEMS.map((item, idx) => (
              <button
                className={`${styles.pororonMenuItem} ${
                  open ? styles.pororonInItem : ""
                }`}
                key={item.id}
                onClick={() => {
                  setPicked(item.label);
                  setOpen(false);
                }}
                role="menuitem"
                style={{ ["--i484-i" as string]: idx }}
                tabIndex={open ? 0 : -1}
                type="button"
              >
                <span>{item.label}</span>
                <span className={styles.pororonShortcut}>{item.shortcut}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <span className={styles.pororonFixedHint}>
        {picked ? `選択済み：${picked}` : "クリックで骨格ごとすーっと開閉"}
      </span>
    </div>
  );
});

const TAG_POOL = [
  "和顔料",
  "粒立ち",
  "高密度",
  "角丸キューブ",
  "無反射",
  "120fps",
] as const;

/** P-02: Tag candidate arpeggio (上向きポロロン) + pick (きゅぽんっ) + clear drop (下向きポロロン) */
export const PororonTagCascadeDemo = memo(function PororonTagCascadeDemoImpl({
  scale,
}: DemoProps) {
  const [tags, setTags] = useState<string[]>([...TAG_POOL.slice(0, 4)]);
  const [selected, setSelected] = useState<string[]>(["粒立ち"]);
  const [dropping, setDropping] = useState(false);
  const [epoch, setEpoch] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    },
    []
  );

  const triggerLoad = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setDropping(false);
    setTags([...TAG_POOL]);
    setEpoch((n) => n + 1);
  }, []);

  const triggerDrop = useCallback(() => {
    if (tags.length === 0 || dropping) {
      return;
    }
    setDropping(true);
    const totalMs = Math.round(
      (160 + Math.min(tags.length - 1, 5) * 28) * scale
    );
    timerRef.current = window.setTimeout(() => {
      setTags([]);
      setSelected([]);
      setDropping(false);
    }, totalMs);
  }, [dropping, scale, tags.length]);

  const toggleTag = useCallback((tag: string) => {
    setSelected((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  }, []);

  return (
    <div className={styles.pororonColumn}>
      <div className={styles.pororonRow}>
        <button
          className={styles.demoBtnPrimary}
          onClick={triggerLoad}
          type="button"
        >
          <Tag size={14} weight="bold" />
          候補を出す
        </button>
        <button
          className={styles.demoBtnSecondary}
          disabled={tags.length === 0 || dropping}
          onClick={triggerDrop}
          type="button"
        >
          <Trash size={14} weight="bold" />
          一括クリア
        </button>
      </div>
      <div className={styles.pororonChipWell}>
        <div className={styles.pororonChipWrap} key={epoch}>
          {tags.length === 0 ? (
            <span className={styles.pororonEmpty}>
              空になりました（「候補を出す」で再展開）
            </span>
          ) : (
            tags.map((tag, idx) => {
              const isSelected = selected.includes(tag);
              return (
                <button
                  aria-pressed={isSelected}
                  className={`${styles.pororonChip} ${
                    dropping ? styles.pororonDropItem : styles.pororonInItem
                  } ${isSelected ? styles.pororonChipActive : ""}`}
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  style={{ ["--i484-i" as string]: Math.min(idx, 5) }}
                  type="button"
                >
                  {tag}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
});

/** P-03: Star rating wave — left-to-right ポロロン wave + final star きゅぽんっ */
export const PororonRatingWaveDemo = memo(function PororonRatingWaveDemoImpl(
  _props: DemoProps
) {
  const [rating, setRating] = useState(0);
  const [waveEpoch, setWaveEpoch] = useState(0);

  const pick = useCallback((value: number) => {
    setRating((prev) => (prev === value ? 0 : value));
    setWaveEpoch((n) => n + 1);
  }, []);

  return (
    <div className={styles.pororonColumn}>
      <div className={styles.pororonStarRow} key={waveEpoch}>
        {[1, 2, 3, 4, 5].map((n, idx) => {
          const lit = n <= rating;
          const isLead = n === rating;
          return (
            <button
              aria-label={`${n}点`}
              aria-pressed={lit}
              className={`${styles.pororonStarBtn} ${
                lit ? styles.pororonStarLit : ""
              } ${isLead ? styles.pororonStarLead : ""}`}
              key={n}
              onClick={() => pick(n)}
              style={{ ["--i484-i" as string]: idx }}
              type="button"
            >
              <Star size={18} weight={lit ? "fill" : "bold"} />
            </button>
          );
        })}
      </div>
      <span className={styles.pororonFixedHint}>
        {rating === 0
          ? "星を押すと左から波打ちます"
          : `★ ${rating} / 5（ポロロン → 最後だけきゅぽんっ）`}
      </span>
    </div>
  );
});

const FILTER_ITEMS = [
  { id: "01", title: "藍", cat: "cool" },
  { id: "02", title: "朱", cat: "warm" },
  { id: "03", title: "常盤", cat: "cool" },
  { id: "04", title: "黄蘗", cat: "warm" },
  { id: "05", title: "藤墨", cat: "cool" },
  { id: "06", title: "弁柄", cat: "warm" },
  { id: "07", title: "鉄紺", cat: "cool" },
  { id: "08", title: "灰茶", cat: "warm" },
] as const;

type FilterKey = "all" | "cool" | "warm";

/** P-04: Filter switch grain arpeggio — 2nd row glides smoothly (0fr↔1fr) with no height snap */
export const PororonFilterCapDemo = memo(function PororonFilterCapDemoImpl(
  _props: DemoProps
) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [epoch, setEpoch] = useState(0);

  const visible =
    filter === "all"
      ? FILTER_ITEMS
      : FILTER_ITEMS.filter((item) => item.cat === filter);

  const firstRow = visible.slice(0, 4);
  const secondRow = visible.slice(4);
  const hasSecondRow = secondRow.length > 0;

  const selectFilter = useCallback((next: FilterKey) => {
    setFilter(next);
    setEpoch((n) => n + 1);
  }, []);

  return (
    <div className={styles.pororonColumn}>
      <div className={styles.pororonRow}>
        {(
          [
            ["all", "すべて (8)"],
            ["cool", "寒色 (4)"],
            ["warm", "暖色 (4)"],
          ] as const
        ).map(([key, label]) => (
          <button
            className={
              filter === key ? styles.demoBtnPrimary : styles.demoBtnSecondary
            }
            key={key}
            onClick={() => selectFilter(key)}
            type="button"
          >
            {key === "all" ? <Funnel size={13} weight="bold" /> : null}
            {label}
          </button>
        ))}
      </div>
      <div className={styles.pororonMiniRows}>
        <div className={styles.pororonMiniGrid} key={`r1-${epoch}`}>
          {firstRow.map((item, idx) => (
            <div
              className={`${styles.pororonMiniGrain} ${
                epoch > 0 ? styles.pororonInItem : ""
              }`}
              key={item.id}
              style={{ ["--i484-i" as string]: idx }}
            >
              <span className={styles.pororonMiniCode}>{item.id}</span>
              <span>{item.title}</span>
            </div>
          ))}
        </div>
        <div
          className={`${styles.glideCollapse} ${
            hasSecondRow ? styles.glideCollapseOpen : ""
          }`}
        >
          <div className={styles.glideCollapseInner}>
            <div
              className={`${styles.pororonMiniGrid} ${styles.pororonMiniGridSecond}`}
              key={`r2-${epoch}`}
            >
              {FILTER_ITEMS.slice(4).map((item, idx) => (
                <div
                  className={`${styles.pororonMiniGrain} ${
                    epoch > 0 && hasSecondRow ? styles.pororonInItem : ""
                  }`}
                  key={item.id}
                  style={{ ["--i484-i" as string]: Math.min(idx + 4, 5) }}
                >
                  <span className={styles.pororonMiniCode}>{item.id}</span>
                  <span>{item.title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

const INITIAL_NOTIFS = [
  { id: "n1", title: "tokens.css をビルドしました" },
  { id: "n2", title: "MOBO Patched の差分を確認済み" },
  { id: "n3", title: "GitHub Pages デプロイ完了" },
] as const;

/** P-05: Notification stack clear — reverse cascade drop + locked button width & height */
export const PororonNotifClearDemo = memo(function PororonNotifClearDemoImpl({
  scale,
}: DemoProps) {
  const [items, setItems] =
    useState<readonly { id: string; title: string }[]>(INITIAL_NOTIFS);
  const [clearing, setClearing] = useState(false);
  const [epoch, setEpoch] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    },
    []
  );

  const clearAll = useCallback(() => {
    if (items.length === 0 || clearing) {
      return;
    }
    setClearing(true);
    const totalMs = Math.round(
      (160 + Math.min(items.length - 1, 5) * 28) * scale
    );
    timerRef.current = window.setTimeout(() => {
      setItems([]);
      setClearing(false);
    }, totalMs);
  }, [clearing, items.length, scale]);

  const restore = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setClearing(false);
    setItems(INITIAL_NOTIFS);
    setEpoch((n) => n + 1);
  }, []);

  const hasItems = items.length > 0;

  return (
    <div className={styles.pororonColumn}>
      <button
        className={hasItems ? styles.demoBtnPrimary : styles.demoBtnSecondary}
        disabled={clearing}
        onClick={hasItems ? clearAll : restore}
        type="button"
      >
        <Bell size={14} weight="bold" />
        <StableLabel
          active={hasItems ? "すべて既読にして払う" : "通知を戻す"}
          candidates={["すべて既読にして払う", "通知を戻す"]}
        />
      </button>
      <div className={styles.pororonNotifList} key={epoch}>
        {items.length === 0 ? (
          <span className={styles.pororonEmpty}>未読の通知はありません</span>
        ) : (
          items.map((item, idx) => {
            let animClass: string | undefined;
            if (clearing) {
              animClass = styles.pororonDropItem;
            } else if (epoch > 0) {
              animClass = styles.pororonInItem;
            }
            return (
              <div
                className={`${styles.pororonNotifCard} ${animClass ?? ""}`}
                key={item.id}
                style={{
                  ["--i484-i" as string]: clearing
                    ? items.length - 1 - idx
                    : idx,
                }}
              >
                <span className={styles.pororonNotifDot} />
                <span>{item.title}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
});

const STEPS = ["設計", "トークン", "検証", "公開"] as const;

/** P-06: Stepper cascade complete — locked button width, dots light up in ポロロン then きゅぽんっ */
export const PororonStepCascadeDemo = memo(function PororonStepCascadeDemoImpl(
  _props: DemoProps
) {
  const [activeCount, setActiveCount] = useState(1);
  const [epoch, setEpoch] = useState(0);

  const completeAll = useCallback(() => {
    setActiveCount((prev) => (prev >= STEPS.length ? 1 : STEPS.length));
    setEpoch((n) => n + 1);
  }, []);

  const isAllDone = activeCount >= STEPS.length;

  return (
    <div className={styles.pororonColumn}>
      <div className={styles.pororonStepRow} key={epoch}>
        {STEPS.map((label, idx) => {
          const done = idx < activeCount;
          const isFinal = done && idx === activeCount - 1 && activeCount > 1;
          return (
            <button
              className={`${styles.pororonStepPill} ${
                done ? styles.pororonStepDone : ""
              } ${isFinal ? styles.pororonStepLead : ""}`}
              key={label}
              onClick={() => {
                setActiveCount(idx + 1);
                setEpoch((n) => n + 1);
              }}
              style={{ ["--i484-i" as string]: idx }}
              type="button"
            >
              <span className={styles.pororonStepIcon}>
                {done ? <Check size={11} weight="bold" /> : idx + 1}
              </span>
              <span>{label}</span>
            </button>
          );
        })}
      </div>
      <button
        className={styles.demoBtnPrimary}
        onClick={completeAll}
        type="button"
      >
        <Sparkle size={14} weight="bold" />
        <StableLabel
          active={isAllDone ? "1番目へ戻す" : "最後まで一気に完了"}
          candidates={["最後まで一気に完了", "1番目へ戻す"]}
        />
      </button>
    </div>
  );
});
