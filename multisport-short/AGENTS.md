# Multisport project guide

The workspace root `AGENTS.md` applies here. Start with [`README.md`](README.md) for the project architecture and folder map. Use [`../VIDEO-GENERATION.md`](../VIDEO-GENERATION.md) for the workspace registry, [`PROJECT-DIRECTION.md`](PROJECT-DIRECTION.md) for creative and voice settings, and [`PROJECT-STATE.md`](PROJECT-STATE.md) for the current checkpoint.

## Working conventions

- Run Node commands from `multisport-short/`; the workspace root is `video-generation/`.
- Keep Node dependencies in the project-level `package.json` and `node_modules/`. Do not create a separate dependency install inside each video package unless a real version conflict requires it.
- Preserve `characters/seamless-mara.glb`, the approved continuous skinned Mara model. Do not replace it with segmented capsules or scale limbs to fit poses.
- The default trisuit is the TriScript uniform (`triscript-uniform`), a white and black suit with a halftone fade, side panels and wordmarks. It is drawn per pixel by the body material's shader, so code that clones that material must copy `onBeforeCompile` and `customProgramCacheKey`. The original white and ink suit (`race-white-ink`), teal and coral suit (`teal-coral`), and both Video 003 colorways (`video-003-mara`, `video-003-kai`) remain available through `characters/wardrobe/wardrobe.js`. Use the original warm clay palette and restrained, detailed sets.
- New `buildVenue()` scenes use the painted scenery preset from `render/painted-style.js` by default. Pass `{sceneryStyle: 'current'}` only when preserving an existing approved scene or look reference. At look-frame and shot-still review, verify the painted surfaces and scenery contours; at motion check, inspect contour stability and texture crawl. Water, clouds, athletes, bicycles and the studio backdrop are outside this preset; review any separate studio treatment before applying it.
- Face +X, up +Y, right +Z. A camera at +Z sees Mara's right side.
- Prefer small, reviewable changes. Preserve approved previews. Give new exports distinct names when revising a preview; superseded revisions go to the archive folder described in the root `AGENTS.md`, not into Git.
- Validate executed poses and contact points numerically as well as visually. Report failed tests and unverified skin limits.
- Follow the stages in [`../WORKFLOW.md`](../WORKFLOW.md): script, narration (audio), shot list, look frame, shot stills, motion check, full render. Do not assume approval for a later stage. Ask before changing the approved mesh or rendering a full film, and never render a full film before the per-shot stills and the motion check are approved.
- Animation is the heart of these films and gets the most thorough check. Follow [`animations/MOTION-STANDARDS.md`](animations/MOTION-STANDARDS.md): nothing slides, travel matches the cycle, bodies bend through their joints, weight has a support, wheels roll, held props move with the holder. Every moving shot is watched as a clip and measured in the motion check before any full render. A motion check is never passed from stills or from finding a function name in the source.
- When a shot needs a motion the library lacks (a jog, pushing a bike, a fall, standing up), build a new library motion in `animations/`, get it approved on its own, add it to the catalogue in the motion standards, then use it. Do not bend an unsuitable cycle to fit or write one-off motion code in a video package. Let a library motion place the root; do not set its phase and the character's position separately.
- Import character models and wardrobe from `characters/`, motion cycles from `animations/`, and reusable environments and props from their category folders. Build film pages on the shared scene runtime, `render/runtime.js` (renderer setup, palette, characters, poses and reusable props). Keep only a video's own scenes in its package. Draw captions with `render/captions.js` so every video shares one caption look; change the look there and in `PROJECT-DIRECTION.md`, not inside a video. Do not import a renderer or look-development file from another video's package; move shared code into `render/` first.
- For each video, check `asset-catalog/` and the domain folders for existing character models, animations, environments, props and graphics. Reuse a compatible asset, but do not impose a cap on new assets; build each missing item the approved shot list needs. The asset's role determines its home, not the video where it first appears: character models and wardrobe go in `characters/`, motions in `animations/`, environments and venue families in `environments/`, and non-character props in `props/`. Add a category folder and catalog manifest when a new asset type needs one. Catalog reusable definitions with their real review status, including first-use assets intended for later use. A numbered video package such as `videos/006-.../` owns that video's shot composition, timing and genuinely one-off objects, not standalone models or library motions. New motions still need their own motion review before use; new static models and assets go through the applicable look-frame and still review gates. Preserve approved sources and existing import paths unless a deliberate reviewed migration is needed.
- Use the default suit and the narration pace from `PROJECT-DIRECTION.md` unless the video's brief overrides them. The runtime dresses characters in the default suit; a video that needs another calls `setDefaultSuit(name)` once, or passes `suit` to `addPerson`. `'baked'` keeps the Video 003 teal and coral stored in the film character files. Report the measured words per minute with the script.
- Generate narration with the shared module, `narration/narration.mjs` (see `narration/README.md`). It reads the voice and pace from `PROJECT-DIRECTION.md`. Do not name the voice or copy a generator script into a video package. Videos 001 to 004 keep the scripts that made their existing audio.
- A post-processing chain (`EffectComposer`) must end with `OutputPass`, or the picture renders dark and oversaturated. Fix exposure and lighting in the scene, not with canvas filters.
- Keep reference footage and transcripts in `teardown/` private. Do not publish or redistribute them.

