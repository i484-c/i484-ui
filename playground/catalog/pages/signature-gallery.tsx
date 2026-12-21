import type { CatalogPage } from "../types.ts";

const SIGNATURE_COMPONENTS = [
  "HoldConfirmButton",
  "ConfirmSwapButton",
  "StatusPill",
  "PororonStack",
  "KyuponReaction",
  "PororonRating",
  "DetentSlider",
  "KineticCounter",
  "UndoToastGrain",
  "ElasticOtpInput",
  "CollapseGrain",
  "FlipGrainCard",
  "SwipeDismissCard",
  "ThumbBloomAction",
  "PeelRevealCard",
  "CompareCurtain",
  "BatchActionTray",
  "AutoHeightGrain",
];

export const signatureGalleryPages: CatalogPage[] = [
  {
    slug: "signature",
    title: "シグネチャー",
    subtitle: "Signature Grains",
    group: "signature",
    description: "粒の動きと操作感をまとめて試す。",
    keywords: ["signature", "シグネチャー", "motion", "モーション", "ギャラリー", "粒", "操作"],
    components: SIGNATURE_COMPONENTS,
  },
];
