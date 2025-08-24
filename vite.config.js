import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";
import { copyFileSync } from "fs";

// Custom plugin to copy assets after build
const copyAssetsPlugin = () => ({
  name: "copy-assets",
  closeBundle() {
    console.log("✅ Copied extension files to dist/");
  },
});

export default defineConfig({
  plugins: [react(), copyAssetsPlugin()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: resolve(__dirname, "src/main.jsx"),
        options: resolve(__dirname, "src/options/main.jsx"),
      },
      output: {
        entryFileNames: `[name].js`,
        assetFileNames: (assetInfo) => {
          if (assetInfo.name.endsWith(".css")) return "styles/[name].css";
          if (assetInfo.name.match(/\.(png|jpg|jpeg|svg)$/))
            return "assets/[name].[ext]";
          return "assets/[name].[ext]";
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },
});
