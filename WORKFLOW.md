# Video production workflow

This is the process for every new video in this workspace, from idea to final export. It applies to all projects. Project files add their own settings and checks; they do not replace these stages.

The principle: catch each problem at the cheapest stage where it can be seen. Words are cheaper to change than stills, stills are cheaper than motion, and motion is cheaper than a full render.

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

| # | Stage | What the agent produces | What the user approves | Older gate name |
| --- | --- | --- | --- | --- |
| 1 | Script | Narration as plain text, with word count and estimated duration against the project's words-per-minute target | The words | Gate 1 |
| 2 | Shot list | One table row per shot: what we see, what the subject does, camera, caption, duration | That each line of narration has a visible action | Gate 1 |
| 3 | Look frame | One still from one representative shot: final colour, lighting, character, caption style | The look. This becomes the visual standard for the video | Gate 2 |
| 4 | Shot stills | A contact sheet with one still per shot at its midpoint, plus a second still for any shot whose action changes | Framing and staging of every shot. The user marks shots to fix; only those are redone | Gate 2 |
| 5 | Motion check | Low-resolution clips of only the shots with difficult action or timing | That the action reads | Gate 2 |
| 6 | Full render | The final export, its contact sheet and the QC report | The video | Gate 3 |

Rules for the stages:

- No full render before stage 4 is approved. A full render is the most expensive step and should hold no surprises.
- Build one shot at a time. Each shot has its own setup and update code, is rendered and looked at alone, and is then added to the film. Do not write all shots in one pass.
- Reuse approved pieces. Characters, sets, motion cycles and caption styles live in the project's shared folders and are imported, not rebuilt or copied from another video's package.
- When a later stage forces a change to an earlier one (a line that cannot be staged, for example), go back, change the earlier artifact, and get that change approved.

## Rules for agents

### Show evidence, not claims

- Before reporting a visual result, open the rendered still and describe what is in it, including anything that looks wrong. "It rendered without errors" is not a visual result.
- Compare new stills against the approved look frame. Report differences.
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
- The script and shot list (stages 1 and 2).
- `look-frame.png` (stage 3) and the latest shot-still contact sheet (stage 4).
- The film source, one current export, its contact sheet and its QC report (stage 6).
- `STATUS-HANDOFF.md`: current state only.

Superseded exports and stills go to the archive folder described in `AGENTS.md`, not into Git.
