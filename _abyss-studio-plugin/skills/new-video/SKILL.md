---
name: new-video
description: "This skill should be used when the user runs /new-video or wants to make an animal / creature / nature explainer video from start to finish with Abyss Studio, e.g. \"/new-video\", \"make a new video\", \"create a video\", \"make an animal video\", \"start the full flow\", \"title, script and animation\", or \"new creature video from scratch\". It runs three stages in order (title generator → scripting → animation) in any world (ocean, jungle, sky, city, desert, snow, cave, space) and lets the user choose every setting: resolution, aspect, animal, duration, CTA type (or their own channel line / own CTA), voice, and approves a 20-second animation sample before the full render.\n"
metadata:
  version: "0.1.0"
  author: Abyss Studio
---

# Animal video flow: setup → titles → script → voice → 20 s sample → full video

One guided flow that chains the plugin's skills. **The user chooses; Claude researches, writes and animates.** Every stage ends at a checkpoint and nothing moves on without the user's answer. Save every choice to `projects/<slug>/flow.json` (create the project folder as soon as the title is approved) so a later session can resume where the flow stopped.

**House rules:** read `references/house-rules.md` (in this skill's folder) at the start of every new video and apply it in every stage (script, animation, QC, thumbnail).

## Stage 0: Setup (ONE AskUserQuestion call, 4 questions)
1. **Resolution:** 1080p (Recommended) / 720p (faster renders) / 1440p / 4K (slow; best overnight).
2. **Aspect:** 16:9 (YouTube) / 9:16 (Shorts, Reels, TikTok; captions on).
3. **Duration:** Short ~60 s / ~5 min / 8–10 min (Recommended) / 12–13 min.
4. **CTA type:**
   - *Comment question + next-animal vote + subscribe* (Recommended)
   - *My channel sign-off* (they type the channel name and tagline in Other, e.g. "This is [Channel]. Stay curious.")
   - *Short and simple* (one line: subscribe + end screen)
   - *Write my own CTA* (they type it in Other; it is used word for word)

If the user already gave any of these in their message, don't ask that question. State the defaults that weren't asked in one line (style `abyss`, 24 fps, generated music + SFX, captions off for 16:9). Save to `flow.json`.

## Stage 1: Title (run `animal-title-generator`)
Follow that skill exactly: habitat list → intake (**the animal is chosen here**, plus angles, formats, count) → numbered titles → user picks → uniqueness check → approved title.
**Checkpoint:** the approved title. Create `projects/<slug>/`, save title, habitat, animal, angle and facts to `flow.json` and `scripts/<slug>/title.md`.

## Stage 2: Script (run `write-creature-script`)
Pass in: the approved title, the facts already gathered, the **duration** from Stage 0 (Short → short script, ~5 min → mid, 8–13 min → long) and the **CTA type** (with the user's channel line or own CTA text).
**Checkpoint:** show the full script with beat markers, word count, runtime, on-screen facts and sources. The user approves, asks for changes, or edits lines. Loop until approved. Save `input/script.txt` and `script_marked.md`.

## Stage 3: Voice + footage (ONE AskUserQuestion call, 2 questions)
1. **Voice:** *I'll record it* (Recommended) / *Captions only, no narration* / *Temporary AI voice now, my recording later*.
2. **Stock footage?** *Animated only* (Recommended for mythical, extinct or never-filmed animals) / *Animated + real stock footage* (short real clips at key beats, Depth-Theory style; the user picks every clip). Save `flow.json → footage: "none" | "mixed"`.

- **Record:** give a short voice-direction line (tone, pace) and wait for the audio file. Small ad-libs are fine.
- **Captions only:** build the timeline from the script at ~150 words per minute; story captions carry the narration (as in the sample shorts). Make a silent voice track of the script's length.
- **Temporary voice:** time it per sentence; say clearly that the real voice will need one re-time and re-render.

## Stage 4: Animation setup (run the `make-video` pipeline, stages 2–4)
Create the project with the Stage 0 settings (`new_project.py --resolution <res> --aspect <aspect> --style abyss`, `bars: none`), build timestamps (Whisper with the script, or the caption timing), then `tools/format_plan.py` and the shot plan. The habitat picks the worlds (ocean sets, jungle, sky, cave, desert, snow…; see `references/worlds.md`). Build the animal from `creatures.js` when it exists there, or as a project puppet in `scenes/cast.js` following `references/detail.md` (research the traits that make it recognisable).
Send a 5–8 line shot-plan summary and continue unless the user objects.

## Stage 4b: Footage pass (only when footage = mixed) — checkpoint
Rules: `../make-video/references/stock-footage.md` (~10–15 % of runtime, 2–6 s cuts at the 8 allowed beats; never on the hook punchline, boards or the survival test; honest substitutes for unfilmed animals).
1. Plan the slots from the marked script (≈1 per 60–90 s; 1–2 for a short). Save `slots` in flow.json: id, beat, time range, narration line, query.
2. `python tools/stock_footage.py search --project projects/<slug> --slot f01 --query "…" --note "<beat> · <time> · <narration>"` for each slot.
3. `python tools/stock_footage.py review --project projects/<slug>` and `node tools/footage_sheet.mjs --project projects/<slug>`. Send `input/footage/review.png`, one line per slot (id · time · narration · query) and the path of `review.html` (plays every clip).
4. Ask the user to reply with picks (`f01:3, f02:none, f03:6`) or "search f02 again with <words>". Loop until every slot has a pick or "none" ("none" stays animated). **Download nothing before this answer.**
5. `python tools/stock_footage.py download --project projects/<slug> --pick …`, then give those shots `footage` (`in: cut`, `vignette: false`, credit `Footage: <creator> / Pexels`) and build them with `footageShot()` (`engine/footage.js`).

## Stage 5: 20-second sample — checkpoint
Build the shots for the first 20 seconds (the cold open: hook, disruption and the first reveal) **plus one data board**, so the sample shows the story look and the infographic look.
1. Render the contact sheet, look at it, fix problems.
2. Render the sample at the chosen resolution (720p if the chosen one is 4K), with music and SFX:
   `node render.mjs --project projects/<slug> --from 0 --to 20 --out build/sample.mp4 --workers 1 --threads 2 --preset fast --format jpeg`, then mix it (`audio/mix.py` on the 20 s range, or mux the voice + music for that range with ffmpeg). If a picked clip falls in the first 20 s, run `python tools/compose_footage.py --project projects/<slug> --video build/sample.mp4 --out build/sample_footage.mp4 --offset 0` first, so the user approves the real mix.
3. Send `sample.mp4` with one line per shot, then ask (AskUserQuestion): *Looks good, render the full video* (Recommended) / *Change the look* (style, colours, character) / *Change the animal design* / *Change pacing or shots*.
Loop on changes, re-rendering only the sample, until the user approves. **Never start the full render before the sample is approved.**

## Stage 6: Full video
Build the remaining shots in batches with contact-sheet QC (`references/render-qc.md`), then render **in 10-second chunks** with retry and join them (safe on low-memory machines), key in the footage if any (`compose_footage.py` → `build/video_footage.mp4`, mix with `--video` on it), mix (`audio/mix.py`), and QC the final file (duration, audio, 1-frame-per-second sheet). Give the render-time estimate first (about 5–6 min per 30 s at 1080p on this PC; ×2 for 1440p, ×4–8 for 4K).
Deliver `out/<title>.mp4` into the video's own folder (Stage 7) and send it.

## Stage 7: Delivery folder + upload kit
Every finished video gets **its own folder** in the user's main folder, so videos never mix: `<main folder>/<Title>/` (the title with characters Windows forbids — `\ / : * ? " < > |` — removed). Put in it:
- `<Title>.mp4` — the final video
- `<Title> - upload kit.md` — run the `upload-kit` skill (thumbnail prompt in the black-and-white engraving style, title options, description with chapters and sources, tags, pinned comment)
- `<Title> - sample.mp4` — the approved sample
- `credits.txt` — copied from `input/footage/credits.txt` when stock footage was used
Never leave loose copies in the main folder. Save the folder path to `flow.json` (`final.folder`). Then give a short recap: title, length, the CTA used, the folder path, and show the upload kit (each part in its own code block).

## Rules for the whole flow
- One stage at a time; ask only what the stage needs. Never re-ask a saved choice; offer to change it instead.
- Facts are sourced in Stage 1–2 and never invented; on-screen numbers must match the script.
- Copy formats, never other creators' words, names, art or footage.
- If the user jumps in mid-flow ("I already have a script", "here's my voiceover"), start at that stage and fill earlier choices with defaults stated in one line.
