import {
  Check,
  PaperPlaneTilt,
  SealCheck,
  Sparkle,
  Trash,
  X,
} from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Button } from "../../src/index.ts";
import styles from "../motion-catalog.module.css";

/* M-01: Submit Success Morph (むにっ -> すーっ -> きゅぽんっ) */
export function SubmitSuccessMorphDemo({ scale }: { scale: number }) {
  const [phase, setPhase] = useState<"idle" | "loading" | "done">("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    },
    []
  );

  function trigger() {
    if (phase === "loading") {
      return;
    }
    if (phase === "done") {
      setPhase("idle");
      return;
    }
    setPhase("loading");
    timerRef.current = window.setTimeout(
      () => {
        setPhase("done");
      },
      Math.round(900 / scale)
    );
  }

  return (
    <motion.div
      className={styles.tapShell}
      transition={{
        type: "spring",
        visualDuration: 0.22 / scale,
        bounce: 0.16,
      }}
      whileTap={{ scale: 0.96 }}
    >
      <motion.button
        className={
          phase === "done"
            ? `${styles.morphBtn} ${styles.morphBtnDone}`
            : styles.morphBtn
        }
        layout
        onClick={trigger}
        transition={{
          layout: {
            type: "spring",
            visualDuration: 0.28 / scale,
            bounce: 0.12,
          },
        }}
        type="button"
      >
        <AnimatePresence initial={false} mode="wait">
          {phase === "idle" ? (
            <motion.span
              animate={{ opacity: 1, scale: 1 }}
              className={styles.morphInner}
              exit={{ opacity: 0, scale: 0.92 }}
              initial={{ opacity: 0, scale: 0.92 }}
              key="idle"
              transition={{ duration: 0.12 / scale, ease: [0.2, 0.9, 0.3, 1] }}
            >
              <PaperPlaneTilt size={15} weight="bold" />
              保存して確認
            </motion.span>
          ) : null}
          {phase === "loading" ? (
            <motion.span
              animate={{ opacity: 1, scale: 1 }}
              className={styles.morphDotWrap}
              exit={{ opacity: 0, scale: 0.8 }}
              initial={{ opacity: 0, scale: 0.8 }}
              key="loading"
              transition={{ duration: 0.12 / scale, ease: [0.2, 0.9, 0.3, 1] }}
            >
              <span className={styles.ringSpinner} />
            </motion.span>
          ) : null}
          {phase === "done" ? (
            <motion.span
              animate={{ opacity: 1, scale: 1 }}
              className={styles.morphInner}
              exit={{ opacity: 0, scale: 0.9 }}
              initial={{ opacity: 0, scale: 0.82 }}
              key="done"
              transition={{
                type: "spring",
                visualDuration: 0.24 / scale,
                bounce: 0.26,
              }}
            >
              <svg
                aria-hidden="true"
                className={styles.checkSvg}
                fill="none"
                height="15"
                viewBox="0 0 16 16"
                width="15"
              >
                <motion.path
                  animate={{ pathLength: 1 }}
                  d="M3 8.5L6.5 12L13 4.5"
                  initial={{ pathLength: 0 }}
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.4"
                  transition={{
                    duration: 0.24 / scale,
                    delay: 0.05 / scale,
                    ease: [0.2, 0.9, 0.3, 1],
                  }}
                />
              </svg>
              保存しました
            </motion.span>
          ) : null}
        </AnimatePresence>
      </motion.button>
    </motion.div>
  );
}

/* M-02: One Shape, Never Cut (むにっ -> すーっ -> ぷるん) */
export function OneShapeNeverCutDemo({ scale }: { scale: number }) {
  const [step, setStep] = useState<"idle" | "saving" | "saved">("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    },
    []
  );

  function trigger() {
    if (step === "saving") {
      return;
    }
    if (step === "saved") {
      setStep("idle");
      return;
    }
    setStep("saving");
    timerRef.current = window.setTimeout(
      () => {
        setStep("saved");
      },
      Math.round(1000 / scale)
    );
  }

  return (
    <motion.div
      className={
        step === "saved"
          ? `${styles.oneShape} ${styles.oneShapeSaved}`
          : styles.oneShape
      }
      layout
      transition={{
        layout: {
          type: "spring",
          visualDuration: 0.3 / scale,
          bounce: 0.1,
        },
      }}
    >
      <button className={styles.oneShapeBtn} onClick={trigger} type="button">
        <span className={styles.oneShapeTop}>
          <motion.span
            animate={{ scale: 1 }}
            className={
              step === "saved"
                ? `${styles.oneShapeDot} ${styles.oneShapeDotDone}`
                : styles.oneShapeDot
            }
            initial={false}
            key={step === "saved" ? "saved-dot" : "idle-dot"}
            transition={{
              type: "spring",
              visualDuration: 0.24 / scale,
              bounce: 0.28,
            }}
          >
            {step === "saved" ? (
              <Check size={12} weight="bold" />
            ) : (
              <Sparkle size={12} weight="bold" />
            )}
          </motion.span>
          <span className={styles.oneShapeLabel}>
            {step === "idle" ? "変更を保存" : null}
            {step === "saving" ? "同期しています..." : null}
            {step === "saved" ? "同期完了 · v0.2" : null}
          </span>
        </span>
        {step === "saving" ? (
          <motion.span
            animate={{ scaleX: 1 }}
            className={styles.oneShapeBar}
            initial={{ scaleX: 0 }}
            transition={{
              duration: 0.95 / scale,
              ease: [0.22, 1, 0.36, 1],
            }}
          />
        ) : null}
      </button>
    </motion.div>
  );
}

