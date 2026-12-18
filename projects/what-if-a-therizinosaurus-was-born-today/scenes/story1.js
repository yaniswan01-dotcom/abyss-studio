// 37.4 s → 186.9 s: the goat, Arslan, the fox (lesson one), Grandmother's turtle, the diet twist, age 1 and Split-Ear.
import * as THREE from 'three';
import { registerShot, E, ease, prog, lerp, clamp, text, rr } from '/engine/core.js';
import { nameTag, bigLabel, leaderTag, ageTag, stampBox, lessonTag, camFrame, choiceMenu } from '/engine/hud2d.js';
import { mat } from '/engine/three-kit.js';
import { creature } from '/project/scenes/models.js';
import { V, run, cam, scr, go, boneAt, pin, theri, tv, dog, DOG, wolf, person, goats, camp, plain, studio, mesh, saxaul, feathers } from '/project/scenes/sets.js';

const ORANGE = '#f2a33a', RED = '#e2352b', GREEN = '#3fa34d', PI = Math.PI;
const shot = (id, def) => registerShot(id, { kind: '3d', ...def });
// arms up: raise over 0.7 s, then hold with the small tremble (the clip is 2 s; keep it inside the hold part)
export const arms = (m, t, at = 0) => { const k = t - at; m.pose(k < 0.8 ? Math.max(0, k) : 0.8 + ((k - 0.8) % 1.1), 'ArmsUp'); };
export function box(g, label, val, { x = E.W - 440, y = 50, w = 380, color = '#fff' } = {}) {
  rr(g, x, y, w, 124, 18); g.fillStyle = 'rgba(30,32,40,.9)'; g.fill(); text(g, label, x + w / 2, y + 36, { size: 30, color: ORANGE, weight: 900, font: 'Nunito' });
  text(g, val, x + w / 2, y + 90, { size: 64, color, weight: 900, font: 'Nunito' });
}
const at = (s, m, re, dy = 0) => { const p = boneAt(m, re); p.y += dy; return scr(s, p.x, p.y, p.z); };
const tag = (g, t, p, dx, dy, str, st = 0.5) => leaderTag(g, t, p, [p[0] + dx, p[1] + dy], str, st);

// ---- the goat (37.4–46.0)
shot('a01', { init(T) { const s = camp(T, { look: 'day', pen: 0 }); goats(s, 10, { x: [-5, 5], z: [1, 9], seed: 3 }); s.b = s.add(theri(0.6)); s.b.position.set(0, 0, 4); s.b.rotation.y = 0.6;
    s.kid = s.add(creature('goat', { length: 0.65, ground: true, tint: '#f3ece2' })); return s; },
  draw(s, t, i) { run(s, t); s.b.pose(t, 'Look'); go(s.kid, t, -1.6, 4.05, PI / 2, 0.75, 'Walk', 1.6); if (t > 1.9 && t < 2.3) s.b.position.y = -0.03; else s.b.position.y = 0;
    cam(s, t, i, [0.6, 0.32, 5.7], [0, 0.25, 4], { push: 0.2, side: 0.3, fov: 38 }); },
  overlay(g, t) { stampBox(g, t, 'STEPPED ON', E.W * 0.7, E.H * 0.3, { at: 2.0, color: ORANGE, size: 56 }); } });
shot('a02', { init(T) { const s = camp(T, { look: 'night', pen: 26 }); s.b = s.add(theri(0.6)); const L = new THREE.PointLight('#ffb35a', 30, 18); L.position.set(-10, 1.2, 10.5); s.add(L); return s; },
  draw(s, t, i) { run(s, t); go(s.b, t, 3, 9, PI + 0.25, 0.5, 'Walk', 1.5); const b = s.b.position; cam(s, t, i, [b.x + 0.6, 0.45, b.z + 2.2], [b.x - 1.5, 0.4, b.z - 6], { push: 0.1, side: 0.3, fov: 44 }); },
  overlay(g, t) { nameTag(g, t, 'LAST NIGHT', 'following the warmest thing', { at: 0.3 }); } });
shot('a03', { init(T) { const s = camp(T, { look: 'night', pen: 0 }); s.goat = s.add(creature('goat', { length: 1.1, ground: true, tint: '#f3ece2' })); s.goat.position.set(2, 0, -3); s.goat.rotation.y = 1.2;
    s.b = s.add(theri(0.6)); s.b.position.set(2.35, 0, -2.55); s.b.rotation.y = -2.2; goats(s, 18, { x: [-6, 8], z: [-10, -5] }); return s; },
  draw(s, t, i) { run(s, t); s.goat.pose(t * 0.4, 'Idle'); s.b.pose(t, 'Idle'); cam(s, t, i, [3.6, 0.7, -1.2], [2.1, 0.3, -2.9], { push: 0.25, side: 0.3, fov: 38 }); },
  overlay(g, t) { stampBox(g, t, 'IT WAS A GOAT.', E.W / 2, 160, { at: 0.2, color: ORANGE, size: 60 }); } });

