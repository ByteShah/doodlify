import { describe, expect, it } from "vitest";
import { createAvatar, type StyleDefinition } from "../src/index.ts";

/** Minimal inline style — core tests must not depend on any art package. */
const fixture: StyleDefinition = {
  canvas: { width: 100, height: 100 },
  layers: ["face", "hair"],
  components: {
    face: {
      variants: {
        round: { content: `<circle cx="50" cy="50" r="40" fill="{{color:skin}}"/>` },
      },
    },
    hair: {
      variants: {
        a: { content: `<rect x="20" y="10" width="60" height="20" fill="{{color:hair}}"/>` },
        b: { content: `<rect x="20" y="10" width="60" height="30" fill="{{color:hair}}"/>` },
        c: { content: `<rect x="20" y="10" width="60" height="40" fill="{{color:hair}}"/>` },
      },
    },
  },
  colors: {
    skin: { values: ["#ffdcc4", "#c98e68", "#a06a45"] },
    hair: { notEqualTo: ["skin"], values: ["#2b2521", "#a06a45", "#d8a64a"] },
  },
};

describe("doodlify engine", () => {
  it("is deterministic: same seed → byte-identical SVG", () => {
    const a = createAvatar(fixture, { seed: "Mia" }).toString();
    const b = createAvatar(fixture, { seed: "Mia" }).toString();
    expect(a).toBe(b);
    expect(a.startsWith("<svg")).toBe(true);
  });

  it("varies output across seeds", () => {
    const seen = new Set<string>();
    for (const s of ["Mia", "Leo", "Aria", "Kai", "Nina"]) {
      seen.add(createAvatar(fixture, { seed: s }).toString());
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it("lets options force a specific variant", () => {
    const json = createAvatar(fixture, { seed: "x", hair: "c" }).toJson();
    expect(json.parts.find((p) => p.key === "hair")?.variant).toBe("c");
  });

  it("honors notEqualTo: hair never equals skin", () => {
    for (let i = 0; i < 300; i++) {
      const { colors } = createAvatar(fixture, { seed: "s" + i }).toJson();
      expect(colors.hair).not.toBe(colors.skin);
    }
  });

  it("applies a palette override for a color group", () => {
    const { colors } = createAvatar(fixture, {
      seed: "fixed",
      hairColor: ["#ff0000"],
    }).toJson();
    expect(colors.hair).toBe("#ff0000");
  });

  it("substitutes recolor tokens (no leftover placeholders)", () => {
    const svg = createAvatar(fixture, { seed: "z" }).toString();
    expect(svg).not.toContain("{{color:");
  });
});
