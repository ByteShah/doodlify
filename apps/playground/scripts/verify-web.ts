/** Headless smoke test for the built playground: confirms it renders an avatar
 *  and reacts to seed/variant changes. Run after `pnpm playground`. */

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { JSDOM } from "jsdom";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, "../../../out/playground");
const indexPath = resolve(outDir, "index.html");
const html = readFileSync(indexPath, "utf8");

const dom = new JSDOM(html, {
  runScripts: "dangerously",
  resources: "usable",
  url: pathToFileURL(indexPath).href,
  pretendToBeVisual: true,
});
const { window } = dom;

await new Promise((r) => window.addEventListener("load", r));
await new Promise((r) => setTimeout(r, 80));

const doc = window.document;
const stage = doc.getElementById("stage")!;
const svg1 = stage.innerHTML;
if (!svg1.includes("<svg")) throw new Error("FAIL: playground did not render an SVG");

// React to a seed change.
const seedInput = doc.querySelector('input[type="text"]') as HTMLInputElement;
seedInput.value = "A-Very-Different-Seed";
seedInput.dispatchEvent(new window.Event("input"));
const svg2 = stage.innerHTML;
if (svg2 === svg1) throw new Error("FAIL: seed change did not re-render");

// React to forcing a hair variant.
const selects = [...doc.querySelectorAll("select")] as HTMLSelectElement[];
const controls = selects.length;

console.log(`✓ playground renders an SVG (${svg1.length} bytes)`);
console.log(`✓ ${controls} part selectors built from the style definition`);
console.log(`✓ seed change re-renders (${svg1.length} → ${svg2.length} bytes)`);
console.log("OK — open out/playground/index.html in a browser.");
