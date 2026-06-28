# Doodlify

Rich **doodle / chibi avatar generator** — a DiceBear-class library that builds
picture-perfect avatars by **composing pre-made, layered SVG art**, not by drawing
shapes at runtime.

> Why not Canvas? Because this art style's charm lives in hand-tuned ink lines,
> soft blush, and shading that you cannot encode as `arc()`/`bezierCurveTo()`.
> The quality lives in the **artwork**; the engine only **picks parts by seed,
> stacks them in z-order, and recolors them**. Same seed → identical avatar, forever.

![contact sheet](out/contact.png)

## Quick start

```bash
pnpm install
pnpm playground        # builds the interactive playground → open out/playground/index.html
pnpm contact-sheet     # renders a 24-avatar grid → out/contact.png + out/contact.html
pnpm test              # determinism + engine contract
```

```ts
import { createAvatar } from "@doodlify/core";
import { doodleChibi } from "@doodlify/style-doodle-chibi";

const avatar = createAvatar(doodleChibi, {
  seed: "Mia",
  backgroundColor: ["b6e3f4"],
  radius: 50,                 // circle
  // force any part:  frontHair: "bob", mouth: "smile",
  // recolor any group: hairColor: ["#ff543d"],
});

avatar.toString();   // SVG markup
avatar.toDataUri();  // data:image/svg+xml,...
avatar.toJson();     // { svg, seed, colors, parts:[{key,variant}] }
```

## How it works

A **style is one pure-data document** (no per-style code). The engine:

1. **Seeds a PRNG** — `FNV-1a(seed#key)` → `Mulberry32`. Every decision is keyed
   by a string, so output is reproducible and order-independent.
2. **Picks one variant per component** (weighted) and resolves colors
   (`hair` must `notEqualTo` `skin`, etc.).
3. **Stacks parts back → front** into one `<svg>` on a shared `100×100` frame —
   the engine computes **no coordinates**; position is baked into each part.
4. Optionally rasterizes to PNG/WebP (resvg).

Layer order (the "hair sandwich" puts hair both behind and in front of the head):

```
backHair → ears → earrings → face → blush → beard
→ eyebrows → eyes → nose → mouth → frontHair → glasses
```

### Gender & add-ons

Variants can carry **tags** (`male` / `female`); pass `tags: ["male"]` and only
unisex + male variants are eligible. Short hair is tagged male, long hair female,
and beards are male-only — so `tags: ["female"]` never grows a beard. Add-ons
(`glasses`, `earrings`, `beard`) are optional components gated by probability.

```ts
createAvatar(doodleChibi, { seed: "Mia", tags: ["female"], earringsProbability: 100 });
createAvatar(doodleChibi, { seed: "Theo", tags: ["male"], glasses: "round", beard: "full" });
```

## Packages

| Package | Role |
| --- | --- |
| `@doodlify/core` | Engine. Zero art, zero deps, framework-agnostic. |
| `@doodlify/style-doodle-chibi` | First style — layered, recolorable SVG parts. |
| `@doodlify/asset-pipeline` | Part image → clean, anchored, recolorable component. |
| `@doodlify/playground` | Contact-sheet renderer + gallery (dev only). |

Planned: `@doodlify/converter` (PNG/WebP), `@doodlify/react`, an HTTP image API,
and more styles.

## Asset pipeline

Turn any part image (AI-generated on the template, or an exported asset) into a
drop-in recolorable component:

```bash
pnpm vectorize path/to/hair.png --category frontHair --variant short01 --roles hair
# → out/parts/frontHair/short01.{svg,content.txt,preview.png}
```

It removes the background, traces to SVG (vtracer), keeps the ink outline crisp,
maps fills to `{{color:…}}` tokens, and anchors onto the frame. See
`tools/asset-pipeline/README.md` for the full recipe (including the AI-generation
template workflow).

## Roadmap

- **M1 — engine + first style** ✅ (you are here): deterministic composition, recolor,
  backgrounds, circular clip, contact sheet, tests.
- **M2 — production art pipeline** ✅ (tooling built): `@doodlify/asset-pipeline`
  turns a part image → vectorize → clean → recolorable, anchored component. Remaining:
  generate/ingest the real art and replace placeholders part-for-part (no engine change).
- **M3 — converter + framework wrappers**: `toPng()`, `<Avatar/>` for React/Vue.
- **M4 — HTTP API + editor**: `/{style}/{format}?seed=...&hairColor=...`, live playground.
- **M5 — more collections + publish**.

See `CLAUDE.md` for the invariants any contributor (human or AI) must preserve.
# doodlify
