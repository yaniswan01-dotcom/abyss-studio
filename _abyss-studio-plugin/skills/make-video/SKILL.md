---
name: make-video
description: "This skill should be used when the user wants a narrated animal / creature / nature explainer video built in the Abyss Studio style from an existing voiceover or script, in any world (ocean and deep sea, jungle, sky, city, desert, savanna, snow mountains, cave, space): cartoon creatures with ink outlines, a small character as \"you\", depth-layered sets, dark fact boards with size comparisons, bar charts, timelines, era titles and polaroid freeze-frames, e.g. \"make a video from this voiceover\", \"animate my script\", \"animate my shark / jungle / space script\", \"make a 'why you'd never survive…' video\", or \"do the whole video\". It runs the full animation pipeline: install, timestamps, format-based shot plan (measured second-by-second pacing), style, scene building, rendering, music, SFX and the final MP4 in 16:9 or 9:16 at 720p to 4K. For the guided flow from title to video, use /new-video.\n"
metadata:
  version: "0.1.0"
  author: Abyss Studio
---

# Abyss Studio: full video pipeline (any animal, any world)

Turn a voiceover (plus an optional script) into a finished MP4 in the **ocean-documentary format**. Every frame is drawn by code (HTML canvas, plus Three.js if needed), captured frame by frame in headless Chromium and encoded with ffmpeg. No image or video AI is used, so creatures stay consistent and text stays crisp. The renderer, timestamp tools and sound engine come from aiTrends 2D Studio. The **look, the shot types and the timing grammar** are this plugin's own, measured from a reference channel second by second (`references/format-map.md`).

