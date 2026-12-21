import { ArrowRight } from "@phosphor-icons/react";

import { Button, PororonLoader } from "../../src/components/button.tsx";
import { StatusPill } from "../../src/components/signature-controls.tsx";
import { Badge } from "../../src/components/surface.tsx";
import { Kbd } from "../../src/components/utilities.tsx";
import { I484_PALETTE } from "../../src/tokens/palette.ts";
import { CATALOG_GROUPS, GROUP_MAP } from "./groups.ts";
import { ALL_PAGES, PAGES_BY_GROUP, pagePath } from "./registry.ts";
import { CodeBlock } from "./ui.tsx";

const INSTALL_COMMAND = `pnpm add @ishibashi/i484-ui \\
  @base-ui/react @phosphor-icons/react \\
  motion react react-dom`;

const FOUNDATIONS = [
  {
    slug: "colors",
    index: "01",
    title: "色とシロップ",
    description: "2 土台 × 24 和顔料 × 5 濃度の OKLCH カラーシステムと WCAG 検証。",
  },
  {
    slug: "typography",
    index: "02",
    title: "書体とタイプスケール",
    description: "MOBO Patched と Recursive Patched による見出し・本文・実データの設計。",
  },
  {
    slug: "motion",
    index: "03",
    title: "5 語彙のモーション",
    description: "むにっ / すーっ / ぷるん / きゅぽんっ / ポロロン と reduced-motion の扱い。",
  },
  {
    slug: "tokens",
    index: "04",
    title: "トークンと書き出し",
    description: "CSS 変数・DTCG `tokens.json`・Figma Tokens Studio 向け書き出し。",
  },
] as const;

const QUICK_START = [
  {
    href: "#/docs/introduction",
    step: "01",
    title: "概要と設計思想",
    description: "粒立ちの文法、4 面階層、有粒／無面のアクション文法を確認する。",
  },
  {
    href: "#/docs/installation",
    step: "02",
    title: "インストール",
    description: "React Mode と Token-Only Mode の導入手順、同梱フォントとエントリポイント。",
  },
  {
    href: "#/docs/theming",
    step: "03",
    title: "テーマを決める",
    description: "I484Provider で土台・和顔料・色寄せを設定し、プロダクトの顔をつくる。",
  },
] as const;

