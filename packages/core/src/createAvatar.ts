import { Avatar } from "./avatar.ts";
import { Prng } from "./prng.ts";
import { render } from "./renderer.ts";
import { resolve } from "./resolver.ts";
import type { Options, StyleDefinition } from "./types.ts";

/**
 * Compose a deterministic doodle avatar from a style definition.
 *
 * @example
 * const avatar = createAvatar(doodleChibi, { seed: "Mia", backgroundColor: ["b6e3f4"] });
 * const svg = avatar.toString();
 */
export function createAvatar(style: StyleDefinition, options: Options = {}): Avatar {
  const prng = new Prng(options.seed ?? "");
  const scene = resolve(style, prng, options);
  const svg = render(scene, options);
  return new Avatar(svg, scene.options);
}
