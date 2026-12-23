# Shared narration

One narration module for every multisport video. It reads the voice and the pace from the `voice_over` block of [`../PROJECT-DIRECTION.md`](../PROJECT-DIRECTION.md), so a video does not name the voice itself.

Run from `multisport-short/`.

## Script file

Keep a `narration.json` in the video's package:

    {
      "target_seconds": 10,
      "lines": [
        "Here's one tip that will dramatically increase your swimming speed.",
        {"id": "punch", "text": "Buy a new bike.", "pause_before": 0.8}
      ]
    }

A line is a string or an object. Object fields: `id` (used for the file name; defaults to `L01`, `L02`, ...), `text`, `pause_before` in seconds (default 0.4 between lines), and `speed`, a multiplier for that line only.

Use a complete sentence or natural phrase as each line. Each line is synthesized separately, so splitting one sentence into several fragments resets its phrasing and can sound choppy.

A video whose brief calls for a different voice or pace sets `voice` or `words_per_minute` at the top of its script file. The outputs then record `overrides_project_settings: true`.

## Script stage: estimate

    node narration/cli.mjs estimate videos/<package>/narration.json

Prints the word count, the estimated duration at the target pace, and, when `target_seconds` is set, the word budget and whether the script fits. No audio is made. Report these numbers with the script.

## Generate

    node narration/cli.mjs generate videos/<package>/narration.json v1

Writes next to the script file:

- `voice-lines-v1/<id>.wav`, one file per line
- `narration-v1-24k.wav`, the full narration with the pauses (a pre-mix intermediate; Git ignores it)
- `narration-measurements-v1.json`, with the start and end time of each line and the measured words per minute

The module speaks every line once and measures the pace. If the pace misses the target by more than 10%, it speaks every line once more at a corrected speed (limited to 0.7 to 1.3). If the result is still outside the range, `within_target` is `false`: report it, and do not widen the tolerance to pass.

It refuses to overwrite existing outputs. Use a new version name for a revision.

## From code

    import {loadVoiceSettings, estimateScript, generateNarration} from '../../narration/narration.mjs';

## Status

The script handling, pace correction and file writing were tested with a stand-in voice on 2026-12-22. The real Kokoro model and male presets were run for audition samples on 2026-12-23, verifying that the model loads on this machine. The shared CLI correction loop has not yet been run end to end with the new `am_fenrir` / 200 WPM project defaults.

Videos 001 to 004 keep their own generator scripts, which made their existing audio. New videos use this module.
