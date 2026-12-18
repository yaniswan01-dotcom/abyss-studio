# Worlds beyond the ocean: jungle, sky, city, desert, savanna, snow, cave, space

`engine/worlds.js` builds land, air and city sets in the **same look as the ocean sets**: flat painted layers with parallax, fog bands between the layers, one light source, drifting particles and no outlines on the environment (outlines stay on characters and creatures). The format rules don't change (format-map.md): same pacing, boards for every fact, era titles, polaroid freezes. Only the world changes.

```js
import * as W from '/engine/worlds.js';
import { diver, KITS, POSES, walk, kick } from '/engine/diver.js';
```

## Sets (each is `(g, t, cam, o)` → `{ M, GY, CX }`, plus `front(g, t)` where noted)
| Set | Moods | Options | Signature elements |
|---|---|---|---|
| `W.jungle` | `jungle`, `jungleNight` | `GY, sunX, sun:false, river, fgLeaves` | misty canopy layers, light shafts, palms, ferns. Call **`front(g,t)` after the characters** for hanging vines and blurred foreground leaves |
| `W.skyWorld` | `sky`, `skySunset` | `cloudSea (y), sunX, sunY, ground` | sun, cloud sea, drifting puffs. `front(g,t)` adds haze passing the lens. `ground:true` shows land far below instead of a cloud floor |
| `W.city` | `cityDay`, `cityDusk`, `cityNight` | `view:'street'\|'skyline', GY, sunX` | 3 rows of buildings with lit windows. Street: sidewalk, road markings, lamps with light cones, moving cars. Night: stars and moon |
| `W.desert` | `desert` | `GY, sunX, sunY` | dune layers, heat haze, ripple lines, blowing sand |
| `W.savanna` | `savanna` | `GY, sunX, sunY` | low big sun, acacia silhouettes, swaying grass |
| `W.snowPeaks` | `snow` | `GY, sun, snowfall` | snow-capped peaks in two layers, snowfall |
| `W.cave` | `cave` | `GY, mouthX, mouth:false, glowworms:false` | stalactites and stalagmites, glow-worms, rays from the mouth |
| `W.space` | `space` | `planet:false, planetX/Y/R, ring` | nebula glows, two star layers, a shaded planet with optional ring |

**Props** (place them yourself): `canopyTree, palm, fern, leaf, vine, cloudPuff, building, streetLamp, car, acacia, mountain, ridge, stalactites, stars, planet, bird, motes` (particles: pollen, dust, snow `drift:[-14,40]`, fireflies, embers).

## "You" on land: outfit kits
`diver()` takes `kit: KITS.<name>`. Land kits drop the tank and mask, show a cartoon face, wear boots and add a hat:
| Kit | Look | Use |
|---|---|---|
| `KITS.explorer` | khaki shirt, brown boots, safari hat | jungle, desert, savanna, cave |
| `KITS.arctic` | red parka, yellow beanie | snow, polar |
| `KITS.city` | blue hoodie, white sneakers | city streets |
| `KITS.pilot` | olive flight suit, cap | sky, skydiving |
| `KITS.astronaut` | white suit, backpack, glass helmet | space |
| `KITS.scuba` | the default diver | ocean |

Overrides: `gear:'scuba'|'none'|'pack'`, `feet:'fins'|'boots'`, `hat:'safari'|'salakot'|'beanie'|'cap'|'helmet'|null`, `backpack:true`.
**Walking:** `const w = walk(t, {speed, run}); diver(g, t, { x: x0 + t*90*s, y: GY - 118*s + w.bob, s, pose: w.pose, kit })` (run: about 260·s units/s). The hips sit ~118·s above the ground line.

## Rules for land worlds
- **Text on bright skies** (desert, day city, snow): use `I.stat({..., plate: true})` or `I.pill(...)` so white text sits on a dark plate.
- **Scale and stakes still come from "you":** keep the walker small in wides (s 0.6–1.0) and show the threat (storm, predator, height) in the same frame.
- **Animals on land:** the creature system is side-view swimming. For land animals, add a `SPECIES` entry for the silhouette and move it along the ground with `swim:0.2`, or use `bird()` for flyers. Keep them flat, outlined and countershaded like the sea creatures.
- **Planner:** `tools/format_plan.py` switches world on keywords (rainforest, clouds, city, Sahara, Everest, cave, planet and more). Beats without their own trigger stay in the current world. Data boards (size, bars, stats) are unchanged, and `stat` beats draw over the current world.
- **Reference project:** `examples/worlds-demo/` has one shot per world. Render it with `node render.mjs --project examples/worlds-demo --sheet --scale 0.5`.
