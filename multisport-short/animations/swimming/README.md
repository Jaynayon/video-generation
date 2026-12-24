# Swimming animation

This folder contains the shared swim rig and stroke motion, recovery timing experiments, review pages, audits, and retained swim previews. It uses the approved Mara model in `characters/` and the rig helpers in [`../shared/`](../shared/README.md).

## Main files

- `swim-rig.js` — swim pose and stroke cycle.
- `swim-along.js` — `swimAlong`: the stroke with travel and depth set together. Use this in shots. Brief, key poses, review clip and self-check are the `swim-along-*` files; rebuild with `node animations/swimming/render-swim-along-review.mjs <version>`.
- `swim-motion.js` — standalone browser motion review.
- `swim-audit.mjs` and `swim-rig-report.md` — measurements and review notes.
- `mara-swim-*.mp4`, `swim-*.png`, and JSON reports — retained previews and evidence.

## Review

From `multisport-short/`, run `node animations/shared/serve-review.mjs`, then open `http://127.0.0.1:4173/animations/swimming/swim-review.html`.

Useful commands:

```powershell
node animations/swimming/swim-audit.mjs
node animations/swimming/render-swim-review.mjs
node animations/swimming/render-swim-timing.mjs
```
