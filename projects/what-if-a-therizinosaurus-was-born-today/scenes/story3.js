// 364.7 s → end: the dzud (age 9, lesson three), the last fight with Split-Ear, the honest part, the bookend and the CTA.
import * as THREE from 'three';
import { registerShot, E, ease, prog, lerp, clamp, text, rr } from '/engine/core.js';
import { nameTag, bigLabel, leaderTag, ageTag, stampBox, lessonTag } from '/engine/hud2d.js';
import { mat } from '/engine/three-kit.js';
import { creature } from '/project/scenes/models.js';
import { arms, box } from '/project/scenes/story1.js';
import { V, run, cam, scr, go, boneAt, pin, theri, tv, dog, DOG, wolf, person, goats, camp, winter, studio, mesh, flat, poplar, ger } from '/project/scenes/sets.js';

const ORANGE = '#f2a33a', RED = '#e2352b', GREEN = '#3fa34d', PI = Math.PI;
const shot = (id, def) => registerShot(id, { kind: '3d', ...def });
const at = (s, m, re, dy = 0) => { const p = boneAt(m, re); p.y += dy; return scr(s, p.x, p.y, p.z); };
const tag = (g, t, p, dx, dy, str, st = 0.5) => leaderTag(g, t, p, [p[0] + dx, p[1] + dy], str, st);
const fwd = (m, d) => V(Math.sin(m.rotation.y) * d, 0, Math.cos(m.rotation.y) * d);
const BIG = 9;

// ---- the dzud (364.7–415.0)
const dzud = (T, { night = false, n = 30, adult = true } = {}) => { const s = winter(T, { night }); s.G = goats(s, n, { x: [-7, 7], z: [-9, -1.5], seed: 41 });
  if (adult) { s.b = s.add(theri(BIG, { marks: true })); s.b.position.set(8, 0, 6); s.b.rotation.y = -2.4; } return s; };
shot('o01', { init: T => dzud(T), draw(s, t, i) { run(s, t); s.b.pose(t, 'Idle'); cam(s, t, i, [26, 9, 30], [0, 1, -3], { push: 0.15, side: 3, fov: 40 }); },
  overlay(g, t) { nameTag(g, t, 'THE WORST KIND OF WINTER', 'Mongolians have a word for it', { at: 0.3 }); } });
shot('o02', { init: T => dzud(T), draw(s, t, i) { run(s, t); s.b.pose(t + 2, 'Idle'); cam(s, t, i, [4, 1.2, 6], [0, 0.6, -3], { push: 0.15, side: 0.6, fov: 42 }); },
  overlay(g, t) { bigLabel(g, t, 'DZUD', E.W / 2, E.H * 0.42, { at: 0.05, size: 170, sub: 'THE WORST KIND OF WINTER' }); } });
const ice = T => { const s = dzud(T, { adult: false }); const R = (k) => ((Math.sin(k * 91.7) * 4375.5) % 1 + 1) % 1;
  for (let k = 0; k < 160; k++) s.add(mesh(new THREE.ConeGeometry(0.02, 0.12, 4), flat('#4f5d32'), 3 + R(k) * 4, 0.03, 1 + R(k + 300) * 4, false));
  const sheet = s.add(mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshStandardMaterial({ color: '#a9cce3', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.55 }), 5, 0.1, 3, false)); sheet.rotation.x = -PI / 2; return s; };
