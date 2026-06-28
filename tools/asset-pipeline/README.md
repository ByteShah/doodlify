# @doodlify/asset-pipeline

Turn a **part image** (AI-generated on the template, or a hand-drawn / exported
asset) into a **clean, anchored, recolorable Doodlify component** — no engine
changes needed to adopt the result.

```
image → bg-removal (sharp) → trace (vtracer) → optimize (svgo)
      → tokenize colors → fit onto the 100×100 frame → recolorable <g> content
```

## Use

```bash
# from tools/asset-pipeline
pnpm vectorize path/to/hair.png --category frontHair --variant short01 --roles hair

# from repo root
pnpm vectorize tools/asset-pipeline/scratch/in-bob.png --category frontHair --variant bob --roles hair

# see the whole pipeline on synthetic assets
npx tsx demo.ts        # writes scratch/demo.png
```

Outputs (under `out/parts/<category>/`):

| file | what |
| --- | --- |
| `<variant>.svg` | recolorable part on the frame (`{{color:…}}` tokens inside) |
| `<variant>.content.txt` | the `content` string to paste into a style's `parts.ts` |
| `<variant>.preview.png` | the part recolored across several palettes (verification) |

### Options

| flag | default | meaning |
| --- | --- | --- |
| `--category` | `part` | component key (e.g. `frontHair`, `eyes`) |
| `--variant` | input filename | variant id |
| `--roles` | `hair` | comma list; non-ink fills get these tokens, largest area first |
| `--map` | – | explicit `#hex=role,#hex=role` (marker-color workflow; overrides `--roles`) |
| `--ink` | `#2b2521` | literal outline color (kept crisp, never tokenized) |
| `--ink-threshold` | `0.06` | luminance at/below which a color is treated as ink |
| `--bg` | `auto` | `white` (flood-fill bg out) · `none` (already transparent) · `auto` |
| `--anchor` | `frame` | `frame` = input is the full template frame · `fit` = trim + center |
| `--margin` | `6` | (anchor=fit) padding inside the frame, in frame units |
| `--frame` | `100` | canvas size |

## Recolor model

- The **ink outline** is detected (dark / near the configured ink) and emitted as a
  **literal** color, so it stays crisp under any palette.
- Remaining fills become `{{color:ROLE}}` tokens. One role (e.g. hair) is the common
  case; for multi-fill parts (skin + cheeks + ink) author with **marker colors** and
  pass `--map "#ff00ff=hair,#00ff00=skin"`.
- Dark-on-dark (e.g. near-black hair where fill ≈ outline) can't be separated — the
  whole shape is recolored as the role (outline shares the tone).

## Generating inputs (the AI route)

To get parts that anchor with zero manual alignment, generate each one **on the fixed
template frame**:

1. Export a square **registration template** (the 100×100 frame with guide lines:
   hairline, eye-line, ear position) as a PNG.
2. Generate each part with a **locked style prompt + the template as ControlNet
   lineart** (and a fixed seed for consistency), one part per image, on a plain white
   or transparent background, positioned on the frame.
3. Run it through this tool with `--anchor frame`. Paste the `content.txt` into the
   style's `parts.ts` as a new variant. Done — it composes and recolors immediately.

A LoRA fine-tuned on ~15–20 of your reference images is the route to ~95% character
consistency across a large library.
