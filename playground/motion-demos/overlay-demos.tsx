import {
  BookmarkSimple,
  CaretRight,
  Copy,
  DotsThree,
  Info,
  PencilSimple,
  Plus,
  ShareNetwork,
  Sparkle,
  X,
} from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import styles from "../motion-catalog.module.css";

/* M-21: Trigger-Origin Mini Popover */
export function OriginPopoverDemo({ scale }: { scale: number }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={styles.popoverAnchor}>
      <button
        aria-expanded={open}
        className={styles.grainBtn}
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        <DotsThree size={16} weight="bold" />
        起点からひらく
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className={styles.miniPopover}
            exit={{
              opacity: 0,
              scale: 0.92,
              y: -4,
              transition: { duration: 0.12 / scale },
            }}
            initial={{ opacity: 0, scale: 0.9, y: -6 }}
            transition={{
              type: "spring",
              visualDuration: 0.24 / scale,
              bounce: 0.16,
            }}
          >
            <span>編集・複製・共有</span>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/* M-22: Radial Mini Bloom */
const RADIAL_ITEMS = [
  { id: "edit", label: "編集", x: -46, y: -18, icon: PencilSimple },
  { id: "save", label: "保存", x: 0, y: -42, icon: BookmarkSimple },
  { id: "share", label: "共有", x: 46, y: -18, icon: ShareNetwork },
] as const;

export function RadialBloomDemo({ scale }: { scale: number }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={styles.radialWrap}>
      <AnimatePresence>
        {open
          ? RADIAL_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.button
                  animate={{ opacity: 1, x: item.x, y: item.y, scale: 1 }}
                  aria-label={item.label}
                  className={styles.radialNode}
                  exit={{ opacity: 0, x: 0, y: 0, scale: 0.5 }}
                  initial={{ opacity: 0, x: 0, y: 0, scale: 0.5 }}
                  key={item.id}
                  onClick={() => setOpen(false)}
                  transition={{
                    type: "spring",
                    visualDuration: 0.24 / scale,
                    bounce: 0.2,
                    delay: (idx * 0.035) / scale,
                  }}
                  type="button"
                >
                  <Icon size={14} weight="bold" />
                </motion.button>
              );
            })
          : null}
      </AnimatePresence>
      <motion.button
        animate={{ rotate: open ? 45 : 0 }}
        aria-label="アクションを展開"
        className={styles.radialTrigger}
        onClick={() => setOpen((v) => !v)}
        transition={{
          type: "spring",
          visualDuration: 0.22 / scale,
          bounce: 0.18,
        }}
        type="button"
        whileTap={{ scale: 0.94 }}
      >
        <Plus size={16} weight="bold" />
      </motion.button>
    </div>
  );
}

/* M-23: Snappy Tooltip (Exit Faster than Enter) */
export function SnappyTooltipDemo({ scale }: { scale: number }) {
  const [shown, setShown] = useState(false);

  return (
    <div className={styles.tooltipAnchor}>
      <AnimatePresence>
        {shown ? (
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={styles.miniTooltip}
            exit={{
              opacity: 0,
              y: 3,
              scale: 0.94,
              transition: { duration: 0.09 / scale },
            }}
            initial={{ opacity: 0, y: 5, scale: 0.94 }}
            role="tooltip"
            transition={{
              type: "spring",
              visualDuration: 0.2 / scale,
              bounce: 0.14,
            }}
          >
            退場だけ速く消えるヒント
          </motion.div>
        ) : null}
      </AnimatePresence>
      <button
        className={styles.grainBtn}
        onBlur={() => setShown(false)}
        onClick={() => setShown((v) => !v)}
        onFocus={() => setShown(true)}
        onPointerEnter={() => setShown(true)}
        onPointerLeave={() => setShown(false)}
        type="button"
      >
        <Info size={15} weight="bold" />
        乗せる・タップ
      </button>
    </div>
  );
}

