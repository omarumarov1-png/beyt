import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon.svg"],
      manifest: {
        name: "Бейт — персидская поэзия", short_name: "Бейт", lang: "ru", start_url: "./", display: "standalone",
        background_color: "#EEF3F2", theme_color: "#22418C",
        icons: [{ src: "icon-192.png", sizes: "192x192", type: "image/png" }, { src: "icon-512.png", sizes: "512x512", type: "image/png" }, { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }],
      },
      workbox: {
        globPatterns: ["*.{js,css,html,svg,png}", "assets/*", "data/*.json"],
        maximumFileSizeToCacheInBytes: 24 * 1024 * 1024,
        runtimeCaching: [
          { urlPattern: /\/audio\/.+\.mp3$/, handler: "CacheFirst", options: { cacheName: "beyt-audio-v1", rangeRequests: true, expiration: { maxEntries: 6000 } } },
        ],
      },
    }),
  ],
});
