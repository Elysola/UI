import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import dts from "vite-plugin-dts";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const sourceRoot = fileURLToPath(new URL("./src", import.meta.url));

export default defineConfig({
  plugins: [
    vue(),
    dts({
      tsconfigPath: "./tsconfig.json",
      insertTypesEntry: true,
    }),
  ],
  build: {
    lib: {
      entry: {
        index: resolve(sourceRoot, "index.ts"),
        "icons/index": resolve(sourceRoot, "icons/index.ts"),
        "markdown/index": resolve(sourceRoot, "markdown/index.ts"),
        "nuxt/index": resolve(sourceRoot, "nuxt/index.ts"),
      },
      formats: ["es"],
    },
    rollupOptions: {
      external: [
        "vue",
        "@nuxt/kit",
        "reka-ui",
        "lucide-vue-next",
        /^node:/,
        /^shiki(\/.*)?$/,
        "tailwind-merge",
        "clsx",
        "unified",
        "remark-parse",
        "remark-gfm",
        "remark-directive",
        "unist-util-visit",
        "mdast-util-to-string",
      ],
      output: {
        chunkFileNames: "chunks/[name]-[hash].js",
        entryFileNames: "[name].js",
        assetFileNames: "assets/[name][extname]",
      },
    },
  },
  resolve: {
    alias: {
      "@": sourceRoot,
    },
  },
});
