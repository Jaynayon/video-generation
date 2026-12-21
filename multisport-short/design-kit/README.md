# Suit design kit

This kit composites flat fabric graphics into one UV atlas texture. It must not change mesh positions, skeleton, skin weights, animation clips, or silhouette. The source GLB remains untouched; `clay-preview/seamless-mara.uv.glb` is the derived UV target.

## Item rule

- Fabric prints, zones, gradients, piping, chevrons, and text are texture layers.
- Physical items are rigid bone-parented meshes, never projected decals or skinned add-ons.
- Silhouette changes are out of scope without approval.

## Suit options

- `white-ink-gradient` is the default white and ink trisuit.
- `race-white-ink` remains available as the original white and ink preset.
- `teal-coral` remains available as the alternate trisuit. Its current detailed baked version is `mara-suit-derived.glb` and can be selected in the cycling viewer with `?suit=baked`.
- `video-003-mara` and `video-003-kai` reproduce the two flat-mask colorways from Video 003.
- The cycling viewer uses the default wardrobe option when no suit query is supplied.

## Inputs / outputs

- Inputs: region charts in `uv-chart-atlas.json`, palettes/layers in `spec/`, source mesh and UV charts.
- Outputs: one baked PNG texture per palette and an applied derived GLB.
- The current charts failed Gate A before the user explicitly directed work to proceed. Keep that caveat with every review of these outputs.

## Adding an item

Pick the item type by the rule above. Add a body-space layer to a spec, bake once into the atlas, apply it as one base-color texture, run tests, and review front/back/side poses. Do not update textures per frame. Preserve skin regions and mask head, hands, and feet from suit paint.
