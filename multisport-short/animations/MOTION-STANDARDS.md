# Motion standards

Animation is the heart of this project. This file says what believable movement means here, how a motion gets into the library, and how a film shot must use it. The checks that enforce it are in stage 6 of [`../GUIDELINES-QC.md`](../GUIDELINES-QC.md); the stages are in [`../../WORKFLOW.md`](../../WORKFLOW.md).

The style is stylised, not realistic, but the physics still has to hold. Exaggerate pose and timing; do not break contact, weight or cause and effect.

## 1. Rules that apply to every motion

1. **Nothing slides.** A foot, hand or wheel that touches a surface stays on the same world point until it lifts. This is the first thing a viewer notices.
2. **Travel matches the cycle.** A cycle has a speed built into it. The body must cover that distance in the world, or the camera must travel with it so the background moves by that distance. A character cycling its legs against a fixed background is a failed shot, not a simplification.
3. **Bodies bend; they do not pivot.** A person changes posture through the joints (hips, knees, spine, arms). Rotating or lifting the whole character as one rigid piece is allowed only for a thrown or carried object.
4. **Weight has a support.** At every frame the body is held up by something visible: a foot, a seat, the ground, water. The pelvis is over or between the supports unless the character is falling or in a flight phase of a run or jump.
5. **Falls and jumps follow gravity.** Things in the air accelerate downward at the scene's gravity (9.8 m/s² at the project scale, or one stated stylised value used for the whole video). A fall from standing takes about half a second, not a fifth.
6. **Actions have three parts.** Anticipation (a small move the other way), the action, and a settle (overshoot, then rest). A hold after an action keeps a little life (breathing, a head move); a frozen pose for more than half a second reads as a still.
7. **Things that touch move together.** A hand on a bike, a foot on a pedal, a medal on a chest: the two stay locked for as long as they touch. A prop the character moves is moved by the character's hand, at the character's speed.
8. **Cause comes before effect.** The tape splits when the chest reaches it. The splash appears where and when the hand enters. Effects are driven by the contact event, not by a frame number chosen separately.
9. **The world reacts.** Water is disturbed by a swimmer, a moving wheel turns, cloth and loose gear lag slightly behind the body. One or two reactions per shot are enough; none at all reads as a cut-out.

## 2. Discipline rules

### Running

- Stance foot is locked in world space from contact to toe-off: horizontal slip at most 1 cm per frame and at most 3 cm over the whole stance.
- Root speed equals the cycle's design speed scaled by the playback rate. The approved cycle (`running/corrected-run.js`, also `applyApprovedRunPose` in `render/runtime.js`) is 172 steps per minute at about 2.43 m/s, a step of about 0.85 m. Playing it faster or slower changes the speed in proportion. Changing the step length (a jog, a shuffle, "short quick steps") needs a variant of the cycle, not only a different phase rate.
- There is a visible flight phase at running pace, the pelvis bobs twice per cycle, arms oppose the legs, the body leans a few degrees into the direction of travel.
- Starting, stopping and turning are their own motions: the first step is shorter, a stop takes two or three steps, a turn banks. Do not cut straight into a full-speed cycle from standing inside one shot.

### Swimming (front crawl)

- The body sits in the water, not on it: roughly a third of the torso and head are below the surface; hips ride close to the surface; legs kick just under it.
- The body rolls with the stroke (about 30 to 45 degrees each way) and the head turns to breathe with the roll, not on its own.
- The hand enters in front of the shoulder, catches, and pulls back past the hip. During the pull the hand stays roughly still in the water while the body moves past it. Forward travel per stroke cycle is stated by the motion (about 1.5 to 2 m at the project scale) and the root or camera moves by it.
- Kick rhythm is tied to the stroke (two or six beats per cycle), small and fast, from the hip.
- The water reacts: a splash at hand entry, a wake or ripple at the head and feet, and the surface is drawn over the submerged parts.

### Cycling

- A wheel rolls without slipping: it turns by distance travelled divided by its radius. A bike that moves with still wheels, or wheels that turn on a still bike, fails.
- Cranks, pedals and feet turn together, and crank speed relates to road speed through one stated gear ratio. Feet stay on the pedals and hands on the grips on every frame.
- When coasting, the cranks are still and the wheels keep turning.
- A bike leans into a turn. A bike pushed by hand is held at the saddle or bars, moves at the walker's speed, and its wheels turn.

### Acting and gags (falls, sits, stands, hugs, reaches)

- Build them from poses through the joints. Standing up from the ground goes through sitting or kneeling. Sitting down bends hips and knees and the pelvis lowers onto the seat.
- A fall has a cause (a trip, a pull, lost balance), a rotation about the contact point, a landing that the ground stops, and a bounce or settle smaller than the fall.
- Contacts are solved to the target on the contact frames (the existing rules: within 2 cm, no penetration).

## 3. The library

Reusable motion lives in this folder. A film shot calls a library motion; it does not write its own walk, run, stroke or pedal code.

**Reuse is the default, not a limit.** When a shot needs a motion the library does not have, or needs an existing one in a form it does not support (a jog, a tired shuffle, a first step, pushing a bike, getting up from the ground), build the new motion. Build it here as a library motion, get it approved on its own, then use it in the shot. Do not approximate the action with an unsuitable existing cycle, and do not write it as one-off code inside a video package.

### What every library motion provides

