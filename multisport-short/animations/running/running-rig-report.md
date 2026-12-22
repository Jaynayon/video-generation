# Seamless Mara running rig audit

## Findings

The exported GLB has one skinned body and 16 bones. The full rest tree,
world positions, quaternions and child lengths are in rig-audit.json.
The body faces +X, Y is up, and +Z is the right side. All rest world
quaternions are identity. The arm rest is T-like and needs a hanging ready
pose before applying sagittal swing.

| Measurement | Value in GLB units |
|---|---:|
| Height including accessories | 2.1668 |
| Ankle to sole | 0.1028 |
| Hip half-width at thigh joints | 0.1050 |
| Hip joint height | 0.9428 |
| Sternum proxy, chest joint height | 1.2828 |
| Approximate right ball point in rest world | (0.1633, -1.0071, 0.1300) |

Pelvis maps to hips, Chest to the sole spine/chest joint, Neck and Head
to their named bones. UpperArm±1, Forearm±1, Hand±1 and Thigh±1, Shin±1,
Foot±1 map by name and parent chain. +1 is right. There are no separate
clavicle, toe, twist or intermediate spine bones. The ball point is a
geometry estimate. Foot pitch approximates toe roll.

## Conventions and checks

The ready pose rotates each upper arm down. The implementation derives
local axes from ready world quaternions. Positive flexion moves each
probed distal joint toward +X on both sides. Use negative flexion for the
knee, positive for elbow flexion. No mirrored sign flip was needed.
See rig-pose-checks.json for probes and sampled edge distortion.

The stress probe showed substantial distortion, especially at 110° knee
flexion. It does not certify the skin as production-ready. Refine weights
or add corrective shapes before committing to full exaggeration. No joint
exaggeration cap has been validated yet.

## Review

From multisport-short run:

    node animations/shared/serve-review.mjs

Open the printed local URL. Number keys 1–6 select poses. Add
?phase=0.15 to open a specific key. The contact sheet includes side and
three-quarter views, ground guides, right ankle plumbs and pre-exaggeration
angle values.

These are static FK pose studies with the lowest sole placed on the ground.
Toe roll is approximated. They do not establish flight, foot locking,
continuous IK or loop performance. Those require the approved full-cycle
pass. Built-in GLB animation clips are ignored by this viewer.
