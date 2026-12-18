# Stock footage: where it goes (mixed mode)

Used only when the user picked **Animated + stock footage** in /new-video. Default is **Animated only**.
Rules come from watching how Depth Theory cuts real clips into its cartoon videos (Greenland shark video, scanned frame by frame 0–9.5 min, plus the polar bear and prehistoric videos). We copy *where and how often* footage appears, never their clips.

## What we measured
- Footage is a **seasoning, not the meal**: about 10–15 % of runtime, in short cuts of **2–6 s** (single clip per beat, sometimes 2 back-to-back). Never more than ~8 s in a row; the cartoon always takes back over.
- One footage moment every **~30–60 s**, denser in the first 2 minutes, sparse in the middle, one near the end.
- Every clip is **real and accurate**: it shows exactly what the narration says (the real animal, its real habitat, a real researcher), never a lookalike.
- A small credit line sits bottom-left (`Footage: Name / Pexels`, ~14 px, 70 % white). Archival/press photos get a polaroid or "FROM THE …" tag and a source line.
- Cuts are hard cuts (no fancy transitions); a light slow zoom (1.00 → 1.06) on the clip; often a pill/caption over it ("REAL FOOTAGE", a depth, a location).

## The 8 slots (in story order)
| # | Beat (script marker) | What the clip shows | DT example (timestamp) | Query ideas |
|---|---|---|---|---|
| F1 | Cold open / establishing | the world: surface from below, sun rays, ice, reef, jungle canopy | 0:34 light from the surface, 0:48 water column | "underwater sun rays", "arctic ice underwater" |
| F2 | First real-animal reveal (after the cartoon sets it up) | the real animal swimming, wide | 0:48–1:00 real shark gliding | "<animal> swimming" |
| F3 | Proof / human contact | people with the animal: divers, fishermen, a catch on deck, a tagging boat | 1:10 diver in ice hole, 1:42 shark on a boat deck | "diver ice hole", "fishing boat deck" |
| F4 | Anatomy close-up | eye, skin, teeth, fins, real texture next to the cartoon diagram | 2:02 side view, 4:48 close-up with credit | "<animal> close up", "<animal> eye" |
| F5 | Ecosystem / prey or rival | the other animals in the story (prey, predators) | 3:12 polar bear, 3:40 seal | "seal swimming", "polar bear walking" |
| F6 | Landscape / scale | wide habitat to reset after a dense board | 4:02 ice landscape, 4:56 rock/ice | "arctic aerial", "deep sea dark" |
| F7 | Science / research | labs, scientists, instruments, research vessels | 5:10 lab, 5:46 researchers talking | "marine biologist lab", "research vessel" |
| F8 | Human impact / ending | boats, markets, cities, coastline, a last calm wide shot | late-video | "fishing trawler", "ocean sunset" |

Pick **4–8 slots** for a 7–10 min video, **2–4** for ~5 min, **1–2** for a 60 s short (F2 + one of F1/F4).

## Never use footage for
- the hook's punch line, the main "what if / you" scenario, the survival-options test, size comparisons, numbers and timelines: those are always cartoon or boards (they carry the format);
- an animal no camera has filmed well (colossal squid, the bloop, extinct animals): use **honest substitutes** (deep-water environment, the research ship, a museum specimen, a relative species) and label them truthfully (e.g. "DEEP SOUTHERN OCEAN", "a giant squid relative") — never call a clip something it isn't;
- gore, injured people, or any clip whose subject you can't verify.

## How a footage shot is built
- The shot draws a pure `#00ff00` plate (no vignette, `in: 'cut'`) plus anything that sits on top (pill, caption, credit). `compose_footage.py` keys the clip under it.
- Shot JSON: `"footage": [{"file": "f02_shark-swimming.mp4", "ss": 3.0, "zoom": 1.06, "credit": "Footage: Name / Pexels"}]`.
- Length = the narration phrase it covers (2–6 s). If the clip is shorter than the shot, add a second clip with `at`.
- Colour: let the clip be real; only the overlays use the house style. Darken clips that are much brighter than the neighbouring shots with `"dim": 0.15`.

## Workflow (the user decides)
1. Plan slots from the marked script (`slots` in flow.json: id, beat, time range, query, why).
2. `tools/stock_footage.py search` per slot (6–8 candidates each, no downloads).
3. `tools/stock_footage.py review` + `node tools/footage_sheet.mjs` → send the PNG sheet and the review.html path; list each slot with its line of narration.
4. The user replies `f01:3, f02:none, …`. Slots answered "none" stay animated.
5. `tools/stock_footage.py download --pick …` (only the picks), then set `footage` on those shots.
6. After rendering, `tools/compose_footage.py` keys the clips in; show the user the composed sample before the full render.
