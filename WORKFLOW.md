# Video production workflow

This is the process for every new video in this workspace, from idea to final export. It applies to all projects. Project files add their own settings and checks; they do not replace these stages.

The principle: catch each problem at the cheapest stage where it can be seen. Words are cheaper to change than stills, stills are cheaper than motion, and motion is cheaper than a full render.

**The words come first, then the audio, and the picture is built around both.** The script is finalized, then the narration is generated from it, measured, listened to and locked. Shot lengths, cuts, caption times, music and sound effects all follow the timing of the spoken audio, so no shot list exists before it. An estimate is never a substitute for the measured audio.

## What the user provides

A short brief is enough. Do not ask for a full script or shot list up front; draft them and let the user react.

```markdown
# Brief: <working title>
- Idea: one sentence.
- Viewer and feeling: who it is for, and what they should feel at the end.
- Length and format: for example 30 s, vertical 9:16.
- References: two or three stills, each with a note saying what to take from it (framing, pacing, caption style).
- Fixed points: any line to keep word for word, any shot already decided.
```

Save it as `BRIEF.md` in the video's numbered package. If something needed to start is missing, ask once, in one message, before drafting. Settings not mentioned in the brief come from the project's `PROJECT-DIRECTION.md`.

A link to a reference video is not usable on its own. Ask for stills with notes.

## Stages

Each stage ends with something the user can look at and an explicit approval. Do not start a stage until the one before it is approved. Approval of one stage is not approval of the next.

