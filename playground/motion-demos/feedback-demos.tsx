import {
  Bell,
  Check,
  PushPin,
  Sparkle,
  WarningCircle,
} from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Button } from "../../src/index.ts";
import styles from "../motion-catalog.module.css";

/* Dynamic Island Status Pill (むにっ -> すーっ + ぷるん) */
export function DynamicIslandDemo({ scale }: { scale: number }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.button
      className={styles.islandPill}
      layout
      onClick={() => setExpanded((v) => !v)}
      transition={{
        layout: {
          type: "spring",
          visualDuration: 0.28 / scale,
          bounce: 0.12,
        },
      }}
      type="button"
    >
      <span className={styles.islandDot} />
      <motion.span className={styles.islandLabel} layout="position">
        {expanded ? "同期完了 · 4件の粒を更新しました" : "待機中 · クリック"}
      </motion.span>
    </motion.button>
  );
}

/* Number Ticker / Odometer (すーっ + ぷるん) */
export function NumberTickerDemo({ scale }: { scale: number }) {
  const [count, setCount] = useState(128);
  const raw = String(count);
  const slots = raw.split("").map((digit, i) => ({
    digit,
    place: 10 ** (raw.length - 1 - i),
  }));

  return (
    <div className={styles.tickerWrap}>
      <div className={styles.tickerDisplay}>
        {slots.map(({ digit, place }) => (
          <span className={styles.tickerSlot} key={`place-${place}`}>
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                animate={{ y: 0, opacity: 1 }}
                className={styles.tickerDigit}
                exit={{ y: -16, opacity: 0 }}
                initial={{ y: 16, opacity: 0 }}
                key={digit}
                transition={{
                  type: "spring",
                  visualDuration: 0.24 / scale,
                  bounce: 0.14,
                }}
              >
                {digit}
              </motion.span>
            </AnimatePresence>
          </span>
        ))}
      </div>
      <Button
        onClick={() => setCount((c) => c + 17)}
        size="sm"
        variant="secondary"
      >
        +17
      </Button>
    </div>
  );
}

/* Error Shake & Badge Pop (ぷるん / きゅぽんっ) */
export function ShakeAndBadgeDemo({ scale }: { scale: number }) {
  const [shakeKey, setShakeKey] = useState(0);
  const [badgeCount, setBadgeCount] = useState(3);

  return (
    <div className={styles.emphasisRow}>
      <motion.button
        animate={shakeKey > 0 ? { x: [0, -6, 5, -3, 2, 0] } : { x: 0 }}
        className={
          shakeKey > 0
            ? `${styles.shakeBtn} ${styles.shakeBtnError}`
            : styles.shakeBtn
        }
        key={shakeKey}
        onClick={() => setShakeKey((k) => k + 1)}
        transition={{ duration: 0.32 / scale, ease: "easeInOut" }}
        type="button"
      >
        <WarningCircle size={15} weight="bold" />
        エラー振動
      </motion.button>

      <motion.button
        className={styles.badgeHostBtn}
        onClick={() => setBadgeCount((c) => c + 1)}
        type="button"
        whileTap={{ scale: 0.96 }}
      >
        <Bell size={15} weight="bold" />
        <span>通知</span>
        <motion.span
          animate={{ scale: 1 }}
          className={styles.popBadge}
          initial={{ scale: 0.6 }}
          key={badgeCount}
          transition={{
            type: "spring",
            visualDuration: 0.22 / scale,
            bounce: 0.3,
          }}
        >
          {badgeCount}
        </motion.span>
      </motion.button>
    </div>
  );
}

