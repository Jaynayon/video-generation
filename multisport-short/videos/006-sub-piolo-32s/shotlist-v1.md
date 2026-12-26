# Shot list v1: Sub-Piolo: the 10K benchmark

Built from the measured audio in [`narration-measurements-v1.json`](narration-measurements-v1.json). The M4A is unchanged. At 24 fps the picture is 759 frames (31.625 s); the 31.593-second audio ends 0.032 s before the held final picture frame. Frame ranges below are half-open: the start frame is included and the end frame is the next cut.

The user-supplied audio approval is recorded. New motions and assets below are proposals; nothing has been built yet. This shot list needs approval before look-frame work.

| Shot | Frames | Time | Narration | Picture and camera | Caption plan |
|---|---:|---:|---|---|---|
| S01 | 0–102 | 0.000–4.250 | L01 | Dawn city race entrance, wide low angle. A film-style marquee reading “Piolo Pascual” flips into a 10K bib as the camera pushes 0.25 m. The graphic cues the actor reference without a celebrity likeness. | Lower safe area; reveal name, then the running-term question. |
| S02 | 102–148 | 4.250–6.167 | L02, “It's called...” | Tight insert on the blank bib and timing watch. The card lifts and the words “It's called...” appear; hold the ellipsis with the term still hidden. | “It's called...” |
| S03 | 148–185 | 6.167–7.708 | L02, “Sub-Piolo!” | Extreme close-up. The title stays hidden until frame 152 (6.333 s), then “SUB-PIOLO!” pops on the spoken reveal. One punchy push-in, then hold. | “SUB-PIOLO!” |
| S04 | 185–279 | 7.708–11.625 | L03, through “47 minutes,” | Warm 2012 race reenactment, side-wide two-shot: a generic athlete and a generic pacer run together on a BGC-inspired road. Camera tracks with them; a small “2012 / 10K PB / 47 min” board sits in the far layer. | “2012 / 10K PB / 47 min” in a small card above the runners. |
| S05 | 279–317 | 11.625–13.208 | L03, “with Coach Rio pacing him.” | Tighter side two-shot of the same pair. Coach Rio is identified by a text card and pacing vest, not a portrait likeness. Camera keeps the pair and their left/right positions stable. | “Coach Rio pacing him” above the lower safe area. |
| S06 | 317–417 | 13.208–17.375 | L04 | Cut from the watch face to a community personal-best board. Bib tags and a 10K target pin assemble as the camera pulls back to reveal a few static race-goer figures. | “A local 10K benchmark” with the project caption style. |
| S07 | 417–511 | 17.375–21.292 | L05 | Side tracking hero shot of the generic runner already at race pace. Road dashes slide under the camera; a timing display reads “UNDER 47:00,” clearly a target threshold rather than a claimed recorded result. | “Under 47 minutes...” |
| S08 | 511–590 | 21.292–24.583 | L06 | Front three-quarter finish view with the same runner, same kit and same travel direction. The runner reaches the arch 4.59 m after the shot begins; the “Sub-Piolo” title and “UNDER 47:00” display land with the spoken payoff. A small background crowd uses the existing runtime crowd helper. | “Congratulations!” then “Sub-Piolo!”; keep the timer visible and readable. |
| S09 | 590–650 | 24.583–27.083 | L07 | Hard tonal cut to a cooler, nearly empty stretch of the same road. The runner decelerates over three steps, stops, and turns toward a looming abstract obstacle. Camera tracks, brakes with the runner and holds through the ellipsis. | “But here's the real question...” |
| S10 | 650–720 | 27.083–30.000 | L08, through “problems” | Medium view in the now-stark road. The runner stays planted as the obstacle resolves into a stack of heavy, unfinished shapes. A slow 0.25 m push gives “YOU” emphasis. | “Can YOU / stop running away / from your problems” in short, readable groups. |
| S11 | 720–759 | 30.000–31.625 | L08, “and finally face them?” | Close view from the obstacle side. The runner keeps their ground and faces it; subtle breathing continues. End on the held, stoic pose. | “And finally / face them?”; preserve the 0.205 s audio tail and final picture hold. |

