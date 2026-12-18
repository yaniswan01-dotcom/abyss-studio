# Engine reference

## Folder layout
```
abyss-studio/
  render.mjs  player.html  package.json
  engine/   core.js styles.js ocean.js creatures.js diver.js infographic.js stage.js  (+ aiTrends legacy: rig2d.js fx2d.js ui2d.js three-kit.js) player.js
  tools/    format_plan.py doctor.py verify_kit.py qc_check.py new_project.py transcribe.py parse_script.py beats.py common.py stock_footage.py compose_footage.py footage_sheet.mjs
  audio/    dsp.py sfx.py music.py mix.py
  examples/ocean-demo/   (reference project: scenes + story)
  projects/<slug>/
     config.json   input/ (voiceover, script, music)   timeline/ (words, sentences, beats)
     story/shots.json  story/bible.md   scenes/cast.js  scenes/sets/*.js  scenes/shots/*.js
     build/ (sheets, stills, styles, parts, music.wav, mix.wav, video_silent.mp4)   out/<title>.mp4
```
Every `.js` under `scenes/` is loaded automatically (files starting with `_` are skipped). Import the engine with absolute paths (`'/engine/core.js'`) and project files relatively (`'../cast.js'`).

## config.json
`{ title, aspect: "16:9"|"9:16", resolution: "720p"|"1080p"|"1440p"|"2160p", fps: 24, style: "abyss", voiceover, script, duration, captions: bool, captionStyle?: {y,size,max}, bars: null|"wide"|"scope"|"none"|number, fadeIn: 0.5, fadeOut: 0.8, music: {enabled, gainDb, file?, seed?, key?}, sfx: {enabled, gainDb}, loudness: -14 }`

## story/shots.json
```json
{ "title": "…", "duration": 312.4,
  "shots": [ { "id": "s001", "start": 0, "end": 3.4, "line": "spoken words", "scene": "what we see", "set": "cafe",
               "bars": null, "in": {"type": "cut|fade|dip|dipWhite|flash|whip|zoom", "dur": 0.4, "dir": 1},
               "sfx": [{"at": 0.4, "name": "buzz", "gain": -10}], "amb": {"name": "murmur", "gain": -26},
               "params": {}, "vignette": true, "captions": true, "notes": "" } ],
  "music": [ {"start": 0, "end": 42, "mood": "mystery", "intensity": 0.4} ],
  "sfx": [ {"t": 120.5, "name": "impact", "gain": -6} ] }
```

## Shot modules
```js
import { E, V, registerShot, mood, layer, blurLayer, veil, ease, prog, key, wordTime, talkAmount } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, walkPose, bigFace, headPos } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';  import * as UI from '/engine/ui2d.js';
import { lab } from '../sets/lab.js';  import { MAX, DOC } from '../cast.js';

registerShot('s013', { draw(g, t, info) {            // 2D: g = canvas ctx in logical units, t = seconds into the shot
  const cam = { z: 1 + 0.06 * ease.inOut(t / info.dur), x: -30 };
  const { GY, M } = lab(g, t, cam);
  layer(g, cam, 1, g => drawFigure(g, { x: E.W/2 - 40, y: GY, s: 1.4, facing: -1, outfit: DOC,
        pose: breathe(posesAt(t, [[0, 'stand'], [0.4, 'point']]), t), expr: 'smile', rim: { color: M.rim, dir: [0, -1] } }));
  FX.dust(g, t);
}});
registerShot('s008', { kind: '3d',                   // 3D: init once (T = three-kit), draw per frame, optional 2D overlay
  init(T, info) { const st = T.stage({ mood: 'golden' }); /* build */ return { stage: st }; },
  draw(s, t, info, T) { T.orbit(s.stage.camera, t, { target: [0, 1, 0], radius: 6, height: 2.5, from: -0.8, to: 0.3, dur: info.dur }); },
  overlay(g, t, info, s) { /* 2D graphics on top, logical units */ } });
```
`info = { dur, globalT, p, line, shot, ...shot.params }`. An exception inside a shot is printed to the console and drawn as red text on the frame, so check the render output.

