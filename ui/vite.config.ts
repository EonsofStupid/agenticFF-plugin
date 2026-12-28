import path from "node:path";
import { fileURLToPath } from "node:url";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const INPUT = process.env.INPUT ?? "examples-lab.html";
const isFirstProductionBuild = INPUT === "bot-assignment.html";

export default defineConfig({
  plugins: [svelte(), viteSingleFile()],
  resolve: {
    alias: {
      $lib: path.resolve(rootDir, "src/lib"),
    },
  },
  server: {
    open: "/examples-lab.html",
    port: 5173,
  },
  build: {
    outDir: path.resolve(rootDir, "../dist/ui"),
    emptyOutDir: isFirstProductionBuild,
    cssMinify: true,
    minify: true,
    assetsInlineLimit: 100_000_000,
    rollupOptions: {
      input: path.resolve(rootDir, INPUT),
      output: {
        entryFileNames: "assets/[name].js",
        chunkFileNames: "assets/[name].js",
        assetFileNames: "assets/[name][extname]",
      },
    },
  },
});
