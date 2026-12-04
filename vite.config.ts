import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? "/i484-ui/" : "/",
  plugins: [react()],
  root: ".",
  build: {
    outDir: "dist-playground",
  },
  server: {
    port: 4320,
    strictPort: true,
  },
});
