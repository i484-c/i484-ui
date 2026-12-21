import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? "/i484-ui/" : "/",
  plugins: [react()],
  root: ".",
  build: {
    outDir: "dist-playground",
    // The shared component library is ~0.8 MB raw / ~0.26 MB gzip; page modules
    // are split into lazy chunks by the catalog router below.
    chunkSizeWarningLimit: 900,
  },
  server: {
    port: 4320,
    strictPort: true,
  },
});
