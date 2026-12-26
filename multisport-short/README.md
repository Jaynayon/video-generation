# Multisport project map

This project is a local 3D video-production workspace. Shared character and sport-animation systems feed numbered, video-specific packages. Start here for the folder map; use [`AGENTS.md`](AGENTS.md) for working rules and [`PROJECT-STATE.md`](PROJECT-STATE.md) for the current checkpoint.

## Architecture

```text
multisport-short/
├── characters/       approved character model, wardrobe, and look development
├── render/           shared scene runtime used by every film page
├── narration/        shared narration: voice and pace read from PROJECT-DIRECTION.md
├── animations/       reusable running, swimming, and cycling systems and studies
├── environments/     reusable environment assets and venue compositions
├── props/            reusable non-character props by category
├── asset-catalog/    searchable inventory of reusable asset definitions
├── videos/           numbered packages for every new video format
├── design-kit/       reusable print and UV texture workflow
├── src/              Remotion engine and film compositions
├── public/           static media and fonts used by Remotion projects
├── teardown/         private source references and transcripts
└── package.json      shared Node dependencies for the project
```

## Sources of truth

- [`PROJECT-DIRECTION.md`](PROJECT-DIRECTION.md) — lasting creative, visual, voice, and delivery defaults.
- [`PROJECT-STATE.md`](PROJECT-STATE.md) — current active checkpoint, approvals, and known limits.
- [`characters/README.md`](characters/README.md) — model and appearance assets; [`characters/wardrobe/README.md`](characters/wardrobe/README.md) — suit and headwear helpers.
- [`animations/README.md`](animations/README.md) — central animation index, with a README in each discipline folder.
- [`environments/README.md`](environments/README.md) and [`props/README.md`](props/README.md) — homes for reusable environment families, venue compositions and non-character props.
- [`asset-catalog/README.md`](asset-catalog/README.md) — asset IDs, review status, category manifests and the local searchable catalog.
- [`videos/README.md`](videos/README.md) — numbered catalog and package rules. All new videos go there, including Shorts and Reels.
- [`design-kit/README.md`](design-kit/README.md) — project-level print and UV texture toolkit. Its current trisuit prototype has an unresolved Gate A failure and a first-pass Gate B compositor; see its status handoff for limits.
- `src/` — Remotion rendering engine and film compositions; shared Three.js characters and sport animation systems remain in `characters/` and `animations/`.
- `public/` — static assets and fonts used by Remotion projects.
- `ANIMATION-HANDOFF.md` — the running-animation brief and the external-object coverage rules for hair, caps, helmets and goggles.
- `teardown/` — private reference footage, transcripts, and working source material. Do not publish or redistribute it.

## Local workflow

Run project commands from `multisport-short/`. Dependencies are installed once from `package.json` and `package-lock.json`. Follow each animation or video package README for local review and render commands. New videos follow the stages in [`../WORKFLOW.md`](../WORKFLOW.md). Preserve approved model assets; use new versioned filenames for revisions and move superseded exports to the archive folder described in the root `AGENTS.md`.
