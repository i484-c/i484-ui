import type { ReactNode } from "react";

export type CatalogSection = "docs" | "foundations" | "components";

export type CatalogGroupId =
  | "docs"
  | "foundations"
  | "layout"
  | "typography"
  | "actions"
  | "forms"
  | "date-time"
  | "cards"
  | "data-display"
  | "navigation"
  | "overlays"
  | "tree"
  | "theming"
  | "signature";

export interface CatalogGroupDef {
  id: string;
  label: string;
  section: CatalogSection;
  description: string;
}

export interface PropDef {
  name: string;
  type: string;
  defaultValue?: string;
  description: string;
}

export interface ExampleDef {
  /** Stable id suffix; defaults to index */
  id?: string;
  title: string;
  description?: string;
  /** Shown in the code tab (TSX) */
  code: string;
  render: () => ReactNode;
}

export interface CatalogPage {
  slug: string;
  title: string;
  subtitle?: string;
  group: CatalogGroupId;
  description: string;
  /** Public component/function names documented by this page (used by coverage checks) */
  components?: string[];
  aliases?: string[];
  keywords?: string[];
  examples?: ExampleDef[];
  props?: PropDef[];
  a11y?: string[];
  notes?: string[];
  /** Custom content for guides / foundations pages */
  body?: () => ReactNode;
  related?: string[];
}
