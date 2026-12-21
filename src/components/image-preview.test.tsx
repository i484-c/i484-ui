import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoAxeViolations } from "../test/axe.ts";
import { ImagePreview, sanitizeImageSrc } from "./image-preview.tsx";

const IMAGES = [
  { src: "/images/one.png", alt: "一枚目", caption: "最初のキャプション" },
  { src: "https://example.com/two.jpg", alt: "二枚目" },
  { src: "data:image/png;base64,iVBORw0KGgo=", alt: "三枚目", caption: "最後" },
];

describe("sanitizeImageSrc", () => {
  it("allows http(s), relative paths, blob URLs and safe raster data URLs", () => {
    expect(sanitizeImageSrc("/images/a.png")).toBe("/images/a.png");
    expect(sanitizeImageSrc("./a.jpg")).toBe("./a.jpg");
    expect(sanitizeImageSrc("photo.webp")).toBe("photo.webp");
    expect(sanitizeImageSrc("https://example.com/a.png")).toBe("https://example.com/a.png");
    expect(sanitizeImageSrc("http://example.com/a.png")).toBe("http://example.com/a.png");
    expect(sanitizeImageSrc("blob:https://example.com/uuid-1")).toBe(
      "blob:https://example.com/uuid-1",
    );
    expect(sanitizeImageSrc("data:image/png;base64,iVBORw0KGgo=")).toBe(
      "data:image/png;base64,iVBORw0KGgo=",
    );
    expect(sanitizeImageSrc("DATA:IMAGE/JPEG;BASE64,AAAA")).toBe("DATA:IMAGE/JPEG;BASE64,AAAA");
    expect(sanitizeImageSrc("  /trimmed.png  ")).toBe("/trimmed.png");
  });

  it("rejects script schemes, unsafe data URLs, control characters and obfuscated schemes", () => {
    const unsafe = [
      "",
      "javascript:alert(1)",
      "JaVaScRiPt:alert(1)",
      " javascript:alert(1)",
      "java script:alert(1)",
      "java\tscript:alert(1)",
      "java\nscript:alert(1)",
      "\u0000javascript:alert(1)",
      "vbscript:msgbox(1)",
      "data:text/html,<script>alert(1)</script>",
      "data:image/svg+xml;base64,PHN2Zz4=",
      "data:image/png,notbase64",
      "file:///etc/passwd",
      "ftp://example.com/a.png",
    ];
    for (const value of unsafe) {
      expect(sanitizeImageSrc(value)).toBeNull();
    }
  });
});

