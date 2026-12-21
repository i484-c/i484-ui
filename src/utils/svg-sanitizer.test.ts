import { describe, expect, it, vi } from "vitest";

import { prepareI484ArtSvg } from "./svg-sanitizer.ts";

describe("prepareI484ArtSvg", () => {
  it("removes scripts, event handlers, styles, foreignObject and unsafe hrefs", () => {
    const dirty = `
      <svg viewBox="0 0 10 10" onload="alert(1)">
        <script>alert('xss')</script>
        <foreignObject><div xmlns="http://www.w3.org/1999/xhtml">x</div></foreignObject>
        <style>@import url(https://evil.example/a.css);</style>
        <a href="javascript:alert(1)"><path d="M0 0L10 10" /></a>
        <image href="https://evil.example/pixel.png" width="10" height="10" />
        <rect width="10" height="10" fill="url(https://evil.example/f.svg#x)" style="background:url(https://evil.example)" />
        <circle cx="5" cy="5" r="4" fill="url(#grad)" />
      </svg>
    `;
    const clean = prepareI484ArtSvg(dirty, "artprefix");

    expect(clean).not.toMatch(/<script/iu);
    expect(clean).not.toMatch(/onload/iu);
    expect(clean).not.toMatch(/foreignObject/iu);
    expect(clean).not.toMatch(/javascript:/iu);
    expect(clean).not.toMatch(/evil\.example/iu);
    expect(clean).not.toMatch(/\sstyle=/iu);
    expect(clean).toContain("<svg");
    expect(clean).toContain("data-i484-sanitized");
  });

  it("namespaces local ids and rewrites url(#id) / href references", () => {
    const input = `
      <svg viewBox="0 0 64 64">
        <defs>
          <linearGradient id="g1"><stop offset="0" stop-color="#fff" /></linearGradient>
          <clipPath id="clip1"><rect width="32" height="32" /></clipPath>
        </defs>
        <rect fill="url(#g1)" clip-path="url(#clip1)" width="32" height="32" />
        <use href="#clip1" />
      </svg>
    `;
    const a = prepareI484ArtSvg(input, "prefixA");
    const b = prepareI484ArtSvg(input, "prefixB");

    expect(a).toContain('id="prefixA-g1"');
    expect(a).toContain("url(#prefixA-g1)");
    expect(a).toContain("url(#prefixA-clip1)");
    expect(a).not.toContain("<use");
    expect(a).not.toContain('id="g1"');
    expect(b).toContain('id="prefixB-g1"');
    expect(b).not.toContain("prefixA");
  });

  it("drops non-fragment href references and dangling local references", () => {
    const input = `
      <svg viewBox="0 0 10 10">
        <use href="#missing" />
        <use xlink:href="#missing" xmlns:xlink="http://www.w3.org/1999/xlink" />
        <rect fill="url(#missing)" width="4" height="4" />
      </svg>
    `;
    const clean = prepareI484ArtSvg(input, "p");
    expect(clean).not.toContain("#missing");
    expect(clean).toContain('fill="none"');
  });

  it("returns an empty string for non-SVG input and in non-DOM environments", () => {
    expect(prepareI484ArtSvg("<div>not svg</div>", "p")).toBe("");
    expect(prepareI484ArtSvg("", "p")).toBe("");

    vi.stubGlobal("window", undefined);
    try {
      expect(prepareI484ArtSvg('<svg><path d="M0 0" /></svg>', "p")).toBe("");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("keeps a safe built-in-like SVG functional", () => {
    const input = `
      <svg viewBox="0 0 120 90" fill="none">
        <rect x="10" y="10" width="40" height="40" fill="#C23B2B" rx="2" />
        <path d="M20 60H100" stroke="#161616" stroke-width="2" />
      </svg>
    `;
    const clean = prepareI484ArtSvg(input, "art");
    expect(clean).toContain("<svg");
    expect(clean).toContain('fill="#C23B2B"');
    expect(clean).toContain('d="M20 60H100"');
  });
});
