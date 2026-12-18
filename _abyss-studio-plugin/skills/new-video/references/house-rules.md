# House rules for every new "What if a ___ was born today?" video
From the studies of six top videos in this format (`/home/user/Video study/`, incl. `4-video study/`). These rules apply on top of the
new-video / write-creature-script / make-video skills. Where they disagree, these win. Copy the FORMAT only,
never their lines, rule wording, "pick your side / we'll keep score" phrasing, models or maps.

## Script (write-creature-script stage)
1. **Length:** 9–10 min = **1,650–1,800 words** (measured: the references run 168–175 wpm). Very short sentences (~7 words), calm, pauses after punchlines.
1b. **Hook (first 15 s):** a live event already happening, shown as one filmable picture, then a turn or a "you" threat by line 2–3. At most ONE question; don't say the title's "what if" aloud. Identity next: name + era + "one day vs today" size contrast with an everyday object. First danger before 1:00, survived by the body trait that wins the climax.
1c. **Questions as bridges:** end a section on a question, answer it in 2–4 words to open the next ("Does X? It does. ..."). One "what would you do?" to the viewer and one honest "we don't know" question (colour / size) near the end.
2. **Place first:** one real, famous, named location, used to the full:
   - its own animals as rivals and teachers
   - one local disaster or history fact
   - tourists, rangers, ranchers
   - the nearest real fossil find of the animal
   - one recent news event (year + number)

   Each beat is a real fact with a number and an everyday comparison.
3. **Age ladder:** the story moves by age (hatch → 1 → 2 → 5 → ~8/10 → adult). Each step says its size against
   **one fixed prop** used every time (e.g. "the bus"), introduced at the first step.
4. **Viewer game** (pick ONE per video and keep it running; say it in the first 20 s):
   - **Rules:** "Lesson 1/2/3…", each learned the hard way and paid off later.
   - **Score:** an open science debate about the animal as two sides; the viewer picks; the score is updated 4–6 times and settled at the end (honest: often a draw).
   - **Choice:** a menu the place has to decide on near the end (capture / protect / …).