shot('o03', { init: ice, draw(s, t, i) { run(s, t); cam(s, t, i, [9, 1.2, 9], [3, 0.7, -1.5], { push: 0.15, side: 0.8, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, 'DEEP SNOW', 360, 170, { at: 0.1, color: '#2f6fb8', size: 48 }); stampBox(g, t, 'THEN RAIN', 840, 170, { at: 1.0, color: '#2f6fb8', size: 48 }); stampBox(g, t, 'THEN ICE', 1320, 170, { at: 1.9, color: '#2f6fb8', size: 48 }); } });
shot('o04', { init: ice, draw(s, t, i) { run(s, t); cam(s, t, i, [5.6, 0.5, 6.2], [4.6, 0.3, 0.5], { push: 0.25, side: 0.2, fov: 36 }); },
  overlay(g, t) { stampBox(g, t, "✗ CAN'T DIG DOWN", E.W / 2, 160, { at: 0.5, color: RED, size: 56 }); } });
registerShot('o05', { draw(g, t) { g.fillStyle = '#1c1e26'; g.fillRect(0, 0, E.W, E.H); const k = 1 + 0.04 * t; g.save(); g.translate(E.W / 2, E.H / 2); g.scale(k, k); g.translate(-E.W / 2, -E.H / 2);
  text(g, 'WINTER 2023–2024', E.W / 2, 220, { size: 48, color: ORANGE, weight: 900, font: 'Nunito' }); const v = lerp(0, 8.1, ease.out(prog(t, 0.3, 2.6)));
  text(g, v.toFixed(1) + ' MILLION', E.W / 2, 400, { size: 150, color: '#fff', weight: 900, font: 'Nunito' }); text(g, 'herd animals died across Mongolia', E.W / 2, 530, { size: 46, color: '#c9c3b8', weight: 800, font: 'Nunito' });
  rr(g, 360, 640, 1200, 40, 20); g.fillStyle = 'rgba(255,255,255,.1)'; g.fill(); rr(g, 360, 640, Math.max(40, 1200 * v / 8.1), 40, 20); g.fillStyle = RED; g.fill(); g.restore(); } });
shot('o06', { init: T => dzud(T, { n: 40 }), draw(s, t, i) { run(s, t); s.b.visible = false; cam(s, t, i, [-6, 3, 8], [1, 0.6, -5], { push: 0.15, side: 1, fov: 40 }); } });
shot('o07', { init: T => dzud(T), draw(s, t, i) { run(s, t); go(s.b, t, 14, 12, -2.4, 1.3, 'Walk', 1.3 / tv(BIG)); cam(s, t, i, [18, 3, 22], [8, 4, 6], { push: 0.15, side: 1.5, fov: 42 }); },
  overlay(g, t) { ageTag(g, t, { age: 'AGE 9', size: '9 m long · our guess', fill: 1, at: 0.4 }); } });
shot('o08', { init(T) { const s = dzud(T); s.b.position.set(6, 0, 4); s.b.rotation.y = -PI / 2; return s; }, draw(s, t, i) { run(s, t); s.b.pose(t, 'Idle'); cam(s, t, i, [5, 3.5, 20], [4, 3.4, 3], { push: 0.12, side: 1, fov: 40 }); },
  overlay(g, t, i, s) { tag(g, t, at(s, s.b, /spine/), -100, -300, 'AS HEAVY AS AN ELEPHANT', 0.6); } });
shot('o09', { init: T => ice(T), draw(s, t, i) { run(s, t); cam(s, t, i, [2, 0.6, -0.4], [0, 0.4, -4], { push: 0.15, side: 0.4, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, 'GRASS: UNDER THE ICE', E.W / 2, 160, { at: 0.4, color: '#2f6fb8', size: 50 }); } });
shot('o10', { init: T => dzud(T, { n: 22 }), draw(s, t, i) { run(s, t); s.b.pose(t, 'Idle'); cam(s, t, i, [0, 6, 12], [0, 0.5, -5], { push: 0.15, side: 1, fov: 40 }); },
  overlay(g, t) { const v = Math.round(lerp(212, 140, ease.inOut(prog(t, 0.4, 2.6)))); box(g, 'GOATS', String(v), { color: v === 140 ? RED : '#fff' }); } });
const oldDog = T => { const s = dzud(T, { n: 16 }); s.d = s.add(dog({ L: 1.25, old: true })); s.d.position.set(-8.2, 0, 11.6); s.d.rotation.y = 0.5; return s; };
shot('o11', { init: oldDog, draw(s, t, i) { run(s, t); s.b.pose(t, 'Idle'); s.d.pose(1.5 + t * 0.2, DOG.sit); cam(s, t, i, [-6.2, 1.0, 14.8], [-8.4, 0.5, 11.4], { push: 0.15, side: 0.5, fov: 38 }); },
  overlay(g, t) { nameTag(g, t, 'ARSLAN', 'old now', { at: 0.3 }); } });
shot('o12', { init: oldDog, draw(s, t, i) { run(s, t); s.d.pose(2 + t * 0.2, DOG.sit); const h = boneAt(s.d, /Kopf_/); cam(s, t, i, [h.x + 0.5, h.y + 0.2, h.z + 1.1], [h.x, h.y, h.z], { push: 0.2, side: 0.2, fov: 34 }); },
  overlay(g, t, i, s) { tag(g, t, at(s, s.d, /Ohr_R/), -220, -160, 'THE BLACK EAR, GREY', 0.5); } });
shot('o13', { init: oldDog, draw(s, t, i) { run(s, t); s.d.pose(3 + t * 0.15, DOG.sit); cam(s, t, i, [-7.2, 0.5, 13.8], [-8.2, 0.4, 11.6], { push: 0.15, side: 0.3, fov: 38 }); } });
shot('o14', { init: T => dzud(T), draw(s, t, i) { run(s, t); s.b.pose(t, 'Look'); cam(s, t, i, [17, 4, -5], [6, 5, 5], { push: 0.1, side: 1, fov: 40 }); },
  overlay(g, t) { bigLabel(g, t, 'LESSON THREE', E.W / 2, 150, { at: 0.1, size: 90, sub: 'EAT WHAT NOBODY ELSE CAN REACH' }); lessonTag(g, t, { n: 3, total: 3, at: 0.3 }); } });
const river = (T, o = {}) => { const s = dzud(T, { n: 12 }); s.b.visible = false; s.a = s.add(theri(BIG, { marks: true, ...o })); return s; };
shot('o15', { init: T => river(T), draw(s, t, i) { run(s, t); go(s.a, t, -2, -28, PI + 0.1, 1.5, 'Walk', 1.5 / tv(BIG)); cam(s, t, i, [10, 4, -22], [-2, 3, -36], { push: 0.15, side: 1.5, fov: 42 }); },
  overlay(g, t) { nameTag(g, t, 'EVERY MORNING', 'to the poplars on the frozen river', { at: 0.3 }); } });
shot('o16', { init(T) { const s = river(T); s.a.position.set(-6.5, 0, -40); s.a.rotation.y = PI; return s; }, draw(s, t, i) { run(s, t); s.a.pose(t * 1.1, 'Pull'); cam(s, t, i, [4, 3, -32], [-6, 6, -44], { push: 0.15, side: 1, fov: 42 }); } });
shot('o17', { init: T => river(T, { branch: true }), draw(s, t, i) { run(s, t); go(s.a, t, -4, -26, 0.15, 1.5, 'Walk', 1.5 / tv(BIG)); cam(s, t, i, [8, 3, -12], [-3, 3, -24], { push: 0.15, side: 1, fov: 42 }); },
  overlay(g, t) { stampBox(g, t, 'TO THE PEN', E.W * 0.7, 160, { at: 0.5, color: ORANGE, size: 56 }); } });
const bark = T => { const s = dzud(T, { n: 0 }); s.b.visible = false; for (let k = 0; k < 3; k++) { const b = s.add(mesh(new THREE.CylinderGeometry(0.08, 0.14, 4, 6), flat('#5e4e40'), 3.4 + k * 0.5, 0.12, 3.9 + k * 0.5)); b.rotation.set(0, 0.15 * k - 0.1, PI / 2); }
  s.E = goats(s, 9, { x: [1.5, 7], z: [1.0, 3.1], seed: 43 }); return s; };
shot('o18', { init: bark, draw(s, t, i) { run(s, t); cam(s, t, i, [5, 1.2, 9], [4.2, 0.3, 3.5], { push: 0.2, side: 0.5, fov: 38 }); },
  overlay(g, t) { stampBox(g, t, 'BARK FOR BREAKFAST', E.W / 2, 160, { at: 0.4, color: ORANGE, size: 52 }); } });
shot('o19', { init: T => river(T), draw(s, t, i) { run(s, t); s.a.position.set(0, 0, 4); s.a.rotation.y = 0.3; s.a.pose(t, 'Look'); cam(s, t, i, [9, 4, 15], [0, 3.5, 4], { push: 0.15, side: 0.8, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, 'THE JOB YOUR CLAWS WERE WAITING FOR', E.W / 2, 150, { at: 0.3, color: GREEN, size: 46 }); } });

// ---- the last fight (415.0–461.7): night, snow; you at the gate (0, 0, 2.4), facing out (+z)
const fight = (T, o = {}) => { const s = winter(T, { night: true }); s.G = goats(s, 28, { x: [-8, 8], z: [-10, -2], seed: 47 }); s.b = s.add(theri(BIG, { marks: true })); s.b.position.set(0, 0, 2.4); s.b.rotation.y = 0;
  s.W = [s.add(creature('splitear', { length: 1.45, ground: true, tint: '#a8a4a0' }))]; for (let k = 0; k < 4; k++) s.W.push(s.add(wolf(1.35))); s.W.forEach(w => w.scale.x *= 0.85);
  s.d = s.add(dog({ L: 1.25, old: true })); s.d.position.set(-8.2, 0, 11.6); s.d.rotation.y = 1.0; if (o.snowCaps) { s.caps = [/handL/, /handR/].map(re => pin(s.b, re, mesh(new THREE.SphereGeometry(0.22, 10, 8), mat('#f4f7fb', { roughness: 1 }), 0, 0.15, 0, false))); } return s; };
const line = (s, t, z0, v = 0.9, clip = 'Walk') => s.W.forEach((w, k) => go(w, t, (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 1.6, z0 + k * 1.4, PI, v, clip, 0.8));
shot('p01', { init: T => fight(T), draw(s, t, i) { run(s, t); s.b.visible = false; s.W.forEach((w, k) => go(w, t, -20 + k * 2.4, 30 + k * 0.6, PI / 2, 0.8, 'Walk', 0.7)); cam(s, t, i, [-10, 1.0, 38], [-12, 0.6, 30], { push: 0.15, side: 0.8, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, 'STARVING TOO', E.W * 0.7, 160, { at: 0.4, color: RED, size: 56 }); } });
shot('p02', { init: T => fight(T), draw(s, t, i) { run(s, t); s.b.pose(t, 'Idle'); line(s, t, 30); cam(s, t, i, [22, 10, 26], [0, 1, 0], { push: 0.15, side: 2, fov: 40 }); },
  overlay(g, t) { nameTag(g, t, 'THE COLDEST NIGHT', 'of the year', { at: 0.3 }); } });
shot('p03', { init: T => fight(T), draw(s, t, i) { run(s, t); s.b.pose(t, 'Idle'); line(s, t + 3, 18); const w = s.W[0].position; cam(s, t, i, [w.x + 2, 0.7, w.z - 4], [w.x, 0.6, w.z], { push: 0.15, side: 0.4, fov: 38 }); },
  overlay(g, t) { nameTag(g, t, 'SPLIT-EAR', 'out in front', { at: 0.3 }); } });
shot('p04', { init: T => fight(T), draw(s, t, i) { run(s, t); line(s, t + 6, 16, 0.7); const h = boneAt(s.W[0], /head|Kopf/i), w = s.W[0].position; cam(s, t, i, [w.x + 0.9, 0.65, w.z - 1.6], [w.x, 0.55, w.z + 0.3], { push: 0.2, side: 0.2, fov: 34 }); },
  overlay(g, t) { stampBox(g, t, 'GREY · THIN', E.W * 0.7, 170, { at: 0.6, color: '#4a4a4a', size: 56 }); } });
shot('p05', { init: T => fight(T), draw(s, t, i) { run(s, t); s.b.position.set(-6, 0, -6); s.b.pose(t, 'Walk'); line(s, t, 9, 1.2); cam(s, t, i, [-4, 1.1, 2.5], [0.5, 0.5, 8], { push: 0.15, side: 0.4, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, 'THE GATE', E.W * 0.68, 170, { at: 0.8, color: RED, size: 56 }); } });
shot('p06', { init: T => fight(T), draw(s, t, i) { run(s, t); const k = ease.inOut(prog(t, 0, 1.4)); s.b.position.set(lerp(-3, 0, k), 0, lerp(-1, 2.4, k)); s.b.rotation.y = lerp(0.6, 0, k); s.b.pose(t, k < 1 ? 'Walk' : 'Idle', 0.8); line(s, 3, 9, 1.2, 'Stalk');
    cam(s, t, i, [3, 0.6, 12], [0, 3, 2], { push: 0.15, side: 0.6, fov: 44 }); } });
shot('p07', { init: T => fight(T), draw(s, t, i) { run(s, t); arms(s.b, t, 0.1); s.W.forEach((w, k) => { go(w, 0, (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 1.6, 9 + k * 1.4 + 2.7, PI, 0, 'Idle'); w.pose(t + k, 'Idle'); });
    cam(s, t, i, [1.2, 0.4, 9.5], [0, 4.5, 2.4], { push: 0.1, side: 0.6, fov: 48 }); } });
shot('p08', { init: T => fight(T), draw(s, t, i) { run(s, t); arms(s.b, t + 2); s.W.forEach((w, k) => { w.position.set((k % 2 ? 1 : -1) * Math.ceil(k / 2) * 1.6, 0, 11.7 + k * 1.4); w.rotation.y = PI; w.pose(t + k, 'Idle'); });
    cam(s, t, i, [14, 4, 14], [0, 3, 5], { push: 0.12, side: 1.2, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, 'FOX · SPLIT-EAR · NOW', E.W / 2, 150, { at: 0.3, color: ORANGE, size: 48 }); } });
const stare = (s, t) => { arms(s.b, t + 4); s.W.forEach((w, k) => { w.position.set((k % 2 ? 1 : -1) * Math.ceil(k / 2) * 1.6, 0, 11.7 + k * 1.4); w.rotation.y = PI; w.pose(t + k, 'Idle'); }); };
shot('p09', { init: T => fight(T), draw(s, t, i) { run(s, t); stare(s, t); const w = s.W[0].position; cam(s, t, i, [w.x - 1.2, 0.8, w.z - 3], [w.x, 0.55, w.z], { push: 0.25, side: 0.2, fov: 34 }); } });
// last time vs now: same studio floor, same wolf
const cmp = (T, L) => { const s = studio(T); s.a = s.add(theri(L, { marks: true })); s.a.position.set(-0.4 * L, 0, 0); s.a.rotation.y = PI / 2; s.w = s.add(wolf(1.45, true)); s.w.position.set(1.6, 0, 0); s.w.rotation.y = -PI / 2; return s; };
shot('p10', { init: T => cmp(T, 1.5), draw(s, t, i) { arms(s.a, t + 1); s.w.pose(t, 'Idle'); cam(s, t, i, [0.6, 0.8, 4], [0.4, 0.5, 0], { push: 0.15, side: 0.4, fov: 40 }); },
  overlay(g, t) { bigLabel(g, t, 'LAST TIME', E.W / 2, 150, { at: 0.1, size: 90 }); } });
shot('p11', { init: T => cmp(T, 1.5), draw(s, t, i) { arms(s.a, t + 2); s.w.pose(t + 1, 'Idle'); cam(s, t, i, [0.4, 0.8, 3.4], [0.2, 0.7, 0], { push: 0.2, side: 0.3, fov: 38 }); },
  overlay(g, t, i, s) { tag(g, t, at(s, s.a, /handR/), 260, -100, 'CLAWS ≈ HIS TEETH', 0.6); } });
shot('p12', { init: T => cmp(T, BIG), draw(s, t, i) { arms(s.a, t + 2); s.w.pose(t + 1, 'Idle'); s.w.position.x = 3.2; cam(s, t, i, [5, 3, 17], [-0.5, 3, 0], { push: 0.15, side: 0.6, fov: 42 }); },
  overlay(g, t, i, s) { bigLabel(g, t, 'NOW', E.W / 2, 140, { at: 0.1, size: 90 }); tag(g, t, at(s, s.a, /handR/), 380, 40, 'EACH CLAW ≈ A WOLF', 0.8); } });
shot('p13', { init: T => fight(T), draw(s, t, i) { run(s, t); stare(s, t + 3); const w = s.W[0].position; cam(s, t, i, [w.x + 1.5, 0.5, w.z + 0.5], [w.x, 0.5, w.z], { push: 0.2, side: 0.2, fov: 36 }); },
  overlay(g, t) { stampBox(g, t, 'HE STOPS', E.W * 0.68, 170, { at: 0.2, color: ORANGE, size: 56 }); } });
shot('p14', { init: T => fight(T), draw(s, t, i) { run(s, t); stare(s, t + 5); cam(s, t, i, [-5, 0.5, 20], [0, 0.6, 11], { push: 0.15, side: 0.6, fov: 40 }); } });
shot('p15', { init: T => fight(T), draw(s, t, i) { run(s, t); stare(s, t + 7); const h = boneAt(s.b, /handL/); cam(s, t, i, [h.x + 1.8, h.y, h.z + 3.2], [h.x, h.y, h.z], { push: 0.15, side: 0.3, fov: 38 }); },
  overlay(g, t) { stampBox(g, t, "YOU DON'T SWING", E.W / 2, 160, { at: 0.2, color: ORANGE, size: 52 }); } });
shot('p16', { init: T => fight(T), draw(s, t, i) { run(s, t); stare(s, t + 9); const h = boneAt(s.b, /head/); cam(s, t, i, [h.x + 1.8, h.y - 0.2, h.z + 3.6], [h.x, h.y, h.z], { push: 0.2, side: 0.3, fov: 38 }); } });
shot('p17', { init: T => fight(T, { snowCaps: true }), draw(s, t, i) { run(s, t); stare(s, t + 11); const k = 0.3 + 0.7 * prog(t, 0, 3.3); s.caps.forEach(c => c.scale.setScalar(c.userData.s0 ??= c.scale.x).multiplyScalar(k)); const h = boneAt(s.b, /handR/);
    cam(s, t, i, [h.x + 1.4, h.y + 0.6, h.z + 2.2], [h.x, h.y, h.z], { push: 0.2, side: 0.3, fov: 36 }); },
  overlay(g, t) { const m = Math.round(lerp(0, 40, prog(t, 0, 3.3))); box(g, 'ARMS UP', `${m} min`); } });
shot('p18', { init: T => fight(T, { snowCaps: true }), draw(s, t, i) { run(s, t); arms(s.b, 3); s.W.forEach((w, k) => { const tt = Math.max(0, t - k * 0.25); w.rotation.y = lerp(PI, 0.2, ease.inOut(clamp(tt / 0.8))); w.position.set((k % 2 ? 1 : -1) * Math.ceil(k / 2) * 1.6, 0, 11.7 + k * 1.4 + Math.max(0, tt - 0.8) * 1.1); w.pose(tt, tt < 0.8 ? 'Idle' : 'Walk', 0.6); });
    cam(s, t, i, [3, 3, 1], [0, 0.8, 14], { push: 0.1, side: 0.5, fov: 42 }); } });
shot('p19', { init: T => fight(T), draw(s, t, i) { run(s, t); arms(s.b, 3); s.W.forEach(w => w.visible = false); s.d.pose(2 + t * 0.2, DOG.sit); cam(s, t, i, [-5.8, 0.8, 15], [-8.2, 0.6, 11.4], { push: 0.1, side: 0.4, fov: 40 }); },
  overlay(g, t) { nameTag(g, t, 'ARSLAN', 'at the door of the ger', { at: 0.3 }); } });
shot('p20', { init(T) { const s = fight(T); s.add(new THREE.PointLight('#ffcf8a', 6, 0, 1)).position.set(-6.8, 1.6, 12.6); return s; }, // lamplight from the ger door: the black dog read as a silhouette
  draw(s, t, i) { run(s, t); s.W.forEach(w => w.visible = false); s.d.pose(3 + t * 0.2, DOG.sit); const h = boneAt(s.d, /Kopf_/); cam(s, t, i, [h.x + 1.3, h.y + 0.2, h.z + 0.5], [h.x, h.y, h.z], { push: 0.2, side: 0.2, fov: 34 }); },
  overlay(g, t) { stampBox(g, t, 'ONCE, HE HELD THE GATE', E.W / 2, 150, { at: 0.3, color: ORANGE, size: 48 }); } });
shot('p21', { init: T => fight(T, { snowCaps: true }), draw(s, t, i) { run(s, t); s.W.forEach(w => w.visible = false); s.b.pose(t, 'Idle'); cam(s, t, i, [0, 2.5, 22], [0, 3.5, 0], { push: -0.2, side: 1, fov: 42 }); },
  overlay(g, t) { bigLabel(g, t, 'YOU ARE THE GATE', E.W / 2, 150, { at: 0.3, size: 100 }); } });

// ---- the honest part (461.7–486.8): studio, the model goes grey where it's a guess
const honest = (T, grey = false) => { const s = studio(T); s.a = s.add(theri(BIG)); s.a.rotation.y = PI / 2 - 0.3;
  s.mats = []; s.a.traverse(o => { if (!o.isMesh) return; o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); [].concat(o.material).forEach(m => { m.userData.c0 = m.color.clone(); s.mats.push(m); }); }); // own copies: the loaded model's materials are shared
  s.grey = k => s.mats.forEach(m => m.color.copy(m.userData.c0).lerp(new THREE.Color('#9a9a9a'), k)); if (grey) s.grey(0.9); return s; };
shot('q01', { init: T => honest(T), draw(s, t, i) { s.a.pose(t, 'Idle'); cam(s, t, i, [0, 4, 20], [0, 3.5, 0], { push: 0.1, side: 1.5, fov: 40 }); },
  overlay(g, t) { bigLabel(g, t, 'THE HONEST PART', E.W / 2, 150, { at: 0.1, size: 96 }); } });
shot('q02', { init: T => honest(T), draw(s, t, i) { s.a.pose(t + 2, 'Idle'); s.grey(ease.inOut(prog(t, 0.6, 2.2)) * 0.9); cam(s, t, i, [6, 4, 18], [0, 4.3, 0], { push: 0.1, side: 1.2, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, '✗ NO WHOLE SKELETON FOUND', E.W / 2, 150, { at: 0.3, color: RED, size: 54 }); } });
shot('q03', { init: T => honest(T, true), draw(s, t, i) { s.a.pose(0.9, 'ArmsUp'); cam(s, t, i, [-3, 4, 18], [0, 3.5, 0], { push: 0.1, side: 1, fov: 40 }); },
  overlay(g, t, i, s) { tag(g, t, at(s, s.a, /handL/), 220, -160, 'CLAWS', 0.3); tag(g, t, at(s, s.a, /uparmL/), -300, -120, 'ARMS', 1.3); tag(g, t, at(s, s.a, /shinL/), 260, 60, 'LEGS', 2.3); } });
shot('q04', { init: T => honest(T, true), draw(s, t, i) { s.a.pose(t, 'Idle'); cam(s, t, i, [3, 5, 16], [0, 4.3, 0], { push: 0.12, side: 1, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, 'EVERYTHING ELSE: A GUESS', E.W / 2, 150, { at: 0.3, color: ORANGE, size: 54 }); text(g, 'borrowed from smaller cousins', E.W / 2, 250, { size: 34, color: '#555', weight: 800, font: 'Nunito' }); } });
shot('q05', { init: T => honest(T), draw(s, t, i) { s.a.pose(t, 'Idle'); s.a.scale.setScalar(lerp(BIG, 7, ease.inOut(prog(t, 0.3, 1.8)))); cam(s, t, i, [0, 4, 20], [0, 3.2, 0], { push: 0.1, side: 1, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, 'MAYBE SMALLER', E.W / 2, 150, { at: 0.3, color: ORANGE, size: 56 }); } });
shot('q06', { init: T => honest(T), draw(s, t, i) { s.a.pose(0.9 + t * 0.1, 'ArmsUp'); const h = boneAt(s.a, /handR/); cam(s, t, i, [h.x + 4, h.y + 0.6, h.z + 4], [h.x, h.y, h.z], { push: 0.15, side: 0.6, fov: 40 }); },
  overlay(g, t) { const x0 = 360, w = 1200, y = E.H - 200, k = ease.out(prog(t, 0.3, 1.6)); rr(g, x0 - 40, y - 90, w + 80, 190, 20); g.fillStyle = 'rgba(30,32,40,.9)'; g.fill();
    text(g, 'CLAW LENGTH', E.W / 2, y - 50, { size: 34, color: ORANGE, weight: 900, font: 'Nunito' }); rr(g, x0, y, w, 28, 14); g.fillStyle = 'rgba(255,255,255,.12)'; g.fill();
    rr(g, x0 + w * 0.5, y, w * 0.5 * k, 28, 14); g.fillStyle = ORANGE; g.fill(); text(g, '0.5 m', x0 + w * 0.5, y + 66, { size: 34, color: '#fff', weight: 900, font: 'Nunito' }); text(g, '1 m', x0 + w, y + 66, { size: 34, color: '#fff', weight: 900, font: 'Nunito' }); text(g, '0', x0, y + 66, { size: 34, color: '#aaa', weight: 900, font: 'Nunito' }); } });
shot('q07', { init: T => honest(T), draw(s, t, i) { s.a.pose(t, 'Idle'); cam(s, t, i, [-6, 4, 14], [0, 3.5, 0], { push: 0.15, side: 1, fov: 40 }); },
  overlay(g, t, i, s) { tag(g, t, at(s, s.a, /spine/), -200, -250, 'FEATHERS AS AN ADULT?', 0.4); } });
const PAL = ['#ffffff', '#c98a5a', '#8a9aa8', '#5a4a3a', '#d8c08a', '#a86a6a'];
shot('q08', { init: T => honest(T), draw(s, t, i) { s.a.pose(t + 2, 'Idle'); const k = t * 1.4, a = new THREE.Color(PAL[Math.floor(k) % 6]), b = new THREE.Color(PAL[(Math.floor(k) + 1) % 6]), c = a.lerp(b, ease.inOut(k % 1));
    s.mats.forEach(m => m.color.copy(m.userData.c0).multiply(c)); cam(s, t, i, [4, 4, 16], [0, 4.3, 0], { push: 0.12, side: 1, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, 'COLOUR: UNKNOWN', E.W / 2, 150, { at: 0.2, color: ORANGE, size: 56 }); } });

// ---- the bookend (486.8–502.5) and the CTA (502.5–end): dawn, the same gate, Temuulen grown up
const dawn = T => { const s = camp(T, { look: 'dawn', pen: 0 }); s.G = goats(s, 14, { x: [-0.7, 0.7], z: [-14, -1], walk: 0, v: 0.95, seed: 51 }); goats(s, 30, { x: [16, 40], z: [12, 32], seed: 52 });
  s.m = s.add(person('ranger')); s.m.position.set(1.8, 0, 0.6); s.m.rotation.y = -PI / 2; s.a = s.add(theri(BIG, { marks: true, branch: true })); s.a.position.set(-10, 0, 1.2); s.a.rotation.y = 0.15; return s; };
const tally = G => G < 491.9 ? Math.round(lerp(118, 139, ease.out(prog(G, 486.8, 491.9)))) : G < 493.9 ? 140 : 141;
function counter(g, G) { const v = tally(G); rr(g, E.W - 440, 50, 380, 124, 18); g.fillStyle = 'rgba(30,32,40,.9)'; g.fill(); text(g, 'GOATS COUNTED', E.W - 250, 86, { size: 30, color: ORANGE, weight: 900, font: 'Nunito' });
  text(g, v === 141 ? '140 + 1' : String(v), E.W - 250, 140, { size: 66, color: v === 141 ? RED : '#fff', weight: 900, font: 'Nunito' }); }
shot('r01', { init: dawn, draw(s, t, i) { run(s, t); s.a.pose(t, 'Idle'); cam(s, t, i, [24, 15, 30], [1, 0, 2], { push: 0.22, side: 4, fov: 40 }); },
  overlay(g, t, i) { nameTag(g, t, 'NEMEGT BASIN, GOBI DESERT', 'every morning', { at: 0.3 }); counter(g, i.globalT); } });
shot('r02', { init: dawn, draw(s, t, i) { run(s, t); s.a.pose(t, 'Idle'); cam(s, t, i, [4.6, 1.5, 6.2], [0.6, 1.0, -0.6], { push: 0.18, side: 0.8, fov: 42 }); },
  overlay(g, t, i) { counter(g, i.globalT); nameTag(g, t, 'TEMUULEN', 'still counting', { at: 0.3 }); } });
shot('r03', { init: dawn, draw(s, t, i) { run(s, t); s.a.pose(t, 'Idle'); cam(s, t, i, [-3.4, 0.7, 2.6], [0.4, 0.6, 0.2], { push: 0.15, side: 0.6, fov: 42 }); }, overlay(g, t, i) { counter(g, i.globalT); } });
shot('r04', { init: dawn, draw(s, t, i) { run(s, t); s.a.pose(t, 'Idle'); cam(s, t, i, [6.4, 1.4, 2.2], [-0.6, 1.0, -2.5], { push: 0.15, side: 0.4, fov: 38 }); },
  overlay(g, t, i) { counter(g, i.globalT); stampBox(g, t, '+1', E.W - 520, 210, { at: 0.3, color: RED, size: 50 }); } });
shot('r05', { init: dawn, draw(s, t, i) { run(s, t); s.a.pose(t * 0.8, 'Look'); const up = ease.inOut(prog(t, 0.2, 2.6)); cam(s, t, i, [-1, lerp(1.5, 2.2, up), 9], [-10, lerp(2.2, 6.2, up), 1.5], { push: 0.05, side: 0.6, fov: 44 }); } });
shot('r06', { init: dawn, draw(s, t, i) { run(s, t); s.a.pose(t, 'Idle'); const p = boneAt(s.a, /tail2/); cam(s, t, i, [p.x - 3, p.y + 0.6, p.z - 1.4], [p.x, p.y, p.z], { push: 0.2, side: 0.4, fov: 36 }); },
  overlay(g, t, i, s) { tag(g, t, at(s, s.a, /tail2/), 200, -200, 'THREE MARKS', 0.4); } });
shot('r07', { init: dawn, draw(s, t, i) { run(s, t); s.a.pose(t, 'Idle'); const h = boneAt(s.a, /handR/); cam(s, t, i, [h.x + 4.5, h.y + 0.4, h.z - 1.8], [h.x, h.y - 0.4, h.z], { push: 0.15, side: 0.4, fov: 40 }); } });
function card(g, t, title, sub, { at = 0.1, y = 120 } = {}) { const k = ease.out(prog(t, at, at + 0.35)); if (k <= 0) return; g.save(); g.globalAlpha = k; g.translate(0, 30 * (1 - k));
  rr(g, E.W / 2 - 560, y, 1120, 210, 26); g.fillStyle = 'rgba(30,32,40,.92)'; g.fill(); text(g, title, E.W / 2, y + 80, { size: title.length > 20 ? 54 : 64, color: '#fff', weight: 900, font: 'Nunito' }); text(g, sub, E.W / 2, y + 155, { size: 40, color: ORANGE, weight: 900, font: 'Nunito' }); g.restore(); }
const end = (s, t, i, a) => { run(s, t); s.a.pose(t + a, 'Idle'); cam(s, t, i, [10, 3, 26], [-6, 3.5, 3], { push: 0.08, side: 1.5, fov: 40 }); };
shot('z01', { init: dawn, draw(s, t, i) { end(s, t, i, 0); }, overlay(g, t) { card(g, t, 'WHAT WOULD YOU HAVE NAMED IT?', 'tell me in the comments'); } });
shot('z02', { init: dawn, draw(s, t, i) { end(s, t, i, 2.4); }, overlay(g, t) { card(g, t, 'NEXT TIME', 'vote in the poll', { at: 0 });
  stampBox(g, t, 'SPINOSAURUS', E.W * 0.26, 470, { at: 0.5, color: '#2f6fb8', size: 60, rot: -0.04 }); stampBox(g, t, 'ARGENTINOSAURUS', E.W * 0.72, 470, { at: 0.9, color: GREEN, size: 60, rot: 0.04 }); text(g, 'OR', E.W / 2, 470, { size: 50, color: '#fff', weight: 900, font: 'Nunito', stroke: 8, strokeColor: 'rgba(0,0,0,.5)' }); } });
shot('z03', { init: dawn, draw(s, t, i) { end(s, t, i, 6.3); }, overlay(g, t) { card(g, t, 'SUBSCRIBE', 'for whatever we hatch next', { at: 0 }); const k = ease.out(prog(t, 0.4, 0.8)); if (k > 0) { g.save(); g.globalAlpha = k; rr(g, E.W / 2 - 200, 400, 400, 100, 50); g.fillStyle = RED; g.fill(); text(g, 'SUBSCRIBE', E.W / 2, 452, { size: 44, color: '#fff', weight: 900, font: 'Nunito' }); g.restore(); } } });
