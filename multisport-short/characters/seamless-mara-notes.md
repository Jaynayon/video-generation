# Seamless Mara prototype

The prototype uses a continuous surface extracted from blended signed-distance
fields, with a Three.js skeleton and per-vertex skin weights. Hair and eyes
remain separate accessories. The default hair material is neutral near-black
(`#171411`), while the eyes retain the ink color. The GLB contains three held
pose clips.

## Athlete wardrobe

`seamless-mara.glb` carries the original white and ink race colors. The runtime
wardrobe now defaults to the TriScript uniform trisuit (`triscript-uniform`), which the
body material's shader draws per pixel from bind-pose position;
the original white and ink (`race-white-ink`), teal and coral (`teal-coral`),
and both Video 003 flat-mask colorways (`video-003-mara`, `video-003-kai`) remain
available as presets. Those looks recolor the continuous mesh's vertex colors. None of them
adds a clothing shell or changes the mesh, rig, or skin weights.

For a scene using Three.js, import `applyTrisuit` from `./wardrobe.js` and call
`applyTrisuit(athleteRoot, 'teal-coral')` after loading the GLB to select the
alternate look. Omit the call, or use `DEFAULT_TRISUIT`, for the current default.
Use `applyTrisuit(athleteRoot, 'race-white-ink')` to select the original white
and ink look. The wardrobe registry is `TRISUITS` in the same module.

## Rebuild

From the multisport-short directory, run

    node characters/seamless-athlete.mjs
    node animations/shared/render-prototype.mjs

The second command opens the installed headless Chrome for Testing renderer
and exports the pose sheet.

## Review

The sheet shows a run stride, an overhead swim reach and a cycling tuck.
These are isolated pose studies. The prototype has not replaced the athlete
in the Short. Before production, refine the joint weights and suit boundaries,
add sport accessories, and validate the rig throughout each motion cycle.
