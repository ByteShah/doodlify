/** Stage 4 — fit the traced paths onto the shared canvas frame.
 *
 * anchor "frame": the input was authored on the full template frame; we just
 *   scale source-pixels → frame units, preserving position. (Recommended.)
 * anchor "fit": the input is a loose/cropped part; we trim to its bbox and
 *   center it within the frame with a margin. */

const round = (n: number) => Math.round(n * 1000) / 1000;

export type Anchor = "frame" | "fit";

export function frameContent(
  tracedSvg: string,
  src: { width: number; height: number },
  frame: number,
  anchor: Anchor,
  bbox: { x: number; y: number; w: number; h: number },
  margin: number,
): string {
  const inner = tracedSvg
    .replace(/^[\s\S]*?<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .replace(/<\?xml[^>]*\?>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();

  let transform: string;
  if (anchor === "frame") {
    const s = frame / Math.max(src.width, src.height);
    transform = `scale(${round(s)})`;
  } else {
    const avail = frame - 2 * margin;
    const s = avail / Math.max(bbox.w, bbox.h);
    const tx = margin + (avail - bbox.w * s) / 2 - bbox.x * s;
    const ty = margin + (avail - bbox.h * s) / 2 - bbox.y * s;
    transform = `translate(${round(tx)} ${round(ty)}) scale(${round(s)})`;
  }

  return `<g transform="${transform}">${inner}</g>`;
}
