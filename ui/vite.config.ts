import path from "node:path";
import { fileURLToPath } from "node:url";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

/**
 * MCP App single-file build.
 * Uses Svelte 5 + the SvelteKit `$lib` layout (bridge / components / features)
 * while emitting one self-contained HTML document under ../dist/ui/.
 */
export default defineConfig({
  plugins: [svelte(), viteSingleFile()],
  resolve: {
    alias: {
      $lib: path.resolve(rootDir, "src/lib"),
    },
  },
  build: {
    outDir: path.resolve(rootDir, "../dist/ui"),
    emptyOutDir: true,
    cssMinify: true,
    minify: true,
    assetsInlineLimit: 100_000_000,
    rollupOptions: {
      input: path.resolve(rootDir, "bot-assignment.html"),
      output: {
        entryFileNames: "assets/[name].js",
        chunkFileNames: "assets/[name].js",
        assetFileNames: "assets/[name][extname]",
      },
    },
  },
});
