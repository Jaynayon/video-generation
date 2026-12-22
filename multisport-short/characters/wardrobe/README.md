# Wardrobe

This folder contains reusable suit and headwear appearance code and review tools for the character models in `../`.

## Main files

- `wardrobe.js` — suit presets and helpers for trisuits, swim caps, and goggles.
- `trisuit-decals.svg` — source vector artwork for suit graphics.
- `default-suit-check.html` and `default-suit-check.js` — contact sheet of the film Mara and Kai in the default suit (or `?suit=<name>`), dressed the way the shared runtime dresses them. `?sheet=detail` gives close-ups. Its latest stills are `review-candidates/default-suit-check-v2-*.png`.
- `wardrobe-preview.html` and `wardrobe-preview.js` — browser preview of the approved model with wardrobe options.
- `render-wardrobe-preview.mjs` — exports a still from the wardrobe preview.
- `audit-trisuit-coverage.mjs` — checks how suit regions cover the skinned body.
- `render-trisuit-review.mjs` — creates cycling-position suit review exports.
- `review-candidates/` — wetsuit chest-layer experiments and their review renders.
- `export-suit-glb.mjs`, `render-suit-bake.mjs`, and `render-suit-mono-bake.mjs` — suit export and texture-bake workflows used by `design-kit/`.

The approved body mesh and skin weights remain in `../seamless-mara.glb`. Suit helpers apply appearance at runtime; they do not authorize a mesh change. Baked or derived suit assets belong to the design-kit workflow in [`../../design-kit/README.md`](../../design-kit/README.md).

Run scripts from `multisport-short/`. The project-level `node_modules/`, local Chrome for Testing, and FFmpeg setup are shared with the rest of the project.