/* M-24: Two-Stage Cascade Menu */
const MENU_ROWS = [
  { id: "m1", label: "粒を複製", icon: Copy },
  { id: "m2", label: "おすすめに固定", icon: Sparkle },
  { id: "m3", label: "リンクを共有", icon: ShareNetwork },
] as const;

export function CascadeMenuDemo({ scale }: { scale: number }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={styles.cascadeWrap}>
      <button
        className={styles.grainBtn}
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        {open ? "メニューを閉じる" : "段差メニューを開く"}
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={styles.cascadeMenu}
            exit={{
              opacity: 0,
              y: -4,
              scale: 0.96,
              transition: { duration: 0.1 / scale },
            }}
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{
              type: "spring",
              visualDuration: 0.22 / scale,
              bounce: 0.12,
            }}
          >
            {MENU_ROWS.map((row, idx) => {
              const Icon = row.icon;
              return (
                <motion.button
                  animate={{ opacity: 1, x: 0 }}
                  className={styles.cascadeRow}
                  initial={{ opacity: 0, x: -6 }}
                  key={row.id}
                  onClick={() => setOpen(false)}
                  transition={{
                    duration: 0.16 / scale,
                    delay: (idx * 0.035) / scale,
                    ease: [0.2, 0.9, 0.3, 1],
                  }}
                  type="button"
                >
                  <Icon size={13} weight="bold" />
                  <span>{row.label}</span>
                </motion.button>
              );
            })}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/* M-25: Mini Bottom Sheet Glide */
export function MiniSheetDemo({ scale }: { scale: number }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={styles.sheetViewport}>
      <motion.button
        animate={{ scale: open ? 0.95 : 1, opacity: open ? 0.5 : 1 }}
        className={styles.grainBtn}
        onClick={() => setOpen(true)}
        transition={{ duration: 0.22 / scale, ease: [0.2, 0.9, 0.3, 1] }}
        type="button"
      >
        シートを引き出す
      </motion.button>
      <AnimatePresence>
        {open ? (
          <motion.div
            animate={{ y: 0 }}
            className={styles.miniSheet}
            exit={{ y: "105%" }}
            initial={{ y: "105%" }}
            transition={{
              type: "spring",
              visualDuration: 0.28 / scale,
              bounce: 0,
            }}
          >
            <span className={styles.miniSheetTitle}>
              シート（バウンドなし）
            </span>
            <button
              aria-label="シートを閉じる"
              className={styles.addRemoveX}
              onClick={() => setOpen(false)}
              type="button"
            >
              <X size={13} weight="bold" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/* M-26: Expanding Breadcrumb Grains */
const CRUMBS = ["設計", "粒", "弾力"] as const;

export function BreadcrumbGrainDemo({ scale }: { scale: number }) {
  const [depth, setDepth] = useState(2);

  function advance() {
    setDepth((d) => (d >= CRUMBS.length ? 1 : d + 1));
  }

  return (
    <div className={styles.crumbWrap}>
      <div className={styles.crumbTrail}>
        <AnimatePresence initial={false} mode="popLayout">
          {CRUMBS.slice(0, depth).map((label, idx) => (
            <motion.span
              animate={{ opacity: 1, scale: 1, x: 0 }}
              className={styles.crumbItem}
              exit={{ opacity: 0, scale: 0.8, x: -6 }}
              initial={{ opacity: 0, scale: 0.8, x: -6 }}
              key={label}
              layout
              transition={{
                type: "spring",
                visualDuration: 0.24 / scale,
                bounce: 0.16,
              }}
            >
              {idx > 0 ? <CaretRight size={11} weight="bold" /> : null}
              <span className={styles.crumbPill}>{label}</span>
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
      <button className={styles.crumbStepBtn} onClick={advance} type="button">
        {depth >= CRUMBS.length ? "最初へ" : "+階層"}
      </button>
    </div>
  );
}
