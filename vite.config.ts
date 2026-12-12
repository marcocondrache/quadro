import path from "node:path";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig, lazyPlugins } from "vite-plus";

const readonlyPatterns = [
  "src/routeTree.gen.ts",
  "src/assets/energy-house.json",
  ".claude/skills/ui-sdk",
];

export default defineConfig({
  // Home Assistant loads the panel from wherever it is hosted, so chunks and
  // assets must resolve against the module URL rather than a fixed base.
  base: "./",
  fmt: {
    ignorePatterns: readonlyPatterns,
  },
  lint: {
    ignorePatterns: readonlyPatterns,
    plugins: ["react", "typescript", "oxc"],
    rules: {
      "typescript/no-explicit-any": "error",
      "typescript/no-non-null-assertion": "error",
    },
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
  plugins: lazyPlugins(() => [
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
      quoteStyle: "double",
    }),
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
  ]),
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  build: {
    target: "es2023",
    rolldownOptions: {
      // index.html is only the standalone dev shell; the build is the panel module.
      input: path.resolve(import.meta.dirname, "src/panel/boot.ts"),
      output: {
        entryFileNames: "boot.js",
        chunkFileNames: "chunks/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash][extname]",
        // Left in boot.js, Vite's preload helper makes every chunk import
        // boot.js by its plain URL, outside the loader's cache busting.
        manualChunks: (id) => (id.includes("vite/preload-helper") ? "preload-helper" : undefined),
      },
    },
  },
});
