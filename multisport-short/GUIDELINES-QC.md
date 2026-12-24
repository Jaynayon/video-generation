# Quality checks by workflow stage

These checks sit inside the stages of [`../WORKFLOW.md`](../WORKFLOW.md). Each stage has its own checks, and a stage is not put to the user for approval until its checks are done and reported. They do not replace looking at the picture and listening to the audio.

Rows marked **New** were added when the checks were regrouped by stage (2026-12-24); they have no automation yet and are done and reported by hand. Every other row comes from the earlier whole-film checklist with its rule unchanged; rows split across stages (for example the contact checks, which appear in stages 5 and 6) keep the same rule. Rows marked **Motion** came from the motion review the same day. Rows marked **Polish** (script) and **Assess** (shot list) were added later that day to cover script polishing, scene assessment and the list of sets and props to build; they are also done by hand. "Measure" means a script can compute it; "Look" means it is done by eye on stills or clips and written down; "Listen" means by ear.

## 0. What counts as passing

- **A stage with any FAIL is not put forward for approval.** Fix the cause. Do not loosen a threshold to pass; report it.
- **Pending is not a pass.** A check with no automated measurement yet is done by eye and the result is written down as pass or fail with a one-line reason. If it was not looked at, it is "not verified", and for anything the viewer sees or hears, "not verified" blocks the stage.
- **Do not change the picture to satisfy a number.** If brightness or saturation is outside its target, find the cause in the scene (lighting, exposure, a missing output pass). Do not add a grade or filter to move the measurement.
- **The look frame is the visual standard.** Brightness and saturation targets come from the approved look frame for the video. Targets carried over from an earlier render are re-derived when the look changes.
- **Report with the stage.** Each stage's report lists the checks run, the result of each, and any check not run with the reason. `STATUS-HANDOFF.md` carries the same list.
- **Read `PROJECT-STATE.md`** for the current state before relying on any package handoff or historical preview.

## 1. Script

| Check | Type | Rule |
|---|---|---|
| Fixed lines kept | Look | Every line the brief says to keep word for word is present and unchanged. **New** |
| Word count and estimate reported | Measure | Word count and estimated length against the project pace, reported as a guide only. **New** |
| Hook first | Look | The first line gives the viewer a reason to keep watching, and it is spoken within about three seconds. **Polish** |
| One idea per line | Look | Each line carries one idea that one action can show. A line that needs two actions is split, or the script says which one is shown. **Polish** |
| Every line can be shown | Look | Beside each line, the draft has a few words on what the viewer would see. A line with nothing to show is rewritten or cut. These picture notes are a guide for the shot list, not a shot list. **Polish** |
| Lines sized for their picture | Measure | Each line's estimated spoken time is listed. A line under about 1.5 seconds can carry only one simple action, and a line whose picture needs longer (a fall, a turn, a reveal) has the words or a marked pause to give it room. **Polish** |
| Reads aloud | Look | Read at the project pace, no line trips the tongue or runs past one breath, and every gag beat is marked as a pause or phrase break. **Polish** |
| Payoff | Look | The last line lands the idea or the joke; it does not trail off. **Polish** |
| Wording is final | Look | The words are the ones the user approved. After approval, any change is a reopening of this stage. **New** |

## 2. Narration

| Check | Type | Rule |
|---|---|---|
| Shared tool, project voice | Measure | The audio comes from the shared narration module, not a copy in the video's package. Voice and engine match `PROJECT-DIRECTION.md`, or the override is declared in the script file and recorded in the measurements (`overrides_project_settings`). **New** |
| Wording matches the approved script | Measure | The spoken text equals the approved script apart from punctuation. **New** |
| Pace reported | Measure | Measured words per minute and total length are reported against the project target. A miss is reported, not hidden; the tolerance is not widened. **New** |
| No dead air | Measure | Silence at clip edges is trimmed; gaps between lines are the project's line gap; every pause longer than that is one the script marks as a beat. The longest pause and the share of silence are reported. **New** |
| Delivery | Listen | Each line's feeling suits the line (energy, strain, confusion). No clipped word edges, no rushed or mushy words. The user listens; this check is not passed by measurement. **New** |
| Timings file | Measure | `narration-measurements-<version>.json` lists the start and end of every line and phrase, and matches the audio. **New** |

## 3. Shot list

