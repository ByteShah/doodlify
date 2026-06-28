/**
 * Doodlify core type definitions.
 *
 * A "style" is a pure-data document (no per-style code). The engine reads it,
 * deterministically picks one variant per component, resolves colors, and
 * stacks the parts back-to-front into a single SVG. This mirrors DiceBear v10's
 * data-driven model — adding a new style is data, never new engine code.
 */

export interface StyleMeta {
  title?: string;
  /** Human-readable style id, e.g. "doodle-chibi". */
  name?: string;
  creator?: string;
  source?: string;
  license?: { name: string; url?: string };
}

/**
 * A named, recolorable color group. A random value is chosen per render.
 * `notEqualTo` lists other color-group names this one must differ from
 * (e.g. hair must not equal skin).
 */
export interface ColorGroup {
  values: string[];
  notEqualTo?: string[];
}

export interface Variant {
  /** Relative selection weight within its component. Default 1. */
  weight?: number;
  /**
   * Optional facet tags (e.g. ["male"], ["female"]). When the `tags` option is
   * set, only variants that are untagged (unisex) or share a selected tag are
   * eligible. A component whose variants are all tag-gated with no match does
   * not render — so e.g. a beard never appears on a female avatar.
   */
  tags?: string[];
  /**
   * Raw SVG element markup placed on the shared canvas frame.
   * Recolorable fills use `{{color:NAME}}` tokens (e.g. `{{color:hair}}`).
   * Derived shades work too: `{{color:skinShadow}}`, `{{color:hairLight}}`.
   * Outlines should be a literal near-black and never tokenized, so they
   * stay crisp under any palette.
   */
  content: string;
}

export interface Range {
  min: number;
  max: number;
}

export interface Component {
  /** 0–100 chance this component renders at all. Default 100. */
  probability?: number;
  /** Optional per-instance rotation jitter (deg), applied about canvas center. */
  rotate?: Range;
  /** Optional per-instance translation jitter, in % of canvas width/height. */
  translate?: { x?: Range; y?: Range };
  variants: Record<string, Variant>;
}

export interface StyleDefinition {
  meta?: StyleMeta;
  canvas: { width: number; height: number };
  /** Component keys in z-order, back → front. */
  layers: string[];
  components: Record<string, Component>;
  colors: Record<string, ColorGroup>;
}

export type BackgroundType = "solid" | "gradientLinear";

export interface CoreOptions {
  /** Determines every random choice. Same seed + style + version → identical SVG. */
  seed?: string;
  /** Facet filter (e.g. ["male"] / ["female"]). Gates variants by their `tags`. */
  tags?: string[];
  /** Output pixel size (square). Omit to render a fluid SVG (viewBox only). */
  size?: number;
  /** Avatar scale in %, default 100. */
  scale?: number;
  /** Mirror horizontally. */
  flip?: boolean;
  /** Rotate the avatar (deg). */
  rotate?: number;
  /** Translate the avatar, in % of canvas width/height. */
  translateX?: number;
  translateY?: number;
  /** Background corner radius in % (0 = square, 50 = circle). */
  radius?: number;
  /** Clip avatar art to the (rounded) frame. Implied when radius > 0. */
  clip?: boolean;
  /** Background palette. Omit for transparent. */
  backgroundColor?: string[];
  backgroundType?: BackgroundType[];
  backgroundRotation?: number[];
  /** Suffix internal ids so multiple inline avatars don't collide. */
  randomizeIds?: boolean;
}

/**
 * Per-style options are a loose bag resolved by name:
 *   `<componentKey>`            → force variant(s): string | string[]
 *   `<componentKey>Probability` → number (0–100)
 *   `<colorName>Color`          → string[] palette override
 */
export type StyleOptions = Record<string, unknown>;

export type Options = CoreOptions & StyleOptions;

export interface ResolvedBackground {
  type: BackgroundType;
  c1: string;
  c2: string;
  rotation: number;
}

export interface ResolvedPart {
  key: string;
  content: string;
  transform?: string;
}

export interface ResolvedSnapshot {
  seed: string;
  seedHash: number;
  colors: Record<string, string>;
  parts: Array<{ key: string; variant: string }>;
}

export interface ResolvedScene {
  width: number;
  height: number;
  parts: ResolvedPart[];
  background?: ResolvedBackground;
  options: ResolvedSnapshot;
}
