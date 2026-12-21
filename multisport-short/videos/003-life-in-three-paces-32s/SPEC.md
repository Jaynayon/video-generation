# Video 003 — Life in Three Paces (32 seconds)

## Status

Gate 1, Gate 2 and Gate 3 are complete. The final Gate 3 export and acceptance results are linked below. Gate 2's measured image targets and cycling contact checks pass.

## Source and story

The user-provided `Life in Three Paces: Direction and Design Brief (v1)` is the task-specific direction for this video. It replaces the earlier 45-second coaching explainer with a 32-second, 14-shot story: Mara and Kai race together, Mara hits the wall, Kai helps her continue, and they finish together. Its duration, 120 BPM cut grid, palette, story and gate workflow override the multisport defaults for this package only.

## Format and edit

- 32 seconds, 24 fps, 768 frames, vertical 1080 × 1920 final still/film framing.
- 14 shots and 13 hard cuts aligned to the 12-frame beat grid; no dissolves.
- Gate 1 is a 540 × 960 timing animatic with placeholder blocking and click track.
- Gate 2 uses full-resolution 1080 × 1920 look-development stills.
- The exact shot map is [`direction/shotlist-v1.json`](direction/shotlist-v1.json).

## Gate 2 direction and deliverables

The images use warm clay materials, teal/coral/ink/cream sport styling, readable silhouettes, motivated directional light, a visible rim/outline treatment, and the existing continuous skinned Mara model. Kai has a deeper warm brown skin tone (`#7C4B35`), broader shoulders in his derived character, and a uniform 1.05 root scale. The root scale preserves the actual scaled bone lengths for the cycling fit solver.

- Hero stills: S03 swim, S07 bike, S10 run, S11 wall, S13 finish.
- Detail still: hand on the chainring.
- Character sheets: Mara suit front/back; neutral, determined, strain and grin expressions; Kai front/side/back turnaround.
- [`direction/lookdev-metrics-v15.json`](direction/lookdev-metrics-v15.json) records luminance, dark-pixel, character separation and pose-contact results.
- [`direction/STATUS-HANDOFF.md`](direction/STATUS-HANDOFF.md) records the review outcome and remaining questions.

All five hero stills pass the brief's mean-luminance thresholds, remain under 3% pixels below 0.08 luminance, and meet the character-separation threshold or show the outline. The Mara and Kai TT poses in S07 pass the existing contact limits after phase search. The chainring detail's Mara pose also passes. Values are in the metrics JSON.

The Gate 2 assets are derived copies. `clay-preview/seamless-mara.glb` and `clay-preview/seamless-athlete.mjs` remain unchanged. Shared dependencies remain in the project-level install.

## Gate 3 render and acceptance

- Final film: [`direction/life-in-three-paces-v6.mp4`](direction/life-in-three-paces-v6.mp4) — 32.0 seconds, 1080 × 1920, 24 fps, H.264 with AAC stereo at 48 kHz.
- Contact sheet: [`direction/life-in-three-paces-contact-v9.png`](direction/life-in-three-paces-contact-v9.png), sampled at 1 fps.
- Full checklist and per-shot measurements: [`direction/gate3-acceptance-v6.json`](direction/gate3-acceptance-v6.json). All 14 checklist items pass.
- Audio details: [`direction/gate3-audio-report-v6.json`](direction/gate3-audio-report-v6.json). Measured master loudness is −14.1 LUFS, true peak −2.2 dBFS.
- Final shot plan remains [`direction/shotlist-v1.json`](direction/shotlist-v1.json): 14 shots, 13 hard cuts on the 12-frame grid.

The six logical voice lines are seven timed segments: “And when it gets hard…” and “You don't go alone.” form one sentence split across S11 and S12. The specified `af_heart` voice uses +10% generation speed, +1 semitone and light room reverb. The procedural score is 120 BPM with the wall heartbeat drop, returning full beat at f600, plus the listed sport and finish effects.

S11 measures 0.6754 mean luminance and passes the brief's special ≥0.45 S11 threshold. Every other shot is 0.55–0.65. The maximum fraction of pixels below 0.08 luminance is 0.411%, under the 3% ceiling. The sampled first/last frame mean absolute channel error is 1.259 at 270 × 480, consistent with the intended loop under H.264 encoding.

The requested reference stills were not attached. The brief explicitly makes sections 1–8 the working spec until those stills arrive, so Gate 3 follows those written sections. Full-resolution skin stretch and collision limits remain unverified; the approved Mara GLB and generator passed a Git blob hash check unchanged. The generated voice and score have not been subjectively listened to in this session.
