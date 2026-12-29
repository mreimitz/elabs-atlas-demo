import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { siteBase } from "./vite.config";

/**
 * The Atlas Sites design mockup, at <siteBase>sites-mockup/.
 *
 * It is built on its own, after the public pages, and added to the same dist tree. A fourth
 * input in vite.config.ts would make Rollup share chunks between the mockup and the public
 * pages, which would change the files those pages load. Built apart, their files stay
 * byte for byte what they were.
 */
export default defineConfig({
  base: siteBase,
  plugins: [react(), tailwindcss()],
  publicDir: false,
  build: {
    target: "es2022",
    outDir: "dist",
    emptyOutDir: false,
    rollupOptions: {
      input: {
        sitesMockup: fileURLToPath(new URL("./sites-mockup/index.html", import.meta.url)),
      },
    },
  },
});
