# Motion brief: swim with travel (`swimAlong`)

Status: key poses approved by the user on 2026-12-24. Built the same day (see "Built" at the end). The user watched the review clip and approved the motion on 2026-12-24. First needed by Video 005 (shots S1, S2, S5, S6).

## What it is

The library front crawl (`swim-rig.js`), unchanged in its stroke, given the three things the catalogue lists as missing:

1. **Travel.** One call sets the stroke phase and the body's position together, the way `runAlong` does for the run. A shot never sets them separately.
2. **Depth.** The body sits in the water, not on it.
3. **Declared numbers,** so a shot list can plan distance and a motion check can measure against them.

Water reaction (rings, a wake) is a separate build item in Video 005's list and is not part of this motion.

## Reference

A steady recreational front crawl seen from the side: the hand enters in front of the shoulder, catches, and stays roughly in one place in the water while the body moves past it, then exits at the hip. The back of the head and the upper back break the surface; one arm at a time is above the water.

## Proposed numbers

| Number | Value | Where it comes from |
| --- | --- | --- |
| Stroke cycle | 48 frames at 24 fps (2.0 s; 30 cycles a minute, 60 arm strokes) | Video 004's swim shots use 48 frames |
| Travel per cycle | 2.0 m | Motion standards ask for about 1.5 to 2 m. Measured pull length along the body is 1.25 m per arm, so 2.5 m per cycle would hold the hand perfectly still; 2.0 m lets it slip back 0.24 m per pull, as a real swimmer's hand does |
| Speed | 1.0 m/s, constant | Travel over cycle time. About 1:40 per 100 m |
| Depth | Water surface 0.10 m above the chest joint | Chosen by eye on the key poses: upper back and the top of the cap break the surface |
| Direction | Along +X only | Same limit as `runAlong` |

All values are for a full-size body (scale 1) and scale with the character.

## Key poses

[`swim-along-key-poses-v1.png`](swim-along-key-poses-v1.png), drawn by `swim-along-poses.html` with the numbers above. Side view, camera travelling with the swimmer, a ruler on the lake bed with a tick every 0.5 m. The red dot is fixed in the world at the point where the right hand caught the water.

| Phase | Pose | What is in the still |
| --- | --- | --- |
| 0.00 | Right hand enters, left arm mid-pull | Right arm stretched forward at the surface, left arm straight down under the shoulder, legs together |
| 0.14 | Right catch | Right hand just under the surface in front of the head, red dot on it. Left arm trailing back under the body. One foot above the surface in the kick |
| 0.33 | Right mid-pull | Right arm straight down, hand deep. The dot is above the hand at the surface, level with the head: the body has moved up to the hand. Left arm in a high recovery, upper arm vertical above the back |
| 0.50 | Left hand enters | Left arm forward at the surface. Right arm still down, slightly behind the dot |
| 0.65 | Right exit | Right hand at the hip. The dot is beside the hip, a little ahead of the hand: the slip |
| 0.74 | Breath, right recovery | Head turned to the camera side, goggles visible, right elbow high above the back, left arm pulling down |

## Measured on the key-pose page

- Right hand in the world from catch to exit: x 1.408 to 1.170 m, a net slip of 0.239 m backwards; left hand 0.241 m. The hand's whole range during the pull is 0.335 m.
- Deepest point of the hand: 0.76 m below the surface.
- Highest point of a hand: 0.115 m above the surface.
- The head joint stays 0.09 to 0.11 m below the surface.

## Seen in the stills and worth a decision

- The pull is deep and straight-armed (0.76 m). It reads clearly but is not a bent-elbow pull. It is the stroke as approved; changing it is a change to the swim rig.
- At phase 0.33 the recovering arm's upper arm stands vertical above the back. It is the rig's high-elbow recovery seen side-on.
- At phase 0.14 one foot lifts clear of the surface.

## Not verified

- Motion between the key poses; no clip exists.
- Any view but the side. The top-down view Video 005's S5 and S6 need has not been drawn.
- Scaled characters. Film Mara was drawn here at scale 1; Video 004 uses 0.88.
- The 48-frame cycle is taken from Video 004's code, not from a declared rig value.

## Plan once the poses are approved

1. Build `swimAlong(model, seconds, {startX, phase0, waterLevel})` in `animations/swimming/swim-along.js`, exported through `render/runtime.js`, with the numbers declared as `SWIM` and a hand probe for the slip check.
2. Self-check: speed over the water equals the declared speed; hand slip per pull within a stated limit; head and back heights against the surface.
3. Review clip from the side and from three-quarter, at real speed, with the ruler or buoys passing; a frame strip.
4. The user watches the clip. Then the catalogue row changes from "proposed" to its real status.

## Built (2026-12-24)

- `swim-along.js`: `swimAlong`, `swimProbe` and the declared numbers `SWIM`. Exported through `render/runtime.js`.
- `swim-along-review.html` and `.js`: the review page. `render-swim-along-review.mjs` makes the outputs below; it uses the new shared helper `render/page-capture.mjs` (headless Chrome and FFmpeg, including the FFmpeg copy that ships in `node_modules`).
- `swim-along-review-v1.mp4`: 12 s at 1280x720, 24 fps. Two stroke cycles each from the side, from three-quarter ahead, and from straight above. The camera travels at the swim's speed; buoys every 2 m and a lake-bed ruler pass through the frame.
- `swim-along-strip-side-v1.jpg`, `-threequarter-v1.jpg`, `-top-v1.jpg`: eight frames across one cycle.
- `swim-along-check-v1.json`: the self-check at scale 1 and 0.88. All pass.

| Check | Scale 1 | Scale 0.88 | Limit |
| --- | --- | --- | --- |
| Speed over a cycle | 0% error | 0% error | 1% |
| Root x against phase | 0 mm | 0 mm | 1 mm |
| Depth | 0 mm error | 0 mm error | 1 mm |
| Right hand slip per pull | 0.239 m | 0.210 m | declared slip (0.240, 0.211) plus or minus 0.02 |
| Left hand slip per pull | 0.241 m | 0.212 m | same |
| Head joint height band | 0.019 m | 0.017 m | 0.05 m, and always under the surface |
| Cycle repeats | 0 mm | 0 mm | 1 mm |

Speed, root-against-phase and depth are set directly by the function, so their zeros confirm the code does what it says; they are not independent evidence. The hand slip and head band are measured from the posed joints.

What the strips show: from the side, the buoys step back a quarter of a metre every six frames while the swimmer holds her place in frame, and the pulling arm hangs under one spot while the body passes over it. From three-quarter, the breath turns the face toward the camera side at phase 0.75. From above, the recovering arm swings out wide of the body with the elbow bent, and the body stays on a straight line.

Not verified: the clip has not been watched by anyone (the strips were opened, the clip was not played); the review page's water shows a wide pale glare band in the three-quarter view, which is the page's plain water plane and not the venue's water; the motion inside the venue.
