@C:\Users\jnayo\.codex\RTK.md

# Codex project guide

This workspace contains the original 3D multisport Short project in `multisport-short/`. Read `PROJECT-STATE.md` first for the latest save point, approved assets, known issues and next steps.

## Working conventions

- Work from `multisport-short/` for Node commands. The workspace root is `video-generation/`.
- Preserve `clay-preview/seamless-mara.glb`, the approved continuous skinned Mara model. Do not replace it with segmented capsules or scale limbs to fit poses.
- Mara's default trisuit is the white and ink race suit. The earlier teal and coral suit remains available through `multisport-short/clay-preview/wardrobe.js` (`applyTrisuit(root, 'teal-coral')`). Use the original warm clay palette and restrained, detailed sets.
- Face +X, up +Y, right +Z. A camera at +Z sees Mara's right side.
- Prefer small, reviewable changes. Preserve approved previews and earlier revisions. Give new exports distinct names when revising a preview.
- Validate executed poses and contact points numerically as well as visually. Report failed tests and unverified skin limits.
- Honor approval gates in the current brief. Do not assume approval for a later stage. Ask before changing the approved mesh or rendering a full film.
- Keep reference footage and transcripts in `teardown/` private. Do not publish or redistribute them.

## Useful entry points

- `multisport-short/clay-preview/` holds the approved GLB, rig utilities, run/swim studies and rendering scripts.
- `multisport-short/cycling-study/` holds the current cycling bikes, fit solver, interactive viewer, tests and three six-second clips.
- `multisport-short/DRAFTS.md` and `STYLE.md` describe the earlier story and visual direction. `ANIMATION-HANDOFF.md` is an older running brief.
- Read `PROJECT-STATE.md` before relying on older draft documents or historical previews.

## Verification

Run commands from `multisport-short/`.

    node clay-preview/serve-review.mjs

Open `http://127.0.0.1:4173/cycling-study/index.html?pos=tt&view=side` for the fit viewer. Use the GUI to select a position, view and crank phase. The browser console exposes `window.runTests()`.

    node cycling-study/audit.mjs
    node cycling-study/skin-probe.mjs
    node clay-preview/render-cycle-gate-b.mjs
    node clay-preview/render-cycle-videos.mjs

The render scripts use Node, the installed Remotion Chrome for Testing and FFmpeg at `~/.local/bin/ffmpeg.exe` on this Windows setup. Chrome must be launched with the working flags in `clay-preview/render-cycle-videos.mjs`, including `--disable-breakpad`, `--disable-crash-reporter`, and `--no-sandbox`; a simplified headless Chrome launch can exit during startup (Crashpad pipe errors). Reuse that launch setup when making preview renderers. Rendering videos overwrites the three named cycling exports. Inspect changes before rerendering; use a distinct output filename for previews or revisions. `clay-preview/render-cycle-white-ink-preview.mjs` is an example that renders the default white and ink suit to a separate TT preview file.

The repository also includes a Remotion starter. `npm run typecheck` checks its TypeScript. Three.js study scripts have their own browser and numeric checks.
