// Agent A shots a001-a103 (27.0-243.56 s): the question, first night, the witness, age one + Old Crook, the Gila monster.
import * as THREE from 'three';
import { registerShot, E, ease, prog, clamp, lerp, text, rng } from '/engine/core.js';
import { canvasTex } from '/engine/three-kit.js';
import { nameTag, leaderTag, stampBox, scorePill, ageTag, bigLabel } from '/engine/hud2d.js';
import { creature } from '/project/scenes/models.js';
import { ruby, paleo } from '/project/scenes/people.js';
import { stgeorge, museum, printSlab, minivan, RIVER } from '/project/scenes/stgeorge.js';
import { V, cam, toScreen, boneAt, bone } from '/project/scenes/sets.js';
import { gila } from '/project/scenes/gila.js';

const PI = Math.PI;
const shot = (id, def) => registerShot(id, { kind: '3d', ...def });
const wT = (i, re, d = 0.5) => { const st = i.shot.start, w = (E.words || []).find(w => w.start >= st - 0.05 && w.start < i.shot.end && re.test(w.word)); return w ? w.start - st : d; };
const MUD = RIVER.z - RIVER.w / 2 - 2; // 0.5: the north mud flat
const EDGE = RIVER.z - RIVER.w / 2; // 2.5: water's edge
const REED = -6.1; // the hatchling's reed patch (sample s07)
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });
const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const dilo = (L) => creature('dilo', { length: L, ground: true });
const head = d => boneAt(d, /^head/);
const ss = (s, v) => toScreen(v, s.stage.camera);
// ground height of stgeorge() (seed 5) at (x, z): flat near the river, gentle swells beyond
const sn = (x, z, k) => Math.sin(x * 1.7 + k) * Math.cos(z * 1.3 - k * 0.7) * 0.5 + Math.sin(x * 0.37 + z * 0.51 + k) * 0.5;
const gy = (x, z) => { const dz = Math.abs(z - RIVER.z); return dz < 14 ? 0 : (sn(x / 30, z / 30, 5) * 1.6 + sn(x / 9, z / 9, 7) * 0.4) * Math.min(1, (dz - 14) / 20); };
const put = (m, x, z, yaw) => { m.position.set(x, gy(x, z), z); if (yaw !== undefined) m.rotation.y = yaw; return m; };

// ---- worlds
// St. George at a look; the river surface is lifted over the flat ground so it reads as water (the base sits under the ground)
function world(T, look = 'night', { light = true } = {}) {
  const W = stgeorge(T, { look }), s = { stage: W.st, add: W.add, W };
  const w = W.water; w.position.y = 0.12; w.material.transparent = true; w.material.opacity = look === 'night' ? 0.88 : 0.8; s.water = w;
  if (look === 'night' && light) { s.glow = new THREE.PointLight('#c4d4ff', 3, 3); W.add(s.glow); }
  return s;
}
const flow = (s, t) => { if (s.water?.material.normalMap) s.water.material.normalMap.offset.x = t * 0.04; };
const lit = (s, p, dy = 0.6) => { if (s.glow) s.glow.position.set(p.x + 0.5, p.y + dy, p.z + 0.6); };
// light "studio" board: cream floor and sky
function board(T) {
  const st = T.stage({ sky: ['#f5f0e6', '#e7e0d3'], fog: [60, 220], fogColor: '#ebe5da', keyColor: '#fff6ea', keyIntensity: 2.2, keyPos: [-8, 14, 10], ambient: 1.0, ambientSky: '#fffaf0', shadowSize: 10, bloom: 0.05 });
  const f = st.add(mesh(new THREE.PlaneGeometry(400, 400), M('#efe8dc', { roughness: 1 }))); f.rotation.x = -PI / 2;
  return { stage: st, add: st.add };
}
// the size board's fixed angle: van behind (nose +x), hero in front facing +x
const VAN = [0, 0, -3], BOARD_CAM = [[0.4, 6.2, 11.5], [0.4, 0.6, -1]];
function sizeBoard(T, L) { const s = board(T); s.van = s.add(minivan('#8a9aa8')); s.van.position.set(...VAN); s.van.rotation.y = PI / 2; s.d = s.add(dilo(L)); s.d.rotation.y = PI / 2; s.d.position.set(0, 0, 1.2); return s; }
// a measuring bracket between two world points with a label
function bracket(g, s, a, b, str, k = 1, col = '#e86a2a') {
  if (k <= 0) return; const [x1, y1] = ss(s, a), [x2, y2] = ss(s, b), xe = lerp(x1, x2, k);
  g.save(); g.strokeStyle = col; g.lineWidth = 5; g.beginPath(); g.moveTo(x1, y1 - 14); g.lineTo(x1, y1 + 14); g.moveTo(x1, y1); g.lineTo(xe, y2); if (k >= 1) { g.moveTo(x2, y2 - 14); g.lineTo(x2, y2 + 14); } g.stroke(); g.restore();
  if (k >= 1) text(g, str, (x1 + x2) / 2, y1 + 34, { size: 34, weight: 900, font: 'Nunito', color: col });
}

// ---- overlays
function placeTag(g, t, str, { at = 0.3 } = {}) { const k = ease.out(prog(t, at, at + 0.5)); if (k <= 0) return; text(g, str, 70, E.H - 70, { size: 34, weight: 900, font: 'Nunito', align: 'left', color: '#ffffff', alpha: k, spacing: 3, glow: 18, glowColor: 'rgba(0,0,0,.8)' }); }
function card(g, t, { at = 0.2, n = 200, unit = 'MILLION YEARS', src = '', pre = '≈ ' } = {}) {
  const k = ease.out(prog(t, at, at + 0.5)); if (k <= 0) return; const w = 900, h = 330, x = E.W / 2 - w / 2, y = E.H / 2 - h / 2 + (1 - k) * 30;
  const z = 1 + 0.05 * t; g.save(); g.translate(E.W / 2, E.H / 2); g.scale(z, z); g.translate(-E.W / 2, -E.H / 2);
  g.save(); g.globalAlpha *= k; g.fillStyle = 'rgba(18,20,26,.92)'; g.beginPath(); g.roundRect(x, y, w, h, 28); g.fill(); g.fillStyle = '#e86a2a'; g.fillRect(x, y + 30, 8, h - 60); g.restore();
  const v = Math.round(n * ease.out(prog(t, at + 0.2, at + 1.8)));
  text(g, `${pre}${v.toLocaleString('en-US')}`, E.W / 2, y + 140, { size: 150, weight: 900, font: 'Nunito', color: '#ffffff', alpha: k });
  text(g, unit, E.W / 2, y + 240, { size: 46, weight: 800, font: 'Nunito', color: '#ffb27a', alpha: k, spacing: 4 });
  if (src) text(g, src, E.W / 2, y + h - 22, { size: 22, weight: 700, font: 'Nunito', color: '#9aa0aa', alpha: k * 0.9 });
  g.restore();
}
const score = (g, t, a, b, o = {}) => scorePill(g, t, { left: 'FISHER', right: 'HUNTER', a, b, ...o });
// persistent survival counter, top right
function nights(g, t, n, { at = 0, bump = -1 } = {}) {
  const k = ease.out(prog(t, at, at + 0.3)); if (k <= 0) return; const x = E.W - 420, y = 60, p = bump >= 0 ? 1 + 0.35 * (1 - ease.out(prog(t, bump, bump + 0.5))) * (t >= bump ? 1 : 0) : 1;
  g.save(); g.globalAlpha *= k; g.fillStyle = 'rgba(38,38,44,.92)'; g.beginPath(); g.roundRect(x, y, 360, 76, 38); g.fill();
  text(g, 'NIGHTS SURVIVED', x + 30, y + 39, { size: 26, weight: 900, font: 'Nunito', color: '#f6f1e6', align: 'left' });
  g.save(); g.translate(x + 316, y + 39); g.scale(p, p); text(g, String(n), 0, 0, { size: 40, weight: 900, font: 'Nunito', color: '#8fdc7a' }); g.restore(); g.restore();
}
const dim = (g, a = 0.4) => { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, E.W, E.H); };

