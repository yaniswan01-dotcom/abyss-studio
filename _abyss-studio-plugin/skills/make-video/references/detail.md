# More detail: characters, animals and surroundings

The fastest way to make a shot look richer is to add **light, texture and secondary motion**, not more shapes. `engine/detail.js` provides these tools; `engine/toon3d.js` adds cel-shaded 3D for shots that need real depth. The reference examples are `examples/ocean-demo` and `examples/worlds-demo`.

## 1. Light: always the biggest win
| Add | How | Where |
|---|---|---|
| **Cel shadow + rim light** on every shape | `shadeShape(g, path, { base, light, rim, shadowW, rimW, ink, outline, texture })`. `light` is the direction **toward** the key light in screen space (moon or sun upper-right = `[0.5, -0.85]`) | heads, torsos, tree trunks, rocks, buildings |
| Same for thick limbs | `limbShade(g, pts, width, { base, rim, light })` | arms, legs, necks, tails, roots |
| Characters | `diver(g, t, { …, light: [0.5,-0.85], rim: '#dfeaf2', groundY })` | "you" in every kit |
| Sea and land creatures | `creature(g, t, { …, light, rimColor, shadowW, texture: 'scales' })` | sharks, reptiles, whales |
| Ground contact | `contactShadow(g, x, groundY, width, a)` (`groundY` on the diver does it for you) | everything standing on the ground |

Rule: pick **one key light per scene** (the moon, sun, lantern or torch) and keep `light` the same for every object in the shot. Rim colour = the key light's colour, shadow = the base colour darkened by 25–35%.

