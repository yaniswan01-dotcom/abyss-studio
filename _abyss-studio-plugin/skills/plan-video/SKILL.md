---
name: plan-video
description: "This skill should be used when the user runs /plan-video or asks to \"set up a video\", \"timestamp my voiceover\", \"plan the shots\", \"break my script into shots\", or \"make the shot list per second\" for an Abyss Studio video in any world. It covers intake, installing or checking the studio, creating the project, word-level timestamps, and the format-based shot plan (format_plan.py + story bible).\n"
metadata:
  version: "0.1.0"
  author: Abyss Studio
---

# /plan-video: intake → install → timeline → format plan

This command covers stages 1–4 of the pipeline in `../make-video/SKILL.md` (relative to this skill's base directory). The references are in `../make-video/references/` and the kit is in `../make-video/kit/`.

1. **Intake:** the voiceover, script, aspect, resolution, captions, music/SFX, title and licensed images (see Stage 1 of the main skill).
2. **Studio:** if `abyss-studio/render.mjs` is missing, follow `install.md`. Otherwise run `python tools/doctor.py` inside it.
3. **Project and timestamps:** run `tools/new_project.py --style abyss`, then `parse_script.py` or `transcribe.py` as in Stage 3. Confirm `timeline/transcript.txt`.
4. **Format plan:** read `format-map.md` and `story-breakdown.md`, run `python tools/format_plan.py --project projects/<slug> [--cold N]`, write `story/bible.md`, and make every scene concrete.
5. Send the user the plan summary (chapters, species, shot count, median shot length, boards, signature moments) and say the next step is building the shots with `/render-video` (or continue the full pipeline if they asked for the whole video).