| # | Stage | What the agent produces | What the user approves |
| --- | --- | --- | --- |
| 1 | Script | A first draft from the brief, then a polish pass before it is shown: the narration as plain text, a few words beside each line on what the viewer would see, each line's estimated spoken time, and a word count and estimated duration against the project's words-per-minute target. The estimates are a guide only | The words. Approval locks the wording |
| 2 | Narration | The audio generated from the approved script with the shared narration module: measured per-line and per-phrase timings, the measured pace and total length against the project target, and a note of any staged pauses | How it sounds. The user listens. Approval locks the audio and its timings |
| 3 | Shot list | One table row per shot, built from the locked timings: what we see, what the subject does, camera, caption, start and end taken from the audio, and any minimum hold the action needs. For every shot with movement, a motion plan: which library motion it uses (or that a new one is needed), how far and how fast the subject travels, whether the camera travels with it, and each contact and its frame. With it, an assessment (each shot's action beats against its length, and how neighbouring shots cut together) and a build list: every set, prop, character, outfit and graphic the video needs, marked as existing in the shared folders or to be built | That each line of narration has a visible action and fits its time, the list of new motions to build, and the list of sets, props and graphics to build |
| 4 | Look frame | One still from one representative shot: final colour, lighting, character, caption style | The look. This becomes the visual standard for the video |
| 5 | Shot stills | A contact sheet with one still per shot at its midpoint, plus a second still for any shot whose action changes | Framing and staging of every shot. The user marks shots to fix; only those are redone |
| 6 | Motion check | A low-resolution clip at real speed of every shot in which anything moves, a frame strip of each (every second frame for cycles and contacts), and the motion measurements | That every shot moves believably and the action reads. The user watches the clips |
| 7 | Full render | The final export, its contact sheet and the QC report | The video |

Rules for the stages:

- Stage 2 is not approved from an estimate. Generate the audio with the shared narration module, report the measured pace and total length, and ask the user to listen. If the measured pace misses the project target, report it; do not widen the tolerance to pass.
- Use one narration tool for every video. A video may override the voice or pace in its own script file and must say so; it does not get its own generator, voice or speed settings.
- Stage the timing in the narration, not the edit. A pause, a beat or a slowed line that a gag needs belongs in the narration (as a pause or phrase break) so the shots follow it. If a shot cannot be staged in the time its line allows, change the line or its pauses and go back to stage 1 (new words) or stage 2 (new pauses or pace). Do not stretch or retime the audio to fit a shot.
- Once a stage is approved, a change to it reopens that stage and every later one. New words reopen the script (stage 1) and with it the narration; a new voice, pace or pause reopens the narration (stage 2); either way the shot list and everything after it are affected. Say which approved artifacts it affects and get the change approved.
- Look frames and framing of stills do not depend on timing and may be worked on while the script or narration is open, but they are not final until the shot list is approved. Midpoint stills and motion checks use the locked timeline.
- No full render before stage 6 is approved. A full render is the most expensive step and should hold no surprises. Stills cannot show motion: a film whose stills are approved but whose motion has not been watched is not ready to render. A full render made anyway (for example to try a machine) is a test, is named as one, and is not reviewed as the film.
- The motion check covers every shot with movement, not a sample. Animation is what the viewer watches; it gets the most thorough check in the workflow. The rules for believable movement are in the project's motion standards (multisport: [`multisport-short/animations/MOTION-STANDARDS.md`](multisport-short/animations/MOTION-STANDARDS.md)).
- Build one shot at a time. Each shot has its own setup and update code, is rendered and looked at alone, and is then added to the film. Do not write all shots in one pass.
- Check the project's asset catalog and domain folders for every needed character/model, animation, environment, prop and graphic. Reuse a compatible existing asset; do not rebuild or copy it into a video's package.
- Reuse is the default, not a limit: there is no fixed number of new assets a video may need. Put each standalone model or asset in its project domain folder, even when this is its first video: character models in `characters/`, motions in `animations/`, environments in `environments/`, and props in `props/` (create a clear category folder when needed). Record reusable definitions in the asset catalog with an honest draft/review status. Keep video-specific staging, composition and genuinely one-off shot objects in the numbered package. A first use in Video 006 does not by itself make an asset video-local.
- Name everything to build in the shot list's build list before building shots, identify its intended source folder, and get that list approved with the shot list. Build missing assets as needed; show new models and static assets in the look frame or shot stills before shots that need them. Do not discover a missing set or prop while building a shot.
- When a shot needs a motion the library does not have, build a new one in the project's animation library. Do not bend an unsuitable existing cycle to fit or write motion code as a one-off inside the video package. Check and approve the new motion on its own (key poses, then a review clip the user watches), add it to the motion catalog, and only then use it in the shot. The shot list names every new motion needed so it can be built before dependent shots.
- When a later stage forces a change to an earlier one (a line that cannot be staged, for example), go back, change the earlier artifact, and get that change approved.

## Checks by stage

Each stage has its own checks. Before asking for approval, run them, report each result, and list any check not run with the reason. A stage with a failed check, or a "not verified" check on something the viewer sees or hears, is not put forward for approval. The project's checklist, with the rules and how each is checked, is its quality-checks file (multisport: [`multisport-short/GUIDELINES-QC.md`](multisport-short/GUIDELINES-QC.md)).

| Stage | The checks, in short |
| --- | --- |
| 1 Script | Fixed lines kept word for word; hook in the first line; one idea per line that a picture can show; lines sized for their picture; reads aloud cleanly; the last line pays off; word count and estimate reported; the wording is the final text |
| 2 Narration | Made with the shared tool and the project voice (or a declared override); matches the approved script; measured pace and length reported against the target; no dead air; delivery suits each line (the user listens) |
| 3 Shot list | Built from the measured timings; contiguous frame ranges and the right total; minimum holds; every narration line has a visible action; continuity written and consistent; a motion plan for every moving shot, with travel that fits the set and the time; the library searched before a new motion is asked for; each shot's action fits its length; neighbouring shots cut together; what each line names is seen; a build list of sets, props and graphics marked existing or to build |
| 4 Look frame | Matches the project direction; shared defaults (outline, suit, text style) applied; brightness and saturation targets set from it |
| 5 Shot stills | One line per shot on what the viewer sees; subject and head in frame; text clear of faces, hands, equipment and safe zones; gear, coverage and planned contacts right at the still; no empty void; brightness and saturation within targets |
| 6 Motion check | Every moving shot watched as a clip; no sliding feet, hands or wheels; travel matches the cycle; bodies bend through the joints and keep a support; falls follow gravity; props move with what holds them; every action in the shot list is built; rig and contact rules hold over time; library motions used and approved; actions land on their words; text stays clear as the subject moves |
| 7 Full render | Frame count, format and cuts match the shot list; speech under every caption and no orphan captions; loudness and music; per-shot brightness and saturation; end-card motion; the approved narration is in the mix; report, contact sheet and handoff delivered |

## Rules for agents

### Show evidence, not claims

- Before reporting a visual result, open the rendered still and describe what is in it, including anything that looks wrong. "It rendered without errors" is not a visual result.
- Compare new stills against the approved look frame. Report differences.
- A check measures the output, not the source. Finding a function name in the code, or a setting in a file, does not show that the picture is right. A motion check is passed by positions measured from the posed scene or by frames that were opened and described.
- Motion is judged from consecutive frames or a clip. A still, or a strip of widely spaced stills, cannot pass a motion check.
- A check that could not be run is reported as "not verified", with the reason. For anything the viewer will see, "not verified" blocks the next stage in the same way a failure does. "Pending" is not a pass.

### Fix causes, not symptoms

- When something looks wrong, find out why before changing anything. If a previous video looked right with the same code, find what differs.
- Do not adjust output to satisfy a check (grading the picture to reach a brightness number, loosening a threshold). Report the failing check and its cause.

### Keep state true and sessions short

- Start a new session for each video. Read the project's `AGENTS.md`, `PROJECT-DIRECTION.md` and the package's `STATUS-HANDOFF.md`; do not rely on memory of earlier sessions.
- At the end of a session, update `STATUS-HANDOFF.md` to what is true now: the stage reached, what was approved, what is not verified, and the next step. Describe only outputs that exist. Never write that something is "in progress" or "rendering".
- Keep status files to the current state. History belongs in Git.

### Keep preferences in one place

- Lasting preferences live in the project's `PROJECT-DIRECTION.md`. When the user corrects the same kind of thing a second time, propose adding it there.
- A brief can override a project setting for one video. Say so in the brief, and do not change the project setting unless the user asks.

## Package contents

A video's numbered package holds, as they come to exist:

- `BRIEF.md`: the user's brief.
- The narration script with its picture notes (stage 1), its generated audio and measurement file (stage 2), then the shot list built from them, with its motion plan and build list (stage 3).
- `look-frame.png` (stage 4) and the latest shot-still contact sheet (stage 5).
- The motion-check clips, frame strips and measurements (stage 6).
- The film source, one current export, its contact sheet and its QC report (stage 7).
- `STATUS-HANDOFF.md`: current state only.

Superseded exports and stills go to the archive folder described in `AGENTS.md`, not into Git.
