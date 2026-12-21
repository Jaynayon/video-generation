# Video 002 — build and review

This is the directed revision of the 45-second triathlon explainer. It has its own source, narration, renders and final filename; video 001 remains intact.

## Files

- `SPEC.md` — scope, shot map and acceptance checks.
- `film.js`, `run-pose.js`, `index.html` — Three.js scene, run motion and browser entry point.
- `narration.json`, `voice.mjs`, `voice-*.wav`, `narration-mix.wav` — timed script and Kokoro audio.
- `render.mjs`, `mix.mjs`, `sound-design.mjs`, `finish.mjs` — build steps, original music pulse and movement accents.
- `picture-540.mp4` — picture before upscale and audio mix.
- `what-is-a-triathlon-directed-45s.mp4` — distinct final export.
- `still-*.jpg` — review frames from all shot beats.

Dependencies are shared from the multisport project root. Do not install packages inside this video folder.

## Rebuild

Run from `multisport-short/`:

```powershell
node make-film-run.mjs videos/002-what-is-a-triathlon-directed-45s/run-pose.js
node videos/002-what-is-a-triathlon-directed-45s/voice.mjs
node videos/002-what-is-a-triathlon-directed-45s/render.mjs --stills
node videos/002-what-is-a-triathlon-directed-45s/mix.mjs
node videos/002-what-is-a-triathlon-directed-45s/sound-design.mjs
node videos/002-what-is-a-triathlon-directed-45s/render.mjs
node videos/002-what-is-a-triathlon-directed-45s/finish.mjs
```

The voice step can download the public Kokoro model if it is not cached. The picture renderer writes inside this package. `finish.mjs` overwrites only this package's distinct directed export.

## Shared inputs

The scene loads the approved Mara model, shared swim and running rigs, and cycling fit code from the project folders. Keep shared assets and fit assumptions documented in the project checkpoint.