/* Pin Pop-in (むにっ -> きゅぽんっ) */
export function KyuponPinDemo({ scale }: { scale: number }) {
  const [pinned, setPinned] = useState(false);

  return (
    <motion.button
      className={styles.stampCard}
      onClick={() => setPinned((v) => !v)}
      transition={{
        type: "spring",
        visualDuration: 0.22 / scale,
        bounce: 0.14,
      }}
      type="button"
      whileTap={{ scale: 0.97 }}
    >
      <span className={styles.stampLabel}>ピン留めカード</span>
      <AnimatePresence mode="wait">
        {pinned ? (
          <motion.span
            animate={{ opacity: 1, scale: 1, y: 0 }}
            aria-label="ピン留め済み"
            className={styles.stampSeal}
            exit={{ opacity: 0, scale: 0.55 }}
            initial={{ opacity: 0, scale: 0.45, y: 4 }}
            key="pin"
            transition={{
              type: "spring",
              visualDuration: 0.24 / scale,
              bounce: 0.32,
            }}
          >
            <PushPin size={15} weight="fill" />
          </motion.span>
        ) : (
          <motion.span
            animate={{ opacity: 1 }}
            className={styles.stampHint}
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            key="hint"
            transition={{ duration: 0.1 / scale }}
          >
            タップで留める
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

/* Mini Toast Stack (すーっ + ぷるん) */
export function MiniToastStackDemo({ scale }: { scale: number }) {
  const [items, setItems] = useState([{ id: 1, text: "保存しました #1" }]);
  const [seq, setSeq] = useState(2);

  function pushToast() {
    setItems((prev) => [
      ...prev.slice(-1),
      { id: seq, text: `保存しました #${seq}` },
    ]);
    setSeq((n) => n + 1);
  }

  return (
    <div className={styles.miniToastWrap}>
      <div className={styles.miniToastList}>
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((item) => (
            <motion.div
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={styles.miniToastItem}
              exit={{ opacity: 0, y: -8, scale: 0.94 }}
              initial={{ opacity: 0, y: 12, scale: 0.94 }}
              key={item.id}
              layout
              transition={{
                type: "spring",
                visualDuration: 0.24 / scale,
                bounce: 0.14,
              }}
            >
              <span className={styles.miniToastCheck}>
                <Check size={10} weight="bold" />
              </span>
              <span>{item.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <Button onClick={pushToast} size="sm" variant="soft">
        通知を積む
      </Button>
    </div>
  );
}

/* Step Progress Dots (ぷるん) */
const STEP_IDS = [0, 1, 2, 3] as const;

export function StepDotsDemo({ scale }: { scale: number }) {
  const [step, setStep] = useState(1);

  return (
    <div className={styles.stepWrap}>
      <div className={styles.stepDots}>
        {STEP_IDS.map((idx) => {
          const isCurrent = idx === step;
          const isPast = idx < step;
          return (
            <motion.button
              animate={{
                width: isCurrent ? 28 : 12,
              }}
              aria-label={`ステップ ${idx + 1}`}
              className={
                isCurrent || isPast
                  ? `${styles.stepDot} ${styles.stepDotActive}`
                  : styles.stepDot
              }
              key={idx}
              onClick={() => setStep(idx)}
              transition={{
                type: "spring",
                visualDuration: 0.24 / scale,
                bounce: 0.18,
              }}
              type="button"
            />
          );
        })}
      </div>
      <Button
        onClick={() => setStep((s) => (s + 1) % STEP_IDS.length)}
        size="sm"
        variant="secondary"
      >
        次へ ({step + 1}/4)
      </Button>
    </div>
  );
}

/* Skeleton -> Grain Resolve (すーっ) */
export function SkeletonResolveDemo({ scale }: { scale: number }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <button
      className={styles.resolveBtn}
      onClick={() => setLoaded((v) => !v)}
      type="button"
    >
      <AnimatePresence initial={false} mode="wait">
        {loaded ? (
          <motion.div
            animate={{ opacity: 1, scale: 1 }}
            className={styles.resolveLoaded}
            exit={{ opacity: 0, scale: 0.98 }}
            initial={{ opacity: 0, scale: 0.98 }}
            key="loaded"
            transition={{
              type: "spring",
              visualDuration: 0.24 / scale,
              bounce: 0.08,
            }}
          >
            <span className={styles.resolveIcon}>
              <Sparkle size={14} weight="bold" />
            </span>
            <div className={styles.resolveText}>
              <span className={styles.liftTitle}>実粒の読み込み完了</span>
              <span className={styles.liftSub}>クリックでスケルトンへ戻す</span>
            </div>
          </motion.div>
        ) : (
          <motion.div
            animate={{ opacity: 1 }}
            className={styles.resolveSkeleton}
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            key="skel"
            transition={{ duration: 0.14 / scale }}
          >
            <span className={styles.skelAvatar} />
            <div className={styles.skelLines}>
              <span className={styles.skelLineLong} />
              <span className={styles.skelLineShort} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </button>
  );
}
