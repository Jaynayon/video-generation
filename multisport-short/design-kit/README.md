# Project print design kit

`design-kit/` is a project-level utility for preparing reusable print and surface graphics. Its current prototype composites trisuit artwork into a UV atlas texture; it is not nested under `characters/` because future print workflows can use the toolkit too. The UV charts failed Gate A, and a first-pass Gate B compositor exists under explicit user direction; the texture outputs are not approval of the failed chart layout. See [`STATUS-HANDOFF.md`](STATUS-HANDOFF.md) for current gates and limits. The present workflow must not change mesh positions, skeleton, skin weights, animation clips, or silhouette. The source GLB remains untouched; `characters/seamless-mara.uv.glb` is the derived UV target.

## Item rule

- Fabric prints, zones, gradients, piping, chevrons, and text are texture layers.
- Physical items are rigid bone-parented meshes, never projected decals or skinned add-ons.
- Silhouette changes are out of scope without approval.

## Current trisuit prototype

- `triscript-uniform` is the default trisuit. It is drawn per pixel in bind-pose space by `characters/wardrobe/wardrobe.js` and does not use the UV atlas or this kit.
- `race-white-ink` remains available as the original white and ink preset.
- `teal-coral` remains available as the alternate trisuit. Its current detailed baked version is `mara-suit-derived.glb` and can be selected in the cycling viewer with `?suit=baked`.
- `video-003-mara` and `video-003-kai` reproduce the two flat-mask colorways from Video 003.
- The cycling viewer uses the default wardrobe option when no suit query is supplied.

## Inputs / outputs

- Inputs: region charts in `uv-chart-atlas.json`, palettes/layers in `spec/`, source mesh and UV charts.
- Outputs: one baked PNG texture per palette and an applied derived GLB.
- The current charts failed Gate A before the user explicitly directed work to proceed. Keep that caveat with every review of these outputs.

## Adding a trisuit print element

Pick the item type by the rule above. Add a body-space layer to a spec, bake once into the atlas, apply it as one base-color texture, run tests, and review front/back/side poses. Do not update textures per frame. Preserve skin regions and mask head, hands, and feet from suit paint.
