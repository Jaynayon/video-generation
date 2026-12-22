# Video 001 — What Is a Triathlon?

## Status

Existing export, reorganized into a numbered source package. The output exists; any new creative revision or full-film render remains subject to the project's approval gates.

## Scope

- **Purpose:** Explain a triathlon as a continuous challenge combining swimming, cycling and running.
- **Lead:** Mara, using the approved continuous skinned model.
- **Format:** 45 seconds, vertical 9:16, 1080 × 1920, 24 fps.
- **Narration:** English, generated with Kokoro `af_heart`; phrase text and timings are in `narration.json`.
- **Creative defaults:** Follow [`../../PROJECT-DIRECTION.md`](../../PROJECT-DIRECTION.md) for palette, voice delivery, directing and caption preferences.

## Current timing map

The detailed implementation is in `film.js`. Its chapter ranges are:

| Time | Current section |
| --- | --- |
| 0–5.8 s | Opening question; run scene |
| 5.8–11.4 s | Swim and first transition |
| 11.4–16.8 s | Cycling |
| 16.8–23.8 s | Run and finish setup |
| 23.8–33.2 s | Rhythm, steady effort and endurance |
| 33.2–38.2 s | Distance variation |
| 38.2–41.5 s | Three disciplines |
| 41.5–45 s | Closing run section and end title |

This table describes the current export. Use the project direction settings to guide any future storyboard revision; do not treat this as approval for a new cut.

## Acceptance checks

- Final export is 45 seconds, 1080 × 1920, 24 fps, with narration present and synced.
- Mara uses the approved model at the established scale and proportions.
- Shared run, swim and cycling inputs resolve from the multisport project root.
- Keep the three disciplines understandable at vertical-phone size and keep titles/captions in the safe area.
- Report known fit or skin-validation limitations from the project `PROJECT-STATE.md` when evaluating new motion.

## Build and source

Use the commands in [`README.md`](README.md). Source-specific code and media are in this folder; shared rigs and character assets are in the paths referenced there and in `film.js`.
