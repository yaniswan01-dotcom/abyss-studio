// 186.9 s → 364.7 s: the snow leopard (age 2), winter (age 3, lesson one fails), the spring oasis (lesson two), the ovoo,
// age 5, the coal road video, the scientists and the claw, the auction and the ranger.
import * as THREE from 'three';
import { registerShot, E, ease, prog, lerp, clamp, text, rr } from '/engine/core.js';
import { nameTag, bigLabel, leaderTag, ageTag, stampBox, lessonTag, camFrame } from '/engine/hud2d.js';
import { mat } from '/engine/three-kit.js';
import { creature } from '/project/scenes/models.js';
import { mongoliaMap, NEMEGT } from '/project/scenes/shots.js';
import { arms, box } from '/project/scenes/story1.js';
import { V, run, cam, scr, go, boneAt, theri, tv, dog, DOG, wolf, person, goats, camp, plain, mountain, oasis, road, winter, studio, mesh, flat, saxaul, feathers, rock, ger } from '/project/scenes/sets.js';

const ORANGE = '#f2a33a', RED = '#e2352b', GREEN = '#3fa34d', PI = Math.PI;
const shot = (id, def) => registerShot(id, { kind: '3d', ...def });
const at = (s, m, re, dy = 0) => { const p = boneAt(m, re); p.y += dy; return scr(s, p.x, p.y, p.z); };
const tag = (g, t, p, dx, dy, str, st = 0.5) => leaderTag(g, t, p, [p[0] + dx, p[1] + dy], str, st);
const fwd = (m, d) => V(Math.sin(m.rotation.y) * d, 0, Math.cos(m.rotation.y) * d);

// ---- the snow leopard, age 2 (186.9–222.2): the path runs along +x at z = 0; her ledge is a rock top at (2, 2.6, -4.2)
const LEDGE = [2, 2.68, -4.2];
const hills = (T, { leo = 'idle' } = {}) => { const s = mountain(T); s.G = goats(s, 12, { x: [-2, 14], z: [-0.8, 0.8], walk: PI / 2, v: 0.8, seed: 21 }); s.b = s.add(theri(2.2, { marks: true }));
  s.L = s.add(creature('leo_' + leo, { length: 2.2, ground: true })); s.L.position.set(...LEDGE); s.L.rotation.y = 0.6; return s; };
shot('g01', { init: T => hills(T), draw(s, t, i) { run(s, t); go(s.b, t, -6, 0, PI / 2, 0.8, 'Walk', 0.8 / tv(2.2)); cam(s, t, i, [-10, 2.2, 7], [0, 1, 0], { push: 0.15, side: 1.2, fov: 42 }); },
  overlay(g, t) { ageTag(g, t, { age: 'AGE 2', size: '≈2.2 m long · our guess', fill: 0.25, at: 0.2 }); nameTag(g, t, 'SUMMER PASTURE', 'up in the mountains', { at: 0.5 }); } });
shot('g02', { init: T => hills(T), draw(s, t, i) { run(s, t); s.L.pose(t, null); cam(s, t, i, [4.6, 3.5, -1.2], [LEDGE[0], LEDGE[1] + 0.4, LEDGE[2]], { push: 0.2, side: 0.6, fov: 38 }); },
  overlay(g, t) { nameTag(g, t, 'SNOW LEOPARD', 'the rocks belong to her', { at: 0.3 }); } });
shot('g03', { init: T => hills(T), draw(s, t, i) { run(s, t); s.L.pose(t + 2, null); const p = s.L.position.clone().add(fwd(s.L, -0.6)); cam(s, t, i, [p.x + 2.4, p.y + 0.8, p.z + 1.4], [p.x, p.y + 0.3, p.z], { push: 0.15, side: 0.5, fov: 40 }); },
  overlay(g, t, i, s) { const p = s.L.position.clone().add(fwd(s.L, -0.9)); tag(g, t, scr(s, p.x, p.y + 0.25, p.z), 120, -260, 'TAIL ≈ HER WHOLE BODY', 0.6); } });
shot('g04', { init: T => hills(T), draw(s, t, i) { run(s, t); s.L.pose(t + 4, null); const h = s.L.position.clone().add(fwd(s.L, 0.75)); cam(s, t, i, [h.x + 0.4, h.y + 0.5, h.z + 1.2], [h.x, h.y + 0.4, h.z], { push: 0.25, side: 0.2, fov: 32 }); } });
shot('g05', { init: T => hills(T), draw(s, t, i) { run(s, t); s.L.pose(t + 5, null); go(s.b, t, -9, 0, PI / 2, 0.5, 'Walk', 0.5 / tv(2.2)); cam(s, t, i, [LEDGE[0] - 0.6, LEDGE[1] + 1.1, LEDGE[2] - 1.4], [-3, 0.6, 0.5], { push: 0.15, side: 0.4, fov: 42 }); },
  overlay(g, t) { stampBox(g, t, 'WAITING FOR THE LAST ONE', E.W / 2, 150, { at: 0.6, color: ORANGE, size: 50 }); } });
shot('g06', { init: T => hills(T), draw(s, t, i) { run(s, t); s.b.position.set(-3, 0, 0.6); s.b.rotation.y = -0.4; s.b.pose(t, 'Pull'); cam(s, t, i, [1.5, 1.6, 4.5], [-3, 1, 0], { push: 0.15, side: 0.6, fov: 40 }); },
  overlay(g, t, i, s) { tag(g, t, at(s, s.b, /head/), 220, -160, 'THE LAST ONE: YOU', 0.6); } });