- **One entry point that owns the root.** The motion is asked for a time or a distance and it places the whole character, including how far the root has travelled. A caller does not set the phase and the position separately. (This is the cause of the foot slide found in Video 004: the run function took only a phase, and each shot set its own position.)
- **Declared numbers:** cycle length, design speed, step or stroke length, the range of speeds it supports, and its contact events (which foot or hand is planted during which part of the cycle).
- **A self-check** that measures the motion against the rules above (slip, ground height, loop closure, joint limits) and writes a report.
- **A review clip** from the side and from a three-quarter view, at real speed, with the ground or water moving correctly.
- **An entry in the catalogue below**, with its status.

### Adding a motion

1. Write a short motion brief: what the action is, the reference it follows (a described real movement or the user's reference stills), key poses, timing in frames, contacts, and the speed.
2. Show key poses as stills. The user approves the poses.
3. Build the motion in its discipline folder (or `acting/` for gags) with the entry point, declared numbers and self-check.
4. Render the review clip and a frame strip. Run the self-check. Open both and describe what is in them.
5. The user watches the clip and approves the motion. Record it in the catalogue.
6. Only then use it in a shot.

A motion that is in a film but not approved here is reported as "not approved" in that film's motion check.

### Catalogue

| Motion | Entry point | Design speed | Status |
| --- | --- | --- | --- |
| Run, race pace | `runAlong(model, seconds, {startX, phase0, rate})` in `render/runtime.js`; numbers in `RUN`; foot positions from `runFootProbe` | 2.43 m/s at 172 steps/min for a full-size body; scales with the character (Mara in Video 004 is 0.88) and with `rate` | Cycle approved earlier. `runAlong` added 2026-12-24: it sets phase and travel together and handles scaled characters. Used by ten shots of Video 004: speed and ground contact pass on all, slip is 0.00 cm on all ten after a fix on 2026-12-24: the leg IK weight is now held until phase 0.36, where the foot leaves the ground (it faded from 0.30, which dragged the foot 4 cm). The library study `animations/running/corrected-run.js` has the same fix and its slip test now covers the whole stance (0.012% of body speed, limit 3%). The changed cycle needs approval again. The user has not yet watched the clips. Runs along +X only. Do not call `applyApprovedRunPose` (phase only) from a shot: it does not move the root, and on a scaled character the feet stop about 8 to 10 cm above the ground |
| Wheel roll | `rollWheels(root, distance)` in `animations/cycling/bikes.js` | Angle is distance over wheel radius (0.2757 m at Video 004's bike scale) | Added 2026-12-24. Measured on Video 004 X4: rolled distance equals travel. Rim marks seen changing position in a full-size crop. Not yet watched by the user |
| Run with bike | None in the library. Video 004 X4 has film-local code: `runAlong`, bike at a fixed offset, `rollWheels`, left hand by IK to the saddle anchor | | Not a library motion and not approved. Hand misses the saddle by up to 3.6 cm (limit 2 cm). Build it here before reuse |
| Front crawl | `swimming/swim-rig.js` | Not declared | Catch and pull liked by the user; refinement deferred. Gaps: no declared travel per stroke, body rides on top of the water, no water reaction |
| Swim with travel | `swimAlong(model, seconds, {startX, phase0, waterLevel, rate})` in `swimming/swim-along.js`, exported by `render/runtime.js`; numbers in `SWIM`; hand, chest and head positions from `swimProbe` | 1.0 m/s: 2.0 m per 2-second cycle for a full-size body; scales with the character and with `rate` | Key poses approved 2026-12-24. Built the same day: it sets phase, travel and depth together (water surface 0.10 m above the chest joint). Self-check `swimming/swim-along-check-v1.json` passes at scale 1 and 0.88: hand slip per pull 0.239 and 0.241 m against a declared 0.24. Review clip `swimming/swim-along-review-v1.mp4` and three frame strips exist; the user watched the clip and approved the motion on 2026-12-24. Swims along +X only. No water reaction. The stroke is the front crawl row below, unchanged |
| Bacteria wriggle (prop) | `createBacteria(scene, …).update(seconds)` in `render/props/bacteria.js`; numbers in `WRIGGLE` | Creep 0.12 body lengths a second, tail swing 0.16 body lengths, 1.4 waves a second | Built 2026-12-24 for Video 005 S6. Measured there: sideways slide at most 9.8 mm over the shot. Not approved; the user has not watched it |
| Water rings and wake (prop) | `createSwimRipples(scene).update(model, seconds, {startX})` in `render/swim-water.js` | A ring at each hand entry, widening for 1.5 s; fixed in the water | Built 2026-12-24 for Video 005. Measured: rings do not move once laid. Not approved |
| Cycling, hoods / aero-hoods / TT | `cycling/fit.js`, `cycling/bikes.js` | 90 rpm | Appearance accepted, with the known fit limits. Gaps: no wheel rotation tied to distance, no gear ratio |
| Jog, shuffle, first steps, stop | none | – | Not built. Needed by Video 004 (H2, R1, R3, W4) |
| Push or run with a bike | none | – | Not built. Needed by Video 004 (X4, R1) |
| Fall onto back | none (one-off in Video 004 W1) | – | Not built as a library motion |
| Sit, stand up from the ground | none (one-off in Video 004 B2) | – | Not built as a library motion |
| Finish celebration and tape break | `celebrate` option of the run pose | – | Arms only; not approved as a motion |

Update this table when a motion is added, changed or approved.

## 4. Using a motion in a shot

- The shot list says, for every shot with movement: which library motion, how far and how fast the subject travels, what the camera does (static, or travelling with the subject), and every contact and its frame.
- If the subject stays in the same place on screen while running, swimming or riding, the camera is travelling. The background, ground markings and nearby props must then move through the frame at the subject's speed.
- Decide the travel first, then the framing. A shot that has no room for the travel its motion needs is restaged (a travelling camera, a longer set, a slower motion variant) before it is built.
