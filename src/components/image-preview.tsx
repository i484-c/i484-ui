import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { CaretLeft, CaretRight, ImageBroken, X } from "@phosphor-icons/react";
import type { ReactElement, ReactNode } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { cn } from "../utils/cn.ts";
import { useI484I18n } from "./i18n.tsx";

import styles from "./image-preview.module.css";

export interface ImagePreviewItem {
  src: string;
  alt: string;
  caption?: ReactNode;
}

export interface ImagePreviewProps {
  images: readonly ImagePreviewItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Controlled active image index (additive; falls back to internal state when omitted) */
  index?: number;
  initialIndex?: number;
  onIndexChange?: (index: number) => void;
  showThumbnails?: boolean;
  className?: string;
  trigger?: ReactElement;
  ariaLabel?: string;
}

export type SanitizedImagePreviewItem = ImagePreviewItem & { src: string };

const SAFE_DATA_IMAGE_RE = /^data:image\/(?:png|jpe?g|webp|gif);base64,[a-z0-9+/]+={0,2}$/iu;
const SCHEME_RE = /^([a-z][a-z0-9+.-]*):/iu;

/**
 * Only allow http(s), blob, safe raster data URLs (base64 png/jpeg/jpg/webp/gif) and relative paths.
 * Control characters and whitespace-obfuscated schemes are rejected outright.
 */
export function sanitizeImageSrc(src: string): string | null {
  if (typeof src !== "string" || src.length === 0) {
    return null;
  }
  for (const char of src) {
    const code = char.charCodeAt(0);
    if (code <= 0x1f || code === 0x7f) {
      return null;
    }
  }
  const trimmed = src.trim();
  if (!trimmed) {
    return null;
  }
  const colonIndex = trimmed.indexOf(":");
  if (colonIndex > 0) {
    const prefix = trimmed.slice(0, colonIndex);
    // Reject whitespace that tries to split or hide a scheme (e.g. "java script:", "java\tscript:").
    if (/\s/u.test(prefix)) {
      return null;
    }
  }
  const compact = trimmed.replace(/\s+/gu, "");
  const schemeMatch = SCHEME_RE.exec(compact);
  if (schemeMatch) {
    const scheme = schemeMatch[1]?.toLowerCase();
    if (scheme === "http" || scheme === "https" || scheme === "blob") {
      return trimmed;
    }
    if (scheme === "data") {
      return SAFE_DATA_IMAGE_RE.test(trimmed) ? trimmed : null;
    }
    return null;
  }
  return trimmed;
}

function clampIndex(value: number, total: number): number {
  if (total <= 0 || !Number.isFinite(value)) {
    return 0;
  }
  return Math.min(total - 1, Math.max(0, Math.trunc(value)));
}

/**
 * Accessible gallery lightbox built on Base UI Dialog with keyboard paging, wrap-around and thumbnails.
 */
