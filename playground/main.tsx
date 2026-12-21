import "../src/tokens/tokens.css";
import "../src/fonts/fonts.css";
import "../src/tokens/print.css";
import "../src/bridges/svg-art.css";
import "../src/bridges/slides.css";
import "./catalog/docs.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { CatalogApp } from "./catalog/App.tsx";

const rootEl = document.querySelector("#root");
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <CatalogApp />
    </StrictMode>,
  );
}
