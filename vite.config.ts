import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";
import { voidPlugin } from "void";

import fmt from "./oxfmt.config.ts";
import lint from "./oxlint.config.ts";

export default defineConfig(({ mode }) => ({
  fmt,
  lint,
  plugins:
    mode === "test"
      ? []
      : [tailwindcss(), voidPlugin(), tanstackStart(), react()],
  server: { port: 3000, strictPort: true },
  staged: { "*": "vp check --fix" },
  test: { include: ["src/**/*.test.ts"] },
}));