const pounce = T => { const s = hills(T, { leo: 'attack' }); s.b.position.set(-3, 0, 0.6); s.b.rotation.y = -0.4; return s; };
shot('g07', { init: pounce, draw(s, t, i) { run(s, t); s.b.pose(t, 'Pull'); const k = ease.inOut(prog(t, 0.1, 1.0)), a = V(...LEDGE), b = V(-3, 1.4, 0.3);
    s.L.position.lerpVectors(a, b, k).y += Math.sin(k * PI) * 1.6; s.L.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); s.L.pose(t * 1.2, null); cam(s, t, i, [3, 1.2, 5], [-1, 1.4, -1.5], { push: 0.1, side: 0.5, fov: 46, shake: 0.03 }); } });
shot('g08', { init(T) { const s = pounce(T); s.L.position.set(-3.1, 0.9, 0.25); s.L.rotation.y = -1.2; feathers(s, [-3, 1.3, 0.5], 0.1, 160); return s; },
  draw(s, t, i) { run(s, t); s.b.pose(t, 'Run', 0.4); s.b.rotation.y = -0.4 + Math.sin(t * 6) * 0.15; s.L.pose(0.6 + t, null); cam(s, t, i, [-0.5, 1.4, 3.6], [-3, 1.1, 0.4], { push: 0.15, side: 0.4, fov: 40, shake: 0.04 }); },
  overlay(g, t) { stampBox(g, t, 'LIKE PILLOW STUFFING', E.W / 2, 150, { at: 1.2, color: ORANGE, size: 48 }); } });
const flipped = T => { const s = hills(T, { leo: 'idle' }); s.b.rotation.set(0, 0.3, PI); s.b.position.set(-3, 1.05, 0.6); s.L.position.set(-5.4, 0, 1.3); s.L.rotation.y = 1.3; feathers(s, [-3, 0.6, 0.6], -2, 80); return s; };
shot('g09', { init: flipped, draw(s, t, i) { run(s, t); s.b.pose(t, 'Idle'); s.L.pose(t, null); cam(s, t, i, [-1, 1.6, 4.5], [-3.6, 0.6, 0.6], { push: 0.15, side: 0.5, fov: 42 }); },
  overlay(g, t) { stampBox(g, t, 'EVERY CLAW TO THE SKY', E.W / 2, 150, { at: 1.2, color: ORANGE, size: 48 }); } });
shot('g10', { init: flipped, draw(s, t, i) { run(s, t); s.b.pose(t + 2, 'Idle'); s.L.pose(t + 3, null); const h = s.L.position.clone().add(fwd(s.L, 0.75)); cam(s, t, i, [h.x - 0.4, h.y + 0.55, h.z + 1.4], [h.x + 0.3, h.y + 0.4, h.z], { push: 0.2, side: 0.2, fov: 34 }); } });
shot('g11', { init(T) { const s = flipped(T); const h = s.L.position.clone().add(fwd(s.L, 0.8)); feathers(s, [h.x, 0.55, h.z], 0.0, 30); return s; },
  draw(s, t, i) { run(s, t); s.L.pose(t + 5, null); const h = s.L.position.clone().add(fwd(s.L, 0.75)); cam(s, t, i, [h.x + 0.5, h.y + 0.5, h.z + 1.3], [h.x, h.y + 0.45, h.z], { push: 0.2, side: 0.2, fov: 34 }); },
  overlay(g, t) { stampBox(g, t, 'MOUTHFUL OF FEATHERS', E.W / 2, 150, { at: 0.5, color: ORANGE, size: 48 }); } });
shot('g12', { init(T) { const s = hills(T, { leo: 'walk' }); s.b.rotation.set(0, 0.3, PI); s.b.position.set(-3, 1.05, 0.6); return s; },
  draw(s, t, i) { run(s, t); s.b.pose(t, 'Idle'); go(s.L, t, -5.2, 1.4, -2.2, 0.9, null); cam(s, t, i, [-1, 1.4, 5], [-5, 0.6, 0], { push: 0.15, side: 0.5, fov: 42 }); },
  overlay(g, t) { stampBox(g, t, 'BAD IDEA', E.W * 0.7, 170, { at: 0.6, color: RED, size: 70 }); } });

// ---- winter: age 3, lesson one fails (222.2–241.4)
const cold = (T, L = 2.2) => { const s = winter(T, { night: true }); s.G = goats(s, 40, { x: [-6, 6], z: [-6, -1.5], seed: 31 }); s.b = s.add(theri(L, { marks: true })); return s; };
shot('h01', { init: T => cold(T), draw(s, t, i) { run(s, t); s.b.position.set(1.5, 0, -3.5); s.b.pose(t, 'Idle'); cam(s, t, i, [14, 5, 16], [0, 0.5, -4], { push: 0.15, side: 1.5, fov: 40 }); },
  overlay(g, t) { const c = Math.round(lerp(-12, -31, ease.inOut(prog(t, 0.2, 2)))); box(g, 'TONIGHT', `${c} °C`, { color: '#9fd0ff' }); } });
shot('h02', { init: T => cold(T), draw(s, t, i) { run(s, t); s.b.position.set(0.5, 0, -3.2); s.b.rotation.y = 0.3; s.b.pose(t, 'Idle'); cam(s, t, i, [3.6, 1.7, 0.4], [0.3, 1.3, -3.4], { push: 0.2, side: 0.4, fov: 40 }); },
  overlay(g, t) { nameTag(g, t, 'EVERY WINTER', 'press in with the goats', { at: 0.3 }); } });
shot('h03', { init: T => cold(T), draw(s, t, i) { run(s, t); go(s.b, t, 0, 2.8, PI, 1.1, 'Walk', 1.1 / tv(2.2)); cam(s, t, i, [1.2, 1.8, 6.5], [0, 0.9, 0.5], { push: 0.15, side: 0.4, fov: 40 }); },
  overlay(g, t) { ageTag(g, t, { age: 'AGE 2', size: '≈2.2 m long', fill: 0.25, at: 0 }); stampBox(g, t, '✓ FITS', E.W * 0.7, 170, { at: 1.0, color: GREEN, size: 64 }); } });
