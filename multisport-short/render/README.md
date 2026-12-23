# Shared scene runtime

`runtime.js` is the Three.js base every multisport film page builds on: renderer setup, palette, the Mara and Kai film characters, poses, and reusable props such as ground, trees, road, crowd and bikes. It exports each helper and also publishes them as `window.gate3Runtime`.

A video keeps only its own scenes in its package and imports this file. Example: `import '../../render/runtime.js';`

## Suit

Characters wear the project default suit (`DEFAULT_TRISUIT` in `characters/wardrobe/wardrobe.js`). To change it for one video, call `setDefaultSuit(name)` once before building scenes, or pass `{suit: name}` to `addPerson` or `addFittedCyclist`. `'baked'` keeps the teal and coral stored in the character files, which Video 003 uses.

## Captions

`captions.js` holds the one caption look for the project: white text with an ink outline in the lower third. `captionAt(lines, frame)` finds the phrase for a frame from the shot list's `narration_lines`, and `drawCaption(ctx, text, {frame, startFrame})` draws it on the film's 2D canvas. Pass `y` to move it for one shot. The values are in `CAPTION_STYLE` and are also recorded in `PROJECT-DIRECTION.md`.

## Checking a change here

This file affects every video. After editing it, render the same frames of Videos 003 and 004 before and after and compare them.

## Venue (look frame v1 approved 2026-12-23)

`venue.js` builds one connected lakeside race venue with `buildVenue(scene)`: swim bay, beach, transition, road and finish chute along X, the lake behind them, a far-shore town and four hazy ridges. The map and coordinates are in the file's header. The camera side (z of 3 to 8) is kept clear. `venue-look.html` renders the look frame, `venue-look-frame-v1.png`; `window.venueLook.sheet()` draws its four views. Video 004 uses it (see `venueSpot` in its `gate3-look.js`). The venue has changed since the look frame was approved (five rack rows, lower arch, matte water), so the frame no longer matches exactly. `look.js` holds the five shared light setups.
