# Short #2 — status handoff

> **Film moved onto narration v3, 2026-12-24 (latest; ready to re-render once the user approves the shot list, stills and motion check).** At the user's request. The film now runs on `shotlist-v2.json`: 1,096 frames, 45.7 s (narration 44.7 s plus a one-second hold for the end title), 22 shots, with this session's motion work kept. No full-resolution render was made. Committed and pushed to master on 2026-12-24 at the user's request; the older notes below that say nothing is committed predate that.
>
> *User decision:* keep all 22 shots and lower this video's minimum hold from 36 to 27 frames. Shots under 36 frames (P1 34, P2 30, P3 32, W3 27, X3 30) carry one action.
>
> *Built:*
> - `build-shotlist-v2.mjs` → `shotlist-v2.json`. Shot starts are the measured starts of narration v3 lines and phrases; cuts fall on the frame the caption changes. Each shot has a motion plan and, for run shots, stride, speed and travel.
> - `make-audio-v2.mjs`, `mix-audio-v2.mjs` → `audio/first-tri-mix-v3.m4a` (45.67 s, measured −14.1 LUFS, true peak −1.2 dB). Music and effects are re-placed from the new shot list; `sfx-cues-v2.json` holds the picture events sounds follow (W1 landing, F2 kids passed, F3 tape). The mix script now does the loudness pass that was missing from the repository.
> - `gate3-film.js` reads the new shot list. Refit: hook title holds the whole first shot; number-card titles fade before a short shot's cut; the 6? card leaves at the cut to B2; W1's fall starts after the card has wiped in; X2 turns on each spoken word; X3 keeps one light and ends beside a readable ROW D sign; R3's stride is a 14-frame cycle (was 10); F2's reacting kids are the three she passes; F3 has Mara nearer the centre of frame.
> - `render.mjs` reads `shotlist-v2.json` and the v3 mix, defaults to `--version=v4`, takes its smoke frames from the shot list, and falls back to the FFmpeg in `node_modules`. To render: `node videos/004-five-things-first-triathlon-65s/render.mjs --version=v4` from `multisport-short/`. The full render has not been run. Added later the same day: `--preview` (540×960 with sound into `qc/`, then prints the full-render command) and graphics-card drawing with `--software` to force the old software path. `--preview` was run once: `qc/first-tri-preview-v4.mp4`, 1,096 frames, 45.67 s, built in 134 s on Intel graphics through Direct3D 11; three frames from it were opened (W1 with its card, R2 "wrong", B2 end title) and look as expected. Not compared pixel for pixel with software drawing; the software path was not timed.
>
> *Outputs (`qc/motion-check-v3-timeline/`):* `shot-stills-two-per-shot.jpg`, `<ID>-strip.jpg` and `<ID>-motion-check.mp4` for all 22 shots, `all-shots-preview-540p.mp4` (the 540×960 frames of every shot in order with the new mix; a preview for timing, not the export), and `motion-metrics.json`.
>
> *Measured (every frame, ten run shots):* root speed equals the planned speed, slip 0.00 cm, ball of the foot reaches the ground, flight frames present, on all ten. X4 hand to saddle: worst 3.6 cm, 10 of 51 frames over 2 cm. Fail. No console errors from the film page.
>
> *Seen (opened: the two-per-shot stills, the frames either side of every cut, and strips of W1, X3 and F3):* every shot's first frame carries its own line's caption. H1 title holds through the shot. W1 wobbles under the card, falls at about f318 and lies still from f338. X3: ROW D is fully readable beside her head on the last frames, towel on the ground. F3: Mara is inside the frame from the first frame, tape at her chest until about f960, Kai enters at f965. B2 ends on the end title with Kai mid-rise.
>
> *Not verified:* the other 19 strips were built but not opened; no clip was watched (the assistant cannot play video); caption timing inside a phrase is estimated from letter counts, not measured (starts marked `~` in the builder's output), and was not checked by ear; the mix was measured, not listened to.
>
> *Still wrong (unchanged by this pass):* W1's fall and B2's rise are rigid rotations; W2, R2 and Kai in F3 still use the in-place run pose; swim shots have no travel, splash or wake; F1 and F3 arms are rigid; F1 and F2 cover overlapping ground and Mara is small in F1; F2 has no hand contact; H2's buckle, X4's helmet and bike lift, and R1's racking are not built; R3's step is quicker but not shorter; Kai's head lies under Mara's feet in B1 and B2; X4's run-with-bike is not a library motion. `qc/run-qc.mjs` still reads the old shot list and its source-text checks; it was not run or updated. `SPEC.md` still describes the 65 s film. `shot-stills-contact-v6.png` and `first-tri-v3.mp4` are the old timeline.
>
> *Moved to the archive (`../video-generation-archive/`, same path):* `qc/motion-check-h2-v1/`, `qc/motion-check-runs-v1/`, `qc/motion-check-runs-v2/`, the old-timeline checks the notes below describe.

> **Toe-off slip fixed in the run cycle, 2026-12-24 (old timeline; its clips are archived).** The user asked for the fix. Cause confirmed by a 400-sample sweep of one stride: the ball of the foot was fixed to the ground until phase 0.30, then moved 4.0 cm back and 4.3 cm up by 0.36, because the leg's IK weight began fading at 0.30 while the foot target stays planted until 0.36. `applyApprovedRunPose` in `render/runtime.js` now holds the weight at 1 until 0.36 and fades it out by 0.48. After the change the ball is fixed until 0.34 and at 0.36 is 0.63 cm forward and 1.38 cm up.
>
> *Measured on every frame of the ten run shots (`qc/motion-check-runs-v2/run-metrics.json`):* slip 0.00 cm per frame and per stance on all ten (limits 1 and 3 cm); root speeds unchanged and equal to the cycle's; ball of the foot reaches the ground; every shot still has flight frames. X4 hand to saddle is unchanged: worst 3.6 cm, 16 of 78 frames over 2 cm. Fail.
>
> *Seen (opened):* a full-size before and after crop of H2 f89 to f95 differs in one frame, f93, where the rear foot is now toe-down just off the road instead of already kicked up. The new W4 strip shows the same staging as v1. The other nine v2 strips were built but not opened. The clips were encoded but not watched by the assistant.
>
> *Outputs:* `qc/motion-check-runs-v2/` holds `<ID>-strip.jpg` and `<ID>-motion-check-v2.mp4` for the ten shots. `qc/motion-check-runs-v1/` is the set before this fix and is superseded; it and `qc/motion-check-h2-v1/` have not been moved to the archive.
>
> *Scope and limits:* The library study, `animations/running/corrected-run.js`, got the same fix the same day, and its slip test now covers the whole stance (phase 0.03 to 0.36; it stopped at 0.30, which is why it never saw the drag: over the whole stance the old cycle measures 71% of body speed against a 3% limit, the fixed one 0.012%). The study's stored reports and review videos predate the fix. Videos 001 and 002 keep their own old copies. This alters an approved cycle, so the cycle needs the user's approval again. Everything under "Still wrong or not verified" in the note below still applies except the slip. Nothing is committed.

> **All ten run shots moved onto the root-moving run, 2026-12-24 (slip numbers and clips superseded by the note above).** The user approved H2's approach and asked for the rest. H2, W4, X1, X3, X4, R1, R3, F1, F2 and F3 now call `runAlong` through a film helper, `travelRun`, and their cameras travel with Mara (F1's camera is fixed and she runs toward it). W1, W2, R2 and Kai in F3 are unchanged and still use the old phase-only call. No full render was made. Nothing is committed.
>
> *Outputs (`qc/motion-check-runs-v1/`):* per shot, `<ID>-strip.jpg` and `<ID>-motion-check-v1.mp4` (540×960, with narration), and `run-metrics.json`. This folder replaces `qc/motion-check-h2-v1/`, which predates moving H2's parked bike back to z −0.5; the H2 note below describes that older folder, and it has not been removed.
>
> *Also changed.* `animations/cycling/bikes.js`: wheels are named and carry their radius, the saddle has an anchor, and `rollWheels(root, distance)` turns the wheels by distance over radius. X4: the bike travels with Mara at a fixed offset, its wheels roll by the distance travelled, and her left hand reaches for the saddle by IK. F2's high-five pulse and F3's tape split are now timed from Mara's position, not from a frame formula. The sine-wave offsets on H2 and W4 are gone.
>
> *Measured on every frame (limits: slip 1 cm per frame and 3 cm per stance, speed within 10%, hand to prop 2 cm):*
> - Root speed equals the cycle's speed on all ten shots, and the ball of the foot reaches the ground on all ten. Pass.
> - Slip, worst frame: R3 0.00, R1 0.47, X1 0.51, H2 0.80, F3 0.84 cm pass. **F1 and F2 1.22, X3 and X4 1.71, W4 2.26 cm fail the 1 cm per-frame limit**; all are within 3 cm per stance. The slip is one jump at toe-off. Likely cause, not confirmed: the approved cycle starts fading its foot plant at phase 0.30 while the foot is down until about 0.36. The cycle was not changed.
> - X4 bike: travel 5.752 m, wheels rolled 5.752 m (radius 0.2757 m), offset to Mara constant. Pass. **Hand to saddle: mean 1.0 cm, worst 3.6 cm, 16 of 78 frames over 2 cm. Fail.**
>
> *Seen in the strips (opened):*
> - H2: background, barriers and road dashes pass behind her; the parked bike enters at about f114 and she runs past in front of it.
> - W4: she runs through shallow water toward the beach, buoys pass, sand enters at the end; the distant shore barely shifts. The suit comes off her top between f610 and f626. She runs at full stride in water with no splash or drag.
> - X1: the crane travels along the rack rows. X3: the ROW D sign passes behind her head, which covers its text.
> - X4: her left arm reaches down to the bike beside her; in a full-size crop the orange rim marks change position from frame to frame. Her bike is hard to tell from the racked bikes behind it. The hand on the saddle was measured, not confirmed by eye.
> - R1: she starts beside the bike and the DISMOUNT sign and runs off along the road. R3: road, then the coral carpet; a dark post passes in front of her arm at about f1229.
> - F1: she comes up the chute toward a fixed camera, arms raised and rigid. F2: buildings and tents pass, the kids come into view from f1357 with arms out; she does not reach the tape in this shot.
> - F3: she stands at the left edge with her left arm cut off by the frame for the first frames, the tape is at her chest until it splits at about f1416, Kai enters at f1421. Whether her feet are on the ground cannot be told from this low front view; the probe says they are.
>
> *Still wrong or not verified:*
> - Shot-list actions still not built: H2 buckle and wobble, X4 helmet buckle and bike lift, R1 racking the bike, F2 hand contact (the kids stand about 1.75 m to the side of her path).
> - R3 is the full stride at a 10-frame cycle, a 3.6 m/s sprint, not short quick steps. There is no jog or first-steps motion in the library yet.
> - Celebration arms in F1 and F3 are rigid. F1 and F2 cover overlapping ground, so they do not cut as continuous travel. F3's framing puts her at the frame edge.
> - X4's run-with-bike is code in the film file, not an approved library motion.
> - The approved stills in `shot-stills-contact-v6.png` no longer match these ten shots; they need new stills and approval.
> - The assistant cannot play video: smoothness at real speed is not verified on any clip.

