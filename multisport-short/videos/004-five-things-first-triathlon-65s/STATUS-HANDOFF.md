# Short #2 — Gate 3 status handoff

> **Pick-up note for the next agent, 2026-12-23 (full-film stills review, main film, not the X-sequence test):**
>
> *What was done.* Rendered one still per shot (22 shots, midpoints) from the current `gate3-film.js` in a browser and looked at the contact sheet. The picture is light (the `OutputPass` fix shows), the suit is TriScript, captions sit in the lower third. Looked at P2 and W2 at full size. Nothing was saved to disk and no render script ran. The user has not approved these stills.
>
> *P2 arm fixed in source (not committed).* The pole in P2 was the pack swimmer's arm. `gate3-film.js` assigned `packArm.rotation.z` each frame, which overwrote the orientation the rod helper had set and stood it upright. The film now saves the rod's orientation as `ctx.packArmBase` and adds the sway on top (about lines 276 and 379). Checked as stills at frames 202 and 227: the arm lies roughly horizontal across the lens and tilts across the swimmer at frame 202 ("arms. feet."). **Not verified:** motion, timing against "Arms", and whether a flat-ended cylinder with no hand reads as an arm (it looks like a log; a hand or rounded end may be wanted). Only P2 was re-stilled after the edit.
>
> *W2 and W4 water: open decision for the user.* The water is deliberate staging (line 253 gives W2 and W4 a water plane at y 0.68, opacity 0.92; W1 and W3 get grass). `shotlist-v1.json` says nothing about water for W2. The user was asked whether to keep the water or move both shots to the beach like W1 and W3; no answer yet. The 300 grass blades visible through the water come from `addBeach` lines 54 to 57, placed under the plane and behind the characters; intent unknown. Also seen, not investigated: a dark smudge on Mara's wetsuit torso in W2.
>
> *Other things seen at thumbnail size only:* every other shot not re-checked in detail; shoulders and the wetsuit shell over the new shoulders still not verified.
>
> *How to look at stills on this machine (no `node_modules`, no FFmpeg).* Node v24.20.0 and npm 11.19.0 are installed at `C:\Program Files\nodejs\` but a session started before the install may not have them on PATH; use the full path. Serve `multisport-short/` with any static server, redirecting `/node_modules/three/*` to `https://cdn.jsdelivr.net/npm/three@0.187.0/*` (the page's import map points there). Open `/videos/004-five-things-first-triathlon-65s/gate3-film.html`; the WebGL canvas is hidden by design. `window.renderGate3Frame(frame)` draws a frame and returns a JPEG data URL with captions and overlays. `window.captureGate3Shot(frame, index)` only copies the last drawn frame into the contact sheet, so call `renderGate3Frame(frame)` first, then read `window.gate3ShotContact()`. Shot midpoints are in `shotlist-v1.json` (start and end frame per shot). The temporary server script was in the session scratchpad and is not kept.
>
> *Still blocked for a motion preview or full render:* FFmpeg is not installed (`~/.local/bin/ffmpeg.exe` expected), `npm install` has not been run, and no script produces the mixed audio. The user chose "stills only" and has not approved installs.
>
> *Next steps, in order:* get the user's call on W2 and W4; decide on the P2 arm's look; re-still any shot changed; get stills approved before any render.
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
> *Where it stands.* The user approved the shot list, look frame v2 and the shot stills (`x-test/shot-stills-contact-v1.png`) on 2026-12-23. The next stage is stage 5, the motion check. No motion code is written: `x-test/x-test.js` still builds one fixed still per beat. Nothing from this test is committed (the user has not asked for a commit). The proposed direction in `PROJECT-DIRECTION.md` stays "proposed" until the user has seen it move.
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

**Current gate:** Gate 3 v4 full-film render is in progress. The approved shot map is 1,570 frames at 24 fps (65.417 s), with 22 shots. The full render is in the numbered `videos/004-...` package; the legacy `shorts/02-first-tri/` files remain preserved.

## Gate 3 outputs

- Current full film: `first-tri-v4.mp4` — rendering; QC has not run
- Current 1 fps, shot-start and 2 fps contact sheets — pending v4 render completion
- Current QC report and W2/W4 contact metrics — pending v4 render completion
- Completed v1, v2 and v3 renders and their versioned reports remain in this package for traceability

The v4 48-frame renderer preflight completed without browser or encoder errors. Its representative frames show the centered X1 pass, the seated phone shot, and Kai's facepalm. The full v4 render is running. The revised audio mix mutes frames 1417–1429 (0.5 seconds) before the B1 `6?` card.

V1 was rendered and retained for review. Its contact sheet showed the transition overhead obscured Mara, the zip was hidden from the W2/W4 camera, and the finish tape did not visibly break. V2 added the rear zip angle and split finish tape. V3 added shot-specific grading and a lower X1 camera; its QC report has 22 passes, 1 failed look check, 10 pending checks and 2 not applicable checks. V3 measured H1 at 0.46 luminance / 0.57 saturation; P1 0.49/0.54, P2 0.48/0.54, P4 0.49/0.54, W2 0.48/0.54, W4 0.49/0.54, and X3 0.47/0.47. The v4 grade tightens these values, and its caption is raised above Mara in X1. V4 also stages Mara sitting with the phone in hand and Kai's facepalm.

## Gate 1 timing carried forward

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

## Gate 2 source and evidence

- Gate 2 v6 remains the test baseline; the swim crowd review v8 is the current swim recovery wrist update.
- The Gate 3 swim uses the shared 48-frame cycle, with its recovery hand aligned to the forearm on entry.
- W1 uses suit coverage torso 0, arms 0, left leg 0.4 and right leg 1. W4 peels torso/arm coverage over 30 frames while keeping both legs covered.
- W2 targets a 28 mm zip-cord miss; W4 targets a 12 mm grip. The final render records world-space hand-to-cord distance every frame.
- R2 uses the Gate 2 26-piece gravity release and the original Heavy/Wobbly/Wrong voice starts. F3 uses the half-speed run phase.
- `characters/seamless-mara.glb` and its generator are unchanged. New shot-specific files are package-local.

## Gate 3 QC and visual review

V4 QC is pending. V3's full-resolution file and labelled contact sheets are preserved. Its failed check is the per-shot brightness/saturation range; v4 measures every decoded frame at 270×480 with Rec.709 sRGB luminance and HSV saturation. V3's B1 card-stop window included sound energy, so v4 mutes the complete 12-frame lead-in before the card wipe.

The current QC script records metadata, shot/narration timing, number-card timing, gag source signatures, zip distance, look values, loudness, the R2 music stops, the B1 card stop and contact-sheet dimensions. Full body-interpenetration, planned-contact, swim-waterline, depth-void, VAD and music-stem checks remain unmeasured until a suitable mask/depth/audio-stem pass exists. Complete v4 visual notes and final check counts will be added after the render finishes.