## Core, rig, FX and UI API (logical units: 16:9 → 1920×1080, 9:16 → 1080×1920)
- **core.js:** `E` (W, H, PX, fps, vertical, cfg, words, shots), `V(h, v)`, `clamp lerp prog ease{linear,in,out,inOut,sine,outBack,outElastic} key(t, [[t,v],…], ease) mixVal rng(seed) noise(x, seed) shake(t, amp, freq, seed) talkAmount(globalT, from, to) wordTime(word, afterGlobalT)`, colour `rgb css mix alpha shade`, `mood(name) S() setStyle`, draw `rr seg poly circle ring linGrad radGrad glow fillRect backdrop veil text measure FONTS`, camera `layer(g, cam, depth, fn) blurLayer(g, amount, fn, cam?, depth?)`, `registerShot getShot`.
- **rig2d.js:** `drawFigure(g, {x, y, s, facing, pose, rot, outfit, expr, talk, blink, look:[x,y], rim:{color, dir, w}, dim, alpha, prop, shadow, trail})`. Poses: `POSES.{stand, relaxed, talk, explain, point, pointUp, wave, cheer, handsOnHead, crossArms, think, shrug, holdFront, phone, reach, sad, facepalm, ready, crouch, sit, sitBack, kneel, lie(+rot), dive(+rot), kick, jump, fall}`, plus `posesAt, blendPose, breathe, walkPose(phase, {run})`, `face(g, x, y, r, {expr, talk, blink, look, front})`, `bigFace(g, cx, cy, r, {outfit, expr, talk, blink, look, rimColor, rimSide, tilt})`, `headPos(o) → [x, y, r]`, `soccerBall(g, x, y, r, rot)`. Props: `phone, ball, paper, cup, paddle, pointer, tablet, flashlight`. Outfit: `top: hoodie|labcoat|trench|jersey|tshirt|suit|dress|tracksuit|none, color, color2, legs, head: cap|capBack|beanie|fedora|headband|visor|hood|ponytail|bun|curly|spiky|none, headColor, face: glasses|sunglasses, gloves, number, kid`. Custom poses are plain objects with the 11 points; edit a copy (`{...POSES.sit, hF:[34,-188]}`).
- **fx2d.js:** `rain drops dust snow stars fog sun moon godRays lightCone pool lensStreak sparkle lightning speedLines rings skyline hills clouds tree pine lampPost windowFrame facade door chair stool counter screen bed clock floorLines crowd`.
- **ui2d.js:** `titleCard bigLine badge readout callout dimension dataCard compareBars meter blueprint bpStroke lineFigure bubble endScreen captions`.

## three-kit.js (passed as `T` to `init`/`draw`)
`T.stage({mood, fov, fog:[near, far], sky, keyPos, keyIntensity, ambient, bloom})` → `{scene, camera, composer, sun, add(...objs), render(), dispose()}`. Builders: `box cyl cone sphere plane ground(w, d, color, tex) planks tiles windowPane(w, h, {glowColor, cols, rows, power, interior}) shaft(w, len, color, opacity) building(w, h, d, {color, win, lit}) tree3D pine3D crowd3D({rows, perRow, width, step, rise, colors}) figure3D(outfit, {rim, pose, s}) → .setPose(pose)`, `mat basic canvasTex`, and cameras `orbit(camera, t, {target, radius, height, from, to, dur})` and `dolly(camera, t, [[t, {pos, look, fov}], …])`. Units are metres, a figure is ~1.7 m and faces +x. 3D shots get the same grade, bars and grain automatically. Keep exposure moody: let windows and lamps be the brightest things, and keep the floor dark.


# Abyss Studio modules (use these for every ocean video)

`core.js` additions: `FONTS.info` = Montserrat (caps labels), the moods `surface | midwater | deep | sunsetSea | nightSea | info` (extra keys: `water[4]` top→bottom, `ray`, `caustic`, `particle`, `sun`, `seaTop`, `foam`, `grid`), the styles `abyss` (default), `prehistoric` and `arctic`, and `S().ui` gains `pill`, `you` (orange) and `stamp` (red).

