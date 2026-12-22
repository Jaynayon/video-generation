# Gate A — bike-only review

The road and TT bikes are separate procedural groups in `bikes.js`. No rider fit or animation loops have been built in this stage.

| Geometry | Road spec | Road built | TT spec | TT built |
| --- | --- | --- | --- | --- |
| Seat angle | 73.5° | 73.5° | 78° | 78° |
| Head angle | 73° | 73° | 73° | 73° |
| Chainstay / Lt | 0.94 | 0.94 | 0.93 | 0.93 |
| Wheelbase / Lt | 2.30 | 2.30 | 2.28 | 2.28 |
| BB drop / Lt | 0.16 | 0.16 | 0.15 | 0.15 |
| Fork rake / Lt | 0.105 | 0.105 | 0.115 | 0.115 |
| Head tube / Lt | 0.33 | 0.33 | 0.22 | 0.22 |
| Top tube slope | near horizontal | −2° | −8° to −12° | −10° |
| Trail / Lt | ~0.12–0.14 | 0.129 | ~0.12–0.14 | 0.118 |

The TT trail is slightly below the expected range. It follows from the specified radius, head angle and rake. Tube junctions and curved seat cut-outs are approximations. Cockpit anchors are provisional until the fit solve. The bike-only sheet shows the current geometry.

## Rig audit

| Measurement | GLB units |
| --- | --- |
| Thigh / shin | 0.431 / 0.410 |
| Upper arm / forearm | 0.332 / 0.302 |
| Torso | 0.581 |
| Shoulder / hip half-width | 0.190 / 0.105 |
| Ankle to ball | (0.163, −0.047, 0), estimated |
| Ankle to sole | 0.103, estimated |
| Head size | 0.47 × 0.49 × 0.45, estimated |
| Wrist to grip | 0.12, estimated |

Ready-pose limb sign probes passed. The existing rig uses rest-local quaternion rotations with axes derived from world orientation. It has one chest joint and no separate lumbar or thoracic controls. Coarse stress samples are in `rig-audit.json`. They do not establish safe skin limits for hip, shoulder, elbow or neck. Visual stress inspection and caps remain necessary before the fit solve.

The approved GLB is unchanged. Phase 2 and later work await Gate A approval.

## Review

Open `/animations/cycling/index.html?bike=tt&view=side` from the project’s local server. Use the bike and view selectors to inspect both models. From `multisport-short`, run `node animations/shared/serve-review.mjs` and open the path on port 4173.
