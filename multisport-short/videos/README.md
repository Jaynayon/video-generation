# Multisport video catalog

Each numbered directory is a deliverable package: its scope, narration, video-specific source, assets, outputs and rebuild instructions live together.

All video formats use this catalog, including Shorts, Reels and long-form videos. Do not create a parallel format-specific deliverables folder. Keep shared character models, motion rigs and tools in their project-level folders, and put each deliverable's own files in its numbered package here.

New packages follow [`../../WORKFLOW.md`](../../WORKFLOW.md): they start from a short `BRIEF.md`, pass through script, narration (audio), shot list, look frame, shot stills and motion check with an approval at each, and only then get a full render. Packages `001` to `004` predate that workflow and use `SPEC.md` instead of `BRIEF.md`.

Animation-only preview renders and evidence remain beside the reusable animation system they document. Final or shot-specific video work belongs in a numbered package here.

Keep the ID stable once assigned. Use the next zero-padded number for new videos and a short descriptive slug. A package status distinguishes planned, in-progress, review and current export states; versions of one video remain inside its package.

| ID | Video | Status | Specification |
| --- | --- | --- | --- |
| `001` | What Is a Triathlon? (45 seconds) | Preserved original export | [`001-what-is-a-triathlon-45s/SPEC.md`](001-what-is-a-triathlon-45s/SPEC.md) |
| `002` | What Is a Triathlon? Directed revision (45 seconds) | Rendered review export | [`002-what-is-a-triathlon-directed-45s/SPEC.md`](002-what-is-a-triathlon-directed-45s/SPEC.md) |
| `003` | Life in Three Paces (32 seconds) | Full render (stage 7) complete; 14/14 acceptance checks pass | [`003-life-in-three-paces-32s/SPEC.md`](003-life-in-three-paces-32s/SPEC.md) |
| `004` | Five Things Before Your First Triathlon (65 seconds) | Full render (stage 7) v3 rendered, QC failed one look check; v4 not rendered | [`004-five-things-first-triathlon-65s/SPEC.md`](004-five-things-first-triathlon-65s/SPEC.md) |
| `005` | Swim Faster - Buy a Bike (about 13 seconds) | Stages 1 to 6 approved (narration v2, shot list v2, motion check v2); music mix v3 approved; full render not yet run | [`005-swim-faster-buy-a-bike-15s/BRIEF.md`](005-swim-faster-buy-a-bike-15s/BRIEF.md) |
| `006` | Sub-Piolo: the 10K benchmark (about 32 seconds) | Stages 1–3 approved; Stage 4 look frame awaiting approval | [`006-sub-piolo-32s/BRIEF.md`](006-sub-piolo-32s/BRIEF.md) |

Shared character models and wardrobe stay in `characters/`. Reusable running, swimming and cycling animation code and studies live in `animations/`. Reusable scenery and venue compositions live in `environments/`; reusable non-character props live in `props/`. The [`asset-catalog/`](../asset-catalog/README.md) index records their IDs, status and usage. Video packages reference shared sources and keep their own shot choreography and deliverable assets. Private reference footage remains under `teardown/`.

Dependencies are declared once in `multisport-short/package.json` and installed in the project-level `node_modules/`. Video packages share that install rather than keeping separate dependency trees.
