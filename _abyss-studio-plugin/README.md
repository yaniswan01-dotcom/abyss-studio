# Abyss Studio

Turn a voiceover into an animated **ocean-predator explainer** in the format of a deep-sea documentary channel: cartoon sharks, mosasaurs and whales with ink outlines; a small scuba diver who stands in for "you"; split-level surface shots, god rays and marine snow; torch-lit deep sea; and dark grid boards for every fact (size comparisons with a "YOU" figure, bar charts, timelines, big numbers, red "NEVER VERIFIED" stamps). Era titles mark the chapters, and polaroid freeze-frames close them. The same format also works beyond the sea, in **jungle, sky, city (day, dusk, night), desert, savanna, snow-mountain, cave and space** worlds, with outfit kits so "you" can be an explorer, arctic hiker, city walker, pilot or astronaut.

The format (pacing, shot order, transitions, motion and graphic rules) was measured second by second from a reference channel's videos. See `skills/make-video/references/format-map.md`. The plugin copies the **format**, never the channel's name, scripts, art or footage.

Built on the aiTrends 2D Studio renderer. Every frame is drawn by code (no image AI), so creatures stay consistent and text stays sharp.

## What you can say
- "Make a video from this voiceover" (`make-video`): the animation pipeline only.
- `/plan-video`: set up the project, timestamp the narration, and plan the shots in the format (`tools/format_plan.py`).
- **`/new-video`** (start here): the full guided flow. Choose resolution, aspect, duration and CTA type, then title → script → voice (+ optional real stock footage: the plugin searches Pexels, shows you numbered clips, and adds only the ones you pick) → a 20-second animation sample to approve → the full video.
- `animal-title-generator`: pick a habitat (ocean, land, sky, underground, rivers, polar, desert, prehistoric, insects, mythical), the animals, angles and formats (What If / What / Why / How / The Reason Why) and get numbered, fact-checked title lists, a uniqueness check, then the hand-off to the script. Say "give me animal title ideas".
- `write-creature-script`: writes a full, fact-checked narration script in a proven 14-beat structure (false-rule cold open with a planted callback, escalating sections, the 4-option survival test, twist, human impact, wonder, closing callback, CTA). Say "write a script about the sperm whale".
- `upload-kit`: the YouTube package for a finished video: a thumbnail image prompt in the dark teal "creature in the dark" style (see `thumbnail-prompt`), title options, description with chapters and sources, tags and a pinned comment. Runs automatically at the end of `/new-video`; say "make the upload kit".
- `thumbnail-prompt`: a copy-ready thumbnail prompt in the dark teal look of `skills/thumbnail-prompt/reference.jpg`, with 3 stacked headlines (last word red). Say "make the thumbnail prompt".
- `abyss-blender-animals`: renders realistic rigged 3D animal models (GLB/GLTF/FBX/OBJ) in Blender as transparent PNG loops with one studio look, for heroes in the painted scenes.
- House rules: `skills/new-video/references/house-rules.md` (pacing, detail budget, frozen-frame check) is applied to every new video.
- `/render-video`: build and check the scenes, show the style grid (abyss / prehistoric / arctic), preview, final render and sound.

## Contents
- `skills/make-video/`: the pipeline, references (format map, style bible, shot library, engine API, story breakdown, sound, QC, install) and the kit:
  - `engine/ocean.js`: water sets (underwater, split level, sea horizon, top-down, the deep, ice ceiling), god rays, caustics, marine snow, bubbles, splashes, torch beams
  - `engine/creatures.js`: a parametric cut-out creature system (shark, Greenland shark, mosasaur, sperm whale, humpback, placoderm, fish, squid) with jaws, teeth, glowing eyes, fog and silhouettes. New species are a short spec.
  - `engine/diver.js`: the diver rig (side, tread, top-down, over-the-shoulder, size-scale figure)
  - `engine/worlds.js`: land, air and city worlds (jungle, sky, city, desert, savanna, snow peaks, cave, space) plus props (trees, palms, clouds, buildings, lamps, cars, mountains, birds, planets)
  - `engine/detail.js`: more detail on anything (cel shadow + rim light, fur/bark/scales textures, blinking, breathing, follow-through, contact shadows, lit foliage, grass tufts)
  - `engine/toon3d.js`: cel-shaded 3D with ink outlines for real-depth shots (orbits, fly-throughs), with toon trees, ground and lighting presets
  - `engine/stage.js`: continuous scenes (one world, keyframed camera), a perspective ground plane, ground-sitting poses, horror type and a red grade
  - `engine/infographic.js`: boards, era titles, stats, measure lines, bar charts, timelines, polaroid freeze (`snapOf`), stamps, map pins, sonar rings, photo Ken Burns, reference outlines (bus, car, house)
  - `tools/format_plan.py`: a narration → shot list planner with the measured pacing and keyword-triggered shot types
  - `examples/ocean-demo/`: a 40 s reference project using every ocean shot type
  - `examples/worlds-demo/`: one shot per land, air and city world
- `skills/plan-video`, `skills/render-video`: stage commands.
- `skills/new-video`: the start-to-finish flow (setup → titles → script → voice → 20 s sample → full video).
- `skills/animal-title-generator`: the habitat-first title generator.
- `skills/write-creature-script`: the scripting skill (structure, voice, CTA, full script delivery, hand-off to the video pipeline).
- `skills/upload-kit`: the upload package skill (thumbnail prompt, description, tags, pinned comment). Each finished video is delivered in its own folder.

## Setup
First use copies the kit to `abyss-studio/` in your project and installs ffmpeg, Node packages (renderer, Three.js, fonts incl. Montserrat), headless Chromium, and Python numpy/scipy/faster-whisper. No API keys are needed.