> **H2 rebuilt on a run that moves the root, 2026-12-24 (superseded by the note above).** At the user's request, as the first proof of the motion standards. Only H2 changed; every other shot is as described in the review note below.
>
> *What changed.* `render/runtime.js` has a new entry point, `runAlong(model, seconds, {startX, phase0, rate})`, with the run's numbers in `RUN` and a foot probe, `runFootProbe`. It sets the phase and the distance travelled together. `gate3-film.js` H2 now calls it and the camera travels with Mara, placed so the midpoint frame matches the approved still's framing. The old line that pushed her root down by up to 8 cm in a sine wave is gone. `window.gate3RunProbe(id)` on the film page returns root and ball-of-foot positions for every frame of a shot.
>
> *Second cause found.* The film's Mara is scaled to 0.88, and the run pose is solved in metres for a full-size body. Called directly, it left her lowest point about 10 cm above the road in stance. `runAlong` poses at full size and scales about the ground. Every other run shot still calls the old function, so those feet do not reach the ground either; this is a likely part of the floating seen in F3 (not confirmed).
>
> *Measured on all 61 frames (`qc/motion-check-h2-v1/h2-metrics.json`):* root speed 1.79 m/s, equal to the design speed for a 20-frame cycle at 0.88 scale; travel 4.48 m; seven stances, each on one world point with at most 0.8 cm of slip per frame and over the stance (limits 1 cm and 3 cm); ball of the foot reaches the ground (lowest 0.00 m); lowest body point 0.7 cm below zero, level with the road surface; 24 of 61 frames are flight. No console errors.
>
> *Seen in the strips (opened; `qc/motion-check-h2-v1/h2-strip-feet.jpg`, every second frame, and `h2-strip-full.jpg`):* Mara holds her place in frame while the road dashes, barriers, tents and trees pass behind her right to left; a planted foot stays beside the same road dash from one tile to the next. The parked bike enters from the right at about f111 and she runs past it, close in front. The clip with narration is `qc/motion-check-h2-v1/h2-motion-check-v1.mp4` (540×960); it was encoded but not watched by the assistant, which cannot play video.
>
> *Odd or not verified:* the bike stands on the road with nothing holding it and she passes within about 0.3 m of it, so "runs off the bike" does not read; the shot list's knee buckle, wobble and baffled look are not built; this is the race-pace stride slowed to a 20-frame cycle, not a jog or a first-steps motion; the caption sits over her thighs as before. The H2 tile in `shot-stills-contact-v6.png` no longer matches exactly (same framing at the midpoint, different background position and her feet now on the ground). Smoothness at real speed and the helmet strap in motion are not verified. Nothing is committed.

