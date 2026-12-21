# Multisport project guide

The workspace root `AGENTS.md` applies here. Use [`../VIDEO-GENERATION.md`](../VIDEO-GENERATION.md) for the workspace settings architecture, [`PROJECT-DIRECTION.md`](PROJECT-DIRECTION.md) for creative and voice settings, and [`../PROJECT-STATE.md`](../PROJECT-STATE.md) for the current save point.

## Working conventions

- Run Node commands from `multisport-short/`; the workspace root is `video-generation/`.
- Keep Node dependencies in the project-level `package.json` and `node_modules/`. Do not create a separate dependency install inside each video package unless a real version conflict requires it.
- Preserve `clay-preview/seamless-mara.glb`, the approved continuous skinned Mara model. Do not replace it with segmented capsules or scale limbs to fit poses.
- Mara's default trisuit is the white and ink gradient race suit (`white-ink-gradient`). The original white and ink suit (`race-white-ink`), teal and coral suit (`teal-coral`), and both Video 003 colorways (`video-003-mara`, `video-003-kai`) remain available through `clay-preview/wardrobe.js`. Use the original warm clay palette and restrained, detailed sets.
- Face +X, up +Y, right +Z. A camera at +Z sees Mara's right side.
- Prefer small, reviewable changes. Preserve approved previews and earlier revisions. Give new exports distinct names when revising a preview.
- Validate executed poses and contact points numerically as well as visually. Report failed tests and unverified skin limits.
- Honor approval gates in the current brief. Do not assume approval for a later stage. Ask before changing the approved mesh or rendering a full film.
- Keep reference footage and transcripts in `teardown/` private. Do not publish or redistribute them.

## Useful entry points

- `clay-preview/` holds the approved GLB, rig utilities, run/swim studies and rendering scripts.
- `cycling-study/` holds the current cycling bikes, fit solver, interactive viewer, tests and three six-second clips.
- `videos/` is the catalog of numbered video packages. Each package contains its spec, video-specific build files, assets and output instructions; shared rigs remain in their project folders.
- `PROJECT-DIRECTION.md` is the current creative and voice settings source. `DRAFTS.md`, `STYLE.md` and `ANIMATION-HANDOFF.md` contain earlier story, visual and animation studies.
- Read `../PROJECT-STATE.md` before relying on older draft documents or historical previews.

## Verification

Run the following commands from `multisport-short/`.

    node clay-preview/serve-review.mjs

Open `http://127.0.0.1:4173/cycling-study/index.html?pos=tt&view=side` for the fit viewer. Use the GUI to select a position, view and crank phase. The browser console exposes `window.runTests()`.

    node cycling-study/audit.mjs
    node cycling-study/skin-probe.mjs
    node clay-preview/render-cycle-gate-b.mjs
    node clay-preview/render-cycle-videos.mjs

The render scripts use Node, the installed Remotion Chrome for Testing and FFmpeg at `~/.local/bin/ffmpeg.exe` on this Windows setup. Chrome must be launched with the working flags in `clay-preview/render-cycle-videos.mjs`, including `--disable-breakpad`, `--disable-crash-reporter`, and `--no-sandbox`; a simplified headless Chrome launch can exit during startup (Crashpad pipe errors). Reuse that launch setup when making preview renderers. Rendering videos overwrites the three named cycling exports. Inspect changes before rerendering; use a distinct output filename for previews or revisions. `clay-preview/render-cycle-white-ink-preview.mjs` is an example that renders the default white and ink suit to a separate TT preview file.

The repository also includes a Remotion starter. `npm run typecheck` checks its TypeScript. Three.js study scripts have their own browser and numeric checks.
