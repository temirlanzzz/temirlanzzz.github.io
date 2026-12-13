// Builds the NERV-styled version of the portfolio into ../nerv (served at /nerv/).
// Projects and resume lines are read from the main ../index.html at build time,
// so both versions always show the same work.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const MAIN = fileURLToPath(new URL("../index.html", import.meta.url));

function portfolioData() {
  const id = "virtual:portfolio";
  return {
    name: "portfolio-data",
    resolveId: (s) => (s === id ? "\0" + id : null),
    load(s) {
      if (s !== "\0" + id) return null;
      this.addWatchFile(MAIN);
      const html = readFileSync(MAIN, "utf8");
      const projects = vm.runInNewContext(html.match(/const GHUB=[\s\S]*?\n\];/)[0] + ";P");
      const docs = vm.runInNewContext(html.match(/const DOCS=\[[\s\S]*?\]\];/)[0] + ";DOCS");
      return `export const projects = ${JSON.stringify(projects)};\nexport const docs = ${JSON.stringify(docs)};`;
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [react(), portfolioData()],
  build: { outDir: "../nerv", emptyOutDir: true, chunkSizeWarningLimit: 900 },
});
