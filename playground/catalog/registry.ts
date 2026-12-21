import { GROUP_MAP } from "./groups.ts";
import { actionsPages } from "./pages/actions.tsx";
import { cardsPages } from "./pages/cards.tsx";
import { dataDisplayPages } from "./pages/data-display.tsx";
import { dateTimePages } from "./pages/date-time.tsx";
import { formsAdvancedPages } from "./pages/forms-advanced.tsx";
import { formsBasicPages } from "./pages/forms-basic.tsx";
import { foundationsPages } from "./pages/foundations.tsx";
import { guidesPages } from "./pages/guides.tsx";
import { layoutPages } from "./pages/layout.tsx";
import { navigationPages } from "./pages/navigation.tsx";
import { overlaysPages } from "./pages/overlays.tsx";
import { signatureAPages } from "./pages/signature-a.tsx";
import { signatureBPages } from "./pages/signature-b.tsx";
import { themingPages } from "./pages/theming.tsx";
import { treesPages } from "./pages/trees.tsx";
import { typographyPages } from "./pages/typography.tsx";
import type { CatalogPage } from "./types.ts";

export const ALL_PAGES: readonly CatalogPage[] = [
  ...guidesPages,
  ...foundationsPages,
  ...layoutPages,
  ...typographyPages,
  ...actionsPages,
  ...formsBasicPages,
  ...formsAdvancedPages,
  ...dateTimePages,
  ...cardsPages,
  ...dataDisplayPages,
  ...navigationPages,
  ...overlaysPages,
  ...treesPages,
  ...themingPages,
  ...signatureAPages,
  ...signatureBPages,
];

export const PAGES_BY_GROUP: ReadonlyMap<string, readonly CatalogPage[]> = new Map(
  Array.from(
    ALL_PAGES.reduce((map, page) => {
      const list = map.get(page.group);
      if (list) {
        list.push(page);
      } else {
        map.set(page.group, [page]);
      }
      return map;
    }, new Map<string, CatalogPage[]>()),
  ),
);

const PAGE_BY_SLUG = new Map<string, CatalogPage>(ALL_PAGES.map((page) => [page.slug, page]));

export function pagePath(page: CatalogPage): string {
  const group = GROUP_MAP.get(page.group);
  const section = group?.section ?? "components";
  return `#/${section}/${page.slug}`;
}

export function findPage(
  section: string | undefined,
  slug: string | undefined,
): CatalogPage | undefined {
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

export function findPageBySlug(slug: string): CatalogPage | undefined {
  return PAGE_BY_SLUG.get(slug);
}

export function resolvePagePathFromSlug(slug: string): string | undefined {
  const page = PAGE_BY_SLUG.get(slug);
  return page ? pagePath(page) : undefined;
}
