/**
 * Doodle-chibi parts — hand-authored placeholder art on a shared 100×100 frame.
 *
 * These are first-pass vector parts that prove the layering/recolor/seed
 * pipeline. They will be replaced, part-for-part, by the production art
 * (AI-generated → vectorized → cleaned) without any engine change: every part
 * stays on the same frame, uses {{color:NAME}} for recolorable fills, and keeps
 * its ink outline a literal near-black so it stays crisp under any palette.
 */

import type { Component } from "@doodlify/core";

const O = "#2b2521"; // ink outline (literal, never recolored)

// Filled-with-ink-outline (skin, hair, etc.)
const ink = `stroke="${O}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
// Open stroke of width w
const line = (w: number) =>
  `stroke="${O}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;

const hair = (d: string, extra = "") =>
  `<path d="${d}" fill="{{color:hair}}" ${ink}/>${extra}`;

export const face: Component = {
  variants: {
    round: {
      content:
        `<path d="M50,19.5 C65,19.5 76,29 76,45 C76,61.5 66.5,80 50,80 C33.5,80 24,61.5 24,45 C24,29 35,19.5 50,19.5 Z" fill="{{color:skin}}" ${ink}/>`,
    },
  },
};

export const ears: Component = {
  variants: {
    default: {
      content:
        `<path d="M26.5,46 C20.5,44.5 18,51 21,56 C23,59.5 26.5,57.5 27.8,53 Z" fill="{{color:skin}}" ${ink}/>` +
        `<path d="M73.5,46 C79.5,44.5 82,51 79,56 C77,59.5 73.5,57.5 72.2,53 Z" fill="{{color:skin}}" ${ink}/>` +
        `<path d="M23.6,49 C22.2,51 22.6,54 24.2,55" ${line(1.7)}/>` +
        `<path d="M76.4,49 C77.8,51 77.4,54 75.8,55" ${line(1.7)}/>`,
    },
  },
};

const cheek = (cx: number) =>
  `<ellipse cx="${cx}" cy="63.5" rx="5.4" ry="3" fill="#ff9e9e" opacity="0.6"/>` +
  `<g stroke="#f6817f" stroke-width="1" stroke-linecap="round" opacity="0.85">` +
  `<path d="M${cx - 3},64.4 l2,-2.2"/><path d="M${cx},65 l2,-2.2"/><path d="M${cx + 3},64.4 l2,-2.2"/>` +
  `</g>`;

export const blush: Component = {
  probability: 80,
  variants: {
    soft: { content: cheek(33.5) + cheek(66.5) },
  },
};

export const eyebrows: Component = {
  variants: {
    neutral: {
      content:
        `<path d="M33.5,41 Q39,38.6 44.5,40.8" ${line(2.4)}/>` +
        `<path d="M55.5,40.8 Q61,38.6 66.5,41" ${line(2.4)}/>`,
    },
    raised: {
      weight: 0.7,
      content:
        `<path d="M33.5,39.4 Q39,36.8 44.5,39" ${line(2.4)}/>` +
        `<path d="M55.5,39 Q61,36.8 66.5,39.4" ${line(2.4)}/>`,
    },
    flat: {
      weight: 0.6,
      content:
        `<path d="M34,40.6 L44.2,40.6" ${line(2.4)}/>` +
        `<path d="M55.8,40.6 L66,40.6" ${line(2.4)}/>`,
    },
  },
};

export const eyes: Component = {
  variants: {
    round: {
      content:
        `<ellipse cx="38.5" cy="50.5" rx="5.4" ry="7.4" fill="${O}"/><circle cx="36.4" cy="47.4" r="1.9" fill="#fff"/>` +
        `<ellipse cx="61.5" cy="50.5" rx="5.4" ry="7.4" fill="${O}"/><circle cx="59.4" cy="47.4" r="1.9" fill="#fff"/>`,
    },
    wide: {
      weight: 0.8,
      content:
        `<ellipse cx="39" cy="51" rx="5.6" ry="7.4" fill="${O}"/><circle cx="36.8" cy="47.6" r="2" fill="#fff"/><circle cx="40.6" cy="53.4" r="0.95" fill="#fff"/>` +
        `<ellipse cx="61" cy="51" rx="5.6" ry="7.4" fill="${O}"/><circle cx="58.8" cy="47.6" r="2" fill="#fff"/><circle cx="62.6" cy="53.4" r="0.95" fill="#fff"/>`,
    },
    happy: {
      weight: 0.8,
      content:
        `<path d="M34,53 Q39,46.5 44,53" ${line(2.8)}/>` +
        `<path d="M56,53 Q61,46.5 66,53" ${line(2.8)}/>`,
    },
    sleepy: {
      weight: 0.5,
      content:
        `<ellipse cx="39" cy="52" rx="5" ry="4.4" fill="${O}"/>` +
        `<path d="M33.6,50 Q39,46.6 44.4,50 L44.4,51 Q39,48 33.6,51 Z" fill="{{color:skin}}"/>` +
        `<path d="M33.6,49.6 Q39,46.4 44.4,49.6" ${line(2)}/>` +
        `<ellipse cx="61" cy="52" rx="5" ry="4.4" fill="${O}"/>` +
        `<path d="M55.6,50 Q61,46.6 66.4,50 L66.4,51 Q61,48 55.6,51 Z" fill="{{color:skin}}"/>` +
        `<path d="M55.6,49.6 Q61,46.4 66.4,49.6" ${line(2)}/>`,
    },
  },
};

