import { describe, expect, it, vi } from "vitest";

import { prepareI484ArtSvg } from "./svg-sanitizer.ts";

const KNOWN_NAMESPACES = [
  "http://www.w3.org/2000/svg",
  "http://www.w3.org/1999/xlink",
  "http://www.w3.org/XML/1998/namespace",
];

const FORBIDDEN_TAGS = new Set([
  "script",
  "style",
  "foreignobject",
  "iframe",
  "object",
  "embed",
  "a",
  "form",
  "input",
  "button",
  "textarea",
  "select",
  "option",
  "meta",
  "link",
  "base",
  "audio",
  "video",
  "canvas",
  "animate",
  "animatetransform",
  "animatemotion",
  "animatecolor",
  "set",
  "discard",
  "img",
]);

function stripKnownNamespaces(markup: string): string {
  return KNOWN_NAMESPACES.reduce((acc, namespace) => acc.replaceAll(namespace, ""), markup);
}

function parseSvg(markup: string): Document {
  const doc = new DOMParser().parseFromString(markup, "image/svg+xml");
  expect(doc.getElementsByTagName("parsererror")).toHaveLength(0);
  expect(doc.documentElement.localName).toBe("svg");
  return doc;
}

function assertNoDangerousMarkup(clean: string): Document {
  expect(clean).toContain("<svg");
  const doc = parseSvg(clean);
  const elements = Array.from(doc.getElementsByTagName("*"));
  for (const element of elements) {
    expect(FORBIDDEN_TAGS.has(element.localName.toLowerCase())).toBe(false);
    for (const attribute of Array.from(element.attributes)) {
      const name = attribute.name.toLowerCase();
      expect(name.startsWith("on")).toBe(false);
      expect(["style", "srcdoc", "src", "srcset", "action", "formaction"].includes(name)).toBe(
        false,
      );
      if (name === "href" || name.endsWith(":href")) {
        expect(attribute.value.startsWith("#")).toBe(true);
      }
    }
  }
  const withoutNamespaces = stripKnownNamespaces(clean);
  expect(withoutNamespaces).not.toMatch(/\b(?:javascript|vbscript|data)\s*:/iu);
  expect(withoutNamespaces).not.toMatch(/https?:\/\//iu);
  expect(withoutNamespaces).not.toMatch(/\/\/[a-z0-9.-]+\.[a-z]{2,}/iu);
  expect(withoutNamespaces).not.toMatch(/evil\.example/iu);
  return doc;
}

describe("prepareI484ArtSvg adversarial: event handlers", () => {
  it.each([
    `<svg viewBox="0 0 10 10" onload="alert(1)"><rect width="10" height="10" /></svg>`,
    `<svg viewBox="0 0 10 10" ONLOAD="alert(1)"><rect width="10" height="10" /></svg>`,
    `<svg viewBox="0 0 10 10" OnLoad = "alert(1)"><rect onClick="alert(1)" onMouseOver="alert(1)" onFocus="alert(1)" width="10" height="10" /></svg>`,
    `<svg/onload=alert(1)><rect width="10" height="10"/></svg>`,
    `<svg><rect width="10" height="10" onclick="alert(1)"/><circle cx="5" cy="5" r="4" onbegin="alert(1)" onend="alert(1)"/></svg>`,
    `<svg xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:ev="http://www.w3.org/2001/xml-events"><rect xlink:onload="alert(1)" ev:onclick="alert(1)" width="10" height="10"/></svg>`,
  ])("strips event handler attributes from %s", (payload) => {
    const clean = prepareI484ArtSvg(payload, "evt");
    assertNoDangerousMarkup(clean);
    expect(clean).not.toMatch(/alert\(1\)/iu);
  });
});

describe("prepareI484ArtSvg adversarial: forbidden tags and namespaces", () => {
  it.each([
    `<svg><script>alert(1)</script><rect width="10" height="10"/></svg>`,
    `<svg><SCRIPT>alert(1)</SCRIPT><rect width="10" height="10"/></svg>`,
    `<svg><script/><rect width="10" height="10"/></svg>`,
    `<svg><g><svg><script>alert(1)</script></svg></g><rect width="10" height="10"/></svg>`,
    `<svg><foreignObject><div xmlns="http://www.w3.org/1999/xhtml">alert(1)</div></foreignObject><rect width="10" height="10"/></svg>`,
    `<svg><style>@import url(https://evil.example/a.css); rect{fill:red}</style><rect width="10" height="10"/></svg>`,
    `<svg><iframe src="https://evil.example"></iframe><object data="https://evil.example"></object><embed src="https://evil.example"/><rect width="10" height="10"/></svg>`,
    `<svg><a href="javascript:alert(1)"><rect width="10" height="10"/></a><form action="https://evil.example"><input name="x"/><button>go</button></form></svg>`,
    `<svg><animate attributeName="href" to="javascript:alert(1)" dur="1s"/><set attributeName="onload" to="alert(1)"/><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="1s"/><animateMotion path="M0 0"><mpath href="#x"/></animateMotion><animateColor attributeName="fill" from="red" to="blue" dur="1s"/><discard begin="0s"/><rect width="10" height="10"/></svg>`,
    `<svg><desc><![CDATA[<script>alert(1)</script>]]></desc><title><img xmlns="http://www.w3.org/1999/xhtml" src="x" onerror="alert(1)"/></title><rect width="10" height="10"/></svg>`,
    `<svg><meta http-equiv="refresh" content="0;url=https://evil.example"/><link rel="stylesheet" href="https://evil.example/a.css"/><base href="https://evil.example/"/><rect width="10" height="10"/></svg>`,
    `<svg><audio src="https://evil.example/a.mp3"/><video src="https://evil.example/a.mp4"/><canvas width="10" height="10"/><rect width="10" height="10"/></svg>`,
    `<svg xmlns:x="http://www.w3.org/1999/xhtml"><x:script>alert(1)</x:script><x:iframe src="https://evil.example"></x:iframe><rect width="10" height="10"/></svg>`,
    `<svg><desc><img xmlns="http://www.w3.org/1999/xhtml" src="x" onerror="alert(1)"/></desc><rect width="10" height="10"/></svg>`,
    `<svg><p><style><a id="</style><img src=x onerror=alert(1)>"></style></p><rect width="10" height="10"/></svg>`,
  ])("removes forbidden tags from %s", (payload) => {
    const clean = prepareI484ArtSvg(payload, "tag");
    assertNoDangerousMarkup(clean);
  });
});

describe("prepareI484ArtSvg adversarial: hrefs and external references", () => {
  it.each([
    [`<svg><image href="javascript:alert(1)" width="10" height="10"/></svg>`, /alert\(1\)/iu],
    [`<svg><image href="JaVaScRiPt:alert(1)" width="10" height="10"/></svg>`, /alert\(1\)/iu],
    [`<svg><image href="java\tscript:alert(1)" width="10" height="10"/></svg>`, /alert\(1\)/iu],
    [`<svg><image href="java\nscript:alert(1)" width="10" height="10"/></svg>`, /alert\(1\)/iu],
    [`<svg><image href="&#x6a;avascript:alert(1)" width="10" height="10"/></svg>`, /alert\(1\)/iu],
    [
      `<svg><image href="data:image/svg+xml;base64,PHN2Zz4=" width="10" height="10"/></svg>`,
      /data:/iu,
    ],
    [`<svg><image href="data:image/png;base64,AAAA" width="10" height="10"/></svg>`, /data:/iu],
    [`<svg><use href="https://evil.example/s.svg#x"/></svg>`, /evil\.example/iu],
    [`<svg><use href="//evil.example/s.svg#x"/></svg>`, /evil\.example/iu],
    [
      `<svg xmlns:xlink="http://www.w3.org/1999/xlink"><use xlink:href="https://evil.example/s.svg#x"/></svg>`,
      /evil\.example/iu,
    ],
    [
      `<svg xmlns:xlink="http://www.w3.org/1999/xlink"><image xlink:href="data:image/png;base64,AAAA"/></svg>`,
      /data:/iu,
    ],
    [
      `<svg><filter id="f"><feImage href="https://evil.example/p.png"/></filter><rect filter="url(#f)" width="10" height="10"/></svg>`,
      /evil\.example/iu,
    ],
    [`<svg><image HREF="HTTPS://EVIL.EXAMPLE/p.png"/></svg>`, /evil\.example/iu],
    [`<svg><image href="blob:https://evil.example/x"/></svg>`, /evil\.example/iu],
    [`<svg><rect fill="url(javascript:alert(1))" width="10" height="10"/></svg>`, /javascript:/iu],
    [`<svg><rect fill="url(vbscript:msgbox(1))" width="10" height="10"/></svg>`, /vbscript:/iu],
    [
      `<svg><rect fill="url(data:image/svg+xml;base64,PHN2Zz4=)" width="10" height="10"/></svg>`,
      /data:/iu,
    ],
    [
      `<svg><rect filter="url(https://evil.example/f.svg#f)" width="10" height="10"/></svg>`,
      /evil\.example/iu,
    ],
    [
      `<svg><rect fill="url( https://evil.example/a.svg#g )" width="10" height="10"/></svg>`,
      /evil\.example/iu,
    ],
    [
      `<svg><rect style="fill:url(https://evil.example/x)" width="10" height="10"/></svg>`,
      /evil\.example/iu,
    ],
  ])("removes unsafe reference from %s", (payload, forbidden) => {
    const clean = prepareI484ArtSvg(payload, "href");
    assertNoDangerousMarkup(clean);
    expect(clean).not.toMatch(forbidden);
    expect(clean).not.toMatch(/\s(?:xlink:)?href\s*=/iu);
  });

  it.each([
    [`<svg><image href="javascript&#58;alert(1)"/></svg>`, /javascript/iu],
    [`<svg><image href="javascript&amp;colon;alert(1)"/></svg>`, /javascript:/iu],
    [`<svg><image href="&#106;avascript:alert(1)"/></svg>`, /javascript/iu],
    [`<svg><image href="javascript%3aalert(1)"/></svg>`, /alert/iu],
  ])("does not resurrect entity-encoded schemes from %s", (payload, forbidden) => {
    const clean = prepareI484ArtSvg(payload, "ent");
    assertNoDangerousMarkup(clean);
    expect(clean).not.toMatch(forbidden);
    expect(clean).not.toMatch(/\s(?:xlink:)?href\s*=/iu);
  });
});

describe("prepareI484ArtSvg known bypasses (assertions fail until sanitizer is fixed)", () => {
  it.each([
    [
      "uppercase URL() paint server",
      `<svg><rect fill="URL(https://evil.example/x.svg#a)" width="10" height="10"/></svg>`,
      /https:\/\/evil\.example/iu,
    ],
    [
      "mixed-case URL() data URL",
      `<svg><rect fill="uRl(data:image/svg+xml;base64,PHN2Zz4=)" width="10" height="10"/></svg>`,
      /data:image/iu,
    ],
    [
      "CSS-escaped url() paint server",
      `<svg><rect fill="u\\72l(https://evil.example/x.svg#a)" width="10" height="10"/></svg>`,
      /evil\.example/iu,
    ],
    [
      "uppercase URL() filter reference",
      `<svg><filter id="f"><feGaussianBlur stdDeviation="2"/></filter><rect filter="URL(https://evil.example/f.svg#f)" width="10" height="10"/></svg>`,
      /evil\.example/iu,
    ],
  ])("strips external reference using %s", (_label, payload, forbidden) => {
    const clean = prepareI484ArtSvg(payload, "bypass");
    assertNoDangerousMarkup(clean);
    expect(clean).not.toMatch(forbidden);
  });

  it("rewrites URL(#id) case-insensitively to the namespaced id", () => {
    const clean = prepareI484ArtSvg(
      `<svg><defs><linearGradient id="g1"><stop offset="0" stop-color="#fff"/></linearGradient></defs><rect fill="URL(#g1)" width="10" height="10"/></svg>`,
      "prefix",
    );
    assertNoDangerousMarkup(clean);
    expect(clean).toContain('fill="url(#prefix-g1)"');
  });

  it("keeps namespaced ids unique when sanitized local names collide", () => {
    const clean = prepareI484ArtSvg(
      `<svg><defs><linearGradient id="foo"/><linearGradient id="bar"/><linearGradient id="foo-3"/><linearGradient id="foo!"/></defs></svg>`,
      "p",
    );
    const ids = Array.from(clean.matchAll(/\bid="([^"]+)"/gu), (match) => match[1]);
    expect(ids).toHaveLength(4);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("removes duplicate ids from repeated input ids", () => {
    const clean = prepareI484ArtSvg(
      `<svg><defs><linearGradient id="g1"/><linearGradient id="g1"/></defs></svg>`,
      "p",
    );
    const ids = Array.from(clean.matchAll(/\bid="([^"]+)"/gu), (match) => match[1]);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("prepareI484ArtSvg adversarial: IDs, refs and aria", () => {
  it("sanitizes quoted/special id characters without injecting attributes", () => {
    const payload = `<svg viewBox="0 0 10 10"><defs><linearGradient id="g1&quot; onload=&quot;alert(1)"/></defs><rect fill="url(#g1&quot; onload=&quot;alert(1))" width="10" height="10"/></svg>`;
    const clean = prepareI484ArtSvg(payload, `pre"fix'><script>alert(1)</script>`);
    assertNoDangerousMarkup(clean);
    const ids = Array.from(clean.matchAll(/\bid="([^"]*)"/gu), (match) => match[1]);
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      expect(id).toMatch(/^[a-zA-Z0-9_-]+$/u);
    }
    const doc = parseSvg(clean);
    for (const element of Array.from(doc.getElementsByTagName("*"))) {
      for (const attribute of Array.from(element.attributes)) {
        expect(attribute.name.toLowerCase().startsWith("on")).toBe(false);
      }
    }
  });

  it("namespaces ids per prefix and rewrites quoted local url() and href refs", () => {
    const input = `<svg xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 10 10" fill="none"><defs><linearGradient id="g1"><stop offset="0" stop-color="#C23B2B"/></linearGradient><clipPath id="c1"><rect width="10" height="10"/></clipPath></defs><rect width="10" height="10" fill="url( '#g1' )" clip-path='url("#c1")' /><image href="#c1" xlink:href="#c1" width="10" height="10"/><path d="M0 0L10 10" stroke="#161616"/></svg>`;
    const a = prepareI484ArtSvg(input, "alpha");
    const b = prepareI484ArtSvg(input, "beta");

    const docA = assertNoDangerousMarkup(a);
    const rect = docA.getElementsByTagName("rect")[1];
    expect(rect?.getAttribute("fill")).toBe("url('#alpha-g1')");
    expect(rect?.getAttribute("clip-path")).toBe('url("#alpha-c1")');
    const image = docA.getElementsByTagName("image")[0];
    expect(image?.getAttribute("href")).toBe("#alpha-c1");
    expect(image?.getAttribute("xlink:href")).toBe("#alpha-c1");
    expect(a).toContain('id="alpha-g1"');
    expect(a).toContain('id="alpha-c1"');
    expect(b).toContain('id="beta-g1"');
    expect(b).not.toContain("alpha-");
  });

  it("rewrites href entity references to local namespaced ids", () => {
    const clean = prepareI484ArtSvg(
      `<svg><defs><linearGradient id="g1"/></defs><image href="&#35;g1" width="10" height="10"/></svg>`,
      "p",
    );
    assertNoDangerousMarkup(clean);
    expect(clean).toContain('href="#p-g1"');
  });

  it("rewrites aria-labelledby/aria-describedby case-sensitively", () => {
    const clean = prepareI484ArtSvg(
      `<svg viewBox="0 0 10 10"><title id="t1">One</title><desc id="t2">Two</desc><rect aria-labelledby="t1 t2 missing" aria-describedby="T1 t2" width="10" height="10"/></svg>`,
      "p",
    );
    const doc = assertNoDangerousMarkup(clean);
    const rect = doc.getElementsByTagName("rect")[0];
    expect(rect?.getAttribute("aria-labelledby")).toBe("p-t1 p-t2 missing");
    expect(rect?.getAttribute("aria-describedby")).toBe("T1 p-t2");
  });

  it("does not resolve references case-insensitively", () => {
    const clean = prepareI484ArtSvg(
      `<svg><defs><linearGradient id="g1"/></defs><rect fill="url(#G1)" width="10" height="10"/></svg>`,
      "p",
    );
    assertNoDangerousMarkup(clean);
    expect(clean).not.toContain("#G1");
    expect(clean).toContain('fill="none"');
  });

  it("falls back to a safe prefix when idPrefix is empty or hostile", () => {
    const clean = prepareI484ArtSvg(
      `<svg><defs><linearGradient id="g1"/></defs><rect fill="url(#g1)" width="10" height="10"/></svg>`,
      `" onload="alert(1)`,
    );
    assertNoDangerousMarkup(clean);
    expect(clean).toMatch(/id="[a-zA-Z0-9_-]+-g1"/u);
  });
});

describe("prepareI484ArtSvg adversarial: malformed, SSR and large inputs", () => {
  it.each([
    `<svg viewBox="0 0 10 10"><rect width="10" height="10"`,
    `<svg><g><rect width="10" height="10"></svg><script>alert(1)</script>`,
    `<!-- <svg onload=alert(1)> --><div>nope</div>`,
    `plain text`,
    `<svg><rect width="10" height="10"/></svg><script>alert(1)</script>`,
    `<<<svg><rect width="10" height="10"/></svg>>>`,
  ])("handles broken or malformed markup safely: %s", (payload) => {
    const clean = prepareI484ArtSvg(payload, "broken");
    if (clean.length > 0) {
      assertNoDangerousMarkup(clean);
    }
    expect(clean).not.toMatch(/<script/iu);
    expect(clean).not.toMatch(/alert\(1\)/iu);
    expect(clean).not.toMatch(/\sonload\s*=/iu);
  });

  it("returns empty string for non-string runtime inputs", () => {
    expect(prepareI484ArtSvg(null as unknown as string, "p")).toBe("");
    expect(prepareI484ArtSvg(undefined as unknown as string, "p")).toBe("");
    expect(prepareI484ArtSvg(42 as unknown as string, "p")).toBe("");
    expect(prepareI484ArtSvg("<svg/>", "p")).not.toContain("<script");
  });

  it("returns empty string when document is unavailable", () => {
    vi.stubGlobal("document", undefined);
    try {
      expect(prepareI484ArtSvg(`<svg><rect width="10" height="10"/></svg>`, "ssr")).toBe("");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("sanitizes a large SVG payload without losing safety", () => {
    const rects = Array.from(
      { length: 1500 },
      (_, index) =>
        `<rect x="${index}" y="${index}" width="2" height="2" onload="alert(1)" fill="url(https://evil.example/x.svg#${index})"/>`,
    ).join("");
    const clean = prepareI484ArtSvg(
      `<svg viewBox="0 0 1000 1000"><script>alert(1)</script>${rects}</svg>`,
      "big",
    );
    assertNoDangerousMarkup(clean);
    expect(clean).not.toMatch(/alert\(1\)/iu);
    expect((clean.match(/<rect\b/gu) ?? []).length).toBe(1500);
  });

  it("keeps safe built-in-style SVG content intact", () => {
    const clean = prepareI484ArtSvg(
      `<svg viewBox="0 0 120 90" fill="none"><rect x="10" y="10" width="40" height="40" fill="#C23B2B" rx="2"/><path d="M20 60H100" stroke="#161616" stroke-width="2"/></svg>`,
      "safe",
    );
    assertNoDangerousMarkup(clean);
    expect(clean).toContain('fill="#C23B2B"');
    expect(clean).toContain('d="M20 60H100"');
  });
});
