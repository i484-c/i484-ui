import {
  Check,
  Copy,
  Heart,
  Lock,
  LockOpen,
  Minus,
  Plus,
  X,
} from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import styles from "../motion-catalog.module.css";

/* M-08: Split-Edge Pill (すーっ + ぷるん) */
export function SplitEdgePillDemo({ scale }: { scale: number }) {
  const tabs = ["シロップ", "粒", "ウェル", "浮遊"] as const;
  const [active, setActive] = useState<number>(0);

  return (
    <div className={styles.splitTrack} role="tablist">
      {tabs.map((label, idx) => {
        const isActive = idx === active;
        return (
          <button
            aria-selected={isActive}
            className={
              isActive
                ? `${styles.splitTab} ${styles.splitTabActive}`
                : styles.splitTab
            }
            key={label}
            onClick={() => setActive(idx)}
            role="tab"
            type="button"
          >
            {isActive ? (
              <motion.span
                aria-hidden="true"
                className={styles.splitPill}
                layoutId="motion-catalog-split-pill"
                transition={{
                  type: "spring",
                  visualDuration: 0.26 / scale,
                  bounce: 0.16,
                }}
              />
            ) : null}
            <span className={styles.splitTabText}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* M-09: Springy Switch (むにっ -> ぷるん) — no setTimeout stutter */
export function SpringySwitchDemo({ scale }: { scale: number }) {
  const [on, setOn] = useState(true);

  return (
    <motion.button
      aria-checked={on}
      className={
        on
          ? `${styles.switchTrack} ${styles.switchTrackOn}`
          : styles.switchTrack
      }
      onClick={() => setOn((prev) => !prev)}
      role="switch"
      type="button"
      whileTap="pressed"
    >
      <motion.span
        className={styles.switchThumb}
        layout
        transition={{
          type: "spring",
          visualDuration: 0.24 / scale,
          bounce: 0.2,
        }}
        variants={{
          pressed: { scaleX: 1.24, scaleY: 0.92 },
        }}
      />
    </motion.button>
  );
}

/* M-10: Checkbox Stroke (むにっ -> きゅぽんっ) */
export function CheckboxStrokeDemo({ scale }: { scale: number }) {
  const [checked, setChecked] = useState(true);

  return (
    <motion.button
      aria-pressed={checked}
      className={styles.checkRow}
      onClick={() => setChecked((v) => !v)}
      transition={{
        type: "spring",
        visualDuration: 0.22 / scale,
        bounce: 0.18,
      }}
      type="button"
      whileTap={{ scale: 0.96 }}
    >
      <motion.span
        animate={{ scale: 1 }}
        className={
          checked
            ? `${styles.checkBox} ${styles.checkBoxChecked}`
            : styles.checkBox
        }
        initial={false}
        key={checked ? "checked" : "unchecked"}
        transition={{
          type: "spring",
          visualDuration: 0.22 / scale,
          bounce: 0.26,
        }}
      >
        <svg
          aria-hidden="true"
          fill="none"
          height="14"
          viewBox="0 0 16 16"
          width="14"
        >
          <motion.path
            animate={{
              pathLength: checked ? 1 : 0,
              opacity: checked ? 1 : 0,
            }}
            d="M3 8.5L6.5 12L13 4.5"
            initial={false}
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.4"
            transition={{
              pathLength: {
                duration: 0.22 / scale,
                delay: checked ? 0.04 / scale : 0,
                ease: [0.2, 0.9, 0.3, 1],
              },
              opacity: { duration: 0.08 / scale },
            }}
          />
        </svg>
      </motion.span>
      <span className={styles.checkLabel}>
        {checked ? "チェック済み（一筆書き）" : "クリックして確認"}
      </span>
    </motion.button>
  );
}

/* M-11: Favorite Cork (むにっ -> きゅぽんっ) */
const SPARK_OFFSETS = [
  { id: "nw", x: -42, y: -22 },
  { id: "ne", x: 42, y: -22 },
  { id: "sw", x: -42, y: 22 },
  { id: "se", x: 42, y: 22 },
] as const;

export function KyuponFavoriteDemo({ scale }: { scale: number }) {
  const [liked, setLiked] = useState(false);

  return (
    <div className={styles.kyuponStage}>
      <motion.button
        animate={{ scale: 1 }}
        aria-pressed={liked}
        className={
          liked
            ? `${styles.kyuponBtn} ${styles.kyuponBtnActive}`
            : styles.kyuponBtn
        }
        onClick={() => setLiked((v) => !v)}
        transition={{
          type: "spring",
          visualDuration: 0.24 / scale,
          bounce: 0.3,
        }}
        type="button"
        whileTap={{ scale: 0.88 }}
      >
        <motion.span
          animate={{ scale: 1 }}
          className={styles.iconSwapGlyph}
          initial={liked ? { scale: 0.55 } : false}
          key={liked ? "liked" : "idle"}
          style={{ color: "currentColor" }}
          transition={{
            type: "spring",
            visualDuration: 0.24 / scale,
            bounce: 0.32,
          }}
        >
          <Heart size={16} weight={liked ? "fill" : "bold"} />
        </motion.span>
        <span>{liked ? "お気に入り済" : "お気に入り"}</span>
      </motion.button>
      <AnimatePresence>
        {liked
          ? SPARK_OFFSETS.map((spark) => (
              <motion.span
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0.4, 1, 0.4],
                  x: spark.x,
                  y: spark.y,
                }}
                aria-hidden="true"
                className={styles.kyuponSpark}
                initial={{ opacity: 0, scale: 0.3, x: 0, y: 0 }}
                key={spark.id}
                transition={{
                  duration: 0.34 / scale,
                  ease: [0.2, 0.9, 0.3, 1],
                }}
              />
            ))
          : null}
      </AnimatePresence>
    </div>
  );
}

/* M-12: Unlock Pop (むにっ -> きゅぽんっ) */
export function KyuponUnlockDemo({ scale }: { scale: number }) {
  const [unlocked, setUnlocked] = useState(false);

  return (
    <motion.button
      animate={{ scale: 1, y: 0 }}
      className={
        unlocked
          ? `${styles.kyuponBtn} ${styles.kyuponBtnActive}`
          : styles.kyuponBtn
      }
      onClick={() => setUnlocked((v) => !v)}
      transition={{
        type: "spring",
        visualDuration: 0.24 / scale,
        bounce: 0.3,
      }}
      type="button"
      whileTap={{ scale: 0.9, y: 2 }}
    >
      <AnimatePresence initial={false} mode="wait">
        <motion.span
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className={styles.iconSwapGlyph}
          exit={{ opacity: 0, y: 4, scale: 0.7 }}
          initial={{ opacity: 0, y: -5, scale: 0.7 }}
          key={unlocked ? "open" : "lock"}
          style={{ color: "currentColor" }}
          transition={{
            type: "spring",
            visualDuration: 0.22 / scale,
            bounce: 0.28,
          }}
        >
          {unlocked ? (
            <LockOpen size={16} weight="bold" />
          ) : (
            <Lock size={16} weight="bold" />
          )}
        </motion.span>
      </AnimatePresence>
      <span>{unlocked ? "ロック解除" : "ロック中"}</span>
    </motion.button>
  );
}

/* M-13: Icon Swap (むにっ -> きゅぽんっ) */
export function IconSwapDemo({ scale }: { scale: number }) {
  const [copied, setCopied] = useState(false);

  return (
    <motion.button
      className={styles.iconSwapBtn}
      onClick={() => setCopied((v) => !v)}
      transition={{
        type: "spring",
        visualDuration: 0.22 / scale,
        bounce: 0.18,
      }}
      type="button"
      whileTap={{ scale: 0.94 }}
    >
      <AnimatePresence initial={false} mode="wait">
        <motion.span
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          className={styles.iconSwapGlyph}
          exit={{ opacity: 0, scale: 0.6, rotate: -14 }}
          initial={{ opacity: 0, scale: 0.6, rotate: 14 }}
          key={copied ? "check" : "copy"}
          transition={{
            type: "spring",
            visualDuration: 0.22 / scale,
            bounce: 0.24,
          }}
        >
          {copied ? (
            <Check size={16} weight="bold" />
          ) : (
            <Copy size={16} weight="bold" />
          )}
        </motion.span>
      </AnimatePresence>
      <span>{copied ? "コピー済" : "コピー"}</span>
    </motion.button>
  );
}

/* M-14: Multi-Chip Tag Toggle (むにっ -> すーっ + ぷるん) */
const CHIP_OPTIONS = ["角丸", "弾力", "1px線"] as const;

export function MultiChipDemo({ scale }: { scale: number }) {
  const [selected, setSelected] = useState<string[]>(["角丸", "弾力"]);

  function toggle(tag: string) {
    setSelected((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  }

  return (
    <div className={styles.chipRow}>
      {CHIP_OPTIONS.map((tag) => {
        const active = selected.includes(tag);
        return (
          <motion.div
            key={tag}
            layout
            transition={{
              layout: {
                type: "spring",
                visualDuration: 0.24 / scale,
                bounce: 0.12,
              },
            }}
          >
            <motion.button
              aria-pressed={active}
              className={
                active
                  ? `${styles.tagChip} ${styles.tagChipActive}`
                  : styles.tagChip
              }
              onClick={() => toggle(tag)}
              transition={{
                type: "spring",
                visualDuration: 0.2 / scale,
                bounce: 0.16,
              }}
              type="button"
              whileTap={{ scale: 0.95 }}
            >
              <AnimatePresence initial={false}>
                {active ? (
                  <motion.span
                    animate={{ opacity: 1, scale: 1, width: 14 }}
                    className={styles.tagChipIcon}
                    exit={{ opacity: 0, scale: 0.6, width: 0 }}
                    initial={{ opacity: 0, scale: 0.6, width: 0 }}
                    transition={{
                      type: "spring",
                      visualDuration: 0.22 / scale,
                      bounce: 0.2,
                    }}
                  >
                    <Check size={12} weight="bold" />
                  </motion.span>
                ) : null}
              </AnimatePresence>
              <span>{tag}</span>
            </motion.button>
          </motion.div>
        );
      })}
    </div>
  );
}

/* M-15: Directional Stepper Grain (むにっ -> ぷるん) */
export function StepperGrainDemo({ scale }: { scale: number }) {
  const [value, setValue] = useState(12);
  const [dir, setDir] = useState<1 | -1>(1);

  function step(delta: 1 | -1) {
    setDir(delta);
    setValue((v) => Math.max(0, Math.min(99, v + delta)));
  }

  return (
    <div className={styles.stepperBox}>
      <motion.button
        aria-label="減らす"
        className={styles.stepperBtn}
        onClick={() => step(-1)}
        type="button"
        whileTap={{ scale: 0.92 }}
      >
        <Minus size={14} weight="bold" />
      </motion.button>
      <div className={styles.stepperVal}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: dir > 0 ? -14 : 14, opacity: 0 }}
            initial={{ y: dir > 0 ? 14 : -14, opacity: 0 }}
            key={value}
            transition={{
              type: "spring",
              visualDuration: 0.22 / scale,
              bounce: 0.16,
            }}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <motion.button
        aria-label="増やす"
        className={styles.stepperBtn}
        onClick={() => step(1)}
        type="button"
        whileTap={{ scale: 0.92 }}
      >
        <Plus size={14} weight="bold" />
      </motion.button>
    </div>
  );
}

/* M-16: Focus Grain Input (ぷるん) */
export function FocusGrainInputDemo({ scale }: { scale: number }) {
  const [text, setText] = useState("ナタデココ");
  const [focused, setFocused] = useState(false);

  return (
    <div
      className={
        focused
          ? `${styles.focusInputWrap} ${styles.focusInputWrapActive}`
          : styles.focusInputWrap
      }
    >
      <motion.span
        animate={{
          scale: focused ? 1.15 : 0.85,
          opacity: focused ? 1 : 0.4,
        }}
        className={styles.focusDot}
        transition={{
          type: "spring",
          visualDuration: 0.22 / scale,
          bounce: 0.2,
        }}
      />
      <input
        aria-label="フォーカス粒デモ"
        className={styles.focusInput}
        onBlur={() => setFocused(false)}
        onChange={(e) => setText(e.target.value)}
        onFocus={() => setFocused(true)}
        placeholder="入力してみる..."
        type="text"
        value={text}
      />
      <AnimatePresence>
        {text.length > 0 ? (
          <motion.button
            animate={{ opacity: 1, scale: 1 }}
            aria-label="クリア"
            className={styles.focusClearBtn}
            exit={{ opacity: 0, scale: 0.6 }}
            initial={{ opacity: 0, scale: 0.6 }}
            onClick={() => setText("")}
            transition={{
              type: "spring",
              visualDuration: 0.18 / scale,
              bounce: 0.18,
            }}
            type="button"
          >
            <X size={12} weight="bold" />
          </motion.button>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