// =============== [2 · THE QUESTION] (from 27.0)
// a001 "Nothing on Earth has seen one of you alive in around 190 million years." — hatchling in the reeds, card counts up
shot('a001', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); s.d.position.set(0.1, 0, REED); s.d.rotation.y = 0.7; return s; },
  draw(s, t, i) { s.d.pose(i.globalT, 'Idle'); lit(s, s.d.position); cam(s, t, i, [0.55, 0.22, REED + 0.9], [0.1, 0.13, REED], { push: 0.25, side: 0.4, fov: 34 }); },
  overlay(g, t) { dim(g, 0.25 * ease.out(prog(t, 0.4, 1))); card(g, t, { at: 0.5, n: 190, unit: 'MILLION YEARS', src: 'Dilophosaurus: Early Jurassic, Kayenta Formation (Arizona)' }); },
});
// a002 "And tonight, you're here." — low angle behind the hatchling, the moon over the reeds
shot('a002', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); s.d.position.set(0.1, 0, REED); s.d.rotation.y = -2.85; return s; },
  draw(s, t, i) { s.d.pose(i.globalT, 'Idle'); lit(s, s.d.position, 0.8); const p = s.d.position; cam(s, t, i, [p.x + 0.22, 0.05, p.z + 0.6], [p.x - 0.15, 0.32, p.z - 1], { push: 0.12, side: 0.15, fov: 46 }); },
});
// a003 "So what if a Dilophosaurus was born today?" — the hatchling steps out of the reeds onto the mud; title
shot('a003', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); return s; },
  draw(s, t, i) { const z = REED + 0.3 + t * 0.18; s.d.position.set(0.1, 0, z); s.d.rotation.y = 0; s.d.pose(i.globalT, 'Walk'); lit(s, s.d.position);
    cam(s, t, i, [0.9, 0.35, z + 1.8 - t * 0.18], [0.1, 0.15, z], { push: 0.1, side: 0.5, fov: 36 }); },
  overlay(g, t) { bigLabel(g, t, 'WHAT IF A DILOPHOSAURUS', E.W / 2, 150, { at: 0.2, size: 84, sub: 'WAS BORN TODAY?' }); },
});
// a004 "Would it survive? How long would it last?" — the hatchling walks past camera along the bank
shot('a004', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); s.p = s.add(printSlab(0.42, 0.42, true, 0.8)); s.p.position.set(-0.6, 0.016, MUD); s.p.rotation.z = PI / 2; return s; },
  draw(s, t, i) { flow(s, i.globalT); const x = -1.1 + t * 0.2; s.d.position.set(x, 0, MUD + 0.3); s.d.rotation.y = PI / 2; s.d.pose(i.globalT, 'Walk'); lit(s, s.d.position);
    cam(s, t, i, [-0.2, 0.25, MUD + 1.5], [x, 0.14, MUD + 0.3], { push: 0.1, side: 0.2, fov: 34 }); },
});
// a005 "And if it did survive, what would happen next?" — wide from behind: tiny hatchling walks toward the cliffs
shot('a005', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); return s; },
  draw(s, t, i) { flow(s, i.globalT); const z = MUD - t * 0.18; s.d.position.set(0.3, 0, z); s.d.rotation.y = PI; s.d.pose(i.globalT, 'Walk'); lit(s, s.d.position, 0.9);
    cam(s, t, i, [0.9, 0.6, MUD + 1.6], [0.2, 0.3, MUD - 6], { push: 0.12, side: 0.6, fov: 40 }); },
});
// a006 "Right now, you'd fit in a shoebox." — board: hatchling beside a shoebox
shot('a006', {
  init(T) { const s = board(T); s.d = s.add(dilo(0.4)); s.d.position.set(-0.08, 0, 0.12); s.d.rotation.y = PI / 2;
    const kraft = M('#c49a6c'), box = new THREE.Group(); box.add(mesh(new THREE.BoxGeometry(0.42, 0.13, 0.22), kraft, 0, 0.065, 0), mesh(new THREE.BoxGeometry(0.44, 0.03, 0.24), M('#b5865a'), 0, 0.145, 0));
    box.position.set(0.05, 0, -0.22); s.add(box); return s; },
  draw(s, t, i) { s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [0.25, 0.42, 1.25], [0, 0.1, -0.05], { push: 0.2, side: 0.4, fov: 34 }); s.a = ss(s, V(-0.28, 0.02, 0.35)); s.b = ss(s, V(0.12, 0.02, 0.35)); },
  overlay(g, t, i, s) { const k = ease.out(prog(t, 0.8, 1.4)); if (k > 0) bracket(g, s, V(-0.28, 0.01, 0.24), V(0.12, 0.01, 0.24), '≈ 0.4 m', k); },
});
// a007 "One day, you'll be about seven metres long." — the hatchling grows to the adult, camera pulls back
shot('a007', {
  init(T) { const s = board(T); s.d = s.add(dilo(0.4)); s.d.rotation.y = PI / 2; s.d.position.set(0, 0, 1.2); return s; },
  draw(s, t, i) { const k = ease.inOut(prog(t, 0.3, 2.3)); s.L = lerp(0.4, 7, k); s.d.scale.setScalar(s.L); s.d.pose(i.globalT, 'Idle');
    const c = s.stage.camera; c.position.set(lerp(0.3, 0.4, k), lerp(0.4, 4.2, k), lerp(2.3, 10.5, k) + 1.2 - 1.2 * k); c.lookAt(0, lerp(0.12, 0.9, k), lerp(1.2, -0.2, k)); c.fov = 40; c.updateProjectionMatrix(); },
  overlay(g, t, i, s) { bigLabel(g, t, `≈ ${s.L.toFixed(1)} m`, E.W / 2, 140, { at: 0.2, size: 90, sub: 'OUR GUESS' }); },
});
// a008 "Longer than a minivan, nose to tail." — the size board: adult in front of the minivan, two brackets
shot('a008', {
  init(T) { return sizeBoard(T, 7); },
  draw(s, t, i) { s.d.pose(i.globalT, 'Idle'); cam(s, t, i, ...BOARD_CAM, { push: 0.08, side: 0.6, fov: 40 }); },
  overlay(g, t, i, s) { ageTag(g, t, { age: 'ADULT', size: '≈ 7 m long · our guess', fill: 1, at: 0.1 });
    bracket(g, s, V(-2.55, 2.3, -3), V(2.55, 2.3, -3), 'MINIVAN 5.1 m', ease.out(prog(t, 0.4, 1)), '#4a6a8a');
    bracket(g, s, V(-3.5, 0.02, 2.4), V(3.5, 0.02, 2.4), 'YOU ≈ 7 m', ease.out(prog(t, 1.0, 1.7))); },
});
// a009 "Remember the minivan. It's how we'll measure you." — the minivan alone, slow orbit
shot('a009', {
  init(T) { const s = board(T); s.van = s.add(minivan('#8a9aa8')); s.van.position.set(...VAN); s.van.rotation.y = PI / 2; return s; },
  draw(s, t, i) { const a = 0.5 + t * 0.07; s.stage.camera.position.set(Math.sin(a) * 8, 2.6, -1.4 + Math.cos(a) * 8); s.stage.camera.lookAt(0, 0.9, -1.4); },
  overlay(g, t) { nameTag(g, t, 'THE MINIVAN', 'about 5.1 m · our measuring stick', { at: 0.4 }); },
});
// a010 "And no, you don't have a frill." — close on the hatchling's head; red ✗ NO FRILL
shot('a010', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); s.d.position.set(0.1, 0, REED); s.d.rotation.y = 0.9; return s; },
  draw(s, t, i) { s.d.pose(i.globalT, 'Idle'); lit(s, s.d.position, 0.4); const h = head(s.d); cam(s, t, i, [h.x + 0.3, h.y + 0.05, h.z + 0.32], [h.x, h.y, h.z], { push: 0.2, side: 0.12, fov: 32 }); },
  overlay(g, t) { stampBox(g, t, '✗ NO FRILL', E.W * 0.7, E.H * 0.22, { at: 0.5 }); },
});
// a011 "You don't spit venom. That was a movie." — the hatchling hisses; red ✗ NO VENOM
shot('a011', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); s.d.position.set(0.1, 0, REED); s.d.rotation.y = 0.4; return s; },
  draw(s, t, i) { s.d.pose(t * 0.8 + 0.2, 'Bite'); lit(s, s.d.position, 0.4); const p = s.d.position; cam(s, t, i, [p.x + 0.35, 0.18, p.z + 0.75], [p.x + 0.05, 0.14, p.z + 0.1], { push: 0.15, side: -0.2, fov: 34 }); },
  overlay(g, t, i) { stampBox(g, t, '✗ NO VENOM', E.W * 0.28, E.H * 0.22, { at: 0.3, rot: 0.06 }); },
});
// a012 "The real you is bigger." — the adult walks across the board, low angle
shot('a012', {
  init(T) { const s = board(T); s.d = s.add(dilo(7)); return s; },
  draw(s, t, i) { const x = -2 + t * 1.3; s.d.position.set(x, 0, 0); s.d.rotation.y = PI / 2; s.d.pose(i.globalT, 'Walk', 0.45); cam(s, t, i, [x + 4.5, 0.5, 6.5], [x, 2.0, 0], { push: 0.08, side: 0.6, fov: 42 }); },
});
// a013 "And it has one mystery scientists still argue about." — two scientists over the fossil slab
shot('a013', {
  init(T) { const W = museum(T), s = { stage: W.st, add: W.add }; s.a = W.add(paleo(1.8)); s.a.position.set(-1.6, -0.4, 2.9); s.a.rotation.y = 2.2; s.b = W.add(paleo(1.72)); s.b.position.set(-0.3, -0.4, 2.95); s.b.rotation.y = -2.5;
    const k = new THREE.SpotLight('#ffd6a8', 16, 9, 0.6, 0.7, 1.2); k.position.set(-1, 3.4, 5.5); k.target.position.set(-0.9, 0.6, 2.9); W.add(k, k.target); return s; },
  draw(s, t, i) { const G = i.globalT; s.a.act(G, 'idle'); s.b.act(G + 2, 'idle'); s.a.rotation.y = 2.2 + Math.sin(t * 3) * 0.06; s.b.rotation.y = -2.5 + Math.sin(t * 2.4 + 1) * 0.08;
    cam(s, t, i, [-0.9, 1.25, 6.2], [-0.95, 0.85, 2.9], { push: 0.2, side: 0.8, fov: 36 }); },
});
// a014 "Did your kind live mostly on fish?" — an adult wades the river by day, trout at its legs
shot('a014', {
  init(T) { const s = world(T, 'day'); s.d = s.add(dilo(7)); s.d.position.set(0, -0.15, RIVER.z - 0.5); s.d.rotation.y = PI / 2 + 0.4;
    s.f = [0, 1, 2].map(k => { const f = s.add(creature('trout', { length: 0.8 })); return f; }); return s; },
  draw(s, t, i) { const G = i.globalT; flow(s, G); s.d.pose(G, 'Idle'); s.f.forEach((f, k) => { const a = G * 0.6 + k * 2.1; f.position.set(2.2 + Math.cos(a) * 1.2, 0.08, RIVER.z + 0.6 + Math.sin(a) * 0.9 - k * 0.4); f.rotation.y = -a; f.pose(G + k, 'Casual_Swim'); });
    cam(s, t, i, [8, 2.4, EDGE - 5], [0.5, 1.6, RIVER.z], { push: 0.12, side: 1.2, fov: 40 }); },
});
// a015 "Or did it hunt big animals?" — the adult stalks toward a ranch bull on the desert
shot('a015', {
  init(T) { const s = world(T, 'day'); s.d = s.add(dilo(7)); s.b = s.add(creature('bull', { length: 2.8, ground: true })); put(s.b, 8, -15, -1.2); return s; },
  draw(s, t, i) { const G = i.globalT, z = -7.5 - t * 0.4; s.d.position.set(-1 + t * 0.6, 0, z); s.d.rotation.y = 2.15; s.d.pose(G, 'Walk', 0.4); s.b.pose(G, 'Bull_game_Idle');
    cam(s, t, i, [-7, 1.6, -5], [3.5, 1.3, -12], { push: 0.15, side: 1, fov: 40 }); },
});
// a016 "Pick an answer now. Fisher, or hunter." — big score card over the hatchling
shot('a016', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); s.d.position.set(0.1, 0, REED); s.d.rotation.y = 0.6; return s; },
  draw(s, t, i) { s.d.pose(i.globalT, 'Idle'); lit(s, s.d.position); cam(s, t, i, [0.6, 0.25, REED + 1.1], [0.1, 0.13, REED], { push: 0.25, side: 0.4, fov: 36 }); },
  overlay(g, t) { dim(g, 0.35); score(g, t, 0, 0, { big: true, at: 0.2 }); },
});
// a017 "The evidence will push the needle as you grow." — hatchling walks, the pill rides top centre
shot('a017', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); return s; },
  draw(s, t, i) { flow(s, i.globalT); const x = 0.5 - t * 0.18; s.d.position.set(x, 0, MUD + 0.6); s.d.rotation.y = -PI / 2; s.d.pose(i.globalT, 'Walk'); lit(s, s.d.position);
    cam(s, t, i, [x - 1.4, 0.3, MUD + 1.7], [x, 0.15, MUD + 0.6], { push: 0.1, side: 0.3, fov: 36 }); },
  overlay(g, t) { score(g, t, 0, 0, { at: 0 }); },
});
// a018 "But first, you have to get through tonight." — wide night: the hatchling alone at the river
shot('a018', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); s.d.position.set(0, 0, EDGE - 0.4); s.d.rotation.y = PI / 2; return s; },
  draw(s, t, i) { flow(s, i.globalT); s.d.pose(i.globalT, 'Idle'); lit(s, s.d.position, 0.7); cam(s, t, i, [-1.5, 1.4, EDGE - 5], [0.5, 0.2, EDGE + 1], { push: 0.25, side: 1.2, fov: 40 }); },
});

