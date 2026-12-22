# What Is a Triathlon? — build and review

Status: existing 45-second export, organized as the first numbered video package. The source and final file are preserved from the former `film-45/` folder.

## Files

- `SPEC.md` — video scope, current creative brief and acceptance checks.
- `film.js`, `run-pose.js`, `index.html` — scene composition, run pose and browser entry point.
- `narration.json`, `voice.mjs`, `voice-*.wav`, `narration-mix.wav` — narration text, voice generation and audio.
- `render.mjs`, `mix.mjs`, `finish.mjs` — build steps.
- `picture-540.mp4` — rendered picture before final upscale and mix.
- `what-is-a-triathlon-45s.mp4` — existing final export.
- `still-*.jpg` — review frames.

All dependencies, including Kokoro for voice generation and Three.js/Remotion for rendering, are declared in the multisport project's `package.json` and installed once in `multisport-short/node_modules`. Do not add a video-local dependency install unless a future video has a genuine version conflict.

## Rebuild

Run from `multisport-short/`:

```powershell
node make-film-run.mjs
node videos/001-what-is-a-triathlon-45s/render.mjs
node videos/001-what-is-a-triathlon-45s/mix.mjs
node videos/001-what-is-a-triathlon-45s/finish.mjs
```

To regenerate voice audio, run `node videos/001-what-is-a-triathlon-45s/voice.mjs` from the project root. It can download the public Kokoro model. The final step overwrites the existing final export; use a distinct filename for a review render and follow the project approval gate before a full-film rebuild.

## Shared inputs

The scene imports the approved Mara model and shared running, swimming, and cycling code from `animations/` and character assets from `characters/`. Do not copy or change those shared assets as part of this package without following the project-level approval gates.