describe("ImagePreview", () => {
  it("opens from a trigger, notifies onOpenChange and renders the large image and caption", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <ImagePreview
        images={IMAGES}
        onOpenChange={onOpenChange}
        trigger={<button type="button">ギャラリーを開く</button>}
      />,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "ギャラリーを開く" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("dialog", { name: "画像プレビュー" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "一枚目" })).toHaveAttribute("src", "/images/one.png");
    expect(screen.getByText("最初のキャプション")).toBeInTheDocument();
    expect(screen.getByText("1 / 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "閉じる" })).toBeInTheDocument();
  });

  it("moves next/prev with buttons, wraps around and reports index changes", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    render(<ImagePreview defaultOpen images={IMAGES} onIndexChange={onIndexChange} />);

    await user.click(screen.getByRole("button", { name: "次の画像" }));
    expect(screen.getByRole("img", { name: "二枚目" })).toBeInTheDocument();
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
    expect(onIndexChange).toHaveBeenLastCalledWith(1);

    await user.click(screen.getByRole("button", { name: "前の画像" }));
    expect(screen.getByRole("img", { name: "一枚目" })).toBeInTheDocument();
    expect(onIndexChange).toHaveBeenLastCalledWith(0);

    await user.click(screen.getByRole("button", { name: "前の画像" }));
    expect(screen.getByRole("img", { name: "三枚目" })).toBeInTheDocument();
    expect(onIndexChange).toHaveBeenLastCalledWith(2);

    await user.click(screen.getByRole("button", { name: "次の画像" }));
    expect(screen.getByRole("img", { name: "一枚目" })).toBeInTheDocument();
    expect(onIndexChange).toHaveBeenLastCalledWith(0);
  });

  it("cycles images with ArrowLeft/ArrowRight while open", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    render(<ImagePreview defaultOpen images={IMAGES} onIndexChange={onIndexChange} />);

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("img", { name: "二枚目" })).toBeInTheDocument();
    expect(onIndexChange).toHaveBeenLastCalledWith(1);

    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("img", { name: "一枚目" })).toBeInTheDocument();
    expect(onIndexChange).toHaveBeenLastCalledWith(0);

    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("img", { name: "三枚目" })).toBeInTheDocument();
    expect(onIndexChange).toHaveBeenLastCalledWith(2);

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("img", { name: "一枚目" })).toBeInTheDocument();
    expect(onIndexChange).toHaveBeenLastCalledWith(0);
  });

  it("selects images from thumbnails with aria-current and hides thumbnails when requested", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    const { rerender } = render(
      <ImagePreview defaultOpen images={IMAGES} onIndexChange={onIndexChange} />,
    );
    const thumbnails = screen.getByRole("button", { name: "画像 1 を表示" });
    expect(thumbnails).toHaveAttribute("aria-current", "true");
    expect(screen.getByRole("button", { name: "画像 2 を表示" })).not.toHaveAttribute(
      "aria-current",
    );
    expect(screen.getByRole("button", { name: "画像 3 を表示" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "画像 3 を表示" }));
    expect(screen.getByRole("img", { name: "三枚目" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "画像 3 を表示" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(onIndexChange).toHaveBeenLastCalledWith(2);

    rerender(
      <ImagePreview
        defaultOpen
        images={IMAGES}
        onIndexChange={onIndexChange}
        showThumbnails={false}
      />,
    );
    expect(screen.queryByRole("button", { name: "画像 1 を表示" })).not.toBeInTheDocument();
  });

  it("excludes unsafe image entries from the rendered list", () => {
    const risky = [
      { src: "javascript:alert(1)", alt: "危険1" },
      { src: "java\nscript:alert(1)", alt: "危険2" },
      { src: "data:text/html;base64,PHNjcmlwdD4=", alt: "危険3" },
      { src: "data:image/svg+xml;base64,PHN2Zz4=", alt: "危険4" },
      { src: "/safe.png", alt: "安全" },
    ];
    render(<ImagePreview ariaLabel="安全確認" defaultOpen images={risky} />);

    expect(screen.getByRole("dialog", { name: "安全確認" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "安全" })).toHaveAttribute("src", "/safe.png");
    expect(screen.queryByRole("img", { name: /危険/u })).not.toBeInTheDocument();
    expect(screen.getByText("1 / 1")).toBeInTheDocument();
    expect(document.body.innerHTML).not.toContain("javascript:");
    expect(document.body.innerHTML).not.toContain("data:text/html");
    expect(document.body.innerHTML).not.toContain("data:image/svg+xml");
  });

  it("supports controlled open and reports close requests", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <ImagePreview
        images={IMAGES}
        onOpenChange={onOpenChange}
        open={false}
        trigger={<button type="button">開く</button>}
      />,
    );
    await user.click(screen.getByRole("button", { name: "開く" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    rerender(
      <ImagePreview
        images={IMAGES}
        onOpenChange={onOpenChange}
        open
        trigger={<button type="button">開く</button>}
      />,
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "閉じる" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("supports controlled index and clamps when the image list shrinks", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    const { rerender } = render(
      <ImagePreview defaultOpen images={IMAGES} index={0} onIndexChange={onIndexChange} />,
    );
    await user.click(screen.getByRole("button", { name: "次の画像" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByRole("img", { name: "一枚目" })).toBeInTheDocument();

    rerender(<ImagePreview defaultOpen images={IMAGES} index={1} onIndexChange={onIndexChange} />);
    expect(screen.getByRole("img", { name: "二枚目" })).toBeInTheDocument();

    const { rerender: rerenderUncontrolled } = render(
      <ImagePreview defaultOpen images={IMAGES} initialIndex={2} />,
    );
    expect(
      screen
        .getAllByRole("img", { name: /枚目/u })
        .some((img) => img.getAttribute("alt") === "三枚目"),
    ).toBe(true);

    rerenderUncontrolled(<ImagePreview defaultOpen images={[IMAGES[0]!]} initialIndex={2} />);
    const remainingDialogs = screen.getAllByRole("dialog");
    expect(remainingDialogs.length).toBeGreaterThan(0);
    expect(screen.getByRole("img", { name: "一枚目" })).toBeInTheDocument();
    expect(screen.getByText("1 / 1")).toBeInTheDocument();
  });

  it("shows a placeholder for failed main images and thumbnails", async () => {
    render(<ImagePreview defaultOpen images={IMAGES} />);
    const mainImage = screen.getByRole("img", { name: "一枚目" });
    expect(mainImage.tagName).toBe("IMG");
    fireEvent.error(mainImage);

    const fallback = screen.getByRole("img", { name: "一枚目" });
    expect(fallback.tagName).toBe("DIV");
    expect(screen.getByText("一枚目")).toBeInTheDocument();
    const firstThumbnail = screen.getByRole("button", { name: "画像 1 を表示" });
    expect(firstThumbnail.querySelector("img")).toBeNull();
    expect(firstThumbnail.querySelector("svg")).not.toBeNull();
    expect(
      screen.getByRole("button", { name: "画像 2 を表示" }).querySelector("img"),
    ).not.toBeNull();
    await expectNoAxeViolations(document.body);
  });

  it("has no axe violations when open", async () => {
    render(<ImagePreview defaultOpen images={IMAGES} />);
    await expectNoAxeViolations(document.body);
  });
});