const stuck = T => { const s = cold(T, 3); s.k = s.add(person('boy', 1.45)); s.k.position.set(0.3, 0, -2.4); s.k.rotation.y = 0.1; return s; };
shot('h04', { init: stuck, draw(s, t, i) { run(s, t); const z = Math.max(1.75, 3.8 - t * 1.2); s.b.position.set(0, 0, z); s.b.rotation.y = PI + (z <= 1.75 ? Math.sin(t * 5) * 0.06 : 0); s.b.pose(t, z > 1.75 ? 'Walk' : 'Idle', 0.9);
    cam(s, t, i, [3.6, 1.6, 5.6], [0, 1.1, 0.5], { push: 0.15, side: 0.4, fov: 40 }); },
  overlay(g, t) { ageTag(g, t, { age: 'AGE 3', size: '3 m long · our guess', fill: 0.33, at: 0.1 }); stampBox(g, t, "✗ DOESN'T FIT", E.W * 0.68, 170, { at: 1.6, color: RED, size: 60 }); } });
shot('h05', { init: stuck, draw(s, t, i) { run(s, t); s.b.position.set(0, 0, 1.75); s.b.rotation.y = PI; s.b.pose(t, 'Look'); cam(s, t, i, [-0.9, 1.2, -4.6], [0, 1.4, 1.5], { push: 0.15, side: 0.4, fov: 40 }); } });
shot('h06', { init: stuck, draw(s, t, i) { run(s, t); s.b.position.set(0, 0, 2.4); s.b.rotation.y = PI; s.b.pose(t, 'Idle'); cam(s, t, i, [5, 2.4, 8], [0, 1.2, 0], { push: 0.15, side: 0.8, fov: 40 }); },
  overlay(g, t) { bigLabel(g, t, 'LESSON ONE', E.W / 2, 150, { at: 0.1, size: 90, sub: 'STAY WITH THE HERD' }); stampBox(g, t, '✗', E.W / 2 + 480, 160, { at: 0.7, color: RED, size: 100 }); lessonTag(g, t, { n: 1, total: 3, at: 0 }); } });
const outside = T => { const s = winter(T, { night: true }); s.b = s.add(theri(3, { marks: true })); s.b.position.set(4, 0, 4); s.b.rotation.y = -0.6;
  s.G = goats(s, 26, { x: [1.5, 6.5], z: [1.5, 6.5], seed: 37 }); s.G.forEach(m => { const d = m.position.clone().sub(s.b.position); d.y = 0; if (d.length() < 0.9) m.position.add(d.setLength(0.9)); m.rotation.y = Math.atan2(-d.x, -d.z); }); return s; };
shot('h07', { init: outside, draw(s, t, i) { run(s, t); s.b.pose(t, 'Idle'); cam(s, t, i, [7.5, 1.0, 8], [4, 0.8, 4], { push: 0.15, side: 0.5, fov: 40 }); } });
shot('h08', { init: outside, draw(s, t, i) { run(s, t); s.b.pose(t + 2, 'Idle'); cam(s, t, i, [10, 5, 14], [4, 0.8, 3.5], { push: -0.15, side: 1.5, fov: 40 }); },
  overlay(g, t) { bigLabel(g, t, 'YOU ARE A HERD', E.W / 2, 150, { at: 0.2, size: 100 }); } });

// ---- the spring oasis (241.4–283.8): age ~3.5
const SPRINGS = [97.6, 43.4];
registerShot('i01', { draw(g, t) { mongoliaMap(g, t, { from: [101, 44.2, 1.6], to: [99.3, 43.9, 2.1], dur: 3.7, tag: false, pinAt: -1, route: { at: 0.4, pts: [NEMEGT, [100, 43.2], [98.6, 43.1], SPRINGS], label: 'THE SPRINGS', sub: 'at the foot of the mountains' } }); } });
const springs = T => { const s = oasis(T); s.b = s.add(theri(3.5, { marks: true })); s.b.position.set(7, 0, 2); s.b.rotation.y = -2.4;
  s.C = [0, 1, 2].map(k => { const c = s.add(creature('camel', { length: 3.2, ground: true })); c.position.set(-12 + k * 3.4, 0, -2.6 - k * 0.6); c.rotation.y = PI - 0.2 + k * 0.2;
    c.hump = s.add(mesh(new THREE.SphereGeometry(0.3, 16, 12), new THREE.MeshStandardMaterial({ color: '#4e3626', roughness: 0.85 }), 0, 0, 0)); c.hump.scale.set(0.8, 0.85, 1.15); return c; }); // wild Bactrians: a second hump over the withers
  s.bear = s.add(creature('bear', { length: 1.9, ground: true })); s.bear.position.set(9, 0, -2.2); s.bear.rotation.y = -0.87; return s; };
const sp = (s, t) => { run(s, t); s.C.forEach((c, k) => { c.pose(t + k * 2); c.hump.position.lerpVectors(boneAt(c, /Spine2/), boneAt(c, /Spine_05/), 0.62).add(V(0, 0.25, 0)); c.hump.rotation.y = c.rotation.y; }); s.bear.pose(t * 0.4); s.b.pose(t, 'Idle'); };
shot('i02', { init: springs, draw(s, t, i) { sp(s, t); cam(s, t, i, [-6, 1.6, 6], [-9, 1.3, -3], { push: 0.15, side: 0.6, fov: 40 }); },
  overlay(g, t) { nameTag(g, t, 'WILD CAMELS', 'drinking at the springs', { at: 0.3 }); } });
shot('i03', { init: springs, draw(s, t, i) { sp(s, t); cam(s, t, i, [-2, 4, 14], [-8, 1.2, -3], { push: 0.15, side: 1.2, fov: 40 }); },
  overlay(g, t) { box(g, 'LEFT HERE', `< ${Math.round(lerp(2000, 700, ease.out(prog(t, 0.2, 1.8))))}`); text(g, 'and they walk for days between springs', E.W / 2, E.H - 70, { size: 32, color: '#fff', weight: 800, font: 'Nunito', stroke: 6, strokeColor: 'rgba(0,0,0,.45)' }); } });
