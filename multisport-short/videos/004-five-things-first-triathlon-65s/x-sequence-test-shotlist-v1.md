# Video 004: transition sequence test, shot list v1

**Status:** shot list approved by the user on 2026-12-23 (workflow stage 2). Stage 3 look frame for T6, `x-test/look-frame-t6-v2.png`, approved the same day. Stage 4 shot stills, `x-test/shot-stills-contact-v1.png`, approved the same day; stage 5 (motion check) is next and not started, see `STATUS-HANDOFF.md`. In the stills T7 is a high three-quarter view instead of top-down, and T4 shows Mara's upper body behind the bike, not only her legs. For the look frame the number counter was kept, the keyword and pills were left out, and captions use the one-to-three-word split below.

**Purpose:** try the proposed travelling-camera direction (`../../PROJECT-DIRECTION.md`, `proposed_travelling_camera`) on one sequence before it becomes a default. It restages the approved shots X1–X4 as an alternative. `shotlist-v1.json` is unchanged and remains the source of truth for the film.

## Fixed points

- **Window:** frames 678–989 at 24 fps (311 frames, 12.96 s), the same as X1–X4, so the test can be compared with the current staging frame for frame.
- **Narration:** unchanged, word for word and in timing. Beat boundaries sit on the measured chunk times in `narration-measurements-v1.json`.
- **Continuity:** as in `continuity.json`. No helmet until the buckle beat; the helmet is buckled before Mara's hand touches the bike; Kai stands to Mara's right in the "Where is mine?" beat; Mara runs the bike and does not mount.
- **Characters and suit:** Mara and Kai from the shared runtime in the project default suit (`triscript-uniform` since 2026-12-23; `white-ink-gradient` when this list was approved).

## Beats

Twelve beats, 1.08 s on average, against four shots at 3.24 s now. "Travel" means the camera moves to the next beat with a motion-blurred move inside the same set; the move takes the last 8 frames of the outgoing beat.

| Beat | Frames | Length | Narration | Size | What we see | Camera | Into next beat |
| --- | --- | ---: | --- | --- | --- | --- | --- |
| T1 | 678–715 | 1.54 s | "Three. Transition." | Wide | Mara runs in from the swim exit under a TRANSITION banner, wet, no helmet. A racked front wheel fills the left foreground. Number card 3. | Tracks with Mara | Travel: rises over the rack |
| T2 | 715–739 | 1.00 s | "A sea of bikes" | Top-down wide | Six rows of near-identical bikes. Mara, small, turns into the wrong row. | Static, slight drift along the rows | Travel: drops to rack level |
| T3 | 739–751 | 0.50 s | "that all" | Close-up insert | A handlebar and front wheel at rack height. | Static | Hard cut (repeat gag) |
| T4 | 751–763 | 0.50 s | "look like" | Close-up insert | An identical handlebar and wheel, identical framing, in another row. Mara's legs run past behind it. | Static | Hard cut |
| T5 | 763–800 | 1.54 s | "yours." then the 15-frame pause | Extreme close-up | Mara's face. Eyes dart left, then right. Blurred handlebars in the foreground. | Slow push-in | Travel: pulls back and drops to the ground |
| T6 | 800–851 | 2.13 s | "Where… is… mine?", held through the 6-frame pause | Medium, low | Mara between two rows looks left, looks right, puts her hands on her head. Kai, to her right, calmly unracks his bike. Racks frame both edges. | Static, ground level | Hard cut (time jump back to dawn) |
| T7 | 851–866 | 0.63 s | "Pick a landmark" | Top-down insert | Dawn light. Mara's hands lay the coral towel beside her front wheel. | Static | Hard cut |
| T8 | 866–878 | 0.50 s | (continues) | Low-angle insert | The ROW D sign against the dawn sky; Mara's pointing hand in the foreground. | Static | Match cut on the sign |
| T9 | 878–911 | 1.38 s | "for your row." | Medium | The same sign, same framing, now in race-time light. The camera tilts down to find Mara arriving at the coral towel and her bike. | Tilt down | Travel: pushes up to her chin |
| T10 | 911–939 | 1.17 s | "And buckle your helmet" | Extreme close-up | Helmet on. Fingers bring the chin strap together; the buckle clicks at about frame 925. | Static | Travel: follows her arm down |
| T11 | 939–966 | 1.13 s | "before you touch" | Close-up insert | Her hand hovers over the handlebar, then grips it. | Slight push-in | Travel: pulls back |
| T12 | 966–989 | 0.96 s | "the bike." | Medium-wide | Mara runs the bike out of the row toward the mount line. Racks streak through the foreground. | Tracks with Mara | Cut to R1 as now |

The travel into T6 takes frames 792–800, so Mara is already framed when the line starts and the hands-on-head pose is held to the cut.

## What the test covers

- **Travelling transitions:** six (T1→T2, T2→T3, T5→T6, T9→T10, T10→T11, T11→T12), one match cut (T8→T9) and four hard cuts.
- **Shot size:** no two neighbouring beats share a size.
- **Foreground layer:** every wide and medium beat has one (wheel, racks, handlebars).
- **Light:** early gold for race time, cooler dawn for T7 and T8. The light change is what sells the flashback.

## Open choices for the reviewer

1. **Hero holds are short.** Only T6 (2.13 s) reaches the 2–3 s the proposal asks for; T1, T5 and T9 are 1.4–1.5 s. The narration here runs at about 2.7 words per second and leaves no more room. The test can show whether the rhythm works, but not what a true 2–3 s hero hold feels like. A swim or bike sequence with slower narration would be needed for that.
2. **On-screen extras.** I suggest keeping number card 3 and the 3/5 counter, and dropping the "the bike maze" keyword and the PICK A LANDMARK and HELMET FIRST pills for the test. With heavier captions and inserts showing the same thing, they would crowd the frame.
3. **Captions.** One to three words at a time: "Three." / "Transition." / "A sea" / "of bikes" / "that all" / "look like" / "yours." / "Where…" / "is…" / "mine?" / "Pick a" / "landmark" / "for your row." / "And buckle" / "your helmet" / "before you" / "touch" / "the bike." Word-level timing has not been measured; only chunk timing exists.
4. **T3 and T4 at 0.5 s each** are the fastest beats we have tried. If they do not read at the motion check, they merge into one 1.0 s sideways move along the row.

## What it needs built

- **One connected transition set:** swim-exit entry with banner, six rack rows with bikes (the existing rows can be reused), the ROW D sign, the coral towel, and an exit lane toward the mount line. All twelve beats are filmed inside it.
- **Camera travel with motion blur.** The runtime has no motion-blur pass yet. How to produce it (a post pass or accumulated sub-frames) is undecided and has not been tried.
- **Two light setups** for the same set: race-time and dawn.
- **New close-up poses:** eye darts, buckle fingers, hand to handlebar, hands laying the towel. The approved Mara mesh stays as it is. Hand and finger detail at extreme close-up has not been checked on the current model and may limit T7, T10 and T11.

## Next steps

After this shot list is approved: a look frame from T6 (it shows both characters, the racks, the foreground layer and the new caption style), then one still per beat, then a motion check of the six travelling transitions and of T3–T4.
