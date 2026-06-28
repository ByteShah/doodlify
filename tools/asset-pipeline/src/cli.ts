#!/usr/bin/env -S npx tsx
/** doodlify-vectorize — turn a part image into a recolorable Doodlify component.
 *
 *   tsx src/cli.ts <input.png> --category frontHair --variant bob --roles hair
 *
 * Writes (under --out, default ./out/parts/<category>):
 *   <variant>.svg          recolorable part on the frame (tokens inside)
 *   <variant>.content.txt  the content string to paste into a style's parts.ts
 *   <variant>.preview.png  the part recolored across several palettes
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";

import { Resvg } from "@resvg/resvg-js";
import { type BgMode } from "./bg.ts";
import { type Anchor } from "./normalize.ts";
import { type VectorizeOptions, vectorizePart } from "./pipeline.ts";
import { montage } from "./preview.ts";

const HAIR_SWATCHES = [
  { hair: "#2b2521" },
  { hair: "#6f4a2f" },
  { hair: "#d8a64a" },
  { hair: "#b0413e" },
  { hair: "#5a3e6b" },
];
const BG = ["#b6e3f4", "#ffd5dc", "#d1f4d9", "#ffdfbf", "#e9c8f2"];

function parseMap(s?: string): Record<string, string> | undefined {
  if (!s) return undefined;
  const out: Record<string, string> = {};
  for (const pair of s.split(",")) {
    const [hex, role] = pair.split("=").map((x) => x.trim());
    if (hex && role) out[hex] = role;
  }
  return out;
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      category: { type: "string", default: "part" },
      variant: { type: "string" },
      roles: { type: "string", default: "hair" },
      map: { type: "string" },
      ink: { type: "string", default: "#2b2521" },
      "ink-threshold": { type: "string", default: "0.06" },
      bg: { type: "string", default: "auto" },
      anchor: { type: "string", default: "frame" },
      margin: { type: "string", default: "6" },
      frame: { type: "string", default: "100" },
      out: { type: "string", default: "out/parts" },
    },
  });

  const input = positionals[0];
  if (!input) {
    console.error("Usage: doodlify-vectorize <input.png> --category <cat> --variant <id> --roles hair");
    process.exit(1);
  }
  const category = values.category!;
  const variant = values.variant ?? input.replace(/^.*[/\\]/, "").replace(/\.[^.]+$/, "");

  const opts: VectorizeOptions = {
    input,
    roles: values.roles!.split(",").map((s) => s.trim()).filter(Boolean),
    map: parseMap(values.map),
    inkColor: values.ink,
    inkThreshold: Number(values["ink-threshold"]),
    bg: values.bg as BgMode,
    anchor: values.anchor as Anchor,
    margin: Number(values.margin),
    frame: Number(values.frame),
  };

  const result = await vectorizePart(opts);

  const dir = resolve(values.out!, category);
  mkdirSync(dir, { recursive: true });
  writeFileSync(resolve(dir, `${variant}.svg`), result.svg);
  writeFileSync(resolve(dir, `${variant}.content.txt`), result.content);

  const sheet = montage(result.content, {
    frame: result.frame,
    swatches: HAIR_SWATCHES,
    background: BG,
  });
  const png = new Resvg(sheet, { fitTo: { mode: "zoom", value: 2 } }).render().asPng();
  writeFileSync(resolve(dir, `${variant}.preview.png`), png);

  console.log(`\n✓ ${category}/${variant}  (bg removed: ${result.bgRemoved})`);
  console.log("  palette:");
  for (const p of result.palette) {
    console.log(`    ${p.hex}  →  ${p.token}   (area~${p.area})`);
  }
  console.log(`  wrote ${dir}/${variant}.{svg,content.txt,preview.png}\n`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
