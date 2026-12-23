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

## Standard delivery

Approved 2026-12-24 from Video 004's narration v3. It is the project default; `../PROJECT-DIRECTION.md` holds the values.

- **No dead air.** Silence at the start and end of every clip is trimmed (`trimSilence`). Lines follow each other `line_gap` apart, 0.1 s by default. Add a longer `pause_before`, or a `pause_after` on a phrase, only where a beat or gag needs it, usually 0.2 to 0.3 s.
- **Emotion per line.** Kokoro has no emotion control. Give each line a `speed`, or each phrase its own `speed`, from 0.75 to 1.3, and write the punctuation to carry the feeling ("!" on energetic lines, "…" on hesitation). Fast for excited, slower for tense, confused or drained. Punctuation changes are not wording changes.
- **Pace.** The target is about 220 words per minute in generated speech. A script that sets its own per-line speeds also sets `"correct_pace": false`, so the automatic correction pass does not flatten them; the measured pace is still reported against the target.
- Script-level options: `line_gap` (seconds), `correct_pace` (false to skip the correction pass), `base_speed`, `voice`, `words_per_minute`.

## Phrases: staged beats inside one line

For a line that needs its own timing (a gag, a held pause), give `phrases` instead of `text`. Each phrase is spoken separately, with a silent gap after it:

    {"id": "X2", "phrases": [{"text": "Where…", "speed": 0.85, "pause_after": 0.2}, {"text": "is…", "speed": 0.85, "pause_after": 0.2}, {"text": "mine?", "speed": 0.95}]}

The measurements file then lists each phrase's start and end time, so shots and captions can follow them. Pauses count in the line's length but not in its measured words per minute.

## Narration comes first

Per [`../../WORKFLOW.md`](../../WORKFLOW.md), the narration is generated, measured and listened to before a shot list exists. The shot list, caption times and music follow the measured timings in `narration-measurements-<version>.json`; an estimate is never used in their place.

## Script stage: estimate

    node narration/cli.mjs estimate videos/<package>/narration.json

Prints the word count, the estimated duration at the target pace, and, when `target_seconds` is set, the word budget and whether the script fits. No audio is made. Report these numbers with the script, and treat them as a guide only: the estimate assumes the target pace, while a voice at normal speed can run well below it (`am_fenrir` measured about 146 words per minute at speed 1; per-line speeds of 0.75 to 1.3 gave about 224). The measured audio decides the length.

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

The standard delivery above was run end to end with Kokoro `am_fenrir` on Video 004's script (narration v3, 44.7 s, 224 words per minute, silence 20% of the audio) and approved by ear by the user on 2026-12-24. Not run with it: the automatic correction pass at the new 220 target, and a script that sets no per-line speeds.

Videos 001 to 003 keep their own generator scripts, which made their existing audio. Video 004's film still uses its older audio until its shot list is rebuilt around narration v3. New videos use this module.
