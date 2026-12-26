# Props

This folder holds reusable non-character objects grouped by category. Add category folders as the project needs them, for example `food/`, `decorations/`, `sports-equipment/` or `household/`.

- Keep a reusable prop definition here when it is intended for use across scenes or already has multiple uses.
- Keep placement and shot-specific choreography in the venue or video package that owns the scene.
- Register reusable definitions, variants, previews and review status in [`../asset-catalog/README.md`](../asset-catalog/README.md).
- A shared-folder location does not by itself mean an asset is approved for general reuse. Animated props still follow the motion review rules in [`../animations/MOTION-STANDARDS.md`](../animations/MOTION-STANDARDS.md).

First-use helpers already in `render/` remain at their current paths until a separate migration preserves their consumers and review evidence.

Current examples include lake boats in `watercraft.js` and the rack-ready bike wrapper in `sports-equipment/racked-bike.js`. Their lake or rack placements remain in the venue composition.
