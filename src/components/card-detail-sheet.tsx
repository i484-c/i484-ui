import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef } from "react";

import type { I484AccentId } from "../tokens/palette.ts";
import { cn } from "../utils/cn.ts";
import { useI484Direction, useI484T } from "./i18n.tsx";

import styles from "./card-detail-sheet.module.css";

export interface CardDetailSheetProps {
  /** Local pigment accent synchronized with the originating Card */
  accent?: I484AccentId;
  /** Left index cell content in the top P3 band (e.g. "01", "UI") */
  bandIndex?: ReactNode;
  /** Primary title shown in the top P3 band */
  bandLabel: ReactNode;
  /** Right-aligned metadata in the top P3 band (e.g. "01 / 06") */
  bandMeta?: ReactNode;
  children: ReactNode;
  /** Optional P3 spec footer content */
  footer?: ReactNode;
  /** Optional next-card handler (bound to ArrowRight when open) */
  onNext?: () => void;
  /** Open state change callback */
  onOpenChange: (open: boolean) => void;
  /** Optional previous-card handler (bound to ArrowLeft when open) */
  onPrev?: () => void;
  /** Controlled open state */
  open: boolean;
  /** Matches Card transitionId for View Transitions pull-out morph (i484-card-${transitionId}) */
  transitionId?: string;
}

const INPUT_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT"]);

export function CardDetailSheet({
  open,
  onOpenChange,
  transitionId,
  accent,
  bandIndex,
  bandLabel,
  bandMeta,
  onPrev,
  onNext,
  footer,
  children,
}: CardDetailSheetProps) {
  const t = useI484T();
  const dir = useI484Direction();
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  // Capture originating focus target on open and restore it cleanly on close (including Escape)
  useEffect(() => {
    if (open && !wasOpenRef.current) {
      const active = document.activeElement;
      returnFocusRef.current = active instanceof HTMLElement ? active : null;
    } else if (!open && wasOpenRef.current) {
      const target = returnFocusRef.current;
      if (target?.isConnected) {
        queueMicrotask(() => {
          target.focus();
        });
      }
      returnFocusRef.current = null;
    }
    wasOpenRef.current = open;
  }, [open]);

  // ArrowLeft / ArrowRight navigation while sheet is open
  useEffect(() => {
    if (!(open && (onPrev || onNext))) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (INPUT_TAGS.has(target.tagName) || target.isContentEditable)) {
        return;
      }
      if (event.key === "ArrowLeft" && onPrev) {
        event.preventDefault();
        onPrev();
      } else if (event.key === "ArrowRight" && onNext) {
        event.preventDefault();
        onNext();
      }
    }
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [open, onPrev, onNext]);

  const popupStyle: CSSProperties | undefined = transitionId
    ? ({
        viewTransitionName: `i484-card-${transitionId}`,
        viewTransitionClass: "i484-plate",
      } as CSSProperties)
    : undefined;

  return (
    <BaseDialog.Root onOpenChange={onOpenChange} open={open}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={styles.backdrop} data-i484-accent={accent} dir={dir} />
        <BaseDialog.Popup
          className={styles.sheet}
          data-i484-accent={accent}
          dir={dir}
          style={popupStyle}
        >
          <div className={cn(styles.band, bandIndex === undefined && styles.bandNoCell)}>
            {bandIndex === undefined ? null : (
              <span aria-hidden="true" className={styles.bandCell}>
                {bandIndex}
              </span>
            )}
            <div className={styles.bandMain}>
              <BaseDialog.Title className={styles.bandLabel}>{bandLabel}</BaseDialog.Title>
              <div className={styles.bandControls}>
                {bandMeta === undefined ? null : (
                  <span className={styles.bandMeta}>{bandMeta}</span>
                )}
                {onPrev || onNext ? (
                  <div className={styles.navGroup}>
                    <button
                      aria-label={`${t("previousCard", "前のカード")} (←)`}
                      className={styles.iconBtn}
                      disabled={!onPrev}
                      onClick={onPrev}
                      type="button"
                    >
                      <CaretLeft aria-hidden="true" size={16} weight="bold" />
                    </button>
                    <button
                      aria-label={`${t("nextCard", "次のカード")} (→)`}
                      className={styles.iconBtn}
                      disabled={!onNext}
                      onClick={onNext}
                      type="button"
                    >
                      <CaretRight aria-hidden="true" size={16} weight="bold" />
                    </button>
                  </div>
                ) : null}
                <BaseDialog.Close
                  render={
                    <button
                      aria-label={`${t("close", "閉じる")} (Esc)`}
                      className={styles.iconBtn}
                      type="button"
                    >
                      <X aria-hidden="true" size={16} weight="bold" />
                    </button>
                  }
                />
              </div>
            </div>
          </div>

          <div className={styles.body}>{children}</div>

          {footer ? <div className={styles.footer}>{footer}</div> : null}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
