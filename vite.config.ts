import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? "/i484-ui/" : "/",
  plugins: [react()],
  root: ".",
  build: {
    outDir: "dist-playground",
    // Entry includes React, the shell primitives and generated catalog metadata
    // (~680 KB raw / ~218 KB gzip). Page modules, CommandPalette and gallery demos
    // are split into lazy chunks; keep this guard just above the current entry.
    chunkSizeWarningLimit: 720,
  },
  server: {
    port: 4320,
    strictPort: true,
  },
});
