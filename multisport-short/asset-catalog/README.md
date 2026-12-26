# Reusable asset catalog

The asset catalog is the searchable index for reusable definitions across `characters/`, `animations/`, `environments/`, `props/` and shared rendering helpers. It records stable IDs, source links, status, variants, previews, dependencies and known uses. It is a navigation and governance layer; source code and models remain in their clear category folders.

## Where assets go

- Character models, wardrobe and appearance: `characters/`.
- Reusable motion definitions and studies: `animations/`. `MOTION-STANDARDS.md` remains authoritative for motion-specific requirements and approvals.
- Reusable scenery families and venue compositions: `environments/`.
- Reusable non-character objects such as food and decorations: `props/`.
- Rendering setup, shared materials, lighting, text and render helpers: `render/`.
- Shot composition, timing and genuinely one-off objects: the relevant numbered package under `videos/`.

Legacy first-use assets can remain in `render/` or a video package until a deliberate migration is useful. For new work, do not put a standalone asset in a video package just because it is the first video to use it, and do not duplicate a source only to make it appear in a new category.

The first video that needs a standalone model, motion, environment or prop does not make it video-local. Put it in the matching domain folder and catalog it when it is intended for reuse or is a meaningful asset definition. Use a numbered video package for shot-specific composition and objects that are genuinely unique to that film. There is no per-video quota on new assets: check for a suitable existing definition, then build each missing item the approved shot list needs. `scope` records where a definition is intended to be used; it does not decide the source folder by itself.

## IDs and records

Category manifests live under `manifests/`; `manifests/index.json` lists them. Each item has a stable dotted ID, for example `motion.swim.along` or `environment.venue.lakeside`. IDs identify a definition or family, not a placed instance. The same ID must not be reassigned to a materially different asset.

The schema is in [`schema.json`](schema.json). Records include:

- `id`, `name`, `category`, `type` and `scope` (`shared`, `venue-local` or `video-local`).
- `source` and a readable `entryPoint`.
- `status`: `draft`, `review`, `approved` or `deprecated`.
- Tags, style, variants, preview, dependencies and known usage paths.
- Provenance and approval/evidence notes where available.
- Constraints and notes such as units, direction, design limits or migration caveats.

For procedural assets, keep useful parameters and seeds in the definition or owning venue composition. Record a generated seed when it is needed to reproduce a scene. Do not catalog every tree in a grove, food item in a display or decoration placement.

## Status rules

- **draft:** new, exploratory or not yet reviewed for its intended reuse.
- **review:** has evidence or current use but still needs a decision, broader review or a known issue resolved.
- **approved:** approved for the stated scope and version. Include the review date and evidence when known.
- **deprecated:** retained for old scenes or migrations, but do not select for new work.

An asset can be used in an approved video while its standalone reusable status remains `draft` or `review`. In particular, a moving prop must pass its own motion requirements before the catalog marks its motion approved.

## Browse and validate

From `multisport-short/`, start the local static server:

```powershell
node animations/shared/serve-review.mjs
```

Open `http://127.0.0.1:4173/asset-catalog/index.html` for search and filters. The page loads the category manifests directly; there is no generated database or extra dependency install.

Validate the records and their source, preview, usage and dependency paths with:

```powershell
node asset-catalog/check-catalog.mjs
```

When adding a category, add a category manifest and list it in `manifests/index.json`. Keep the record concise and point to the code or model. Do not copy source code into the catalog.
