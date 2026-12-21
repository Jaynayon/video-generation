# Reusable Suit Design System — Current Status

## Summary

The reusable suit design system is **not implemented** and UV Gate A has not passed. No UV-space design layers, suit patterns, decals, bib, or other suit paint have been added. The current work is chart diagnosis only. Do not use the derived GLB as an approved texture layout.

## Standing suit-track rules

- Gate A has this round and at most one additional round. If it still fails, stop chart work and report evidence; do not try another approach without user approval.
- Every suit-track work turn must end with deliverable files, including exact error/data if a step fails.
- Make one change at a time and include a before/after table. Use the supplied `uvcharts.mjs` v4 APIs; do not re-derive their metrics.
- Never loosen thresholds, edit tests to pass, or modify `seamless-mara.glb` / `seamless-athlete.mjs`.
- Every Gate A round includes metrics JSON, corrected-label heat map PNG (front camera at +X), and build script.
- Gates are sequential and require approval before starting the next gate. If Gate A cannot pass, the only fallback is Gate C first plus bind-pose shader detail, and wait for user instruction before starting it.
- Roadmap: Gate A charts/checker/identity/derived GLB; Gate B single baked texture compositor and suit layers; Gate C rigid bone-parented accessories; Gate D reusable skill package (user authors `SKILL.md`).

## Source and files

- Original GLB: `clay-preview/seamless-mara.glb` (untouched)
- Derived chart attempt: `clay-preview/seamless-mara.uv.glb`
- Builder: `design-kit/build-mara-charts.mjs`
- v3 chart implementation/tests: `design-kit/uvcharts.mjs`, `design-kit/uvcharts.test.mjs`
- Region assignment: `clay-preview/uv-region-ids.json`; region visualization `clay-preview/uv-region-ids.svg`
- Latest metric output: `design-kit/uv-chart-metrics.json`
- Latest axis/profile data: `design-kit/debug-axes.json`
- Latest heat map: `clay-preview/uv-gate-a-heatmap.png`
- Xref: `design-kit/uv-xref.json`
- v3 sample atlas: `design-kit/uvcharts-sample-atlas.png`

Run from `multisport-short/design-kit/`:

```powershell
node uvcharts.test.mjs
node build-mara-charts.mjs
```

Latest test result: **28 passed, 0 failed**. The supplied tests are unchanged. Three.js 0.160.0 is installed locally; canvas is not installed, and the test skips only its optional checker PNG.

## Geometry and region order

The source mesh is `MaraContinuous`: 31,932 non-indexed vertices, hence **10,644 triangles**; 0 geometry groups; no morph targets; attributes `position`, `normal`, `skinIndex`, `skinWeight`, `color`, `uv`. The previously mentioned 15,960 was an expectation in an earlier prompt, not a count from this GLB. Step 1's actual summed region count was 10,644.

The build script recomputes per-triangle regions from skin weights and compares them to `uv-region-ids.json`: latest mismatch count **0**. Region counts: TORSO 1,455; NECK_HEAD 2,628; UPPERARM_L 778; FOREARM_L 398; HAND_L 210; THIGH_L 1,054; CALF_L 566; FOOT_L 277; UPPERARM_R 773; FOREARM_R 399; HAND_R 209; THIGH_R 1,053; CALF_R 567; FOOT_R 277.

## Reconciled axis discrepancy

An earlier v2 report gave UPPERARM_L a principal-axis discrepancy near 89.5°. That value was invalid: `describeRegions()` was called after replacing the source geometry with the chart builder's region-reordered output, while it still received source-order region IDs. The labels therefore did not correspond to the triangles being described. The latest debug pass measures against the original bind-pose geometry and source-order region IDs.

Current selected right-side measurements from `debug-axes.json`:

| Region | Bone vs fitted angle | Bone length | Fitted region length | Stretch p95 |
| --- | ---: | ---: | ---: | ---: |
| UPPERARM_R | 2.08° | 330.8 mm | 449.7 mm | 3.92 |
| FOREARM_R | 1.94° | 301.5 mm | 329.3 mm | 1.20 |
| THIGH_R | 8.25° | 616.5 mm | 616.5 mm | 2.56 |

The large upper-arm stretch remains even though its bone axis closely matches the fitted axis. This points to region extent/geometry/charting rather than a simple 90° axis rotation. The debug file records region definitions, joint locations, fitted axes, description rows, bounds, and 10-bin profiles for UPPERARM_R and THIGH_R.

## Latest chart state

The latest build remains a **Gate A failure**. Read exact per-region values from `uv-chart-metrics.json`. Prior v3 run showed 780 px total overlap (entirely upper arms), 0 cross-chart overlap, density spread 0.102, 8 px padding, 0 vertex delta, and p95 stretch 1.838 for both thighs. The most recent axis-fit rebuild still reports substantial upper-arm overlap/foldovers and elevated thigh stretch; do not loosen thresholds. No xatlas fallback was applied. No pose or identity checks have passed because they have not been run.

`uv-gate-a-heatmap.png` is the current diagnostic visualization: front/back/right/left plus right-shoulder and right-hip close-ups. It is a heat map only, not the required checker contact sheet.

## Still required before design layers

