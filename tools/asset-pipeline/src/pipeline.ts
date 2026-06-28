/** The asset pipeline: a part image → a clean, anchored, recolorable component.
 *
 *   image → bg-removal → trace (vtracer) → optimize geometry → tokenize colors
 *         → fit onto the shared frame → recolorable `content` string. */

import {
  ColorMode,
  type Config,
  Hierarchical,
  PathSimplifyMode,
  vectorize,
} from "@neplex/vectorizer";

import { type BgMode, prepareImage } from "./bg.ts";
import { type ColorizeOptions, type PaletteEntry, tokenizeFills } from "./colorize.ts";
import { type Anchor, frameContent } from "./normalize.ts";
import { optimizeGeometry } from "./optimize.ts";

export interface VectorizeOptions {
  input: string;
  /** Semantic roles for non-ink fills, largest area first. e.g. ["hair"]. */
  roles: string[];
  map?: Record<string, string>;
  inkColor?: string;
  inkThreshold?: number;
  inkDistance?: number;
  bg?: BgMode;
  anchor?: Anchor;
  margin?: number;
  frame?: number;
}

export interface VectorizeResult {
  /** Recolorable `<g transform>…</g>` on the frame — paste as a Variant.content. */
  content: string;
  /** Standalone preview SVG (viewBox 0 0 frame frame). */
  svg: string;
  palette: PaletteEntry[];
  frame: number;
  bgRemoved: boolean;
}

function traceConfig(): Config {
  return {
    colorMode: ColorMode.Color,
    hierarchical: Hierarchical.Stacked,
    filterSpeckle: 4,
    colorPrecision: 6,
    layerDifference: 16,
    mode: PathSimplifyMode.Spline,
    cornerThreshold: 60,
    lengthThreshold: 4,
    maxIterations: 10,
    spliceThreshold: 45,
    pathPrecision: 2,
  };
}

export async function vectorizePart(opts: VectorizeOptions): Promise<VectorizeResult> {
  const frame = opts.frame ?? 100;

  const prep = await prepareImage(opts.input, { bg: opts.bg });
  const traced = (await vectorize(prep.png, traceConfig())).toString();
  const optimized = optimizeGeometry(traced);

  const colorize: ColorizeOptions = {
    roles: opts.roles,
    map: opts.map,
    inkColor: opts.inkColor ?? "#2b2521",
    inkThreshold: opts.inkThreshold ?? 0.06,
    inkDistance: opts.inkDistance ?? 40,
  };
  const { svg: tokenized, palette } = tokenizeFills(optimized, colorize);

  const content = frameContent(
    tokenized,
    { width: prep.width, height: prep.height },
    frame,
    opts.anchor ?? "frame",
    prep.bbox,
    opts.margin ?? 6,
  );

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${frame} ${frame}" fill="none">${content}</svg>`;

  return { content, svg, palette, frame, bgRemoved: prep.bgRemoved };
}