5. **Named rival + rematch:** one rival with a visible mark and a name (our own, never the references'), met 3× as you grow: lose → stand-off → final fight won with an earlier lesson, then spared. Use it once as a size unit ("you weigh N of him"). A bigger animal saves you by accident early, and backs off from you later.
5b. **Human witness:** one named local (card "NAME, AGE") who returns 3–4× and ages with you, plus a doubter with a funny wrong guess and a scientist. Humans are never hurt.
5c. **Plants:** 3–5 per video: a scar/mark that identifies you, a running joke that pays off 3–4×, a first failed try that succeeds in the last scene. At least one rule must fail as you grow and one must flip.
6. **Bigger-fish reversal** once at the peak ("inland you were the biggest; out here you're the one running").
7. **Humans stay safe on screen.** A dark beat is implied only (an empty trail, a dropped bag), never shown.
8. **Real-world discovery act** near the end: a camera catches you (trail cam → viral video called fake → live news), then the place's choice, then scientists arrive and compare you to the real fossil.
9. **Ending:** a quiet image, then the opening line repeated with one detail changed (bookend), then the CTA. No moral speech.
   - **Don't** use any reference CTA wording ("Which dinosaur/creature should be born today next?", "Which creature next?", "Which egg should we crack open next?").
   - Keep our comment + vote + subscribe CTA.
10. **Bridges and jokes:** 1–3 word beats in fights ("You turn. One snap."), plus a deadpan line after each drama.

## Animation (make-video / render-video stage)
- **Fully 3D (decided 2026-12-11), every shot.** The reference look is a realistic textured hero in a low-poly toon world.
  - **Template:** `projects/smilodon-3d-sample/`. Copy its `scenes/model.js` (hero loader), `scenes/world3d.js` (props, world builders, `walkTo`, `groundY`, studio, `toScreen`) and the shot patterns in `scenes/shots3d.js`.
  - **Shots:** each one is `kind: '3d'` on `engine/three-kit.js`. Every 2D layer from the rules below (HUDs, stamps, tags, cards, found-footage frames) is drawn in `overlay()`. Studio boards are the 3D `buildStudio`, with `leaderTag`s pinned to projected bones.
  - **Units:** 1 unit = 1 m, real sizes.
  - **World style:** flat-shaded, simple shapes. Humans are block figures and props stay simple; only the hero is detailed.
  - **Hero model:**
    - A rigged, textured GLB in `input/models/<animal>.glb`.
    - At the animation stage, ask the user to upload one, or search Objaverse on huggingface.co and show the candidates.
    - The licence must allow monetized use (CC0, CC-BY or bought); put the credit in the upload kit. CC BY-NC models (like the NHMLA Smilodon) are for samples only.
    - Check the clip names, scale and facing direction.
  - **Loader fixes already in `model.js`:**
    - Rebuild the material as MeshStandard from the GLB texture, because spec-gloss is not supported.
    - `smoothNormals` keeps the file's normal where opposite faces cancel out. Without that, the frame goes NaN and bloom blacks it out.
    - Ink outline about 0.012 m.
  - **QC 3D shots for:**
    - black frames (NaN normals + bloom)
    - the camera inside a car lane, a prop or a palm
    - feet sinking into raised ground (place feet with `groundY`)
    - the hero's head unreadable (show the sabres, horns or teeth in profile)
  - **Maps:** use a 3D aerial of the place with a `nameTag` or a pin/route overlay.
  - **Render time:** about 3 min per 38 s at 1080p (19 s chunks, 3 workers), so about 45–75 min for 9–10 minutes.
- **Persistent HUDs from `engine/hud2d.js`:**
  - `ageTag` at top left on every age step
  - `scorePill` for the score game (the `big: true` card when it changes)
  - `choiceMenu` for the choice game
- **Found-footage frames from `engine/hud2d.js` `camFrame`:**
  - `trail` / `night` for first sightings
  - `rec` for the viral clip
  - `live` + `breaking` for the news act

  Use 4–8 of them per video.
- **Two board styles only:**
  1. A light "studio" board for anatomy/size: the hero on cream, labelled with `leaderTag`.
  2. A dark rounded data card for numbers and lists (`dataCard` / `choiceMenu` look).
- **Stamps:**
  - red ✗ for "no / not true"
  - green ✓ for "survived / match / works"
  - orange for punchlines

  One label per shot.
- **Cast detail rule:** the hero and anything dangerous get the most detail; cute or minor animals and humans stay simple.
- **Fixed size prop:** draw it next to the hero at every age step, the same prop and the same angle.
- **Colour per act:**
  - day = wonder
  - night = cold/danger
  - dusk = menace
  - snow or rain = the hard test
- **Pacing (measured, `4-video study`):**
  - average shot **~2.5 s** (22–24 cuts/min) → plan ~210–230 shots for 9–10 min; keep that rhythm flat to the last minute
  - 1–1.5 s cuts in fights and chases, match cuts on action
  - one 6–10 s held wonder shot per act only
- **Camera:** ≥ 85 % of shots move. Default = slow push-in 3–5 % of frame/s, ease-in-out, plus 1–3 %/s sideways drift. Camera at the hero's eye height (low for babies). Menace push 20–25 %/s into eyes; reveal = whip/fast pull-out 30–65 %/s; side tracking on runs. Shot order wide → medium → CU → extreme CU → wide. Hard cuts; a 0.3 s white flash only for time jumps; no dissolves.
- **Motion:** something moves in every frame (idle breathe/blink on every animal, particles, water). Actions keyframed with anticipation → arc → contact (no sliding feet) → follow-through + splash/dust burst and a sound effect.
- **Text extras:** species name card on first appearance (big caps + one small fact line); age HUD at every age step with "our guess"; a live counter in every tense scene (seconds, siblings left, depth); stat changed in place; small source citations (author/place, year); red text for human threats; end card 6–13 s over a shot that bookends the opening.
- **Places:** location tag "PLACE YEAR" bottom-left; 1 cultural detail + 2 dated news events on screen; a season or time-of-day grade per chapter; size stage (same floor, same angle, everyday objects) at every age step.
- **Maps:** globe → country → place pin at the start; a route line whenever you travel.

## Detail budget and mistake check (second pass of the 4-video study)
- **Where the references spend detail:** hero, the main rival, faces/eyes in close-ups, water/splash contact, and anything named on screen. Backgrounds, extras, minor animals and people stay simple (A: low-poly fog trees; D: a cheap roe deer) and nobody notices. Spend our extra hours the same way.
- **What "no mistakes" really means there:** no frozen frames, no floating or sliding feet, no camera inside objects, labels that match the narration, the same look shot to shot. Their frame scan found no glitches; their weak spots are cheap backgrounds, never broken frames.
- **Boards must move too:** the hero swims/breathes on every studio board, labels slide in, the camera pushes. (Megalodon v3: 51 frozen 1-s stretches, ~98 s total, mostly boards with a still shark.)
- **Before delivery, run:** `python tools/frozen_check.py <video>` (target ≤ 0.3 per minute, end card excepted) plus `tools/qc_check.py` and the video-qc eye check.

## Thumbnail (upload-kit stage)
- **Reference look (replaces the black-and-white engraving):** `reference.jpg` in the thumbnail-prompt skill. A dark teal/cyan semi-realistic painting; the creature comes out of the darkness head-on with glowing eyes; a dark human silhouette on the right edge points a flashlight at it (the beam is the brightest spot); a huge headline stacked on 2–3 lines down the left ~45%, heavy condensed sans in title case, white, last word bright red (#E3262B), no ".." and no arrow.
- Swap the diver for the video's own "you" (a boy, a herder, a ranger) and the water for the video's world, keeping the teal night grade. Keep the animal accurate (no fangs on a herbivore). Copy the look only, never the reference's words or creature.
