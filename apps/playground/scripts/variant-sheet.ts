/** Dev tool: render every variant of chosen components in context (face held
 *  constant), so art can be reviewed part-by-part. Writes out/variants.png. */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import { createAvatar, type Options } from "@doodlify/core";
import { doodleChibi } from "@doodlify/style-doodle-chibi";

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../out");
mkdirSync(OUT, { recursive: true });

const base: Options = {
  seed: "ref",
  frontHair: "shortMessy",
  eyes: "round",
  eyebrows: "neutral",
  nose: "subtle",
  mouth: "neutral",
  blush: "soft",
  backHair: "none",
  skinColor: ["#ffdcc4"],
  hairColor: ["#6f4a2f"],
  glassesProbability: 0,
  earringsProbability: 0,
  beardProbability: 0,
};

const comps = doodleChibi.components;
const rows: Array<{ label: string; cells: string[] }> = [
  { label: "frontHair", cells: Object.keys(comps.frontHair!.variants) },
  { label: "eyes", cells: Object.keys(comps.eyes!.variants) },
  { label: "mouth", cells: Object.keys(comps.mouth!.variants) },
  { label: "eyebrows", cells: Object.keys(comps.eyebrows!.variants) },
  { label: "glasses", cells: Object.keys(comps.glasses!.variants) },
  { label: "earrings", cells: Object.keys(comps.earrings!.variants) },
  { label: "beard", cells: Object.keys(comps.beard!.variants) },
];

const CELL = 150;
const GAP = 6;
const maxCols = Math.max(...rows.map((r) => r.cells.length));
const W = maxCols * CELL + (maxCols + 1) * GAP;
const H = rows.length * CELL + (rows.length + 1) * GAP;

function embed(svg: string, x: number, y: number): string {
  return svg.replace(/^<svg /, `<svg x="${x}" y="${y}" width="${CELL}" height="${CELL}" `);
}

let cells = "";
rows.forEach((row, r) => {
  row.cells.forEach((variant, c) => {
    const svg = createAvatar(doodleChibi, {
      ...base,
      [row.label]: variant,
      [`${row.label}Probability`]: 100,
      backgroundColor: ["#eef1f4"],
      radius: 12,
      clip: true,
    }).toString();
    cells += embed(svg, GAP + c * (CELL + GAP), GAP + r * (CELL + GAP));
  });
});

const sheet =
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
  `<rect width="${W}" height="${H}" fill="#ffffff"/>${cells}</svg>`;
writeFileSync(resolve(OUT, "variants.png"), new Resvg(sheet, { fitTo: { mode: "width", value: W } }).render().asPng());
console.log("wrote out/variants.png");
