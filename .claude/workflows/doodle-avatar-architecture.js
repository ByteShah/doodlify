export const meta = {
  name: 'doodle-avatar-architecture',
  description: 'Research DiceBear internals + rich-doodle asset pipeline + package design, then synthesize a concrete build plan',
  phases: [
    { title: 'Research', detail: 'DiceBear internals, asset pipeline, package engineering — in parallel' },
    { title: 'Synthesize', detail: 'unify into architecture + phased plan + gating decisions' },
  ],
}

phase('Research')

const dicebear = agent(
  `You are researching the internal architecture of DiceBear (the avatar library, github.com/dicebear/dicebear) so we can build a similar but richer "doodle avatar" generator.

Use WebSearch and WebFetch (load them via ToolSearch: "select:WebSearch,WebFetch") to study the ACTUAL implementation, not just marketing. Investigate and report concretely:

1. Repo/package structure: @dicebear/core vs @dicebear/collection vs individual styles. How is a "style" (collection) packaged? What files does a style export?
2. The collection/style schema: how are parts defined (categories like "hair", "eyes", "mouth"), how are variants within a category stored (SVG snippets?), and how is metadata/schema.json structured (options, probabilities, color groups).
3. Seed -> determinism: what PRNG do they use, how does a seed/hash map to part selection per category, and to colors. Be specific about the algorithm.
4. SVG composition: how parts are layered/stacked into one SVG, how viewBox/coordinates/anchoring work, how recoloring works (CSS vars? fill replacement? color groups?), backgrounds, flip/rotate/scale options.
5. The "create" / build pipeline: how options (seed, size, backgroundColor, etc.) flow to an SVG string; how PNG/JPEG/data-uri/React/HTTP outputs are produced. What is their HTTP API service.
6. The schema-builder / how a new style author adds parts.

Return a thorough, concrete markdown brief with the exact mechanisms (name files, functions, formats). Cite URLs. This is raw data for an architect, not a human message — be dense and technical.`,
  { label: 'research:dicebear-internals', phase: 'Research' }
)

const assets = agent(
  `You are researching how to PRODUCE composable "rich doodle / chibi cartoon" avatar parts (like a polished hand-illustrated sticker style: clean outlines, soft shading, blush cheeks) such that they can be layered and recolored programmatically. The user already tried drawing avatars procedurally with HTML Canvas primitives and got very bad results — confirm WHY that approach is fundamentally wrong and what the correct approach is.

Use WebSearch/WebFetch (ToolSearch: "select:WebSearch,WebFetch"). Investigate and report concretely:

1. SVG vs raster (PNG) for composable parts of THIS chibi-doodle style: tradeoffs for scalability, recoloring (skin tone, hair color), file size, edge quality, shading/gradients. Which does DiceBear and similar libs use and why.
2. Asset authoring pipelines: (a) artist draws each part in Illustrator/Figma and exports per-part SVG with consistent anchor/viewBox; (b) AI image generation of parts as raster then vectorize. Pros/cons.
3. Raster -> SVG vectorization tools and quality: potrace, vtracer, autotrace, Adobe Image Trace, recraft/vectorizer.ai. How well they handle this soft-shaded cartoon style. Practical tips for clean results (layer separation, transparent backgrounds, posterizing).
4. Recoloring techniques: SVG fill/CSS-variable color groups vs raster tinting (multiply/HSL); how to keep outlines black while recoloring fills; palette/color-group design.
5. Layer separation & anchoring: how to author parts (face, eyes, nose, mouth, blush, ears, hair front/back, accessories) on a shared canvas/viewBox so they line up when composed; back-hair vs front-hair layering; hair that sits behind ears/head.
6. Producing a CONSISTENT set with an AI image model (style/character consistency across many parts) if that route is chosen — practical methods (reference images, controlnet/lineart, fixed seed, sprite sheets) and their reliability.

Return a dense, concrete markdown brief with a clear recommendation. Cite URLs. Raw data for an architect, be technical.`,
  { label: 'research:asset-pipeline', phase: 'Research' }
)