/* M-03: Cork Save (むにっ -> きゅぽんっ) */
export function KyuponSaveDemo({ scale }: { scale: number }) {
  const [done, setDone] = useState(false);

  return (
    <motion.button
      animate={{ scale: 1 }}
      className={
        done
          ? `${styles.kyuponSaveBtn} ${styles.kyuponSaveBtnDone}`
          : styles.kyuponSaveBtn
      }
      onClick={() => setDone((v) => !v)}
      transition={{
        type: "spring",
        visualDuration: 0.24 / scale,
        bounce: 0.28,
      }}
      type="button"
      whileTap={{ scale: 0.9 }}
    >
      <AnimatePresence initial={false} mode="wait">
        <motion.span
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className={styles.morphInner}
          exit={{ opacity: 0, scale: 0.84, y: 3 }}
          initial={{ opacity: 0, scale: 0.78, y: -3 }}
          key={done ? "done" : "idle"}
          transition={{
            type: "spring",
            visualDuration: 0.22 / scale,
            bounce: 0.26,
          }}
        >
          {done ? (
            <>
              <Check size={15} weight="bold" />
              保存完了
            </>
          ) : (
            <>
              <Sparkle size={15} weight="bold" />
              保存する
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

/* M-04: Optimistic Update (すーっ -> ぷるん) */
export function OptimisticUpdateDemo({ scale }: { scale: number }) {
  const [state, setState] = useState<"idle" | "pending" | "confirmed">("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    },
    []
  );

  function trigger() {
    if (state === "pending") {
      return;
    }
    if (state === "confirmed") {
      setState("idle");
      return;
    }
    setState("pending");
    timerRef.current = window.setTimeout(
      () => {
        setState("confirmed");
      },
      Math.round(750 / scale)
    );
  }

  let chipClass = styles.optChip;
  if (state === "confirmed") {
    chipClass = `${styles.optChip} ${styles.optChipDone}`;
  } else if (state === "pending") {
    chipClass = `${styles.optChip} ${styles.optChipPending}`;
  }

  return (
    <div className={styles.optimisticRow}>
      <div className={styles.optimisticItem}>
        <span className={styles.optimisticTitle}>粒トークン v0.2</span>
        <AnimatePresence initial={false} mode="wait">
          <motion.span
            animate={{ opacity: 1, scale: 1 }}
            className={chipClass}
            exit={{ opacity: 0, scale: 0.88 }}
            initial={{ opacity: 0, scale: 0.82 }}
            key={state}
            transition={{
              type: "spring",
              visualDuration: 0.22 / scale,
              bounce: 0.2,
            }}
          >
            {state === "idle" ? "DRAFT" : null}
            {state === "pending" ? "PENDING..." : null}
            {state === "confirmed" ? "CONFIRMED" : null}
          </motion.span>
        </AnimatePresence>
      </div>
      <Button onClick={trigger} size="sm" variant="primary">
        {state === "confirmed" ? "戻す" : "即反映"}
      </Button>
    </div>
  );
}

/* M-05: Two-Step Split Confirm (むにっ -> ぷるん) */
export function TwoStepConfirmDemo({ scale }: { scale: number }) {
  const [mode, setMode] = useState<"idle" | "confirm" | "deleted">("idle");

  return (
    <div className={styles.splitConfirmWrap}>
      <AnimatePresence initial={false} mode="wait">
        {mode === "idle" ? (
          <motion.button
            animate={{ opacity: 1, scale: 1 }}
            className={styles.grainBtn}
            exit={{ opacity: 0, scale: 0.92 }}
            initial={{ opacity: 0, scale: 0.92 }}
            key="idle"
            onClick={() => setMode("confirm")}
            transition={{
              type: "spring",
              visualDuration: 0.22 / scale,
              bounce: 0.14,
            }}
            type="button"
            whileTap={{ scale: 0.96 }}
          >
            <Trash size={14} weight="bold" />
            項目を削除
          </motion.button>
        ) : null}
        {mode === "confirm" ? (
          <motion.div
            animate={{ opacity: 1, scale: 1 }}
            className={styles.splitConfirmPair}
            exit={{ opacity: 0, scale: 0.92 }}
            initial={{ opacity: 0, scale: 0.88 }}
            key="confirm"
            transition={{
              type: "spring",
              visualDuration: 0.24 / scale,
              bounce: 0.18,
            }}
          >
            <motion.button
              className={styles.dangerMiniBtn}
              onClick={() => setMode("deleted")}
              type="button"
              whileTap={{ scale: 0.96 }}
            >
              本当に削除
            </motion.button>
            <motion.button
              aria-label="キャンセル"
              className={styles.cancelMiniBtn}
              onClick={() => setMode("idle")}
              type="button"
              whileTap={{ scale: 0.94 }}
            >
              <X size={14} weight="bold" />
            </motion.button>
          </motion.div>
        ) : null}
        {mode === "deleted" ? (
          <motion.button
            animate={{ opacity: 1, scale: 1 }}
            className={styles.grainBtn}
            exit={{ opacity: 0, scale: 0.92 }}
            initial={{ opacity: 0, scale: 0.88 }}
            key="deleted"
            onClick={() => setMode("idle")}
            transition={{
              type: "spring",
              visualDuration: 0.24 / scale,
              bounce: 0.16,
            }}
            type="button"
            whileTap={{ scale: 0.96 }}
          >
            削除しました（戻す）
          </motion.button>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/* M-06: Stamp Landing (むにっ -> きゅぽんっ) */
export function StampLandingDemo({ scale }: { scale: number }) {
  const [stamped, setStamped] = useState(false);

  return (
    <motion.button
      className={styles.stampCard}
      onClick={() => setStamped((v) => !v)}
      transition={{
        type: "spring",
        visualDuration: 0.22 / scale,
        bounce: 0.14,
      }}
      type="button"
      whileTap={{ scale: 0.97 }}
    >
      <span className={styles.stampLabel}>承認メモ #14</span>
      <AnimatePresence mode="wait">
        {stamped ? (
          <motion.span
            animate={{ opacity: 1, scale: 1, rotate: -6 }}
            aria-label="完了"
            className={styles.stampSeal}
            exit={{ opacity: 0, scale: 0.7 }}
            initial={{ opacity: 0, scale: 1.48, rotate: -14 }}
            key="seal"
            transition={{
              type: "spring",
              visualDuration: 0.24 / scale,
              bounce: 0.28,
            }}
          >
            <SealCheck size={16} weight="bold" />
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
            押して確認
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

/* M-07: Two-Beat Save (すーっ -> きゅぽんっ) */
export function TwoBeatSaveDemo({ scale }: { scale: number }) {
  const [saved, setSaved] = useState(false);

  return (
    <motion.button
      className={
        saved
          ? `${styles.twoBeatBox} ${styles.twoBeatBoxDone}`
          : styles.twoBeatBox
      }
      onClick={() => setSaved((v) => !v)}
      transition={{
        type: "spring",
        visualDuration: 0.22 / scale,
        bounce: 0.14,
      }}
      type="button"
      whileTap={{ scale: 0.98 }}
    >
      <motion.span
        animate={{ x: saved ? 2 : 0 }}
        className={styles.twoBeatText}
        transition={{
          type: "spring",
          visualDuration: 0.24 / scale,
          bounce: 0,
        }}
      >
        {saved ? "下書きを保存済み" : "2拍子で保存する"}
      </motion.span>
      <motion.span
        animate={{
          scale: saved ? 1 : 0.76,
          opacity: saved ? 1 : 0.4,
        }}
        className={
          saved
            ? `${styles.twoBeatBadge} ${styles.twoBeatBadgeDone}`
            : styles.twoBeatBadge
        }
        transition={{
          type: "spring",
          visualDuration: 0.24 / scale,
          bounce: 0.28,
          delay: saved ? 0.06 / scale : 0,
        }}
      >
        <Check size={12} weight="bold" />
      </motion.span>
    </motion.button>
  );
}
