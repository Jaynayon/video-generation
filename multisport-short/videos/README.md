# Multisport video catalog

Each numbered directory is a deliverable package: its scope, narration, video-specific source, assets, outputs and rebuild instructions live together.

Keep the ID stable once assigned. Use the next zero-padded number for new videos and a short descriptive slug. A package status distinguishes planned, in-progress, review and current export states; versions of one video remain inside its package.

| ID | Video | Status | Specification |
| --- | --- | --- | --- |
| `001` | What Is a Triathlon? (45 seconds) | Preserved original export | [`001-what-is-a-triathlon-45s/SPEC.md`](001-what-is-a-triathlon-45s/SPEC.md) |
| `002` | What Is a Triathlon? Directed revision (45 seconds) | Rendered review export | [`002-what-is-a-triathlon-directed-45s/SPEC.md`](002-what-is-a-triathlon-directed-45s/SPEC.md) |
| `003` | Life in Three Paces (32 seconds) | Gate 3 render complete; 14/14 acceptance checks pass | [`003-life-in-three-paces-32s/SPEC.md`](003-life-in-three-paces-32s/SPEC.md) |

Shared character models, swim/run rigs and cycling fit modules stay in `clay-preview/` and `cycling-study/`. Video packages reference those shared sources instead of copying them. Technical motion studies and private reference footage remain in their existing study/private folders.

Dependencies are declared once in `multisport-short/package.json` and installed in the project-level `node_modules/`. Video packages share that install rather than keeping separate dependency trees.
