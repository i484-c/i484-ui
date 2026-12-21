/// <reference types="vite/client" />
import { GROUP_MAP } from "./groups.ts";
import { CATALOG_META } from "./pages-meta.ts";
import type { CatalogPageMeta } from "./pages-meta.ts";
import type { CatalogPage } from "./types.ts";

export type { CatalogPageMeta };

/**
 * Lightweight page metadata is bundled eagerly for navigation/search.
 * Demo implementations and docs bodies are lazily imported per page module.
 */
export const ALL_PAGES: readonly CatalogPageMeta[] = CATALOG_META;

export const PAGES_BY_GROUP: ReadonlyMap<string, readonly CatalogPageMeta[]> = new Map(
  Array.from(
    ALL_PAGES.reduce((map, page) => {
      const list = map.get(page.group);
      if (list) {
        list.push(page);
      } else {
        map.set(page.group, [page]);
      }
      return map;
    }, new Map<string, CatalogPageMeta[]>()),
  ),
);

const PAGE_BY_SLUG = new Map<string, CatalogPageMeta>(ALL_PAGES.map((page) => [page.slug, page]));
const PAGE_LOADERS = import.meta.glob("./pages/*.tsx");

export function pagePath(page: { slug: string; group: string }): string {
  const group = GROUP_MAP.get(page.group as CatalogPageMeta["group"]);
  const section = group?.section ?? "components";
  return `#/${section}/${page.slug}`;
}

export function findPage(
  section: string | undefined,
  slug: string | undefined,
): CatalogPageMeta | undefined {
  if (!section || !slug) {
    return undefined;
  }
  const page = PAGE_BY_SLUG.get(slug);
  if (!page) {
    return undefined;
  }
  const group = GROUP_MAP.get(page.group);
  return group?.section === section ? page : undefined;
}

export function findPageBySlug(slug: string): CatalogPageMeta | undefined {
  return PAGE_BY_SLUG.get(slug);
}

export function resolvePagePathFromSlug(slug: string): string | undefined {
  const page = PAGE_BY_SLUG.get(slug);
  return page ? pagePath(page) : undefined;
}

/** Loads the actual page definition (examples, props, body) on demand. */
export async function loadPage(slug: string): Promise<CatalogPage | undefined> {
  const meta = PAGE_BY_SLUG.get(slug);
  if (!meta) {
    return undefined;
  }
  const loader = PAGE_LOADERS[`./pages/${meta.module}.tsx`];
  if (!loader) {
    return undefined;
  }
  const module = (await loader()) as Record<string, unknown>;
  const pages = module[meta.exportName];
  if (!Array.isArray(pages)) {
    return undefined;
  }
  return (pages as CatalogPage[]).find((page) => page.slug === slug);
}