1. Use `stretchProfile()` to determine whether both thighs fail near the proximal slices (hip spill) or across the whole length (taper). If spill, reclassify the matching left/right spill symmetrically and recheck torso. If taper, report it and retain the failure for a taper-aware chart solution. Never loosen limits.
2. Resolve upper-arm foldovers and 780-ish intra-chart overlap despite close fitted/bone axes; inspect heat map and region classification/extent. Keep the source GLB and generator untouched.
3. Regenerate the region-ID render with correct labels: FRONT camera +X, BACK -X, RIGHT +Z, LEFT -Z.
4. Produce `uv-atlas-checker.png` in a browser via v3 `makeChecker()` with 20 mm squares, `flipY=false`, sRGB, channel 1, and vertex colors off on the test material only.
5. Produce `uv-gate-a-sheet.png`: rest front/back/left/right/3-4, plus existing TT psi=0, swim full reach, run mid-flight poses. Name any unavailable existing pose functions; do not invent poses.
6. Run numeric identity checks: triangle count; xref position max deviation; skinIndex/skinWeight; skeleton hash; original UV identity; uv1 finite/in-range; vertex delta; CPU-skinned pose differences for rest, TT, hoods, swim, run (<=1e-6).
7. Update metrics/diagnosis and handoff with exact results. Stop at Gate A for review. Only after Gate A approval, build the reusable compositor/package and add the suit layers.

## Latest attempted v4 handoff

The latest files copied from Downloads have matching hashes between source and `design-kit`, but they are not the described v4 kit: `uvcharts.mjs` has no `reassignByPlane()` export and `uvcharts.test.mjs` reports 28 passed rather than the required 29. The prescribed trim sweep was not run because its required API is absent. See `design-kit/uv-trim-sweep.json` for the exact blocker. No substitute plane-reassignment algorithm was invented.

## Gate A Round 1 — v4 mechanical trim sweep

The user supplied the `reassignByPlane()` implementation inline. It was appended unchanged, and the supplied test was added as directed. Result: **29 passed, 0 failed**.

Bone-vs-fitted A/B selected fitted axes for both upper arms because each reduced its own stretch/overlap; bone axes stayed selected for forearms, thighs and calves. Thigh bone-axis p95 1.838 vs fitted about 2.56 on both sides. Upper arm fitted p95 improved but still needed trimming.

Symmetric sweeps were run from source geometry/source-order region IDs. Full table is `design-kit/uv-trim-sweep.json`. No offset passes all criteria:

- Thigh offset 120 mm moves 910 triangles total; left/right p95 1.359/1.354, foldovers and local overlaps 0; torso p95 1.280 and torso overlap 0. Global overlap remains 599 px due to arm charts. At 160 mm torso gets 4 overlap pixels; at 200 mm torso fails badly (p95 1.592, 22 foldovers, 15,661 overlap pixels).
- Upper-arm offset 30 mm moves 561 triangles total; left/right p95 1.135/1.125, foldovers and local overlaps 0; global overlap 0. However torso p95 is 3.092, so this candidate fails. Offset 60 mm is worse for torso; 90 mm adds torso foldovers and overlap.
- No thresholds were loosened and no xatlas fallback was tried. Because no candidate passes, stop here and await user direction; do not begin Gate A Step 3 or later gates.

Current checkpoint files: `uv-trim-sweep.json`, `uv-chart-metrics.json`, corrected `clay-preview/uv-gate-a-heatmap.png` (best combined diagnostic offsets 120 mm thigh / 30 mm arm, front camera +X), `clay-preview/uv-region-ids.json`, `clay-preview/uv-region-ids.svg` (corrected front/back/right/left labels), and updated `build-mara-charts.mjs`. The original GLB and generator remain untouched. The derived GLB is not Gate A validated.

## Gate B first pass — authorized despite Gate A failure

The user explicitly directed proceeding and noting the unresolved Gate A failures. The trim sweep still failed Gate A; no further chart sweep was started. Current Gate B outputs are a first compositor prototype, not approval that UV mapping is correct:

- `design-kit/spec/mara-suit.json` and `spec/mara-suit-mono.json`: palette/layer specs (mara and mono).
- `design-kit/bake.html` / `bake.js`: one-pass Canvas compositor that creates one 2048 atlas PNG per palette.
- `design-kit/suit-mara-baked.png` and `suit-mono-baked.png`: baked atlas textures. Layers include torso teal-to-ink gradient/halftone, upper-arm teal coverage, ink thigh shorts with halftone fade, side piping, double chevrons, and MARA text. Skin is used as the base chart fill.
- `design-kit/apply.html` / `apply.js`: applies the single atlas with uv1, `flipY=false`, sRGB, channel 1, mipmaps, anisotropy, and vertex colors disabled. COLOR_0 is removed from the derived design GLB to avoid glTF re-tinting the baked texture.
- `design-kit/mara-suit-derived.glb`: first texture-applied derived model. The original `seamless-mara.glb` and `seamless-athlete.mjs` remain untouched.
- `design-kit/README.md`: initial reusable-item rules and workflow.

Gate B verification remains incomplete: no in-scene front/back/side review, no two-palette render contact sheet, and no full pose identity table have been run. Since Gate A failed, UV placement in the baked texture may be visibly wrong; keep the failure note when reviewing this model. Gate C and Gate D have not started. `STATUS-HANDOFF.md` is the current resume point.
