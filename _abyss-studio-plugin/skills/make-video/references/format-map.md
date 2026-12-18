# Format map: the reference channel second by second

Measured on 2026-11-12 from two long-form uploads of the reference ocean-predator channel (a 16:57 "survive every prehistoric ocean" episode and an 18:08 "Greenland shark" episode). Frames were sampled every 1 s and every 0.25 s, and cuts were found by frame differencing. **Copy the format: the structure, timing, framing and graphic grammar. Never copy the channel's name, scripts, artwork or footage.** Each video here is drawn fresh by code.

## 1. Pacing numbers (use these when cutting)
| Zone | Median shot | Range | Shots / min | Notes |
|---|---|---|---|---|
| Cold open, bright surface story (0–60 s) | **2.5–3.5 s** | 0.5 s flash – 5 s | ~20 | Quick picture-per-phrase cutting |
| Cold open, dark suspense (deep / torch) | **4–8 s** | 3.75–13.75 s | 8–10 | Long holds; the motion inside the shot carries it |
| Body (chapters) | **~4.0 s** | 1.5–7 s | ~15 | Measured cut list at 4:00–5:20: 2.75, 4, 4.25, 4, 7, 7, 5.5, 2.5, 4, 6.25, 2, 6, 3, 3.5, 6, 5.25, 1.5 s |
| Data boards (size, chart, timeline) | 4–8 s | | | One board is held across 2–3 sentences and builds in steps |

- Shot starts **0.1–0.2 s before** the phrase it illustrates. Graphics land **on the word** (the number, the name, the unit).
- **Every shot moves:** a 3–8% push-in (most common), a slow lateral drift, or the subject crossing the frame. There are no static frames, even on boards (2–4% push).
- Cuts are almost always hard cuts. Special transitions appear at structural points only (section 4).

## 2. Cold open, second by second (prehistoric episode, 0:00–1:00)
| t (s) | Shot | What is on screen | Engine |
|---|---|---|---|
| 0.0–1.5 | POV surfacing | Sky seen through the waterline, drops on the lens, fade in | `splitLevel` + low waterY |
| 1.5–2.0 | Flash | Sun glare whites out the frame | `in: dipWhite` / `flash` |
| 2.0–5.0 | Top-down | Diver spread-eagle on teal water, ripple rings, slow push | `topDown` + `diverTop` |
| 5.0–7.0 | Up from below | Diver silhouette on the surface, god rays fanning down | `underwater({surfaceY})` + silhouette diver |
| 7.0–9.0 | Sky | Looking up at the sun, glare, lens bloom | `seaHorizon` tilted up / `sun()` |
| 9.0–13.5 | Side close, split level | Diver floating at the waterline, half submerged, push-in | `splitLevel` + `diver(floatBack)` |
| 13.5–15.5 | Pull back | Same angle, wider | same set, camera z 1.1 → 1.0 |
| 15.5–17.0 | Era title | Wide sea, "66 MILLION YEARS AGO" spaced caps + small subtitle | `eraTitle` |
| 17.0–20.0 | Map | Continent outline, slow zoom, "YOU ARE HERE" pin pops at ~18.5 | `photo` (map image) + `mapPin` |
| 20.0–24.0 | Horizon | Calm open sea, nothing else (breathing room) | `seaHorizon` |
| 24.0–26.0 | Top-down + threat | Huge dark shape slides under the tiny diver | `topDown({below: creature silhouette})` |
| 26.0–27.5 | Underwater wide | Diver tiny at the surface, empty blue | `underwater` |
| 27.5–29.0 | Creature close | Head fills the frame, **red glowing eye** | `creature({eyeGlow})` |
| 29.0–32.5 | Creature wide | Mosasaur cruising past through rays | `underwater` + `creature` |
| 32.5–36.0 | Size in scene | Diver at the surface, creature below, **bus outline draws on** with "~14 M · THE LENGTH OF A CITY BUS" | `refObject('bus')` + `measureLine` + `caps` |
| 36.0–37.4 | Rise | Creature rising on a diagonal toward the diver | `creature` moving + rot |
| 37.4–41.0 | Breach | Hard cut closer: jaws open over 0.5 s, droplets thrown up for 1.5 s, diver treading | `splitLevel` + `creature({jaw})` + `splash` |
| 41.0–43.0 | Dive away | Underwater, creature turning down into the blue | `underwater` |
| 43.0–44.0 | Wide | Lone diver at the surface | `splitLevel` |
| 44.0–47.0 | Over-the-shoulder | Back of the diver's head and tank, horizon beyond | `diverBack` + `seaHorizon` |
| 47.0–52.0 | Wide, light change | Sky brightens and warms (the threat in the sky) | `seaHorizon` mood blend |
| 52.0–57.0 | OTS, sunset glow | Same OTS, warm sky | `diverBack` + `sunsetSea` |
| 57.0–58.0 | **Freeze → polaroid** | The frame freezes, shrinks into a white polaroid pinned with a red tack, caption "66 MILLION YEARS AGO" | `polaroid({snap: snapOf(prev)})` |
| 58.0→ | Chapter 1 | Next era opens on a new wide | `in: dip` |