## Useful entry points

- `characters/` holds the approved GLB, generator, wardrobe, outlines and character look-development work.
- `animations/` is the central hub for reusable movement systems and sport animation studies. Running, swimming, and cycling each have a folder and README; shared rig helpers live in `animations/shared/`.
- `environments/` is the home for scenery shape families and distinct venue compositions. The lakeside composition remains at `render/venue.js` for compatibility and imports its shape builders from the category folders.
- `props/` is the home for reusable non-character objects grouped by category. Create more specific category folders as those assets arrive.
- `asset-catalog/` holds stable IDs, status, dependencies, previews and a local searchable catalog for reusable definitions. Catalog families and variants, not every placed instance.
- `videos/` is the catalog of numbered video deliverables. Each package contains its spec, video-specific build files, assets and output instructions; shared sport motion code lives in `animations/`. Every new deliverable, including a Short, Reel, or long-form video, gets the next stable numbered package here and an entry in `videos/README.md`.
- `design-kit/` is a project-level print and UV texture toolkit. Its trisuit prototype has an unresolved Gate A failure and a first-pass Gate B compositor; see its status handoff for approval limits. Keep it separate from the character-model directory.
- `src/` contains the Remotion engine and film compositions; it is separate from the shared character and sport animation library.
- `teardown/` is private reference material. Do not publish or redistribute it.
- `PROJECT-DIRECTION.md` is the current creative and voice settings source. `ANIMATION-HANDOFF.md` holds the running-animation brief and the external-object coverage rules.
- Read `PROJECT-STATE.md` for the current state before relying on any package handoff or historical preview.

## Verification

The quality checks are grouped by workflow stage in [`GUIDELINES-QC.md`](GUIDELINES-QC.md). Run the checks for a stage and report them before asking for that stage's approval.

For a film, the first check is always visual: render one still per shot at its midpoint, open the contact sheet, and write one line per shot on what the viewer sees and anything odd. Do this before any full render and again on the final export. A film page exposes a per-frame render function (for example `window.renderGate3Frame(frame)` in Video 004), so stills can be produced from the page without encoding a video.

Run the following commands from `multisport-short/`.

    node animations/shared/serve-review.mjs

Open `http://127.0.0.1:4173/animations/cycling/index.html?pos=tt&view=side` for the fit viewer. Use the GUI to select a position, view and crank phase. The browser console exposes `window.runTests()`.

    node animations/cycling/audit.mjs
    node animations/cycling/skin-probe.mjs
    node animations/cycling/render-cycle-gate-b.mjs
    node animations/cycling/render-cycle-videos.mjs

The render scripts use Node, the installed Remotion Chrome for Testing and FFmpeg at `~/.local/bin/ffmpeg.exe` on this Windows setup. Chrome must be launched with the working flags in `animations/cycling/render-cycle-videos.mjs`, including `--disable-breakpad`, `--disable-crash-reporter`, and `--no-sandbox`; a simplified headless Chrome launch can exit during startup (Crashpad pipe errors). Reuse that launch setup when making preview renderers. Rendering videos overwrites the three named cycling exports. Inspect changes before rerendering; use a distinct output filename for previews or revisions. `animations/cycling/render-cycle-white-ink-preview.mjs` is an example that renders the default white and ink suit to a separate TT preview file.

The repository also includes a Remotion starter. `npm run typecheck` checks its TypeScript. Three.js study scripts have their own browser and numeric checks.
