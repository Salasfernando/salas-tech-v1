import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
    },
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist"),
    emptyOutDir: true,
    chunkSizeWarningLimit: 550,
    rollupOptions: {
      output: {
        // Function form so subpath imports (react-dom/client, gsap/ScrollTrigger,
        // motion-dom) land in the intended long-lived vendor chunks.
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (
            /[\\/]node_modules[\\/](react|react-dom|scheduler|wouter)[\\/]/.test(
              id,
            )
          )
            return "vendor";
          if (
            /[\\/]node_modules[\\/](gsap|framer-motion|motion-dom|motion-utils)[\\/]/.test(
              id,
            )
          )
            return "motion";
          return undefined;
        },
      },
    },
  },
});