| Check | Type | Rule |
|---|---|---|
| Built from locked timings | Measure | Every shot's start and end come from the measured narration, not from an estimate. Total frames equal the narration length at the frame rate. **New** |
| Frame count and ranges | Measure | Shots are contiguous and frame-accurate; the total is exactly the shot-list total. |
| Minimum hold | Measure | No shot is shorter than its minimum hold (Video 004 used 36 frames on its first timeline; on narration v3 the user set 27 frames on 2026-12-24, with one action in any shot under 36), and a shot whose action needs more room than its words allow says so in the shot list. **New** |
| Each line has a visible action | Look | Every line of narration has an action, consequence or change of scene that the viewer can see. **New** |
| Continuity table | Measure | Write `continuity.json`: for every shot, the set (location), each character's gear (cap, goggles, helmet, sunglasses, shoes, bib) and their position (lane / side). The check fails if gear changes between two shots without a shot that shows the change; if a set appears out of race order (for example the run track during T1); or if Kai's side (left or right of Mara) flips between consecutive shots without a planned crossing. |
| Motion plan | Look | Every shot with movement names its library motion (or says a new one is needed), the distance and speed the subject travels, whether the camera travels with it, and each contact with its frame. The travel fits the set and the shot's length at the motion's speed; if it does not, the shot is restaged or a slower motion variant is planned. New motions are listed so they can be built and approved first. **Motion** |
| Captions planned | Look | Caption timing follows the narration phrases; any shot that needs a raised caption (to keep a subject clear) says so. **New** |
| Action fits its time | Measure | Each shot lists its action beats with the frames each needs (wind-up, action, settle), and the total is no more than the shot's length. A shot under 36 frames carries one action. A shot that does not fit goes back to the narration; it is not squeezed. **Assess** |
| Shots cut together | Look | Where two neighbouring shots share a place, the subject starts the second roughly where the first left them, travelling the same way across the screen. Two shots that cover the same ground, or a jump in position, are restaged or separated by a visible change of place or time. **Assess** |
| What the line names is seen | Look | Each shot states its shot size and where the subject sits in frame. Whatever the line names (a sign, a bike, the tape) is in frame, readable and not covered by the subject when it is spoken. **Assess** |
| Library checked | Look | For every motion in the motion plan, the catalogue row in `animations/MOTION-STANDARDS.md` is named. "New motion needed" is written only after the catalogue and the `animations/` folders were searched, and it says what was looked for. **Motion** |
| Build list | Look | One list of everything the video needs on screen: sets, props, characters, outfits, and graphics such as signs and cards. Each item is marked "exists" with the shared file it comes from (opened to confirm), or "to build" with where it will live. Shared pieces go in the project's shared folders, not the video's package. The user approves the "to build" items with the shot list, and each is built and shown (in the look frame or the stills) before the shots that need it. **Assess** |

## 4. Look frame

| Check | Type | Rule |
|---|---|---|
| Matches direction | Look | Colour, light, character, suit and caption style match `PROJECT-DIRECTION.md`. Settings marked `proposed` are review candidates and are not reported as approved defaults. |
| Outline | Look | Every visible athlete and bicycle has the shared dark ink outline; scenery has no outline unless the video brief explicitly asks for one. |
| Shoulder profile | Look | Compare front and three-quarter views with the project direction's approved shoulder reference; report any per-character difference unless the video brief defines an exception. |
| Text from shared tokens | Look | Captions, titles and cards use `render/text-style.js`; fonts are installed or the fallback is reported. **New** |
| Brightness and saturation targets set | Measure | Targets for the video are derived from this approved frame and written down. |

## 5. Shot stills

One still per shot at its midpoint, plus a second still for any shot whose action changes. Open the contact sheet and write one line per shot on what the viewer sees and anything odd, before approval.

**Framing and text**

| Check | Type | Rule |
|---|---|---|
| Subject in frame | Measure | Main character's projected box fully inside the frame (except planned inserts listed in the shot list); height at least 25% of frame in mediums and 10% in wides. |
| Head not cropped | Measure | Head box fully in frame unless the shot is a listed insert. |
| Text vs subject | Measure | Title, keyword and caption boxes overlap 0 pixels of any face mask and at most 2% of any character or bike mask. |
| Text vs scenery lines | Measure | Title boxes overlap 0 pixels of bunting, signs and arch banners (mark these as "no-text" in the mask pass). |
| Text vs subject presence | Look | A title naming a subject (SWIM, BIKE, KAI …) only shows while that subject is in frame. |
| Safe zones | Measure | No text in the top 220 px, bottom 420 px or right 140 px. |