const pkg = agent(
  `You are researching how to engineer a DiceBear-like avatar NPM package and what to learn from comparable libraries, so we can design ours.

Use WebSearch/WebFetch (ToolSearch: "select:WebSearch,WebFetch"). Investigate and report concretely:

1. Comparable open-source avatar generators and their architecture/style: avataaars / @fractalsoftware avataaars, boring-avatars, big-heads, multiavatar, notion-avatar, react-nice-avatar, personas, open-peeps, lego/croodles styles. For each: art format (SVG/raster), how parts are composed, recolor approach, license, and the ONE key idea worth stealing.
2. Package/monorepo engineering: how to structure a TS monorepo (pnpm/turbo) splitting a framework-agnostic core engine from art collections (like @dicebear/core + collections). Public API design for create({ seed, parts, colors, size, format }). Tree-shaking, ESM/CJS, bundling parts (inline SVG strings vs imported assets).
3. Output targets: SVG string, data-URI, PNG/JPEG (resvg / sharp / canvas / satori), React/Vue/Web Component wrappers, and an HTTP image API service (how DiceBear's http-api works, caching, query params).
4. Determinism & testing: snapshot testing avatars, seeded reproducibility.
5. Licensing & art ownership considerations for a commercial-grade avatar pack.

Return a dense, concrete markdown brief with recommendations. Cite URLs. Raw data for an architect, be technical.`,
  { label: 'research:package-engineering', phase: 'Research' }
)

const [d, a, p] = await Promise.all([dicebear, assets, pkg])

phase('Synthesize')

const plan = await agent(
  `You are the architect for a NEW project: an NPM package (working name "doodlify") that generates RICH doodle/chibi avatars by composing pre-made parts — like DiceBear but with higher-quality hand-illustrated art. The user has a reference sheet (base face + male/female hair variants + separated hair-only assets) in a polished chibi-doodle style, and says they have "other items available as well." They previously tried HTML Canvas procedural drawing and the results were very bad.

You are given three research briefs. Synthesize them into a SINGLE concrete proposal. Do NOT hedge — make decisive recommendations with reasons.

=== BRIEF 1: DICEBEAR INTERNALS ===
${d}

=== BRIEF 2: ASSET PIPELINE ===
${a}

=== BRIEF 3: PACKAGE ENGINEERING ===
${p}

Produce a markdown document with these sections:

A. ROOT-CAUSE: in 3-4 sentences, exactly why their Canvas procedural drawing failed and the correct mental model (compose pre-made art, don't draw it).

B. RECOMMENDED ARCHITECTURE: the asset format decision (SVG layering vs raster compositing) with a firm recommendation for THIS chibi-doodle style and the reasoning; the layer/category model (which layers, ordering, back-hair vs front-hair, anchoring/viewBox); the composition engine (seed->PRNG->part selection->recolor->SVG/PNG output); package/monorepo structure (core engine + art collection) with concrete file/folder layout; public API surface (TypeScript signatures for the main create() and options).

C. ASSET PRODUCTION PLAN: how to turn their reference doodles + future items into a clean, layered, recolorable part library. Give the concrete pipeline (authoring or AI-gen + vectorization), naming/anchoring conventions, and a parts taxonomy (categories + example variants) tailored to what's in the reference (face, eyes, nose, mouth, blush, ears, male hair x4, female hair x4, plus suggested expansions: eyebrows, accessories, facial hair, clothing/body, backgrounds).

D. PHASED BUILD PLAN: 4-6 milestones from "smallest working prototype that composes 2 layers" to "full package with HTTP API + multiple collections". Each milestone: goal, deliverables, what becomes demoable.

E. GATING DECISIONS: the 3-5 questions that genuinely need the user's input because they fork the architecture (e.g., asset format if they have a preference, how parts are produced, distribution target: npm lib vs hosted API vs both, raster-vs-vector if their existing assets constrain it). Phrase each as a crisp choice with a recommended default.

F. IMMEDIATE FIRST STEP: the single smallest concrete thing to build first to prove the approach (e.g., a minimal SVG layering POC with 2 placeholder parts), described so an engineer can start now.

Be concrete and opinionated. This will be adapted into a proposal for the user.`,
  { label: 'synthesize:architecture', phase: 'Synthesize', effort: 'high' }
)

return plan