## ocean.js (sets return anchors; draw subjects in `layer(g, cam, 1, …)` after them)
- `underwater(g,t,cam,{mood, surfaceY, sunX, depthK, rays, rayA, rayCount, snow, caustics, floorY})` → `{M, SY}`
- `splitLevel(g,t,cam,{mood, waterY, sun:{x,y,r}|false, clouds})` → `{M, WY, surface(g,t)}`. Call `surface` after the subjects so the waterline crosses them.
- `seaHorizon(g,t,cam,{mood, horizonY, sun, moon:{x,y,r}, glints, clouds})` → `{M, HY}`
- `topDown(g,t,cam,{mood, rings:[[x,y]], below:fn(g), belowA, belowDepth})`
- `abyss(g,t,cam,{mood:'deep', glowX, glowY, far:fn(g), farA, snow})`
- Atmosphere and props: `godRays, caustics, marineSnow, foregroundSnow(g,t,cam,M,{count,a}), bubbles({x,y,rate,t0,t1}), splash({x,y,k,size}), ripples, flashlight(g,t,{x,y,ang,len,spread,a}), surfaceLine, seafloor, iceCeiling({y,hole:{x,w}}), sun(g,x,y,r,M), moon(g,x,y,r,M), clouds, waveLine`

## creatures.js
`creature(g,t,{kind, x, y, s, rot, facing, jaw 0..1, jawMax, eyeGlow, eyeOpen, fog 0..1, fogColor, silhouette, silColor, curve, speed, swim, a, outline, seed, parasite, showTeeth, spec})` → `{head, at(u,v), length}`. The anchor is the **head tip**, and the body trails behind (`facing: -1` swims left). `at(u,v)` gives world points on the body (u 0 = head … 1 = tail, v −1 = back … 1 = belly), useful for attaching labels or parasites.
Kinds: `shark, greenland, mosasaur, spermWhale, humpback, placoderm, orca, fish` (orca has colour `patches`: eye patch, flank lobe, saddle). `squid(g,t,{x,y,s,rot,facing,color,eyeGlow})`.
**New species:** `SPECIES.myFish = {...SPECIES.shark, L: 400, top:'#…', belly:'#…', topP:[[u,h]…], botP:[[u,h]…], fins:[{u, v:-1|1|v, far, flap, color:'belly', pts:[[x,y]…]}], tail:[[x,y]…], eye:{u,v,r,color}, jaw:{u0,u1,v0,v1,teeth,tooth,lowerOnly}, gills, spots:{n,c,r:[min,max]}, wrinkles, grooves, knobs, ridge, plate, beat:'side'|'vertical', bend, freq}`. All lengths are fractions of `L`, and fin/tail points have +x toward the head and +y down.

## diver.js
`diver(g,t,{x,y,s,rot,facing,pose,kit,silhouette,silColor,a})` → `{hand, handDir, head}` (anchor = hips, ~225 units tall at s = 1). Poses: `POSES.{stand, tread, swim, reach, floatBack, scared, sink, torch}`, `kick(pose,t,{amp,speed,arms})`, `tread(t) → {pose, bob}`, `posesAt(t, [[0,'swim'],[1.2,'scared']])`. Also `diverTop(g,t,{x,y,s,rot,spread})`, `diverBack(g,t,{x,y,s,look})` and `humanScale(g,{x,y,h,label})`. `KIT` colours: suit, trim, fin, tank, skin, glass, hair.

## infographic.js
`atWord(info, word, fallback)`, `caps(g,str,x,y,{size,color,align,spacing,a})`, `pill(g,str,x,y)`, `gridBoard(g,t,cam,{mood:'info'})`, `eraTitle(g,t,{str,sub,y,at,dur,gold})`, `stat(g,t,{str,sub,x,y,size,at})`, `bigStat(g,t,{str|count:[a,b],fmt,sub,at})`, `measureLine(g,t,{x1,x2,y,label,at,color})`, `barChart(g,t,{title,sub,bars:[{label,value,text,color}],at,stagger})`, `timeline(g,t,{ticks,from,to,pin,label,at,d})`, `polaroid(g,t,{snap,caption,k,x,y,w,rotEnd})` + `freezeK(t,at,d)` + `snapOf(id, lt?)`, `stamp(g,t,{str,x,y,rot,at})`, `dashedBox`, `mapPin(g,t,{x,y,label,at})`, `sonar(g,t,{x,y,rings,maxR,label})`, `photo(g,t,img,{dur,z,pan,credit})` + `loadImage(url)` (await it at module top: `const img = await I.loadImage('/project/input/images/map.jpg')`), `refObject(g,'bus'|'car'|'house',x,y,w,{k})`, `arrow`, `porthole`.