**Rig, gear and contact (static, at the still's frame)**

| Check | Type | Rule |
|---|---|---|
| No bind pose | Measure | For every visible character, neither upper arm is within 10° of its bind direction, unless the shot list says so. |
| Accessories attached | Measure | Goggles, caps, helmets, shoes and bibs are parented to a bone; the distance from their anchor to the bone's transform stays constant (± 1 mm); the accessory's centre stays outside the head or foot collision sphere. |
| External-object coverage | Look | Garments and gear cover the anatomy they are designed to cover; skin shows only through intentional openings. Eye-worn gear sits outside and in front of the eyes, with lenses visibly covering the eye forms. Swim goggles have a strap attached to both frames and wrapping around the cap or head. A swim cap covers the full scalp from the forehead hairline over the crown, sides and back, with no exposed scalp from any camera angle; the face stays visible below the intended cap edge. |
| Planned contacts | Measure | Tap: hand-to-shoulder distance ≤ 2 cm at the contact frame, ≥ 0 (no penetration). High-five: palm-to-palm ≤ 2 cm, ≥ 0. Feet on the ground: sole height within ±1 cm of the ground on stance frames. |
| Riding pose | Measure | On the bike: both hands within 3 cm of their grip points and both feet on pedals, except planned dismounts. |
| Continuity | Look | Gear and position match the continuity table. |

**Set and look**

| Check | Type | Rule |
|---|---|---|
| No void | Measure | Per still, at most 5% of non-subject pixels are flat background with no geometry behind them (use a depth pass: depth = far plane), except the sky region above the horizon. |
| Brightness and saturation | Measure | Per shot, within the targets from the look frame; report the numbers. |

## 6. Motion check

Animation is the heart of the film, so this is the most thorough stage. It covers **every shot in which anything moves**, not a sample. The rules behind these checks are in [`animations/MOTION-STANDARDS.md`](animations/MOTION-STANDARDS.md).

What is produced for each moving shot, before approval:

- a low-resolution clip at real speed, with the narration under it;
- a frame strip: every second frame across at least one full cycle for runs, swims and rides, and every frame across a contact, fall, sit or stand;
- the measurements below, taken from the posed scene on every frame of the shot (world positions of feet, hands, pelvis, wheels and props), written to `qc/motion-metrics-<version>.json`;
- one line per shot on what the motion looks like in the strip and anything odd.

A "Measure" row with no script yet is done by eye on the frame strip against a fixed thing in the picture (a ground marking, a post, the horizon) and written down. A check that passes because a function name or setting appears in the source is not a check. The user watches the clips; this stage is not approved from stills or strips alone.

Rows marked **Motion** were added on 2026-12-24 after the review of the Video 004 test render; they have no automation yet.

**Movement and physics**

| Check | Type | Rule |
|---|---|---|
| Every moving shot covered | Look | Each shot with movement has its clip, strip and one-line note. A shot left out is "not verified". **Motion** |
| No foot slide | Measure | While a foot is in stance, its sole stays on one world point: at most 1 cm of horizontal slip per frame and 3 cm over the stance. **Motion** |
| Travel matches the cycle | Measure | The root's speed over the ground is within 10% of the motion's design speed times its playback rate (the approved run: 2.43 m/s at 172 steps per minute). If the subject holds its place on screen, the camera travels and ground markings and props pass through frame at that speed. Legs cycling against a still background fail. **Motion** |
| Wheels roll | Measure | Each wheel turns by distance travelled divided by its radius, within 10%. A bike that moves with still wheels, or the reverse, fails. Cranks and feet turn together. **Motion** |
| Held props move with the holder | Measure | A bike, towel, phone or tape that a character holds or pushes keeps a constant offset from the hand (± 2 cm) and moves at the character's speed. **Motion** |
| No rigid pivots | Look | A character changes posture through hips, knees, spine and arms. Rotating, lifting or sliding a whole character as one stiff piece (to fall, lie down, stand up or turn) fails. **Motion** |
| Supported weight | Look | On every frame something visible holds the body up, and the pelvis is over or between the supports, except in a fall or a flight phase. No hovering above the ground, seat or water. **Motion** |
| Gravity | Measure | Anything in the air accelerates downward at the video's stated gravity. A fall from standing takes about 10 to 14 frames at 24 fps and has a cause, a landing and a settle. **Motion** |
| Anticipation and settle | Look | Each action beat has a wind-up and a settle. No hold is fully frozen for more than 12 frames. **Motion** |
| Cause before effect | Look | Tape breaks, splashes, bubbles and scattering pieces start on the frame of the contact that causes them, at the place of contact. **Motion** |
| The shot list's action is built | Look | Every action the shot list names for the shot is visible in the clip. A missing action is reported and either built or removed from the shot list with the user's approval. **Motion** |
| Swim | Measure | Swimmer's torso centre within ±0.15 m of the water plane, with part of the torso and head below the surface; bubbles only below the water plane. The body rolls with the stroke and moves forward by the motion's stated distance per stroke; the surface reacts at hand entry. |
| Library motions | Measure | Each motion in the shot is a library motion listed as approved in the motion standards' catalogue, compared per frame against its approved clip (bone angles), not by looking for its name in the source. A one-off or unapproved motion is reported. |

**Rig, contact and timing**

| Check | Type | Rule |
|---|---|---|
| No bind pose over time | Measure | No visible character's upper arm is within 10° of its bind direction for more than 2 consecutive frames, unless the shot list says so. |
| Accessories stay attached | Measure | Anchor distances stay constant (± 1 mm) on every frame. |
| Body interpenetration | Measure | Capsule per limb segment for every character; no capsule of one character overlaps another character's capsules, or the other bike, by more than 5 mm. |
| Planned contacts over time | Measure | The contact rules from stage 5 hold across the contact frames, not only at the still. |
| Riding pose | Measure | Both hands within 3 cm of their grip points and both feet on pedals on every frame except planned dismounts. |
| Finish | Measure | Tape height 1.1–1.3 m; tape splits on contact; root advances past the line. |
| Action lands on the words | Look | Each gag or action beat lands on its narration phrase and has room to read. **New** |
| Text over motion | Look | Captions and cards stay clear of faces, hands, equipment and contact points as the subject moves. **New** |

## 7. Full render

A full render is made only after stage 6 is approved. Write these as a script (`qc/run-qc.mjs`) that runs on the scene and on the final MP4. Deliver `qc/qc-report.json` and `qc/qc-contact.png` (2 fps, labelled) with every render. **A render with any FAIL is not delivered.**

| Check | Type | Rule |
|---|---|---|
| Frame count | Measure | Exactly the shot-list total; frame 0 is the first frame of shot 1 (no duplicate lead-in frames). |
| Cut positions | Measure | Detected cuts within ±1 frame of the shot list. |
| Narration present | Measure | Speech detected in every caption window (voice activity detection); caption start and end within ±2 frames of the spoken words. |
| No orphan captions | Measure | No caption without speech under it (except Kai's line, which must have Kai's voice). |
| Music content | Measure | Mid-range (200 Hz to 1.3 kHz) music energy present outside the wall section. |
| Loudness | Measure | −14 LUFS integrated ± 1. |
| Narrator in front | Measure | Music and effects are never as loud as the narrator: at least 12 dB under the voice while it speaks; the loudest 0.4 s of music and effects at least 8 dB under the voice's speaking level (effects alone 10 dB); their peak at least 6 dB under the voice's peak. See "Narration and sound" in `PROJECT-DIRECTION.md`. Report the numbers; the user still listens. **New** |
| Brightness and saturation | Measure | Per shot over the full sequence, within the targets from the look frame; report the numbers. |
| End card | Measure | Some motion on every frame (not two identical consecutive frames for more than 12 frames). |
| Loop | Measure | SSIM between the last frame and the first frame ≥ 0.8, when the video is specified as a loop. |
| Voice matches the approved narration | Measure | The mix uses the approved narration audio and its timings; no older narration file. **New** |
| Self-review | Look | Run `qc/run-qc.mjs` and fix all FAILs at their cause. Watch `qc-contact.png` at 2 fps and write one line per shot: what the viewer sees and anything odd. Compare the approved swim, run and bike motions side by side with the new render. |
| Delivery | – | Deliver the MP4, `qc-report.json`, `qc-contact.png`, `continuity.json` and an updated `STATUS-HANDOFF.md` that lists any check not run and why. |
