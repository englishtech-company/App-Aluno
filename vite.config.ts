import { fileURLToPath, URL } from "node:url";

import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  const proxy = {
    "/api": {
      target: env.VITE_API_PROXY_TARGET || "http://localhost:8088",
      changeOrigin: true,
      secure: false,
    },
  };

  return {
    base: "/",
    plugins: [vue()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    server: {
      host: "0.0.0.0",
      port: Number(env.VITE_PORT || 5175),
      strictPort: true,
      proxy,
    },
    preview: {
      host: "0.0.0.0",
      port: Number(env.VITE_PORT || 5175),
      strictPort: true,
      proxy,
    },
  };
});
