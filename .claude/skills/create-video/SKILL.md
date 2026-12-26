---
name: create-video
description: Start a new video in this workspace - set up its numbered package from a short brief and lay out every part the video needs, in order, with what the user approves at each. Use whenever the user wants to create, start, begin, set up or initialize a new video, Short, Reel or film, gives an idea or brief for one, asks "what do we need to make a video about X", or types /create-video. Also use when resuming a video that has a package but no approved script yet. Do not use it to preview or render an existing video (use preview-video) or to fix shots in a video already past its shot list.
---

# Create a video

This skill starts a video properly: it makes the package, records the brief, and walks the parts in the order the workspace requires. It does not replace the workspace's own rules. Those live in three files, and they win if this skill and they ever disagree:

- `WORKFLOW.md` - the seven stages and what the user approves at each.
- `<project>/GUIDELINES-QC.md` - the checks for each stage.
- `<project>/animations/MOTION-STANDARDS.md` - how movement must behave, and the catalogue of library motions.

Read them at the start. Also read the project's `AGENTS.md`, `PROJECT-DIRECTION.md` and `PROJECT-STATE.md`. The only registered project today is `multisport-short/`; paths below assume it.

Why the order matters: each problem is cheapest to fix at the earliest stage that can show it. Words are cheaper than audio, audio than stills, stills than motion, motion than a render. Past videos went wrong when a later stage was started before the earlier one was settled, so the skill's main job is to keep the parts in order and name what is missing before building anything.

## Part 0. Take the brief

A short brief is enough. If the user gave an idea in chat, turn it into the brief yourself and show it back; do not ask them to write one. Ask only for what is missing and needed to start, once, in one message.

```markdown
# Brief: <working title>
- Idea: one sentence.
- Viewer and feeling: who it is for, and what they should feel at the end.
- Length and format: for example 30 s, vertical 9:16.
- References: two or three stills, each with a note on what to take from it.
- Fixed points: any line to keep word for word, any shot already decided.
```

Anything the brief does not say comes from `PROJECT-DIRECTION.md` (voice, pace, look, suit, caption style). A link to a reference video is not usable on its own; ask for stills with notes.

## Part 1. Set up the package

1. Find the next number in `multisport-short/videos/README.md`. The folder is `<NNN>-<short-slug>-<length>s`, for example `005-first-open-water-swim-30s`. The number never changes once given.
2. Create the folder with:
   - `BRIEF.md` - the brief.
   - `narration.json` - empty script file for the shared narration tool (see `multisport-short/narration/README.md` for its fields).
   - `STATUS-HANDOFF.md` - current state only: stage reached, what is approved, what is not verified, next step.
   - `README.md` - what the package holds and the commands to rebuild it, added to as files appear.
3. Add a row to `multisport-short/videos/README.md` and an "Active work" line to `PROJECT-STATE.md`.

Do not copy another video's package as a starting point. Shared code is imported from `characters/`, `animations/` and `render/`; a package holds only that video's own scenes.

## Part 2. The parts, in order

Work one part at a time. Each ends with something the user can look at or listen to, the stage's checks reported, and an explicit approval. Approval of one part is not approval of the next. Before asking for approval, run that stage's checks from `GUIDELINES-QC.md` and report each one; anything not checked is "not verified".

| # | Part | What you produce | What to watch for |
|---|---|---|---|
| 1 | Script | Draft from the brief, then polish before showing it: the lines, a few words beside each on what the viewer would see, each line's estimated spoken time, word count and estimated length (`node narration/cli.mjs estimate ...`) | Hook in the first line. One idea per line. A line under about 1.5 s can carry only one simple action; a line whose picture needs longer gets more words or a marked pause. Fix it here, not in the edit. |
| 2 | Narration | Audio from the shared tool (`node narration/cli.mjs generate ...`), the measurements file, measured pace and length | The user listens; a number cannot approve this. No dead air. Once approved the audio is locked: nothing later stretches or retimes it. |
| 3 | Shot list | One row per shot with start and end taken from the measured audio; a motion plan for every moving shot; the assessment; the build list | See "Part 3" below. This is where missing pieces are named. |
| 4 | Look frame | One still of one representative shot in final colour, light, character and caption style | This becomes the visual standard. New sets and props from the build list are shown here or in the stills. |
| 5 | Shot stills | A contact sheet, one still per shot at its midpoint, a second where the action changes | Open the sheet and write one line per shot on what is actually in it. |
| 6 | Motion check | A clip, a frame strip and measurements for every shot in which anything moves | Animation is the heart of these films. Stills cannot pass this. The user watches the clips. |
| 7 | Full render | The export, its contact sheet and the QC report | Only after part 6 is approved. The user can run it themself; see "Preview and render". |

