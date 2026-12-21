import { ArrowCounterClockwise } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { useState } from "react";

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
        {GALLERY_ITEMS.map(({ example, page }) => (
          <article className="docs-galleryCard" key={page.slug}>
            <h2 className="docs-galleryHead">
              <a className="docs-galleryName" href={pagePath(page)}>
                <span>{page.title}</span>
                <span aria-hidden="true" className="docs-galleryArrow">
                  →
                </span>
              </a>
            </h2>
            <div className="docs-galleryStage" dir={previewDir}>
              {wrapPreview((GALLERY_OVERRIDES[page.slug] ?? example.render)())}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