// ---- Arslan (46.0–61.1)
const yard = (T, o = {}) => { const s = camp(T, { look: 'day', pen: 0 }); goats(s, 12, { x: [4, 14], z: [8, 16], seed: 9 }); return s; };
shot('b01', { init(T) { const s = yard(T); s.d = s.add(dog({ L: 1.25 })); return s; },
  draw(s, t, i) { run(s, t); go(s.d, t, -5, 4.5, 0.9, 1.0, DOG.walk); const d = s.d.position; cam(s, t, i, [d.x + 1.6, 0.6, d.z + 3.6], [d.x, 0.5, d.z], { push: 0.15, side: 0.6, fov: 38 }); },
  overlay(g, t) { nameTag(g, t, 'ARSLAN', 'the family dog', { at: 0.3 }); } });
shot('b02', { init(T) { const s = yard(T); s.d = s.add(dog({ L: 1.25 })); s.d.position.set(0, 0, 5); s.d.rotation.y = 0.4; return s; },
  draw(s, t, i) { run(s, t); s.d.pose(t + 3, DOG.idle); cam(s, t, i, [1.6, 0.75, 7.0], [0.1, 0.55, 5.3], { push: 0.2, side: 0.3, fov: 34 }); },
  overlay(g, t) { stampBox(g, t, 'ARSLAN = "LION"', E.W * 0.72, 170, { at: 0.3, color: ORANGE, size: 56 }); } });
shot('b03', { init(T) { const s = yard(T); s.d = s.add(dog({ L: 1.25 })); s.d.position.set(0, 0, 5); s.d.rotation.y = PI / 2; s.k = s.add(person('boy')); s.k.position.set(1.4, 0, 5.2); s.k.rotation.y = -PI / 2; return s; },
  draw(s, t, i) { run(s, t); s.d.pose(t, DOG.idle); s.k.rotation.y = -PI / 2 + Math.sin(t) * 0.05; cam(s, t, i, [0.8, 0.8, 9.2], [0.7, 0.6, 5], { push: 0.15, side: 0.6, fov: 36 }); },
  overlay(g, t, i, s) { nameTag(g, t, 'BANKHAR', 'Mongolian guard dog', { at: 0.2 }); tag(g, t, at(s, s.d, /Bauch_/, 0), -60, -260, 'HEAVIER THAN TEMUULEN', 1.8); } });
shot('b04', { init(T) { const s = yard(T); s.d = s.add(dog({ L: 1.25 })); s.d.position.set(0, 0, 5); s.d.rotation.y = 0.3; return s; },
  draw(s, t, i) { run(s, t); s.d.pose(t + 7, DOG.idle); cam(s, t, i, [-0.5, 0.95, 6.2], [0.05, 0.7, 5.3], { push: 0.2, side: 0.3, fov: 32 }); },
  overlay(g, t, i, s) { tag(g, t, at(s, s.d, /Ohr_L/), 200, -150, 'ONE WHITE EAR', 0.6); } });
shot('b05', { init(T) { const s = yard(T); s.d = s.add(dog({ L: 1.25 })); s.d.position.set(0, 0, 5); s.d.rotation.y = PI / 2; s.b = s.add(theri(0.6)); s.b.position.set(1.3, 0, 5.05); s.b.rotation.y = -PI / 2 - 0.3; return s; },
  draw(s, t, i) { run(s, t); s.d.pose(t, DOG.creep, 0.5); s.d.position.x = Math.min(0.15, t * 0.08); s.b.pose(t, 'Look'); cam(s, t, i, [0.6, 0.35, 7.2], [0.6, 0.35, 5], { push: 0.2, side: 0.3, fov: 36 }); },
  overlay(g, t) { box(g, 'SNIFFING', `${Math.floor(t + 1)} s`); } });
shot('b06', { init(T) { const s = yard(T); s.d = s.add(dog({ L: 1.25 })); s.b = s.add(theri(0.6)); s.b.position.set(1, 0, 5); s.b.rotation.y = 0.4; return s; },
  draw(s, t, i) { run(s, t); go(s.d, t, 0.3, 5, -2.2, 0.9, DOG.walk); s.b.pose(t, 'Idle'); cam(s, t, i, [-1.2, 0.6, 8.2], [0.4, 0.4, 4.6], { push: 0.15, side: 0.5, fov: 38 }); },
  overlay(g, t) { stampBox(g, t, '✓ GOAT', E.W * 0.7, 180, { at: 0.5, color: GREEN, size: 64 }); } });

// ---- the fox (61.1–84.1): night pen, the baby among sleeping goats at (4, 0, -5)
const pen = T => { const s = camp(T, { look: 'night', pen: 30, seed: 11 }); s.b = s.add(theri(0.6)); s.b.position.set(4, 0, -5); s.b.rotation.y = 0.5; s.f = s.add(creature('fox', { length: 0.8, ground: true })); return s; };
const foxPath = (s, t, g) => { const k = clamp((g - 61.1) / 6), x = lerp(6.5, 4.6, k), z = lerp(2, -3.6, k); s.f.position.set(x, 0, z); s.f.rotation.y = PI + 0.2; s.f.pose(g, null, k < 1 ? 1 : 0.2); };
shot('c01', { init: pen, draw(s, t, i) { run(s, t); s.b.pose(t, 'Idle'); foxPath(s, t, i.globalT); cam(s, t, i, [12, 2.6, 6], [5, 0.3, -1], { push: 0.15, side: 0.6, fov: 38 }); },
  overlay(g, t) { camFrame(g, t, { kind: 'night', stamp: 'CAM 02   10/02   02:41 AM' }); nameTag(g, t, 'CORSAC FOX', 'slips under the fence', { at: 0.5, y: E.H - 250 }); } });
