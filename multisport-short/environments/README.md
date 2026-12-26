# Environments

This is the home for environment shape families and project venue compositions.

- `vegetation/` owns trees, bushes, reeds and ground cover. `buildings/` owns house and landmark builders. `terrain/`, `structures/`, `waterfront/` and `sky/` hold their matching lakeside families.
- A venue composition owns placement, layout, palette choices and deterministic population settings. The existing lakeside composition remains at [`../render/venue.js`](../render/venue.js) to preserve its consumers; it calls the category builders here.
- Register reusable definitions and venue compositions in [`../asset-catalog/README.md`](../asset-catalog/README.md). Track a family once; keep repeated placements in the venue composition.
- Keep video-specific shot timing and camera choreography inside the numbered video package.

The first category extraction is for the lakeside venue. Video 005 preview v10 was generated as the requested review artifact. The new builders are organized by kind, while their placements remain lakeside-specific; a second venue will establish which families are genuinely shared. The preview has not been watched by Codex, so visual acceptance remains with the user's review.
