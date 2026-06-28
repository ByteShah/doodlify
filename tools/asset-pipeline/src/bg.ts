/** Stage 1 — load + background removal.
 *
 * Most "part" images arrive on a white or transparent background. We flood-fill
 * near-white pixels that are connected to the border to alpha 0 (so white
 * *inside* the art is preserved), then report the art's bounding box for
 * anchoring. Already-transparent inputs are passed through untouched. */

import sharp from "sharp";

export type BgMode = "white" | "none" | "auto";

export interface PreparedImage {
  /** RGBA PNG with the background keyed to transparent. */
  png: Buffer;
  width: number;
  height: number;
  /** Bounding box of the non-transparent art, in source pixels. */
  bbox: { x: number; y: number; w: number; h: number };
  bgRemoved: boolean;
}

export async function prepareImage(
  input: string,
  opts: { bg?: BgMode; whiteTolerance?: number } = {},
): Promise<PreparedImage> {
  const { data, info } = await sharp(input)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const width = info.width;
  const height = info.height;
  const px = new Uint8ClampedArray(data); // RGBA, mutable
  const tol = opts.whiteTolerance ?? 16;

  let mode: BgMode = opts.bg ?? "auto";
  if (mode === "auto") {
    const corners = [
      0,
      width - 1,
      (height - 1) * width,
      (height - 1) * width + (width - 1),
    ].map((i) => i * 4);
    const allTransparent = corners.every((o) => px[o + 3]! < 10);
    mode = allTransparent ? "none" : "white";
  }

  let bgRemoved = false;
  if (mode === "white") {
    floodFillWhite(px, width, height, tol);
    bgRemoved = true;
  }

  // Bounding box of remaining (non-transparent) pixels.
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (px[(y * width + x) * 4 + 3]! > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) {
    minX = 0;
    minY = 0;
    maxX = width - 1;
    maxY = height - 1;
  }

  const png = await sharp(Buffer.from(px.buffer), {
    raw: { width, height, channels: 4 },
  })
    .png()
    .toBuffer();

  return {
    png,
    width,
    height,
    bbox: { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 },
    bgRemoved,
  };
}

function floodFillWhite(
  px: Uint8ClampedArray,
  width: number,
  height: number,
  tol: number,
): void {
  const isWhite = (o: number) =>
    px[o + 3]! > 0 &&
    px[o]! >= 255 - tol &&
    px[o + 1]! >= 255 - tol &&
    px[o + 2]! >= 255 - tol;

  const stack: number[] = [];
  const push = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    if (isWhite((y * width + x) * 4)) stack.push(x, y);
  };
  for (let x = 0; x < width; x++) {
    push(x, 0);
    push(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    push(0, y);
    push(width - 1, y);
  }
  while (stack.length) {
    const y = stack.pop()!;
    const x = stack.pop()!;
    const o = (y * width + x) * 4;
    if (px[o + 3] === 0 || !isWhite(o)) continue;
    px[o + 3] = 0;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }
}
