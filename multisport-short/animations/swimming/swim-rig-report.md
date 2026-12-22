# Seamless Mara swim pose review

## Scope

The approved `seamless-mara.glb` is unchanged. The run files are untouched. This is a static pose study in Three.js. The full swim cycle and its final tests await approval.

## Rig audit

The GLB has 16 bones. Pelvis, Chest, Neck and Head provide the trunk and head controls. Each side has an upper arm, forearm, hand, thigh, shin and foot. There are no clavicle, toe, twist or intermediate spine bones. Scapular motion and toe articulation cannot be added with this rig. The chest carries the available trunk twist.

The sign probes passed in the standing frame.

| Motion | Rotation | Observed result |
| --- | --- | --- |
| Down-kick | Thigh +Z | Shin moves +X |
| Heel up | Shin −Z | Foot moves −X |
| Head right | Neck −Y | Gaze moves +Z |
| Right side down | Chest +Y | Right shoulder moves +X before the prone rotation |

The prone rotation is −90° about Z. The sign table and both sides’ limb probes are in `swim-rig-audit.json`.

| Joint | Tested | Study limit and findings |
| --- | --- | --- |
| Shoulder | 150°, 160°, 170°, 180° | 150° provisional cap. Sleeve and armpit deformation is visible at overhead reach. No safe maximum is established. |
| Neck | 70° yaw | 58° breathing cap. The turn can be posed. Goggle immersion and mouth position remain unverified. |
| Trunk | 15° twist | One chest bone. Roll is split between pelvis and chest. No independent spine chain. |
| Hip | −15°, +30° | −10° to +25° in the study. The hip boundary deforms under stress. |
| Ankle | 40° plantar | 15° to 38° in the study. The foot has no toe joint. |
| Knee | 60° flexion | 3° to 55° in the study. Review the close-ups at the suit boundary. |

The stress sheet shows both sides of each tested region. Whole-body sampled vertex-pair ratios reach about 4.7–5.0 for shoulder and neck tests. These are coarse distortion indicators, not proof of local tearing or a reliable cap. The existing mesh shows white shoe geometry, which remains visible because the approved GLB is preserved. A barefoot swim appearance would require a separately approved asset change.

## Static pose findings

The study uses cyclic monotone cubic wrist and kick keys, two-bone IK and the original bone lengths. Wrist reach is limited to 0.98 L. The shoulder cap can move the realized wrist away from its target. The recovery height multiplier is eased to avoid a jump. Head yaw peaks at 58° and returns to zero outside the breath window.

The sheet overlays report measured shoulder roll and elbow height difference. The JSON includes hip and ankle heights. The nominal right catch at φ = 0.292 measures elbow above wrist by 0.247 L, slightly below the requested 0.25 L. Some sampled hip joints and feet exceed the requested waterline bounds. For example, the right ankle at φ = 0.58 is +0.083 H. These need correction before a production cycle.

The wrist currently follows the forearm without independently keyed palm orientation. The pole is a fixed rolled vector rather than separate catch and recovery poles. Entry clearance ahead of the crown, exact elbow angles, breathing-side shoulder lift, hand slip and actual fingertip orientation remain unverified. The study does not yet provide the requested depth tint, animated water effects, travel calculation, playback controls or 720-phase tests. The pool is a static staging surface.

## Review files

- `mara-swim-contact-sheet.png` contains the 12 poses in four views.
- `mara-swim-closeups.png` shows reach, breath, kick bottom and roll.
- `mara-swim-rig-stress.png` shows the joint stress poses.
- `swim-pose-measurements.json` and `swim-rig-audit.json` contain the recorded values.

Run `node animations/swimming/swim-audit.mjs` and `node animations/swimming/render-swim-review.mjs` from `multisport-short` to regenerate the audit and sheets. The viewer is at `http://127.0.0.1:4173/animations/swimming/swim-review.html` after running `node animations/shared/serve-review.mjs`.

Approval is needed before building the full cycle. The proposed default is one 1.8-second cycle with right-side breathing. Travel speed will be derived from the executed pull and slip after the pose corrections.
