/** End-to-end pipeline demo on synthetic "part assets" (hair shapes on white,
 *  like a real exported asset). Proves: white-bg removal → trace → tokenize →
 *  anchor → recolor. Writes scratch/demo.png. */

import { mkdirSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import { vectorizePart } from "./src/pipeline.ts";
import { montage } from "./src/preview.ts";

mkdirSync("scratch", { recursive: true });

const PARTS: Record<string, string> = {
  bob: "M19,58 C15,34 26,13 50,13 C74,13 85,34 81,58 C80,51 77,45 73,43 C74,48 73,53 71,57 C71,47 70,41 67,39 C63,41 59,40 56,40 C57,35 43,34 44,40 C41,40 37,41 33,39 C30,41 29,47 29,57 C27,53 26,47 27,43 C23,45 20,51 19,58 Z",
  spiky:
    "M22,47 C19,31 23,19 31,16 L35,7 L40,16.5 L45,6.5 L50,16 L55,6.5 L60,16.5 L65,7 L69,16 C77,19 81,31 78,47 C76,40 72,37 68,38 C66,34 60,33 56,36 C52,33 48,33 44,36 C40,33 34,34 32,38 C28,37 24,40 22,47 Z",
};

const SWATCHES = [{ hair: "#2b2521" }, { hair: "#6f4a2f" }, { hair: "#d8a64a" }, { hair: "#b0413e" }, { hair: "#5a3e6b" }];
const BG = ["#b6e3f4", "#ffd5dc", "#d1f4d9", "#ffdfbf", "#e9c8f2"];

const rows: string[] = [];
for (const [id, d] of Object.entries(PARTS)) {
  // 1) Emulate a real exported asset: shape on a WHITE background.
  const src = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#ffffff"/><path d="${d}" fill="#6f4a2f" stroke="#2b2521" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
  const inPng = new Resvg(src, { fitTo: { mode: "width", value: 512 } }).render().asPng();
  const inPath = `scratch/in-${id}.png`;
  writeFileSync(inPath, inPng);

  // 2) Run the pipeline (auto bg removal should detect + key out white).
  const r = await vectorizePart({ input: inPath, roles: ["hair"], bg: "auto", anchor: "frame" });
  console.log(`${id}: bgRemoved=${r.bgRemoved} palette=`, r.palette.map((p) => `${p.hex}->${p.token}`));

  rows.push(montage(r.content, { frame: 100, swatches: SWATCHES, background: BG }));
}

// Stack the per-part montage rows into one image.
const rowH = 116;
const rowW = 5 * 100 + 6 * 8;
const stacked =
  `<svg xmlns="http://www.w3.org/2000/svg" width="${rowW}" height="${rowH * rows.length}" viewBox="0 0 ${rowW} ${rowH * rows.length}">` +
  rows.map((r, i) => `<g transform="translate(0 ${i * rowH})">${r}</g>`).join("") +
  `</svg>`;
const png = new Resvg(stacked, { fitTo: { mode: "zoom", value: 2 } }).render().asPng();
writeFileSync("scratch/demo.png", png);
console.log("wrote scratch/demo.png");
