# Short #2 — Gate 3 status handoff

> **Correction, 2026-12-22:** No v4 render exists in this package; statements below that v4 is rendering are out of date. `first-tri-v3.mp4` is the latest render. V1, v2, the picture-only renders and the former `shorts/02-first-tri/` package were moved to `../video-generation-archive/` beside the repository; the audio source scripts and voice lines now live in this package.
>
> **Source changes since v3, not yet rendered:** `gate3-film.js` now adds the missing `OutputPass` (the cause of the dark v1–v3 picture) and drops the per-shot canvas grade; fixes the duplicate ground/sky, grass colour and track; runs the cycle in X1, X3 and X4; moves captions to the lower third; and restages H1, P3, F1–F3 and B1/B2 (finish arch now spans the track at `FINISH_X`, Mara sits on a bench, medal worn on the chest). Checked only as browser stills; the `look.brightness-saturation` QC targets were tuned to the old output and need re-deriving.
>
> **Also not yet rendered:** the film now imports the shared runtime `render/runtime.js` instead of Video 003's look-development file, and Mara and Kai wear the project default suit (`white-ink-gradient`) instead of the Video 003 teal and coral. The suit is set near the top of `gate3-film.js`. The user approved the suit change from browser stills on 2026-12-22. Captions are now drawn by the shared `render/captions.js`, with the same look as before.
>
> **Default suit changed, 2026-12-23:** the project default is now the TriScript uniform (`triscript-uniform`); the `white-ink-gradient` preset named above was removed at the user's request. `gate3-film.js` and the X-sequence test take the default, so they now draw the new suit. No still or look frame in this package has been re-made in it: `x-test/look-frame-t6-v1.png` and `-v2.png` show the old suit. The new suit was checked only on `characters/wardrobe/default-suit-check.html` (stills in `characters/wardrobe/review-candidates/default-suit-check-v1-*.png`). Known defects: the shoulder slashes fan out when the arms hang, the chest wordmark bends, the left-sleeve mark does not show. Not verified: swim and bike poses, the wetsuit shell over it, and any film shot.
>
> **Direction test, 2026-12-23:** [`x-sequence-test-shotlist-v1.md`](x-sequence-test-shotlist-v1.md) restages X1–X4 as twelve beats to try the proposed travelling-camera direction in `PROJECT-DIRECTION.md`. The user approved the shot list on 2026-12-23. The current look frame for beat T6 is [`x-test/look-frame-t6-v2.png`](x-test/look-frame-t6-v2.png) (v1, the neutral-light version the user reviewed, is beside it), built by `x-test/x-test.html` and `x-test/x-test.js` on the shared runtime. It awaits the user's review and is not approved. No other beat is built, nothing is rendered as video, and `shotlist-v1.json` and `gate3-film.js` are unchanged.
>
> **Look frame, what is in it:** Mara stands in the aisle with her hands on her head and a worried open mouth; Kai, in a coral helmet, holds his bike's bars behind her at the right; racked bikes frame both lower edges; a TRANSITION banner, ROW C and ROW D signs, trees, a pale sun and clouds are behind; the `3/5` counter and the caption `mine?` are drawn in the new heavier style.
>
> **Changed for v2 (2026-12-23, at the user's request):** the scene now has a warm low key, a golden rim light, a cool fill and its own gold-to-teal sky gradient, all set inside `x-test/x-test.js`; the shared runtime's backdrop is untouched. The bike ink rim now draws: `characters/outlines.js` was fixed so the bike outline shader uses the raw `normal` attribute on plain meshes (it failed to compile before with `objectNormal` undeclared). Character outlines use the same shader text as before. Videos 003 and 004 do not call the bike outline. Video 001's bike frame (t = 14 s) was rendered in the browser after the fix with no shader error and the bike looks the same as in its stored still; in that page Mara now wears a patchy white suit instead of the stored still's teal top, which was not investigated.
>
> **Look frame v2, known faults:** (1) Mara's skin reads as a strong saturated orange under the warm key, and the mid sky is cream more than gold. (2) Mara's torso shows a vertical crease and the suit's leg stripes have ragged edges; with her arms raised the torso can read as a back view. (3) Kai's far wrist is 5 cm from its bar target. (4) The caption font fell back from Poppins to Trebuchet MS on this machine. (5) Feet are out of frame; each character's lowest mesh point is placed at ground height numerically.
>
> **Viewing the test page:** serve `multisport-short/` and open `/videos/004-five-things-first-triathlon-65s/x-test/x-test.html`. It needs three 0.187 at `/node_modules/three/`; on 2026-12-23 there was no install, and a temporary local server redirected that path to a CDN. Camera and depth of field can be tried with URL parameters (`fov`, `cx`, `cy`, `cz`, `ty`, `tz`, `ap`, `cap`, `overlays=0`).

**Questions:** Does the user approve look frame v2? Should the torso crease and suit stripes be addressed before stills?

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

