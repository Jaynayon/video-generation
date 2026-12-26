# Multisport scenery style

## Goal

Give multisport scenery the painted surfaces, readable shapes and environmental ink lines visible in the creator style test. Keep the multisport palette, athlete models, wardrobe and sport mechanics recognizable. The first result will be a comparison study for review.

## Current sources

- `PROJECT-DIRECTION.md` records the preferred scenery finish and its exclusions. `render/venue.js` builds the venue and applies the default preset from `render/painted-style.js`. `render/look.js` controls lighting, sky and haze. `render/studio.js` builds the separate product backdrop.
- `characters/outlines.js` adds outline meshes to athletes and bikes. The creator renderer also uses depth and surface normals to draw edges across the scene.
- The creator test uses painted wood and plaster maps in its `src/engine/paint.ts` and a scene ink pass in `src/engine/core.ts`. Its greenhouse places textured objects close to the camera.

## 1. Define the proposed look

Add a shared preset in `render/` for painted scenery. The preset exposes texture repeat, bump strength, ink color, world-space outline thickness and opacity. It is the default for new shared venue builds; a current-style override remains available for existing approved scenes. Distance fade is not implemented in this first pass.

Record the accepted preference in `PROJECT-DIRECTION.md`. The shared venue builder applies the preset at runtime. The Markdown settings alone do not change the rendered picture.

## 2. Build surfaces and shapes

- Adapt the creator's seeded wood and plaster texture techniques into a multisport material helper. Use color and bump maps with consistent scale on walls, roofs, benches and racks where those materials belong.
- Preserve per-instance colors in the venue batches. Check UVs and texture scale on repeated geometry so grain and seams stay consistent as the camera moves.
- Add a few readable details near the trial camera, such as window frames, roof edges, bench slats or foliage layers. Use bevels and rounded silhouettes where they fit the object. Keep open water and distant scenery calm.
- Leave the approved Mara mesh, proportions, wardrobe shaders and motion library intact. Preserve material shader hooks when a material must be copied.

## 3. Add environmental ink

- Add expanded outline shells to opaque venue meshes through a shared helper. Expose the dark ink color, world-space thickness and opacity in the preset. Compensate for instanced object scale so a tree or building batch does not change outline width unpredictably.
- Exclude transparent water, the sky, clouds and other non-scenery materials. Retain the existing athlete and bike outlines and check the waterline for overlaps.
- Keep the existing scene render and composite path so the proposed treatment preserves the current color output. Draw shells before their source meshes and keep depth testing enabled.
- Check that thin lines stay readable during camera travel. Adjust world-space thickness at the final output resolution.

## 4. Make a comparison study

Use a separate study scene based on Video 005's lakeside view. Start with the same camera, lighting, athlete pose and framing for both versions. Include a waterline close view to expose transparency and outline problems. Keep the existing export and approved assets untouched.

Prepare paired stills of the baseline and proposed look. Open them at a useful size and inspect the foreground, shoreline, athlete silhouette and water edge. Then make a short motion clip of the same camera track to check line flicker, texture swimming and readability. Measure camera travel and athlete contacts using the project's motion checks.

The trial succeeds when nearby surfaces show readable texture, scenery edges have a consistent ink treatment, the athlete remains clear, and the moving shot has no distracting flicker or doubled outlines. Record any remaining issues and the rendering cost.

The first post-processing outline attempt changed the scene's color output. The current study uses geometry shells to keep the existing color path intact. This draws outer shape contours. Surface texture supplies smaller interior marks.

## 5. Adopt and apply

The user preferred the paired study design. The shared venue builder now uses the preset for new builds, and `PROJECT-DIRECTION.md` and the multisport `AGENTS.md` record the default and the current-style override. Existing exports and approved shots retain their original settings unless a revision is requested.

Apply the preset to a studio shot separately before using it there. The studio may need a lighter treatment to keep the bike legible. Any revised film continues through the project's still and motion review stages before a full render.

## Implementation status

- Added `render/painted-style.js` with seeded CanvasTexture color and bump maps for wood, roofs, plaster, clay, foliage and fabric, plus expanded outline shells for tagged opaque venue meshes. Water and clouds are excluded.
- Tagged scenery batches in `render/venue.js` and added far-town windows and muntins for the painted study variant. Existing camera, lighting, athlete geometry and animation remain shared between variants.
- Added the opt-in `?visual=painted` comparison to Video 005. The shared `buildVenue()` function defaults to the painted preset for new scenes. Video 004 and its approved venue look reference preserve their existing appearance. After the user later requested painted as the default going forward, Video 005's film page and renderer were updated to default to painted while retaining `?visual=current` and `--scenery-style=current` overrides.
- Built the paired S1 and S2 stills and S2 motion samples in `multisport-short/videos/005-swim-faster-buy-a-bike-15s/qc/visual-style-study-v9/`. The comparison boards put current on the left and painted on the right. Both clips are 66 frames at 24 fps (2.75 seconds); the sample sheet compares frames 0, 32 and 65. The study builder also checks that a fresh `buildVenue()` call selects painted and reports 21 styled mesh batches.
- Reviewed both comparison boards and the sampled moving frames. The painted view adds roof grain, plaster mottling, foliage marks, windows and stronger scenery contours. The sampled contours remain steady. The existing Video 005 motion-check-v2 still supplies swim, camera and contact measurements because this treatment changes no motion or character geometry.
- `node --check` passed for the style helper, venue, film page and study builder. `ffprobe` confirmed H.264, 1080x1920, 24 fps and 66 frames for the painted sample.

The preset is preferred for new shared venue scenes and is now the Video 005 preview/full-render default. The v11 painted preview has been generated; its full clip and motion/audio remain unreviewed. It has not been applied to the studio; that backdrop needs its own study. Render-time cost was not benchmarked.