shot('i04', { init: springs, draw(s, t, i) { sp(s, t); cam(s, t, i, [5.5, 1.0, 1.2], [9, 0.6, -2.4], { push: 0.15, side: 0.4, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, '?', E.W * 0.7, 200, { at: 0.8, color: ORANGE, size: 90 }); } });
shot('i05', { init: springs, draw(s, t, i) { sp(s, t); cam(s, t, i, [10.5, 1.0, 2.5], [9.1, 0.6, -2.0], { push: 0.2, side: 0.3, fov: 36 }); },
  overlay(g, t) { nameTag(g, t, 'GOBI BEAR', 'the rarest bear on Earth', { at: 0.3 }); } });
shot('i06', { init: springs, draw(s, t, i) { sp(s, t); cam(s, t, i, [12, 1.6, 2], [9, 0.6, -2.2], { push: 0.15, side: 0.5, fov: 38 }); },
  overlay(g, t) { box(g, 'LEFT ON EARTH', `≈ ${Math.round(lerp(300, 30, ease.out(prog(t, 0.2, 1.8))))}`, { color: '#ffcf7a' }); } });
shot('i07', { init: springs, draw(s, t, i) { sp(s, t); cam(s, t, i, [5.2, 0.7, 1.6], [7.2, 0.3, -0.6], { push: 0.2, side: 0.3, fov: 38 }); },
  overlay(g, t, i, s) { const r = s.rhubarb[0].position; tag(g, t, scr(s, r.x, 0.5, r.z), -200, -200, 'WILD RHUBARB', 0.5); } });
shot('i08', { init: springs, draw(s, t, i) { sp(s, t); s.b.pose(t, 'Look'); const h = boneAt(s.b, /head/), f = h.clone().add(fwd(s.b, 2.4)).add(V(0.6, 0.1, 0.6)); cam(s, t, i, [f.x, f.y, f.z], [h.x, h.y - 0.1, h.z], { push: 0.2, side: 0.3, fov: 34 }); },
  overlay(g, t) { stampBox(g, t, 'WOLVES', E.W * 0.7, 180, { at: 0.8, color: RED, size: 70 }); } });
registerShot('i09', { draw(g, t) { mongoliaMap(g, t, { from: [99.8, 44.0, 1.8], to: [99.0, 43.5, 2.6], dur: 4.7, tag: false, pinAt: -1, route: { at: 0.2, pts: [NEMEGT, [100, 43.2], [98.6, 43.1], SPRINGS], label: 'SPLIT-EAR FOLLOWED', sub: 'hundreds of kilometres, for one meal' } }); } });
const standoff = (T, stand = false) => { const s = springs(T); s.b.position.set(4, 0, 2); s.b.rotation.y = 0.4; s.bear.visible = !stand; if (stand) { s.bs = s.add(creature('bear_stand', { length: 2.1, ground: true })); s.bs.position.set(5.8, 0, 0.4); s.bs.rotation.y = 2.2; }
  s.W = [s.add(wolf(1.5, true)), s.add(wolf(1.35)), s.add(wolf(1.35)), s.add(wolf(1.35))]; s.W.forEach((w, k) => { const a = 0.4 + k * 0.55; w.position.set(4 + Math.sin(a) * 6, 0, 2 + Math.cos(a) * 6); w.rotation.y = a + PI; }); return s; };
shot('i10', { init: T => standoff(T), draw(s, t, i) { sp(s, t); s.W.forEach((w, k) => { const a = 0.4 + k * 0.55 + t * 0.06, r = 6.5 - t * 0.4; w.position.set(4 + Math.sin(a) * r, 0, 2 + Math.cos(a) * r); w.rotation.y = a + PI * 0.65; w.pose(t + k, 'Stalk'); });
    cam(s, t, i, [4, 6, 11], [4, 0.8, 2.5], { push: 0.15, side: 1, fov: 42 }); } });
shot('i11', { init: T => standoff(T, true), draw(s, t, i) { sp(s, t); s.bs.pose(0.8 + t * 1.2); s.W.forEach((w, k) => w.pose(t + k, 'Idle')); cam(s, t, i, [10, 1.2, 7], [5.5, 1.3, 0.8], { push: 0.15, side: 0.6, fov: 40 }); } });
shot('i12', { init: T => standoff(T, true), draw(s, t, i) { sp(s, t); s.bs.pose(2.2 + t * 0.3); s.W.forEach((w, k) => w.pose(t + k, 'Idle')); cam(s, t, i, [9.5, 1.2, -0.6], [5.8, 1.5, 0.4], { push: 0.2, side: 0.4, fov: 36 }); },
  overlay(g, t) { stampBox(g, t, 'IT WANTS ITS RHUBARB', E.W / 2, 150, { at: 1.0, color: ORANGE, size: 50 }); } });
shot('i13', { init: T => standoff(T, true), draw(s, t, i) { sp(s, t); s.bs.pose(2.9 + t * 0.15); const w = s.W[0]; if (t < 2.2) w.pose(t, 'Idle'); else { const k = t - 2.2; w.rotation.y = 0.4 + 0.6; w.position.addScaledVector(fwd(w, 1), 0.02); w.pose(k, 'Walk'); }
    s.W.slice(1).forEach((x, k) => x.pose(t + k, 'Idle')); const p = w.position; cam(s, t, i, [p.x - 2.6, 0.8, p.z - 1], [p.x + 0.3, 0.55, p.z + 0.4], { push: 0.15, side: 0.4, fov: 38 }); } });
shot('i14', { init: T => standoff(T, true), draw(s, t, i) { sp(s, t); s.bs.pose(2.9 + t * 0.05); s.W.forEach(w => w.visible = false); cam(s, t, i, [11, 2.4, 10], [5, 1.5, 1], { push: 0.15, side: 1, fov: 40 }); },
  overlay(g, t) { bigLabel(g, t, 'LESSON TWO', E.W / 2, 150, { at: 0.1, size: 90, sub: "WHEN YOU CAN'T WIN, STAND NEXT TO SOMETHING BIGGER" }); lessonTag(g, t, { n: 2, total: 3, at: 0.3 }); } });

// ---- the ovoo (283.8–295.7)
function ovoo(s, x, z, h = 1.6, scarf = true) {
  const g = new THREE.Group(); for (let k = 0; k < 60; k++) { const a = k * 2.4, r = (1 - k / 60) * h * 0.6, y = (k / 60) * h * 0.8; g.add(mesh(new THREE.DodecahedronGeometry(0.12 + (k % 5) * 0.03, 0), flat(k % 3 ? '#8a8078' : '#a49a8e'), Math.cos(a) * r, y + 0.1, Math.sin(a) * r)); }
  g.add(mesh(new THREE.CylinderGeometry(0.03, 0.04, h * 0.9, 5), flat('#6a5848'), 0, h * 0.9, 0)); s.add(g).position.set(x, 0, z);
  if (scarf) { const cl = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.1, 12, 1), mat('#3b7fd4', { roughness: 0.8, side: THREE.DoubleSide })); cl.position.set(x + 0.22, h * 1.25, z); cl.rotation.z = -0.6; s.add(cl);
    const P = cl.geometry.attributes.position, X = Array.from({ length: P.count }, (_, i) => P.getX(i)); s.up.push(t => { for (let i = 0; i < P.count; i++) P.setZ(i, Math.sin(X[i] * 14 - t * 7) * 0.05 * (X[i] + 0.22)); P.needsUpdate = true; }); s.scarf = cl; }
  return g;
}
shot('j01', { init(T) { const s = plain(T, { look: 'day', seed: 6 }); ovoo(s, 0, 0, 1.8, false); s.p = s.add(person('sci')); s.p.position.set(1.6, 0, 0.6); return s; },
  draw(s, t, i) { run(s, t); s.p.rotation.y = -2 + Math.sin(t) * 0.1; cam(s, t, i, [5, 1.8, 6], [0, 1, 0], { push: 0.15, side: 1.2, fov: 40 }); },
  overlay(g, t) { nameTag(g, t, 'OVOO', 'a pile of stones for luck', { at: 0.3 }); } });
