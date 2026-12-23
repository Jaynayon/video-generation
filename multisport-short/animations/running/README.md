# Running animation

This folder contains the shared run cycle, pose review and audit tools, and running motion studies. It uses the approved Mara model from `characters/` and the shared rig helpers in [`../shared/`](../shared/README.md).

## Main files

- `corrected-run.js` — corrected run cycle and pose sampler.
- `../shared/mara-static-rig.js` — shared rig setup and cyclic pose sampling.
- `verify-run-phase-wrap.mjs` — confirms equivalent cycle phases sample consistently.
- `studies/mara-run-study/` — standalone running pose and preview study.
- `mara-run-*.mp4`, `run-*.png`, and JSON reports — retained review and audit evidence.

## Review

From `multisport-short/`, run `node animations/shared/serve-review.mjs`, then open `http://127.0.0.1:4173/animations/running/corrected-run.html` for the corrected run review.

Useful commands:

```powershell
node animations/running/verify-run-phase-wrap.mjs
node animations/running/audit-run.mjs
node animations/running/render-corrected-run.mjs
```

## Foot plant fix, 2026-12-24

The leg's IK weight is now held at 1 until phase 0.36, where the foot leaves the ground, and fades out by 0.48. It used to fade from 0.30, which dragged the planted foot about 4 cm back before toe-off. `window.runTests()` now measures slip over the whole stance (0.03 to 0.36) instead of stopping at 0.30. Measured over the whole stance: 71% of body speed before the fix, 0.012% after (limit 3%). Other changes from `runTests()`: knee at toe-off 19.2° to 10.0°, lowest thigh angle −19.6° to −21.8°, trailing knee at 0.43 68.5° to 71.4°, largest per-sample joint change 6.1° to 7.0°.

`run-corrected-tests.json`, `run-fix-review.md`, the contact sheets and the review videos in this folder were made before this fix and have not been regenerated. The changed cycle has not been approved yet. `render/runtime.js` carries the same change.
