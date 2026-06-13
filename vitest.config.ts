import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.{test,spec}.ts"],
    env: { VITE_OPINET_PROXY_URL: "https://proxy.test" },
  },
});
