# Animation library

This is the central hub for reusable sport movement code, animation studies, review tools, and their evidence.

Read [`MOTION-STANDARDS.md`](MOTION-STANDARDS.md) first: the rules for believable movement, what every library motion must provide, how to add a new motion, and the catalogue of motions with their status. Reuse is the default, not a limit: when a shot needs a motion that is not here, build it here and get it approved, then use it.

## Disciplines

- [`running/`](running/README.md) — running poses, cycle sampling, audits, and previews.
- [`swimming/`](swimming/README.md) — swim rig, stroke timing, recovery studies, and previews.
- [`cycling/`](cycling/README.md) — procedural bikes, rider fit, cycling motion previews, and fit checks.
- [`shared/`](shared/README.md) — rig helpers and review tools used across disciplines.

Character meshes, wardrobe, and character look development remain in [`../characters/README.md`](../characters/README.md). Video-specific shot choreography and final deliverables remain with each package under [`../videos/README.md`](../videos/README.md); the reusable movement systems those packages call live here.

Run commands from `multisport-short/`. Use each discipline README for its entry points and review workflow. Project dependencies remain in the project-level `package.json`.