shot('c02', { init: pen, draw(s, t, i) { run(s, t); s.b.pose(t, 'Idle'); foxPath(s, t, i.globalT); const f = s.f.position; cam(s, t, i, [f.x + 0.7, 0.5, f.z + 1.8], [4.3, 0.3, -5], { push: 0.2, side: 0.4, fov: 40 }); },
  overlay(g, t, i, s) { tag(g, t, scr(s, 4, 0.35, -5), -220, -200, 'THE SMALLEST THING', 0.8); } });
shot('c03', { init: pen, draw(s, t, i) { run(s, t); s.b.pose(t, 'Look'); foxPath(s, t, i.globalT); cam(s, t, i, [4.6, 0.55, -3.3], [4, 0.45, -5], { push: 0.3, side: 0.15, fov: 34 }); },
  overlay(g, t) { bigLabel(g, t, 'YOU', E.W * 0.72, E.H * 0.4, { at: 0.2, size: 110 }); } });
shot('c04', { init: pen, draw(s, t, i) { run(s, t); s.b.pose(t, 'Idle'); s.b.rotation.y = lerp(0.5, 0.1, clamp(t)); foxPath(s, t, i.globalT); cam(s, t, i, [3.6, 0.55, -5.9], [4.6, 0.3, -3.6], { push: 0.25, side: 0.2, fov: 40 }); } });
shot('c05', { init: pen, draw(s, t, i) { run(s, t); s.b.rotation.y = 0.1; arms(s.b, t, 0.4); foxPath(s, t, i.globalT); cam(s, t, i, [4.3, 0.18, -3.9], [4, 0.4, -5], { push: 0.2, side: 0.2, fov: 40 }); } });
shot('c06', { init: pen, draw(s, t, i) { run(s, t); s.b.rotation.y = 0.1; arms(s.b, t + 2); foxPath(s, t, i.globalT); cam(s, t, i, [4.8, 0.5, -3.8], [4.05, 0.42, -4.95], { push: 0.25, side: 0.1, fov: 34 }); },
  overlay(g, t, i, s) { tag(g, t, at(s, s.b, /handL/), 220, -200, 'A FAN OF KNIVES', 0.8); } });
shot('c07', { init: pen, draw(s, t, i) { run(s, t); arms(s.b, t + 5); foxPath(s, t, i.globalT); const f = s.f.position; cam(s, t, i, [f.x - 0.3, 0.3, f.z - 1.3], [f.x, 0.3, f.z], { push: 0.25, side: 0.15, fov: 34 }); },
  overlay(g, t) { stampBox(g, t, '?', E.W * 0.68, E.H * 0.32, { at: 0.8, color: ORANGE, size: 90 }); } });
shot('c08', { init: pen, draw(s, t, i) { run(s, t); arms(s.b, t + 7); foxPath(s, t, i.globalT); cam(s, t, i, [6.4, 0.5, -3.4], [4.4, 0.35, -4.3], { push: 0.2, side: 0.3, fov: 38 }); },
  overlay(g, t) { box(g, 'THINKING', `${Math.min(1, t * 0.5).toFixed(1)} s`); } });
shot('c09', { init(T) { const s = pen(T); s.d = s.add(dog({ L: 1.25 })); return s; },
  draw(s, t, i) { run(s, t); s.goats.forEach(m => { if (m.x0 > 2 && Math.abs(m.z0 + 3.5) < 2.5) m.visible = false; }); arms(s.b, t + 9); go(s.d, t, 10, -3, -PI / 2 - 0.2, 6, DOG.run); go(s.f, t, 4.6, -3.6, 0.3, t > 0.5 ? 5 : 0, null, 2); cam(s, t, i, [6.4, 0.5, -0.8], [4.2, 0.4, -3.6], { push: 0.1, side: 0.3, fov: 50, shake: 0.03 }); } });
shot('c10', { init: pen, draw(s, t, i) { run(s, t); s.b.pose(t, 'Idle'); s.f.visible = false; cam(s, t, i, [6.5, 1.2, -1.5], [4, 0.3, -5], { push: 0.15, side: 0.5, fov: 40 }); },
  overlay(g, t) { bigLabel(g, t, 'LESSON ONE', E.W / 2, 150, { at: 0.1, size: 96, sub: 'STAY WITH THE HERD' }); lessonTag(g, t, { n: 1, total: 3, at: 0.4 }); } });

// ---- Grandmother's turtle (84.1–108.9)
shot('d01', { init(T) { const s = yard(T); s.n = s.add(person('granny')); s.n.position.set(0, 0, 5); s.n.rotation.y = PI / 2; s.b = s.add(theri(0.6)); s.b.position.set(0.9, 0, 5); s.b.rotation.y = -PI / 2; return s; },
  draw(s, t, i) { run(s, t); s.b.pose(t * 0.6, 'ArmsUp'); s.n.rotation.y = PI / 2 + Math.sin(t * 0.8) * 0.06; cam(s, t, i, [0.6, 1.1, 8.6], [0.5, 0.85, 5], { push: 0.1, side: 0.6, fov: 36 }); },
  overlay(g, t) { nameTag(g, t, 'GRANDMOTHER', "Temuulen's grandma", { at: 0.3 }); stampBox(g, t, '"A TURTLE."', E.W * 0.7, 170, { at: 3.3, color: ORANGE, size: 60 }); } });
