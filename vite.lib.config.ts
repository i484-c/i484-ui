import path from "node:path";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import dts from "vite-plugin-dts";

export default defineConfig({
  plugins: [
    react(),
    dts({
      include: ["src"],
      rollupTypes: true,
    }),
  ],
  build: {
    lib: {
      entry: {
        index: path.resolve(__dirname, "src/index.ts"),
        tokens: path.resolve(__dirname, "src/tokens/palette.ts"),
        motion: path.resolve(__dirname, "src/tokens/motion.ts"),
      },
      formats: ["es"],
      cssFileName: "i484-ui",
    },
    rollupOptions: {
      external: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "@base-ui/react",
        /^@base-ui\/react\/.*/,
        "@phosphor-icons/react",
        "motion",
        /^motion\/.*/,
      ],
    },
    sourcemap: true,
  },
});
