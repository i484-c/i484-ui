import "../src/tokens/tokens.css";
import "../src/fonts/fonts.css";
import "../src/tokens/print.css";
import "../src/bridges/svg-art.css";
import "../src/bridges/slides.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { PlaygroundApp } from "./app.tsx";

const rootEl = document.querySelector("#root");
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <PlaygroundApp />
    </StrictMode>,
  );
}
