import { defineConfig } from "vitest/config";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
  test: {
    fsModuleCache: true,
    include: ["src/**/*.test.ts"],
  },
});