shot('d02', { init(T) { const s = yard(T); s.n = s.add(person('granny')); s.n.position.set(0, 0, 5); s.n.rotation.y = PI / 2; s.b = s.add(theri(0.6)); s.b.position.set(0.9, 0, 5); s.b.rotation.y = -PI / 2; return s; },
  draw(s, t, i) { run(s, t); s.b.pose(t, 'Look'); cam(s, t, i, [1.5, 0.35, 5.9], [0.85, 0.3, 5], { push: 0.25, side: 0.2, fov: 34 }); } });
// the 1954 claws: paper board, three claws slide in
function claw(g, x, y, s, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(60, -40, 200, -60, 330, 40); g.bezierCurveTo(220, -10, 100, 10, 30, 60); g.closePath();
  const gr = g.createLinearGradient(0, 0, 330, 0); gr.addColorStop(0, '#7a6450'); gr.addColorStop(1, '#3e3328'); g.fillStyle = gr; g.fill(); g.lineWidth = 4; g.strokeStyle = '#2a2018'; g.stroke(); g.restore(); }
registerShot('d03', { draw(g, t) { const z = 1 + 0.12 * t; g.fillStyle = '#e9ddc6'; g.fillRect(0, 0, E.W, E.H); g.save(); g.translate(E.W / 2 - 25 * t, E.H / 2); g.scale(z, z); g.translate(-E.W / 2, -E.H / 2);
  [[560, 520, 1.3, -0.1], [820, 600, 1.05, 0.05], [1060, 470, 1.2, -0.2]].forEach(([x, y, s, r], k) => { const e = ease.out(prog(t, 0.3 + k * 0.4, 0.8 + k * 0.4)); if (e > 0) { g.globalAlpha = e; claw(g, x - 200 * (1 - e), y, s, r + Math.sin(t * 1.6 + k) * 0.04); g.globalAlpha = 1; } });
  g.restore(); stampBox(g, t, 'NEMEGT, 1954', E.W / 2, 170, { at: 1.9, color: '#7a2630', size: 64 }); text(g, 'Three giant claws · described by E. Maleev, 1954', E.W / 2, E.H - 80, { size: 30, color: '#5a4030', weight: 800, font: 'Nunito' }); } });
const adult = (T, L = 8, o = {}) => { const s = studio(T); s.a = s.add(theri(L, o)); s.a.rotation.y = 0.5; return s; };
shot('d04', { init: T => adult(T), draw(s, t, i) { s.a.pose(t * 0.5 + 0.9, 'ArmsUp'); const p = boneAt(s.a, /handR/); cam(s, t, i, [p.x + 2.5, p.y + 0.4, p.z + 2.8], [p.x, p.y, p.z], { push: 0.2, side: 0.8, fov: 36 }); } });
shot('d05', { init: T => adult(T), draw(s, t, i) { s.a.pose(t, 'Idle'); cam(s, t, i, [3, 3.2, 13], [0, 2.4, 0], { push: 0.1, side: 1.2, fov: 40 }); },
  overlay(g, t) { bigLabel(g, t, 'THERIZINOSAURUS', E.W / 2, E.H - 200, { at: 0.2, size: 96, sub: '"SCYTHE LIZARD"' }); } });
const turtle = T => { const s = studio(T, { sky: '#e6edf0' }); s.tu = s.add(creature('turtle', { length: 3, ground: true })); s.tu.rotation.y = 0.7;
  return s; };
shot('d06', { init: turtle, draw(s, t, i) { s.tu.rotation.y = 0.45 + t * 0.12; cam(s, t, i, [4.5, 2.2, 5.5], [0.4, 0.4, 0.2], { push: 0.3, side: 0.8, fov: 38 }); },
  overlay(g, t) { stampBox(g, t, '"A GIANT SEA TURTLE"', E.W / 2, 160, { at: 0.5, color: ORANGE, size: 60 }); } });
shot('d07', { init: turtle, draw(s, t, i) { s.tu.rotation.y = 0.8 + Math.sin(t * 0.8) * 0.05; cam(s, t, i, [-3.5, 2.5, 5.5], [0.4, 0.4, 0.2], { push: 0.15, side: 0.8, fov: 38 }); },
  overlay(g, t) { const y = Math.round(lerp(1954, 1970, ease.inOut(prog(t, 0.3, 2.3)))); box(g, 'YEAR', String(y)); stampBox(g, t, `${y - 1954} YEARS`, E.W - 250, 260, { at: 2.4, color: ORANGE, size: 44 }); stampBox(g, t, '✗ TURTLE', E.W * 0.38, E.H * 0.5, { at: 2.6, color: RED, size: 80 }); } });
