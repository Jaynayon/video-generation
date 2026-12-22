# Gate 1 v2 — blocked on shot-count discrepancy

**Question for the user:** The v2 addendum calls for 18 shots in its Gate 1 checks, but its shot table lists 17 IDs (H1, H2, S1–S4, T1, B1–B3, T2, R1–R3, K1, F1, E1). The listed ranges already span all 1,344 frames. Which additional shot should be included, and what action and frame range should it cover? Adding one would require splitting or re-timing a listed shot.

**Gate status:** Stopped before building Gate 1, as instructed not to guess. No animatic, shotlist v2, contact sheets, continuity table, or QC report were generated; Gate 1 checks could not be run until the shot plan is clarified. Gate A and the protected Mara source files were not touched.

**Completed:** Saved section 4 of the QC round 1 file as `multisport-short/GUIDELINES-QC.md` for future renders.

## Swim cap coverage pass

- Added the external-object coverage rule to `multisport-short/ANIMATION-HANDOFF.md` and the standing render QC rules. External gear must cover the anatomy it is designed to cover; swim caps cover the scalp from the forehead hairline over the crown, sides and back, with the face left visible below the cap edge.
- Added reusable `createSwimCapGeometry()` and `attachSwimCap()` exports to `multisport-short/characters/wardrobe/wardrobe.js`; the 003 lookdev imports the shared helper. The approved Mara GLB and generator remain unchanged.
- Rendered `swim-cap-coverage-v9.png` with Mara and Kai from front, side, back and top, and `default-athlete-swim-cap-front-v1.png` as a full-body front view of Mara.
- Added reusable `attachSwimGoggles(head, options)` and `SWIM_GOGGLE_COLORS` to the shared wardrobe module. Swim lenses now sit in front of the eye forms, and the attached strap wraps around the cap/head. The rule is recorded in `GUIDELINES-QC.md` and `ANIMATION-HANDOFF.md`.
- Rendered `default-athlete-swim-goggles-front-v1.png` and `swim-goggles-coverage-v1.png` for front, side, back and top review of both athletes.

# Gate 3 handoff — Life in Three Paces

## Result

Gate 3 is complete. The final vertical film is [`life-in-three-paces-v6.mp4`](life-in-three-paces-v6.mp4). The 1 fps contact sheet is [`life-in-three-paces-contact-v9.png`](life-in-three-paces-contact-v9.png), and [`gate3-acceptance-v6.json`](gate3-acceptance-v6.json) records all 14 acceptance checks as passing.

The finished export is 32.0 seconds, 768 frames at 24 fps, 1080 × 1920, H.264 video with AAC stereo at 48 kHz. It has 14 shots and 13 hard cuts, each on the 12-frame beat grid. No dissolve is used.

## Acceptance notes

| Check | Result | Evidence |
| --- | --- | --- |
| Format and duration | Pass | Final mux metadata; 768 decoded frames |
| Title and dive timing | Pass | First title resolves by f12; S02 starts at f36 and splashes at f60 |
| Cut count and beat grid | Pass | 13 hard cuts, all divisible by 12 |
| One swim, bike and run block | Pass | S02–S05 swim; S06–S09 bike; S10–S14 run; no shot reused |
| Kai beats | Pass | S04, S07, S08, S12, S13 and S14 |
| Shot luminance and dark pixels | Pass | Every shot meets its limit; maximum below-0.08 fraction is 0.411% |
| Character and bike outlines | Pass | Outlines visible on athletes and bikes, none on background |
| Suit and expressions | Pass | Teal/coral/ink reads without colour smear; expressions change through the story |
| Platform safe zones | Pass | Titles respect the 140 px side margin; captions sit above the bottom UI exclusion |
| Music and effects | Pass | 120 BPM structure, heartbeat wall section, return at f600 and required effects |
| Replay loop | Pass | First and final framing share S01's pose; decoded endpoint MAE is 1.259 at 270 × 480 |
| Original mesh and generator | Pass | Git blob hashes match `HEAD` for both approved source files |

The per-shot Rec.709 means are in the acceptance JSON. S11 is 0.6754; it passes the brief's special S11 floor of 0.45. The other 13 shots fall in the 0.55–0.65 band. Audio measures −14.1 LUFS integrated and −2.2 dBFS true peak. The detailed audio record is [`gate3-audio-report-v6.json`](gate3-audio-report-v6.json).

## Voice and direction

The brief's six logical voice lines are implemented as seven timed segments. “And when it gets hard…” and “You don't go alone.” are one sentence split between S11 and S12. The voice is Kokoro `af_heart`, generated at +10% speed and pitched up one semitone, with light room reverb.

The final card uses a soft cream/teal gradient, with the title fully on by f720. The two six-frame transition windows use a horizontal whip smear over a full frame. The underwater shot has a low muffled accent; the score and sound-effect timing follows the written brief.

## Remaining limits

- The brief's requested reference stills were not attached. Its section 9 says sections 1–8 remain the working spec until those stills are supplied.
- Full-resolution skin stretch and collision limits remain unverified. The approved Mara GLB and generator were unchanged.
- The Gate 2 review noted small face/brow forms and angular suit-colour boundaries at the shoulder. Suit colours read crisply in the final export, but those details remain potential later polish.
- The generated voice and score were measured but not subjectively auditioned in this session.

## Gate 2 record

The previous Gate 2 measurements, selected character assets and cycling contact results remain in [`lookdev-metrics-v15.json`](lookdev-metrics-v15.json). Kai uses the selected deeper warm brown (`#7C4B35`) skin tone and the derived 1.05 uniform root scale. The five hero stills and Mara/Kai TT contact checks passed their Gate 2 targets.

