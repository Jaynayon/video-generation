---
name: preview-video
description: Build a low-resolution preview of a video in this workspace and hand back the command for the full render. Use whenever the user asks to preview a video, see how a video looks or plays, check pacing or timing before rendering, build a draft or proof copy, or types /preview-video, with or without a video number (for example "preview 004" or "preview the triathlon one"). Do not use it to make the final full-resolution export; the user runs that themself from the command this skill returns.
---

# Preview a video

Builds the small preview of one video package and tells the user how to make the full render themself. The preview is quick and cheap; the full render is long and needs no assistant, so the user runs it in their own terminal.

## 1. Pick the video

Video packages live in `multisport-short/videos/`, one numbered folder each (for example `004-five-things-first-triathlon-65s`).

- If the user gave a number or a name, match it to one folder.
- If they gave nothing, use the video named under "Active work" in `multisport-short/PROJECT-STATE.md`.
- If more than one folder fits, ask which one. Do not guess.

## 2. Check that the video can make a preview

The preview is an option of the package's own `render.mjs`. Search that file for `--preview`.

If it is not there, stop. Tell the user this video has no preview build yet, and that Video 004's `render.mjs` shows how it is done. Do not run `render.mjs` without `--preview` as a substitute: that starts the full render, which is slow and may not be approved yet.

## 3. Build it

Run from `multisport-short/`, in the background, with the output sent to a log file in the scratchpad so the per-second progress lines do not fill the conversation:

```bash
cd multisport-short && node videos/<package>/render.mjs --preview > "<scratchpad>/preview-<package>.log" 2>&1
```

It usually takes a few minutes. When it finishes, read only the end of the log (about the last 25 lines) and the one line near the top that starts with `Drawing frames with:`.

If the command fails, show the error lines from the log and stop. Common causes: `npm install` has not been run in `multisport-short/`, or the package's audio mix file is missing.

## 4. Report

Keep it short. Give the user:

1. The preview file as a clickable link (it is written to the package's `qc/` folder as `first-tri-preview-<version>.mp4` or the package's equivalent name), and send it with the file-sending tool if one is available.
2. How long the build took and whether frames were drawn by the graphics card or by software, both from the log.
3. The full-render command exactly as the script printed it, in its own fenced `powershell` block, with one line saying it is run from `multisport-short/` and that they can run it themself without an assistant.

Say plainly that the preview was built but not watched: you cannot play video, so you have not judged the motion or the sound.

Do not run the full render. The workspace rules require the shot stills and the motion check to be approved first, and the point of returning the command is that the user runs it when they are ready.