**Bundled resources (this skill's base directory):**
- `kit/`: the studio (renderer, engine, tools, audio, and the reference project `examples/ocean-demo`). Install it into the workspace as `abyss-studio/` (`references/install.md`).
- `references/format-map.md`: **the format** (pacing numbers, the cold open second by second, episode structure, transitions, sub-second motion, graphic grammar). Read it first.
- `references/style-bible.md`: the look (water by depth, creatures, diver, boards, do/don't).
- `references/shot-library.md`: every shot type as a code recipe, plus the scale cheat sheet.
- `references/story-breakdown.md`: `format_plan.py` → bible → concrete shot list.
- `references/engine-api.md`: the full API (core + ocean, creatures, diver, infographic).
- `references/detail.md`: **more detail** for characters, animals and surroundings (cel shadow + rim light, fur/bark/scales textures, blinking, breathing, follow-through, contact shadows, lit foliage) and when to use cel-shaded 3D (`toon3d.js`). Apply it to every hero character and every establishing shot.
- `references/worlds.md`: **other worlds** (jungle, sky, city, desert, savanna, snow, cave, space), outfit kits for "you" on land, and the walk cycle. Read it whenever the script leaves the sea.
- `references/continuity.md`: **smooth, connected scenes**: one world per scene with a keyframed camera (no teleporting), the transition table, the perspective ground plane, sitting on the ground, horror type and red grade, label timing. Read it before writing any scene that spans several shots.
- `references/sound-design.md`, `references/render-qc.md`, `references/install.md`.

Stage commands: `/plan-video` (stages 1–4) and `/render-video` (6–8). When running end to end, follow this file.

## Golden rules
1. **Keep the narration intact.** Never rewrite, add, drop or reorder spoken words.
2. **Copy the format, not the channel.** Use the structure, pacing, framing and graphic grammar. Never use the reference channel's name, logo, scripts, artwork or footage. Use photos only if the user owns or has licensed them; stock clips only from free-licence sources (Pexels) picked by the user, credited on screen.
3. **Every fact on screen, on the word.** Numbers, units, years and names appear as boards or labels, synced with `atWord`.
4. **"You" is the diver.** Keep the diver in the story shots for scale and stakes.
5. **Draft, look, fix, then render.** Open the contact sheets yourself before any long render.
6. **Three user checkpoints:** setup, style grid, and the preview before the final render. If the user is away, take the defaults and say so.
7. **Files are the truth.** Each video lives in `abyss-studio/projects/<slug>/`, and `story/shots.json` owns all timing.

## Stage 1: Intake
Ask once (AskUserQuestion when available), skipping what the user already said: the voiceover file (required), the script (timestamped, plain, or none), aspect (16:9 / 9:16), resolution (720p / 1080p recommended / 1440p / 4K), captions (default off for 16:9, on for 9:16), music (generated / own / none), SFX on or off, the title, and **any licensed images** (maps, fossils) to put in `input/images/`. Defaults: 16:9, 1080p, 24 fps, generated music + SFX, style `abyss`.

## Stage 2: Install or check
Follow `references/install.md`. Copy `kit/` to `abyss-studio/`, unless an `abyss-studio/render.mjs` already exists. Install the dependencies, then run `python tools/verify_kit.py`, `python tools/doctor.py`, and the self-test `node render.mjs --project examples/ocean-demo --sheet --scale 0.3`.

## Stage 3: Project + timeline (inside `abyss-studio/`)
```bash
python tools/new_project.py --name <slug> --voice "<voiceover>" [--script "<script>"] --aspect 16:9 --resolution 1080p --style abyss --title "<title>"
```
Then get the timestamps:
- Timestamped script: `python tools/parse_script.py --project projects/<slug> --script projects/<slug>/input/script.<ext>`
- Plain script: `python tools/transcribe.py --project projects/<slug> --script projects/<slug>/input/script.txt --lang en --model small` (the match must be ≥ 90%)
- No script: `python tools/transcribe.py --project projects/<slug> --lang en --model small` (use `base` if memory is short)

Check that `timeline/transcript.txt` ends near the voiceover length.

## Stage 4: Format plan
Run `python tools/format_plan.py --project projects/<slug> [--cold 60]`, then follow `references/story-breakdown.md`: write `story/bible.md` (species with real lengths, chapters with era titles, the callback), make every `scene` concrete, fix the types, and keep the pacing in format-map.md. Send the user a short plan summary.

## Stage 5: Style choice
Build 3 representative shots first: a split-level or underwater story shot, a creature close-up, and a board. Then run:
```bash
node render.mjs --project projects/<slug> --styles abyss,prehistoric,arctic --at <t1>,<t2>,<t3> --scale 0.5
```
Show `build/styles/style_grid.png`: **abyss** (clean teal-to-black documentary look), **prehistoric** (warmer, sunnier shallows) and **arctic** (colder, desaturated ice-blue). Save the pick in `config.json` → `style`. A custom style is a new `STYLES` entry in `engine/styles.js`.

## Stage 6: Build every shot (batches of 8–12)
Read `references/shot-library.md`, `references/engine-api.md` and `examples/ocean-demo/scenes/shots/*.js` (plus `references/worlds.md` and `examples/worlds-demo/` for land, sky, city or space scenes). Write `scenes/shots/NN_<chapter>.js` with `registerShot('<id>', { draw(g, t, info) {…} })` for every id. After each batch:
1. `node render.mjs --project projects/<slug> --sheet --scale 0.5`, then open every `build/sheets/sheet_XX.png` and check it against `render-qc.md`.
2. Check motion with `--stills a,b,c` or `--from A --to B --scale 0.4` (`build/preview.mp4`), and tile frames with `ffmpeg -i build/preview.mp4 -vf fps=4,scale=320:-1,tile=6x4 -frames:v 1 build/motion.png` to check timing at 0.25 s.

Non-negotiables: one key light per scene with `light` passed to every character and creature (detail.md), every shot moves, atmosphere in every underwater shot, colours from `mood()`/`S()`, the diver for scale, boards to scale, facts on the word, `snapOf(previous)` for freezes, and no `Math.random`/`Date.now`.

### Real footage (optional, only when the user chose "Animated + stock footage")
Follow `references/stock-footage.md`: plan 1–8 footage slots at the allowed beats, then `python tools/stock_footage.py search --project projects/<slug> --slot f01 --query "…" --note "<beat · narration>"` per slot, `python tools/stock_footage.py review …` and `node tools/footage_sheet.mjs --project projects/<slug>`. Send `input/footage/review.png` and wait for the user's picks (`f01:3, f02:none`). **Download nothing before that.** Then `python tools/stock_footage.py download --project projects/<slug> --pick …`, add `footage` (+ `"in": "cut"`, `"vignette": false`, credit) to those shots and build them with `footageShot()` from `engine/footage.js`. Label every clip truthfully.

## Stage 7: Sound
Read `references/sound-design.md`. `format_plan.py` pre-fills music sections, SFX and ambience; refine them per shot. Audition with `python audio/mix.py --project projects/<slug>`.

## Stage 8: Render and deliver
1. Preview: `node render.mjs --project projects/<slug> --from 0 --to 60 --scale 0.5` (the cold open). Show it to the user before the long render.
2. Final: `node render.mjs --project projects/<slug> --format jpeg`. Run it in the background for long videos, and share the ETA the log prints.
3. If the project has footage shots: `python tools/compose_footage.py --project projects/<slug> --video build/video_silent.mp4 --out build/video_footage.mp4`, then mix with `--video build/video_footage.mp4`.
4. `python audio/mix.py --project projects/<slug>` → `out/<title>.mp4`. With footage, list `input/footage/credits.txt` for the YouTube description.
5. QC: the duration matches, audio is present, no green frames remain, and a 1-frame-per-10-s contact sheet looks right. Send the file and say in plain words where it is.
