# Multisport video catalog

Each numbered directory is a deliverable package: its scope, narration, video-specific source, assets, outputs and rebuild instructions live together.

All video formats use this catalog, including Shorts, Reels and long-form videos. Do not create a parallel format-specific deliverables folder. Keep shared character models, motion rigs and tools in their project-level folders, and put each deliverable's own files in its numbered package here.

Animation-only preview renders and evidence remain beside the reusable animation system they document. Final or shot-specific video work belongs in a numbered package here.

[`shorts/02-first-tri/`](../shorts/02-first-tri/STATUS-HANDOFF.md) is a legacy pre-rule package and is not part of this numbered catalog. See the [`shorts/README.md`](../shorts/README.md) migration note. Do not add new deliverables there. Before resuming it, register a numbered package here and migrate the active work while preserving its existing handoff, evidence, and cross-references.

Keep the ID stable once assigned. Use the next zero-padded number for new videos and a short descriptive slug. A package status distinguishes planned, in-progress, review and current export states; versions of one video remain inside its package.

| ID | Video | Status | Specification |
| --- | --- | --- | --- |
| `001` | What Is a Triathlon? (45 seconds) | Preserved original export | [`001-what-is-a-triathlon-45s/SPEC.md`](001-what-is-a-triathlon-45s/SPEC.md) |
| `002` | What Is a Triathlon? Directed revision (45 seconds) | Rendered review export | [`002-what-is-a-triathlon-directed-45s/SPEC.md`](002-what-is-a-triathlon-directed-45s/SPEC.md) |
| `003` | Life in Three Paces (32 seconds) | Gate 3 render complete; 14/14 acceptance checks pass | [`003-life-in-three-paces-32s/SPEC.md`](003-life-in-three-paces-32s/SPEC.md) |
| `004` | Five Things Before Your First Triathlon (65 seconds) | Gate 3 v4 full render in progress; v1–v3 renders preserved | [`004-five-things-first-triathlon-65s/SPEC.md`](004-five-things-first-triathlon-65s/SPEC.md) |

Shared character models and wardrobe stay in `characters/`. Reusable running, swimming and cycling animation code and studies live in `animations/`. Video packages reference those shared sources; each package keeps its own shot choreography and deliverable assets. Private reference footage remains under `teardown/`.

Dependencies are declared once in `multisport-short/package.json` and installed in the project-level `node_modules/`. Video packages share that install rather than keeping separate dependency trees.
