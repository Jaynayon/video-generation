# Video generation hub

This file is the workspace index for multiple video projects and their configurable creative settings. It stays project-agnostic; each project keeps its own visual, directing, narration and delivery preferences.

## Current projects

| Project | Type | Project guide | Direction settings | Video catalog | Current state |
| --- | --- | --- | --- | --- |
| `multisport-short/` | Animated multisport explainer | [`multisport-short/README.md`](multisport-short/README.md) | [`multisport-short/PROJECT-DIRECTION.md`](multisport-short/PROJECT-DIRECTION.md) | [`multisport-short/videos/README.md`](multisport-short/videos/README.md) | [`multisport-short/PROJECT-STATE.md`](multisport-short/PROJECT-STATE.md) |
| `creator-style-short/` | Animated creator-style test Shorts | [`creator-style-short/README.md`](creator-style-short/README.md) | [`creator-style-short/PROJECT-DIRECTION.md`](creator-style-short/PROJECT-DIRECTION.md) | [`creator-style-short/videos/README.md`](creator-style-short/videos/README.md) | [`creator-style-short/PROJECT-STATE.md`](creator-style-short/PROJECT-STATE.md) |

When a new project type is added, give it a dedicated folder and a `PROJECT-DIRECTION.md`, then add a row here. Examples could include creator content, horror or comedy; their tone and voice settings belong to those projects rather than the workspace-wide defaults.

## File responsibilities

| File | Source of truth for |
| --- | --- |
| `AGENTS.md` | Workspace-wide working rules and navigation |
| `WORKFLOW.md` | The production stages, approvals and agent rules for every new video |
| `VIDEO-GENERATION.md` | Project registry and settings architecture |
| `<project>/README.md` | Project architecture and folder navigation |
| `<project>/PROJECT-DIRECTION.md` | Long-lived creative, directing, voice-over and delivery preferences |
| `<project>/AGENTS.md` | Project instructions and pointers inherited by its subfolders |
| `<project>/characters/` | Reusable character models, wardrobe and appearance work |
| `<project>/animations/` | Shared animation systems, discipline studies, review tools and evidence |
| `<project>/environments/` | Reusable scenery families and venue compositions |
| `<project>/props/` | Reusable non-character objects grouped by category |
| `<project>/asset-catalog/` | Stable IDs, statuses, dependencies, previews and search for reusable definitions |
| `<project>/render/` | Shared rendering runtime, materials, lighting, text and presentation helpers |
| `<project>/design-kit/` | Project-level print and texture utilities; current scope is described by its README |
| `<project>/src/` | Project-specific rendering engine and compositions |
| `<project>/videos/` | Numbered packages for video deliverables of every format |
| `<project>/PROJECT-STATE.md` | Current project state only: active work, approved assets, known limits and next step |
| `<video package>/BRIEF.md` and shot list | Requirements for one specific deliverable |
| `<video package>/STATUS-HANDOFF.md` | That video's current stage, approvals and unverified items; current state only |

Each project keeps its own state file in its project folder and registers it here.

## Video package location

Every video deliverable belongs in its project's `videos/` folder, in its own numbered package. This applies to Shorts, Reels, long-form videos, and any other video format. Do not create format-specific sibling folders such as `shorts/` or `reels/`. Keep shared models, rigs, tools and studies in their dedicated project folders; keep each deliverable's brief, shot plan, source, assets, outputs and rebuild instructions together in its `videos/` package. Short preview renders that document a reusable animation system stay with that system as review evidence; they are not separate video deliverable packages.

## Settings format

Each `PROJECT-DIRECTION.md` starts with a short YAML settings block followed by plain-language notes. Use the shared top-level groups below, then add project-specific groups when needed:

```yaml
config_version: 1
project_id: project-folder-name
project_type: project-type
settings_status: working-baseline
output: {}
story: {}
direction: {}
visual: {}
voice_over: {}
audio: {}
captions: {}
assets: {}
approval_gates: {}
```

Use `current` for a setting already used in the project, `preferred` for an ongoing creative preference, `proposed` for a recommendation that still needs a decision, and `tbd` when the choice is open. Explain uncertain or inferred preferences in the notes instead of presenting them as confirmed.

## How to add or update a project

1. Create the project folder and its `PROJECT-DIRECTION.md` using the shared settings groups.
2. Add a project `AGENTS.md` that points back to this hub and to the project settings. This makes the architecture visible while working anywhere under that folder.
3. Add the project and its settings/state links to the registry above.
4. Keep long-lived preferences in `PROJECT-DIRECTION.md`, changing progress in the project state file, and one-off requirements in the specific brief.
5. If a brief or explicit user request overrides a stored preference, follow the current request for that task and update the settings file only when the user establishes a lasting change.

## Precedence

Follow the latest explicit user direction first, then an approved task-specific brief, then the project settings, then these generic workspace conventions. Project settings are defaults for new work, not approval to change protected assets or start a later production stage.

The YAML block is a human-maintained settings shape for now. Renderers do not automatically read it yet; it can be moved into a structured runtime config later without changing the responsibility boundaries above.
