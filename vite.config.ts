import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  server: {
    host: "0.0.0.0",
    port: 5317,
  },
  preview: {
    host: "0.0.0.0",
    port: 5317,
  },
  build: {
    outDir: "dist",
    target: ["chrome108", "es2022"],
  },
});