> **Motion review of a test render, 2026-12-24: the film's motion fails the motion check. No shot's motion is approved, and no source was changed.** The user supplied a full render made on another machine from the venue-pass source (1,570 frames, 1080×1920, 24 fps, 65.4 s, old `af_heart` timeline). It is not in this package. It was reviewed as frames: a 2 fps sheet of the whole film, and every-second-frame strips of H2, P2, W1, X4, R1, F2, F3 and B2. Causes were then read in `gate3-film.js` and `render/runtime.js`. The motion check (stage 6) had not been done before this render; the earlier strips were eight spaced stills per shot.
>
> *Seen in the frames:*
> - **Every run shot runs on the spot.** In H2, R1 and X4 the road dash, the parked bike and the background stay fixed in frame while Mara's legs cycle at full pace; F2's crowd and barrier do not move behind her. The same holds in the 2 fps sheet for W4, X1, X3, R3 and F1.
> - **X4 and R1:** the bike stands still beside her. She does not hold it, it does not travel with her, and its wheels do not turn. The shot list's "buckle click, lifts bike" (X4) and "racks bike, first steps alien and wobbly" (R1) are not built.
> - **W1:** she is in a full run for the first ten frames instead of standing with the suit stuck at the knee; then she tips over backwards as one stiff body in about six frames (f428 to f433) and holds almost still for the remaining seventy.
> - **F1 and F3:** arms straight up and rigid for the whole shot. In F3 her feet are off the ground in every strip frame and she stays in the same place in frame; the tape splits at about f1412 away from her body.
> - **F2:** no high-five; her hands and the kids' hands never meet.
> - **B2:** Kai goes from lying to standing as a straight plank pivoting about his feet (f1530 to f1562). In B1 and B2 his head lies under Mara's feet at the bench.
> - **Swim (H1, P1 to P4):** the stroke reads, but the body rides on top of the water, there is no splash or wake, and Mara does not travel through the water or past the pack (P2). P4's wide view shows some forward travel.
>
> *Causes found in the source:*
> - `applyApprovedRunPose(model, phase)` plants the stance foot assuming the body advances at about 2.43 m/s (172 steps per minute). It takes only a phase and does not move the character. Each shot sets `m.position.x` separately, and the distances are far too small: H2 0.5 m in 2.5 s (0.20 m/s), X1 1.1 m in 4.6 s (0.24 m/s), X4 0.6 m in 3.3 s (0.18 m/s), R1 and R3 0.25 m (0.05 and 0.11 m/s), F1 1.3 m in 2.9 s (0.45 m/s), F2 0.4 m in 3.2 s (0.13 m/s); W1 and W4 do not travel at all. That is 2 to 19% of the speed the cycle needs, so the feet slide by the rest. The cameras do not travel either. R3's "short, quick steps" is the same full stride played 1.7 times faster.
> - X4 moves the bike 0.45 m by its own formula, unrelated to Mara's hand. No code anywhere turns a wheel.
> - W1's fall is `m.rotation.z` going from 0 to 1.35 over 8 frames with `m.position.y` lowered, on top of the run pose. B2's rise is `kai.rotation.z` from 90 degrees to 0 with `position.y` raised. Both rotate the whole character; no joints are posed.
> - F3's tape split is timed from a frame formula, not from Mara's chest reaching the tape.
> - `qc/run-qc.mjs` marks `animation.approved-run-and-swim-cycles` as passed when the text `R.applyApprovedRunPose` appears in the source, and marks W1, W2, R2 and F3 timing as passed from source text. Grounding, high-fives, interpenetration and the swim waterline are "pending". Nothing measures foot slip, travel or wheels.
>
> *Evidence kept:* six of the strips (H2, R1, X4, W1, F3, B2; 360×640 frames, frame number on each tile) are in `qc/motion-review-2026-12-24/`. They are not committed.
>
> *Not traced:* why Mara's feet are off the ground through F3 (low camera, half-speed cycle and the celebrate pose are candidates). Not looked at closely: W2's spin, W3, X2, R2's gag beats, P1, P3. Audio was not reviewed.
>
> *What changed in the project because of this:* the motion rules are now in [`../../animations/MOTION-STANDARDS.md`](../../animations/MOTION-STANDARDS.md), stage 6 in `GUIDELINES-QC.md` covers every moving shot with new movement and physics checks, and `WORKFLOW.md` requires the motion check before any full render and a motion plan in the shot list. **Next for this video:** the shot list (stage 3) is already due to be rebuilt on narration v3; give it the motion plan, build the missing library motions it names (jog and first steps, pushing a bike, the fall, standing up, the finish), and a run entry point that moves the root. None of that is started.

> **Shared text style, 2026-12-24: the film's captions, hook title, number cards, progress chip, keyword titles, pills, bonus card and end title now draw through `render/text-graphics.js` and take every number from `render/text-style.js`.** The film file keeps only the words, timing and the "6?" sparkle dots. The text layer was compared before and after on 524 frames (every third, all shots): no pixel differs; a one-pixel control change was detected. *Not verified:* a render of the full scene (the check drew the 2D text layer only), and font availability. No look change was made.

> **Narration v3, 2026-12-24 (latest; **stage 2 narration approved by the user on 2026-12-24**, and this delivery is the project standard; not yet used by the film, so the shot list (stage 3) is next): tighter and more varied than v2, at the user's request ("too much dead air", "monotonous").** Wording is the approved script; only punctuation changed (statements that carry energy end in "!"). `narration.json` is the v3 script (v2's is kept as `narration-v2-script.json`); outputs `narration-measurements-v3.json`, `voice-lines-v3/`, Git-ignored `narration-v3-24k.wav`. Changes: Kokoro's leading and trailing silence is trimmed in the shared module, line gaps are 0.1 s, gag pauses are 0.2 to 0.3 s, and each line or phrase has its own speed (0.75 to 1.3) to carry the emotion. *Measured:* 44.7 s long (v2 61.8 s); silence 20% of the audio (v2 48%); pauses of 0.2 s or more: 17 totalling 4.6 s, longest 0.42 s (v2: 27, 27.2 s, 1.2 s); 224 words per minute; the project target is now 220 (it was 200 when this was measured, so the run reported `within_target: false`; against 220 it is within 10%). *Not improved by the measure used:* a rough pitch-variation check is unchanged (about 4 semitones deviation, 10.5 st range, v2 and v3). *Heard:* the user listened and found it much better than v2. *Not verified:* clipped word edges from the silence trim (not reported by the user), and a regeneration under the new 220 target. The shot list, captions and film still use the 65.4 s v1 timeline.

