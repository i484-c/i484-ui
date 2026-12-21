import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { useI484I18n, useI484T } from "./i18n.tsx";
import { I484Provider } from "./provider.tsx";

function LocaleProbe() {
  const { dir, formatNumber, locale } = useI484I18n();
  const t = useI484T();
  return (
    <div>
      <span data-testid="close">{t("close")}</span>
      <span data-testid="custom">{t("customKey", "既定値", { count: 3 })}</span>
      <span data-testid="meta">{`${locale}|${dir}|${formatNumber(1234.5)}`}</span>
      <span data-testid="fallback">{t("unknownKey", "フォールバック")}</span>
    </div>
  );
}

afterEach(() => {
  document.documentElement.lang = "";
  document.documentElement.removeAttribute("dir");
});

describe("I484Provider i18n", () => {
  it("provides English messages, locale formatting, and syncs html lang/dir", () => {
    render(
      <I484Provider locale="en" messages={{ customKey: "{count} custom" }}>
        <LocaleProbe />
      </I484Provider>,
    );
    expect(screen.getByTestId("close")).toHaveTextContent("Close");
    expect(screen.getByTestId("custom")).toHaveTextContent("3 custom");
    expect(screen.getByTestId("fallback")).toHaveTextContent("フォールバック");
    expect(screen.getByTestId("meta")).toHaveTextContent(/^en\|ltr\|1,234\.5$/u);
    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");
  });

  it("auto-resolves RTL for right-to-left locales and honours explicit dir", () => {
    const { rerender } = render(
      <I484Provider locale="ar" syncDocument={false}>
        <LocaleProbe />
      </I484Provider>,
    );
    expect(screen.getByTestId("meta")).toHaveTextContent(/^ar\|rtl\|/u);
    expect(screen.getByTestId("close")).toHaveTextContent("閉じる");

    rerender(
      <I484Provider dir="ltr" locale="ar" syncDocument={false}>
        <LocaleProbe />
      </I484Provider>,
    );
    expect(screen.getByTestId("meta")).toHaveTextContent(/^ar\|ltr\|/u);
  });
});
