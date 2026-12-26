# Video 006: Sub-Piolo: the 10K benchmark

This package holds the brief, exact user-supplied narration, approved script and shot plan, measured audio timing, assets, reviews and any eventual video output.

## Current files

- `BRIEF.md` — the recorded brief.
- `RESEARCH-NOTES.md` — topic findings and the first asset-library check.
- `SCRIPT-DRAFT-v1.md` — exact transcript, delivery notes and picture ideas; Stage 1 is approved.
- `audio/sub-piolo-narration-original.m4a` — unchanged user-supplied narration.
- `narration.json` — exact transcript text. Do not run the shared narration generator for this package.
- `narration-measurements-v1.json` — measured line, phrase, silence and pace information from the unchanged M4A.
- `shotlist-v1.md` and `shotlist-v1.json` — approved 11-shot timeline from measured audio, motion plan, assessment and asset build list.
- `continuity.json` — planned set, wardrobe and character positions for the shot list.
- `look-frame-v9-S04.png` — Stage 4 candidate for the 2012 race reenactment. The frame is still pending user approval.
- `qc/look-frame-v9-front-check.png` — supplemental frontal shoulder-profile view.
- `look-frame-review-v1.md` — Stage 4 visual checks, measured look targets and limits.
- `look-frame.html`, `look-frame.js`, `render-look-frame.mjs` — reproducible single-frame scene and capture command.
- `STATUS-HANDOFF.md` — current stage and next step.

No full-film source or render command exists yet. The package commands will be added as the approved stages produce rebuildable work.

Render the Stage 4 candidate from `multisport-short/` with:

    node videos/006-sub-piolo-32s/render-look-frame.mjs v9