// =============== [3 · FIRST NIGHT]
// water fx: droplets thrown up and a spreading ring on the surface
function splash(add, n = 22, sc = 1) {
  const R = rng(4), m = new THREE.MeshBasicMaterial({ color: '#dfe8f4', transparent: true, opacity: 0.85 }), P = [];
  for (let k = 0; k < n; k++) { const o = add(new THREE.Mesh(new THREE.SphereGeometry(0.012 * sc, 6, 4), m)); o.v = [(R() - 0.5) * 1.4 * sc, (0.8 + R() * 1.4) * sc, (R() - 0.5) * 1.4 * sc]; P.push(o); }
  const ring = add(new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: '#cfe0f0', transparent: true, side: THREE.DoubleSide, depthWrite: false }))); ring.rotation.x = -PI / 2;
  return (x, z, t) => { P.forEach(o => { o.visible = t > 0 && t < 0.9; o.position.set(x + o.v[0] * t, 0.12 + o.v[1] * t - 4.9 * t * t, z + o.v[2] * t); });
    ring.visible = t > 0; const r = 0.05 + Math.max(0, t) * 0.35 * sc; ring.scale.setScalar(r); ring.position.set(x, 0.125, z); ring.material.opacity = 0.6 * clamp(1 - t / 2.2); };
}
// the rock crack by the bank: opening faces +z at CR, the gap runs back toward -z
const CR = { x: 3.5, z: -0.6 };
function crack(add, { inner = true } = {}) {
  const rk = M('#8a4a32', { flatShading: true }), D = (r, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0) => { const o = add(mesh(new THREE.DodecahedronGeometry(r, 0), rk, x, y, z)); o.scale.set(sx, sy, sz); o.rotation.y = ry; return o; };
  D(0.62, CR.x - 0.72, 0.42, CR.z - 0.55, 1, 1, 1.4, 0.3); D(0.62, CR.x + 0.72, 0.42, CR.z - 0.55, 1, 1, 1.4, -0.2); D(0.75, CR.x, 0.98, CR.z - 0.6, 1.2, 0.45, 1.3, 0.5); D(0.5, CR.x, 0.35, CR.z - 1.75, 1.4, 1, 1, 0.1);
  D(0.35, CR.x - 1.5, 0.22, CR.z + 0.1, 1, 0.8, 1, 1); D(0.28, CR.x + 1.4, 0.18, CR.z + 0.3, 1, 0.7, 1, 2);
  if (inner) { const l = new THREE.PointLight('#8fa6d8', 1.2, 1.6); l.position.set(CR.x, 0.45, CR.z - 0.35); add(l); }
}
// a coyote foreleg reaching into the crack
function paw(add) {
  const g = new THREE.Group(), fur = M('#9a7a58'), dk = M('#1c1612');
  const leg = mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.45, 8), fur); leg.rotation.x = PI / 2; leg.position.z = 0.22; g.add(leg);
  const pd = mesh(new THREE.SphereGeometry(0.045, 10, 8), fur); pd.scale.set(1, 0.6, 1.2); g.add(pd);
  for (let k = 0; k < 4; k++) { const c = mesh(new THREE.ConeGeometry(0.008, 0.04, 5), dk, -0.03 + k * 0.02, -0.01, -0.055); c.rotation.x = -PI / 2 - 0.4; g.add(c); }
  add(g); return g;
}
const coyote = () => creature('coyote', { length: 1.2, ground: true });
const inside = (s, t, i, o = {}) => cam(s, t, i, [CR.x + 0.06, 0.13, CR.z - 1.02], [CR.x, 0.1, CR.z + 0.3], { push: 0.15, side: 0.06, fov: 50, ...o });

