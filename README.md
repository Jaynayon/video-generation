# Video Generation Workspace

This repository is a workspace for video projects. The current registered project is `multisport-short/`, an animated multisport explainer with shared character and motion studies plus numbered video packages.

## Start here

- [`VIDEO-GENERATION.md`](VIDEO-GENERATION.md) lists projects and explains where their settings live.
- [`PROJECT-STATE.md`](PROJECT-STATE.md) records the current project checkpoint and known limits.
- [`multisport-short/AGENTS.md`](multisport-short/AGENTS.md) describes the project workflow and local conventions.
- [`multisport-short/PROJECT-DIRECTION.md`](multisport-short/PROJECT-DIRECTION.md) contains its creative and voice settings.
- [`multisport-short/videos/README.md`](multisport-short/videos/README.md) indexes the video packages.

## Project layout

- `multisport-short/clay-preview/` — shared character, rig and motion studies.
- `multisport-short/cycling-study/` — bicycle models, fit work and cycling previews.
- `multisport-short/videos/` — numbered deliverable packages and their build instructions.
- `multisport-short/src/` — Remotion starter source.

## Local development

Node dependencies are managed once for the multisport project. From `multisport-short/`, install the locked dependencies and run the TypeScript check:

```powershell
npm ci
npm run typecheck
```

For previews or video renders, follow the relevant project and video package instructions. Some render workflows also require the local Chrome and FFmpeg setup documented in `multisport-short/AGENTS.md`.
