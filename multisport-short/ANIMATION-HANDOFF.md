# Handoff for the animation planning agent

Please review this context and return precise running-animation instructions
for the agent implementing Mara. Include joint angles, phase timings,
ground-contact strategy, and visual acceptance criteria.

## Approved character

The user approved Seamless Mara. The continuous weighted body mesh and
Three.js skeleton are in clay-preview/seamless-mara.glb. Its generator is
clay-preview/seamless-athlete.mjs. See clay-preview/seamless-mara-poses.png
and seamless-mara-notes.md. The prototype is procedural, with hair and eyes
as separate accessories. Its motion clips are preliminary and need
contact validation. Preserve the approved continuous hips, torso, shoulders
and limbs. Avoid replacing them with intersecting spheres or capsules.

The user wants all athletes to wear trisuits by default. Mara uses teal,
coral accents and ink leg panels. Keep the original warm clay palette and
restrained, detailed environments. Use the first reference board as the
color and composition guide.

## External object coverage

Garments and gear cover the anatomy they are designed to cover; show skin
only through intentional openings. A swim cap covers the full scalp from the
forehead hairline over the crown, sides and back. No scalp skin may show
through or outside the cap from any camera angle. Keep the face visible below
the intended cap edge. Eye-worn gear sits outside and in front of the eyes,
with lenses visibly covering the eye forms. Swim goggles have a strap attached
to both frames and wrapping around the cap/head.

## Current running brief

Read mara-run-study/index.html and the attached brief from the current
conversation if available. The brief specifies +X forward, +Z camera,
172 steps/min default, 1.25 exaggeration, 6–10 degree whole-body lean,
opposing arm swings, two bobs per cycle, and phase-keyed legs.
Key poses at 0, .15, .35, .50, .70 and .90. Knee flexion must stay
nonnegative. Ground the stance foot in world space while the track scrolls.
Preserve visible flight and avoid foot clipping and overstriding.

## Important implementation conflict

The pasted brief requested a capsule-based joint hierarchy for a pose study.
That study exists in mara-run-study/index.html with four screenshots.
It is separate from the approved seamless rig. For production, use the
approved GLB and weighted skeleton. Adapt the joint conventions and key poses
to its bone rest transforms. Do not replace the approved mesh with the
segmented study without the user's approval.

## Requested response

Provide a concrete implementation plan for the seamless GLB, including
bone mapping, local rotation conventions, phase table, two-bone leg IK,
foot locking, toe roll, pelvis trajectory, arm opposition, loop closure
and tests. Flag any assumptions about rig limitations. The user asked for
static pose approval before building the full interpolated cycle.