> **Narration v2, 2026-12-23 (superseded by the v3 draft above): the video is being moved from its own generator (`af_heart`, per-line `tts_speed`) to the shared `narration/` module with `am_fenrir`, no override.** The wording is unchanged. `narration.json` holds it; `phrases` (new in the shared module) stage the gag lines X2, R2, B1 and the S1 and W3-W4 splits. Output: `narration-measurements-v2.json`, `voice-lines-v2/`, and a Git-ignored `narration-v2-24k.wav`. *Measured:* 61.8 s in all, 180 words per minute against the 200 target, **`within_target` is false**. `am_fenrir` speaks about 146 wpm at normal speed, and the module's speed cap (1.3) is reached. Lines other than the three gags measure 150 to 224 wpm; the gag lines (X2 71, R2 66, B1 75) pull the average down. *Not verified:* the audio has not been listened to. The shot list, captions, `gate3-film.js` timings and the music mix still use the old 65.4 s timeline (`narration-measurements-v1.json`); the film and its stills have not been retimed. The old `generate-narration.mjs` and its voice lines are not yet removed.

> **Venue pass, 2026-12-23: every shot now sits inside the shared lakeside venue.** At the user's request, after they approved the venue look frame (`render/venue-look-frame-v1.png`). Review set: [`shot-stills-contact-v6.png`](shot-stills-contact-v6.png), the same 32 frames as v4. **The user approved v6 on 2026-12-23.** v4, the last sheet with the old backgrounds, is in the archive folder. v5 (the first venue sheet, before the fixes listed below) is in the archive folder. Committed on 2026-12-23; no render exists.
>
> *What changed.* `render/venue.js` builds one venue (swim bay, beach, transition with racks and bikes, road, finish chute, lake, far-shore town, ridges). `gate3-film.js` builds it once and moves it into whichever shot is drawn (`useVenue`); `venueSpot(id)` in `gate3-look.js` says where each shot's origin sits on the venue map. The film's own grounds, sun, clouds, hill and tree band, run track, run crowd, run trees, finish arch and rack rows were removed; the venue supplies them. The five light setups moved to `render/look.js` and now add a haze colour. Kept from the film: the swim water surface and sand under it (made large), the swim pack and buoys, W1 and W3 grass blades, the ROW D, MOUNT LINE, DISMOUNT and GO MARA signs, the course marker posts, the finish tape (re-cut to the venue arch's width), kids, bench, and all character action. Cameras in `SHOT_LOOK` are unchanged.
>
> *Fixes after v5, at the user's request (2026-12-23).* The transition area was deepened to five rack rows (D to H), so X1 shows five again; the shoreline, fence, tents, bunting and crowd behind it moved back. The poplars by the road, which showed as an olive column at the right edge of H2 and R1, became smaller round trees. F1's camera moved inside the arch (z 2.4 to 1.5), so the pillar no longer cuts the left edge. The bleacher tiers have uneven spacing, so the crowd no longer lines up in columns. The two gold marker buoys moved away from behind Mara. The lake is matte with a little self-colour, so low cameras see teal water instead of a white glare (B1, B2). H1 sits farther out in the bay, so the far shore is small and hazy behind the title. R1 stays on the grey road on purpose: it is the dismount line, just outside transition. The user also asked whether their helmet and strap update is in the stills: the helmet and chin strap code in `render/runtime.js` (last changed in commit `c25a93c`) is what every venue sheet was rendered from, and close crops of H2 and X4 show a green shell with a top vent, a dark rim, and a strap running down the jaw to a buckle under the chin. No other helmet change exists in this checkout.
>
> *What the v6 stills show (opened and checked):* swim shots (H1, P1 to P4) have the far-shore town, poplars and ridges behind the swimmers; W1 and W3 are on grass by the SWIM EXIT arch with parasols and the water tower behind; W2 and W4 are in the shallows with buoys and the far shore; X1 is a crane over three rack rows with the fence and lake above; X2 to X4 have racks, a tent, bunting and the town behind; H2 and R1 are on the grey road with barriers and a tent; R2 and R3 are on the coral chute with barriers, a TRISCRIPT panel, tents and the bleacher crowd; F1 to F3 are at the venue's FINISH arch with tape, bunting and tents; B1 and B2 are on the bench in dusk light with the town behind. No console errors. Hand-to-cord contacts still read 2.8 cm (W2) and 1.2 cm (W4).
>
> *Odd or not verified in v6:* R1 has a round tree cut by the right edge. P4 f400 still has a small gold shape behind Mara's cap (not identified; it may be the film's own buoy). R1 is on grey road, not the coral track. The first save of v6 came out with H1 at its old spot although the source was already changed (cause not found; a stale cached file is suspected); it was rendered again and the saved file was checked. The venue changed after its look frame was approved (lower arch, smaller flags, five rack rows, shoreline moved back, matte water), so `render/venue-look-frame-v1.png` no longer matches it. Motion, timing, camera moves, cast shadows, `render.mjs` and `qc/run-qc.mjs` are not verified. The earlier strips and the v4 sheet show the old backgrounds.
>
> **Look pass, 2026-12-23 (later session): the X-sequence test's light and camera work applied to the whole film.** At the user's request. Review set: [`shot-stills-contact-v4.png`](shot-stills-contact-v4.png), the same 32 frames as v1. v4 is the approved v3 sheet with one tile, P2 f208, re-rendered after the lens arm was removed; the other 31 tiles are copied from v3 unchanged, and v3 is in the archive folder. The user approved v4 on 2026-12-23. **The user approved the v3 stills on 2026-12-23.** v2 (the look pass before the bike swap, which the user saw) is in the archive folder. v1 (`shot-stills-contact-v1.png`, `shot-stills-v1/`) is the flat-lit version from the session below and is kept for comparison. This pass was committed on 2026-12-23; no render exists.
>
> *What changed.* A new file, [`gate3-look.js`](gate3-look.js), holds (1) five light setups, one per chapter: teal dawn for the swim (H1, P1–P4), early morning for the wetsuit shots (W1–W4), gold for transition (X1–X4, H2), coral for the run and finish (R, F) and dusk for the bonus scene (B1, B2), each with a warm key, a rim from the sun's side, a cool fill and its own sky gradient; (2) two hill layers and a tree line behind every set; (3) `SHOT_LOOK`, a per-shot table of camera position, target, lens, depth of field and one camera move. `gate3-film.js` reads all three. X3 now changes from dawn light to gold light at the match cut instead of dimming the exposure. Staging, action, timing, captions and titles are unchanged, and so is `shotlist-v1.json`.
>
> *What the v3 stills show (opened and checked):* cameras are lower and closer, with sky gradients and trees behind every shot. H1, P2, P3 sit at the waterline; P1 and P4 are wide over the water with a far shore; W1 and W3 are low on grass; W2 and W4 are seen from the front; X2 to X4 are low three-quarter views over the racks; R1 to R3 and F2 are low beside the track with the crowd and trees behind; F1 and F3 look up through the arch; B1 and B2 are in dusk light. X3 and F1 were reframed after the first pass because Mara (X3) and the GO MARA sign (F1) were cut by the frame edge; both are whole now.
>
> *Bike swap, same day, at the user's request.* The stick-figure bikes are gone. `gate3-film.js` now loads the approved road bike (`animations/cycling/bikes.js`) with the shared ink outline, at 0.82 scale: racked across bars in rows behind Mara's aisle (X1: five rows of 24, 120 bikes; X2 to X4: three rows of 24), and as Mara's own bike in H2, X4 and R1. The ROW D and MOUNT LINE signs stand on posts, and MOUNT LINE moved above the racks so it is whole in frame. Checked in the v3 stills: X1 shows the rows from the crane with Mara in front; X2 to X4 show real bikes behind her at hip height; her own bike stands beside her in H2, X4 and R1, partly cut by the right frame edge in H2 and R1. Not verified: the bike's wheels do not turn and nothing holds it while it moves in X4; page load time with about 340 bike copies; any motion.
>
> *Motion check as frame strips, 2026-12-23, after the v3 approval.* This machine cannot encode video, so ten shots were rendered frame by frame in the browser and eight evenly spaced frames of each were saved: [`motion-check-strips-v1-a.png`](motion-check-strips-v1-a.png) (P2, P4, W1, W2, W4) and [`motion-check-strips-v1-b.png`](motion-check-strips-v1-b.png) (X3, X4, R2, F3, B2). These are stills in sequence, not clips: timing, smoothness and the camera moves are still **not verified**, and the user has not reviewed them. What they show: P2 the arm crosses the top of frame once and is gone; P4 a wide view, then a cut to the close travelling view; W1 Mara stands for under half a second, then lies on her back for the rest of the shot with little change; W2 she turns through a full spin; W4 the suit peels off her torso by about a third of the way in; X3 dawn light for the first half, gold for the second, and Mara ends in front of the ROW D sign, covering part of it; X4 she runs with the bike beside her (no buckle or lifting action); R2 brick shards scatter on the ground and her pose changes at each word; B2 starts close on the phone and pulls back, and Kai rises as a rigid body. In F3 Kai's hug was almost out of frame, so the F3 camera was moved (now `[6.9,.6,1.2]` looking at `[2.3,1.35,-.15]`, 40 degree lens); four frames checked in the browser show Kai arriving with the towel and the tape gone by f1420. That changes the approved F3 still slightly, and the F3 row in strip b predates it.
>
> *P2 lens arm removed, 2026-12-23, at the user's request.* The other swimmer's arm that crossed the lens on the word "Arms" was a plain tapered rod. It was first re-placed for the waterline camera, then the user asked for it to be removed instead. Both its setup and its per-frame code are gone from `gate3-film.js`. Checked in the browser on frames 202, 208, 214, 227 and 245: no arm crosses the frame, Mara swims at the waterline with the pack small behind her, the "arms. feet." and "cold water." captions show, and the console has no errors. These frames were looked at but not saved. The P2 f208 tile was re-rendered into `shot-stills-contact-v4.png` (opened and checked: Mara at the waterline, pack behind, "arms. feet." caption, no arm); P2 f227 rendered identical to its v3 tile, so it was left. The P2 row of strip a still shows the old arm. The shot list's "arm across lens" action is therefore not built, and neither are the foot splash and shiver. The small pack swimmers behind Mara (`addSwimPack`) are unchanged.
>
> *Odd or not verified:* Mara's skin is a strong orange-red in the gold and coral light. The far-shore trees meet the water with no bank. Kai is not visible in W1 to W3 (he was in v1's W2); not investigated. B1 and B2 are darker than the rest. The transition shots keep their four-shot staging; the user chose not to replace them with the twelve-beat version in `x-test/` for now. Camera moves and the X3 light change were seen only as stills at one or two frames; no motion was checked. Hand-to-cord contacts read 2.8 cm (W2) and 1.2 cm (W4), as designed. `render.mjs` and `qc/run-qc.mjs` were not run, and the QC brightness and saturation targets do not fit this look.
>
> **Questions:** Should the W1 fall be re-posed or its camera raised (from the low camera it reads as a heap)?
>
> **Pick-up note for the next agent, 2026-12-23 (main film, stage 4: shot stills waiting for the user's approval):**
>
> *Where it stands.* The full-film stills were reviewed and the faults found were fixed in `gate3-film.js`. The review set is saved: [`shot-stills-contact-v1.png`](shot-stills-contact-v1.png) (32 stills: every shot's midpoint plus a second still for shots whose action changes) and the full-size frames in `shot-stills-v1/`. The user has **not** approved them yet. No render exists beyond `first-tri-v3.mp4`.
>
> *Fixed in source this session (each checked as a still):*
> - Wetsuit edge rings floated in the air in W1 and W4: they were placed before the body was tipped over or the arm was solved. They are now placed afterwards, and a sleeve that is fully off shows no cuff ring.
> - Dark blotch on the wetsuit hip (W2, W4): the teal side panel stopped at 0.23 from the centre line and the hips are 0.231 wide. That limit now applies to the arms only.
> - W2 and W4 water: Mara ran waist-deep. The water stays (the lines are "getting out" and "unzip while you're still running") but is now ankle-deep (`SHALLOWS_Y`, 0.15). **This is the assistant's choice on the open question; the user still has to confirm it.**
> - The 300 reeds under the water plane are removed (they showed through the water as hatching), and foreground grass blades no longer grow out of open water or the run track.
> - Kai floated about 0.23 above the ground in W1 to W3 (wrong height for his 0.62 scale).
> - P2 pack arm: now a tapered arm with a hand that makes one stroke across the lens on "Arms" and goes under; it no longer hangs in the sky for the rest of the shot.
> - P4 close view: Mara had swum out of frame and the bubbles rose above the surface into the air. The camera now travels with her and bubbles stop at the surface.
> - Keyword titles: "the" was drawn twice ("the the panic", "the winning"); gold and cream words were unreadable on the sky; "the bike maze" ran into the counter pill. Now one line, ink outline, 720 px wide. Number-card titles are 520 px wide for the same reason.
> - Helmet strap (H2, X4, R1) moved onto the head surface using the path measured in the X-sequence test; it is visible now.
> - B1 and B2: Mara's thighs passed through the bench. She sits 0.10 higher with level thighs.
> - Finish arch raised 0.40 so her raised hands no longer look as if they hold the beam (F3). In F1 the beam is now out of the top of frame.
> - F1 "GO MARA!" sign was half behind Mara and cut by the frame edge, with no support. It is smaller, whole, and on a pole.
> - The sun is a sphere, so it no longer looks egg-shaped from side-on cameras.
> - `render.mjs` and `qc/run-qc.mjs` find FFmpeg from `FFMPEG_PATH`, then `~/.local/bin/ffmpeg.exe`, then `ffmpeg` on PATH. Syntax-checked only; neither script was run.
>
> *What each still shows (opened and checked):*
> - H1 f10, f43: hook title over Mara swimming at the surface, yellow cap, one arm pulling under water. Her body lies on top of the water more than in it.
> - H2: helmet on, strap visible, running past a simple bike on bare grass.
> - P1: number card "1 THE SWIM START", pack of swimmers behind Mara.
> - P2 f208, f227: the arm crosses in front of Mara and dips under; by "cold water" it is gone. No foot splash and no shiver (both in the shot list, neither built).
> - P3: close on Mara, goggles, "the panic".
> - P4 f356, f400: wide swim, then the close travelling view with BREATHE OUT. The close view is above the water, not the underwater view the shot list names.
> - W1 f422, f460: standing with the suit on her legs, then on her back with legs in the air. Kai is not in frame.
> - W2: full wetsuit, back to camera, hand at the zip cord, ankle-deep; Kai running behind.
> - W3: standing in the full wetsuit on grass. Kai is not in frame.
> - W4 f615, f644: suit on, then peeled to the waist, running in the shallows.
> - X1: Mara runs past rows of racked bikes; "3". A small dark ellipse sits on the horizon line (not investigated).
> - X2: Mara between rack rows, "the bike maze".
> - X3 f860, f881: ROW D sign, coral towel on the ground; the dawn half is only slightly dimmer.
> - X4: helmet and strap on, running beside the bike, HELMET FIRST.
> - R1: helmet on, bike behind, crowd, "4".
> - R2 f1128, f1149, f1170: heavy (brick tiles on the shins), wobbly, wrong (turned toward camera).
> - R3: short steps, pill.
> - F1: arms up, tape ahead, sign and pole on the right.
> - F2: side-on run past kids; the nearest kid overlaps a gold marker board and the group reads as cluttered. Hands do not meet (kids are 1.75 m away).
> - F3 f1408, f1425: arms up under the arch, eyes closed; then tape split and Kai entering with the towel, "winning".
> - B1: Mara on the bench with the phone, Kai flat on the ground, "6?".
> - B2 f1518, f1565: phone close-up; then Kai standing with a facepalm and the end title.
>
> *Measured:* W2 hand-to-cord 28.0 mm and W4 12.0 mm on the frames rendered (the targets). F3 wrists 2.11 m, beam underside 2.675 m.
>
> *Not verified:* motion and timing of every shot (stills only); `render.mjs` and `qc/run-qc.mjs` on this source; the QC brightness and saturation targets (still tuned to the old dark output); captions and titles in Poppins and Fredoka (this machine draws the fallback font, and the render machine may too); the shoulder slashes, which lie sideways with arms overhead (F1, F3).
>
> *Next steps, in order:* get the user's approval of the stills and of the shallow water; fix anything they mark and re-still only those shots; then on a machine with FFmpeg, from `multisport-short/`: `npm install`, `node videos/004-five-things-first-triathlon-65s/render.mjs --smoke --version=v4`, look at the smoke probes, `node videos/004-five-things-first-triathlon-65s/render.mjs --version=v4`, then `node videos/004-five-things-first-triathlon-65s/qc/run-qc.mjs --version=v4`. Open the contact sheets before reporting. The first run downloads Chrome for Testing.
>
> *How to look at stills on a machine without `node_modules`.* Serve `multisport-short/` with any static server, redirecting `/node_modules/three/*` to `https://cdn.jsdelivr.net/npm/three@0.187.0/*`. Open `/videos/004-five-things-first-triathlon-65s/gate3-film.html`; the WebGL canvas is hidden by design. `window.renderGate3Frame(frame)` draws a frame and returns a JPEG data URL with captions and overlays.
>
> **Note:** the X-sequence pick-up note further down is a separate thread and is still current.
>
> ---
>

> **Correction, 2026-12-22:** No v4 render exists in this package; statements below that v4 is rendering are out of date. `first-tri-v3.mp4` is the latest render. V1, v2, the picture-only renders and the former `shorts/02-first-tri/` package were moved to `../video-generation-archive/` beside the repository; the audio source scripts and voice lines now live in this package.
>
> **Source changes since v3, not yet rendered:** `gate3-film.js` now adds the missing `OutputPass` (the cause of the dark v1–v3 picture) and drops the per-shot canvas grade; fixes the duplicate ground/sky, grass colour and track; runs the cycle in X1, X3 and X4; moves captions to the lower third; and restages H1, P3, F1–F3 and B1/B2 (finish arch now spans the track at `FINISH_X`, Mara sits on a bench, medal worn on the chest). Checked only as browser stills; the `look.brightness-saturation` QC targets were tuned to the old output and need re-deriving.
>
> **Also not yet rendered:** the film now imports the shared runtime `render/runtime.js` instead of Video 003's look-development file, and Mara and Kai wear the project default suit (`white-ink-gradient`) instead of the Video 003 teal and coral. The suit is set near the top of `gate3-film.js`. The user approved the suit change from browser stills on 2026-12-22. Captions are now drawn by the shared `render/captions.js`, with the same look as before.
>
> **Default suit changed, 2026-12-23:** the project default is now the TriScript uniform (`triscript-uniform`); the `white-ink-gradient` preset named above was removed at the user's request. `gate3-film.js` and the X-sequence test take the default, so they now draw the new suit. `x-test/look-frame-t6-v2.png` shows the old suit; the shot stills in `x-test/shot-stills-contact-v1.png` show the new one. The new suit was checked only on `characters/wardrobe/default-suit-check.html` (stills in `characters/wardrobe/review-candidates/default-suit-check-v2-*.png`). Shoulder slashes, chest wordmark and sleeve mark now sit straight when standing; the slashes still bend when an arm swings or lifts. Not verified: swim and bike poses, the wetsuit shell over it, and any film shot.
>
> **Shoulders changed, 2026-12-23:** the shared runtime now gives Mara and Kai collarbones, tighter shoulder skin and shoulders 0.04 wider on each side (`characters/shoulders.js`; see `PROJECT-STATE.md`). `gate3-film.js` and the X-sequence test take this automatically, and `makeWetsuit` in `gate3-film.js` now counts the collarbone as torso. No shot of this video has been re-stilled with the new shoulders: every existing still, look frame and export shows the old ones, and the wetsuit shell over the new shoulders is not verified. Re-still the shots before any further approval.
>
> **Pick-up note for the next agent, 2026-12-23 (X-sequence direction test):**
>
> *Where it stands.* The user approved the shot list, look frame v2 and the shot stills (`x-test/shot-stills-contact-v1.png`) on 2026-12-23. The next stage is stage 5, the motion check. No motion code is written: `x-test/x-test.js` still builds one fixed still per beat. The test was committed on 2026-12-23. The proposed direction in `PROJECT-DIRECTION.md` stays "proposed" until the user has seen it move.
>
> *What the motion check must show* (from the shot list): the six travelling transitions (T1→T2, T2→T3, T5→T6, T9→T10, T10→T11, T11→T12), the T3→T4 look-alike cut, the T8→T9 dawn-to-race match cut, and that each beat's action reads in its time. Beat frames at 24 fps: T1 678–715, T2 715–739, T3 739–751, T4 751–763, T5 763–800, T6 800–851, T7 851–866, T8 866–878, T9 878–911, T10 911–939, T11 939–966, T12 966–989.
>
> *Plan that was about to be built (not started, not approved in detail):*
> 1. Give each beat an `act(u)` function (u from 0 to 1 across the beat, with u = 0.5 reproducing the approved still) and a small camera move around the approved camera. Standing characters need their bones reset to rest before each re-pose, because `reach`, `rotateWorld` and `aimHand` are incremental.
> 2. Actions: runners advance with `R.applyApprovedRunPose(model, phase)` (it is safe to call every frame; its cycle is 120/172 s and its speed is about 2.43 m/s, so move the root by that speed to avoid foot slide); T5 head turn along the row; T6 three head turns for "Where… is… mine?"; T7 hands lower the towel; T8 arm rises to point; T10 hands close on the strap; T11 hand lowers to the bar; T12 the bike moves with Mara and the saddle reach is solved each frame.
> 3. Travelling transitions as whips inside each beat's own scene: over the last 4 frames the outgoing camera accelerates in one direction, and over the first 4 frames the incoming camera decelerates in the same screen direction (T5→T6 as a fast pull-back). The runtime has no motion-blur pass; the plan was to render about 6 sub-frame samples for those frames and average them, which is sampling the scene, not a canvas filter.
> 4. Output: low-resolution clips of the sequence with narration (`audio/first-tri-mix-v2.m4a` from 28.25 s; its alignment to these frames is not verified), plus a frame-strip sheet of each transition to open and describe. On a machine with Node and FFmpeg, drive the page per frame as `render.mjs` does. On this machine there is neither; the only route is the browser (frame strips, or `MediaRecorder`, untested).
> 5. Captions in the motion check should follow the shot list's one-to-three-word splits (the stills show one caption per beat) and use `render/captions.js` with the pop.
> 6. Then show the user, get approval, and only after that decide with the user whether this direction replaces X1–X4 in `shotlist-v1.json` / `gate3-film.js` and becomes the default in `PROJECT-DIRECTION.md`.
>
> *Open items the user has not decided:* whether T11, T7 and T2 (the weakest stills) need more work; whether to fix the film's buried helmet strap (below); the caption weight for this direction (the test uses 800 weight, 104 px, 22 px outline as an override).
>
> *Watch out for:* another session edits `characters/wardrobe/wardrobe.js` at the same time; the page can fail briefly while that file is mid-edit, and the suit's look may change between renders. Port 4173 may be held by that session's server; this test used a temporary server on 4188 (stopped) that redirected `/node_modules/three/` to three 0.187.0 on jsDelivr and accepted `POST /__save/<name>.png`. That server script was in a temporary folder and is not in the repository.
>
> **Direction test, 2026-12-23:** [`x-sequence-test-shotlist-v1.md`](x-sequence-test-shotlist-v1.md) restages X1–X4 as twelve beats (T1–T12) to try the proposed travelling-camera direction in `PROJECT-DIRECTION.md`. The user approved the shot list and then look frame v2 ([`x-test/look-frame-t6-v2.png`](x-test/look-frame-t6-v2.png)) on 2026-12-23. Look frame v1 is in the archive folder. Stage 4, shot stills, was approved by the user the same day: [`x-test/shot-stills-contact-v1.png`](x-test/shot-stills-contact-v1.png), one still per beat, made by `x-test/x-test.html` and `x-test/x-test.js` on the shared runtime. Nothing is rendered as video, no motion exists, and `shotlist-v1.json` and `gate3-film.js` are unchanged.
>
> **Shot stills v1, what is in each (opened and checked 2026-12-23):**
> - T1 "Transition.": Mara runs toward camera under the green TRANSITION banner; number card "3 TRANSITION" top left; a racked wheel in the bottom-left corner. The word "transition" appears three times (card, banner, caption).
> - T2 "of bikes": steep top-down view; three rack rows cross the frame as bands with coral aisles between; Mara is small in the centre aisle. Bikes are thin dark shapes from above. The 3/5 pill sits over the top row.
> - T3 "that all" and T4 "look like": the same low three-quarter view of a racked bike's bars, coral hoods and teal front wheel, in two different rows. In T4 Mara runs past behind the bike; her head and torso show above the bars, not only her legs as the shot list said.
> - T5 "yours.": close-up of Mara's worried face, mouth open, Kai out of focus at the right edge. A dark rack bar crosses the very top and a large coral flag hangs top right.
> - T6 "mine?": the approved look-frame staging (hands on head, Kai calm at his bike, racks on both lower edges), now in the TriScript suit, so it no longer matches `look-frame-t6-v2.png` exactly.
> - T7 "Pick a": dawn light; Mara in a deep squat lays the coral towel beside her front wheel; rows of bikes behind. High three-quarter view, not the straight top-down the shot list asked for (from above her head hid her hands). The pose reads closer to crawling than squatting.
> - T8 "landmark": dawn; low angle on the ROW D sign with Mara below it, smiling up and pointing; her pointing arm leaves the left edge of the frame.
> - T9 "for your row.": the same camera position in race light with a wider lens; Mara runs in grinning, the ROW D sign beside her head, her bike below. Her head covers part of the banner; the towel is not in frame.
> - T10 "your helmet": close-up, teal helmet on, both hands under the chin at the strap; ink strap and buckle visible across her cheeks. The buckle sits just under her mouth.
> - T11 "touch": her forearm comes down from the top of frame toward the coral brake hood. Her leg fills the left edge and the hand reads as a rounded stump. This is the weakest still.
> - T12 "the bike.": Mara, helmet on, runs beside her bike past the racks toward camera. Her hand on the saddle is hidden behind her body.
>
> **Measured contacts:** T5/T6 Kai's bar-end wrist misses by 5.45 cm, other wrists 0; T7 both wrists stop 10.6 cm short of the towel corners (out of reach in this squat); T8 pointing arm 0.8 cm; T10, T11, T12 wrists 0. T1, T2, T3, T4 and T9 have no contact targets.
>
> **Changes made for the stills:** the set's ROW C and ROW D signs were raised from 2.35 m to 2.95 m so they clear head height (a small change to the far background of the approved T6 frame). Captions are drawn by the shared `render/captions.js` with this test's heavier style passed as an override (800 weight, 104 px, 22 px outline). The test page draws its own helmet strap 1 cm outside the head surface.
>
> **Found while building, not fixed:** a ray cast against Mara's head shows the strap path used by `addHelmetStrap` in `gate3-film.js` (shots H2, X4, R1) lies 2 to 5 cm inside the head surface, so the buckled strap is probably invisible in the film. Not checked in a film frame.
>
> **Limits and not verified:** one still per beat only; no second still for beats whose action changes (T1, T6, T9, T12). Motion, the six travelling transitions, the T3 to T4 and T8 to T9 cuts, and timing are not built. The runtime has no motion-blur pass. T5 has no foreground handlebars and no eye darts (the face has no eye controls). Poppins and Fredoka were not installed, so captions and the number card use the fallback font. Mara's skin is a strong orange under the warm key and the suit shows crease lines on the chest. `render.mjs` and `qc/run-qc.mjs` were not run.
>
> **Viewing the test page:** serve `multisport-short/` and open `/videos/004-five-things-first-triathlon-65s/x-test/x-test.html?beat=T6` (any of T1 to T12). In the console, `xTest.sheet()` builds the contact sheet. The page needs three 0.187 at `/node_modules/three/`; on 2026-12-23 this machine had no install, so a temporary local server redirected that path to the jsDelivr copy of three 0.187.0. Port 4173 was in use by another session's server, so the temporary server ran on 4188; it has been stopped.

**Questions:** Should T11, T7 and T2 (the weakest approved stills) get more work before or during the motion check? Should the film's helmet strap be moved onto the head surface?

**Current gate:** stage 4, shot stills awaiting approval (see the note at the top). No v4 render exists; the v4 statements below are out of date. The approved shot map is 1,570 frames at 24 fps (65.417 s), with 22 shots. The full render is in the numbered `videos/004-...` package; the legacy `shorts/02-first-tri/` files remain preserved.

## Full render outputs (stage 7)

- Current full film: `first-tri-v4.mp4` — rendering; QC has not run
- Current 1 fps, shot-start and 2 fps contact sheets — pending v4 render completion
- Current QC report and W2/W4 contact metrics — pending v4 render completion
- Completed v1, v2 and v3 renders and their versioned reports remain in this package for traceability

The v4 48-frame renderer preflight completed without browser or encoder errors. Its representative frames show the centered X1 pass, the seated phone shot, and Kai's facepalm. The full v4 render is running. The revised audio mix mutes frames 1417–1429 (0.5 seconds) before the B1 `6?` card.

V1 was rendered and retained for review. Its contact sheet showed the transition overhead obscured Mara, the zip was hidden from the W2/W4 camera, and the finish tape did not visibly break. V2 added the rear zip angle and split finish tape. V3 added shot-specific grading and a lower X1 camera; its QC report has 22 passes, 1 failed look check, 10 pending checks and 2 not applicable checks. V3 measured H1 at 0.46 luminance / 0.57 saturation; P1 0.49/0.54, P2 0.48/0.54, P4 0.49/0.54, W2 0.48/0.54, W4 0.49/0.54, and X3 0.47/0.47. The v4 grade tightens these values, and its caption is raised above Mara in X1. V4 also stages Mara sitting with the phone in hand and Kai's facepalm.

## Timing from the earlier shot list (stage 3, superseded)

The exact narration and word order are unchanged. Speech rate uses measured generated line duration; the hook is allowed up to 3.2 words/s. All between-line gaps are at least six frames; number-card lines have eight frames before the spoken number. The user-approved 65.417-second extension is within the 68-second ceiling.

| Line | Start frame | End frame | Words/s |
| --- | ---: | ---: | ---: |
| H1 | 0 | 81 | 2.963 |
| H2 | 87 | 148 | 2.772 |
| S1 | 156 | 246 | 2.685 |
| S2 | 252 | 288 | 2.712 |
| S3 | 294 | 418 | 2.718 |
| W1 | 426 | 497 | 2.735 |
| W2 | 503 | 556 | 2.759 |
| W3-W4 | 562 | 678 | 2.604 |
| X1 | 686 | 785 | 2.667 |
| X2 | 800 | 845 | 2.703 |
| X3 | 851 | 905 | 2.667 |
| X4 | 911 | 989 | 2.791 |
| R1 | 997 | 1111 | 2.751 |
| R2 | 1123 | 1177 | 2.449 |
| R3 | 1187 | 1240 | 2.727 |
| F1 | 1248 | 1303 | 2.637 |
| F2 | 1309 | 1380 | 2.735 |
| F3 | 1386 | 1431 | 2.667 |
| B1 | 1437 | 1456 | 2.581 |
| B2 | 1467 | 1570 | 2.573 |

## Shot ranges: old versus current

Ranges use `[start, end)`; end frame is exclusive. The new ranges are the source of truth in `shotlist-v1.json`.

| Shot | Old frames | Current frames |
| --- | ---: | ---: |
| H1 | 0–60 | 0–87 |
| H2 | 60–120 | 87–148 |
| P1 | 120–168 | 148–202 |
| P2 | 168–240 | 202–252 |
| P3 | 240–300 | 252–294 |
| P4 | 300–384 | 294–418 |
| W1 | 384–444 | 418–503 |
| W2 | 444–516 | 503–562 |
| W3 | 516–588 | 562–610 |
| W4 | 588–648 | 610–678 |
| X1 | 648–720 | 678–788 |
| X2 | 720–792 | 788–851 |
| X3 | 792–852 | 851–911 |
| X4 | 852–912 | 911–989 |
| R1 | 912–984 | 989–1111 |
| R2 | 984–1056 | 1111–1187 |
| R3 | 1056–1176 | 1187–1240 |
| F1 | 1176–1248 | 1240–1309 |
| F2 | 1248–1320 | 1309–1386 |
| F3 | 1320–1392 | 1386–1431 |
| B1 | 1392–1464 | 1431–1467 |
| B2 | 1464–1536 | 1467–1570 |

## Look, stills and motion evidence (stages 4 to 6)

- The v6 look and QC baseline remains the test baseline; the swim crowd review v8 is the current swim recovery wrist update.
- The film's swim uses the shared 48-frame cycle, with its recovery hand aligned to the forearm on entry.
- W1 uses suit coverage torso 0, arms 0, left leg 0.4 and right leg 1. W4 peels torso/arm coverage over 30 frames while keeping both legs covered.
- W2 targets a 28 mm zip-cord miss; W4 targets a 12 mm grip. The final render records world-space hand-to-cord distance every frame.
- R2 uses the 26-piece gravity release and the original Heavy/Wobbly/Wrong voice starts. F3 uses the half-speed run phase.
- `characters/seamless-mara.glb` and its generator are unchanged. New shot-specific files are package-local.

## Full render QC and visual review (stage 7)

V4 QC is pending. V3's full-resolution file and labelled contact sheets are preserved. Its failed check is the per-shot brightness/saturation range; v4 measures every decoded frame at 270×480 with Rec.709 sRGB luminance and HSV saturation. V3's B1 card-stop window included sound energy, so v4 mutes the complete 12-frame lead-in before the card wipe.

The current QC script records metadata, shot/narration timing, number-card timing, gag source signatures, zip distance, look values, loudness, the R2 music stops, the B1 card stop and contact-sheet dimensions. Full body-interpenetration, planned-contact, swim-waterline, depth-void, VAD and music-stem checks remain unmeasured until a suitable mask/depth/audio-stem pass exists. Complete v4 visual notes and final check counts will be added after the render finishes.

