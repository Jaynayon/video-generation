# Multisport reusable asset library and catalog

## Goal

Make reusable multisport assets easy to find, review, reuse and maintain as the project grows to many venues and thousands of asset definitions. Keep source code and asset ownership understandable by category. Track reusable asset families and scene dependencies without registering every repeated placement as its own asset.

This is an architecture proposal. Do not move or rewrite existing assets until an implementation task is approved.

## Current findings

- The project already separates `characters/`, `animations/`, `render/` and numbered video packages. The project map and folder READMEs provide a useful navigation layer.
- `animations/MOTION-STANDARDS.md` is a strong model for reusable-resource lifecycle: entry point, requirements, evidence and approval status.
- There is no comparable general asset catalog or stable asset-ID convention for scenery, props, animals or food.
- `render/venue.js` owns both the lakeside venue layout and local tree/building construction helpers. `render/runtime.js` also defines a separate tree builder. Venue scene details are therefore reusable by importing the whole venue, while many individual scenery families are not independently discoverable.
- `render/` currently mixes renderer/runtime infrastructure, style and text helpers, scene builders, water effects and reusable props. This has been workable at the current scale but will be harder to browse as categories grow.
- Video shot lists record build dependencies, but they are not a canonical, searchable asset inventory.

## Design principles

1. **Keep categories obvious.** A person should be able to guess where an asset lives from its kind.
2. **Catalog definitions, not placements.** Register a reusable tree family or house variant once. A venue records where many instances are placed.
3. **Keep direct imports and readable builders.** The catalog should help people find the source; it should not hide asset construction behind a universal runtime framework.
4. **Keep shared assets separate from shot composition.** The library owns reusable definitions. A venue owns its environment layout. A video package owns shot choreography, timing and deliverables.
5. **Record status and evidence.** Shared-folder placement alone does not mean an item is approved for general reuse.
6. **Migrate gradually.** Preserve approved assets and existing import paths until a deliberate refactor is needed.

## Target organization

Retain `characters/`, `animations/` and `videos/`. Add category homes as those categories become active, and narrow `render/` toward rendering infrastructure and shared presentation helpers.

This proposal is limited to reusable visual assets, their catalog, and the organization of environment/prop definitions. It does not change narration, audio, voice settings, script workflow, captions, Remotion compositions, or other project systems. Existing modules such as `narration/`, `src/`, `design-kit/`, `public/` and `teardown/` remain in place and outside this plan.

```text
multisport-short/
  characters/                 existing character models and wardrobe
  animations/                 reusable movement systems and studies
  environments/
    vegetation/               reusable tree, bush and plant families
    buildings/                reusable house and structure families
    venues/
      lakeside/               venue composition and placement data
      <new-venue>/            separate composition for each venue
  animals/                    animal models and rig definitions
  props/
    food/                     food models and variants
    decorations/              reusable set dressing and hand props
  render/                     renderer, runtime, materials, lighting, text and helpers
  asset-catalog/              manifests and generated local catalog UI
  narration/                  existing shared narration system; unchanged
  src/                        existing Remotion engine; unchanged
  videos/                     numbered, video-specific packages
```

Existing modules do not need to move immediately. In particular, treat `render/venue.js` as a candidate for a staged move when another venue needs its scenery families; update import paths deliberately and retain compatibility while dependent films are migrated.

## Asset record

Create a small schema for reusable definitions. Store source records in category-level manifests or beside an asset family; generate the aggregate index from those records rather than hand-maintaining a second inventory.

Each record should support:

- Stable ID, display name and category.
- Source file and named builder/export entry point.
- Status: `draft`, `review`, `approved` or `deprecated`.
- Variants, tags and intended visual style.
- Preview image or review page.
- First use, approving review/evidence and date when applicable.
- Dependencies on other asset IDs or shared runtime modules.
- Scale, units, orientation and relevant rig/material constraints.
- Provenance and license when an external source is used.
- Procedural parameters and seed when they affect a repeatable result.

One catalog record represents a reusable definition or family, such as `tree.poplar` or `food.apple`. It does not represent every tree or apple placed in a scene. A venue manifest records the selected IDs, variants, transforms and any seeded population settings it uses.

## Implementation phases

### Phase 1: Define the catalog and ownership rules

- Confirm the target categories and asset-record fields.
- Document when code belongs in a shared category versus a video package: shared when reuse is intended or the asset is already reused; package-local for genuinely one-off shot code.
- Define the asset review evidence needed for static models, procedural props, characters and moving props. Reuse the motion standards approval model for animated assets, with motion-specific checks retained.
- Keep `PROJECT-STATE.md` for active work and approval changes, not as a duplicate asset catalog.

