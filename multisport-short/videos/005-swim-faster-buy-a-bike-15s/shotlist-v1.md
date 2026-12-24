# Shot list v1: Video 005, Swim Faster - Buy a Bike

Status: draft, not approved. Built from `narration-measurements-v1.json` (narration v1, locked 2026-12-24). 24 fps, 279 frames (11.598 s of audio is 278.4 frames, rounded up). Frame ranges are start-inclusive, end-exclusive. Minimum hold used: 27 frames (the Video 004 value); the shortest shot here is 38.

## Shots

| ID | Frames | Time | Narration | Size and framing | What happens |
| --- | --- | --- | --- | --- | --- |
| S1 | 0-46 (46) | 0.00-1.92 | "Want to know how to swim faster and longer?" (0.00-1.87) | Medium-wide from the side, Mara centre frame, swimming left to right. Swim bay, morning light. | Mara swims front crawl; one full stroke cycle. Camera travels with her; a buoy passes behind. |
| S2 | 46-94 (48) | 1.92-3.92 | "Here's one tip that will drastically..." (1.97-~3.9) | Close at the waterline on her head and shoulder, same direction. | One arm recovery and a breath toward camera. Camera travels with her. |
| S3 | 94-140 (46) | 3.92-5.83 | "...improve your swimming." then the 1.2 s pause (4.65-5.85) | Hard cut to a dark studio. Extreme close-up along the bike's top tube and head tube; the bike is not yet readable as a whole. | A strip of light sweeps along the frame, car-commercial style, while the camera slides slowly sideways. The bike stands still. |
| S4 | 140-180 (40) | 5.83-7.50 | "Buy a new bike." (5.85-6.78), then the 0.7 s beat | Low three-quarter hero view, the whole TT bike filling the middle of the frame. | Studio lights snap on (about 6 frames), then a slow push-in (34 frames). Title "BUY A NEW BIKE" above the bike. |
| S5 | 180-218 (38) | 7.50-9.08 | "Yes, you have no hope in swimming." (7.48-9.01) | Hard cut back to the lake. High top-down wide: Mara small in a big empty lake, swimming toward screen right. | She keeps swimming, earnest and tiny. About three quarters of a stroke cycle. Static camera. |
| S6 | 218-279 (61) | 9.08-11.63 | "You look like bacteria moving under a microscope." (9.11-11.60) | Same top-down view, pulled out further, inside a round microscope mask with a dark surround. | The mask irises in (about 8 frames). Mara, now a speck, swims on among drifting, wriggling clay bacteria (about 45 frames). Holds on the last frame. |

Line 2 is split across S2 and S3 at about 3.9 s, so the bike tease starts under "improve your swimming" and runs through the pause. The split point inside the line is read from the audio by ear at build time; the line's start and end are measured.

## Assessment

| ID | Beats and frames | Fits | Cut from the previous shot | Named thing in frame |
| --- | --- | --- | --- | --- |
| S1 | One stroke cycle, 46 of 46 | Yes | Opening | "swim": the swimmer is the subject |
| S2 | Recovery and breath, about 40 of 48 | Yes | Same place, same direction, closer in. Phase continues from S1 | Swimmer's face clear of the caption |
| S3 | Light sweep 40, settle 6 | Yes | Hard cut to a new place; the change of world is the gag set-up | Nothing named yet; the bike is deliberately only partly seen |
| S4 | Lights on 6, push-in 34. One action (under the 36-frame-plus rule it could carry more, but the 0.93 s line allows one) | Yes | Same studio, wider: the reveal of what S3 teased | "bike": whole bike, unobstructed. Title sits above it, caption below the wheels |
| S5 | Swimming continues, 38 | Yes | Hard cut back to the lake for the punchline | "swimming": the swimmer, small but centred |
| S6 | Iris 8, bacteria drift 45, hold 8 | Yes | Same view, further out; the mask marks the change | "bacteria" and "microscope": both visible from frame 226. Caption raised or lowered to stay inside the mask's dark surround |

## Motion plan

