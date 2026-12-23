# Multisport project state

Current state only. History is in Git; the previous long-form save-point log is in `../../video-generation-archive/PROJECT-STATE-2026-12-22.md`. Update this file at the end of each session and describe only outputs that exist.

Last updated: 2026-12-23.

## Shared lakeside venue (look frame v1 approved 2026-12-23; applied to Video 004, stills v6 approved 2026-12-23)

- **What it is (2026-12-23):** one connected race venue for every film to shoot inside, replacing the separate flat sets and the repeated hill-and-tree band. Code: `render/venue.js` (`buildVenue(scene)`), with a map of swim bay, beach, transition, road and finish chute along X, the lake behind all of it, a far-shore town and four hazy ridges. Look frame: [`render/venue-look-frame-v1.png`](render/venue-look-frame-v1.png), four views from `render/venue-look.html`. The user approved look frame v1 on 2026-12-23. That approves the look only; putting it into a film is a separate step and has not been asked for.
- **Applied to Video 004 (2026-12-23):** every shot sits in the venue; review set `videos/004-five-things-first-triathlon-65s/shot-stills-contact-v6.png` (v5 plus a round of fixes), approved by the user on 2026-12-23. Motion check is next. Details and the list of odd things are in that package's `STATUS-HANDOFF.md`. The light setups are now shared in `render/look.js`.
- **Not verified:** motion; page load time in a film; cast shadows; other light setups (only the morning light was tried, and it is copied into `venue-look.js`; the five setups in Video 004's `gate3-look.js` would need to move into `render/`); swim shots in the water (the look frame shows the swim exit, not a swimmer).

## Active work: Video 004, Five Things Before Your First Triathlon

- **Stage:** stage 4, shot stills, approved as v3 on 2026-12-23 (see the look-pass line below); stage 5, motion check, is next. The line that follows describes the earlier v1 set (see [`../WORKFLOW.md`](../WORKFLOW.md)). The review set is `videos/004-five-things-first-triathlon-65s/shot-stills-contact-v1.png` with full-size frames in `shot-stills-v1/`. The latest render is still `first-tri-v3.mp4` (dark, old staging). No v4 render exists.
- **Look pass (2026-12-23, later):** chapter lighting, sky gradients, background hills and trees, and a per-shot camera table were added in `videos/004-five-things-first-triathlon-65s/gate3-look.js`, carrying the X-sequence test's look into every shot. The stick-figure bikes were then replaced by the approved road bike on racks (X1–X4, H2, R1). The review set is `videos/004-five-things-first-triathlon-65s/shot-stills-contact-v4.png` (same 32 frames as v1; it is v3 with the P2 f208 tile re-rendered without the lens arm); the user approved v3 and then v4 on 2026-12-23. Staging and timing are unchanged. The user chose to keep the four-shot X1–X4 for now. Motion was looked at only as frame strips of ten shots (`motion-check-strips-v1-a.png`, `-b.png` in the package); real clips need a machine with Node and FFmpeg.
- **Source (2026-12-23):** [`gate3-film.js`](videos/004-five-things-first-triathlon-65s/gate3-film.js) had a full stills review and a batch of fixes: floating wetsuit rings, the wetsuit hip blotch, Kai floating, the P2 pack arm, the P4 close view, doubled and unreadable keyword titles, the helmet strap, the bench sit, the finish arch and sign, stray grass and reeds. The list is in the package's [`STATUS-HANDOFF.md`](videos/004-five-things-first-triathlon-65s/STATUS-HANDOFF.md).
- **Waiting on the user:** approval of the stills, and of W2 and W4 now being ankle-deep water instead of waist-deep.
- **Not verified:** motion and timing of every shot; `render.mjs` and `qc/run-qc.mjs` on this source (both now find FFmpeg from `FFMPEG_PATH`, `~/.local/bin/ffmpeg.exe` or PATH); the QC brightness and saturation targets, which were tuned to the old dark output.
- **Drift from project direction:** the Video 004 film's narration (older audio) runs at about 160 to 178 words per minute, below the 220 target, and the film is 65 seconds against the 45-second project default. Narration v3 (44.7 s) is the replacement.
- **Missing script:** nothing in the repository produces `audio/first-tri-mix-v1.m4a` or `-v2.m4a` from the pre-mix WAV. Both files are in the repository, so the render does not need it.
- **Next step:** after approval, on a machine with Node and FFmpeg, run the smoke render, then the v4 render and QC. Commands are in the package's `STATUS-HANDOFF.md`.

## Videos

| ID | Video | State | Current export |
| --- | --- | --- | --- |
| 001 | What Is a Triathlon? (45 s) | Original export, kept | `videos/001-what-is-a-triathlon-45s/what-is-a-triathlon-45s.mp4` |
| 002 | What Is a Triathlon? Directed (45 s) | Review export | `videos/002-what-is-a-triathlon-directed-45s/what-is-a-triathlon-directed-45s.mp4` |
| 003 | Life in Three Paces (32 s) | Complete; 14 of 14 acceptance checks passed | `videos/003-life-in-three-paces-32s/direction/life-in-three-paces-v6.mp4` |
| 004 | Five Things Before Your First Triathlon (65 s) | See above | `videos/004-five-things-first-triathlon-65s/first-tri-v3.mp4` |

Rebuilding 001 to 003 needs their render step first: the picture-only intermediates their finish and mix scripts read were archived.

## Approved shared assets

- **Character:** `characters/seamless-mara.glb`, the continuous weighted model, generated by `characters/seamless-athlete.mjs`. Default hair is near-black `#171411`. Do not change the mesh without approval.
- **Suits:** default is `triscript-uniform` (the TriScript uniform, drawn per pixel; set 2026-12-23, replacing the removed `white-ink-gradient`). Checked only as stills from `characters/wardrobe/default-suit-check.html`; no film shot has been re-stilled in it. Shoulder slashes, chest wordmark and sleeve mark are placed on an arms-down reference shape (2026-12-23), so they sit straight when standing; the slashes still bend when an arm swings or lifts, because chest skin follows the arm bone. Latest stills: `characters/wardrobe/review-candidates/default-suit-check-v2-*.png`. Other presets are in `characters/wardrobe/wardrobe.js`. The shared runtime applies the default; Video 003 opts out with `setDefaultSuit('baked')`.
- **Shoulders (2026-12-23):** the shared runtime now upgrades both film characters when it loads them (`characters/shoulders.js`): a collarbone on each side, the arm's hold on chest skin handed to the collarbone, and each shoulder joint 0.04 further out (Mara 0.38 to 0.46 across, Kai 0.42 to 0.50). The stored character files and the approved `seamless-mara.glb` are unchanged. The swim stroke and the finish-line arms lift the collarbone with a raised arm and solve the arm a second time; the run cycle now also turns the collarbone 3 degrees with the arm swing. The suit and the Video 004 wetsuit count the collarbone as torso. Checked as before and after stills from `characters/review-candidates/shoulder-upgrade-check-v1.html` (`characters/wardrobe/review-candidates/shoulder-upgrade-check-v1-*.png`): standing, running, finish-line arms, four points of the swim stroke, and the fitted time-trial bike for both athletes. The bike fit re-solved by itself: hand and pedal error 0, elbows and arm pads 0.04 further apart, cockpit 6 mm (Mara) and 9 mm (Kai) further back, torso 14 to 13.5 degrees. Known in the stills: a small outline-coloured triangle beside the neck with the arms straight overhead, and the shoulder slashes lie sideways in that pose. **Not verified:** any film shot, the wetsuit shell, the road-bike positions, motion between the checked points, and every Node audit (they load the stored files, which have the old shoulders, and Node is not installed on this machine). Approved Video 004 stills and look frames show the old shoulders. Review pages that load a character file directly, other than the suit check, still show the old shoulders. `?original-shoulders` on a page address renders the stored bodies for comparison.
- **Shared narration:** `narration/narration.mjs` with `narration/cli.mjs`. The project default is Kokoro `am_fenrir` with the delivery approved on 2026-12-24 from Video 004's narration v3: a 220 WPM speech target, silence trimmed, 0.1-second default line gaps, longer pauses only where a beat needs them, and emotion set per line (speed and punctuation) in the video's script file. Video 004's narration v3 (44.7 s) was made with it; its film, shot list and music still use the older `af_heart` timeline and mix, and are not yet retimed. Videos 001 to 003 keep their own generator scripts. The automatic pace-correction pass has not been run at the new target.
- **Shared scene runtime:** `render/runtime.js`. Film pages for Videos 003 and 004 import it. It loads the film characters `characters/mara-gate2-v5.glb` and `characters/kai-gate2-v5.glb` (moved from the Video 003 package; their generators stay there).
- **Shared on-screen text:** `render/text-style.js` holds every number for captions, the hook title, number cards, chips, keyword titles, pills and the end title; `render/text-graphics.js` and `render/captions.js` draw them (look from Video 004). Video 004 uses them, checked 2026-12-24 by drawing the text layer for 524 frames (every third) before and after the change: no pixel differs, and a one-pixel change in a control run was detected. Not verified: a full render with the 3D scene, and fonts (Poppins and Fredoka are used only if the machine has them). Videos 001 to 003 keep their own text and are not migrated.
- **Outline:** the shared ink outline for athletes and bikes is in `characters/outlines.js`.
- **Run:** `animations/running/corrected-run.js`. Cyclic phases are wrapped before sampling in `animations/shared/mara-static-rig.js`; `animations/running/verify-run-phase-wrap.mjs` checks it.
- **Swim:** `animations/swimming/swim-rig.js` and `swim-motion.js`. The user liked the catch and pull and asked for the same-side kick before catch and recovery; the timing was shifted. Further refinement is deferred.
- **Cycling:** three six-second clips (hoods, aero-hoods, TT) at 90 rpm in `animations/cycling/`. The road frame uses the Gate A joint table; keep it unless asked.

## Proposed, not approved

- A broader-shoulder Mara in `characters/review-candidates/`. The approved model stays in use until the user decides.
- A travelling-camera and insert-rhythm direction, recorded as `proposed_travelling_camera` in [`PROJECT-DIRECTION.md`](PROJECT-DIRECTION.md). Its test is a draft shot list restaging Video 004's X1–X4, [`x-sequence-test-shotlist-v1.md`](videos/004-five-things-first-triathlon-65s/x-sequence-test-shotlist-v1.md). The user approved that shot list on 2026-12-23; and the T6 look frame (`videos/004-five-things-first-triathlon-65s/x-test/look-frame-t6-v2.png`) the same day. The user also approved the shot stills (`videos/004-five-things-first-triathlon-65s/x-test/shot-stills-contact-v1.png`) that day. Next is the motion check; no motion is built. The pick-up note is at the top of the package's `STATUS-HANDOFF.md`.

## Known limits

- **Cycling fit:** the user accepted the appearance, but the numeric fit misses the hood elbow target, some aero forearm and upper-arm targets, knee flexion at top dead centre, and TT pad centre. Values are in `animations/cycling/gate-b.md` and `gate-b-tests.json`.
- **Skin and collision:** skin caps and full mesh collision checks are unverified for cycling and swimming. Do not describe the previews as validated biomechanics.
- **Video 003:** the reference stills requested in its brief were never supplied; written sections 1 to 8 were the working spec.
- **Video 004 run-to-run variation:** frames in the numbered-section shots (P1, W1, X1, R1, F1, B1) sometimes come out with different bytes from one page load to the next. Two loads compared pixel by pixel were identical, so the size of the difference is not measured and the cause is not found.

## Environment

- Renders need Node, Remotion's Chrome for Testing and FFmpeg at `~/.local/bin/ffmpeg.exe`, with the Chrome flags in `animations/cycling/render-cycle-videos.mjs`.
- The machine used on 2026-12-22 has none of these and no `node_modules/`. Stills can still be checked there by serving the project folder and loading a film page in a browser with Three.js from a CDN.
- As of 2026-12-23 Node v24.20.0 and npm 11.19.0 are installed at `C:\Program Files\nodejs\` (a session started before the install may need the full path). FFmpeg is still not installed and `node_modules/` still does not exist, so smoke renders and the Node audits still cannot run. The user chose stills only; no installs were approved. Video 004's `STATUS-HANDOFF.md` has the pick-up note for the P2 arm fix (the arm was later removed at the user's request, same day) and the open W2 and W4 water decision.
- Superseded media is in `../../video-generation-archive/`, outside Git.