shot('d08', { init(T) { const s = yard(T); s.k = s.add(person('boy')); s.k.position.set(0, 0, 5); s.k.rotation.y = PI / 2; s.b = s.add(theri(0.6)); s.b.position.set(0.8, 0, 5); s.b.rotation.y = -PI / 2; return s; },
  draw(s, t, i) { run(s, t); s.b.pose(t, 'Idle'); cam(s, t, i, [0.5, 1.1, 8.6], [0.4, 0.85, 5], { push: 0.1, side: 0.5, fov: 36 }); },
  overlay(g, t) { nameTag(g, t, '"TURTLE"', 'your name now', { at: 0.3 }); } });

// ---- the twist: you eat what goats eat, just higher (108.9–151.2)
const graze = (T, L = 0.9) => { const s = plain(T, { look: 'day' }); goats(s, 26, { x: [-10, 6], z: [-12, -5], seed: 17 }); s.b = s.add(theri(L)); s.b.position.set(-2, 0, 1); s.b.rotation.y = PI; s.add(saxaul(1.2, 61)).position.set(-2, 0, 0.1); return s; };
shot('e01', { init(T) { const s = plain(T); s.G = goats(s, 30, { x: [-14, 4], z: [-6, 6], walk: PI / 2, v: 0.6, seed: 4 }); s.b = s.add(theri(0.9)); return s; },
  draw(s, t, i) { run(s, t); go(s.b, t, -6, 0.5, PI / 2, 0.6, 'Walk', 0.6 / tv(0.9, 1)); s.G.forEach(m => { m.visible = !(m.position.z > 1 && Math.abs(m.position.x - s.b.position.x) < 3); }); cam(s, t, i, [-2, 1.4, 6.5], [-4.6, 0.4, 0.5], { push: 0.15, side: 1.2, fov: 40 }); },
  overlay(g, t) { bigLabel(g, t, 'THE TWIST', E.W / 2, 150, { at: 0.3, size: 96 }); } });
shot('e02', { init: T => graze(T), draw(s, t, i) { run(s, t); s.b.pose(t, 'Look'); const b = s.b.position; cam(s, t, i, [b.x + 1.8, 0.5, b.z + 1.8], [b.x, 0.4, b.z], { push: 0.2, side: 0.3, fov: 36 }); },
  overlay(g, t) { stampBox(g, t, '✗ GOATS', E.W * 0.7, 170, { at: 0.2, color: RED, size: 70 }); } });
shot('e03', { init: T => graze(T), draw(s, t, i) { run(s, t); s.b.pose(t, 'Pull'); const b = s.b.position; cam(s, t, i, [b.x + 2.4, 0.6, b.z + 1.2], [b.x, 0.6, b.z - 0.6], { push: 0.15, side: 0.4, fov: 38 }); },
  overlay(g, t) { stampBox(g, t, 'JUST HIGHER UP', E.W * 0.32, 170, { at: 1.2, color: ORANGE, size: 56 }); } });
const lab = T => { const s = studio(T); s.a = s.add(theri(3)); s.a.rotation.y = PI / 2; return s; };
shot('e04', { init: lab, draw(s, t, i) { s.a.pose(t, 'Idle'); const h = boneAt(s.a, /head/); cam(s, t, i, [h.x + 0.6, h.y + 0.1, h.z + 1.4], [h.x + 0.1, h.y, h.z], { push: 0.2, side: 0.3, fov: 34 }); },
  overlay(g, t, i, s) { tag(g, t, at(s, s.a, /head/), 260, 160, 'LEAF-SHAPED TEETH', 0.5); } });
shot('e05', { init: lab, draw(s, t, i) { s.a.pose(t + 1, 'Idle'); cam(s, t, i, [0.2, 1.6, 6.5], [0, 1.0, 0], { push: 0.15, side: 0.8, fov: 38 }); },
  overlay(g, t, i, s) { tag(g, t, at(s, s.a, /spine/, -0.15), -120, 230, 'WIDE BELLY', 0.5); } });
shot('e06', { init: lab, draw(s, t, i) { s.a.pose(t + 2, 'Idle'); cam(s, t, i, [-2.5, 1.6, 6], [0, 1.35, 0], { push: 0.12, side: 0.8, fov: 38 }); },
  overlay(g, t) { stampBox(g, t, "DIGESTS LIKE A COW", E.W / 2, 150, { at: 0.3, color: ORANGE, size: 56 }); stampBox(g, t, 'SLOWLY · FOR DAYS', E.W / 2, 260, { at: 1.8, color: '#7a5a3a', size: 40, rot: 0.03 }); } });
shot('e07', { init(T) { const s = plain(T); goats(s, 40, { x: [-24, 6], z: [-8, 8], walk: PI / 2 + 0.2, v: 0.6, seed: 6 }); s.b = s.add(theri(1.0)); return s; },
  draw(s, t, i) { run(s, t); go(s.b, t, -8, 0, PI / 2 + 0.2, 0.6, 'Walk', 0.6 / tv(1)); cam(s, t, i, [-10, 5, 14], [-6.5, 0.4, 0], { push: 0.15, side: 3, fov: 40 }); },
  overlay(g, t) { nameTag(g, t, 'ALL SUMMER', 'with the herd', { at: 0.2 }); } });
