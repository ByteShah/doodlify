/** Build a recolor montage so a human (or Claude) can SEE that a vectorized part
 *  anchors correctly and recolors cleanly — the verification feedback loop. */

import { darken, lighten } from "@doodlify/core";

export type ColorSet = Record<string, string>;

function colorOf(colors: ColorSet) {
  return (name: string): string => {
    if (colors[name]) return colors[name]!;
    const m = name.match(/^(.*?)(Shadow|Light)$/);
    if (m && colors[m[1]!]) {
      return m[2] === "Shadow" ? darken(colors[m[1]!]!, 12) : lighten(colors[m[1]!]!, 12);
    }
    return "#000000";
  };
}

export function recolor(content: string, colors: ColorSet): string {
  const c = colorOf(colors);
  return content.replace(/\{\{color:([a-zA-Z0-9_]+)\}\}/g, (_, n) => c(n));
}

/** A faint head silhouette so part anchoring is visible in previews. */
const HEAD =
  `<ellipse cx="50" cy="50" rx="26" ry="30" fill="#ffe1cc" stroke="#2b2521" stroke-width="1.6" opacity="0.9"/>`;

export interface MontageOptions {
  frame: number;
  swatches: ColorSet[];
  background?: string[];
  showHead?: boolean;
}

export function montage(content: string, opts: MontageOptions): string {
  const { frame, swatches } = opts;
  const gap = 8;
  const n = swatches.length;
  const W = n * frame + (n + 1) * gap;
  const H = frame + 2 * gap;
  const cells = swatches
    .map((colors, i) => {
      const x = gap + i * (frame + gap);
      const bg = opts.background?.[i % opts.background.length] ?? "#f1f3f5";
      const head = opts.showHead === false ? "" : HEAD;
      return (
        `<svg x="${x}" y="${gap}" width="${frame}" height="${frame}" viewBox="0 0 ${frame} ${frame}">` +
        `<rect width="${frame}" height="${frame}" rx="${frame / 2}" fill="${bg}"/>` +
        head +
        recolor(content, colors) +
        `</svg>`
      );
    })
    .join("");
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<rect width="${W}" height="${H}" fill="#ffffff"/>` +
    cells +
    `</svg>`
  );
}
