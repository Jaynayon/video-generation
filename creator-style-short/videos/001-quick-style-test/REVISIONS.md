# Quick style test: revision log

The story, cast and greenhouse are original. The three Ricks Clips Shorts were used only to measure the visual grammar. Each full render was measured with reverse-video using `--stems off --ocr off`; detail uses the same full-size edge-pixel script on ours and theirs.

Before v1, the still review caught a hidden seed and Nori, an overbright bell, and a cropped closing character. Those composition issues were corrected before the first full render.

## Full-render rounds

| Pass | Largest gap and change | Brightness | Saturation | Face on screen | Edge pixels |
| --- | --- | ---: | ---: | ---: | ---: |
| v1 | Darker than the references; baseline full render | 0.305 | 0.425 | 39.3% | 2.67% |
| v2 | Lifted mids with gamma | 0.436 | 0.331 | 42.9% | 2.80% |
| v3 | Raised saturation while keeping the chosen hues | 0.436 | 0.388 | 42.9% | 2.79% |
| v4 | Let Nori leave after the bell, leaving the later beats to the sun and props | 0.433 | 0.393 | 10.7% | 2.79% |
| v5 | Reshaped the glowing dome into a smaller handbell; the darker grade fell below target | 0.391 | 0.311 | 10.7% | 3.05% |
| v6 | Separated the bell highlight from the greenhouse window glow | 0.407 | 0.383 | 10.7% | 2.98% |
| v7 | Gamma correction overshot brightness and reduced saturation | 0.460 | 0.346 | 10.7% | 2.98% |
| v8 | Balanced gamma and saturation; current export | 0.432 | 0.388 | 10.7% | 2.97% |

The three reference values are brightness 0.432–0.521, saturation 0.386–0.461, face presence 2.7–14.0%, and edge pixels 1.61–3.39%. v8 is inside those ranges. Its 8.5 cuts/min is inside the references' 8.3–21.8 range; measured camera movement is 100% handheld push/pull, slightly above the references' 77.0–98.6% share.

## Scores

These are my subjective scores, out of 10, against the keep pile and the provisional choices in `PILES.md`. Sound is not scored because the film is silent.

| Pass | Look | Motion | Edit pace | Captions | Sound | Story |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| v1 | 6 | 7 | 8 | 7 | N/A | 7 |
| v2 | 7 | 7 | 8 | 7 | N/A | 7 |
| v3 | 7.5 | 8 | 8 | 7.5 | N/A | 7.5 |
| v4 | 8 | 8 | 8 | 7.5 | N/A | 8 |
| v5 | 7.5 | 8 | 8 | 7.5 | N/A | 8 |
| v6 | 8 | 8 | 8 | 7.5 | N/A | 8 |
| v7 | 7.5 | 8 | 8 | 7.5 | N/A | 8 |
| v8 | 8.5 | 8 | 8.5 | 7.5 | N/A | 8.5 |

## For you to judge

- **Story and script:** the original 17-word line and word timings are provisional. No narration recording was supplied, so the timing is not verified against speech. A user recording and word timing can be added at no generation cost.
- **Sound:** the render has no voice, music or effects, and the reference audio was not fetched. No audio or credits were used. User-supplied or explicitly approved sound can be added in another pass.
- **Your look:** the cast, greenhouse, palette and font are provisional defaults. Keep or change them for the next Short.

## Honest limits

Caption placement and one-word grouping were seen in opened sheets. Caption OCR was disabled after it stalled on the reference videos, so OCR and exact caption-to-voice lead remain unverified. Speech pace, pauses, music, effects, loudness and true peak are unverified because no audio was measured.
