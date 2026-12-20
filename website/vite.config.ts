import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

export default defineConfig(({ isSsrBuild }) => ({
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
