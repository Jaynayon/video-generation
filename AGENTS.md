# Video generation workspace guide

Use [`VIDEO-GENERATION.md`](VIDEO-GENERATION.md) to find each project's creative settings and current state. Project-specific `AGENTS.md` and `PROJECT-DIRECTION.md` files apply within their project folders.

## Production workflow

Follow [`WORKFLOW.md`](WORKFLOW.md) for every new video. In short:

- Start from the user's short brief. Draft the script for them to react to; do not ask for a full script. Finalize the script, then generate and lock the narration audio (measured timings, the user's listen), then build the shot list from those timings.
- Work through the stages in order: script, narration (audio), shot list, look frame, shot stills, motion check, full render. Each needs the user's approval before the next starts. Never run a full render before the per-shot stills and the motion check are approved.
- Animation is the heart of the work. The motion check covers every shot in which anything moves, as a clip the user watches plus measurements, against the project's motion standards. Stills cannot pass a motion check.
- Check the asset catalog and domain libraries before planning what to build. Reuse compatible assets by default, but set no quota or cap on new models, characters, animations, environments, props or other assets a video needs. Build missing assets as needed. Put each standalone asset in its project domain folder and catalog it; keep only genuinely video-specific composition or one-off shot assets in that numbered video package. New motions are built in the project's animation library, approved on their own, and then used.
- Build and review one shot at a time.
- Before reporting a visual result, open the still and describe what is in it. Report anything unchecked as "not verified"; for anything the viewer sees, that blocks the next stage.
- When something looks wrong, find the cause before changing anything. Do not adjust output or thresholds to make a check pass.
- End each session by updating the package's `STATUS-HANDOFF.md` to what is true now. Describe only outputs that exist.

## Shared working conventions

- When the user asks to make, draft, or write a plan, save the plan as a Markdown file under the workspace-root `.codex/plans/` unless they request another location or a chat-only plan. Link the saved plan in the response. Treat the plan as a proposal; do not implement its tasks unless asked.
- Put reusable visual assets in their project's domain folders and record reusable definitions in the project's asset catalog. Catalog asset families and variants, not every scene placement; keep venue layout and shot choreography with the venue or video package that owns them.
- Store every video deliverable in its project's `videos/` folder, in its own numbered package, regardless of format or length. Do not create format-specific deliverables folders such as `shorts/` or `reels/`.
- Work from the project folder documented by that project's instructions for local commands.
- For new multisport videos, follow `multisport-short/PROJECT-DIRECTION.md`'s `scenery_finish`: new `buildVenue()` calls inherit the painted scenery preset. Remove a legacy `{sceneryStyle: 'current'}` override from copied examples unless the shot is preserving an existing approved look. The studio backdrop has a separate style and review.
- To start a new video, use the project skill `/create-video` (`.claude/skills/create-video/`). It sets up the numbered package from a short brief and walks the parts in order: script, narration, shot list with its motion plan and build list, look frame, shot stills, motion check, render.
- To preview a video, use the project skill `/preview-video` (`.claude/skills/preview-video/`). It builds the package's low-resolution preview and returns the command for the full render, which the user runs themself. Only Video 004 has a preview build so far.
- Prefer small, reviewable changes. Preserve approved assets. Give revised exports distinct names, and never overwrite an export the user has not reviewed.
- Keep the repository lean. Commit one current export and its latest contact sheet per video. When a revision is superseded, move it to `../video-generation-archive/` (same relative path) instead of committing it. Do not commit regenerable intermediates such as picture-only renders or pre-mix audio; see `.gitignore`.
- Validate changes in the way the project requires and report failed checks or limits that remain unverified.
- Honor the current user request and each project's approval gates. Do not assume approval for a later production stage.
- Keep reference footage and transcripts in project-private working folders. Do not publish or redistribute them.

## Current workspace state

The current registered project is `multisport-short/`. Its creative and voice settings are in `multisport-short/PROJECT-DIRECTION.md`; its local workflow and protected assets are documented in `multisport-short/AGENTS.md`. `multisport-short/PROJECT-STATE.md` is its current checkpoint. New project types should use their own project folder and local settings, instructions and state, then be added to `VIDEO-GENERATION.md`.
