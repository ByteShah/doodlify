/** Bundle the interactive playground into a single static page (no server needed).
 *  Run: pnpm playground   →   open out/playground/index.html */

import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = dirname(fileURLToPath(import.meta.url));
const web = resolve(here, "../web");
const outDir = resolve(here, "../../../out/playground");
mkdirSync(outDir, { recursive: true });

await build({
  entryPoints: [resolve(web, "entry.ts")],
  bundle: true,
  format: "iife",
  target: "es2020",
  outfile: resolve(outDir, "app.js"),
});

copyFileSync(resolve(web, "index.html"), resolve(outDir, "index.html"));
console.log("Playground built → out/playground/index.html  (open it in a browser)");