## 2. Texture: surface detail without new shapes
`texture(g, kind, [x, y, w, h], { color, density, dir, len, seed })` draws clipped to the current shape (or pass it as `shadeShape({ texture: g => texture(g, …) })`):
- `fur`: short angled strokes (manes, mammals, shaggy bodies)
- `bark`: wavy vertical lines + knots (trunks, roots, wood)
- `scales`: overlapping arcs (reptiles, fish, dragons)
- `stipple`: dots (sharks' spots, skin, sand, stone)
- `hatch`: diagonal lines (shadowed areas, old-engraving look)
- `wrinkles`: short curved lines (whale skin, elephants, old faces)

Keep textures at 15–25% opacity in a darker shade of the base. If a texture is noticeable from across the room, it's too strong.

## 3. Motion detail: things that make characters feel alive
| Add | How |
|---|---|
| **Blinking** | `blink(t, period, seed)` → 0..1 eye openness (diver does it automatically when `light` is set) |
| **Breathing** | `breath(t, rate, amount)` → scale for the torso/body |
| **Follow-through** (mane, hair, tail, cloth, vines) | `lagWave(t, i, { amp, freq, lag, drive })` per chain segment: segment *i* lags behind segment *i−1* |
| **Footstep dust** | `dustKick(g, x, y, k)` with `k = prog(t, stepT, stepT + 0.5)` |
| Overlapping action | start the head 0.1 s before the body, settle the tail/mane 0.2 s after the body stops |
| Anticipation | a small move the opposite way (crouch, lean back) for 0.2 s before every big action |

## 4. Character design checklist
1. **Silhouette first:** the character must be readable as a black shape. Exaggerate one feature (a horse head, long limbs, a huge jaw).
2. **Three value levels:** base, shadow and rim. Never a flat single colour.
3. **One accent:** glowing eyes, an ember, a coloured garment. Make it the brightest thing on the character.
4. **Small "story" details:** a cigar, scars, a parasite, ear-inner colour, a brow ridge, fingers instead of mitts, hooves instead of feet.
5. **Face acting:** brows and mouth change on the beat of the narration. Blink every 3–4 s.
6. **Contact shadow** and a rim from the scene's key light, so the character sits *in* the world.

## 4b. Make a folklore or unusual creature recognizable
1. **Research the defining traits first** (descriptions in reliable sources, not one fan image): head shape, body build, limbs/feet, signature marks, where it lives, its signature behaviour or pose.
2. **Draw every defining trait**, exaggerated, so the silhouette alone says what it is.
3. **Remove traits that belong to other creatures** (legends borrow from each other; keep only this creature's own signatures).
4. **Act out the signature pose** and **label the traits on a fact board** with arrows (`I.arrow` + `I.caps`), so viewers learn what they are looking at.
5. Check the silhouette at thumbnail size: if the head shape alone does not read, make it bigger.

## 5. Surroundings checklist
- **Layers with haze:** sky → far → `hazeBand` → mid → near → characters → blurred foreground. Every layer is lighter and less saturated the farther away it is.
- **Lit-edge foliage:** `leafCluster(g, x, y, r, { color, lit, dark, light })` instead of plain circles.
- **Foreground framing:** `grassTufts`, leaves, vines or rocks in front of the action, slightly blurred (`blurLayer`).
- **Particles that match the world:** pollen, fireflies, dust, snow, embers, marine snow (`motes` with a matching `drift`).
- **Light you can see:** god rays, lantern pools, window glows, light cones.
- **Imperfection:** bark, cracks, moss patches, roots, uneven ground lines. Let a seeded `rng` place them so they stay the same in every frame.

## 6. When to use 3D (`engine/toon3d.js`)
Use 3D only when the shot needs **real depth or a turn-around**: orbiting a creature, tilting up a giant tree, flying through a forest or city, or a character turning to face the camera. Keep everything else 2D: it is faster, more detailed per minute of work, and matches the format.
```js
import { toonNight, toonBalete, toonTree, toonGround, fireflies, glowSprite, ink, toonMat, outline } from '/engine/toon3d.js';
registerShot('s010', { kind: '3d',
  init(T) { const st = toonNight({ keyIntensity: 3, ambient: 1.1 }); st.add(toonGround(90)); const tree = toonBalete(); st.add(tree); return { stage: st, tree }; },
  draw(s, t, info, T) { s.tree.tick(t); T.orbit(s.stage.camera, t, { target: [0, 2.5, 0], radius: [7, 5.5], height: [0.8, 1.5], from: -0.7, to: -0.1, dur: info.dur }); },
  overlay(g, t) { /* 2D labels on top */ } });
```
- `toonMat(color)` gives 3-band cel shading. `outline(mesh, width)` adds the ink line. `ink(geometry, color)` does both.
- Build characters from capsules, spheres, cones and tubes in a joint hierarchy (a Group per joint, plus a `.pose({...})` method).
- Light it like the 2D shots: one coloured key (moon or sun) from behind-side for rims, a weak cool fill from the camera side, and a warm point light for lanterns or embers. Glows are `glowSprite`, and bloom makes them shine.
- 3D frames render slower and use more memory. On low-RAM machines render with `--workers 1 --threads 2`.
- Honest limit: procedural 3D characters look more like puppets or mannequins than drawn ones. For hero close-ups, the detailed 2D puppet usually reads better. Use 3D for the camera move and keep close-ups 2D.

## 7. Reference-channel detail spec (scanned at 1080p, 2026-11-12)
What the reference ocean channel draws, by close inspection. ✅ = the engine already does it, ✅ = still to add.
**Line**
- ✅ Dark ink outline on characters and creatures. ✅ Slightly **varying line width** (hand-inked feel), thicker on the diver than on creatures.
- ✅ **Outline colour follows the light:** heavy black in bright scenes, thin dark-grey in the deep.
**Shading**
- ✅ **Soft airbrushed gradients**, not hard cel bands: the back colour darkens toward the belly line, the belly is cream with a soft gradient, and a soft shadow sits under overlapping parts.
- ✅ Countershading (dark back, pale belly). ✅ Rim and glow on bright accents.
- ✅ **Scene light tints the character:** in the deep the suit, tank, stripe and fins all go desaturated and blue-grey.
**Surface texture** (low contrast, follows the body direction)
- ✅ **Scale dashes:** rows of short dashes along the body (reptiles, mosasaurs).
- ✅ **Irregular blotches:** clustered spots of mixed size (Greenland shark, seals with ringed spots).
- ✅ **Armour plates:** wavy crack lines at the plate seams, mottled speckles and sensory pits (placoderms).
- ✅ **Scars and scratches:** 2–3 parallel light lines.
- ✅ **Fin rays:** fine lines radiating through fins, with a lighter fin edge.
- ✅ **Fur:** a tufted zig-zag outline at the belly, neck and legs, plus small clusters of curved fur strokes inside (polar bear).
**Faces**
- ✅ **Eyes with character:** slit pupils, a yellow iris, a dark eyelid wedge above (menace), cloudy eyes with a ring (deep sharks), a small specular highlight.
- ✅ **Mouth detail:** gum line, separate curved teeth with outlines, a curled end on the mouth line, nostril slots.
- ✅ **Diver face:** rounded head, cheek blush, closed or relaxed eye lines, a mask with a glass reflection, an orange arm band.
**Body construction**
- ✅ The diver is built from **rounded jointed panels** (torso, upper arm, forearm, thigh, shin) with visible seams, not stick capsules.
**Water and atmosphere**
- ✅ God rays, marine snow, gradient water.
- ✅ **Bokeh:** large soft out-of-focus particles in front of and behind the subject (depth of field).
- ✅ **Submerged tint:** anything below the waterline is tinted teal, slightly faded and shifted (refraction).
- ✅ Faint horizontal light lines under the surface.
**Infographic extras**
- ✅ **Sense trails:** flowing dashed particles showing smell, sound or electric fields (orange for scent).
- ✅ **Cross-section shots:** an ice shelf or seabed cut away, showing what's above and below at once.

### How to use the reference-detail tools (all built, 2026-11-12)
| Detail | Call |
|---|---|
| Airbrush shading | automatic on creatures; `airbrush(g, box, { light, hiA, loA, band })` inside any clipped shape |
| Skin textures | `SPECIES.<kind>.texture = ['scaleDashes' \| 'blotches' \| 'armor' \| 'scars']` or `creature({ textures: [...] })`; `bodyTexture(g, kind, at, o)` for custom shapes |
| Fin rays + light edge | automatic on creature fins; `finRays(g, polygon)` |
| Eyes | `eye(g, x, y, r, { type: 'slit' \| 'cloudy' \| 'round' \| 'ring', lid, glow, open })`; creatures use `SPECIES.eyeType`, `lid`, `creature({ menace })` |
| Teeth, gums, mouth curl, nostril | automatic on creatures; `teeth(g, pts, { size, dir, gum })` |
| Fur | `furEdge(g, pts, { len, every, fill, side })` for tufted outlines; `furStrokes(g, box)` for curved fur clusters |
| Hand-inked outline | automatic on creatures; `inkLine(g, pts, { width, wobble })` |
| Scene light on characters | `diver({ env: { color: M.water[1], k: 0.4, desat: 0.25 }, sceneLight: 0.15 })` and the same on `creature` (sceneLight 0 = thin grey ink, 1 = black) |
| Jointed diver panels | automatic: tapered torso, knee/elbow/waist seams, orange arm band, cheek blush, heavier outline (4.2) |
| Bokeh | automatic in `underwater`, `abyss` and `foregroundSnow`; `bokeh(g, t, { count, size, a })` anywhere |
| Submerged tint | `const { sub } = O.splitLevel(...); sub(g, g => { diver(...); creature(...); })` |
| Sense trails | `I.senseTrail(g, t, { from, to, color: '#ff8a2a' (smell) \| '#7fd4ff' (electric) })` |
