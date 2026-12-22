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
