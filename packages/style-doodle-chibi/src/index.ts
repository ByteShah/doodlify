import type { StyleDefinition } from "@doodlify/core";
import { components } from "./parts.ts";

/**
 * Doodle-chibi — the flagship Doodlify style.
 *
 * Layers render back → front. Swap any part by passing an option, e.g.
 *   createAvatar(doodleChibi, { seed: "Mia", frontHair: "bob", mouth: "smile" })
 */
export const doodleChibi: StyleDefinition = {
  meta: {
    title: "Doodle Chibi",
    name: "doodle-chibi",
    creator: "Doodlify",
    license: { name: "MIT" },
  },
  canvas: { width: 100, height: 100 },
  layers: [
    "backHair",
    "ears",
    "earrings",
    "face",
    "blush",
    "beard",
    "eyebrows",
    "eyes",
    "nose",
    "mouth",
    "frontHair",
    "glasses",
  ],
  components,
  colors: {
    skin: {
      values: ["#ffdcc4", "#f6c8a6", "#e7b18d", "#c98e68", "#a06a45"],
    },
    hair: {
      notEqualTo: ["skin"],
      values: [
        "#2b2521",
        "#4a3527",
        "#6f4a2f",
        "#9c6b3d",
        "#d8a64a",
        "#b0413e",
        "#8a8f99",
        "#5a3e6b",
      ],
    },
    accent: {
      values: ["#e8b84a", "#d7dbe0", "#e58fb0", "#7fb5e6"],
    },
  },
};

export default doodleChibi;
