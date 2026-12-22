# Multisport project map

This project is a local 3D video-production workspace. Shared character and sport-animation systems feed numbered, video-specific packages. Start here for the folder map; use [`AGENTS.md`](AGENTS.md) for working rules and [`../PROJECT-STATE.md`](../PROJECT-STATE.md) for the current checkpoint.

## Architecture

```text
multisport-short/
├── characters/       approved character model, wardrobe, and look development
├── animations/       reusable running, swimming, and cycling systems and studies
├── videos/           numbered packages for every new video format
├── design-kit/       reusable print and UV texture workflow
├── src/              Remotion engine and film compositions
├── public/           static media and fonts used by Remotion projects
├── teardown/         private source references and transcripts
├── shorts/           legacy Short #2 package; do not add new deliverables here
└── package.json      shared Node dependencies for the project
```

## Sources of truth

- [`PROJECT-DIRECTION.md`](PROJECT-DIRECTION.md) — lasting creative, visual, voice, and delivery defaults.
- [`../PROJECT-STATE.md`](../PROJECT-STATE.md) — current active checkpoint, approvals, and known limits.
- [`characters/README.md`](characters/README.md) — model and appearance assets; [`characters/wardrobe/README.md`](characters/wardrobe/README.md) — suit and headwear helpers.
- [`animations/README.md`](animations/README.md) — central animation index, with a README in each discipline folder.
- [`videos/README.md`](videos/README.md) — numbered catalog and package rules. All new videos go there, including Shorts and Reels.
- [`shorts/README.md`](shorts/README.md) — legacy Short #2 location and migration note.
- [`design-kit/README.md`](design-kit/README.md) — project-level print and UV texture toolkit. Its current trisuit prototype has an unresolved Gate A failure and a first-pass Gate B compositor; see its status handoff for limits.
- `src/` — Remotion rendering engine and film compositions; shared Three.js characters and sport animation systems remain in `characters/` and `animations/`.
- `public/` — static assets and fonts used by Remotion projects.
- `STYLE.md`, `DRAFTS.md`, and `ANIMATION-HANDOFF.md` — supporting historical planning material. The generated assets formerly in `drafts/` were removed. Check `PROJECT-DIRECTION.md` and `../PROJECT-STATE.md` for current defaults and status.
- `teardown/` — private reference footage, transcripts, and working source material. Do not publish or redistribute it.

The existing `shorts/02-first-tri/` folder predates the `videos/` rule. It remains the recorded location for that in-progress legacy package until it is migrated. Do not add new deliverable files there. Before resuming it, register a numbered package in `videos/` and migrate the active work while preserving its handoff, evidence, and cross-references.

## Local workflow

Run project commands from `multisport-short/`. Dependencies are installed once from `package.json` and `package-lock.json`. Follow each animation or video package README for local review and render commands. Preserve approved model assets and earlier reviewed exports; use new versioned filenames for revisions.
