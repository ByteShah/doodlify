/**
 * Renders a grid of seeded doodle-chibi avatars to:
 *   out/contact.png   — a montage (for quick visual review / verification)
 *   out/contact.html  — a browsable gallery
 *
 * Run: pnpm contact-sheet   (from repo root)
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";

import { Resvg } from "@resvg/resvg-js";
import { createAvatar } from "@doodlify/core";
import { doodleChibi } from "@doodlify/style-doodle-chibi";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolvePath(__dirname, "../../../out");
mkdirSync(OUT, { recursive: true });

const SEEDS = [
  "Mia", "Leo", "Aria", "Kai", "Nina", "Theo",
  "Zoe", "Max", "Luna", "Finn", "Ivy", "Ravi",
  "Sora", "Hugo", "Maya", "Otto", "Elsa", "Noah",
  "Yuki", "Cleo", "Sami", "Remy", "Tara", "Beck",
];

const BACKGROUNDS = [
  "#b6e3f4", "#c0aede", "#ffd5dc", "#ffdfbf",
  "#d1f4d9", "#fde7a9", "#bce3d6", "#e9c8f2",
];

const COLS = 6;
const CELL = 160;
const GAP = 12;
const ROWS = Math.ceil(SEEDS.length / COLS);

const W = COLS * CELL + (COLS + 1) * GAP;
const H = ROWS * CELL + (ROWS + 1) * GAP;

/** Embed an avatar's own <svg> as a nested element at (x,y) with a fixed size. */
function embed(svg: string, x: number, y: number, size: number): string {
  return svg.replace(
    /^<svg /,
    `<svg x="${x}" y="${y}" width="${size}" height="${size}" `,
  );
}

const avatarSvgs = SEEDS.map((seed) => {
  // Pick a gender deterministically from the seed so the set reads coherently.
  const gender = (seed.charCodeAt(0) + seed.length) % 2 === 0 ? "male" : "female";
  return createAvatar(doodleChibi, {
    seed,
    tags: [gender],
    backgroundColor: BACKGROUNDS,
    backgroundType: ["solid", "gradientLinear"],
    backgroundRotation: [0, 35, 70, 160, 200, 340],
    radius: 50,
    clip: true,
  }).toString();
});

// --- Montage PNG -----------------------------------------------------------
const cells = avatarSvgs
  .map((svg, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const x = GAP + col * (CELL + GAP);
    const y = GAP + row * (CELL + GAP);
    return embed(svg, x, y, CELL);
  })
  .join("");

const montage =
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
  `<rect width="${W}" height="${H}" fill="#f6f7f9"/>` +
  cells +
  `</svg>`;

const png = new Resvg(montage, { fitTo: { mode: "width", value: W } })
  .render()
  .asPng();
writeFileSync(resolvePath(OUT, "contact.png"), png);

// --- Browsable HTML gallery ------------------------------------------------
const html =
  `<!doctype html><html><head><meta charset="utf-8"><title>Doodlify — doodle-chibi</title>` +
  `<style>body{margin:0;background:#f6f7f9;font:14px system-ui;color:#333}` +
  `h1{padding:24px 24px 0}.grid{display:grid;grid-template-columns:repeat(${COLS},1fr);gap:${GAP}px;padding:24px}` +
  `.cell{text-align:center}.cell svg{width:100%;height:auto;display:block}` +
  `small{color:#888}</style></head><body>` +
  `<h1>Doodlify · doodle-chibi <small>${SEEDS.length} seeds</small></h1><div class="grid">` +
  SEEDS.map(
    (seed, i) => `<div class="cell">${avatarSvgs[i]}<div><small>${seed}</small></div></div>`,
  ).join("") +
  `</div></body></html>`;
writeFileSync(resolvePath(OUT, "contact.html"), html);

console.log(`Wrote ${SEEDS.length} avatars → out/contact.png and out/contact.html`);
