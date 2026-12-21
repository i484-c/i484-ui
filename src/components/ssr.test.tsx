import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { I484Art } from "./art.tsx";
import { I484Provider } from "./provider.tsx";
import { SlideEmbed } from "./slide-stage.tsx";

describe("SSR safety", () => {
  it("renders I484Provider and I484Art on the server without injecting SVG markup", () => {
    const html = renderToString(
      <I484Provider locale="en" syncDocument={false} theme="dark">
        <I484Art
          label="art"
          svg={`<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>alert(1)</script><rect width="4" height="4" /></svg>`}
        />
      </I484Provider>,
    );
    expect(html).toContain('lang="en"');
    expect(html).toContain('dir="ltr"');
    expect(html).not.toContain("<script");
    expect(html).not.toContain("onload");
    expect(html).not.toContain("<svg");
  });

  it("renders SlideEmbed with the safe sandbox during SSR", () => {
    const html = renderToString(
      <SlideEmbed src="https://example.com/deck" title="Deck intro" />,
    );
    expect(html).toContain("<iframe");
    expect(html).toContain('sandbox="allow-scripts allow-presentation allow-popups allow-forms"');
    expect(html).not.toContain("allow-same-origin");
    expect(html).toContain('referrerPolicy="no-referrer"');
  });
});