If a later part shows that an earlier one is wrong (a line that cannot be staged in its time, for example), go back, change the earlier part, and get that change approved. Say which approved parts it reopens.

## Part 3. What the shot list must settle

Most of a video's trouble is decided here, so do not treat the shot list as a table to fill in. Before asking for its approval, it carries four things.

**Assessment.** For each shot: its action beats with the frames each needs (wind-up, action, settle) against the shot's length; how it cuts with its neighbours (the subject starts roughly where the last shot left them, moving the same way across the screen); and that whatever the line names is in frame and not hidden when it is spoken.

**Motion plan.** For every shot in which something moves: which library motion it uses, how far and how fast the subject travels, whether the camera travels with it, and each contact with its frame. Check that the travel fits the set and the shot's length at the motion's real speed.

**Library check.** Search the project's asset catalog and domain folders for every needed model/character, motion, environment, prop and graphic. For motion, also check the catalogue in `MOTION-STANDARDS.md` and the `animations/` folders. Say what you checked and identify compatible existing assets by source path. Reuse is the default, not a limit: there is no fixed count of new assets for a video. Plan each missing asset the video needs. A standalone character/model belongs in `characters/`, a reusable motion in `animations/`, an environment in `environments/`, and a prop in `props/`; create a clear category folder if the project does not have one. The fact that an asset first appears in this video does not make it package-local. Do not bend an unsuitable cycle to fit or plan one-off motion code inside the package.

**Build list.** One list of everything the video needs on screen - sets, props, characters/models, outfits, graphics such as signs and cards - each marked "exists" with the source file (open it to confirm), or "to build" with its intended domain folder. Reserve the numbered video package for shot composition and genuinely one-off objects that belong only to this film. A new standalone asset is not put under the video package just because this video needs it first.

Then give the user two short lists to approve with the shot list: **new motions to build** and **models, sets, props and graphics to build**. New library motions are built in `animations/`, approved on their own (key poses, then a review clip the user watches), added to the motion catalogue, and only then used in a shot. New static models and assets are built in their domain folders, recorded in the asset catalog when they are meaningful definitions, and shown at the applicable look-frame or stills review before use.

## Building shots

- One shot at a time: its own setup and update code, rendered and looked at alone, then added to the film.
- Let a library motion place the character. Never set a cycle's phase and the character's position separately; that is what made earlier videos run on the spot.
- Measure motion from the posed scene (foot slip, speed over the ground, wheel roll, hand-to-prop distance), not by finding a function name in the source.
- When something looks wrong, find the cause before changing anything, and do not loosen a limit to pass a check.

## Preview and render

Give the package a `render.mjs` modelled on `videos/004-five-things-first-triathlon-65s/render.mjs`: it refuses to overwrite an export, draws on the graphics card when it can, and has a `--preview` option that builds a 540x960 film with sound and prints the full-render command. With that in place the `preview-video` skill works for the new video, and the user can run the full render in their own terminal without an assistant.

## Ending every session

Update the package's `STATUS-HANDOFF.md` and `PROJECT-STATE.md` to what is true now: the part reached, what was approved, what is not verified, the next step. Describe only outputs that exist. Commit only when the user asks.

## What to tell the user when the skill starts

After parts 0 and 1, report briefly: the package path, the brief as recorded, any setting taken from the project defaults that they might want to override, and that the next thing they will see is the script draft. Then draft the script and stop for their approval. Do not run ahead into narration.