shot('e08', { init: T => graze(T, 1.0), draw(s, t, i) { run(s, t); s.b.pose(t + 0.4, 'Pull'); const b = s.b.position; cam(s, t, i, [b.x - 2.4, 0.8, b.z + 1.8], [b.x, 0.8, b.z - 0.5], { push: 0.2, side: 0.3, fov: 36 }); } });
shot('e09', { init(T) { const s = graze(T, 1.0); s.br = s.add(saxaul(0.5, 77)); s.br.position.set(-2.4, 0.05, 1.8); s.br.rotation.z = 1.4; s.g2 = goats(s, 3, { x: [-3.4, -2.2], z: [2.2, 3.0], seed: 33 }); return s; },
  draw(s, t, i) { run(s, t); s.b.pose(t, 'Pull'); cam(s, t, i, [0.6, 1.5, 4.8], [-2.2, 0.4, 1.6], { push: 0.2, side: 0.3, fov: 38 }); } });
const pullLab = T => { const s = studio(T); s.a = s.add(theri(3)); s.a.position.set(-2, 0, 0); s.a.rotation.y = 0.8; return s; };
shot('e10', { init: pullLab, draw(s, t, i) { s.a.pose(t, 'Pull'); cam(s, t, i, [1, 2, 7], [-0.5, 1.4, 0], { push: 0.1, side: 0.5, fov: 40 }); },
  overlay(g, t) { choiceMenu(g, t, { title: 'CLAW TEST: BEST JOB', options: ['DIGGING', 'STABBING', 'PULLING BRANCHES'], at: 0.2, x: E.W - 860, y: 200 }); text(g, 'Lautenschlager, 2014', E.W - 480, E.H - 70, { size: 26, color: '#555', weight: 800, font: 'Nunito' }); } });
shot('e11', { init: pullLab, draw(s, t, i) { s.a.pose(t + 2, 'Pull'); cam(s, t, i, [1.5, 2, 6.6], [-0.5, 1.4, 0], { push: 0.1, side: 0.5, fov: 40 }); },
  overlay(g, t) { choiceMenu(g, t, { title: 'CLAW TEST: BEST JOB', options: ['DIGGING', 'STABBING', 'PULLING BRANCHES'], pick: 2, pickAt: 0.2, x: E.W - 860, y: 200 }); stampBox(g, t, '✓', E.W - 160, 470, { at: 0.3, color: GREEN, size: 70 }); } });
shot('e12', { init: T => adult(T, 9), draw(s, t, i) { s.a.pose(0.8 + t * 0.2, 'ArmsUp'); const p = boneAt(s.a, /handL/); cam(s, t, i, [p.x + 3, p.y + 0.5, p.z + 3.5], [p.x, p.y, p.z], { push: 0.15, side: 0.8, fov: 36 }); },
  overlay(g, t, i, s) { tag(g, t, at(s, s.a, /handL/), 260, -180, 'FOR SHOW?', 1.0); } });
shot('e13', { init: T => adult(T, 9), draw(s, t, i) { s.a.pose(t, 'Idle'); cam(s, t, i, [-6, 3, 14], [0, 3, 0], { push: 0.1, side: 1, fov: 40 }); },
  overlay(g, t) { choiceMenu(g, t, { title: 'GIANT CLAWS: BEST JOB', options: ['DIGGING', 'STABBING', 'PULLING', 'NOTHING FOUND'], pick: 3, pickAt: 1.4, at: 0.1, x: 80, y: 160 }); text(g, 'Qin et al., 2023', 400, E.H - 70, { size: 26, color: '#555', weight: 800, font: 'Nunito' }); } });
const scale = T => { const s = adult(T, 9); s.a.position.set(-1, 0, 0); s.k = s.add(person('boy', 1.4)); s.k.position.set(1.8, 0, 2.2); s.k.rotation.y = -1.2; return s; };
shot('e14', { init: scale, draw(s, t, i) { s.a.pose(0.9 + t * 0.15, 'ArmsUp'); cam(s, t, i, [7, 4.4, 17], [0, 4.1, 0], { push: 0.15, side: 0.8, fov: 40 }); },
  overlay(g, t, i, s) { tag(g, t, at(s, s.a, /handR/), -280, -160, 'LONGEST CLAWS EVER FOUND', 0.5); } });
shot('e15', { init: scale, draw(s, t, i) { s.a.pose(1.2 + t * 0.15, 'ArmsUp'); const p = boneAt(s.a, /handR/); cam(s, t, i, [p.x + 4.5, p.y + 0.8, p.z + 6.5], [p.x, p.y - 0.6, p.z], { push: 0.2, side: 0.4, fov: 36 }); },
  overlay(g, t) { stampBox(g, t, 'DECORATION?', E.W / 2, 160, { at: 0.8, color: ORANGE, size: 70 }); } });

// ---- age 1 and Split-Ear (151.2–186.9)
shot('f01', { init(T) { const s = plain(T); s.G = goats(s, 24, { x: [-6, 6], z: [-6, -0.8], seed: 8 }); s.b = s.add(theri(1.5, { marks: false })); return s; },
  draw(s, t, i) { run(s, t); go(s.b, t, -3, 0, PI / 2, 0.8, 'Walk', 0.8 / tv(1.5)); s.G.forEach(m => { const d = m.position.clone().sub(s.b.position); if (d.length() < 2.2) m.position.addScaledVector(d.normalize(), 0.03); }); cam(s, t, i, [0, 1.6, 7], [-1.4, 0.6, 0], { push: 0.15, side: 0.6, fov: 40 }); },
  overlay(g, t) { ageTag(g, t, { age: 'AGE 1', size: '1.5 m long · our guess', fill: 0.17, at: 0.2 }); } });
