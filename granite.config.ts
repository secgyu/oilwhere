import { defineConfig } from "@apps-in-toss/web-framework/config";

export default defineConfig({
  appName: "oilwhere",
  brand: {
    displayName: "기름어디",
    primaryColor: "#3182F6",
    icon: "https://static.toss.im/appsintoss/45211/9ff3362e-fabb-496c-a8f4-a9f4bdd7d91e.png",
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
