# Short #2 — Five Things Before Your First Triathlon

This package contains the full-film Gate 3 build for Short #2. It carries the approved Gate 1 frame map forward and brings the selected Gate 2 swim, wetsuit, zip and brick-gag work into the production renderer. The shared Mara GLB and generator are read-only inputs.

## Build and QC

Run from `multisport-short/`:

```powershell
node videos/004-five-things-first-triathlon-65s/render.mjs --smoke --version=v4
node videos/004-five-things-first-triathlon-65s/render.mjs --version=v4
node videos/004-five-things-first-triathlon-65s/qc/run-qc.mjs --version=v4
```

The smoke option renders 48 frames plus representative probes for renderer and framing checks. The full render refuses to overwrite existing Gate 3 outputs. It encodes the picture at 1080 × 1920 and 24 fps, muxes the current mix, captures the contact sheets, and saves measured zip-to-cord distances. V1–v3 outputs and reports remain preserved.

## Inputs

- `shotlist-v1.json` — approved 22-shot, 1,570-frame timing source
- `narration-script.json` — exact line/chunk wording and delivery notes
- `continuity.json` — Gate 1 continuity table
- `gate2-evidence-v8.json` and `gate2-qc-report-v6.json` — current Gate 2 evidence and QC baseline
- `audio/first-tri-mix-v1.m4a` — unchanged Gate 1 final mix
- `audio/first-tri-mix-v2.m4a` — same mix with the 12-frame pre-card silence before the B1 `6?` card
- `gate3-film.js` / `gate3-film.html` — production scene and overlays

## Outputs

- `first-tri-v4.mp4` — current Gate 3 render in progress; earlier versions remain preserved
- `first-tri-contact-v4.png` — 1 fps contact sheet
- `shot-contact-v4.png` — first frame of each shot
- `qc/qc-contact-v4.png` — labelled 2 fps QC sheet
- `qc/contact-metrics-v4.json` — measured W2 miss and W4 grip distances
- `qc/qc-report-v4.json` and `qc/qc-report.json` — structural, audio and review results after render completion
- `STATUS-HANDOFF.md` — final gate record and remaining limits
