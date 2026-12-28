import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

/** The redesign is served under this path of the Atlas workspace's address (atlas.elabs-ai.com/welcome/v2/). */
export const siteBase = "/welcome/v2/";

export default defineConfig(({ isSsrBuild }) => ({
  base: siteBase,
  plugins: [react(), tailwindcss()],
  publicDir: isSsrBuild ? false : "public",
  ssr: { noExternal: [/^@elabs-ai\//] },
  build: isSsrBuild ? {
    target: "node22",
    rollupOptions: { output: { entryFileNames: "prerender.js" } },
  } : {
    target: "es2022",
    rollupOptions: {
      input: {
        home: fileURLToPath(new URL("./index.html", import.meta.url)),
        examples: fileURLToPath(new URL("./examples/index.html", import.meta.url)),
        getStarted: fileURLToPath(new URL("./get-started/index.html", import.meta.url)),
      },
    },
  },
}));