// a019 "It's nine o'clock. The desert is cooling fast." — wide night, the hatchling on the mud flat
shot('a019', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); s.d.position.set(-1, 0, MUD); s.d.rotation.y = 0.8; return s; },
  draw(s, t, i) { flow(s, i.globalT); s.d.pose(i.globalT, 'Idle'); lit(s, s.d.position, 0.7); cam(s, t, i, [-4, 1.3, MUD - 4], [0, 0.3, EDGE + 1], { push: 0.2, side: 1.2, fov: 42 }); },
  overlay(g, t) { placeTag(g, t, '9:00 PM'); },
});
// a020 "You haven't eaten. Ever." — close, breathing
shot('a020', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); s.d.position.set(-1, 0, MUD); s.d.rotation.y = 1.2; return s; },
  draw(s, t, i) { s.d.pose(i.globalT, 'Idle'); s.d.scale.set(0.4, 0.4 * (1 + Math.sin(t * 5) * 0.015), 0.4); lit(s, s.d.position, 0.4); const h = head(s.d); cam(s, t, i, [h.x + 0.45, h.y + 0.02, h.z + 0.25], [h.x - 0.1, h.y - 0.04, h.z], { push: 0.2, side: 0.15, fov: 34 }); },
});
// a021 "You can smell water." — the snout lifts, nostrils to the river
shot('a021', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); s.d.position.set(-1, 0, MUD); s.d.rotation.y = 0.2; return s; },
  draw(s, t, i) { s.d.rotation.x = -0.12 * ease.inOut(prog(t, 0.2, 0.9)); s.d.pose(i.globalT, 'Idle'); lit(s, s.d.position, 0.4); const h = head(s.d);
    cam(s, t, i, [h.x - 0.4, h.y + 0.02, h.z + 0.15], [h.x + 0.05, h.y + 0.04, h.z + 0.1], { push: 0.2, side: -0.1, fov: 32 }); },
});
// a022 "The Virgin River runs right past town." — wide river, name tag
shot('a022', {
  init(T) { return world(T, 'night', { light: false }); },
  draw(s, t, i) { flow(s, i.globalT); cam(s, t, i, [-12, 3.5, EDGE - 3], [6, 0, RIVER.z + 1], { push: 0.1, side: 2, fov: 46 }); },
  overlay(g, t) { nameTag(g, t, 'VIRGIN RIVER', 'runs right past St. George', { at: 0.3 }); },
});
// a023 "Fish flick in the shallows." — trout backs at the surface
shot('a023', {
  init(T) { const s = world(T, 'night', { light: false }); s.f = [0, 1, 2, 3].map(() => s.add(creature('trout', { length: 0.6 }))); const l = new THREE.PointLight('#a8bce8', 4, 4); l.position.set(0.5, 1.2, EDGE + 1); s.add(l); return s; },
  draw(s, t, i) { const G = i.globalT; flow(s, G); s.f.forEach((f, k) => { const a = G * 0.5 + k * 1.6; f.position.set(-0.6 + k * 0.5 + Math.sin(a) * 0.3, 0.07, EDGE + 0.7 + k * 0.25 + Math.cos(a) * 0.15); f.rotation.y = PI / 2 + Math.cos(a) * 0.5; f.pose(G + k, 'Casual_Swim'); });
    cam(s, t, i, [0.3, 0.45, EDGE - 0.6], [0.2, 0.08, EDGE + 1.0], { push: 0.2, side: 0.4, fov: 40 }); },
});
// a024 "You wade in." — the hatchling walks into the water
shot('a024', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); s.sp = splash(s.add, 8, 0.5); return s; },
  draw(s, t, i) { flow(s, i.globalT); const z = EDGE - 0.4 + t * 0.2; s.d.position.set(0, -Math.max(0, z - EDGE) * 0.2, z); s.d.rotation.y = 0; s.d.pose(i.globalT, 'Walk'); lit(s, s.d.position, 0.5); s.sp(0, EDGE + 0.05, t - 0.5);
    cam(s, t, i, [0.7, 0.2, EDGE + 0.9], [0, 0.1, EDGE - 0.1], { push: 0.15, side: 0.2, fov: 36 }); },
});
// a025 "You lunge." — snap at a trout, splash
shot('a025', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); s.d.rotation.y = 0.3; s.f = s.add(creature('trout', { length: 0.4 })); s.sp = splash(s.add, 22, 0.8); return s; },
  draw(s, t, i) { const G = i.globalT; flow(s, G); const k = ease.out(prog(t, 0.05, 0.4)); s.d.position.set(0.05 * k, -0.04, EDGE + 0.1 + 0.2 * k); s.d.rotation.x = 0.35 * k; s.d.pose(0.3 + t * 1.2, 'Bite'); lit(s, s.d.position, 0.5);
    s.f.position.set(0.15 + t * 0.6, 0.06, EDGE + 0.55 + t * 0.4); s.f.rotation.y = 0.9; s.f.pose(G, 'Surge_Swim'); s.sp(0.1, EDGE + 0.45, t - 0.3);
    cam(s, t, i, [0.75, 0.22, EDGE + 0.6], [0.05, 0.1, EDGE + 0.35], { push: 0.1, side: 0.1, fov: 38, shake: 0.006 }); },
});
// a026 "You miss." — the trout darts off, the jaws close on water
shot('a026', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); s.d.rotation.y = 0.3; s.d.rotation.x = 0.35; s.f = s.add(creature('trout', { length: 0.4 })); s.sp = splash(s.add, 10, 0.5); return s; },
  draw(s, t, i) { const G = i.globalT; flow(s, G); s.d.position.set(0.05, -0.05, EDGE + 0.3); s.d.pose(1.0, 'Bite'); lit(s, s.d.position, 0.5);
    s.f.position.set(0.5 + t * 1.6, 0.06, EDGE + 0.75 + t * 0.8); s.f.rotation.y = 1.1; s.f.pose(G, 'Surge_Swim'); s.sp(0.5 + t * 1.6, EDGE + 0.75 + t * 0.8, t * 0.4);
    cam(s, t, i, [-0.3, 0.3, EDGE + 1.4], [0.35, 0.05, EDGE + 0.6], { push: 0.1, side: 0.2, fov: 40 }); },
});
// a027 "You go under." — the hatchling sinks, rings spread
shot('a027', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); s.d.rotation.y = 0.3; s.sp = splash(s.add, 14, 0.6); return s; },
  draw(s, t, i) { flow(s, i.globalT); s.d.position.set(0.05, -0.05 - 0.4 * ease.in(prog(t, 0.1, 0.8)), EDGE + 0.4); s.d.rotation.x = 0.35 + 0.3 * prog(t, 0, 0.8); s.d.pose(i.globalT, 'Swim'); lit(s, V(0.05, 0, EDGE + 0.4), 0.5); s.sp(0.05, EDGE + 0.45, t - 0.15);
    cam(s, t, i, [0.6, 0.35, EDGE - 0.3], [0.05, 0.05, EDGE + 0.45], { push: 0.15, side: 0.2, fov: 38 }); },
});
// a028 "You crawl out soaked, shaking, and still hungry." — on the mud, shivering, drips
shot('a028', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); s.dr = [0, 1, 2, 3, 4, 5].map(() => s.add(mesh(new THREE.SphereGeometry(0.006, 6, 4), new THREE.MeshBasicMaterial({ color: '#cfe0f4' })))); return s; },
  draw(s, t, i) { flow(s, i.globalT); const z = EDGE + 0.1 - Math.min(t, 1.6) * 0.18, sh = t > 1.7 ? Math.sin(t * 40) * 0.12 * Math.max(0, 1 - (t - 1.7) / 1.4) : 0; s.d.position.set(0, -Math.max(0, z - EDGE) * 0.3, z); s.d.rotation.set(0, PI + sh, sh * 0.5); s.d.pose(i.globalT, t < 1.7 ? 'Walk' : 'Idle'); lit(s, s.d.position, 0.5);
    s.dr.forEach((o, k) => { const u = (t * 1.4 + k / 6) % 1; o.position.set(s.d.position.x - 0.05 + k * 0.02, 0.18 * (1 - u * u), s.d.position.z - 0.05 + (k % 3) * 0.04); });
    cam(s, t, i, [0.35, 0.18, EDGE - 0.9], [0, 0.12, EDGE - 0.1], { push: 0.15, side: 0.25, fov: 36 }); },
});
// a029 "Fishing: zero." — big score card
shot('a029', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); s.d.position.set(0, 0, EDGE - 0.5); s.d.rotation.y = 2.6; return s; },
  draw(s, t, i) { flow(s, i.globalT); s.d.pose(i.globalT, 'Idle'); lit(s, s.d.position, 0.5); cam(s, t, i, [0.6, 0.3, EDGE - 1.6], [0, 0.12, EDGE - 0.5], { push: 0.2, side: 0.3, fov: 38 }); },
  overlay(g, t) { dim(g, 0.35); score(g, t, 0, 0, { big: true, at: 0.1 }); },
});
// a030 "Eleven forty." — wide, the bank dark
shot('a030', {
  init(T) { const s = world(T, 'night', { light: false }); crack(s.add, { inner: false }); return s; },
  draw(s, t, i) { flow(s, i.globalT); cam(s, t, i, [-6, 1.8, EDGE + 0.8], [6, 0.8, -8], { push: 0.1, side: 1.4, fov: 44 }); },
  overlay(g, t) { placeTag(g, t, '11:40 PM'); },
});
// a031 "Somewhere up the bank, something yips." — a coyote on the rise above the bank
shot('a031', {
  init(T) { const s = world(T, 'night', { light: false }); s.c = s.add(coyote()); put(s.c, -2, -16, 0.6); const l = new THREE.PointLight('#8ea4dc', 8, 8); l.position.set(-1, gy(-2, -16) + 2.5, -13); s.add(l); return s; },
  draw(s, t, i) { s.c.pose(i.globalT, 'Idle'); cam(s, t, i, [0.5, 0.3, -6], [-2, gy(-2, -16) + 0.6, -16], { push: 0.25, side: 0.6, fov: 34 }); },
});
// a032 "Then something answers." — a second coyote across the rise
shot('a032', {
  init(T) { const s = world(T, 'night', { light: false }); s.c = s.add(coyote()); put(s.c, 6, -18, -1.0); const l = new THREE.PointLight('#8ea4dc', 8, 8); l.position.set(5, gy(6, -18) + 2.5, -15); s.add(l); return s; },
  draw(s, t, i) { s.c.pose(i.globalT + 3, 'Idle'); cam(s, t, i, [2, 0.4, -7], [6, gy(6, -18) + 0.6, -18], { push: 0.25, side: -0.6, fov: 32 }); },
});
// a033 "Coyotes. Three of them." — three trot along the rise; name tag
shot('a033', {
  init(T) { const s = world(T, 'night', { light: false }); s.c = [0, 1, 2].map(() => s.add(coyote())); const l = new THREE.PointLight('#8ea4dc', 10, 12); l.position.set(0, 3, -12); s.add(l); return s; },
  draw(s, t, i) { s.c.forEach((c, k) => { const x = -4 + t * 1.3 - k * 1.6; put(c, x, -15 - k * 0.4, PI / 2); c.pose(i.globalT + k * 0.3, 'Walk'); }); cam(s, t, i, [0, 0.8, -7], [-1.5 + t * 0.6, gy(0, -15) + 0.4, -15], { push: 0.15, side: 0.4, fov: 38 }); },
  overlay(g, t) { nameTag(g, t, 'COYOTE', 'Canis latrans · ×3', { at: 0.4 }); },
});
// a034 "You're the size of a chicken." — the hatchling, small, ears up, the rise behind
shot('a034', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); s.d.position.set(0.5, 0, MUD - 1); s.d.rotation.y = PI * 0.9; s.c = s.add(coyote()); put(s.c, 0, -15, 0.2); return s; },
  draw(s, t, i) { s.d.pose(i.globalT, 'Idle'); s.c.pose(i.globalT, 'Idle'); lit(s, s.d.position, 0.5); cam(s, t, i, [0.9, 0.25, MUD + 0.2], [0.3, 0.3, MUD - 4], { push: 0.15, side: 0.4, fov: 40 }); },
});
// a035 "To them, that's dinner." — over a coyote's shoulder down at the hatchling
shot('a035', {
  init(T) { const s = world(T, 'night'); s.c = s.add(coyote()); put(s.c, 0.6, -5, 0.15); s.d = s.add(dilo(0.4)); s.d.position.set(1.1, 0, -1); s.d.rotation.y = PI; return s; },
  draw(s, t, i) { s.c.pose(i.globalT, 'Stalk'); s.d.pose(i.globalT, 'Idle'); lit(s, s.d.position, 0.6); cam(s, t, i, [0.1, 0.95, -6.4], [1.1, 0.1, -1], { push: 0.2, side: 0.4, fov: 36 }); },
});
// a036 "They've caught your scent." — close on a coyote, nose working
shot('a036', {
  init(T) { const s = world(T, 'night'); s.c = s.add(coyote()); put(s.c, 0, -8, 0.3); return s; },
  draw(s, t, i) { s.c.pose(i.globalT, 'Stalk'); s.c.rotation.y = 0.3 + Math.sin(t * 4) * 0.08; const h = boneAt(s.c, /^Head/); lit(s, h, 0.3);
    cam(s, t, i, [h.x + 0.6, h.y + 0.05, h.z + 0.9], [h.x, h.y, h.z], { push: 0.2, side: 0.2, fov: 34 }); },
});
// a037 "They're coming down the bank." — three coyotes run toward camera
shot('a037', {
  init(T) { const s = world(T, 'night', { light: false }); s.c = [0, 1, 2].map(() => s.add(coyote())); const l = new THREE.PointLight('#8ea4dc', 10, 12); l.position.set(0, 3, -6); s.add(l); return s; },
  draw(s, t, i) { s.c.forEach((c, k) => { const z = -13 + t * 4.5 - k * 1.3; put(c, -1 + k * 1.1, z, 0.1 * (k - 1)); c.pose(i.globalT + k * 0.2, 'Run'); }); cam(s, t, i, [0.6, 0.35, -2], [0, 0.6, -10], { push: 0.1, side: 0.5, fov: 40, shake: 0.01 }); },
});
// a038 "You run." — the hatchling sprints along the mud, camera tracking
shot('a038', {
  init(T) { const s = world(T, 'night'); s.d = s.add(dilo(0.4)); return s; },
  draw(s, t, i) { flow(s, i.globalT); const x = 0.5 + t * 1.1; s.d.position.set(x, 0, MUD - 0.3); s.d.rotation.y = PI / 2; s.d.pose(i.globalT, 'Run'); lit(s, s.d.position, 0.5);
    cam(s, t, i, [x + 0.2, 0.22, MUD + 0.7], [x + 0.1, 0.13, MUD - 0.3], { push: 0, side: 0.1, fov: 40, shake: 0.008 }); },
});
// a039 "Rocks. A gap. You squeeze inside." — the crack in the boulders, the hatchling darts in
shot('a039', {
  init(T) { const s = world(T, 'night'); crack(s.add, { inner: false }); s.d = s.add(dilo(0.4)); return s; },
  draw(s, t, i) { const k = ease.inOut(prog(t, 0.6, 1.8)); s.d.position.set(CR.x + 0.4 * (1 - k), 0, lerp(CR.z + 0.9, CR.z - 0.5, k)); s.d.rotation.y = PI - 0.4 * (1 - k); s.d.pose(i.globalT, 'Run'); lit(s, V(CR.x, 0, CR.z + 0.6), 0.8);
    cam(s, t, i, [CR.x + 1.6, 0.6, CR.z + 2.4], [CR.x, 0.35, CR.z - 0.2], { push: 0.2, side: 0.4, fov: 40 }); },
});
// a040 "A paw reaches in." — inside the crack: the hatchling faces us, a paw comes in behind it
shot('a040', {
  init(T) { const s = world(T, 'night', { light: false }); crack(s.add); s.d = s.add(dilo(0.4)); s.d.position.set(CR.x, 0, CR.z - 0.52); s.d.rotation.y = PI; s.p = paw(s.add); return s; },
  draw(s, t, i) { s.d.pose(i.globalT, 'Idle'); const k = ease.inOut(prog(t, 0.2, 1.5)); s.p.position.set(CR.x + 0.13, 0.2 - 0.06 * k, CR.z + 0.45 - 0.55 * k); s.p.rotation.y = Math.sin(t * 3) * 0.2; inside(s, t, i); },
});
// a041 "Claws scrape stone, an inch from your face." — the claws sweep past the hatchling's head
shot('a041', {
  init(T) { const s = world(T, 'night', { light: false }); crack(s.add); s.d = s.add(dilo(0.4)); s.d.position.set(CR.x - 0.03, 0, CR.z - 0.55); s.d.rotation.y = PI + 0.25; s.p = paw(s.add); return s; },
  draw(s, t, i) { s.d.pose(i.globalT, 'Idle'); const h = head(s.d), sw = Math.sin(t * 3.2); s.p.position.set(CR.x + 0.1 + sw * 0.04, h.y + 0.02, h.z + 0.07 + Math.max(0, sw) * 0.02); s.p.rotation.y = sw * 0.35;
    cam(s, t, i, [h.x + 0.05, h.y + 0.02, h.z - 0.32], [h.x + 0.03, h.y, h.z + 0.1], { push: 0.1, side: 0.04, fov: 46, shake: 0.002 }); },
});
// a042 "Then a snout. Teeth." — the coyote's head pushes into the opening
shot('a042', {
  init(T) { const s = world(T, 'night', { light: false }); crack(s.add); s.d = s.add(dilo(0.4)); s.d.position.set(CR.x, 0, CR.z - 0.55); s.d.rotation.y = PI; s.c = s.add(coyote()); s.c.rotation.y = PI;
    const l = new THREE.PointLight('#8fa6d8', 1.5, 1.5); l.position.set(CR.x, 0.4, CR.z + 0.2); s.add(l); return s; },
  draw(s, t, i) { s.d.pose(i.globalT, 'Idle'); s.c.position.set(CR.x + 0.02, 0, CR.z + 0.95 - 0.3 * ease.out(prog(t, 0, 1))); s.c.pose(i.globalT, 'Stalk'); inside(s, t, i, { push: 0.25 }); },
});
// a043 "It grabs your tail and pulls." — jerked back toward the opening
shot('a043', {
  init(T) { const s = world(T, 'night', { light: false }); crack(s.add); s.d = s.add(dilo(0.4)); s.d.rotation.y = PI; s.c = s.add(coyote()); s.c.rotation.y = PI; s.c.position.set(CR.x + 0.02, 0, CR.z + 0.62);
    const l = new THREE.PointLight('#8fa6d8', 1.5, 1.5); l.position.set(CR.x, 0.4, CR.z + 0.2); s.add(l); return s; },
  draw(s, t, i) { const j = Math.max(0, Math.sin(t * 7)) * 0.05 + prog(t, 0, 2) * 0.1; s.d.position.set(CR.x, 0, CR.z - 0.55 + j); s.d.pose(i.globalT * 2, 'Run'); s.c.position.z = CR.z + 0.62 + j; s.c.pose(i.globalT, 'Stalk'); inside(s, t, i, { shake: 0.004 }); },
});
// a044 "You hook your claws into the rock and hold." — low on the hatchling straining forward
shot('a044', {
  init(T) { const s = world(T, 'night', { light: false }); crack(s.add); s.d = s.add(dilo(0.4)); s.d.position.set(CR.x, 0, CR.z - 0.42); s.d.rotation.y = PI; s.d.rotation.x = 0.25; return s; },
  draw(s, t, i) { s.d.pose(0.4, 'Run'); s.d.position.z = CR.z - 0.42 + Math.sin(t * 9) * 0.006; const h = boneAt(s.d, /^handL/);
    cam(s, t, i, [h.x - 0.2, 0.06, h.z - 0.22], [h.x, h.y - 0.02, h.z], { push: 0.15, side: 0.06, fov: 42 }); },
});
// a045 "Three working fingers on each hand, each with a curved claw." — the hand, tagged
shot('a045', {
  init(T) { const s = world(T, 'night', { light: false }); crack(s.add); s.d = s.add(dilo(0.4)); s.d.position.set(CR.x, 0, CR.z - 0.42); s.d.rotation.y = PI; s.d.rotation.x = 0.25; return s; },
  draw(s, t, i) { s.d.pose(0.4, 'Run'); s.d.position.z = CR.z - 0.42 + Math.sin(t * 9) * 0.004; const h = boneAt(s.d, /^handL/); s.h = ss(s, h);
    cam(s, t, i, [h.x - 0.14, h.y + 0.02, h.z - 0.16], [h.x, h.y - 0.01, h.z], { push: 0.15, side: 0.04, fov: 40 }); },
  overlay(g, t, i, s) { leaderTag(g, t, s.h, [s.h[0] + 360, s.h[1] - 260], '3 CURVED CLAWS', 0.6); },
});
// a046 "Ten seconds. Twenty." — live counter over the straining hatchling
shot('a046', {
  init(T) { const s = world(T, 'night', { light: false }); crack(s.add); s.d = s.add(dilo(0.4)); s.d.position.set(CR.x, 0, CR.z - 0.5); s.d.rotation.y = PI; return s; },
  draw(s, t, i) { s.d.pose(i.globalT * 2.5, 'Run'); s.d.position.z = CR.z - 0.5 + Math.sin(t * 11) * 0.008; s.tw = wT(i, /Twenty/i, 1.1); inside(s, t, i, { shake: 0.003 }); },
  overlay(g, t, i, s) { const v = t < s.tw ? 10 + 10 * t / s.tw : 20 + (t - s.tw) * 1.2;
    text(g, `0:${String(Math.floor(v)).padStart(2, '0')}`, E.W / 2, 150, { size: 110, weight: 900, font: 'DejaVu Sans Mono', color: '#ffffff', glow: 20, glowColor: 'rgba(0,0,0,.8)' });
    text(g, 'HOLDING ON', E.W / 2, 235, { size: 32, weight: 900, font: 'Nunito', color: '#ffb27a', spacing: 4 }); },
});
// a047 "Your grip starts to slip." — slides back toward the opening
shot('a047', {
  init(T) { const s = world(T, 'night', { light: false }); crack(s.add); s.d = s.add(dilo(0.4)); s.d.rotation.y = PI; s.d.rotation.x = 0.2; return s; },
  draw(s, t, i) { const z = CR.z - 0.5 + 0.14 * ease.in(prog(t, 0.2, 1.9)); s.d.position.set(CR.x, 0, z); s.d.pose(0.4 + t * 0.3, 'Run'); const h = boneAt(s.d, /^handL/);
    cam(s, t, i, [h.x - 0.25, 0.1, h.z - 0.3], [h.x, h.y, h.z], { push: 0.1, side: 0.05, fov: 44, shake: 0.002 }); },
});
// a048 "Then the ground shakes." — pebbles jump inside the crack
shot('a048', {
  init(T) { const s = world(T, 'night', { light: false }); crack(s.add); s.d = s.add(dilo(0.4)); s.d.position.set(CR.x, 0, CR.z - 0.42); s.d.rotation.y = PI;
    const R = rng(2); s.pb = [...Array(14)].map(() => { const o = s.add(mesh(new THREE.DodecahedronGeometry(0.012 + R() * 0.012, 0), M('#7a4a34'))); o.b = [CR.x - 0.18 + R() * 0.36, CR.z - 0.9 + R() * 0.7, R() * 6]; return o; }); return s; },
  draw(s, t, i) { s.d.pose(i.globalT, 'Idle'); s.pb.forEach(o => { const b = Math.abs(Math.sin(t * 13 + o.b[2])) * 0.03 * prog(t, 0.2, 0.6); o.position.set(o.b[0], 0.012 + b, o.b[1]); o.rotation.x = t * 5 + o.b[2]; }); inside(s, t, i, { shake: 0.012 * prog(t, 0.2, 0.6) }); },
});
// a049 "A ranch bull comes down to drink." — the bull walks down the bank past the rocks
shot('a049', {
  init(T) { const s = world(T, 'night', { light: false }); crack(s.add, { inner: false }); s.b = s.add(creature('bull', { length: 2.8, ground: true })); const l = new THREE.PointLight('#9fb2e4', 14, 12); l.position.set(-1, 4, 0); s.add(l); return s; },
  draw(s, t, i) { flow(s, i.globalT); const z = -6 + t * 1.3; put(s.b, 0, z, 0); s.b.pose(i.globalT, 'Bull_game_walk'); cam(s, t, i, [5.5, 0.4, 2.6], [0.5, 1.0, z - 0.5], { push: 0.1, side: 0.6, fov: 40, shake: 0.004 }); },
  overlay(g, t) { nameTag(g, t, 'RANCH BULL', 'about 700 kg', { at: 0.5 }); },
});
// a050 "He doesn't care about you. He just wants the river." — the bull at the water's edge
shot('a050', {
  init(T) { const s = world(T, 'night', { light: false }); s.b = s.add(creature('bull', { length: 2.8, ground: true })); s.b.position.set(0, 0, EDGE - 1.3); s.b.rotation.x = 0.08; const l = new THREE.PointLight('#9fb2e4', 12, 10); l.position.set(-2, 3, EDGE - 2); s.add(l); return s; },
  draw(s, t, i) { flow(s, i.globalT); s.b.pose(i.globalT, 'Bull_game_Idle'); cam(s, t, i, [-3.2, 0.7, EDGE - 2.4], [0, 0.8, EDGE - 0.6], { push: 0.2, side: 0.6, fov: 40 }); },
});
// a051 "But coyotes don't argue with a bull." — the coyotes back off, the bull large in front
shot('a051', {
  init(T) { const s = world(T, 'night', { light: false }); crack(s.add, { inner: false }); s.b = s.add(creature('bull', { length: 2.8, ground: true })); s.b.position.set(CR.x - 2.2, 0, CR.z + 2.2); s.b.rotation.y = 0.9;
    s.c = [0, 1, 2].map(() => s.add(coyote())); const l = new THREE.PointLight('#9fb2e4', 12, 12); l.position.set(CR.x, 3, CR.z + 2); s.add(l); return s; },
  draw(s, t, i) { s.b.pose(i.globalT, 'Bull_game_Idle'); s.c.forEach((c, k) => { c.position.set(CR.x + 0.8 + k * 0.7, 0, CR.z + 1.0 + k * 0.5 + t * 0.25); c.rotation.y = -2.2; c.pose(i.globalT + k, 'Stalk'); });
    cam(s, t, i, [CR.x - 4.5, 1.0, CR.z + 5], [CR.x + 0.3, 0.6, CR.z + 1.2], { push: 0.12, side: 0.6, fov: 40 }); },
});
// a052 "They're gone." — the coyotes run off up the bank
shot('a052', {
  init(T) { const s = world(T, 'night', { light: false }); crack(s.add, { inner: false }); s.c = [0, 1, 2].map(() => s.add(coyote())); const l = new THREE.PointLight('#9fb2e4', 10, 14); l.position.set(CR.x, 3, -4); s.add(l); return s; },
  draw(s, t, i) { s.c.forEach((c, k) => { put(c, CR.x + 1.2 + k * 0.8, CR.z - 1.5 - t * 5 - k * 0.8, PI + 0.2); c.pose(i.globalT + k * 0.3, 'Run'); }); cam(s, t, i, [CR.x + 0.5, 0.9, CR.z + 3], [CR.x + 1.5, 0.5, CR.z - 6], { push: 0.1, side: 0.3, fov: 40 }); },
});
// a053 "You stay in that crack until sunrise." — dawn: the hatchling's head pokes out of the gap
shot('a053', {
  init(T) { const s = world(T, 'dusk'); crack(s.add, { inner: false }); s.d = s.add(dilo(0.4)); s.d.rotation.y = 0.2; return s; },
  draw(s, t, i) { flow(s, i.globalT); s.d.position.set(CR.x, 0, CR.z - 0.45 + 0.3 * ease.inOut(prog(t, 0.6, 2.4))); s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [CR.x + 0.6, 0.3, CR.z + 1.6], [CR.x, 0.18, CR.z - 0.1], { push: 0.2, side: 0.3, fov: 38 }); },
});
// a054 "Night one: survived." — sunrise over the river, green stamp, the nights counter starts
shot('a054', {
  init(T) { const s = world(T, 'dusk'); crack(s.add, { inner: false }); s.d = s.add(dilo(0.4)); s.d.position.set(CR.x - 0.3, 0, CR.z + 0.6); s.d.rotation.y = 0.6; return s; },
  draw(s, t, i) { flow(s, i.globalT); s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [CR.x - 2.2, 0.5, CR.z + 2.6], [CR.x, 0.25, CR.z + 0.2], { push: 0.15, side: 0.5, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, '✓ NIGHT 1 · SURVIVED', E.W / 2, E.H * 0.3, { at: 0.15, color: '#2f9e44', size: 64 }); nights(g, t, 1, { at: 0.6, bump: 0.6 }); },
});
// a055 "Only about three thousand more to go." — card over the morning river, counter stays
shot('a055', {
  init(T) { const s = world(T, 'dusk'); s.d = s.add(dilo(0.4)); s.d.position.set(1, 0, MUD); s.d.rotation.y = PI / 2; return s; },
  draw(s, t, i) { flow(s, i.globalT); const x = 1 + t * 0.18; s.d.position.x = x; s.d.pose(i.globalT, 'Walk'); cam(s, t, i, [x - 3, 1.2, MUD + 3], [x + 3, 0.3, MUD - 1], { push: 0.1, side: 0.8, fov: 42 }); },
  overlay(g, t) { dim(g, 0.2); card(g, t, { at: 0.2, n: 3000, unit: 'MORE NIGHTS TO GO', src: 'Rough guess: about 8 years to full size' }); nights(g, t, 1); },
});