export function HomePage() {
  const componentGroups = CATALOG_GROUPS.filter((group) => group.section === "components");
  const coveredComponents = new Set(
    componentGroups.flatMap((group) =>
      (PAGES_BY_GROUP.get(group.id) ?? []).flatMap((page) => page.components ?? []),
    ),
  );
  const firstComponentPage = ALL_PAGES.find(
    (page) => GROUP_MAP.get(page.group)?.section === "components",
  );
  const browseHref = firstComponentPage ? pagePath(firstComponentPage) : "#/components/button";

  const paletteSamples = I484_PALETTE.slice(0, 8);

  return (
    <div className="docs-home">
      <section className="docs-hero" aria-labelledby="home-hero-title">
        <div className="docs-heroCopy">
          <span className="docs-heroEyebrow">v0.1.0 · Personal UI library &amp; design tokens</span>
          <h1 className="docs-heroTitle" id="home-hero-title" tabIndex={-1}>
            粒立ちで分ける。
            <br />
            <em>
              同じ構造に、
              <br />
              色で違う顔を。
            </em>
          </h1>
          <p className="docs-heroLead">
            澄んだ淡色シロップ、角の取れた純白の一粒、<code>1px</code> の輪郭線、密度のある弾力。
            日常のツールからポートフォリオまで、静かな統一感と心地よい手触りをもたらす UI
            コンポーネント＆デザイントークン。
          </p>
          <div className="docs-ctaRow">
            <a className="docs-ctaPrimary" href={browseHref}>
              コンポーネントを見る
              <ArrowRight aria-hidden="true" size={15} weight="bold" />
            </a>
            <a className="docs-ctaSecondary" href="#/docs/installation">
              はじめかた
            </a>
            <a className="docs-ctaSecondary" href="#/foundations/colors">
              デザイントークン
            </a>
          </div>
          <div className="docs-install">
            <CodeBlock code={INSTALL_COMMAND} compact filename="Terminal" />
          </div>
        </div>

        <div className="docs-heroVisual" aria-label="コンポーネントのプレビュー">
          <div className="docs-heroBand">
            <span>Grain &amp; Dense Elasticity</span>
            <span>2 themes · 24 pigments · 5 tints</span>
          </div>
          <div className="docs-heroMosaic">
            <div className="docs-heroTile">
              <span className="docs-heroTileLabel">Action</span>
              <div className="docs-demoRow">
                <Button size="sm" variant="primary">
                  保存する
                </Button>
                <Button size="sm" variant="ghost">
                  キャンセル
                </Button>
              </div>
            </div>
            <div className="docs-heroTile">
              <span className="docs-heroTileLabel">Pigments</span>
              <div className="docs-heroSwatches" aria-hidden="true">
                {paletteSamples.map((item) => (
                  <span key={item.id} style={{ backgroundColor: item.hex }} />
                ))}
              </div>
              <Badge dot tone="accent">
                和顔料 24 色
              </Badge>
            </div>
            <div className="docs-heroTile" data-span="2">
              <span className="docs-heroTileLabel">State &amp; Feedback</span>
              <div className="docs-demoRow">
                <StatusPill detail="3 ファイルを更新" label="同期中" tone="active" />
                <PororonLoader size="sm" />
                <Kbd>⌘K</Kbd>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="docs-statRow" aria-label="収録内容">
        <div className="docs-stat">
          <span className="docs-statNum">{coveredComponents.size}</span>
          <span className="docs-statLabel">収録コンポーネント</span>
        </div>
        <div className="docs-stat">
          <span className="docs-statNum">24</span>
          <span className="docs-statLabel">和顔料（WCAG AA 検証済み）</span>
        </div>
        <div className="docs-stat">
          <span className="docs-statNum">5</span>
          <span className="docs-statLabel">シロップ濃度</span>
        </div>
        <div className="docs-stat">
          <span className="docs-statNum">5</span>
          <span className="docs-statLabel">モーション語彙 + 0ms</span>
        </div>
      </section>

      <section className="docs-homeSection" aria-labelledby="home-categories">
        <div className="docs-homeSectionHead">
          <h2 className="docs-homeH2" id="home-categories">
            カテゴリから探す
          </h2>
          <p className="docs-homeSectionDesc">
            コンポーネントは役割ごとに整理されています。各ページで実際の動作、Props、
            アクセシビリティの注意点を確認できます。
          </p>
        </div>
        <div className="docs-categoryGrid">
          {componentGroups.map((group) => {
            const pages = PAGES_BY_GROUP.get(group.id) ?? [];
            const first = pages[0];
            if (!first) {
              return null;
            }
            const names = pages
              .slice(0, 4)
              .map((page) => page.title)
              .join(" · ");
            return (
              <a className="docs-categoryCard" href={pagePath(first)} key={group.id}>
                <div className="docs-categoryTop">
                  <h3 className="docs-categoryTitle">{group.label}</h3>
                  <span className="docs-categoryCount">{pages.length} ページ</span>
                </div>
                <p className="docs-categoryDesc">{group.description}</p>
                <span className="docs-categoryNames">
                  {names}
                  {pages.length > 4 ? " ほか" : ""}
                </span>
              </a>
            );
          })}
        </div>
      </section>

      <section className="docs-homeSection" aria-labelledby="home-foundations">
        <div className="docs-homeSectionHead">
          <h2 className="docs-homeH2" id="home-foundations">
            基盤から探す
          </h2>
          <p className="docs-homeSectionDesc">
            見た目と動きの判断基準になるトークンとルール。実装の前にここから確認できます。
          </p>
        </div>
        <div className="docs-quickGrid">
          {FOUNDATIONS.map((item) => (
            <a className="docs-quickCard" href={`#/foundations/${item.slug}`} key={item.slug}>
              <span className="docs-quickStep">{item.index}</span>
              <h3 className="docs-quickTitle">{item.title}</h3>
              <p className="docs-quickDesc">{item.description}</p>
            </a>
          ))}
        </div>
      </section>

      <section className="docs-homeSection" aria-labelledby="home-quickstart">
        <div className="docs-homeSectionHead">
          <h2 className="docs-homeH2" id="home-quickstart">
            はじめかた
          </h2>
          <p className="docs-homeSectionDesc">
            React 19 プロジェクトに導入するか、CSS トークンだけをどんなスタックにも持ち込めます。
          </p>
        </div>
        <div className="docs-quickGrid">
          {QUICK_START.map((item) => (
            <a className="docs-quickCard" href={item.href} key={item.href}>
              <span className="docs-quickStep">{item.step}</span>
              <h3 className="docs-quickTitle">{item.title}</h3>
              <p className="docs-quickDesc">{item.description}</p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
