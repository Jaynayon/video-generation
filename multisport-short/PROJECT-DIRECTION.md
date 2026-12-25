---
config_version: 1
project_id: multisport-short
project_type: animated_multisport_explainer
settings_status: working-baseline
output:
  aspect_ratio: '9:16'
  target_duration_seconds: 45
  frame_rate: 24
  final_resolution: '1080x1920'
  status: current
story:
  focus: 'A clear, encouraging introduction to swimming, cycling and running as one continuous challenge.'
  narration_to_image: 'Each important spoken action should produce a visible action, consequence or change of scene.'
  status: preferred
direction:
  opening: 'Start with immediate visual energy; preview the three disciplines before settling into the explanation.'
  shot_coverage: 'Vary establishing, medium, detail and payoff views at meaningful narration beats.'
  camera: 'Use motivated tracking, push-ins, low contact views, overhead course views, parallax and shape-based match cuts.'
  environment_response: 'Let water, wheels, road and ground visibly respond to Mara’s movement.'
  beat_density: 'Use roughly 16–20 intentional visual beats across 45 seconds as a starting target; adapt to narration and readability.'
  status: preferred
  proposed_travelling_camera:
    status: proposed
    proposed_on: '2026-12-22'
    test: 'videos/004-five-things-first-triathlon-65s/x-sequence-test-shotlist-v1.md'
    beat_types: 'Hero beats hold 2–3 s on a full stroke, pedal or stride cycle. Insert beats run 0.4–0.8 s on a prop, a face or a point of contact.'
    rhythm: 'Two to four inserts, then one hero hold. About 26–30 beats in 45 seconds; would replace the 16–20 beat_density target if approved.'
    transitions: 'Inside one location, travel to the next beat with a fast motion-blurred camera move of 0.3–0.6 s. Between disciplines, use shape match cuts. Hard cuts only for a punchline or a time jump.'
    camera_in_shot: 'One simple move per shot, usually a slow push-in or a track with the athlete. No orbits or crane descents.'
    shot_size: 'Never two shots of the same size in a row; rotate wide, medium, extreme close-up and top-down.'
    depth: 'Every wide and medium shot has a foreground layer such as a barrier, bike rack, buoy or crowd shoulder.'
    chapter_light: 'Teal dawn for the swim, gold midday for the bike, coral late light for the run.'
    captions: 'One to three words at a time, heavier weight with a dark outline, still in the lower third.'
    bookend: 'Open on one strong object and return to it in the last frame.'
    sets: 'Needs one connected race venue (beach, transition area, road, finish chute) instead of a separate set per shot.'
visual:
  style: 'Warm clay 3D with soft continuous geometry, detailed but restrained sets, and believable athletic motion.'
  palette: 'Teal, coral, gold, ink and cream; preserve the established warm clay palette.'
  lead_model: 'characters/seamless-mara.glb'
  default_hair_color: '#171411'
  athlete_head: 'Keep all athlete heads smooth and earless. Hair, helmets and caps must cover the scalp at the crown, temples and back with no skin gaps or protrusions outside the intended edge. Exposed scalp is allowed only for an intentional bald/no-hair design; keep the face clear below the intended hairline or gear edge.'
  default_suit: 'TriScript uniform trisuit (triscript-uniform)'
  alternate_suit: 'Teal and coral; Video 003 Mara and Kai colorways are also available through characters/wardrobe/wardrobe.js'
  outline:
    treatment: 'Thin dark ink rim on visible athletes and bicycle meshes, plus contour shells on selected opaque venue scenery. Leave water and clouds unoutlined.'
    status: preferred
  scenery_finish:
    treatment: 'Painted surface maps with fine grain, seams and color variation, plus dark ink edges on selected opaque venue scenery.'
    default: 'New shared venue builds use painted-scenery-study-v1.'
    source_of_truth: 'render/painted-style.js, applied by render/venue.js.'
    legacy_override: "Pass {sceneryStyle: 'current'} to preserve the look of an existing approved scene."
    exclusions: 'Water, clouds, athletes, bicycles and the studio backdrop keep their own materials and treatments.'
    status: preferred
  shoulder_profile:
    treatment: 'Slightly broader athletic shoulders, using the Video 003 shoulder widening (its look and model work, stages 4 to 6) as the candidate reference.'
    status: proposed
  status: current
