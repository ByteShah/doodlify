/** Stage 2.5 — geometry-only SVG optimization.
 *
 * Runs BEFORE color tokenization, with color conversion disabled, so traced
 * fills keep their exact hex (the colorizer snaps on those) and our
 * {{color:...}} tokens never pass through SVGO. */

import { optimize as svgo } from "svgo";

export function optimizeGeometry(svg: string): string {
  const result = svgo(svg, {
    multipass: true,
    plugins: [
      {
        name: "preset-default",
        params: {
          overrides: {
            convertColors: false, // keep exact fills for the colorizer
          },
        },
      },
    ],
  });
  return result.data;
}
