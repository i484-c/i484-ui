import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { PlaygroundApp } from "./app.tsx";

const rootEl = document.querySelector("#root");
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <PlaygroundApp />
    </StrictMode>
  );
}