voice_over:
  language: English
  engine: Kokoro
  voice_id: am_fenrir
  current_use: 'Working male narrator default for new short-form multisport videos and future narration revisions.'
  delivery_preference: 'Keep the listener engaged: no dead air. Silence at the start and end of each clip is trimmed, lines follow each other about 0.1 seconds apart, and a pause longer than that (0.2 to 0.3 seconds) appears only where a beat or gag needs it. Direct the emotion line by line: each line, or phrase inside a line, gets its own speed (0.75 to 1.3) and punctuation. Energetic lines run fast and end in an exclamation mark; tense, confused or drained lines run slower. Aim near 220 words per minute in generated speech, about 200 overall with pauses.'
  target_words_per_minute: 220
  line_gap_seconds: 0.1
  emotion: 'Set per line in the video script (speed per line or phrase, plus punctuation). Kokoro has no emotion control. Pace correction is switched off (correct_pace: false) for a script that sets its own delivery.'
  preference_status: 'The user selected am_fenrir on 2026-12-23. On 2026-12-24 they approved the Video 004 narration v3 delivery (tight pauses, per-line emotion, 224 words per minute measured) as the standard for the project. The earlier 0.4-second gaps and 200 words per minute target are replaced.'
audio:
  mix: 'Keep narration clear and forward; use music to support motion without competing with the words.'
  effects: 'Use brief, natural accents for meaningful contact and transitions, such as splash, pedal engagement and footfall.'
  status: preferred
captions:
  placement: 'Lower safe area'
  style: 'Short, high-contrast phrases; emphasize key action words when helpful.'
  source_of_truth: 'render/text-style.js holds every number (fonts, sizes, colours, outlines, positions, entrances) for captions and for titles, number cards, chips, keywords, pills and end titles. render/captions.js and render/text-graphics.js draw them. Change the look there, not in a video, and it follows in every video that draws through them.'
  look: 'Captions: white text with a thick ink outline and soft drop shadow, centred in the lower third, a small pop on entrance. Titles and cards: Fredoka display type with ink outlines in the project palette; chips and pills in Poppins on ink. Taken from Video 004.'
  position: 'A shot may override a caption y to keep the subject clear.'
  scope: 'Video 004 and later videos use the shared text style. Videos 001 to 003 keep their own text and are not migrated.'
  rule: 'Keep faces, hands, sports equipment and contact points unobstructed.'
  status: preferred
assets:
  preserve_approved_mara_mesh: true
  preserve_scale_and_limb_proportions: true
  use_default_white_ink_suit: true
approval_gates:
  workflow: 'Follow ../WORKFLOW.md. Each stage needs approval before the next: script, narration (audio), shot list, look frame, shot stills, motion check, full render.'
  mesh_changes: 'Ask before changing the approved Mara mesh.'
  full_film_render: 'Ask before rendering a full film. Never before the per-shot stills are approved.'
  preview_revisions: 'Preserve approved previews and give revised exports distinct names.'
references:
  sample_sources:
    - 'https://www.youtube.com/watch?v=WQmHaHAlpY4'
    - 'https://www.facebook.com/share/v/1CxyGSD5Tg/?mibextid=wwXIfr'
  use: 'Study directing principles such as action-to-image alignment, varied coverage, motivated camera movement and visual cause-and-effect.'
  raw_material: 'Keep reference footage and transcripts private under teardown/; do not publish or redistribute them.'
---

# Multisport direction settings

This is the current creative-settings source for the multisport project. The YAML block gives future tooling a stable configuration shape; the notes below explain how to apply it. These values guide creative work and do not replace approval gates.

## Directing

Build the shot sequence from the narration’s verbs and consequences. A line about swimming should show a swim action; a line about steady effort should show cadence or sustained movement; a finish line should show Mara crossing it. Chapter labels alone do not carry the action.

Use a readable coverage pattern: establish the place, follow the athlete, move in for a detail or point of contact, then show the result. Change shot size or angle when the phrase or action changes. Favor motivated movement over a continuous camera orbit: track with Mara, push toward an important detail, skim the waterline, or rise to an overhead course view when the narration turns to distance.

Use match cuts to connect the disciplines where the shapes or actions support them: a splash ring to a wheel, a rotating wheel to a foot strike, or repeated strokes to cadence. Keep cuts legible and let the main subject remain easy to read.

The 16–20 beat count is a starting preference for a 45-second explainer, not a locked edit rule. Hold a shot longer when the action needs room; shorten it when the narration calls for a quick reveal.

### Proposed: travelling camera and insert rhythm

Proposed on 2026-12-22 and not approved. Until the user approves it, the settings above remain the default.

The idea is a hybrid: keep realistic athletic motion as the anchor, and wrap it in a faster, insert-driven rhythm with a camera that travels between beats. It comes from a third reference, a 78.6-second story reel that runs roughly 55–60 beats (about 1.3 seconds each, median hold about 0.9 seconds) and joins most of them with motion-blurred camera moves through connected sets instead of cuts. Its simple characters can be read in under a second; ours cannot, so the hero holds stay long and the speed goes into inserts and transitions.

