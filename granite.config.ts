import { defineConfig } from "@apps-in-toss/web-framework/config";

export default defineConfig({
  appName: "oilwhere",
  brand: {
    displayName: "기름어디",
    primaryColor: "#3182F6",
    icon: "",
  },
  web: {
    host: "192.168.0.14",
    port: 5173,
    commands: {
      dev: "vite dev --host",
      build: "vite build",
    },
  },
  permissions: [{ name: "geolocation", access: "access" }],
  outdir: "dist",
});
