# Status handoff: Sub-Piolo: the 10K benchmark

## Current stage

Stages 1 and 2 are approved: the exact transcript and the user's original M4A are locked. Stage 3 shot list v1 is approved. Stage 4 look frame v9 is ready for user review; do not begin shot stills before approval.

## Existing outputs

- `BRIEF.md`, `RESEARCH-NOTES.md`, `SCRIPT-DRAFT-v1.md` — brief, topic research, asset preflight and approved exact transcript.
- `audio/sub-piolo-narration-original.m4a` — unchanged user audio. Duration 31.593 s; SHA-256 `19137E740E01932FE7E740538B26B8EF588E6F1B9F98C4BD8335477C6E32BB08`.
- `narration-measurements-v1.json` — 81 words, 27.426 s detected speech, 4.167 s detected silence, descriptive speech-only pace 177.2 WPM. The project's 220 WPM generated-speech reference was not applied.
- `shotlist-v1.md`, `shotlist-v1.json`, `continuity.json` — approved 11-shot plan and continuity.
- `look-frame-v9-S04.png` — 1080 × 1920 Stage 4 candidate. It shows the BGC-inspired city road, a side-wide generic runner and pacer in the new kits, attached bibs, a small far-layer 2012 / 10K PB / 47 MIN board, and the shared “47 MIN” caption.
- `qc/look-frame-v9-front-check.png` — supplemental view used to compare the stored shoulder profile.
- `look-frame-review-v1.md` — visual check results and recorded brightness/saturation baseline.
- `environments/urban-road-race/bgc-inspired-route.js`, `characters/wardrobe/wardrobe.js` variants, and `props/race-event/race-event.js` — reusable set, road-race kit and event props. Their catalog entries are in review status, not approved.
- `look-frame.html`, `look-frame.js`, `render-look-frame.mjs` — Stage 4 scene and rebuild command.

## Stage 4 checks

- **Direction and palette:** pass. Warm clay forms, dawn lighting and the project's teal, coral, gold, cream and ink palette are visible.
- **Athlete outline:** pass. Both characters carry the shared dark ink outline.
- **Scenery:** pass. Painted surface texture and selected contour shells appear on opaque city facades; the open sky and road marks remain unoutlined.
- **Composition:** pass. The runners read as a full-body side-wide pair with the timing board behind them, in line with the approved S04 layout.
- **Shoulder profile:** pass. The frame uses the stored Kai model shoulder profile. The main three-quarter view and the supplemental front view show no visible mismatch against the existing Kai reference. The proposed wider shoulder candidate is not used.
- **Shared text and fonts:** pass. The spoken caption uses `drawCaption`; the race-board type and colours use `render/text-style.js` tokens. Poppins and Fredoka are available.
- **Look targets:** recorded from the final composite: mean luma 140/255 and mean saturation 0.238.

The still does not verify bib fit measurements, foot support over time or motion. The finish arch is built but outside S04's composition; it must appear in the later finish-shot still. No motion has been built or approved.

## Next step

Get approval or requested changes to `look-frame-v9-S04.png`. After approval, build and separately review the two library motions from the approved shot list before using them in Stage 5 shot stills.