The `proposed_travelling_camera` block in the settings lists the rules. Three things to know when applying it:

- Hero holds of 2–3 seconds need narration timed to leave room for the action. At the selected short-form cadence (about 220 words per minute in generated speech, about 200 overall with pauses), plan the line length and shot hold together so the main action still lands.
- The travelling camera only works across physically connected sets. Budget for the connected venue before planning a film around it.
- It is being tested on Video 004's transition-area sequence (X1–X4) before it becomes a default. If the user approves the test's look frame and motion, move these values into the main `direction`, `visual` and `captions` settings and remove this block.

## Visual identity

Keep Mara recognizable and stage believable athletic motion. Use the warm clay look and established palette with restrained, detailed environments. Set default hair to neutral near-black (`#171411`) so it reads as natural black under clay lighting. Use the TriScript uniform trisuit (`triscript-uniform`) as the default; the original white and ink suit (`race-white-ink`), teal and coral suit (`teal-coral`), and Video 003 Mara and Kai colorways (`video-003-mara`, `video-003-kai`) remain available as presets. Apply the shared dark ink rim to visible athletes and bicycle meshes, while keeping scenery unoutlined.

The broader shoulder profile is proposed, not yet the approved model default. Candidate v1 mirrors the small shoulder width edits from Video 003's Kai model (its look and model work, stages 4 to 6) without applying Kai's separate 1.05 height scale. Keep the approved Mara GLB in use until the user reviews and approves the candidate. If approved, update the shared generator and default model reference so new characters inherit the same profile.

The recent YouTube story and Facebook reel inform the directing choices: the story uses scene changes and framing to carry the narrative, while the reel visualizes claims through specific actions and close details. Keep our own art direction and original character designs.

## Narration and sound

Use Kokoro `am_fenrir` as the working male narrator default for new short-form videos. The standard delivery was approved on 2026-12-24 from Video 004's narration v3: a compact, fluent read at about 220 words per minute in generated speech (about 200 overall), with no dead air. Silence at the edges of each clip is trimmed, lines follow each other about 0.1 seconds apart, and a longer pause (0.2 to 0.3 seconds) appears only where a beat or gag needs it. Keep the baseline voice and cadence consistent, and direct the emotion line by line in the video's script file: a speed per line or phrase (0.75 to 1.3) and punctuation that carries the feeling. The shared module in `narration/` reads the voice and pace from the `voice_over` block above; a video can override them in its own script file. Kokoro accepts the voice and speed here, so emotional nuance is conveyed through per-line speed, phrase breaks and punctuation rather than an explicit emotion control. Changing punctuation does not change the approved wording.

Keep the narration in front of the music. Add short sound accents when they clarify contact or movement; avoid using effects as a substitute for showing the action.

**Music and effects are never as loud as the narrator** (rule set by the user on 2026-12-24, after effects in Video 005 mix v1 made the narrator hard to hear). This holds for the whole film, including gaps where nobody speaks. Every mix is measured against the level of the narrator's speech, and a mix that misses any of these is not offered for approval:

- While the narrator speaks, music and effects together sit at least 12 dB under the voice.
- At any moment, the loudest 0.4 seconds of music and effects together sit at least 8 dB under the voice's speaking level; effects on their own at least 10 dB under.
- The highest peak of music and effects is at least 6 dB under the voice's highest peak.

The numbers are the first working values and can be tightened after a listen. Unless a brief says otherwise, a video has one music bed that plays through the whole film; it may thin out for a beat but does not stop.

## Captions

Keep captions brief and timed to the phrase they support. Emphasize an action word when it improves comprehension, and preserve the lower safe area without covering Mara’s face, hands or the sport equipment.

## Boundaries and source notes

The approved model, scale, established palette and approved previews remain protected by the workspace instructions. New shot plans can use this file as their default, but require the approvals listed in `approval_gates` when those gates apply.

Reference footage and transcripts stay private under `teardown/`. This settings file records only the directing principles drawn from them, not transcript excerpts or copied material.

## Updating this file

The `videos/` catalog contains one numbered package per planned or created deliverable. Each package has a `SPEC.md` for scope and acceptance criteria, plus a `README.md` for dependencies, outputs and rebuild instructions. Use `videos/README.md` as the package index.

Change this file when a preference should carry into future multisport work. When the user corrects the same kind of thing a second time, propose recording it here. Mark a setting `proposed` or explain that it is inferred when it has not been confirmed. Keep temporary shot choices in the relevant film brief or edit plan, and keep progress and known issues in `PROJECT-STATE.md`.