shot('f02', { init(T) { const s = plain(T); goats(s, 10, { x: [-6, 2], z: [-3.5, -1.8], walk: PI / 2, v: 0.7, seed: 18 }); s.b = s.add(theri(1.5)); s.b.position.set(0, 0, -0.5); s.b.rotation.y = -PI / 2; return s; },
  draw(s, t, i) { run(s, t); s.b.pose(t, 'Look'); cam(s, t, i, [0, 0.55, 6], [0, 0.5, 0], { push: 0.15, side: 0.8, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, 'NOT A GOAT', E.W * 0.7, 170, { at: 0.8, color: ORANGE, size: 56 }); } });
const pack = (T, look = 'dusk') => { const s = plain(T, { look }); s.W = [s.add(wolf(1.5, true))]; for (let k = 0; k < 4; k++) s.W.push(s.add(wolf(1.35))); return s; };
const packWalk = (s, t, x0, z0, yaw, v, clip = 'Walk', sp = 1) => s.W.forEach((w, k) => go(w, t + k * 0.13, x0 - Math.sin(yaw) * k * 2.2 + (k % 2 ? 1 : -1) * Math.cos(yaw) * 0.8 * (k > 0), z0 - Math.cos(yaw) * k * 2.2, yaw, v, clip, sp));
shot('f03', { init: T => pack(T), draw(s, t, i) { packWalk(s, t, -2, 0, PI / 2, 1.1); cam(s, t, i, [4, 1.0, 12], [-4, 0.6, 0], { push: 0.1, side: 1, fov: 40 }); },
  overlay(g, t) { camFrame(g, t, { kind: 'trail', stamp: 'CAM 04   09/28   06:12 PM' }); } });
shot('f04', { init: T => pack(T), draw(s, t, i) { packWalk(s, t + 3, -2, 0, PI / 2, 1.1); const p = boneAt(s.W[0], /Kopf|head/i); cam(s, t, i, [p.x + 1.4, p.y + 0.1, p.z + 1.6], [p.x, p.y, p.z], { push: 0.2, side: 0.3, fov: 34 }); },
  overlay(g, t) { nameTag(g, t, 'SPLIT-EAR', 'torn left ear', { at: 0.3 }); } });
registerShot('f05', { draw(g, t) { g.fillStyle = '#1c1e26'; g.fillRect(0, 0, E.W, E.H);
  text(g, 'WOLVES TAKE UP TO', E.W / 2, 120, { size: 44, color: ORANGE, weight: 900, font: 'Nunito' }); bigLabel(g, t, '4 OF EVERY 100', E.W / 2, 220, { at: 0, size: 96 });
  const k = 1 + 0.03 * t; g.save(); g.translate(E.W / 2, 640); g.scale(k, k);
  for (let n = 0; n < 100; n++) { const x = (n % 20 - 9.5) * 66, y = (Math.floor(n / 20) - 2) * 78, red = [13, 37, 66, 88].indexOf(n), on = red >= 0 && t > 1.2 + red * 0.5;
    const pop = on ? 1 + 0.4 * Math.max(0, 1 - (t - 1.2 - red * 0.5) * 4) : ease.out(prog(t, n * 0.008, n * 0.008 + 0.3));
    g.save(); g.translate(x, y); g.scale(pop, pop); g.fillStyle = on ? RED : '#e9e2d4'; g.beginPath(); g.ellipse(0, 0, 22, 14, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(20, -10, 9, 7, 0, 0, 7); g.fill(); g.fillRect(-14, 10, 5, 14); g.fillRect(10, 10, 5, 14); g.restore(); }
  g.restore(); text(g, 'of a family\'s animals, every year, in some Gobi valleys', E.W / 2, E.H - 70, { size: 30, color: '#c9c3b8', weight: 800, font: 'Nunito' }); } });
const raid = T => { const s = camp(T, { look: 'dawn', pen: 0 }); goats(s, 26, { x: [-12, 1.5], z: [-13, -1.5], seed: 14 }); s.b = s.add(theri(1.5)); s.b.position.set(5, 0, -11); s.b.rotation.y = 0; s.d = s.add(dog({ L: 1.25 })); s.d.position.set(0, 0, 0.6); s.d.rotation.y = 0;
  s.W = [s.add(wolf(1.5, true))]; for (let k = 0; k < 3; k++) s.W.push(s.add(wolf(1.35))); return s; };
shot('f06', { init: raid, draw(s, t, i) { run(s, t); s.b.pose(t, 'Look'); s.d.pose(t, DOG.idle); s.W.forEach((w, k) => go(w, t, 26 + k * 3, 18 + k * 2, -2.3 + k * 0.08, 6, 'Run', 1)); cam(s, t, i, [31, 2.5, 26], [8, 0.5, -2], { push: 0.15, side: 1.5, fov: 42 }); },
  overlay(g, t) { nameTag(g, t, 'OCTOBER, DAWN', "Split-Ear's pack", { at: 0.2 }); } });
shot('f07', { init: raid, draw(s, t, i) { run(s, t); s.W.forEach(w => { w.visible = false; }); s.d.pose(t * 1.5, DOG.idle); cam(s, t, i, [0.4, 0.55, 3.0], [0, 0.55, 0.6], { push: 0.3, side: 0.2, fov: 36 }); },
  overlay(g, t) { stampBox(g, t, 'ARSLAN: THE GATE', E.W / 2, 160, { at: 0.1, color: ORANGE, size: 50 }); } });
shot('f08', { init: raid, draw(s, t, i) { run(s, t); s.b.pose(t, 'Look'); cam(s, t, i, [5.5, 1.0, -8], [5, 1.0, -11], { push: 0.3, side: 0.3, fov: 38 }); },
  overlay(g, t) { stampBox(g, t, 'YOU: THE BACK', E.W / 2, 160, { at: 0.1, color: ORANGE, size: 50 }); } });
const raid2 = T => { const s = raid(T); s.W.slice(1).forEach(w => { w.visible = false; }); s.W[0].position.set(5.6, 0, -13.6); s.W[0].rotation.y = -0.4; return s; };
shot('f09', { init: raid2, draw(s, t, i) { run(s, t); arms(s.b, t, 0.2); s.W[0].pose(t, 'Stalk'); cam(s, t, i, [7.8, 0.9, -9.4], [5.2, 0.6, -12.2], { push: 0.2, side: 0.3, fov: 40 }); } });
shot('f10', { init: raid2, draw(s, t, i) { run(s, t); arms(s.b, t + 3); const a = -1.6 + t * 0.35; s.W[0].position.set(5 + Math.sin(a) * 2.4, 0, -11 + Math.cos(a) * 2.4); s.W[0].rotation.y = a + PI / 2; s.W[0].pose(t, 'Stalk');
    cam(s, t, i, [4.4, 1.0, -5.6], [4.1, 0.5, -10.6], { push: 0.15, side: 0.3, fov: 38 }); },
  overlay(g, t) { stampBox(g, t, 'SEEN IT BEFORE', E.W * 0.7, 170, { at: 1.0, color: ORANGE, size: 50 }); } });
shot('f11', { init: raid2, draw(s, t, i) { run(s, t); const k = ease.inOut(prog(t, 0.6, 2.2)); s.b.position.set(5, 0, -11 - k * 2.4); s.b.rotation.y = 0.2 * Math.sin(t * 8) * k; s.b.pose(t, 'Run', 0.6);
    s.W[0].position.set(5.3, 0, lerp(-13.4, -14.6, ease.out(prog(t, 0, 0.5))) - k * 2.4); s.W[0].rotation.y = PI - 0.1; s.W[0].pose(t, 'Run', 0.5); cam(s, t, i, [8.5, 1.2, -10], [5, 0.5, -12.5], { push: 0.1, side: 0.3, fov: 40, shake: 0.04 }); } });
shot('f12', { init: T => { const s = raid2(T); s.b.position.set(5, 0, -12.8); return s; },
  draw(s, t, i) { run(s, t); s.b.pose(t, 'Run', 0.5); const p = boneAt(s.b, /tail2/); s.W[0].position.set(5.2, 0, -14.6); s.W[0].rotation.y = PI; s.W[0].pose(t, 'Idle'); cam(s, t, i, [p.x + 0.9, p.y + 2.3, p.z + 1.1], [p.x, p.y, p.z - 0.3], { push: 0.2, side: 0.2, fov: 34, shake: 0.02 }); },
  overlay(g, t) { const n = Math.min(3, 1 + Math.floor(t / 0.45)); box(g, 'TEETH', String(n), { color: RED }); } });
shot('f13', { init: raid2, draw(s, t, i) { run(s, t); s.b.pose(t, 'Idle'); go(s.d, t, 1, -6, 2.3, 7, DOG.run); go(s.W[0], t, 5.3, -13.8, 0.9 + PI, t > 0.6 ? 6 : 0, 'Run'); cam(s, t, i, [9, 1, -6], [4, 0.5, -11], { push: 0.15, side: 0.5, fov: 42, shake: 0.03 }); } });
const scar = T => { const s = studio(T); s.a = s.add(theri(1.5, { marks: true })); s.a.rotation.y = -PI / 2; return s; };
shot('f14', { init: scar, draw(s, t, i) { s.a.pose(t, 'Idle'); const p = boneAt(s.a, /tail2/); cam(s, t, i, [p.x + 0.3, p.y + 0.9, p.z + 1.3], [p.x, p.y, p.z], { push: 0.2, side: 0.3, fov: 34 }); },
  overlay(g, t, i, s) { tag(g, t, at(s, s.a, /tail2/), 200, -220, 'THREE MARKS', 0.5); } });
shot('f15', { init: scar, draw(s, t, i) { s.a.pose(t + 1, 'Idle'); cam(s, t, i, [1.6, 1.3, 3.2], [0, 0.8, 0], { push: 0.15, side: 0.5, fov: 36 }); },
  overlay(g, t) { stampBox(g, t, 'NO FEATHERS, EVER AGAIN', E.W / 2, 160, { at: 0.4, color: ORANGE, size: 52 }); } });
