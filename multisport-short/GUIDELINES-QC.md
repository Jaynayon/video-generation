## 4. Prevention: QC checks to run before every delivery

Write these as a script (`qc/run-qc.mjs`) that runs on the scene (per frame) and on the final MP4. Deliver its output `qc/qc-report.json` + `qc/qc-contact.png` (2 fps, labelled) with every render. **A render with any FAIL is not delivered.** Do not loosen a threshold to pass; report it.

### 4.0 What counts as passing

These checks sit inside the stages in [`../WORKFLOW.md`](../WORKFLOW.md). They do not replace looking at the picture.

- **Pending is not a pass.** A check in 4.1 to 4.4 that has no automated measurement yet is done by eye on the per-shot stills, and the result is written into the report as pass or fail with a one-line reason. If it was not looked at, it is "not verified", and a render with a "not verified" visual check is not delivered.
- **Stills come before the script.** The per-shot contact sheet is reviewed and approved before any full render (workflow stage 4). Running `run-qc.mjs` on a full render is the last check, not the first.
- **Do not change the picture to satisfy a number.** If brightness or saturation is outside its target, find the cause in the scene (lighting, exposure, a missing output pass). Do not add a grade or filter to move the measurement.
- **The look frame is the visual standard.** Brightness and saturation targets are derived from the approved look frame for the video. Targets carried over from an earlier render are re-derived when the look changes.

### 4.1 Rig and contact checks (scene, every frame)
| Check | Rule |
|---|---|
| No bind pose | For every visible character: neither upper arm within 10° of its bind direction for more than 2 consecutive frames, unless the shot list says so |
| Accessories attached | Goggles, caps, helmets, shoes, bibs: parented to a bone; distance from their anchor to the bone's transform stays constant (± 1 mm); the accessory's centre stays outside the head/foot collision sphere |
| External-object coverage | Garments and gear cover the anatomy they are designed to cover; show skin only through intentional openings. Eye-worn gear sits outside and in front of the eyes, with lenses visibly covering the eye forms. Swim goggles have a strap attached to both frames and wrapping around the cap/head. A swim cap covers the full scalp from the forehead hairline over the crown, sides and back, with no exposed scalp from any camera angle; keep the face visible below the intended cap edge |
| Body interpenetration | Capsule per limb segment for every character; no capsule of one character overlaps another character's capsules, or the other bike, by more than 5 mm |
| Planned contacts | Tap: hand-to-shoulder distance ≤ 2 cm at the contact frame, ≥ 0 (no penetration). High-five: palm-to-palm ≤ 2 cm, ≥ 0. Feet on the ground: sole height within ±1 cm of the ground on stance frames |
| Riding pose | On the bike: both hands within 3 cm of their grip points, both feet on pedals, on every frame except planned dismounts |
| Swim | Swimmer's torso centre within ±0.15 m of the water plane; bubbles only below the water plane |
| Finish | Tape height 1.1–1.3 m; tape splits on contact; root advances past the line |
| Approved cycles | Swim, run and bike cycles are the approved versions (hash or per-frame bone comparison against the approved clip) |

### 4.2 Framing and text checks (render a subject mask pass)
| Check | Rule |
|---|---|
| Subject in frame | Main character's projected box fully inside the frame (except planned inserts listed in the shot list); height ≥ 25% of frame in mediums, ≥ 10% in wides |
| Head not cropped | Head box fully in frame unless the shot is a listed insert |
| Text vs subject | Title, keyword and caption boxes overlap 0 pixels of any face mask, and ≤ 2% of any character/bike mask |
| Text vs scenery lines | Title boxes overlap 0 pixels of bunting, signs, arch banners (mark these as "no-text" in the mask pass) |
| Text vs subject presence | A title naming a subject (SWIM, BIKE, KAI …) only shows while that subject is in frame |
| Safe zones | No text in the top 220 px, bottom 420 px, right 140 px |

### 4.3 Continuity table (write it, then check it)
Write `qc/continuity.json`: for every shot, the set (location), each character's gear (cap, goggles, helmet, sunglasses, shoes, bib) and their position (lane / side). The script fails if:
- the gear changes between two shots without a shot that shows the change;
- a set appears out of race order (e.g. the run track during T1);
- Kai's side (left/right of Mara) flips between consecutive shots without a planned crossing.

### 4.4 Set and look checks (final frames)
| Check | Rule |
|---|---|
| No void | Per frame, ≤ 5% of non-subject pixels may be flat background with no geometry behind them (use a depth pass: depth = far plane) except the sky region above the horizon |
| Brightness / saturation | Per shot, within the addendum targets; report the numbers |
| End card | Some motion on every frame (not two identical consecutive frames for more than 12 frames) |
| Loop | SSIM between the last frame and the first frame ≥ 0.8 |

### 4.5 Timing and audio checks (final MP4)
| Check | Rule |
|---|---|
| Frame count | Exactly the shot-list total; frame 0 is the first frame of shot 1 (no duplicate lead-in frames) |
| Cut positions | Detected cuts within ±1 frame of the shot list |
| Narration present | Speech detected in every caption window (voice activity detection); caption start/end within ±2 frames of the spoken words |
| No orphan captions | No caption without speech under it (except Kai's line, which must have Kai's voice) |
| Music content | Mid-range (200 Hz–1.3 kHz) music energy present outside the wall section |
| Loudness | −14 LUFS integrated ± 1 |

### 4.6 Self-review before saying "done"
1. Run `qc/run-qc.mjs`; fix all FAILs at their cause.
2. Watch your own `qc-contact.png` at 2 fps and write one line per shot: what the viewer sees, and anything odd.
3. Compare the approved swim, run and bike motions side by side with the new render.
4. Only then deliver: the MP4, `qc-report.json`, `qc-contact.png`, `continuity.json`, and an updated STATUS-HANDOFF.md listing any check you could not run and why.

### 4.7 Shared visual defaults
| Check | Rule |
|---|---|
| Athlete and bike outline | Every visible athlete and bicycle has the shared dark ink outline; scenery has no outline unless the video brief explicitly asks for one |
| Shoulder profile | Compare front and three-quarter views with the project direction's approved shoulder reference; report any per-character difference unless the video brief defines an exception |
| Proposed visual settings | Settings marked `proposed` in `PROJECT-DIRECTION.md` are review candidates and must not be reported as approved defaults |