shot('j02', { init(T) { const s = plain(T, { look: 'day', seed: 6 }); ovoo(s, 0, 0, 1.8, false); return s; },
  draw(s, t, i) { run(s, t); const a = -0.6 + t * 0.35; cam(s, t, i, [Math.sin(a) * 4.5, 1.2, Math.cos(a) * 4.5], [0, 1.1, 0], { push: 0.1, side: 0.3, fov: 40 }); },
  overlay(g, t) { box(g, 'WALK AROUND', `${Math.min(3, 1 + Math.floor(t / 0.8))} ×`); } });
const shrine = T => { const s = camp(T, { look: 'dawn', pen: 0 }); s.add(saxaul(1.6, 4)).position.set(30, 0, 30); ovoo(s, 31.4, 30.4, 1.0, true); return s; };
shot('j03', { init: shrine, draw(s, t, i) { run(s, t); cam(s, t, i, [34, 1.2, 34], [30.6, 0.7, 30.2], { push: 0.15, side: 0.6, fov: 40 }); },
  overlay(g, t) { nameTag(g, t, 'A NEW OVOO', 'by the bush where you hatched', { at: 0.3 }); } });
shot('j04', { init: shrine, draw(s, t, i) { run(s, t); const p = s.scarf.position; cam(s, t, i, [p.x + 1.5, p.y + 0.3, p.z + 1.5], [p.x, p.y, p.z], { push: 0.2, side: 0.3, fov: 34 }); },
  overlay(g, t) { stampBox(g, t, 'A BLUE SCARF', E.W * 0.3, 170, { at: 0.7, color: '#3b7fd4', size: 52 }); } });

// ---- age 5 (295.7–311.8): studio, the ger and Temuulen at 13 as the size props
const big5 = (T, L = 6) => { const s = studio(T); s.add(ger()).position.set(3.5, 0, -1.5); s.k = s.add(person('boy', 1.5)); s.k.position.set(0.4, 0, 1.6); s.k.rotation.y = -0.6; s.a = s.add(theri(L, { marks: true })); s.a.position.set(-2.6, 0, 0.2); s.a.rotation.y = 0.9; return s; };
shot('k01', { init: T => big5(T, 1), draw(s, t, i) { const g2 = ease.inOut(prog(t, 0.2, 1.6)); s.a.scale.setScalar(lerp(3.5, 6, g2)); s.a.pose(t, 'Idle'); cam(s, t, i, [1.5, lerp(2, 3.2, g2), lerp(11, 15, g2)], [0, lerp(1.4, 2.4, g2), 0], { push: 0.05, side: 0.6, fov: 40 }); },
  overlay(g, t) { ageTag(g, t, { age: 'AGE 5', size: '6 m long · our guess', fill: 0.66, at: 0.1 }); } });
shot('k02', { init: T => big5(T), draw(s, t, i) { s.a.pose(t + 1, 'Idle'); const h = boneAt(s.a, /head/); cam(s, t, i, [0.8, h.y, 9], [0.6, h.y - 0.2, 0], { push: 0.15, side: 0.5, fov: 38 }); },
  overlay(g, t, i, s) { tag(g, t, scr(s, 3.75, 3.8, -1.3), 160, -110, 'THE GER CHIMNEY', 0.4); } });