export const nose: Component = {
  probability: 85,
  variants: {
    subtle: { content: `<path d="M48.8,58.5 Q50.2,61.2 51.7,59.3" ${line(1.8)}/>` },
    dot: { weight: 0.5, content: `<circle cx="50" cy="59.6" r="1.1" fill="${O}"/>` },
  },
};

export const mouth: Component = {
  variants: {
    neutral: { content: `<path d="M45,68 Q50,70.6 55,68" ${line(2.4)}/>` },
    smile: { content: `<path d="M43,66.8 Q50,73 57,66.8" ${line(2.4)}/>` },
    grin: {
      weight: 0.7,
      content: `<path d="M43,66.5 Q50,73.5 57,66.5 Q50,69 43,66.5 Z" fill="#fff" ${ink}/>`,
    },
    open: {
      weight: 0.6,
      content: `<path d="M46.5,67 Q50,66.6 53.5,67 Q52.5,73.2 50,73.2 Q47.5,73.2 46.5,67 Z" fill="#7a3b39" ${ink}/>`,
    },
    cat: {
      weight: 0.5,
      content: `<path d="M45,67.6 Q48,70.6 50,67.9 Q52,70.6 55,67.6" ${line(2.2)}/>`,
    },
  },
};

/** Volume that sits BEHIND the head (chosen independently; usually none). */
export const backHair: Component = {
  variants: {
    none: { weight: 3, content: "" },
    long: {
      weight: 1,
      tags: ["female"],
      content: hair(
        `M20,42 C20,18 36,11 50,11 C64,11 80,18 80,42 C84,60 82,84 75,88 C71,82 71,62 67,52 C71,42 60,36 50,36 C40,36 29,42 33,52 C29,62 29,82 25,88 C18,84 16,60 20,42 Z`,
      ),
    },
  },
};

/** Hair on top of / in front of the head. */
export const frontHair: Component = {
  rotate: { min: -1.5, max: 1.5 },
  variants: {
    shortMessy: {
      tags: ["male"],
      content: hair(
        `M22,46 C18,28 30,13 50,13 C70,13 82,28 78,46 C76,40 72,36 68,37 C70,33 66,30 62,33 C61,30 57,29 54,33 C53,30 49,30 47,34 C45,30 41,30 39,34 C37,31 33,32 32,36 C30,33 25,35 24,40 C23,42 22,44 22,46 Z`,
      ),
    },
    sidePart: {
      tags: ["male"],
      content: hair(
        `M22,46 C18,30 30,13 50,13 C71,13 82,30 78,46 C77,41 74,38 70,38 C72,33 63,29 55,34 C58,30 40,29 35,36 C33,34 29,36 28,41 C26,42 23,43 22,46 Z`,
      ),
    },
    spiky: {
      weight: 0.9,
      tags: ["male"],
      content: hair(
        `M22,47 C19,31 23,19 31,16 L35,7 L40,16.5 L45,6.5 L50,16 L55,6.5 L60,16.5 L65,7 L69,16 C77,19 81,31 78,47 C76,40 72,37 68,38 C66,34 60,33 56,36 C52,33 48,33 44,36 C40,33 34,34 32,38 C28,37 24,40 22,47 Z`,
      ),
    },
    curly: {
      weight: 0.8,
      tags: ["male"],
      content: hair(
        `M23,49 C17,46 18,38 24,36 C21,30 27,24 33,26 C33,19 42,16 47,21 C50,15 58,16 60,21 C67,17 75,21 73,28 C79,28 81,37 75,40 C80,43 77,50 72,48 C73,43 69,40 65,41 C66,36 60,34 56,37 C53,33 47,33 44,37 C40,34 34,35 33,40 C30,37 25,40 27,46 Z`,
      ),
    },
    bob: {
      weight: 0.9,
      tags: ["female"],
      content: hair(
        `M18,70 C14,40 22,13 50,13 C78,13 86,40 82,70 C82,61 80,53 75,49 C74,42 70,39 66,40 C64,38 60,38 57,40 C54,38 46,38 43,40 C40,38 36,38 34,40 C30,39 26,42 25,49 C20,53 18,61 18,70 Z`,
      ),
    },
    longStraight: {
      weight: 0.9,
      tags: ["female"],
      content: hair(
        `M18,82 C14,46 18,14 50,14 C82,14 86,46 82,82 C82,66 80,52 76,46 C77,40 74,38 70,39 C72,34 62,30 56,35 C58,31 42,31 44,35 C38,30 28,34 30,39 C26,38 23,40 24,46 C20,52 18,66 18,82 Z`,
      ),
    },
    bun: {
      weight: 0.7,
      tags: ["female"],
      content:
        // crown: slicked-back hair filling the whole top, soft center peak hairline
        hair(
          `M23,46 C20,30 30,15 50,14 C70,15 80,30 77,46 C75,38 71,35 66,35 C61,30 54,31 50,33 C46,31 39,30 34,35 C29,35 25,38 23,46 Z`,
        ) +
        // the bun knob on top (overlaps the crown so it reads connected)
        `<circle cx="50" cy="12.5" r="7.8" fill="{{color:hair}}" ${ink}/>` +
        `<path d="M44,18.5 Q50,15.5 56,18.5" ${line(1.4)}/>`,
    },
  },
};

