/** Renderer: a resolved scene → an SVG string. The only place markup is built. */

import type { CoreOptions, ResolvedScene } from "./types.ts";

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Suffix every `id` (and its references) so multiple inline avatars don't collide. */
function randomizeIds(svg: string, salt: string): string {
  const ids = new Set<string>();
  const re = /id="([^"]+)"/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(svg))) ids.add(m[1]!);
  let out = svg;
  for (const id of ids) {
    const nid = `${id}-${salt}`;
    out = out
      .split(`id="${id}"`).join(`id="${nid}"`)
      .split(`url(#${id})`).join(`url(#${nid})`)
      .split(`href="#${id}"`).join(`href="#${nid}"`);
  }
  return out;
}

/** Build the transform applied to the avatar art group: translate → rotate → scale/flip. */
function buildArtTransform(o: CoreOptions, w: number, h: number): string {
  const cx = w / 2;
  const cy = h / 2;
  const out: string[] = [];

  const tx = ((o.translateX ?? 0) / 100) * w;
  const ty = ((o.translateY ?? 0) / 100) * h;
  if (Math.abs(tx) > 0.01 || Math.abs(ty) > 0.01) {
    out.push(`translate(${round2(tx)} ${round2(ty)})`);
  }
  if (o.rotate) out.push(`rotate(${round2(o.rotate)} ${cx} ${cy})`);

  const scale = (o.scale ?? 100) / 100;
  const flipX = o.flip ? -1 : 1;
  if (scale !== 1 || flipX === -1) {
    out.push(
      `translate(${cx} ${cy}) scale(${round2(scale * flipX)} ${round2(scale)}) translate(${-cx} ${-cy})`,
    );
  }
  return out.join(" ");
}

export function render(scene: ResolvedScene, options: CoreOptions): string {
  const { width: w, height: h } = scene;
  const salt = scene.options.seedHash.toString(36);
  const idBase = `dly-${salt}`;

  let partsMarkup = scene.parts
    .map((p) => (p.transform ? `<g transform="${p.transform}">${p.content}</g>` : p.content))
    .join("");
  if (options.randomizeIds) partsMarkup = randomizeIds(partsMarkup, salt);

  const defs: string[] = [];

  // Background
  let bgMarkup = "";
  if (scene.background) {
    const bg = scene.background;
    if (bg.type === "gradientLinear") {
      const gid = `${idBase}-bg`;
      defs.push(
        `<linearGradient id="${gid}" gradientTransform="rotate(${round2(bg.rotation)} 0.5 0.5)">` +
          `<stop offset="0%" stop-color="${bg.c1}"/>` +
          `<stop offset="100%" stop-color="${bg.c2}"/>` +
          `</linearGradient>`,
      );
      bgMarkup = `<rect width="${w}" height="${h}" fill="url(#${gid})"/>`;
    } else {
      bgMarkup = `<rect width="${w}" height="${h}" fill="${bg.c1}"/>`;
    }
  }

  const artTransform = buildArtTransform(options, w, h);
  const artGroup = `<g${artTransform ? ` transform="${artTransform}"` : ""}>${partsMarkup}</g>`;

  // Clip / rounded frame
  const radius = options.radius ?? 0;
  const doClip = options.clip || radius > 0 || (!!scene.background && radius > 0);
  let clipOpen = "";
  let clipClose = "";
  if (doClip) {
    const rx = Math.min((radius / 100) * w, w / 2);
    const cid = `${idBase}-clip`;
    defs.push(
      `<clipPath id="${cid}"><rect width="${w}" height="${h}" rx="${round2(rx)}" ry="${round2(rx)}"/></clipPath>`,
    );
    clipOpen = `<g clip-path="url(#${cid})">`;
    clipClose = "</g>";
  }

  const defsMarkup = defs.length ? `<defs>${defs.join("")}</defs>` : "";
  const sizeAttrs = options.size ? ` width="${options.size}" height="${options.size}"` : "";

  return (
    `<svg xmlns="http://www.w3.org/2000/svg"${sizeAttrs} viewBox="0 0 ${w} ${h}" fill="none">` +
    defsMarkup +
    clipOpen +
    bgMarkup +
    artGroup +
    clipClose +
    `</svg>`
  );
}
