# Short #2 — Five Things Before Your First Triathlon

This package contains the full-film build (stage 7) for Short #2. It carries the approved frame map from the earlier shot list (stage 3) forward and brings the selected swim, wetsuit, zip and brick-gag work (stages 4 to 6) into the production renderer. The shared Mara GLB and generator are read-only inputs.

## Build and QC

Run from `multisport-short/`:

```powershell
node videos/004-five-things-first-triathlon-65s/render.mjs --smoke --version=v4
node videos/004-five-things-first-triathlon-65s/render.mjs --version=v4
node videos/004-five-things-first-triathlon-65s/qc/run-qc.mjs --version=v4
```

The smoke option renders 48 frames plus representative probes for renderer and framing checks. The full render refuses to overwrite existing full-render outputs. It encodes the picture at 1080 × 1920 and 24 fps, muxes the current mix, captures the contact sheets, and saves measured zip-to-cord distances. V3 is the only render kept here; v1, v2, the picture-only renders and the earlier animatic and test files are in `../video-generation-archive/` beside the repository. No v4 output exists.

## Inputs

- `shotlist-v1.json` — approved 22-shot, 1,570-frame timing source
- `narration-script.json` — exact line/chunk wording and delivery notes
- `continuity.json` — continuity table from the earlier shot list (stage 3)
- `gate2-evidence-v8.json` and `gate2-qc-report-v6.json` — current look, stills and motion evidence (stages 4 to 6) and QC baseline
- `generate-narration.mjs`, `build-shotlist-v1.mjs`, `make-audio-v1.mjs`, `mix-audio-v1.mjs` and `voice-lines/` — audio sources migrated from the former `shorts/02-first-tri/` package. They read and write beside themselves in this folder; their WAV outputs are ignored by Git. No script in the repository produces the two `.m4a` mixes below from `mix-v1-preloudnorm.wav`; that loudness-normalise and encode step was run by hand and still needs a script.
- `audio/first-tri-mix-v1.m4a` — unchanged final mix from the earlier timeline
- `audio/first-tri-mix-v2.m4a` — same mix with the 12-frame pre-card silence before the B1 `6?` card
- `gate3-film.js` / `gate3-film.html` — production scene and overlays

## Outputs

- `first-tri-v4.mp4` — not rendered yet; `first-tri-v3.mp4` is the latest
- `first-tri-contact-v4.png` — 1 fps contact sheet
- `shot-contact-v4.png` — first frame of each shot
- `qc/qc-contact-v4.png` — labelled 2 fps QC sheet
- `qc/contact-metrics-v4.json` — measured W2 miss and W4 grip distances
- `qc/qc-report-v4.json` and `qc/qc-report.json` — structural, audio and review results after render completion
- `STATUS-HANDOFF.md` — final gate record and remaining limits
