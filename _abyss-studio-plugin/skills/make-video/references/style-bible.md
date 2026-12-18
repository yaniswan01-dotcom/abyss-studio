# Style bible: the Abyss look

## In one paragraph
A clean **cartoon-documentary**: flat cut-out creatures with crisp dark ink outlines, countershaded (dark back, pale belly), with a few interior lines (gills, mouth, wrinkles), stipple spots on some species and a glossy eye. They swim through **soft painted water**: turquoise at the surface, teal in midwater, navy to black in the deep. Diagonal god rays fan down from the surface, caustic shimmer runs just under the waterline, and marine snow drifts in two depth layers. The viewer is **a small cartoon scuba diver** (black wetsuit, orange fins and piping, silver tank, clear mask) who stands in for "you" and gives scale. Between story shots, **dark grid boards** carry the facts: size comparisons, bar charts, timelines, big numbers and red stamps. The look is calm, clear and slightly eerie. It is not grainy, neon or letterboxed.

## The look rules
1. **Value structure follows depth.** Surface shots are bright (60% light teal). Midwater shots are mid-tone. Deep shots are 80% near-black, with one light source (a torch or a far glow). Boards are dark.
2. **Outlines on creatures and the diver only**, never on water, sky or particles. Outline width is 3–4 px at 1080p and constant whatever the scale (handled by the engine).
3. **Scale is the story.** In wide shots the diver is small (s 0.25–0.7) and creatures are big. Put a predator and the diver in the same frame whenever possible.
4. **Danger cues:** a red glowing eye (`eyeGlow`), a slowly opening jaw, a shape sliding under the diver, a silhouette emerging from fog (`fog` 0.9 → 0.3).
5. **Atmosphere in every underwater shot:** rays and/or snow, plus `foregroundSnow` for depth. Above water: sun glints, cloud bands.
6. **Light:** surface shots have one sun (in frame or just off it) and rays slanting in its direction. In the deep, the torch beam is the key light. Light the creature by placing it in the beam.
7. **Colour comes from `mood()`:** `surface`, `midwater`, `deep`, `sunsetSea`, `nightSea`, `info`. Styles `abyss` (default), `prehistoric` (warmer) and `arctic` (colder) re-grade everything.
8. **No letterbox** (`bars: "none"`) and almost no grain. A light vignette is fine.

## Framing vocabulary (proportions over a video)
| Type | Share | Use |
|---|---|---|
| Split level (sky above, water below) | 15% | Signature establishing frame and surface action |
| Underwater medium/wide | 20% | Creatures cruising, the diver for scale |
| Creature close-up | 10% | Eye, jaw, teeth, skin, parasites |
| Top-down | 5% | "Floating", shadow-under-you threats |
| Above-water horizon / over-the-shoulder | 10% | Calm before the threat, time passing, sky events |
| The deep (torch) | 10% | Deep-sea chapters, suspense |
| Grid boards (size, bars, timeline, big stat, stamp, sonar) | 25% | Every number spoken |
| Era titles, map pins, polaroids | 5% | Structure |

## Other worlds
Jungle, sky, city, desert, savanna, snow, cave and space follow the same rules: painted layers, fog between them, one light source, particles, no outlines on scenery, and "you" in an outfit kit (worlds.md). Keep bright worlds readable with plated labels.

## Species styling
- **Sharks:** blue-grey back, white belly, a sharp belly line, 5 gill slits, a black eye with a highlight. **Greenland shark:** grey with dense dark spots, a tiny pale eye and an optional parasite.
- **Marine reptiles:** dark slate, long jaws full of teeth, paddle flippers, a dorsal ridge of bumps.
- **Whales:** large and slow, with up-and-down fluke beats, wrinkles (sperm whale) or throat grooves and white pectorals (humpback).
- **Ancient fish:** armour plates in a tan or brown accent colour.
- **Squid:** red-orange, a big eye, waving arms.

New species: copy the closest `SPECIES` entry and edit the profile points and colours (engine-api.md).

## Do / don't
- **Do:** keep the diver in the story, put every number on screen synced to the word, keep labels to caps phrases, and keep camera motion slow and constant.
- **Don't:** use stick figures, film grain, letterbox bars, neon colours, emoji, walls of text, other creators' images or footage, the reference channel's name or logo, or `Math.random()`/`Date.now()`.
