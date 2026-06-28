# Doodlify — contributor guide (read before editing)

Doodlify generates doodle/chibi avatars by **composing pre-made layered SVG art**,
DiceBear-style. The engine never draws shapes — it picks parts by seed, stacks them,
and recolors. Quality comes from the **art**, not the renderer.

## Hard invariants (breaking these is a major version bump)

- **Determinism**: `(version, style, options)` → byte-identical SVG. All randomness
  goes through `Prng` (FNV-1a + Mulberry32), keyed by a string per decision. Never
  use `Math.random()` / `Date.now()`. Changing the PRNG, variant *order*, or color
  resolution changes everyone's avatars.
- **Shared frame**: every part is authored on the same `canvas` frame
  (`100×100`), full-size, never cropped to its own bounds. The engine computes **no
  offsets** — position is baked into the art. Swapping a variant must need zero
  repositioning.
- **Ink stays literal**: outlines use a literal near-black (`#2b2521`), never a
  `{{color:...}}` token, so they stay crisp under any palette. Only fills that should
  recolor (skin, hair, shirt…) use tokens.

## Authoring a part

- A component lives in a style's `parts.ts`; its `content` is raw SVG element markup.
- Recolorable fill: `fill="{{color:hair}}"`. Derived shades: `{{color:skinShadow}}`
  (−12% L), `{{color:hairLight}}` (+12% L).
- Register the component key in the style's `layers` array (z-order, back → front).
- `probability` (0–100) = chance it renders; `rotate`/`translate` = per-instance jitter.

## Options resolution (loose bag, by name)

- `<componentKey>`            → force variant(s): `string | string[]`
- `<componentKey>Probability` → number (0–100)
- `<colorName>Color`          → `string[]` palette override

## Workflow

- `pnpm contact-sheet` then **look at `out/contact.png`** — this is the feedback loop.
  Iterate art by rendering and viewing, never by guessing coordinates blind.
- `pnpm test` — determinism + engine contract. Add a snapshot test before changing art
  if you need to guarantee stability.
- Imports use explicit `.ts` extensions; run via `tsx`/`vitest` (no build step yet).
- Core must stay art-free and dependency-free. Styles depend on `@doodlify/core` only.

## The path to "picture-perfect" art

Placeholder parts in `style-doodle-chibi` prove the pipeline. Production art:
AI-generate each part **on the fixed frame** (locked style + ControlNet lineart of the
template) → remove background → vectorize (Potrace for ink, VTracer for fills) →
re-author blush as a `<radialGradient>` → drop into the same component. No engine change.