**Deliverable:** a short `asset-catalog/README.md` describing categories, IDs, statuses and contribution workflow.

### Phase 2: Inventory high-value existing resources

- Add records first for the approved character and wardrobe, shared bikes, approved motion systems, the lakeside venue, its frequently reused scenery families, and the Video 005 studio, water and bacteria helpers.
- Mark experimental or not-yet-approved items accurately. Do not infer approval from use in a film’s approved motion check.
- Link each record to its source, preview/evidence and current users.
- Keep generated repetitions, such as venue tree placements, in venue configuration rather than listing each repetition in the global inventory.

**Deliverable:** a useful first catalog covering common resources, with explicit gaps documented.

### Phase 3: Separate reusable scenery from venue layout

- Keep venue placement, clustering, shoreline and town layout in the venue composition.
- Extract shape-family builders into their clear category folders when explicitly requested, while preserving existing public composition imports.
- Have the venue composition reference catalogued families and keep deterministic placement parameters with the venue.
- Compare a fresh preview of the existing video against its reviewed look before adopting the extraction.

**Deliverable:** shape definitions have category homes, the current venue remains an editable composition, and an existing video preview checks the refactor. Actual reuse by a second venue remains a later validation.

### Phase 4: Build a local searchable catalog view

- Generate a static local page from the category manifests.
- Show preview, name, category, status, source link, variants, dependencies and known video uses.
- Support filtering by category, status, tags and visual style.
- Keep direct source links visible so the UI remains a navigation aid rather than a new authoring layer.

**Deliverable:** a local asset browser that makes an asset findable without searching every source file.

### Phase 5: Add validation and workflow hooks

- Validate unique IDs, existing source paths, valid statuses, preview links and dependency references.
- Add asset IDs to scene/venue manifests and build lists where that makes the relationship explicit.
- When a shared asset changes, identify dependent venues/videos and review the affected approved outputs before adopting the change.
- Deprecate old definitions with migration notes instead of silently reusing an ID for a materially different asset.

**Deliverable:** catalog checks catch broken records and help identify impact before shared changes are adopted.

## Acceptance criteria

- A creator can search by category, name, tag or status and open a useful preview plus the source entry point.
- Each reusable asset family has one stable ID and a clear status, source and review trail.
- A venue’s dependency list identifies reusable scenery families and records placements separately from the asset definitions.
- Shared props, environment items, animals and foods have clear category homes; rendering infrastructure stays distinguishable from content.
- Existing approved video assets remain intact during migration, and affected videos are identified when shared definitions change.
- Repeated instances do not create a flood of catalog records.

## Not in scope

- Changing or moving `narration/`, narration settings, voice generation, audio mixing, scripts or the narration production workflow.
- Changing captions, Remotion compositions or video package stage gates.
- Replacing Three.js, GLB or the current rendering workflow.
- Moving every existing module at once.
- Introducing a remote database, cloud asset manager or mandatory external service.
- Cataloging every primitive mesh, generated instance or shot-local decoration.
- Automatically marking an asset approved because it appears in an approved film.

## Status

Implementation status (2026-12-26):

- **Phase 1 implemented:** added the asset-catalog rules and category ownership notes to the project/workspace guides.
- **Phase 2 implemented as a starter inventory:** six category manifests hold 22 records. Existing first-use and venue-local content is labeled accordingly; it is not implied to be a generally approved asset.
- **Phase 3 implemented for the current venue (2026-12-26, user-directed):** extracted trees and ground cover, terrain/water/shore, houses and landmarks, race-course structures, waterfront dressing, sky shapes, watercraft and the rack-bike wrapper to category modules. `render/venue.js` remains the composition and compatibility entry point; placement loops, seed and scene layout stay there. A second venue has not yet validated cross-venue reuse. Video 005 preview v10 was generated as the visual comparison; it has not been watched by Codex, and the user's visual review is pending.
- **Phase 4 implemented:** `asset-catalog/index.html` loads the category manifests and provides local search and category/status filters without adding dependencies.
- **Phase 5 implemented:** `asset-catalog/check-catalog.mjs` checks IDs, statuses, source/preview/usage/evidence paths and dependency references. It passed for 22 records across six manifests.
- The catalog page was not visually verified because the local review server was not reachable from the browser session. The HTML and data files are present; browser presentation remains unverified.
- Narration, audio, captions, Remotion compositions and video production gates were not changed.
