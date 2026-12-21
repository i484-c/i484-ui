import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { I484_EN_MESSAGES, I484_JA_MESSAGES } from "./i18n.tsx";
import { I484Provider } from "./provider.tsx";
import {
  ConfirmSwapButton,
  DetentSlider,
  HoldConfirmButton,
  KyuponReaction,
  PororonRating,
} from "./signature-controls.tsx";
import {
  BatchActionTray,
  CompareCurtain,
  ElasticOtpInput,
  ThumbSnapSheet,
  UndoToastGrain,
} from "./signature-phase-b.tsx";
import {
  BottomSheet,
  FlipGrainCard,
  PeelRevealCard,
  SwipeDismissCard,
  ThumbBloomAction,
} from "./signature-surfaces.tsx";

const noop = vi.fn();

describe("i18n message dictionary parity", () => {
  it("keeps every key in both Japanese and English dictionaries", () => {
    const jaKeys = Object.keys(I484_JA_MESSAGES).toSorted();
    const enKeys = Object.keys(I484_EN_MESSAGES).toSorted();
    expect(enKeys).toEqual(jaKeys);
    for (const key of jaKeys) {
      expect(I484_JA_MESSAGES[key as keyof typeof I484_JA_MESSAGES]).toBeTruthy();
      expect(I484_EN_MESSAGES[key as keyof typeof I484_EN_MESSAGES]).toBeTruthy();
    }
  });
});

describe("signature components in English", () => {
  it("renders English defaults for buttons, labels, and aria attributes", async () => {
    const { container } = render(
      <I484Provider locale="en">
        <HoldConfirmButton idleLabel="Delete" onConfirm={noop} />
        <UndoToastGrain message="Item removed" onDismiss={noop} onUndo={noop} open />
        <SwipeDismissCard onDismiss={noop}>Notice</SwipeDismissCard>
        <ElasticOtpInput />
        <CompareCurtain after={<span>After</span>} before={<span>Before</span>} />
      </I484Provider>,
    );

    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
    expect(screen.getByText("Keep holding...")).toBeInTheDocument();
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Undo" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Done" })).toBeInTheDocument();
    expect(screen.getByLabelText("Verification code")).toBeInTheDocument();
    expect(
      screen.getByRole("slider", { name: "Before-and-after comparison slider" }),
    ).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("renders English defaults for the remaining signature controls", async () => {
    const { container } = render(
      <I484Provider locale="en">
        <KyuponReaction />
        <PororonRating />
        <DetentSlider />
        <ConfirmSwapButton idleLabel="Erase" onConfirm={noop} />
        <BatchActionTray
          actions={[{ id: "archive", label: "Archive", onSelect: noop }]}
          count={2}
          onClear={noop}
        />
        <FlipGrainCard back={<span>Back</span>} front={<span>Front</span>} />
        <ThumbBloomAction
          items={[{ icon: <span>+</span>, id: "share", label: "Share", onSelect: noop }]}
        />
        <PeelRevealCard cover={<span>Cover</span>} reveal={<span>Reveal</span>} />
      </I484Provider>,
    );

    expect(screen.getByRole("button", { name: "Like" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Rating" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Detent slider" })).toBeInTheDocument();

    const swap = screen.getByRole("button", { name: "Erase" });
    fireEvent.click(swap);
    expect(screen.getByRole("button", { name: "Really run" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();

    expect(screen.getByRole("toolbar")).toHaveTextContent("selected");
    expect(screen.getByRole("button", { name: "Clear selection" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Flip card to front or back/ })).toBeInTheDocument();
    const bloom = screen.getByRole("button", { name: "Expand actions" });
    fireEvent.click(bloom);
    expect(screen.getByRole("button", { name: "Share" })).toBeInTheDocument();
    expect(screen.getByText("Peel")).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it("renders English labels for BottomSheet", () => {
    render(
      <I484Provider locale="en">
        <BottomSheet open title="Details">
          <p>Body</p>
        </BottomSheet>
      </I484Provider>,
    );

    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });

  it("renders English labels for ThumbSnapSheet", () => {
    render(
      <I484Provider locale="en">
        <ThumbSnapSheet open title="Filters">
          <p>Content</p>
        </ThumbSnapSheet>
      </I484Provider>,
    );

    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    const expand = screen.getByRole("button", { name: "Full screen" });
    fireEvent.click(expand);
    expect(screen.getByRole("button", { name: "Half height" })).toBeInTheDocument();
  });
});

describe("signature component Japanese defaults", () => {
  it("includes visible count and face content in accessible names", () => {
    render(
      <>
        <KyuponReaction count={12} label="いいね" />
        <FlipGrainCard back={<span>裏</span>} front={<span>表</span>} />
      </>,
    );
    expect(screen.getByRole("button", { name: "いいね 12" })).toBeInTheDocument();
    const flip = screen.getByRole("button", { name: /^カードを表裏反転/ });
    expect(flip).toHaveAccessibleName(/カードを表裏反転.*表/);
  });

  it("keeps the original Japanese defaults unchanged", () => {
    render(
      <>
        <HoldConfirmButton idleLabel="削除" onConfirm={noop} />
        <UndoToastGrain message="削除しました" onDismiss={noop} onUndo={noop} open />
        <SwipeDismissCard onDismiss={noop}>お知らせ</SwipeDismissCard>
        <ElasticOtpInput />
        <CompareCurtain after={<span>後</span>} before={<span>前</span>} />
        <KyuponReaction />
        <PororonRating />
        <DetentSlider />
        <ConfirmSwapButton idleLabel="消去" onConfirm={noop} />
        <BatchActionTray
          actions={[{ id: "archive", label: "アーカイブ", onSelect: noop }]}
          count={1}
          onClear={noop}
        />
        <FlipGrainCard back={<span>裏</span>} front={<span>表</span>} />
        <ThumbBloomAction items={[]} />
        <PeelRevealCard cover={<span>表紙</span>} reveal={<span>中身</span>} />
      </>,
    );

    expect(screen.getByRole("button", { name: "削除" })).toBeInTheDocument();
    expect(screen.getByText("そのまま長押し...")).toBeInTheDocument();
    expect(screen.getByText("確定しました")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "元に戻す" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "完了" })).toBeInTheDocument();
    expect(screen.getByLabelText("認証コード")).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "2面比較スライダー" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "いいね" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "評価" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "刻みスライダー" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "消去" }));
    expect(screen.getByRole("button", { name: "本当に実行" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "キャンセル" })).toBeInTheDocument();
    expect(screen.getByText("件選択中")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "選択を解除" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^カードを表裏反転/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "アクションを展開" })).toBeInTheDocument();
    expect(screen.getByText("めくる")).toBeInTheDocument();
  });

  it("keeps the original Japanese BottomSheet labels", () => {
    render(
      <BottomSheet open title="詳細">
        <p>本文</p>
      </BottomSheet>,
    );

    expect(screen.getByRole("button", { name: "閉じる" })).toBeInTheDocument();
  });

  it("keeps the original Japanese ThumbSnapSheet labels", () => {
    render(
      <ThumbSnapSheet open title="絞り込み">
        <p>内容</p>
      </ThumbSnapSheet>,
    );

    expect(screen.getByRole("button", { name: "閉じる" })).toBeInTheDocument();
    const expand = screen.getByRole("button", { name: "全画面" });
    fireEvent.click(expand);
    expect(screen.getByRole("button", { name: "半開き" })).toBeInTheDocument();
  });
});