## Timing and action assessment

- **Frame count:** 759 frames at 24 fps. Ranges are contiguous from frame 0 through frame 759. The shortest shot is S03 at 37 frames; S11 is 39 frames. Every shot clears the 36-frame hold floor.
- **Cuts to audio:** S01–S02 starts on the first measured line boundary. The S02–S03 cut anticipates the reveal by four frames; the title itself begins on frame 152, aligned to the measured “Sub-Piolo!” phrase. S04–S05 cuts at the “with Coach Rio” phrase within one frame. S10–S11 cuts at the final phrase within one frame. Other cuts fall on measured line boundaries within one frame.
- **Action room:** S01 gives the marquee flip, then a readable settle. S02 gives the phrase and ellipsis room before the reveal. S03 carries one title pop. S04 and S05 hold continuous running with a phrase-led change in coverage. S06 assembles one benchmark board. S07 sustains one race-pace run. S08 allows a 31-frame run-up, a finish-line crossing on the payoff phrase, and a clear pass-through. S09 allocates 30 frames to the three-step stop, 15 frames to the turn and 15 frames to settle. S10–S11 hold the stopped pose with breathing; no second large action competes with the final words.
- **What each line names:** Piolo’s name and the term are readable in S01–S03; 2012, the 10K and “47 min” are readable in S04; Coach Rio is named in S05; the local benchmark board is visible in S06; the under-47 threshold is visible in S07–S08; the final question is staged as a physical stop and confrontation in S09–S11.
- **Continuity:** S04 and S05 are one run along +X; the coach stays on the camera-near side, the athlete on the far side, at a fixed shoulder-to-shoulder spacing. S07 and S08 are one continuous race run and keep the runner’s side and phase. S08 to S09 is an intentional hard cut in time and tone. S09 to S11 keeps the runner, kit and obstacle on the same sides of frame.
- **Audio:** the supplied narration remains byte-identical. Proposed sound design is a restrained upbeat instrumental bed over the race, dropping near-silent on S09, with a low sustained tone under the final question. Any music or effects remain below the narration under the project mix rule. No music or effects have been created.

## Motion plan

Both motion assets below are new library motions. Build and approve each in `animations/` (key poses, self-check, side and three-quarter review clips) before using it in a shot.

| Shots | Motion and travel | Camera and contacts |
|---|---|---|
| S04–S05 | **To build:** `runSub47Along(model, seconds, options)` in `animations/running/sub-piolo-race-pace.js`. Design speed 3.56 m/s, 185 steps/min, 1.155 m per step at full scale. S04 travels 13.94 m; S05 travels 5.64 m. Two characters share the speed, with opposite-foot phase so their strides do not mirror. | Camera tracks at 3.56 m/s; ground marks move backward by the same distance. Runner contact phase starts left at frame 185; contacts in S04: L185, R193, L201, R208, L216, R224, L232, R239, L247, R255, L263, R271, L278. S05 continues the phase: R286, L294, R302, L310. Keep each stance foot on its world point; measure slip from the posed scene. |
| S07–S08 | **To build:** same race-pace motion, restarted at frame 417. S07 travels 13.94 m; S08 travels 11.72 m. The finish arch is 18.54 m along the route from the S07 start. | Camera tracks at the motion’s speed. Contacts: S07 L417, R425, L433, R440, L448, R456, L464, R471, L479, R487, L495, R503, L510; S08 continues R518, L526, R534, L542, R549, L557, R565, L573, R580, L588. The chest reaches the finish marker at frame 542, on the start of “You've achieved...”; the visual break is driven by that contact. No hand contact. |
| S09–S11 | **To build:** `runToStopFace(model, seconds, options)` in `animations/acting/run-to-stop-face.js`. Enter S09 at 3.56 m/s; use three decelerating steps across frames 590–620 (about 1.25 s and 2.2 m), turn toward the obstacle during 620–635, then settle and breathe. Continue the same motion clock through S10–S11 with no root travel. | Camera starts tracking, decelerates with the runner, then pushes 0.25 m in S10 and holds in S11. Planned foot contacts are L590, R598, L606; the final left stance supports the stop. Step the right foot around at f628, then settle with both feet planted by f635. Verify every contact, support shift, turn and final hold in the motion review; these are planned targets, not measured results. |

