---
name: render-video
description: "This skill should be used when the user runs /render-video or asks to \"build the scenes\", \"check the shots\", \"show me a contact sheet\", \"preview the cold open\", \"render the video\", \"render in 4K / 9:16\", \"add the music\", or \"export the final MP4\" for an Abyss Studio project. It writes or repairs shot code in batches with contact-sheet QC, checks motion at 0.25 s, runs the style grid, the preview and the final render (in chunks on low-memory machines), and mixes the sound.\n"
metadata:
  version: "0.1.0"
  author: Abyss Studio
---

# /render-video: build, QC, preview, final render, sound

Work inside `abyss-studio/` on the active project (ask which one if there are several). The references are in `../make-video/references/` relative to this skill's base directory. Read `shot-library.md`, `engine-api.md`, `style-bible.md`, `render-qc.md` and `continuity.md` before writing or fixing scenes.

1. **Build or repair shots** in batches of 8–12. `node render.mjs --project projects/<slug> --sheet --scale 0.4` lists MISSING shots and errors and writes `build/sheets/*.png`. Open every sheet, fix, and repeat. Check motion with `--from A --to B --scale 0.4` and a 4 fps tile of `build/preview.mp4`.
2. **Style grid** (if no style was chosen yet): `--styles abyss,prehistoric,arctic --at t1,t2,t3 --scale 0.5`, then record the choice in `config.json`.
3. **QC before anything is sent:** run the `video-qc` skill (`python tools/qc_check.py --project projects/<slug> [--from A --to B]` + the eye-check of every sheet) and fix every error before the preview AND before the final render.
4. **Preview checkpoint:** render the cold open (`--from 0 --to 60 --scale 0.5`), send it, and give the render-time estimate (render-qc.md).
5. **Final:** `node render.mjs --project projects/<slug> --format jpeg`, in the background for long videos, polling the log.
6. **Footage (if any shot has `footage`):** render → join chunks → `python tools/compose_footage.py --project projects/<slug> --video build/video_silent.mp4 --out build/video_footage.mp4` (use `--offset <start>` for a sample or chunk) → mix with `--video build/video_footage.mp4`. Missing clip = the user hasn't picked/downloaded it yet (`stock_footage.py`, see `stock-footage.md`).
7. **Sound and mux:** refine music/SFX/ambience (sound-design.md), run `python audio/mix.py --project projects/<slug>`, QC `out/<title>.mp4` (duration, audio, no green frames, 1-per-10-s contact sheet), then send it and say where it was saved.
