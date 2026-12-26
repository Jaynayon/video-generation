# Shared scene runtime

`runtime.js` is the Three.js base every multisport film page builds on: renderer setup, palette, the Mara and Kai film characters, poses, and reusable props such as ground, trees, road, crowd and bikes. It exports each helper and also publishes them as `window.gate3Runtime`.

A video keeps only its own scenes in its package and imports this file. Example: `import '../../render/runtime.js';`

## Suit

Characters wear the project default suit (`DEFAULT_TRISUIT` in `characters/wardrobe/wardrobe.js`). To change it for one video, call `setDefaultSuit(name)` once before building scenes, or pass `{suit: name}` to `addPerson` or `addFittedCyclist`. `'baked'` keeps the teal and coral stored in the character files, which Video 003 uses.

## Captions

## On-screen text

`text-style.js` is the one place for every number in the project's on-screen text: palette (`TEXT_COLORS`), font families, and a `TEXT_STYLE` block each for captions, the hook title, number cards, the progress chip, keyword titles, pills and the end title. Change the look there.

`text-graphics.js` draws them on a 2D canvas: `drawHookTitle`, `drawCardWipe`, `drawCardSettled`, `drawChip`, `drawKeyword`, `drawPill`, `drawEndTitle`. A video passes the words, the colour choice and the animation state (alpha, scale, wipe progress); the look comes from the style file. The timing, which shot gets which card, and any decoration stay in the video.

`captions.js` draws the spoken captions: `captionAt(lines, frame)` finds the phrase for a frame from the shot list's `narration_lines`, and `drawCaption(ctx, text, {frame, startFrame})` draws it. Pass `y` to move it for one shot. `CAPTION_STYLE` is `TEXT_STYLE.caption`.

Video 004 uses all of these. Videos 001 to 003 keep their own text and are not migrated.

## Checking a change here

`runtime.js` affects every video that uses it. After editing it, render the same frames of the videos that use it before and after and compare them. After editing `text-style.js`, `text-graphics.js` or `captions.js`, do the same for the text layer: Video 004 is the only user today.

## Content ownership

`render/` is the shared rendering toolkit: runtime setup, materials, lighting, text and reusable scene/render helpers. Catalogued content assets belong in their domain folders when practical (`characters/`, `animations/`, `environments/`, `props/`); video-specific shot composition stays in `videos/<package>/`.

## Venue (look frame v1 approved 2026-12-23)

`venue.js` builds one connected lakeside race venue with `buildVenue(scene)`: swim bay, beach, transition, road and finish chute along X, the lake behind them, a far-shore town and four hazy ridges. New builds use the painted scenery preset by default: tagged opaque venue surfaces get procedural color and bump maps and expanded contour shells. Water, clouds, athletes, bicycles and the studio backdrop are excluded. Pass `{sceneryStyle:'current'}` to preserve an existing approved scene or look reference. The current Video 004 film and venue look-frame page use that override. The map and coordinates are in the file's header. The camera side (z of 3 to 8) is kept clear. `venue-look.html` renders the look frame, `venue-look-frame-v1.png`; `window.venueLook.sheet()` draws its four views. The venue has changed since the look frame was approved (five rack rows, lower arch, matte water), so the frame no longer matches exactly. `look.js` holds the five shared light setups.

The current lakeside composition stays in `venue.js` so existing callers keep their import path. Shape builders now live by category: `environments/vegetation/`, `buildings/`, `terrain/`, `structures/`, `waterfront/` and `sky/`, plus watercraft and the rack-bike instance builder under `props/`. The venue keeps placement loops, deterministic seeds, layout, labels and camera-facing choices. These builders are cataloged as first-use/lakeside families; another venue should reuse them only after its look is reviewed.

## Added 2026-12-24 (Video 005)

- `studio.js` — `buildStudio(ctx)`: a dark product studio with edge lights, a floor pool and a sweeping highlight. `setLevel(0..1)` goes from tease to lights on.
- `swim-water.js` — `addSwimWater(scene)`: see-through water with a bed, for shots where a swimmer is drawn through the surface; `keepOutlineOverWater(person)` keeps the ink outline in front of it.
- `page-capture.mjs` — opens a project page in headless Chrome, evaluates in it, and encodes frames with FFmpeg. For review and render scripts.
- `swim-water.js` also has `createSwimRipples(scene)`: hand-entry rings and a wake for a `swimAlong` swimmer.
- `props/bacteria.js` — `createBacteria(scene, …)`: clay bacteria that squirm and drift; numbers in `WRIGGLE`. Not yet through a motion check.
- `overlays.js` — `drawMicroscopeMask(ctx, …)`: a round eyepiece mask with an iris.