## detail.js (see detail.md)
`shadeShape(g, path, {base, shadow, rim, light, shadowW, rimW, ink, outline, texture})`, `limbShade(g, pts, w, {base, shadow, rim, light})`, `capsulePath(pts, w)`, `contactShadow(g, x, y, w, a)`, `texture(g, 'fur'|'bark'|'scales'|'stipple'|'hatch'|'wrinkles', [x,y,w,h], {color, density, dir, len, seed})`, `blink(t, period, seed)`, `breath(t, rate, amt)`, `lagWave(t, i, {amp, freq, lag, drive})`, `dustKick(g, x, y, k)`, `grassTufts(g, t, {y, n, h, color, light})`, `leafCluster(g, x, y, r, {color, lit, dark, light})`, `hazeBand(g, y, h, color, a)`. A `path` is `(g) => …` that adds sub-paths without `beginPath`. Options added elsewhere: `diver({light, rim, groundY})` and `creature({light, rimColor, shadowW, rimW, shadowA, texture})`.

## toon3d.js (cel-shaded 3D with ink outlines)
`toonMat(color, {steps})`, `outline(mesh, width)`, `ink(geometry, color, {lineW, line, cast})`, `toonNight({keyIntensity, ambient, keyPos, fog, sky, bloom})` (moonlit stage), `glowSprite(color, size)`, `fireflies(n, box)` (+ `.tick(t)`), `toonGround(size)`, `toonTree(h)`, `toonBalete({h})` (+ `.tick`). Use it in `kind: '3d'` shots with `T.orbit` / `T.dolly`.

## worlds.js
Sets: `jungle, skyWorld, city, desert, savanna, snowPeaks, cave, space` (`(g,t,cam,o)` → `{M, GY, CX, front?}`). Props: `canopyTree palm fern leaf vine cloudPuff building streetLamp car acacia mountain ridge stalactites stars planet bird motes`. Moods: `jungle jungleNight sky skySunset cityDay cityDusk cityNight desert savanna snow cave space`. Diver additions: `KITS.{explorer, arctic, city, pilot, astronaut, scuba}`, the options `gear, feet, hat, backpack`, and `walk(t,{speed,run}) → {pose, bob}`. Infographic: `stat({..., plate:true})`. Details are in worlds.md.

The aiTrends stick-figure modules (`rig2d`, `fx2d`, `ui2d`, `three-kit`) still work (e.g. `three-kit` for a 3D ocean-floor fly-through), but the Abyss look uses the modules above.

## footage.js (mixed mode, see stock-footage.md)
- `footageShot(id, overlay?)`: registers a shot that draws the pure-green plate, the optional overlay `(g, t, info)`, and the clip credit from `info.shot.footage[].credit` (bottom-left). Never draw green in overlays.
- `greenPlate(g)`, `footageCredit(g, t, info, {x, y, size, a})`, `GREEN`.
- Clips are keyed in after rendering with `tools/compose_footage.py`.

## stage.js (continuity, ground plane, seated poses, horror type) — see references/continuity.md
`regAbs(id, fn(g, T, t, info))`, `camAt(T, [[T, z, cx, cy], …])`, `lerpPose(a, b, k)`;
`groundPlane(g, T, cam, { GY, M, path })` → `{ dAt, atY }`; `SEATED`, `SEATED_SCARED`, `SEATED_HY`;
`scaryText(g, t, str, x, y, a0, { size, color, maxW, drip, jitter, dur })`, `SCARY_FONT`, `redGrade(g, t, k)`;
wildlife: `butterfly(g, t, x, y, s, { rest, c1 })`, `perchBird(g, t, x, y, s)`, `flower(g, x, y, s, color)`, `skyBirds(g, t)`.