shot('k03', { init(T) { const s = big5(T); s.k.position.set(-1.4, 0, 2.2); s.k.rotation.y = 2.2; return s; },
  draw(s, t, i) { s.a.pose(0.6 + t * 0.1, 'ArmsUp'); const h = boneAt(s.a, /handL/); cam(s, t, i, [h.x + 4.5, h.y * 0.6, h.z + 4.5], [h.x + 0.3, h.y * 0.62, h.z + 0.6], { push: 0.15, side: 0.4, fov: 46 }); },
  overlay(g, t, i, s) { tag(g, t, at(s, s.a, /handL/), 260, 160, 'EACH CLAW ≈ HIS ARM', 0.5); } });
shot('k04', { init: T => big5(T), draw(s, t, i) { s.a.pose(t + 3, 'Idle'); cam(s, t, i, [-6, 2.6, 11], [0, 2.2, 0], { push: 0.1, side: 0.8, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, 'A REAL ARGUMENT', E.W / 2, 140, { at: 0.2, color: ORANGE, size: 52 }); stampBox(g, t, '5 TONNES?', E.W * 0.28, 300, { at: 1.9, color: '#2f6fb8', size: 56, rot: -0.05 }); } });
shot('k05', { init: T => big5(T), draw(s, t, i) { s.a.pose(t + 6, 'Idle'); cam(s, t, i, [5, 2.6, 11], [0, 2.2, 0], { push: 0.1, side: 0.8, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, '5 TONNES?', E.W * 0.28, 300, { at: 0, color: '#2f6fb8', size: 56, rot: -0.05 }); stampBox(g, t, 'WELL SHORT?', E.W * 0.72, 300, { at: 0.3, color: RED, size: 56, rot: 0.05 }); } });
shot('k06', { init: T => big5(T), draw(s, t, i) { s.a.pose(t + 8, 'Look'); cam(s, t, i, [0, 2.4, 12], [-1, 2.4, 0], { push: 0.12, side: 0.6, fov: 40 }); },
  overlay(g, t) { const k = ease.out(prog(t, 0.1, 0.4)); g.save(); g.globalAlpha = k; rr(g, E.W / 2 - 470, 90, 940, 200, 24); g.fillStyle = 'rgba(30,32,40,.92)'; g.fill();
    text(g, 'WHICH DO YOU THINK?', E.W / 2, 160, { size: 64, color: '#fff', weight: 900, font: 'Nunito' }); text(g, '5 TONNES  or  WELL SHORT', E.W / 2, 235, { size: 38, color: ORANGE, weight: 900, font: 'Nunito' }); g.restore();
    stampBox(g, t, 'TELL ME IN THE COMMENTS', E.W / 2, E.H - 140, { at: 1.0, color: ORANGE, size: 48 }); } });

// ---- the coal road and the viral video (311.8–333.7)
const coal = T => { const s = road(T); s.b = s.add(theri(6, { marks: true })); s.b.position.set(4.8, 0, 0.4); s.b.rotation.y = -0.4; return s; };
shot('l01', { init(T) { const s = coal(T); return s; }, draw(s, t, i) { run(s, t); go(s.b, t, 12, 0.4, -PI / 2, 1.4, 'Walk', 1.4 / tv(6)); cam(s, t, i, [-14, 3.5, 16], [4, 2, -3], { push: 0.15, side: 2, fov: 42 }); },
  overlay(g, t) { nameTag(g, t, 'THE COAL ROAD', 'trucks to China, day and night', { at: 0.3 }); } });
shot('l02', { init(T) { const s = coal(T); s.one = s.trucks[0]; s.trucks.slice(1).forEach(k => k.visible = false); s.up.length = 0; return s; },
  draw(s, t, i) { const x = -10 + 6 * t - 1.6 * t * t; s.one.position.set(Math.min(x, -10 + 5.6), 0, -7.3); s.one.rotation.y = PI / 2; s.b.pose(t, 'Pull'); cam(s, t, i, [-14, 1.4, -2], [-4, 1.6, -6], { push: 0.15, side: 0.5, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, 'ONE DRIVER SLOWS DOWN', E.W / 2, 150, { at: 0.4, color: ORANGE, size: 46 }); } });
const phone = T => { const s = coal(T); s.b.position.set(8.4, 0, 1.9); s.b.rotation.y = -2.55; s.trucks.forEach(k => k.visible = false); s.up.length = 0; return s; };
shot('l03', { init: phone, draw(s, t, i) { s.b.pose(t, 'Pull'); cam(s, t, i, [16, 1.9, -6.5], [7, 3, 0], { push: 0.25, side: 0.3, fov: 34, shake: 0.03 }); },
  overlay(g, t) { camFrame(g, t, { kind: 'rec', stamp: `00:00:${String(Math.min(11, 7 + Math.floor(t))).padStart(2, '0')}` }); stampBox(g, t, 'ONE FINGER', E.W * 0.7, E.H - 180, { at: 1.6, color: ORANGE, size: 48 }); } });
function views(g, t, n) { rr(g, 70, 60, 520, 150, 20); g.fillStyle = 'rgba(20,20,26,.92)'; g.fill(); g.fillStyle = RED; g.beginPath(); g.moveTo(110, 100); g.lineTo(150, 125); g.lineTo(110, 150); g.fill();
  text(g, 'VIEWS', 330, 100, { size: 32, color: '#aaa', weight: 900, font: 'Nunito' }); text(g, n, 330, 160, { size: 62, color: '#fff', weight: 900, font: 'Nunito' }); }
const fmt = v => v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : v >= 1e3 ? Math.round(v / 1e3) + 'K' : String(Math.round(v));
shot('l04', { init: phone, draw(s, t, i) { s.b.pose(t + 3, 'Pull'); cam(s, t, i, [15, 2, -5.5], [7, 3, 0], { push: 0.15, side: 0.3, fov: 36 }); },
  overlay(g, t) { camFrame(g, t, { kind: 'rec', stamp: '00:00:11' }); views(g, t, fmt(Math.pow(10, lerp(1, 7.3, ease.in ? ease.in(prog(t, 0.1, 2.3)) : prog(t, 0.1, 2.3) ** 2)))); stampBox(g, t, 'EVERYWHERE', E.W * 0.68, 180, { at: 1.6, color: RED, size: 60 }); } });
function comment(g, t, at, x, y, who, msg) { const k = ease.out(prog(t, at, at + 0.3)); if (k <= 0) return; g.save(); g.globalAlpha = k; g.translate(x + 60 * (1 - k), y);
  rr(g, 0, 0, 760, 120, 18); g.fillStyle = 'rgba(255,255,255,.95)'; g.fill(); g.fillStyle = '#c9c3b8'; g.beginPath(); g.arc(60, 60, 34, 0, 7); g.fill();
  text(g, who, 116, 40, { size: 26, color: '#777', weight: 800, align: 'left', font: 'Nunito' }); text(g, msg, 116, 82, { size: 36, color: '#222', weight: 900, align: 'left', font: 'Nunito' }); g.restore(); }
shot('l05', { init: phone, draw(s, t, i) { s.b.pose(t + 6, 'Pull'); cam(s, t, i, [17, 2, -4.5], [7, 3, 0], { push: 0.1, side: 0.5, fov: 36 }); },
  overlay(g, t) { comment(g, t, 0.2, 90, 160, '@sandstorm_88', "it's a guy in a costume lol"); comment(g, t, 0.9, 140, 310, '@ulaan_moto', 'costume. 100%'); comment(g, t, 1.6, 90, 460, '@n0mad', 'you can see the zipper'); } });
shot('l06', { init: phone, draw(s, t, i) { s.b.pose(t + 8, 'Pull'); cam(s, t, i, [0, 2.2, 3.5], [7, 3, 0.5], { push: 0.1, side: 0.5, fov: 36 }); },
  overlay(g, t) { comment(g, t, 0, E.W - 860, 160, '@birdwatch_ub', "that's an ostrich"); comment(g, t, 0.6, E.W - 900, 310, '@desert_kid', 'ostrich with arms??'); } });
const granny = T => { const s = camp(T, { look: 'day', pen: 0 }); goats(s, 10, { x: [4, 14], z: [8, 16] }); s.n = s.add(person('granny')); s.n.position.set(0, 0, 5); s.n.rotation.y = 0.3; return s; };
function call(g, t, line, at = 0.8) { const k = ease.out(prog(t, 0.1, 0.4)); g.save(); g.globalAlpha = k; rr(g, E.W - 620, 120, 520, 150, 24); g.fillStyle = 'rgba(30,32,40,.92)'; g.fill();
  text(g, '☎  CALL', E.W - 360, 165, { size: 30, color: '#8fdc7a', weight: 900, font: 'Nunito' }); g.restore(); stampBox(g, t, line, E.W - 360, 230, { at, color: ORANGE, size: 44, rot: 0 }); }
shot('l07', { init: granny, draw(s, t, i) { run(s, t); s.n.rotation.y = 0.3 + Math.sin(t) * 0.08; cam(s, t, i, [1.2, 1.4, 8], [0.2, 1.2, 5], { push: 0.2, side: 0.4, fov: 34 }); },
  overlay(g, t) { call(g, t, '"IT\'S A TURTLE."'); } });
shot('l08', { init: granny, draw(s, t, i) { run(s, t); s.n.rotation.y = 0.2 + Math.sin(t * 1.3) * 0.1; cam(s, t, i, [-0.8, 1.45, 7.2], [0.1, 1.3, 5], { push: 0.2, side: 0.3, fov: 32 }); },
  overlay(g, t) { call(g, t, '"IT\'S A TURTLE."', 0.1); stampBox(g, t, '× 2', E.W * 0.2, E.H * 0.55, { at: 1.4, color: RED, size: 90 }); } });

// ---- the scientists (333.7–345.5)
const lab = T => { const s = plain(T, { look: 'day', seed: 9 }); s.b = s.add(theri(6, { marks: true })); s.b.position.set(0, 0, 0); s.b.rotation.y = 1.2;
  s.P = [s.add(person('sci')), s.add(person('sci', 1.66))]; s.P[0].position.set(3.2, 0, 1.6); s.P[0].rotation.y = -1.4; s.P[1].position.set(4.2, 0, 2.4); s.P[1].rotation.y = -1.7;
  s.cast = s.add(mesh(new THREE.TorusGeometry(0.42, 0.05, 8, 20, 1.6), mat('#ded6c6', { roughness: 0.9 }), 2.9, 1.2, 1.8)); s.cast.rotation.set(0, -1.3, 0.4); return s; };
shot('m01', { init: lab, draw(s, t, i) { run(s, t); s.b.pose(t, 'Idle'); cam(s, t, i, [10, 2.4, 9], [1.5, 1.8, 0.5], { push: 0.15, side: 1, fov: 40 }); },
  overlay(g, t) { nameTag(g, t, 'SCIENTISTS', 'from Ulaanbaatar', { at: 0.3 }); } });
shot('m02', { init: lab, draw(s, t, i) { run(s, t); s.b.pose(t + 2, 'Idle'); s.cast.rotation.z = 0.4 + Math.sin(t) * 0.05; const c = s.cast.position; cam(s, t, i, [c.x + 1.2, c.y + 0.2, c.z + 1.4], [c.x, c.y, c.z], { push: 0.2, side: 0.3, fov: 36 }); },
  overlay(g, t, i, s) { const c = s.cast.position; tag(g, t, scr(s, c.x, c.y + 0.3, c.z), 220, -180, 'COPY OF A 1954 CLAW', 0.5); } });
shot('m03', { init: lab, draw(s, t, i) { run(s, t); s.b.pose(0.6, 'ArmsUp'); const h = boneAt(s.b, /handL/), c0 = V(2.9, 1.2, 1.8), k = ease.inOut(prog(t, 0.1, 1.3)); s.cast.position.lerpVectors(c0, h.clone().add(V(0.25, 0, 0.25)), k);
    cam(s, t, i, [h.x + 3, h.y + 0.2, h.z + 2.6], [h.x + 0.4, h.y - 0.2, h.z + 0.3], { push: 0.15, side: 0.4, fov: 38 }); } });
shot('m04', { init: lab, draw(s, t, i) { run(s, t); s.b.pose(0.6, 'ArmsUp'); const h = boneAt(s.b, /handL/); s.cast.position.copy(h).add(V(0.25, 0, 0.25)); cam(s, t, i, [h.x + 2.6, h.y + 0.3, h.z + 2.2], [h.x + 0.2, h.y, h.z + 0.2], { push: 0.2, side: 0.2, fov: 36 }); },
  overlay(g, t) { stampBox(g, t, '✓ IT FITS', E.W * 0.68, 180, { at: 0.2, color: GREEN, size: 70 }); } });
shot('m05', { init: lab, draw(s, t, i) { run(s, t); s.cast.visible = false; s.b.pose(t, 'Look'); const p = s.P[0].position; cam(s, t, i, [p.x - 1.2, 1.6, p.z + 1.4], [p.x, 1.5, p.z], { push: 0.2, side: 0.3, fov: 34 }); },
  overlay(g, t) { const k = ease.out(prog(t, 0.6, 0.9)); g.save(); g.globalAlpha = k; text(g, '"Not a turtle."', E.W / 2, E.H - 140, { size: 64, color: '#fff', weight: 900, font: 'Nunito', stroke: 10, strokeColor: 'rgba(0,0,0,.55)' }); g.restore(); } });

// ---- the auction and the ranger (345.5–364.7)
shot('n01', { init(T) { const s = plain(T, { look: 'day', seed: 14 }); s.b = s.add(theri(6, { marks: true })); return s; },
  draw(s, t, i) { run(s, t); go(s.b, t, -3, 0, 0.6, 1.2, 'Walk', 1.2 / tv(6)); cam(s, t, i, [-30, 22, 30], [0, 1, 2], { push: 0.2, side: 4, fov: 38 }); },
  overlay(g, t) { stampBox(g, t, 'DECISION #1', E.W / 2, 150, { at: 0.4, color: ORANGE, size: 60 }); } });
const auction = T => { const s = studio(T, { sky: '#e2dccd' }); s.x = s.add(creature('trex', { length: 8, ground: true, color: '#e8dcc0' })); s.x.rotation.y = 1.0; return s; };
shot('n02', { init: auction, draw(s, t, i) { s.x.pose(t * 0.3, 'loopFightIdle'); cam(s, t, i, [6, 3, 12], [0, 2.4, 0], { push: 0.12, side: 1, fov: 40 }); },
  overlay(g, t) { nameTag(g, t, 'NEW YORK, 2012', 'a tyrannosaur from this desert', { at: 0.2 }); const v = Math.round(lerp(0, 1000000, ease.out(prog(t, 0.3, 2.6)))); box(g, 'SOLD FOR', '$' + v.toLocaleString('en-US') + (v >= 1e6 ? '+' : ''), { x: E.W - 540, w: 480 }); } });
shot('n03', { init: auction, draw(s, t, i) { s.x.pose(1 + t * 0.3, 'loopFightIdle'); cam(s, t, i, [-6, 2.6, 10], [0, 2.4, 0], { push: 0.15, side: 0.8, fov: 40 }); },
  overlay(g, t) { box(g, 'SOLD FOR', '$1,000,000+', { x: E.W - 540, w: 480 }); stampBox(g, t, 'SMUGGLED OUT', E.W * 0.35, E.H * 0.45, { at: 0.6, color: RED, size: 70 }); } });
shot('n04', { init: auction, draw(s, t, i) { s.x.pose(2 + t * 0.8, 'loopFightIdle'); cam(s, t, i, [0, 4, 14], [0, 2.4, 0], { push: 0.25, side: 1.6, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, '✓ BACK HOME, 2013', E.W / 2, 160, { at: 0.3, color: GREEN, size: 64 }); text(g, 'after a court case', E.W / 2, 260, { size: 34, color: '#444', weight: 800, font: 'Nunito' }); } });
const watch = T => { const s = plain(T, { look: 'day', seed: 14 }); s.b = s.add(theri(6, { marks: true })); s.b.position.set(0, 0, 0); s.b.rotation.y = 0.8; s.r = s.add(person('ranger')); s.r.position.set(4, 0, 3.4); s.r.rotation.y = -2.2; return s; };
shot('n05', { init: watch, draw(s, t, i) { run(s, t); s.b.pose(t, 'Pull'); s.r.visible = false; cam(s, t, i, [10, 3, 12], [0, 2.4, 0], { push: 0.15, side: 1, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, 'NOBODY TAKES YOU', E.W / 2, 150, { at: 0.4, color: ORANGE, size: 56 }); } });
shot('n06', { init: watch, draw(s, t, i) { run(s, t); s.b.pose(t + 2, 'Idle'); s.r.rotation.y = -2.2 + Math.sin(t) * 0.05; cam(s, t, i, [7.5, 1.7, 7], [3.5, 1.4, 2.8], { push: 0.15, side: 0.5, fov: 38 }); },
  overlay(g, t) { stampBox(g, t, 'A RANGER, JUST FOR YOU', E.W / 2, 150, { at: 0.3, color: ORANGE, size: 50 }); } });
shot('n07', { init: watch, draw(s, t, i) { run(s, t); s.b.pose(t + 4, 'Look'); cam(s, t, i, [2.4, 1.7, 2.0], [4, 1.55, 3.4], { push: 0.2, side: 0.3, fov: 34 }); },
  overlay(g, t) { nameTag(g, t, 'TEMUULEN, 19', 'your ranger', { at: 0.3 }); } });
