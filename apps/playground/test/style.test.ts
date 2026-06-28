import { describe, expect, it } from "vitest";
import { createAvatar } from "@doodlify/core";
import { doodleChibi } from "@doodlify/style-doodle-chibi";

describe("doodle-chibi style", () => {
  it("renders a valid, fully-substituted SVG for the real style", () => {
    const svg = createAvatar(doodleChibi, { seed: "Mia" }).toString();
    expect(svg.startsWith("<svg")).toBe(true);
    expect(svg).toContain("</svg>");
    expect(svg).not.toContain("{{color:");
  });

  it("gender tags gate the hair set and male-only add-ons", () => {
    const MALE = new Set(["shortMessy", "sidePart", "spiky", "curly"]);
    const FEMALE = new Set(["bob", "longStraight", "bun"]);
    for (let i = 0; i < 120; i++) {
      const male = createAvatar(doodleChibi, { seed: "m" + i, tags: ["male"], beardProbability: 80 }).toJson();
      const maleHair = male.parts.find((p) => p.key === "frontHair")!.variant;
      expect(MALE.has(maleHair)).toBe(true);

      const female = createAvatar(doodleChibi, { seed: "f" + i, tags: ["female"], beardProbability: 80 }).toJson();
      const femaleHair = female.parts.find((p) => p.key === "frontHair")!.variant;
      expect(FEMALE.has(femaleHair)).toBe(true);
      // beard is male-only → must never appear on a female avatar
      expect(female.parts.some((p) => p.key === "beard")).toBe(false);
    }
  });

  it("selects every layer from the real definition", () => {
    const { parts } = createAvatar(doodleChibi, {
      seed: "Aria",
      nose: "subtle",
      blush: "soft",
    }).toJson();
    const keys = parts.map((p) => p.key);
    for (const required of ["face", "eyes", "mouth", "frontHair"]) {
      expect(keys).toContain(required);
    }
  });
});
