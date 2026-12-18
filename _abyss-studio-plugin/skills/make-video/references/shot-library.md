# Shot library: each format type as code

Every planner type (`tools/format_plan.py` → `shots[].type`) has a recipe here. Full working versions are in `examples/ocean-demo/scenes/shots/`. Imports:
```js
import { E, V, registerShot, layer, ease, prog, key, alpha } from '/engine/core.js';
import * as O from '/engine/ocean.js';            // sets + atmosphere
import { creature, squid, SPECIES } from '/engine/creatures.js';
import { diver, diverTop, diverBack, humanScale, POSES, kick, tread, posesAt } from '/engine/diver.js';
import * as I from '/engine/infographic.js';      // boards + overlays
```
`t` = seconds into the shot, `info.dur` = shot length, `I.atWord(info, 'twelve', fallback)` = local time of a word.

| type | Recipe | Timing |
|---|---|---|
| `splitLevel` | `const {M, WY, surface} = O.splitLevel(g,t,cam,{mood:'surface', sun:{x,y,r}})` → subjects in `layer(g,cam,1,…)` → `surface(g,t)` (waterline drawn over them) → `O.foregroundSnow` | push z 1→1.06, drift x 20·t |
| `topDown` | `O.topDown(g,t,cam,{rings:[[x,y]], below: g => creature(g,t,{…, silhouette:true, silColor:'#0b2f3c'})})` + `diverTop` | slow roll r 0→0.04; the shadow crosses in 3 s |
| `underwater` | `const {M} = O.underwater(g,t,cam,{mood:'midwater', surfaceY?, depthK})` + `creature` crossing + small `diver` | creature 60–200 u/s |
| `underwaterUp` | `O.underwater(…, {surfaceY: E.H*0.18})` + `diver(…, {silhouette:true, silColor: alpha(M.water[3], .85)})` at the surface | push 5% |
| `creatureClose` | `creature(g,t,{kind, s:1.6–2.2, eyeGlow:'#ff3b2f', jaw: ease.out(prog(t, w, w+0.5))})` with the head at 55–65% x | crossing 100 u/s |
| `breach` | split level, waterY 0.5·H, `tread(t)` diver, creature rising (`rot` ≈ 1 → 0.9), `O.splash({k: prog(t, hit, hit+1.6)})`, shake for 0.4 s | the jaw opens 0.1 s before the hit |
| `seaHorizon` | `O.seaHorizon(g,t,cam,{sun|moon})` + a tiny diver | drift x 10·t |
| `diverBack` | `seaHorizon` (or `sunsetSea`) + `diverBack(g,t,{x:E.W*0.32, y:E.H*0.95, s:1.1})` | bob is automatic |
| `deepTorch` | `O.abyss(g,t,cam,{mood:'deep'})` → creature with `fog: 0.85 - emerge*0.55` → `const d = diver(…{pose: kick(POSES.torch,t,{amp:.12})})` → `O.flashlight(g,t,{x:d.hand[0], y:d.hand[1], ang})` | emerge over 3–4 s |
| `eraTitle` | any wide + `I.eraTitle(g,t,{str:'66 MILLION YEARS AGO', sub:'THE LATE CRETACEOUS', at, dur: info.dur})` | `in: dip` |
| `mapPin` | `I.photo(g,t,mapImg,{z:[1,1.25], dur})` (the user's map image) or a `gridBoard`, then `I.mapPin(g,t,{x,y,label:'YOU ARE HERE', at})` | pin at ~50% of the shot |
| `sizeCompare` | `I.gridBoard` → `humanScale(g,{x:E.W*.12, y:base, h})` → creature to scale (`s = metres*pxPerM / SPECIES[k].L`) → `I.measureLine({x1,x2,y,label:'~12 M', at})` → optional `I.refObject(g,'bus'|'car'|'house', x, base, w, {k})` + `I.caps` / `I.pill('SAME WEIGHT')` | build order: section 5 of format-map.md |
| `barChart` | `I.gridBoard` + `I.barChart(g,t,{title, sub, bars:[{label, value, text:k=>…}], at})` | bars stagger 0.5 s |
| `timeline` | `I.gridBoard` + `I.timeline(g,t,{ticks, from, to, pin, label})` | the marker slides 1.4–1.6 s |
| `bigStat` | `I.gridBoard` + `I.bigStat(g,t,{count:[0,1776], fmt:v=>String(Math.round(v))})` or `{str:'~9 IN 10 HAVE ONE'}` | count 1.2 s |
| `stat` | over a scene: `I.stat(g,t,{str:'-1.5 °C', sub:'…', x, y, at})` | lands on the word |
| `stamp` | board: measured creature + `I.dashedBox` around a ghost silhouette + `I.stamp(g,t,{str:'NEVER VERIFIED'})` | the stamp slams 0.25 s |
| `sonar` | `O.abyss` or a board + creature silhouette + `I.sonar(g,t,{x,y,label:'ELECTRIC FIELD OF YOUR HEARTBEAT'})` | rings every 2.4 s |
| `polaroid` | `I.gridBoard(g,t,{z:1})` + `I.polaroid(g,t,{snap: I.snapOf('<previous shot id>'), caption, k: I.freezeK(t, 0.3, 0.8)})` | freeze → shrink 0.8 s, then hold |
| `photo` | `const img = await I.loadImage('/project/input/images/x.jpg')` at module top, then `I.photo(g,t,img,{dur:info.dur, credit:'© owner'})` | Ken Burns 8% |

| `jungle` `skyWorld` `city` `desert` `savanna` `snowPeaks` `cave` `space` | `const {M, GY, front} = W.<set>(g,t,cam,{…})` → walker or kit character in `layer(g,cam,1,…)` → `front?.(g,t)` (worlds.md) | push 4–6%, drift 10–20 u/s |

Extra overlays: `I.arrow` (curved thumbnail-style arrow), `I.porthole` (dashed inset showing what's inside something, e.g. fish in a stomach), `I.pill`, `I.caps`, `O.bubbles`, `O.ripples`, `O.iceCeiling({hole})` for ice-hole dives, `O.seafloor`, `O.moon`/`O.sun`.

**Scale cheat sheet:** a shark body is `SPECIES.shark.L` = 600 units at s = 1. To show an animal of `m` metres on a board where the diver (1.8 m) is `h` units tall: `pxPerM = h/1.8`, `s = m*pxPerM / SPECIES[kind].L`. Keep the biggest thing ≤ 80% of the frame width. If it doesn't fit, shrink the diver.