export function ImagePreview({
  images,
  open,
  defaultOpen = false,
  onOpenChange,
  index,
  initialIndex = 0,
  onIndexChange,
  showThumbnails,
  className,
  trigger,
  ariaLabel,
}: ImagePreviewProps) {
  const { dir, t } = useI484I18n();
  const validImages = useMemo<SanitizedImagePreviewItem[]>(() => {
    const list: SanitizedImagePreviewItem[] = [];
    for (const image of images) {
      const safeSrc = sanitizeImageSrc(image.src);
      if (safeSrc) {
        list.push({
          alt: image.alt,
          caption: image.caption,
          src: safeSrc,
        });
      }
    }
    return list;
  }, [images]);

  const count = validImages.length;
  const isRtl = dir === "rtl";

  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = open ?? uncontrolledOpen;
  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (open === undefined) {
        setUncontrolledOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    },
    [onOpenChange, open],
  );

  const [uncontrolledIndex, setUncontrolledIndex] = useState(() =>
    clampIndex(initialIndex ?? 0, count),
  );
  const [failedSources, setFailedSources] = useState<ReadonlySet<string>>(() => new Set());
  const markSourceFailed = useCallback((source: string) => {
    setFailedSources((previous) => {
      if (previous.has(source)) {
        return previous;
      }
      const next = new Set(previous);
      next.add(source);
      return next;
    });
  }, []);
  const requestedIndex = index ?? uncontrolledIndex;
  const safeIndex = clampIndex(requestedIndex, count);
  const activeImage = count > 0 ? validImages[safeIndex] : undefined;

  const commitIndex = useCallback(
    (next: number) => {
      if (count <= 0) {
        return;
      }
      const resolved = ((next % count) + count) % count;
      if (resolved === safeIndex) {
        return;
      }
      if (index === undefined) {
        setUncontrolledIndex(resolved);
      }
      onIndexChange?.(resolved);
    },
    [count, index, onIndexChange, safeIndex],
  );

  const goNext = useCallback(() => {
    commitIndex(safeIndex + 1);
  }, [commitIndex, safeIndex]);

  const goPrev = useCallback(() => {
    commitIndex(safeIndex - 1);
  }, [commitIndex, safeIndex]);

  useEffect(() => {
    if (!isOpen || count <= 1) {
      return;
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
        return;
      }
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest("input, textarea, select, [contenteditable='true']")
      ) {
        return;
      }
      event.preventDefault();
      if (event.key === "ArrowRight") {
        goNext();
      } else {
        goPrev();
      }
    }
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [count, goNext, goPrev, isOpen]);

  if (count === 0 || !activeImage) {
    return null;
  }

  const resolvedAriaLabel = ariaLabel ?? t("imagePreview", "画像プレビュー");
  const closeLabel = t("close", "閉じる");
  const previousLabel = t("previousImage", "前の画像");
  const nextLabel = t("nextImage", "次の画像");
  const counterLabel = t("imageCounter", "{current} / {total}", {
    current: safeIndex + 1,
    total: count,
  });
  const resolvedShowThumbnails = showThumbnails ?? count > 1;
  const PrevIcon = isRtl ? CaretRight : CaretLeft;
  const NextIcon = isRtl ? CaretLeft : CaretRight;

  return (
    <BaseDialog.Root onOpenChange={handleOpenChange} open={isOpen}>
      {trigger ? <BaseDialog.Trigger render={trigger} /> : null}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={styles.backdrop} dir={dir} />
        <BaseDialog.Popup
          aria-label={resolvedAriaLabel}
          className={cn(styles.popup, className)}
          dir={dir}
        >
          <div className={styles.header}>
            <span className={styles.counter}>{counterLabel}</span>
            <BaseDialog.Close
              render={
                <button aria-label={closeLabel} className={styles.closeBtn} type="button">
                  <X aria-hidden="true" size={16} weight="bold" />
                </button>
              }
            />
          </div>
          <div className={styles.stage}>
            {failedSources.has(activeImage.src) ? (
              <div
                aria-label={activeImage.alt || undefined}
                className={styles.imageFallback}
                role={activeImage.alt ? "img" : undefined}
              >
                <ImageBroken aria-hidden="true" size={36} />
                <span aria-hidden="true" className={styles.imageFallbackText}>
                  {activeImage.alt}
                </span>
              </div>
            ) : (
              <img
                alt={activeImage.alt}
                className={styles.image}
                onError={() => markSourceFailed(activeImage.src)}
                src={activeImage.src}
              />
            )}
            {activeImage.caption !== undefined && activeImage.caption !== null ? (
              <div className={styles.caption}>{activeImage.caption}</div>
            ) : null}
          </div>
          <div className={styles.controls}>
            <button
              aria-label={previousLabel}
              className={styles.navBtn}
              disabled={count <= 1}
              onClick={goPrev}
              type="button"
            >
              <PrevIcon aria-hidden="true" size={18} weight="bold" />
            </button>
            <button
              aria-label={nextLabel}
              className={styles.navBtn}
              disabled={count <= 1}
              onClick={goNext}
              type="button"
            >
              <NextIcon aria-hidden="true" size={18} weight="bold" />
            </button>
          </div>
          {resolvedShowThumbnails ? (
            <div className={styles.thumbnails}>
              {validImages.map((image, imageIndex) => {
                const active = imageIndex === safeIndex;
                return (
                  <button
                    aria-current={active ? "true" : undefined}
                    aria-label={t("showImage", "画像 {index} を表示", { index: imageIndex + 1 })}
                    className={styles.thumb}
                    key={`${imageIndex}-${image.src}`}
                    onClick={() => commitIndex(imageIndex)}
                    type="button"
                  >
                    {failedSources.has(image.src) ? (
                      <span aria-hidden="true" className={styles.thumbFallback}>
                        <ImageBroken size={18} />
                      </span>
                    ) : (
                      <img
                        alt=""
                        aria-hidden="true"
                        onError={() => markSourceFailed(image.src)}
                        src={image.src}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          ) : null}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
