# Cycling animation

This folder contains the procedural bike models, rider fit solver, interactive fit viewer, cycling animation previews, and numerical fit evidence. It uses the approved Mara model and wardrobe helpers from `characters/` and shared rig helpers in [`../shared/`](../shared/README.md).

## Main files

- `bikes.js` — procedural road and time-trial bike geometry and named fit anchors.
- `fit.js` — rider pose and contact solver.
- `index.html` and `fit-review.js` — interactive fit viewer.
- `gate-a*.md`, `gate-b*.md`, audit JSON, and images — fit targets and review evidence.
- `mara-cycle-*.mp4` — retained cycling previews.

## Review and render

From `multisport-short/`, run `node animations/shared/serve-review.mjs`, then open `http://127.0.0.1:4173/animations/cycling/index.html?pos=tt&view=side`. The viewer exposes `window.runTests()` in the browser console.

```powershell
node animations/cycling/audit.mjs
node animations/cycling/skin-probe.mjs
node animations/cycling/render-cycle-gate-b.mjs
node animations/cycling/render-cycle-videos.mjs
```

The render scripts export named cycling previews. Preserve existing versions and use distinct names for revisions.
