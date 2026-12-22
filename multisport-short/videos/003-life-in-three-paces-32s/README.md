# Video 003 — Life in Three Paces

This package follows the attached `Life in Three Paces: Direction and Design Brief (v1)`. The 32-second story follows Mara and Kai through swim, bike and run, with a wall setback, partner support and a shared finish.

## Status

Gate 1 and Gate 2 are complete. Gate 3 is rendered and the acceptance report passes all 14 checklist items. The current final export is [`direction/life-in-three-paces-v6.mp4`](direction/life-in-three-paces-v6.mp4), with its [`1 fps contact sheet`](direction/life-in-three-paces-contact-v9.png) and [`acceptance report`](direction/gate3-acceptance-v6.json).

## Gate 1

- [`direction/animatic-v1.mp4`](direction/animatic-v1.mp4) — 32 seconds, 768 frames at 24 fps, placeholder blocking and a 120 BPM click track.
- [`direction/shotlist-v1.json`](direction/shotlist-v1.json) — frame-exact 14-shot plan and camera moves.
- [`direction/animatic-contact.png`](direction/animatic-contact.png) — labelled first frame of every shot.
- [`direction/click-track.wav`](direction/click-track.wav) — timing reference.

## Gate 2

Five full-resolution hero stills cover swim, bike, run, wall and finish. The folder also contains the hand and chainring detail, Mara's suit front and back, four facial expressions, and Kai's front/side/back turnaround. The measured results and the exact output list are in [`direction/lookdev-metrics-v15.json`](direction/lookdev-metrics-v15.json); the gate findings and open questions are in [`direction/STATUS-HANDOFF.md`](direction/STATUS-HANDOFF.md).

The stills use derived Gate 2 character models and shared swim, run and cycling fit code. The approved Mara GLB and generator were not modified. Kai's deeper warm brown skin tone is `#7C4B35`; his 5% height increase is applied uniformly at the character root so the cycling solver measures the scaled bones.

## Rebuild and versioning

Run from `multisport-short/`:

```powershell
node videos/003-life-in-three-paces-32s/direction/generate-gate3-voice.mjs
node videos/003-life-in-three-paces-32s/direction/make-gate3-score.mjs
node videos/003-life-in-three-paces-32s/direction/render-gate3.mjs
node videos/003-life-in-three-paces-32s/direction/mix-gate3.mjs
node videos/003-life-in-three-paces-32s/direction/verify-gate3.mjs
```

Gate 3 uses the project-level install from `multisport-short/`; it does not create a separate `node_modules` folder. The render, mix and verify scripts write versioned files and refuse to overwrite existing exports. Increment the versioned names in those scripts before making another cut. The current derived GLBs and generator copies are in `direction/`; character assets stay in `characters/`, and shared sport motion sources stay in `animations/`.

## Gate 3 notes

The voice brief's six logical lines are implemented as seven timed segments because “And when it gets hard…” and “You don't go alone.” are one sentence split between S11 and S12. The requested reference stills were not attached; the brief says sections 1–8 remain the working spec until they are supplied. See [`direction/STATUS-HANDOFF.md`](direction/STATUS-HANDOFF.md) for the Gate 3 result and limits.
