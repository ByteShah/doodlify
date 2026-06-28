/** Resolver: turns (style + options + prng) into a concrete scene —
 *  which variant per component, resolved colors, transforms, background. */

import { darken, lighten, normalizeHex } from "./color.ts";
import { fnv1a, Prng } from "./prng.ts";
import type {
  BackgroundType,
  Options,
  ResolvedBackground,
  ResolvedPart,
  ResolvedScene,
  StyleDefinition,
} from "./types.ts";

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Build a `name → hex` resolver that also derives `*Shadow` / `*Light` tones. */
function makeColorOf(colors: Record<string, string>) {
  return (name: string): string => {
    if (colors[name]) return colors[name]!;
    const m = name.match(/^(.*?)(Shadow|Light)$/);
    if (m && colors[m[1]!]) {
      return m[2] === "Shadow"
        ? darken(colors[m[1]!]!, 12)
        : lighten(colors[m[1]!]!, 12);
    }
    return "#000000";
  };
}

function substituteColors(content: string, colorOf: (n: string) => string): string {
  return content.replace(/\{\{color:([a-zA-Z0-9_]+)\}\}/g, (_, name) => colorOf(name));
}

function resolveColors(
  def: StyleDefinition,
  prng: Prng,
  options: Options,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [name, group] of Object.entries(def.colors)) {
    const override = options[name + "Color"];
    const palette =
      Array.isArray(override) && override.length
        ? (override as string[])
        : group.values;
    const normalized = palette.map(normalizeHex);
    if (normalized.length === 0) {
      out[name] = "#000000";
      continue;
    }
    let idx = prng.integer(0, normalized.length - 1, "color:" + name);
    if (group.notEqualTo?.length) {
      for (let step = 0; step < normalized.length; step++) {
        const candidate = normalized[(idx + step) % normalized.length]!;
        const conflict = group.notEqualTo.some(
          (other) => out[other] && out[other] === candidate,
        );
        if (!conflict) {
          idx = (idx + step) % normalized.length;
          break;
        }
      }
    }
    out[name] = normalized[idx]!;
  }
  return out;
}

function asNumber(v: unknown): number | undefined {
  return typeof v === "number" && Number.isFinite(v) ? v : undefined;
}

export function resolve(
  def: StyleDefinition,
  prng: Prng,
  options: Options,
): ResolvedScene {
  const colors = resolveColors(def, prng, options);
  const colorOf = makeColorOf(colors);

  const parts: ResolvedPart[] = [];
  const chosen: Array<{ key: string; variant: string }> = [];

  for (const key of def.layers) {
    const comp = def.components[key];
    if (!comp) continue;

    const prob = asNumber(options[key + "Probability"]) ?? comp.probability ?? 100;
    if (!prng.bool(prob, "prob:" + key)) continue;

    const variantNames = Object.keys(comp.variants);
    if (variantNames.length === 0) continue;

    // Tag filter (e.g. gender): keep unisex variants (no tags) plus any whose
    // tags intersect the selected tags. If a component is entirely tag-gated
    // with no match, it does not apply to this avatar.
    const selectedTags = Array.isArray(options.tags) ? (options.tags as string[]) : null;
    let eligible = variantNames;
    if (selectedTags && selectedTags.length) {
      eligible = variantNames.filter((n) => {
        const t = comp.variants[n]!.tags;
        return !t || t.length === 0 || t.some((tag) => selectedTags.includes(tag));
      });
      if (eligible.length === 0) continue;
    }

    let variantName: string;
    const forced = options[key];
    if (typeof forced === "string" && comp.variants[forced]) {
      variantName = forced;
    } else if (
      Array.isArray(forced) &&
      (forced as string[]).some((v) => comp.variants[v])
    ) {
      const allowed = (forced as string[]).filter((v) => comp.variants[v]);
      variantName = prng.pickOne(allowed, "variant:" + key);
    } else {
      const entries = eligible.map(
        (n) => [n, comp.variants[n]!.weight ?? 1] as [string, number],
      );
      variantName = prng.pick(entries, "variant:" + key);
    }

    const content = substituteColors(comp.variants[variantName]!.content, colorOf);

    let transform = "";
    if (comp.rotate) {
      const d = prng.float(comp.rotate.min, comp.rotate.max, "rot:" + key);
      if (Math.abs(d) > 0.01) {
        transform += `rotate(${round2(d)} ${def.canvas.width / 2} ${def.canvas.height / 2}) `;
      }
    }
    if (comp.translate) {
      const tx = comp.translate.x
        ? (prng.float(comp.translate.x.min, comp.translate.x.max, "tx:" + key) / 100) *
          def.canvas.width
        : 0;
      const ty = comp.translate.y
        ? (prng.float(comp.translate.y.min, comp.translate.y.max, "ty:" + key) / 100) *
          def.canvas.height
        : 0;
      if (Math.abs(tx) > 0.01 || Math.abs(ty) > 0.01) {
        transform += `translate(${round2(tx)} ${round2(ty)}) `;
      }
    }

    parts.push({ key, content, transform: transform.trim() || undefined });
    chosen.push({ key, variant: variantName });
  }

  let background: ResolvedBackground | undefined;
  const bgColors = options.backgroundColor;
  if (Array.isArray(bgColors) && bgColors.length) {
    const norm = bgColors.map(normalizeHex);
    const type: BackgroundType =
      options.backgroundType && options.backgroundType.length
        ? prng.pickOne(options.backgroundType, "bg:type")
        : "solid";
    const c1 = prng.pickOne(norm, "bg:c1");
    const c2 = type === "solid" ? c1 : prng.pickOne(norm, "bg:c2");
    const rotation =
      options.backgroundRotation && options.backgroundRotation.length
        ? prng.pickOne(options.backgroundRotation, "bg:rot")
        : 0;
    background = { type, c1, c2, rotation };
  }

  return {
    width: def.canvas.width,
    height: def.canvas.height,
    parts,
    background,
    options: {
      seed: prng.seed,
      seedHash: fnv1a(prng.seed),
      colors,
      parts: chosen,
    },
  };
}