describe("signature component explicit prop overrides", () => {
  it("lets explicit labels override localized defaults", () => {
    render(
      <I484Provider locale="en">
        <HoldConfirmButton
          confirmedLabel="All set"
          holdingLabel="Keep pressing"
          idleLabel="Delete"
          onConfirm={noop}
        />
        <ConfirmSwapButton
          cancelAriaLabel="Abort"
          confirmLabel="Erase for real"
          idleLabel="Erase"
          onConfirm={noop}
        />
        <SwipeDismissCard dismissLabel="Archive" onDismiss={noop}>
          Notice
        </SwipeDismissCard>
        <ElasticOtpInput ariaLabel="One-time password" />
        <CompareCurtain
          after={<span>After</span>}
          ariaLabel="Clip divider"
          before={<span>Before</span>}
        />
        <PororonRating ariaLabel="Stars" />
        <DetentSlider label="Volume" />
        <KyuponReaction label="Favorite" />
        <FlipGrainCard ariaLabel="Turn card" back={<span>Back</span>} front={<span>Front</span>} />
        <ThumbBloomAction ariaLabel="More actions" items={[]} />
        <PeelRevealCard cover={<span>Cover</span>} reveal={<span>Reveal</span>} tabLabel="Open" />
        <BatchActionTray actions={[]} count={1} countSuffix=" picked" />
      </I484Provider>,
    );

    expect(screen.getByText("Keep pressing")).toBeInTheDocument();
    expect(screen.getByText("All set")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Erase" }));
    expect(screen.getByRole("button", { name: "Erase for real" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Abort" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Archive" })).toBeInTheDocument();
    expect(screen.getByLabelText("One-time password")).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Clip divider" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Stars" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Volume" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Favorite" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Turn card/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "More actions" })).toBeInTheDocument();
    expect(screen.getByText("Open")).toBeInTheDocument();
    expect(screen.getByRole("toolbar")).toHaveTextContent("picked");
  });
});
