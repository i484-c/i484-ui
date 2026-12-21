import "../src/tokens/tokens.css";
import "../src/tokens/print.css";
import "../src/bridges/svg-art.css";
import "../src/bridges/slides.css";
import "./catalog/docs.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { CatalogApp } from "./catalog/App.tsx";
import catalogFontUrl from "./catalog/fonts/i484CatalogSansJP.woff2?url";

const fontPreload = document.createElement("link");
fontPreload.rel = "preload";
fontPreload.as = "font";
fontPreload.type = "font/woff2";
fontPreload.crossOrigin = "anonymous";
fontPreload.href = catalogFontUrl;
document.head.appendChild(fontPreload);

const rootEl = document.querySelector("#root");
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <CatalogApp />
    </StrictMode>,
  );
}
