# Video 005: Swim Faster - Buy a Bike (about 13 s)

A short comedy gag in 9:16. See `BRIEF.md`.

| File | What it is |
| --- | --- |
| `BRIEF.md` | The brief as recorded |
| `narration.json` | Script for the shared narration tool (draft) |
| `narration-measurements-v1.json`, `voice-lines-v1/` | Narration v1 and its timings (approved, superseded by v2) |
| `narration-v2-24k.wav`, `narration-measurements-v2.json`, `voice-lines-v2/` | Narration v2: same lines, 3.0 s pause before "Buy a new bike" |
| `shotlist-v1.md`, `continuity.json` | Approved shot list with motion plan and build list |
| `shotlist-v2.md` | Retime of the shot list to narration v2 |
| `film.html`, `film.js` | The film page: this video's own scenes |
| `build-shotlist.mjs [v1|v2]`, `shotlist-v1.json`, `shotlist-v2.json` | Frame-accurate shot and caption times from the measured narration; the film page loads v2 unless `?shotlist=v1` |
| `render-stills.mjs` | Saves full-size stills of chosen frames |
| `look-frame-v1-S1-f023.png`, `look-frame-v1-S4-f155.png` | Look frame v1 |
| `look-frame-v2-S4-f155.png` | S4 after the bike outline fix |
| `shot-stills-contact-v1.png` | Stills contact sheet v1 |
| `render-contact.mjs`, `measure-look.mjs` | Contact sheet and brightness/saturation tools |
| `render.mjs` | Painted scenery is the default for previews, motion checks and full renders; use `--scenery-style=current` for the previous look |
| `qc/motion-check-v2/` | Per-shot clips, strips and measurements (v1 is in the archive folder) |
| `qc/swim-bike-preview-v11.mp4` | 540×960 painted-scenery preview with approved mix v3; generated for user review |
| `make-audio.mjs` | Synthesises the music and effects from the shot list and mixes them under the narration; refuses to overwrite a mix |
| `audio/swim-bike-mix-v3.m4a`, `audio/swim-bike-mix-v3.json` | Mix v3 and its loudness and narrator-in-front report (approved; v1 and v2 are in the archive folder) |
| `STATUS-HANDOFF.md` | Current state only |

Commands (from `multisport-short/`):

    node narration/cli.mjs estimate videos/005-swim-faster-buy-a-bike-15s/narration.json
    node videos/005-swim-faster-buy-a-bike-15s/build-shotlist.mjs
    node videos/005-swim-faster-buy-a-bike-15s/render-stills.mjs <prefix> <frame> [frame...]
    node videos/005-swim-faster-buy-a-bike-15s/render-contact.mjs <file.png> <frame> [frame...]
    node videos/005-swim-faster-buy-a-bike-15s/measure-look.mjs <frame> [frame...]
    node videos/005-swim-faster-buy-a-bike-15s/render.mjs --preview --version=v3
    node videos/005-swim-faster-buy-a-bike-15s/render.mjs --motion-check=v3
    node videos/005-swim-faster-buy-a-bike-15s/make-audio.mjs v4
    node videos/005-swim-faster-buy-a-bike-15s/render.mjs --preview --version=v6 --mix=v3
    node videos/005-swim-faster-buy-a-bike-15s/render.mjs --preview --version=v10 --mix=v3
    node videos/005-swim-faster-buy-a-bike-15s/render.mjs --preview --version=v11 --mix=v3
    node videos/005-swim-faster-buy-a-bike-15s/render.mjs --version=v1 --mix=v3
