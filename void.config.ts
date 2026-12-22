import { defineConfig } from "void/config";

export default defineConfig({
  cloudflare: {
    compatibility_date: "2026-12-01",
    compatibility_flags: ["nodejs_compat"],
    name: "app",
    preview_urls: false,
    routes: [],
    workers_dev: true,
  },
});