The cold open **promises the ending**: "We'll come back to this moment" over the polaroid, and the final chapter returns to the same moment.

## 3. Episode structure
1. **Cold open (≈60–90 s):** the second-person scenario ("You're floating…"), a calm surface, the era title, the hidden predator, size against something familiar, the threat, then a freeze on a polaroid.
2. **Chapters (≈1.5–3 min each):** each opens with an **era title** (or a big caps chapter line) over an establishing wide, often after a **timeline board** that slides to the era. Inside a chapter the rhythm repeats: scene → the animal → size comparison → one data board (bite force, speed, temperature, age) → a danger beat acted out with the diver → a short verdict line.
3. **Return to the cold-open moment**, then the final reveal.
4. **Close:** a quiet wide, a fade to the dark board.

Typical second-person hooks the scripts use: "Picture this", "You'd never…", "Here's the problem", "Now go deeper", "We'll come back to this". Keep it in the second person: the diver is **you**.

## 4. Transitions (where they occur)
- **Hard cut:** about 90%.
- **Flash / white bloom:** a light source grows until it fills the frame (≈1 s), then a **dip to black** (0.5 s), then a data board. It's used for explosions, the asteroid and "the light". Use `in: {type:'dipWhite'}` or `flash`.
- **Dip to black:** into chapters and era titles (0.5–0.7 s).
- **Freeze → polaroid:** chapter out or "remember this" (0.7–0.9 s shrink, the pin appears at the end, then a 1–2 s hold).
- **Map zoom:** a 3 s continuous push into the region before the pin pops.

## 5. Motion grammar (sub-second)
- **Camera:** an `ease.inOut` push of 3–8% per shot, a lateral drift of 10–25 units/s, and a shake only on impacts (0.4 s, 5–6 units).
- **Creatures:** glide with a slight body S-curve and a tail beat of 0.4–1 Hz (sharks side to side; whales up and down). Crossing speed is ~110–200 units/s for close passes and ~60 units/s for wides. Turns happen over 1–2 s.
- **Jaws:** open over 0.4–0.6 s (`ease.out`), hold, then close quickly (0.2 s) on a bite.
- **The diver:** flutter kick at 0.6–1.1 Hz, a bob of ±3–6 units at ~0.25 Hz when floating, and sculling arms when treading water.
- **Splash:** droplets fly for ~1.4 s (rise and fall) and the crown collapses within 0.8 s.
- **Board builds (size compare, measured at 1:28–1:34 in the shark episode):** 0.0 s the silhouette fades in → 0.5–1.0 s the texture fades in, with the name label under it → ~2.0 s the label swaps to the measurement ("6.5 M · MOST ADULTS") → ~4.5 s the gold measure line draws outward from the centre (0.5 s) and its label appears → hold, with a 2–4% push.
- **Bar charts:** the title fades (0.4 s), then each bar grows over 0.9 s staggered by 0.5 s, and the values count up with the bar.
- **Era titles:** letters fade in left to right over ~0.9 s, then the hairline and subtitle appear 0.5 s later.

## 6. Graphic grammar
- **Fonts:** a geometric sans in caps with wide tracking (Montserrat 700–800 here). There are no serif fonts and no handwriting.
- **Colours:** white/cream for labels, **gold** for the key number and the era, **coral red** for alarming values, stamps and glowing eyes, **orange** for "YOU" (the diver's fins and the base plate), and **light blue** for comparison bars and sensing rings.
- **Boards:** a dark navy-teal radial gradient with a faint 64 px grid and drifting motes. Use them for size comparisons, charts, timelines, big stats and stamps.
- **Labels:** small (18–24 px at 1080p), always caps, often in a black rounded pill ("SAME WEIGHT"). Use one or two labels at a time, never sentences.
- **Photo inserts:** the reference sometimes cuts to real footage or photos (museum fossils, ice, fishing boats) with a tiny credit line bottom-left. Use **only images the user owns or has licensed**, via `photo()`. Never pull frames from other channels.
