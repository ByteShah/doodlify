/** Stage 3 — map traced fill colors to semantic roles.
 *
 * Ink (near-black outline) is kept as a literal color so it stays crisp under
 * any palette. The remaining dominant fills are mapped to {{color:ROLE}} tokens,
 * either by area order (`roles`) or by snapping to an explicit color key (`map`). */

import { luminance, normalizeHex } from "@doodlify/core";

export interface ColorizeOptions {
  /** Roles for non-ink fills, applied largest-area first. e.g. ["hair"]. */
  roles: string[];
  /** Explicit marker mapping: hex → role. Overrides area ordering. */
  map?: Record<string, string>;
  inkColor: string;
  /** Luminance at/below which a color is treated as ink. */
  inkThreshold: number;
  /** RGB distance to inkColor at/below which a color is treated as ink. */
  inkDistance: number;
}

export interface PaletteEntry {
  hex: string;
  token: string;
  area: number;
}

interface PathFill {
  raw: string; // fill string exactly as it appears in the markup
  hex: string; // normalized
  area: number; // proxy: total path-data length
}

function rgb(hex: string): [number, number, number] {
  const h = normalizeHex(hex).slice(1);
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function distance(a: string, b: string): number {
  const [r1, g1, b1] = rgb(a);
  const [r2, g2, b2] = rgb(b);
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

function collectFills(svg: string): PathFill[] {
  const byHex = new Map<string, PathFill>();
  const tagRe = /<path\b([^>]*?)\/?>/g;
  let m: RegExpExecArray | null;
  while ((m = tagRe.exec(svg))) {
    const attrs = m[1]!;
    const fill = /\bfill="([^"]+)"/.exec(attrs)?.[1];
    const d = /\bd="([^"]+)"/.exec(attrs)?.[1] ?? "";
    if (!fill || fill === "none") continue;
    const hex = normalizeHex(fill);
    const entry = byHex.get(hex);
    if (entry) entry.area += d.length;
    else byHex.set(hex, { raw: fill, hex, area: d.length });
  }
  return [...byHex.values()];
}

export function tokenizeFills(
  svg: string,
  opts: ColorizeOptions,
): { svg: string; palette: PaletteEntry[] } {
  const fills = collectFills(svg);
  const replacements = new Map<string, string>(); // raw fill → replacement
  const palette: PaletteEntry[] = [];

  if (opts.map && Object.keys(opts.map).length) {
    // Explicit marker mapping: snap each fill to the nearest marker key.
    const keys = Object.keys(opts.map).map((k) => normalizeHex(k));
    for (const f of fills) {
      let best = keys[0]!;
      let bestD = Infinity;
      for (const k of keys) {
        const d = distance(f.hex, k);
        if (d < bestD) {
          bestD = d;
          best = k;
        }
      }
      const role = opts.map[Object.keys(opts.map).find((k) => normalizeHex(k) === best)!]!;
      const token = role === "ink" ? opts.inkColor : `{{color:${role}}}`;
      replacements.set(f.raw, token);
      palette.push({ hex: f.hex, token, area: f.area });
    }
    return { svg: applyReplacements(svg, replacements), palette };
  }

  // Auto: classify ink vs non-ink, then assign roles by area (largest first).
  const ink: PathFill[] = [];
  const fill: PathFill[] = [];
  for (const f of fills) {
    const isInk =
      luminance(f.hex) <= opts.inkThreshold || distance(f.hex, opts.inkColor) <= opts.inkDistance;
    (isInk ? ink : fill).push(f);
  }
  fill.sort((a, b) => b.area - a.area);

  // Dark-on-dark: nothing separable but a role was requested → recolor the
  // largest dark region as that role (outline and fill share the tone).
  if (fill.length === 0 && opts.roles.length && ink.length) {
    ink.sort((a, b) => b.area - a.area);
    fill.push(ink.shift()!);
  }

  for (const f of ink) {
    replacements.set(f.raw, opts.inkColor);
    palette.push({ hex: f.hex, token: opts.inkColor, area: f.area });
  }
  fill.forEach((f, i) => {
    const role = opts.roles[i] ?? opts.roles[opts.roles.length - 1] ?? "fill";
    const token = `{{color:${role}}}`;
    replacements.set(f.raw, token);
    palette.push({ hex: f.hex, token, area: f.area });
  });

  return { svg: applyReplacements(svg, replacements), palette };
}

function applyReplacements(svg: string, replacements: Map<string, string>): string {
  let out = svg;
  for (const [raw, repl] of replacements) {
    out = out.split(`fill="${raw}"`).join(`fill="${repl}"`);
  }
  return out;
}
