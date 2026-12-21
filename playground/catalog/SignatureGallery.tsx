import { ArrowCounterClockwise } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

import { PororonStackGalleryDemo, signatureAPages } from "./pages/signature-a.tsx";
import { signatureBPages } from "./pages/signature-b.tsx";
import { pagePath } from "./registry.ts";
import type { CatalogPage, ExampleDef } from "./types.ts";

interface GalleryItem {
  example: ExampleDef;
  page: CatalogPage;
}

const GALLERY_ITEMS: readonly GalleryItem[] = [...signatureAPages, ...signatureBPages].flatMap(
  (page) => {
    const example = page.examples?.[0];
    return example ? [{ example, page }] : [];
  },
);

const GALLERY_OVERRIDES: Readonly<Record<string, () => ReactNode>> = {
  "pororon-stack": PororonStackGalleryDemo,
};

function GalleryCard({
  index,
  item,
  previewDir,
  wrapPreview,
}: {
  index: number;
  item: GalleryItem;
  previewDir: "ltr" | "rtl";
  wrapPreview: (content: ReactNode) => ReactNode;
}) {
  const [mounted, setMounted] = useState(
    () => index < 6 || typeof IntersectionObserver === "undefined",
  );
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (mounted) {
      return;
    }
    const node = stageRef.current;
    if (!node) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin: "240px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [mounted]);

  const { example, page } = item;
  return (
    <article className="docs-galleryCard">
      <h2 className="docs-galleryHead">
        <a className="docs-galleryName" href={pagePath(page)}>
          <span>{page.title}</span>
          <span aria-hidden="true" className="docs-galleryArrow">
            →
          </span>
        </a>
      </h2>
      <div className="docs-galleryStage" dir={previewDir} ref={stageRef}>
        {mounted ? (
          wrapPreview((GALLERY_OVERRIDES[page.slug] ?? example.render)())
        ) : (
          <span aria-hidden="true" className="docs-galleryPlaceholder" />
        )}
      </div>
    </article>
  );
}

export function SignatureGallery({
  previewDir,
  wrapPreview,
}: {
  previewDir: "ltr" | "rtl";
  wrapPreview: (content: ReactNode) => ReactNode;
}) {
  const [epoch, setEpoch] = useState(0);

  return (
    <section aria-label="シグネチャーギャラリー" className="docs-gallery">
      <div className="docs-galleryToolbar">
        <span className="docs-galleryCount">{GALLERY_ITEMS.length} components</span>
        <button
          className="docs-chipBtn docs-galleryReset"
          onClick={() => setEpoch((value) => value + 1)}
          type="button"
        >
          <ArrowCounterClockwise aria-hidden="true" size={13} weight="bold" />
          リセット
        </button>
      </div>
      <div className="docs-galleryGrid" key={epoch}>
        {GALLERY_ITEMS.map((item, index) => (
          <GalleryCard
            index={index}
            item={item}
            key={item.page.slug}
            previewDir={previewDir}
            wrapPreview={wrapPreview}
          />
        ))}
      </div>
    </section>
  );
}