S01–S03 and S06 use package-local graphic/prop animation: marquee-to-bib flip, text reveal, and benchmark-board assembly. Their camera moves and text beats are specified in the table; there is no character motion in those shots.

## Library check and build list

Checked the character, wardrobe, motion, environment and prop manifests and opened the relevant source files.

| Need | Status and source | Plan |
|---|---|---|
| Generic athlete base | **Exists, review status:** `characters/kai-gate2-v5.glb`; its GLB structure contains the Kai rig and embedded run/swim/cycle clips. Runtime loads it through `render/runtime.js` and `addPerson()`. | Use two cloned instances as the unnamed runner and coach roles. The existing model remains unchanged; review its appearance in the look frame. Do not present it as Piolo’s likeness. |
| Shared caption/title drawing | **Exists:** `render/captions.js`, `render/text-graphics.js`, and `render/text-style.js`; sources opened. | Reuse the project’s outlined lower-third captions and shared title/card styles for Piolo, Coach Rio, 2012, 10K, 47:00 and Sub-Piolo text. |
| Background crowd | **Exists as a runtime helper:** `render/runtime.js` `addCrowd()`; source opened. | Use only as static background figures in S06 and S08. |
| Running outfit | **To build:** `characters/wardrobe/road-race-kit.js`, then register it in `asset-catalog/manifests/wardrobe.json`. Existing wardrobe source only defines trisuit looks. | Original coral singlet and ink shorts for the runner, with a distinct neutral pacing vest for the coach; add a readable bib. No sponsor marks. Show it in the look frame before use. |
| 10K race venue and structures | **To build:** `environments/urban-road-race/` with a road, lane marks, painted modern-city facades, route signs and a finish arch; register the venue family in the environment catalog. Existing `render/venue.js` is a connected lakeside multisport venue and is not compatible with this road-race setting. | Use a stylized BGC-inspired urban route at dawn. Apply the project’s painted scenery treatment to new opaque city surfaces. Keep road length and camera side clear for the planned 25 m run sequence. |
| Race timing and bib props | **To build:** reusable definitions under `props/race-event/`, registered in `asset-catalog/manifests/props.json`. No race clock, wrist timer, 10K marker or bib prop is cataloged. | Build a compact timer/watch face and a bib that can attach to the new kit. Render changing digits and text through shared text helpers where practical. |
| Symbolic obstacle | **To build, one-off:** `videos/006-sub-piolo-32s/scenes/face-it-obstacle.js`. | Create an abstract stack of heavy unfinished shapes for the final twist. Keep it simple and readable in the S09–S11 composition. |
| Race-pace run motion | **To build and approve:** `animations/running/sub-piolo-race-pace.js`. Existing `runAlong` is marked review and designed for about 2.43 m/s; the user’s under-47 target requires about 3.55 m/s. | New 185-step/min cycle, root-owned travel, contact/slip checks and review clips. Do not substitute a faster playback rate of the existing cycle. |
| Run-to-stop and face motion | **To build and approve:** `animations/acting/run-to-stop-face.js`. No compatible start/stop/turn motion is in the motion catalog. | Integrate the race-pace entry, three-step deceleration, grounded turn and breathing hold; measure travel and every contact. |

## For approval

**New motions to build:** race-pace run at 3.56 m/s; three-step run-to-stop, turn and breathing hold.

**Models, sets, props and graphics to build:** road-race kit and coach vest for the existing Kai base; stylized urban 10K venue with route decor and finish arch; timer/watch and bib props; one-off final obstacle. Shared graphics draw the names, dates, threshold and term.