// --- Optional add-ons ------------------------------------------------------

export const beard: Component = {
  probability: 32,
  variants: {
    stubble: {
      tags: ["male"],
      content: `<path d="M27.5,53 C29,66 39,79 50,80 C61,79 71,66 72.5,53 C70,61 64,67 58,69 C56,67 44,67 42,69 C36,67 30,61 27.5,53 Z" fill="{{color:hair}}" opacity="0.32"/>`,
    },
    full: {
      tags: ["male"],
      weight: 0.9,
      content:
        `<path d="M27,52 C28.5,67 39,80.5 50,81.5 C61,80.5 71.5,67 73,52 C71,61 65,67 59,69 C57,66.5 53,65.5 50,65.5 C47,65.5 43,66.5 41,69 C35,67 29,61 27,52 Z" fill="{{color:hair}}" ${ink}/>` +
        `<path d="M41,65.5 Q45.5,63.4 50,65 Q54.5,63.4 59,65.5 Q54.5,68.5 50,67.2 Q45.5,68.5 41,65.5 Z" fill="{{color:hair}}" ${ink}/>`,
    },
    mustache: {
      tags: ["male"],
      weight: 0.8,
      content: `<path d="M41,65.6 Q45.5,63.2 50,65 Q54.5,63.2 59,65.6 Q54.5,69 50,67.4 Q45.5,69 41,65.6 Z" fill="{{color:hair}}" ${ink}/>`,
    },
  },
};

export const glasses: Component = {
  probability: 22,
  variants: {
    round: {
      content:
        `<g fill="none" stroke="#34302c" stroke-width="2.4">` +
        `<circle cx="38.5" cy="50.5" r="8.4"/><circle cx="61.5" cy="50.5" r="8.4"/>` +
        `<path d="M46.9,49.8 Q50,47.6 53.1,49.8"/>` +
        `<path d="M30.1,49 L24,47.4"/><path d="M69.9,49 L76,47.4"/>` +
        `</g>` +
        `<circle cx="35.6" cy="47.6" r="1.4" fill="#ffffff" opacity="0.65"/>` +
        `<circle cx="58.6" cy="47.6" r="1.4" fill="#ffffff" opacity="0.65"/>`,
    },
    square: {
      weight: 0.9,
      content:
        `<g fill="none" stroke="#34302c" stroke-width="2.4">` +
        `<rect x="30.2" y="44.2" width="16.6" height="12.8" rx="3.2"/>` +
        `<rect x="53.2" y="44.2" width="16.6" height="12.8" rx="3.2"/>` +
        `<path d="M46.8,49 Q50,47.2 53.2,49"/>` +
        `<path d="M30.2,48 L24,46.6"/><path d="M69.8,48 L76,46.6"/>` +
        `</g>`,
    },
  },
};

export const earrings: Component = {
  probability: 28,
  variants: {
    studs: {
      content:
        `<circle cx="21.4" cy="58.6" r="2" fill="{{color:accent}}" stroke="${O}" stroke-width="0.8"/>` +
        `<circle cx="78.6" cy="58.6" r="2" fill="{{color:accent}}" stroke="${O}" stroke-width="0.8"/>`,
    },
    hoops: {
      weight: 0.9,
      content:
        `<circle cx="21.4" cy="60" r="3" fill="none" stroke="{{color:accent}}" stroke-width="1.5"/>` +
        `<circle cx="78.6" cy="60" r="3" fill="none" stroke="{{color:accent}}" stroke-width="1.5"/>`,
    },
  },
};

export const components: Record<string, Component> = {
  backHair,
  ears,
  earrings,
  face,
  blush,
  beard,
  eyebrows,
  eyes,
  nose,
  mouth,
  frontHair,
  glasses,
};