| ID | Motion | Travel and speed | Camera | Contacts |
| --- | --- | --- | --- | --- |
| S1 | Front crawl (catalogue row "Front crawl", `animations/swimming/swim-rig.js`) | Video 004 runs the cycle at 48 frames. At 1.5 to 2 m per cycle (motion standards) that is about 0.75 to 1.0 m/s, so about 1.5 to 1.9 m in the shot | Travels with Mara; buoy and water texture pass at her speed | Hands enter and hold still in the water during each pull |
| S2 | Front crawl, same phase clock as S1 | About 1.5 to 2 m | Travels with her | As S1 |
| S3 | None; the bike is still, wheels still | 0 | Slow sideways slide, about 0.3 m. Light strip sweeps | Tyres on the studio floor |
| S4 | None; the bike is still | 0 | Push-in, about 0.5 m | Tyres on the floor |
| S5 | Front crawl | About 1.2 to 1.6 m; static camera, so she crosses a small part of the frame. The swim bay has room | Static | As S1 |
| S6 | Front crawl for Mara; bacteria wriggle (new prop animation) | Mara about 2 to 2.5 m; bacteria drift a few centimetres | Static | None |

## Library check

Looked in the catalogue in `animations/MOTION-STANDARDS.md` and the `animations/swimming/`, `animations/cycling/` and `render/` folders.

- **Front crawl:** exists (`swim-rig.js`, `prepareSwim` in the runtime). The catalogue lists three gaps: no declared travel per stroke, the body rides on top of the water, and no water reaction. Looked for a swim equivalent of `runAlong` (phase and travel set together): none. Video 004 sets swim phase only. All four swim shots here need the travel, so this is a new library piece.
- **Bike:** `buildBike('tt')` in `animations/cycling/bikes.js` exists, with the outline from `addBikeOutline`. It stands still, so `rollWheels` is not needed.
- **Camera moves and light sweep:** these are shot code and lighting, not character motion; none needed from the library.
- **Bacteria wriggle:** looked for any non-human animated prop: none.

## Build list

| Item | State | Where |
| --- | --- | --- |
| Mara, film character | Exists | `characters/mara-gate2-v5.glb` through `addPerson` in `render/runtime.js` |
| TriScript trisuit | Exists | runtime default |
| Swim cap and goggles | Exists | `headAccessory` in `render/runtime.js` (kind `swim`: cap and goggles) |
| Lakeside venue, swim bay, buoys | Exists | `render/venue.js` (`buildVenue`, zone `swim`) |
| Morning light | Exists | `render/look.js` (`LIGHT_MODES.morning`) |
| TT bike with ink outline | Exists | `animations/cycling/bikes.js`, `addBikeOutline` |
| Captions and title text | Exists | `render/captions.js`, `render/text-graphics.js` |
| Swim with travel (`swimAlong`) | To build | `animations/swimming/`, exposed through `render/runtime.js` |
| Water reaction around the swimmer (rings or a small wake) | To build | `render/` beside the venue water |
| Dark studio set: floor, backdrop, sweeping light strip, snap-on key lights | To build | `render/studio.js` |
| Microscope mask and iris | To build | `render/text-graphics.js` or a new `render/overlays.js` |
| Clay bacteria props with a wriggle | To build | `render/props/` (shared), wriggle declared as a simple prop animation |

## For approval with this shot list

**New motions to build**

1. `swimAlong`: the front crawl with phase and forward travel set together, a declared distance per stroke, and the body sitting in the water instead of on it. Approved on its own (key poses, then a clip) before any swim shot is built.
2. Bacteria wriggle: a small looping squirm for the clay bacteria. A prop animation, shown as a clip with the microscope shot's look.

**Sets, props and graphics to build**

1. Dark studio set with the sweeping light.
2. Water reaction around the swimmer.
3. Microscope mask and iris.
4. Clay bacteria props.

## Captions

One caption per line, timed to the measured line starts and ends, in the shared style. S4: caption below the wheels, title above the bike. S6: caption placed in the mask's dark surround. Checked at the stills.

## Not verified

- The frame where line 2 says "improve" (the S2 to S3 cut) is an estimate from the line's length; it is set by ear when the shot is built.
- Swim cycle length (48 frames) and the travel per stroke are taken from Video 004's code and the motion standards; the swim rig declares neither.
- Whether the studio's dark look sits well beside the warm clay palette; the look frame decides.
- Music and sound effects are not planned yet.
