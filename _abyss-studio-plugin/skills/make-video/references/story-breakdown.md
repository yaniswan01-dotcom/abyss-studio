# Story breakdown: from timed narration to shot list

1. Run `python tools/format_plan.py --project projects/<slug>` (add `--cold <seconds>` if the cold open is longer or shorter than 60 s, and `--force` to overwrite). It writes a draft `story/shots.json` with the measured pacing, a `type` for every shot, mood hints, transitions, SFX and ambience, and a two-section music plan. Read its summary (median length, shots per minute, type counts).
2. Read the whole transcript twice and write `story/bible.md`:
   - **Logline and tone.** Who "you" is (always the diver), the era or eras, and the animals.
   - **Cast:** every species, with its `kind` (or a new `SPECIES` entry), real length in metres (for boards), signature cue (red eye, parasite, armour) and the screen direction it usually swims.
   - **Chapters:** start time, era title text, set mood, and the one board that chapter needs (size / bars / timeline / big stat).
   - **Callback:** which cold-open moment the ending returns to (the polaroid).
3. Edit `story/shots.json`:
   - Replace every `TODO` scene with one concrete sentence (framing, subject, action on which word, camera move).
   - Fix types the keyword rules got wrong. Keep the type mix in style-bible.md and never more than 3 identical types in a row.
   - Merge sentences that belong on one board, and split action beats into 1.5–2.5 s shots.
   - Keep shots contiguous: the first starts at 0, each `end` equals the next `start`, and the last ends at `duration`.
   - Put the facts on screen: every number, unit, year and name the narrator says.
4. Send the user a 5–10 line plan: chapters, species, shot count, boards, and the 3 signature moments.

## Script conventions of the format (only when the user asks for a script)
Second person ("You're floating…") from the first line. A sensory cold open (calm, warm, quiet), then the era title, then the hidden danger, then a size comparison to something familiar (a bus, a car, a house), then the threat, then "We'll come back to this moment." Chapters move through eras or depths, each answering "what would kill you here?". Facts come as short sentences with concrete numbers. Each chapter ends with a one-line verdict. The ending returns to the cold-open moment. Write new scripts in your own words; never copy the reference channel's narration.
