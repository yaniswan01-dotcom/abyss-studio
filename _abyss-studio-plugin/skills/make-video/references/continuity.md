# Continuity, staging and smooth edits (`engine/stage.js`)

These are the rules that stop the complaint viewers notice most: **characters teleporting between shots**. Read this before writing any scene that spans more than one shot.

## 1. One scene = one world, the camera moves
When the narration stays in one place for several shots (an opening, a confrontation, a callback), build the place
**once** with fixed positions and register its shots with absolute time, so every shot is a camera framing of the
same world:
```js
import { regAbs, camAt, lerpPose } from '/engine/stage.js';
const K = [[0, 1.0, 0.5, 0.5], [8.7, 1.1, 0.53, 0.5], [13.9, 1.55, 0.3, 0.6], [18.1, 1.95, 0.72, 0.56]]; // [T, zoom, cx, cy]
function world(g, T, o = {}) { const cam = camAt(T, K); const r = mySet(g, T, cam); layer(g, cam, 1, (g) => { /* people, creature at FIXED x */ }); r.front(g, T); }
regAbs('s001', (g, T, t, info) => { world(g, T); /* labels for this line */ });
regAbs('s003', (g, T, t, info) => { world(g, T); });
```
- Keyframes sit on the shot boundaries; the camera eases between them (push in on the people, pan to the creature, pull back).
- Shots that cut away (a board, real footage) can sit between them. The world resumes where it was.
- Pose changes are **blended** (`lerpPose(a, b, k)`), never swapped. When a character must change rig (e.g. side view → front view), keep the same spot and cover it with a 0.4–0.5 s fade.
- Re-use the same world for the closing callback so the ending matches the opening exactly.

## 2. Transitions (set `in` in story/shots.json)
| From → to | Transition |
|---|---|
| same scene, continuous camera | `cut` (the camera move is the transition) |
| scene → different scene | `fade` 0.45 |
| into / out of a board, card or CTA | `fade` 0.5 |
| board → board | `fade` 0.4 |
| split parts of a **scene** shot (b/c… with a new framing) | `cut` (a punch-in; a fade shows the labels twice) |
| into or out of a **footage** shot | `cut` only (a fade blends the chroma-green plate and breaks the key) |
| the title | `dip` |


## 3. Depth: the perspective ground plane
`groundPlane(g, T, cam, { GY, M })` draws the floor as strips, each at the depth that matches its height on screen, so
the floor recedes in real perspective when the camera moves. Place props with the returned `atY(y, fn)` so a rock at
`GY + 60` slides at the same speed as the ground under it. Characters stand at depth 1 at `GY + 20`. Add soft blur to
the farthest layers (`blurLayer`) for depth of field.

## 4. People sitting on the ground
"Sitting" means hips on the ground, knees up, feet on the floor, never sitting on an invisible chair:
`diver(g, t, { pose: SEATED, y: ground - SEATED_HY * s, s, … })` + `contactShadow`. Space seated people so their
knees don't overlap (≥ 125 px at s = 1.7). Scared reaction: blend to `SEATED_SCARED`.

## 5. Horror moments
`scaryText(g, t, str, x, y, a0, { size, maxW })`: jittery lettering with a dark halo and growing drips, centred and
straight, auto-fitted to `maxW`. Default font Chiller, falling back to Impact. Offer the user font options on a
still first. `redGrade(g, t, k)` turns the frame blood red with a pulsing vignette. Use it on the line that names
the threat ("worse than all three"), with a short camera shake.

## 6. Label timing
Two labels in the same spot must not overlap: give the first one `dur = (second.at − first.at) − 0.45`. A label
must be readable for ≥ 1.5 s.

## 7. Long runs of boards
Never leave more than ~20 s of consecutive static boards. Break the run with a scene shot, real footage, or move the board content into a scene (labels over a living set).
