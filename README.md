# Video Generation Workspace

This repository is a workspace for video projects. The current registered project is `multisport-short/`, an animated multisport explainer with shared character and motion studies plus numbered video packages.

## Start here

- [`VIDEO-GENERATION.md`](VIDEO-GENERATION.md) lists projects and explains where their settings live.
- [`PROJECT-STATE.md`](PROJECT-STATE.md) records the current project checkpoint and known limits.
- [`multisport-short/README.md`](multisport-short/README.md) is the multisport project's architecture map and navigation entry point.
- [`multisport-short/AGENTS.md`](multisport-short/AGENTS.md) describes the project workflow and local conventions.
- [`multisport-short/PROJECT-DIRECTION.md`](multisport-short/PROJECT-DIRECTION.md) contains its creative and voice settings.
- [`multisport-short/videos/README.md`](multisport-short/videos/README.md) indexes the video packages.

## Project layout

- [`multisport-short/characters/`](multisport-short/characters/README.md) — athlete models, wardrobe, and character look development.
- [`multisport-short/animations/`](multisport-short/animations/README.md) — reusable running, swimming, and cycling animation code, studies, and review tools.
- [`multisport-short/videos/`](multisport-short/videos/README.md) — numbered deliverable packages and their build instructions.
- [`multisport-short/design-kit/`](multisport-short/design-kit/README.md) — project-level print and UV texture toolkit, currently prototyped around trisuit graphics; its UV charts failed Gate A and the current prototype status is documented in its handoff.
- `multisport-short/src/` — the Remotion engine and film compositions, separate from the shared Three.js character and animation systems.
- [`multisport-short/shorts/README.md`](multisport-short/shorts/README.md) — legacy Short #2 package guide. New video deliverables go in `videos/`; follow its migration note before resuming that work.
- The project-level `STYLE.md`, `DRAFTS.md`, and `ANIMATION-HANDOFF.md` — earlier creative and motion planning material; use current project settings and state as the active references.
- `multisport-short/teardown/` — private reference footage and transcripts. Keep these project-private.

## Local development

Node dependencies are managed once for the multisport project. From `multisport-short/`, install the locked dependencies and run the TypeScript check:

```powershell
npm ci
npm run typecheck
```

For previews or video renders, follow the relevant project and video package instructions. Some render workflows also require the local Chrome and FFmpeg setup documented in `multisport-short/AGENTS.md`.
