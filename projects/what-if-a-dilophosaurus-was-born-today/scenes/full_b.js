// Agent B: shots b001-b098 (243.56-441.4 s): the jaws, age three + stand-off, the sitting print, age five, the flood, age eight + rematch.
import * as THREE from 'three';
import { registerShot, E, ease, prog, clamp, lerp, text, rng } from '/engine/core.js';
import { canvasTex } from '/engine/three-kit.js';
import { nameTag, leaderTag, ageTag, scorePill, stampBox, bigLabel, camFrame } from '/engine/hud2d.js';
import { creature } from '/project/scenes/models.js';
import { ruby, paleo } from '/project/scenes/people.js';
import { stgeorge, museum, printSlab, minivan, RIVER } from '/project/scenes/stgeorge.js';
import { V, cam, toScreen, boneAt, studio } from '/project/scenes/sets.js';

const shot = (id, def) => registerShot(id, { kind: '3d', ...def });
const wT = (i, re, d = 0.5) => { const st = i.shot.start, w = (E.words || []).find(w => w.start >= st - 0.05 && w.start < i.shot.end && re.test(w.word)); return w ? w.start - st : d; };
const MUD = RIVER.z - RIVER.w / 2 - 2;
const PI = Math.PI;
const dilo = (L, o = {}) => creature('dilo', { length: L, ground: true, ...o });
const ram = () => creature('bighorn', { length: 1.6, ground: true });
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true, ...o });
const mesh = (geo, c, o) => { const m = new THREE.Mesh(geo, c.isMaterial ? c : mat(c, o)); m.castShadow = m.receiveShadow = true; return m; };
const sp = (s, v) => { s.stage.camera.updateMatrixWorld(); return toScreen(v, s.stage.camera); };
const head = m => boneAt(m, /^head/), hips = m => boneAt(m, /^hips/), hand = m => boneAt(m, /^hand/), jaw = m => boneAt(m, /^jaw/);
const tick = (s, i) => (s.up || []).forEach(f => f(i.globalT, i));
const SC = { left: 'FISHER', right: 'HUNTER' };

// ---------- particles ----------
let _puff; const puffTex = () => _puff ||= canvasTex(128, 128, (g, w, h) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
// dust burst at (x,y,z) starting at local time `at`
function dust(s, x, y, z, at = 0, { n = 14, col = '#c09070', r = 1 } = {}) {
  const R = rng(4), P = []; for (let k = 0; k < n; k++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, opacity: 0, color: col })); m.a = R() * 6.28; m.v = 0.5 + R(); s.stage.add(m); P.push(m); }
  (s.up ||= []).push((gt, i) => { const u = (gt - i.shot.start) - at; P.forEach(m => { if (u < 0) { m.material.opacity = 0; return; } const k = Math.min(1, u / 1.4); m.position.set(x + Math.cos(m.a) * m.v * k * r, y + 0.1 + k * 0.5 * m.v * r, z + Math.sin(m.a) * m.v * k * r); m.scale.setScalar((0.3 + k * 1.2) * r); m.material.opacity = 0.5 * (1 - k); }); });
}
// falling rain streaks around c
function rain(s, c = [0, 0, 0], { r = 22, n = 3500, col = '#c8d0d8' } = {}) {
  const R = rng(3), g = new THREE.BufferGeometry(), p = new Float32Array(n * 6), base = []; for (let k = 0; k < n; k++) base.push([c[0] + (R() - 0.5) * 2 * r, R() * 16, c[2] + (R() - 0.5) * 2 * r]);
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = s.stage.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.5 }))); m.frustumCulled = false;
  (s.up ||= []).push(gt => { for (let k = 0; k < n; k++) { const [x, y0, z] = base[k], y = (((y0 - gt * 13) % 16) + 16) % 16; p.set([x, y, z, x + 0.04, y + 0.45, z], k * 6); } g.attributes.position.needsUpdate = true; });
}
// drifting dust motes on studio boards (something always moves)
function motes(s, n = 60) { const R = rng(8), P = []; for (let k = 0; k < n; k++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, opacity: 0.25, color: '#d8c8a8' })); m.o = [(R() - 0.5) * 16, R() * 5, (R() - 0.5) * 10]; m.scale.setScalar(0.06); s.stage.add(m); P.push(m); }
  (s.up ||= []).push(gt => P.forEach((m, k) => m.position.set(m.o[0] + Math.sin(gt * 0.3 + k) * 0.4, m.o[1] + ((gt * 0.1 + k * 0.37) % 1) * 0.6, m.o[2]))); }

// ---------- 2D helpers ----------
function card(g, t, { at = 0.2, val = '', n = null, pre = '', post = '', unit = '', sub = '', src = '', dim = true } = {}) {
  const k = ease.out(prog(t, at, at + 0.5)); if (k <= 0) return; if (dim) { g.fillStyle = `rgba(0,0,0,${0.35 * k})`; g.fillRect(0, 0, E.W, E.H); }
  const w = 1000, h = sub ? 380 : 330, x = E.W / 2 - w / 2, y = E.H / 2 - h / 2 + (1 - k) * 30, z = 1 + 0.05 * t;
  g.save(); g.translate(E.W / 2, E.H / 2); g.scale(z, z); g.translate(-E.W / 2, -E.H / 2);
  g.save(); g.globalAlpha *= k; g.fillStyle = 'rgba(18,20,26,.92)'; g.beginPath(); g.roundRect(x, y, w, h, 28); g.fill(); g.fillStyle = '#e86a2a'; g.fillRect(x, y + 30, 8, h - 60); g.restore();
  const v = n != null ? pre + Math.round(n * ease.out(prog(t, at + 0.2, at + 1.4))) + post : val;
  text(g, v, E.W / 2, y + 130, { size: v.length > 12 ? 92 : 140, weight: 900, font: 'Nunito', color: '#ffffff', alpha: k });
  text(g, unit, E.W / 2, y + 232, { size: 44, weight: 800, font: 'Nunito', color: '#ffb27a', alpha: k, spacing: 3 });
  if (sub) text(g, sub, E.W / 2, y + 292, { size: 36, weight: 800, font: 'Nunito', color: '#e8e8e8', alpha: k });
  if (src) text(g, src, E.W / 2, y + h - 24, { size: 22, weight: 700, font: 'Nunito', color: '#9aa0aa', alpha: k * 0.9 });
  g.restore();
}
function placeTag(g, t, str, { at = 0.3 } = {}) { const k = ease.out(prog(t, at, at + 0.5)); if (k <= 0) return; text(g, str, 70, E.H - 70, { size: 34, weight: 900, font: 'Nunito', align: 'left', color: '#ffffff', alpha: k, spacing: 3, glow: 18, glowColor: 'rgba(0,0,0,.8)' }); }
function srcLine(g, t, str, { at = 0.3 } = {}) { const k = ease.out(prog(t, at, at + 0.5)); if (k > 0) text(g, str, E.W - 60, E.H - 40, { size: 22, weight: 700, font: 'Nunito', align: 'right', color: '#e8e8e8', alpha: 0.85 * k, glow: 10, glowColor: 'rgba(0,0,0,.8)' }); }
function timer(g, t, secs) { const k = ease.out(prog(t, 0, 0.3)), x = E.W - 300, y = 60; g.save(); g.globalAlpha *= k; g.fillStyle = 'rgba(38,38,44,.92)'; g.beginPath(); g.roundRect(x, y, 240, 92, 18); g.fill();
  const v = Math.min(60, Math.floor(secs)); text(g, `0:${String(v).padStart(2, '0')}`.replace('0:60', '1:00'), x + 120, y + 48, { size: 54, weight: 900, font: 'DejaVu Sans Mono', color: v >= 60 ? '#f2a33a' : '#f6f1e6' }); g.restore(); }
function memory(g) { g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#000'; g.fillRect(0, 0, E.W, E.H); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#dccab0'; g.fillRect(0, 0, E.W, E.H); g.restore();
  const r = g.createRadialGradient(E.W / 2, E.H / 2, E.H * 0.35, E.W / 2, E.H / 2, E.W * 0.65); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = r; g.fillRect(0, 0, E.W, E.H); }
const pill = (g, t, a, b, o = {}) => scorePill(g, t, { ...SC, a, b, ...o });
const bigPill = (g, t, a, b, at = 0.15) => { g.fillStyle = `rgba(0,0,0,${0.3 * ease.out(prog(t, at, at + 0.3))})`; g.fillRect(0, 0, E.W, E.H); scorePill(g, t, { ...SC, a, b, at, big: true }); };
const AGE = { 3: ['AGE 3 · our guess', '≈2.6 m long', 0.37], 5: ['AGE 5 · our guess', '≈5 m long', 0.71], 8: ['AGE 8 · our guess', '≈7 m long', 1] };
const age = (g, t, n) => ageTag(g, t, { age: AGE[n][0], size: AGE[n][1], fill: AGE[n][2] * ease.out(prog(t, 0.2, 1.2)), at: 0.1 });

// ---------- worlds ----------
// size stage: minivan + dilo side by side, the same long-lens side angle at every age step
const SZ = -10;
function sizeStage(T, L) { const W = stgeorge(T, { look: 'day' }), s = { stage: W.st, L }; const v = W.add(minivan('#8a9aa8')); v.position.set(-1.6, 0, SZ);
  s.d = W.add(dilo(L)); s.d.position.set(1.4 + L * 0.05, 0, SZ - 2.55 + L / 2); return s; }
const sizeDraw = (s, t, i, o = {}) => { s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [30, 4.5 + s.L * 0.3, SZ + 1.5 + s.L * 0.2], [0, 1.0, SZ + s.L * 0.2], { push: 0.06, side: 1.6, fov: o.fov || 16 + s.L * 1.6 }); };
// the ledge: a flat-topped red rock shelf, top at TOP, front face at z = -9, west edge at x = -9
const TOP = 2.2;
function ledge(T, look = 'dusk') { const W = stgeorge(T, { look }), s = { stage: W.st, add: W.add, up: [] };
  const g = new THREE.BoxGeometry(18, TOP, 10, 12, 3, 8), p = g.attributes.position, R = rng(2); for (let k = 0; k < p.count; k++) { if (p.getY(k) < TOP / 2 - 0.01) { p.setX(k, p.getX(k) + (R() - 0.5) * 0.4); p.setZ(k, p.getZ(k) + (R() - 0.5) * 0.4); } } g.computeVertexNormals();
  const rock = W.add(mesh(g, '#9a4c30')); rock.position.set(0, TOP / 2, -14);
  for (let k = 0; k < 14; k++) { const b = W.add(mesh(new THREE.DodecahedronGeometry(0.3 + R() * 0.6, 0), '#8a4028')); b.position.set(-9 + R() * 18, R() < 0.5 ? 0.2 : TOP + 0.1, R() < 0.5 ? -8.7 - R() * 0.4 : -18 - R()); b.scale.y = 0.6; if (Math.abs(b.position.y - TOP - 0.1) < 0.01 && b.position.z > -9.5) b.position.z = -18.5; }
  return s; }
// ancient Lake Dixie: shore for z < 0, a shallow lake for z > 0 with fish under the surface
function lake(T, { look = 'day', fish = 6 } = {}) {
  const dusk = look === 'dusk', st = T.stage({ sky: dusk ? ['#2c2440', '#b45a3c', '#f0a060'] : ['#4f86c8', '#9cc3e8', '#e8eef2'], fog: [60, 600], fogColor: dusk ? '#7a4a40' : '#c8d8e0', keyColor: dusk ? '#ffb27a' : '#fff1dc', keyIntensity: 2.2, keyPos: [-30, 40, -20], ambient: 0.85, ambientSky: '#b8d2ee', shadowSize: 24, bloom: 0.15 });
  st.camera.far = 1500; st.camera.updateProjectionMatrix(); const s = { stage: st, add: st.add, up: [] }, R = rng(11);
  const gg = new THREE.PlaneGeometry(1400, 1400, 280, 280), p = gg.attributes.position; for (let k = 0; k < p.count; k++) { const z = -p.getY(k), x = p.getX(k); p.setZ(k, z > 0 ? -Math.min(1.6, z * 0.12) : Math.min(0, z + 2) * -0.02 + Math.sin(x * 0.2) * Math.min(1, -z / 30) * 0.4); } gg.computeVertexNormals();
  const gnd = st.add(new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ color: '#8c7a54', roughness: 1, flatShading: true }))); gnd.rotation.x = -PI / 2; gnd.receiveShadow = true;
  const w = st.add(new THREE.Mesh(new THREE.PlaneGeometry(1400, 700), new THREE.MeshStandardMaterial({ color: dusk ? '#4a4a58' : '#3d7078', roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.62, depthWrite: false }))); w.rotation.x = -PI / 2; w.position.set(0, -0.06, 350);
  for (let k = 0; k < 160; k++) { const h = 5 + R() * 9, x = -150 + R() * 300, z = -8 - R() * 120; const c = st.add(mesh(new THREE.ConeGeometry(h * 0.22, h, 6), R() < 0.5 ? '#2f5a32' : '#3d6a3a')); c.position.set(x, h / 2, z); }
  for (let k = 0; k < 120; k++) { const f = st.add(mesh(new THREE.ConeGeometry(0.5, 0.7, 5), '#5f8a3a')); f.position.set(-60 + R() * 120, 0.3, -1.5 - R() * 10); f.scale.set(1, 0.6 + R() * 0.6, 1); }
  s.fish = []; for (let k = 0; k < fish; k++) { const f = st.add(creature('trout', { length: 0.5 + R() * 0.5 })); f.o = [-10 + R() * 20, -0.5 - R() * 0.4, 3 + R() * 6, R() * 6]; s.fish.push(f); }
  s.up.push(gt => s.fish.forEach((f, k) => { const a = gt * 0.25 + f.o[3]; f.position.set(f.o[0] + Math.sin(a) * 3, f.o[1], f.o[2] + Math.cos(a) * 1.5); f.rotation.y = a + PI / 2; f.pose(gt + k, 'Casual_Swim'); }));
  return s; }
// grey winter rain over the river; level raises the brown flood water; bank = the raised cut bank the dilo stands on
function flood(T, { level = 0.3, wide = 3.2, brown = true, look = 'day', rainy = true } = {}) {
  const W = stgeorge(T, { look }), st = W.st, s = { stage: st, add: W.add, up: [] }, sc = st.scene;
  if (look === 'day') { sc.background = new THREE.Color('#646a72'); sc.fog.color.set('#646a72'); sc.fog.near = 25; sc.fog.far = 220; st.sun.intensity = 0.8; st.hemi.intensity = 1.0; }
  const w = s.w = W.water; if (brown) { w.material.color.set('#6e5236'); w.material.metalness = 0.15; w.material.roughness = 0.3; } w.position.y = level; w.scale.y = wide;
  s.up.push(gt => { if (w.material.normalMap) w.material.normalMap.offset.x = -gt * 0.9; });
  if (rainy) rain(s, [0, 0, 0]); return s; }
function bank(s, z0 = -4) { const b = s.add(mesh(new THREE.BoxGeometry(200, 1.0, 8, 40, 1, 2), '#6a4430')); b.position.set(0, 0.5, z0 - 4); return b; }
function logs(s, n = 8, z = [0, 10], y = 0.35, v = 2.5) { const R = rng(6), L = []; for (let k = 0; k < n; k++) { const l = s.add(mesh(new THREE.CylinderGeometry(0.12, 0.15, 1.5 + R() * 2, 6), '#4a3828')); l.rotation.z = PI / 2; l.rotation.y = R(); l.o = [R() * 60 - 30, z[0] + R() * (z[1] - z[0])]; L.push(l); }
  s.up.push(gt => L.forEach(l => { l.position.set(((l.o[0] + gt * v) % 60 + 60) % 60 - 30, y + Math.sin(gt * 2 + l.o[0]) * 0.05, l.o[1]); })); }
// a cottonwood trunk with stubby branches, long axis along x
function trunk(len = 7) { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.28, 0.38, len, 8), '#5a4632')).rotation.z = PI / 2;
  [[-1.5, 0.6], [0.8, -0.7], [2.2, 0.9]].forEach(([x, a]) => { const b = mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.6, 6), '#5a4632'); b.position.set(x, 0.5, 0.2 * a); b.rotation.z = a; g.add(b); }); return g; }
// simple houses
function house(c = '#d8c8a8', lit = false) { const g = new THREE.Group(); const b = mesh(new THREE.BoxGeometry(8, 3, 6), c); b.position.y = 1.5; g.add(b); const r = mesh(new THREE.ConeGeometry(5.6, 2.2, 4), '#6a4a3a'); r.rotation.y = PI / 4; r.scale.z = 0.75; r.position.y = 4.1; g.add(r);
  for (const x of [-2.2, 2.2]) { const wdw = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1), new THREE.MeshStandardMaterial({ color: lit ? '#ffd890' : '#2a3a4a', emissive: lit ? '#ffb850' : '#000', emissiveIntensity: lit ? 1.2 : 0 })); wdw.position.set(x, 1.8, 3.01); g.add(wdw); } return g; }
// block-figure person (kids, neighbours, the doctor)
function blocky(h = 1.25, c = '#3a6ea5', skin = '#d9a77c') { const g = new THREE.Group(); const b = mesh(new THREE.CapsuleGeometry(h * 0.13, h * 0.32, 4, 8), c); b.position.y = h * 0.55; g.add(b);
  const hd = mesh(new THREE.SphereGeometry(h * 0.11, 12, 10), skin); hd.position.y = h * 0.88; g.add(hd);
  for (const x of [-1, 1]) { const l = mesh(new THREE.BoxGeometry(h * 0.08, h * 0.36, h * 0.09), '#2e3440'); l.position.set(x * h * 0.06, h * 0.18, 0); g.add(l); } g.userData.h = h; return g; }
const bob = (m, gt, k = 0) => { m.position.y = Math.abs(Math.sin(gt * 1.3 + k)) * 0.02; m.rotation.z = Math.sin(gt * 0.9 + k) * 0.03; };
// fossil slab textures: fish fossils, swim scratches, the sitting trace
function slabTex(kind) {
  return canvasTex(1024, 660, (g, w, h) => { g.fillStyle = '#a8583a'; g.fillRect(0, 0, w, h); const R = rng(kind.length);
    for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '0,0,0' : '255,220,190'},${0.04 + R() * 0.06})`; g.beginPath(); g.arc(R() * w, R() * h, 1 + R() * 4, 0, 7); g.fill(); }
    const groove = (x, y, len, ang, wd = 10) => { g.save(); g.translate(x, y); g.rotate(ang); const gr = g.createLinearGradient(0, -wd, 0, wd); gr.addColorStop(0, 'rgba(40,15,8,.7)'); gr.addColorStop(1, 'rgba(255,200,170,.25)'); g.fillStyle = gr; g.beginPath(); g.ellipse(len / 2, 0, len / 2, wd, 0, 0, 7); g.fill(); g.restore(); };
    if (kind === 'swim') for (let k = 0; k < 9; k++) { const x = 80 + (k % 3) * 300 + R() * 60, y = 120 + Math.floor(k / 3) * 180 + R() * 40, a = -0.3 + R() * 0.2; for (let j = 0; j < 3; j++) groove(x + j * 10, y + j * 24, 150 + R() * 40, a, 7); }
    if (kind === 'fish') for (let k = 0; k < 34; k++) { const x = 60 + R() * (w - 160), y = 40 + R() * (h - 80), L = 60 + R() * 130, a = R() * 6.28; g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = 'rgba(60,25,12,.75)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(L, 0); g.stroke(); for (let r = 0.2; r < 0.85; r += 0.07) { g.beginPath(); g.moveTo(L * r, -L * 0.13 * Math.sin(r * PI)); g.lineTo(L * r, L * 0.13 * Math.sin(r * PI)); g.stroke(); }
      g.beginPath(); g.ellipse(L * 1.04, 0, L * 0.09, L * 0.07, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(-L * 0.12, -L * 0.1); g.lineTo(-L * 0.12, L * 0.1); g.closePath(); g.stroke(); g.restore(); }
    if (kind === 'sit') { const toe = (cx, cy, s) => { for (const a of [-0.45, 0, 0.45]) { g.save(); g.translate(cx, cy); g.rotate(a); groove(0, 0, -95 * s, PI / 2, 14 * s); g.restore(); } g.fillStyle = 'rgba(40,15,8,.55)'; g.beginPath(); g.ellipse(cx, cy + 8, 26 * s, 20 * s, 0, 0, 7); g.fill(); };
      g.fillStyle = 'rgba(40,15,8,.5)'; g.beginPath(); g.ellipse(w * 0.5, h * 0.72, 120, 70, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,200,170,.3)'; g.lineWidth = 6; g.stroke();
      toe(w * 0.42, h * 0.55, 1); toe(w * 0.58, h * 0.55, 1);
      for (const x of [w * 0.44, w * 0.56]) for (let j = 0; j < 3; j++) groove(x + j * 12 - 12, h * 0.25 + Math.abs(j - 1) * 6, 34, PI / 2 + (j - 1) * 0.3, 6); }
  });
}
function fossil(kind, w = 5.6, d = 3.6) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: slabTex(kind), roughness: 1 })); m.rotation.x = -PI / 2; m.position.y = 0.012; m.receiveShadow = true; return m; }
// honeycomb crest cutaway: a crest-shaped plate, cut face full of air pockets
function crestCut() { const sh = new THREE.Shape(); sh.moveTo(-1.2, 0); sh.quadraticCurveTo(-1.0, 1.1, 0.3, 1.0); sh.quadraticCurveTo(1.3, 0.9, 1.2, 0); sh.lineTo(-1.2, 0);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
  const tex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#efe4cc'; g.fillRect(0, 0, w, h); const r = 18; for (let y = 0; y < h + r; y += r * 1.5) for (let x = 0; x < w + r; x += r * 1.75) { const cx = x + ((y / (r * 1.5)) % 2 ? r * 0.87 : 0); g.fillStyle = '#7a5038'; g.beginPath(); for (let a = 0; a < 6; a++) g.lineTo(cx + Math.cos(a * PI / 3 + PI / 6) * r * 0.78, y + Math.sin(a * PI / 3 + PI / 6) * r * 0.78); g.closePath(); g.fill(); } });
  tex.repeat.set(0.4, 0.4); tex.offset.set(0.5, 0.1); tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return mesh(geo, [new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), mat('#d8c098')]); }
// small yellow loader for the 2000 dig
function loader() { const g = new THREE.Group(), y = '#e0a020'; const b = mesh(new THREE.BoxGeometry(1.6, 1.0, 3.0), y); b.position.y = 1.0; g.add(b); const c = mesh(new THREE.BoxGeometry(1.4, 1.1, 1.2), '#30343a'); c.position.set(0, 2.0, -0.4); g.add(c);
  for (const [x, z] of [[-0.9, 0.9], [0.9, 0.9], [-0.9, -0.9], [0.9, -0.9]]) { const w = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 14), '#1e1e1e'); w.rotation.z = PI / 2; w.position.set(x, 0.5, z); g.add(w); }
  const bk = mesh(new THREE.BoxGeometry(2.0, 0.7, 0.6), '#9a7a20'); bk.position.set(0, 0.5, 2.1); g.add(bk); g.bucket = bk; return g; }
function museumOut(T) { const W = stgeorge(T, { look: 'day' }), s = { stage: W.st, add: W.add, up: [] };
  const b = new THREE.Group(); const body = mesh(new THREE.BoxGeometry(24, 7, 14), '#c9a77f'); body.position.y = 3.5; b.add(body); const roof = mesh(new THREE.BoxGeometry(25, 0.6, 15), '#7a5a42'); roof.position.y = 7.2; b.add(roof);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.6), new THREE.MeshStandardMaterial({ map: canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#3a2a20'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2e2c4'; g.font = '900 64px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DINOSAUR DISCOVERY SITE', w / 2, h / 2 + 4); }) })); sign.position.set(0, 5.6, 7.02); b.add(sign);
  const door = mesh(new THREE.BoxGeometry(3, 2.6, 0.1), '#2a3a48'); door.position.set(0, 1.3, 7.0); b.add(door); W.add(b); b.position.set(0, 0, -24); s.bld = b; return s; }

// =================== [7 · THE JAWS] ===================
const STU = (T, L = 7) => { const S = studio(T), s = { stage: S.stage, add: S.add, up: [] }; s.d = S.add(dilo(L)); motes(s); return s; };
// b001 "So are you weak?" — studio board, adult dilo breathing, side view
shot('b001', { init: T => STU(T),
  draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [11, 2.2, 1.5], [0, 1.4, 0.5], { push: 0.12, side: 1.2, fov: 40 }); } });
// b002 "For years, scientists thought so." — a scientist with a clipboard beside it
shot('b002', { init(T) { const s = STU(T); s.p = s.add(paleo(1.8)); s.p.position.set(2.0, 0, 3.6); s.p.rotation.y = -PI * 0.6; return s; },
  draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); s.p.act(i.globalT, 'idle'); cam(s, t, i, [8, 1.9, 7.5], [0.6, 1.3, 1.8], { push: 0.15, side: 0.8, fov: 38 }); } });
// b003 "Early studies said your jaws were flimsy" — close on jaws
shot('b003', { init: T => STU(T),
  draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); const h = head(s.d); cam(s, t, i, [h.x + 3.2, h.y + 0.1, h.z + 1.6], [h.x, h.y - 0.1, h.z + 0.4], { push: 0.15, side: 0.5, fov: 34 }); const j = jaw(s.d); s.a = sp(s, V(j.x, j.y - 0.05, j.z + 0.5)); },
  overlay(g, t, i, s) { leaderTag(g, t, s.a, [s.a[0] - 260, s.a[1] + 230], 'JAWS: FLIMSY?', 0.3); } });
// b004 "...and your crests were fragile." — close on the crests
shot('b004', { init: T => STU(T),
  draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); const h = head(s.d); cam(s, t, i, [h.x + 2.6, h.y + 0.9, h.z + 0.6], [h.x, h.y + 0.2, h.z + 0.2], { push: 0.15, side: -0.5, fov: 34 }); s.a = sp(s, V(h.x, h.y + 0.32, h.z + 0.2)); },
  overlay(g, t, i, s) { leaderTag(g, t, s.a, [s.a[0] + 200, s.a[1] - 220], 'CRESTS: FRAGILE?', 0.15); } });
// b005 "Then, in 2020, a team in Texas..." — data card
shot('b005', { init: T => STU(T),
  draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [10, 2.4, 3], [0, 1.4, 0.5], { push: 0.1, side: 1, fov: 40 }); },
  overlay(g, t, i) { card(g, t, { at: 0.1, n: 2020, unit: 'A TEAM IN TEXAS', src: 'Marsh & Rowe 2020, University of Texas' }); } });
// b006 "...looked again at the original skeletons." — bone-white skeleton on a plinth, two scientists
shot('b006', { init(T) { const W = museum(T), s = { stage: W.st, up: [] }; const pl = W.add(mesh(new THREE.BoxGeometry(7.5, 0.5, 2.2), '#3a302a')); pl.position.set(0, 0.25, 0);
    s.d = W.add(dilo(6.5, { color: '#e8dcc0' })); s.d.rotation.y = PI / 2; s.d.position.y = 0.5;
    s.p = [W.add(paleo(1.8)), W.add(paleo(1.7))]; s.p[0].position.set(-1.5, -0.4, 2.2); s.p[0].rotation.y = PI * 0.9; s.p[1].position.set(1.6, -0.4, 2.0); s.p[1].rotation.y = -PI * 0.85; return s; },
  draw(s, t, i) { s.d.pose(0.5, 'Idle'); s.p.forEach((p, k) => p.act(i.globalT + k, 'idle')); cam(s, t, i, [0.5, 1.8, 7.5], [0, 1.4, 0], { push: 0.15, side: 1.2, fov: 40 }); },
  overlay(g, t) { placeTag(g, t, 'THE ORIGINAL SKELETONS'); } });
// b007 "The crests were reinforced inside..." — close on the crest
shot('b007', { init: T => STU(T),
  draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); const h = head(s.d); cam(s, t, i, [h.x - 2.4, h.y + 0.7, h.z + 1.2], [h.x, h.y + 0.25, h.z + 0.1], { push: 0.2, side: 0.5, fov: 32 }); s.a = sp(s, V(h.x, h.y + 0.32, h.z + 0.2)); },
  overlay(g, t, i, s) { leaderTag(g, t, s.a, [s.a[0] - 260, s.a[1] - 200], 'REINFORCED', 0.3); } });
// b008 "...with a honeycomb of air pockets, like bird bones." — cutaway inside the crest
shot('b008', { init(T) { const s = STU(T); s.d.position.set(-5, 0, -4); s.c = s.add(crestCut()); s.c.position.set(0, 1.6, 0); return s; },
  draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); s.c.rotation.y = -0.35 + t * 0.12; s.c.position.y = 1.6 + Math.sin(t * 1.5) * 0.03; cam(s, t, i, [0.6, 2.0, 3.6], [0, 2.0, 0], { push: 0.15, side: 0.4, fov: 40 }); s.a = sp(s, V(0.2, 2.1, 0.15)); },
  overlay(g, t, i, s) { leaderTag(g, t, s.a, [s.a[0] + 380, s.a[1] - 230], 'AIR POCKETS', 0.4); srcLine(g, t, 'like bird bones · Marsh & Rowe 2020', { at: wT(i, /bird/, 1.6) }); } });
// b009 "And the jaws were built for a real bite." — the bite
shot('b009', { init: T => STU(T),
  draw(s, t, i) { tick(s, i); s.d.pose(Math.max(0, t - 0.3), 'Bite'); const h = head(s.d); cam(s, t, i, [h.x + 3.6, h.y + 0.2, h.z + 2.4], [h.x, h.y - 0.1, h.z + 0.3], { push: 0.2, side: 0.6, fov: 36 }); const j = jaw(s.d); s.a = sp(s, V(j.x, j.y, j.z + 0.4)); },
  overlay(g, t, i, s) { leaderTag(g, t, s.a, [s.a[0] - 300, s.a[1] + 220], 'A REAL BITE', wT(i, /real/, 1.4)); } });
// b010 "Point to the hunters." — score card 0:1
shot('b010', { init: T => STU(T),
  draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [10, 2.2, 3], [0, 1.4, 0.5], { push: 0.15, side: -1, fov: 40 }); },
  overlay(g, t) { bigPill(g, t, 0, 1); } });
// b011 "But at the dinosaur museum in St. George..." — the hall
shot('b011', { init(T) { const W = museum(T); W.add(fossil('swim')); return { stage: W.st }; },
  draw(s, t, i) { cam(s, t, i, [-4, 2.6, 6], [0, 0, 0], { push: 0.2, side: 1.5, fov: 42 }); },
  overlay(g, t) { placeTag(g, t, 'DINOSAUR DISCOVERY SITE  ·  ST. GEORGE'); } });
// b012 "...there are swim tracks." — close on the scratch slab
shot('b012', { init(T) { const W = museum(T); W.add(fossil('swim')); return { stage: W.st }; },
  draw(s, t, i) { cam(s, t, i, [0.6, 1.4, 1.9], [0.2, 0, 0.2], { push: 0.3, side: 0.6, fov: 36 }); s.a = sp(s, V(0.0, 0.02, 0.0)); },
  overlay(g, t, i, s) { leaderTag(g, t, s.a, [s.a[0] + 330, s.a[1] - 260], 'SWIM TRACKS', wT(i, /swim/, 0.5)); } });
// b013 "Scratch marks from dinosaurs paddling in an ancient lake." — dilo paddling, toes touching the bottom
shot('b013', { init(T) { const s = lake(T); s.d = s.add(dilo(5)); return s; },
  draw(s, t, i) { tick(s, i); const x = -3 + t * 1.2; s.d.position.set(x, -0.95, 5); s.d.rotation.y = PI / 2; s.d.pose(i.globalT, 'Swim'); cam(s, t, i, [x + 1, 0.5, 11], [x + 1, -0.3, 5], { push: 0.1, side: 0.6, fov: 40 }); } });
// b014 "Scientists call it Lake Dixie." — aerial of the lake
shot('b014', { init(T) { const s = lake(T, { fish: 0 }); s.d = s.add(dilo(5)); return s; },
  draw(s, t, i) { tick(s, i); s.d.position.set(-2 + t, -0.95, 6); s.d.rotation.y = PI / 2; s.d.pose(i.globalT, 'Swim'); cam(s, t, i, [-60, 90, -70], [10, 0, 40], { push: 0.15, side: 8, fov: 42 }); },
  overlay(g, t) { nameTag(g, t, 'LAKE DIXIE', 'Early Jurassic · where St. George is now', { at: 0.6 }); } });
// b015 "Thousands of fish fossils..." — slab of fish fossils
shot('b015', { init(T) { const W = museum(T); W.add(fossil('fish')); return { stage: W.st }; },
  draw(s, t, i) { cam(s, t, i, [0, 2.6, 2.6], [0, 0, 0], { push: 0.25, side: 0.8, fov: 40 }); },
  overlay(g, t, i) { bigLabel(g, t, 'THOUSANDS', E.W / 2, E.H * 0.42, { at: 0.5, size: 120, sub: 'OF FISH FOSSILS' }); } });
// b016 "Some of those fish grew to around four feet long." — a big fish glides by, data card
shot('b016', { init(T) { const s = lake(T, { fish: 3 }); s.f = s.add(creature('trout', { length: 1.2 })); return s; },
  draw(s, t, i) { tick(s, i); s.f.position.set(-1 + t * 0.6, -0.55, 3); s.f.rotation.y = PI / 2; s.f.pose(i.globalT, 'Casual_Swim'); cam(s, t, i, [0, 1.4, -0.5], [0, -0.6, 3.2], { push: 0.15, side: 0.5, fov: 40 }); },
  overlay(g, t, i) { card(g, t, { at: wT(i, /four/, 1.2) - 0.2, val: '≈ 4 FT', unit: 'LONG  ·  ABOUT 1.2 m', src: 'Fossil fish: St. George Dinosaur Discovery Site', dim: false }); } });
// b017 "Point to the fishers." — score card 1:1
shot('b017', { init(T) { const s = lake(T); s.d = s.add(dilo(5)); s.d.position.set(0, -0.3, 2.5); s.d.rotation.y = -0.5; return s; },
  draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [-6, 2, -4], [0, 1.2, 2.5], { push: 0.15, side: 1, fov: 40 }); },
  overlay(g, t) { bigPill(g, t, 1, 1); } });
// b018 "One to one." — in the shallows, small pill
shot('b018', { init(T) { const s = lake(T); s.d = s.add(dilo(5)); s.d.position.set(0, -0.3, 2.5); s.d.rotation.y = -0.5; return s; },
  draw(s, t, i) { tick(s, i); s.d.pose(i.globalT + 2, 'Idle'); cam(s, t, i, [-3, 1.6, -2], [0, 1.4, 3], { push: 0.15, side: -0.6, fov: 38 }); },
  overlay(g, t) { pill(g, t, 1, 1); } });

// =================== [8 · AGE THREE + THE STAND-OFF] ===================
shot('b019', { init: T => sizeStage(T, 2.6), draw: sizeDraw, overlay(g, t) { age(g, t, 3); bigLabel(g, t, 'HALF A MINIVAN', E.W / 2, E.H * 0.18, { at: 1.4, size: 70 }); } });
// stand-off set: dilo west, ram east, on the ledge top
const SO = (T, look = 'dusk', L = 2.6) => { const s = ledge(T, look); s.d = s.add(dilo(L)); s.d.position.set(-5, TOP, -12); s.d.rotation.y = PI / 2; s.r = s.add(ram()); s.r.position.set(0, TOP, -12); s.r.rotation.y = -PI / 2; return s; };
// b020 "You go back up to the ledge." — the dilo climbs onto the shelf
shot('b020', { init: T => SO(T),
  draw(s, t, i) { tick(s, i); const k = clamp(t / i.dur); s.d.position.set(-8.5 + k * 1.6, TOP * ease.out(clamp(k * 1.6)), -12); s.d.pose(i.globalT, 'Walk'); s.r.visible = false; cam(s, t, i, [-4, 1.2, -4], [-7.5, TOP, -12], { push: 0.15, side: 0.8, fov: 40 }); } });
// b021 "Old Crook is waiting." — the ram on the ledge
shot('b021', { init: T => SO(T),
  draw(s, t, i) { tick(s, i); s.r.pose(i.globalT, 'Stand_Idle_02'); cam(s, t, i, [-2.2, TOP + 0.9, -9.5], [0, TOP + 0.7, -12], { push: 0.2, side: 0.4, fov: 38 }); },
  overlay(g, t) { nameTag(g, t, 'OLD CROOK', 'the bighorn ram', { at: 0.4 }); } });
// b022 "He stamps." — hoof stamp, dust
shot('b022', { init(T) { const s = SO(T); dust(s, -0.4, TOP, -12, 0.25, { r: 0.4 }); return s; },
  draw(s, t, i) { tick(s, i); s.r.pose(i.globalT, 'Stand_Idle_02'); s.r.position.y = TOP + Math.max(0, Math.sin(clamp((t - 0.05) / 0.25) * PI)) * 0.12; cam(s, t, i, [-1.6, TOP + 0.4, -10.4], [0, TOP + 0.4, -12], { push: 0.15, side: 0.2, fov: 36, shake: t > 0.25 && t < 0.5 ? 0.02 : 0 }); } });
// b023 "You hiss." — jaws open
shot('b023', { init: T => SO(T),
  draw(s, t, i) { tick(s, i); s.d.pose(0.35 + Math.min(t, 0.3) * 0.5, 'Bite'); const h = head(s.d); cam(s, t, i, [h.x + 1.4, h.y + 0.1, h.z + 1.4], [h.x, h.y, h.z], { push: 0.25, side: 0.3, fov: 36 }); } });
const twoShot = (s, t, i, o = {}) => cam(s, t, i, [-2.5, TOP + 1.4, -4], [-2.5, TOP + 0.6, -12], { push: 0.12, side: 0.6, fov: 40, ...o });
// b024 "Nobody moves." — wide two-shot, the clock starts
shot('b024', { init: T => SO(T),
  draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); s.r.pose(i.globalT, 'Stand_Idle_02'); twoShot(s, t, i); },
  overlay(g, t) { timer(g, t, t * 2); } });
// b025 "One minute." — the clock runs out to 1:00
shot('b025', { init: T => SO(T),
  draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); s.r.pose(i.globalT, 'Stand_Idle_02'); cam(s, t, i, [-2.5, TOP + 0.5, -8], [-2.5, TOP + 0.6, -12], { push: 0.15, side: 0.5, fov: 40 }); },
  overlay(g, t, i) { timer(g, t, 3 + 57 * clamp(t / (i.dur * 0.8))); } });
// b026 "Then he turns..." — the ram turns away
shot('b026', { init: T => SO(T),
  draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); s.r.pose(Math.min(t, 1.8), 'Trans_TurnL'); s.r.rotation.y = -PI / 2 + PI * ease.inOut(clamp(t / 1.8)); cam(s, t, i, [0.8, TOP + 1.0, -7.5], [-0.6, TOP + 0.6, -12], { push: 0.12, side: 0.5, fov: 38 }); } });
// b027 "...and walks away, slowly, like it was his idea." — strolling off
shot('b027', { init: T => SO(T),
  draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); s.r.rotation.y = PI / 2; s.r.position.x = t * 0.6; s.r.pose(i.globalT, 'WalkSlow'); twoShot(s, t, i, { side: 1.2 }); } });
// b028 "You call it a draw." — the dilo watches, stamp
shot('b028', { init: T => SO(T),
  draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); s.r.rotation.y = PI / 2; s.r.position.x = 1.3 + t * 0.6; s.r.pose(i.globalT, 'WalkSlow'); const h = head(s.d); cam(s, t, i, [h.x - 1.6, h.y + 0.3, h.z + 2.0], [h.x + 0.5, h.y, h.z], { push: 0.15, side: 0.3, fov: 38 }); },
  overlay(g, t) { stampBox(g, t, 'DRAW', E.W * 0.7, E.H * 0.3, { at: 0.3, color: '#f2a33a' }); } });
// b029 "He'd call it a win." — the ram struts off, stamp
shot('b029', { init: T => SO(T),
  draw(s, t, i) { tick(s, i); s.r.rotation.y = PI / 2; s.r.position.x = 2.2 + t * 0.6; s.r.pose(i.globalT, 'WalkSlow'); cam(s, t, i, [s.r.position.x - 1, TOP + 0.9, -9.6], [s.r.position.x + 0.3, TOP + 0.6, -12], { push: 0.1, side: 0.2, fov: 38 }); },
  overlay(g, t) { stampBox(g, t, 'WIN', E.W * 0.3, E.H * 0.3, { at: 0.35, color: '#f2a33a', rot: 0.06 }); } });

// =================== [9 · THE SITTING PRINT] ===================
// b030 "That autumn, Tessa's class visits..." — the museum building
shot('b030', { init(T) { const s = museumOut(T); const R = rng(3); s.k = []; for (let k = 0; k < 8; k++) { const b = s.add(blocky(1.15 + R() * 0.2, ['#3a6ea5', '#c0503a', '#4a9a5a', '#d0a030'][k % 4])); b.position.set(-4 + k * 0.9, 0, -12 + R()); s.k.push(b); } return s; },
  draw(s, t, i) { s.k.forEach((b, k) => { b.position.z = -12 + (k % 3) * 0.6 - t * 0.9; b.rotation.y = PI; bob(b, i.globalT * 3, k); b.position.y = Math.abs(Math.sin(i.globalT * 6 + k)) * 0.04; }); cam(s, t, i, [10, 2.2, 0], [0, 3, -20], { push: 0.15, side: 1.5, fov: 42 }); },
  overlay(g, t) { placeTag(g, t, 'ST. GEORGE  ·  AUTUMN'); } });
// b031 "...visits the dinosaur museum." — inside, Tessa at the rail with her class
shot('b031', { init(T) { const W = museum(T), s = { stage: W.st }; s.girl = W.add(ruby(9)); s.girl.position.set(-0.4, -0.4, 2.75); s.girl.rotation.y = PI;
    const R = rng(5); s.k = []; for (let k = 0; k < 6; k++) { const b = W.add(blocky(1.2 + R() * 0.15, ['#3a6ea5', '#4a9a5a', '#d0a030', '#7a5aa0'][k % 4])); b.position.set(-2.6 + k * 0.95 + (k > 1 ? 0.6 : 0), -0.4, 2.8 + R() * 0.5); b.rotation.y = PI; s.k.push(b); } return s; },
  draw(s, t, i) { s.girl.act(i.globalT, 'idle'); s.k.forEach((b, k) => { bob(b, i.globalT, k); b.position.y = -0.4; }); cam(s, t, i, [0.5, 1.8, -2.6], [-0.2, 0.7, 2.6], { push: 0.15, side: 0.8, fov: 42 }); },
  overlay(g, t) { nameTag(g, t, 'TESSA', 'with her class', { at: 0.5 }); } });
// b032/b033 "In the year 2000, a retired eye doctor named Sheldon Johnson was moving dirt on his land."
const DIG = T => { const W = stgeorge(T, { look: 'day' }), s = { stage: W.st, add: W.add, up: [] }; s.l = W.add(loader()); s.l.position.set(0, 0, -14);
  const R = rng(4); for (let k = 0; k < 6; k++) { const p = W.add(mesh(new THREE.ConeGeometry(1.2 + R(), 1 + R() * 0.6, 7), '#b0683e')); p.position.set(-7 + k * 2.8, 0.4, -18 - R() * 3); }
  s.slab = W.add(mesh(new THREE.BoxGeometry(2.4, 0.3, 1.8), '#a8583a')); s.slab.position.set(3.2, 0.15, -12); s.m = W.add(blocky(1.75, '#5a7a9a')); s.m.position.set(-0.1, 1.55, -14.4); dust(s, 0, 0.1, -11.6, 0.2, { r: 0.8 }); return s; };
shot('b032', { init: DIG,
  draw(s, t, i) { tick(s, i); s.l.position.z = -14 + t * 0.5; s.m.position.z = -14.4 + t * 0.5; s.l.bucket.position.y = 0.5 + Math.max(0, Math.sin(t * 1.6)) * 0.4; cam(s, t, i, [10, 3, -4], [0, 1, -14], { push: 0.15, side: 1.2, fov: 40 }); },
  overlay(g, t) { placeTag(g, t, 'ST. GEORGE  ·  2000'); } });
shot('b033', { init: DIG,
  draw(s, t, i) { tick(s, i); s.l.position.z = -13 + t * 0.4; s.m.position.z = -13.4 + t * 0.4; s.l.bucket.position.y = 0.5 + Math.max(0, Math.sin(t * 1.6 + 1)) * 0.4; cam(s, t, i, [4, 2.3, -6], [0, 1.8, -13], { push: 0.15, side: 0.6, fov: 38 }); },
  overlay(g, t) { nameTag(g, t, 'SHELDON JOHNSON', 'retired eye doctor · St. George, 2000', { at: 0.2 }); } });
// b034 "He flipped over a slab of rock." — the slab tips over
const FLIP = T => { const s = DIG(T);
  const pr = [[-0.5, 0.2, 0.1], [0.3, -0.3, -0.1], [0.7, 0.4, 0.2]].map(([x, z, r]) => { const p = s.add(printSlab(0.6, 0.6)); p.position.set(5.6 + x, 0.32, -12 + z); p.rotation.z = r; p.visible = false; return p; }); s.pr = pr; return s; };
shot('b034', { init: FLIP,
  draw(s, t, i) { tick(s, i); const k = ease.inOut(prog(t, 0.2, 1.3)); s.slab.rotation.z = -PI * k; s.slab.position.set(4.4 - 1.2 * Math.cos(PI * k), 0.15 + Math.sin(PI * k) * 1.2, -12);
    s.pr.forEach(p => p.visible = k >= 1); cam(s, t, i, [9, 2.4, -5], [4.4, 0.6, -12], { push: 0.15, side: 0.5, fov: 38 }); } });
// b035 "The underside was covered in footprints."
shot('b035', { init: FLIP,
  draw(s, t, i) { tick(s, i); s.slab.rotation.z = -PI; s.slab.position.x = 5.6; s.pr.forEach(p => p.visible = true); cam(s, t, i, [5.8, 2.4, -10.2], [5.6, 0.3, -12], { push: 0.25, side: 0.4, fov: 38 }); } });
// b036 "The city built a museum right on top of them." — the hall rises
shot('b036', { init(T) { const s = museumOut(T); s.bld.position.z = -16; return s; },
  draw(s, t, i) { const k = ease.out(prog(t, 0.2, 2.2)); s.bld.scale.y = Math.max(0.02, k); cam(s, t, i, [14, 4, 8], [0, 3, -16], { push: 0.1, side: 2, fov: 44 }); } });
// b037 "One trackway there is extremely rare." — the sitting trace in the hall
const SIT = T => { const W = museum(T); W.add(fossil('sit')); return { stage: W.st }; };
shot('b037', { init: SIT, draw(s, t, i) { cam(s, t, i, [-3, 2.4, 3.8], [0, 0, 0.3], { push: 0.2, side: 1, fov: 40 }); s.a = sp(s, V(0, 0.02, 0.6)); },
  overlay(g, t, i, s) { leaderTag(g, t, s.a, [s.a[0] + 340, s.a[1] - 280], 'EXTREMELY RARE', wT(i, /rare/, 1)); } });
// b038 "Around one hundred and ninety-eight million years ago..."
shot('b038', { init: SIT, draw(s, t, i) { cam(s, t, i, [0, 3.2, 3.4], [0, 0, 0], { push: 0.3, side: 1.2, fov: 42 }); },
  overlay(g, t) { card(g, t, { n: 198, pre: '≈ ', unit: 'MILLION YEARS AGO', src: 'Sitting trace: St. George Dinosaur Discovery Site' }); } });
// b039 "...a big meat-eater walked to the edge of the lake." / b040 "And sat down."
const OLD = T => { const s = lake(T, { look: 'dusk', fish: 2 }); s.d = s.add(dilo(6, { tint: '#8a8070' })); s.d.rotation.y = PI * 0.75; return s; };
shot('b039', { init: OLD, draw(s, t, i) { tick(s, i); const k = clamp(t / i.dur); s.d.position.set(-4 + k * 2.6 * 0.707, 0, -4 + k * 2.6 * 0.707); s.d.pose(i.globalT, 'Walk'); cam(s, t, i, [8, 2, -6], [-1, 1.2, -1.5], { push: 0.1, side: 1, fov: 40 }); } });
shot('b040', { init: OLD, draw(s, t, i) { tick(s, i); s.d.position.set(-2.16, 0, -2.16); s.d.pose(Math.min(2.95, t * 1.9), 'Sit'); cam(s, t, i, [4, 1.6, -5], [-2, 0.8, -1.8], { push: 0.15, side: 0.6, fov: 40 }); } });
// b041 "...where its hips..." / b042 "...and hands touched the mud."
shot('b041', { init: SIT, draw(s, t, i) { cam(s, t, i, [0.2, 1.6, 3.2], [0, 0, 0.6], { push: 0.25, side: 0.5, fov: 36 }); s.a = sp(s, V(0, 0.02, 0.85)); },
  overlay(g, t, i, s) { leaderTag(g, t, s.a, [s.a[0] - 380, s.a[1] - 160], 'HIPS', wT(i, /hips/, 1)); } });
shot('b042', { init: SIT, draw(s, t, i) { cam(s, t, i, [0.4, 1.4, 1.0], [0, 0, -0.7], { push: 0.25, side: 0.5, fov: 36 }); s.a = sp(s, V(-0.6, 0.02, -0.85)); },
  overlay(g, t, i, s) { leaderTag(g, t, s.a, [s.a[0] - 300, s.a[1] - 200], 'HANDS', 0.2); } });
// b043 "Nobody knows exactly who made it."
shot('b043', { init: SIT, draw(s, t, i) { cam(s, t, i, [-1, 4.5, 4], [0, 0, 0], { push: 0.2, side: -1.2, fov: 42 }); },
  overlay(g, t) { bigLabel(g, t, 'WHO MADE IT?', E.W / 2, E.H * 0.25, { at: 0.4, size: 90 }); } });
// night river with the age-3 dilo and Tessa (9)
const NR = (T, girl = false) => { const W = stgeorge(T, { look: 'night' }), s = { stage: W.st, add: W.add, up: [] }; s.d = W.add(dilo(2.6)); s.d.position.set(0, 0, MUD - 0.5); s.d.rotation.y = PI / 2;
  const l = new THREE.PointLight('#c4d4ff', 10, 8); l.position.set(1, 2.5, MUD + 1); W.add(l);
  if (girl) { s.g = W.add(ruby(9, { torch: true })); s.g.position.set(-4.5, 0, MUD - 3.5); s.g.rotation.y = 0.9; } return s; };
// b044 "But it was something a lot like you."
shot('b044', { init: T => NR(T), draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [0.5, 1.2, MUD + 3.6], [0, 0.9, MUD - 0.5], { push: 0.15, side: 0.8, fov: 40 }); } });
// b045 "That night, Tessa watches you settle down by the river."
shot('b045', { init: T => NR(T, true), draw(s, t, i) { tick(s, i); s.g.act(i.globalT, 'idle'); s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [-6.5, 1.3, MUD - 6], [-0.5, 0.8, MUD - 0.5], { push: 0.15, side: 0.8, fov: 40 }); } });
// b046 "Hips first." / b047 "Then hands." — the Sit clip, close
shot('b046', { init: T => NR(T), draw(s, t, i) { tick(s, i); s.d.pose(Math.min(1.6, t * 1.4), 'Sit'); cam(s, t, i, [-0.6, 0.7, MUD + 2.0], [-0.4, 0.4, MUD - 0.5], { push: 0.15, side: 0.3, fov: 38 }); } });
shot('b047', { init: T => NR(T), draw(s, t, i) { tick(s, i); s.d.pose(Math.min(2.95, 1.5 + t * 1.1), 'Sit'); cam(s, t, i, [0.6, 0.6, MUD + 1.8], [0.5, 0.25, MUD - 0.5], { push: 0.15, side: 0.3, fov: 38 }); } });
// b048 "Exactly the same." — match cut to the fossil, same angle
shot('b048', { init: SIT, draw(s, t, i) { cam(s, t, i, [0.2, 1.6, 3.2], [0, 0, 0.3], { push: 0.15, side: 0.3, fov: 38 }); },
  overlay(g, t) { stampBox(g, t, '✓ EXACTLY THE SAME', E.W / 2, E.H * 0.25, { at: 0.3, color: '#3aa64a', size: 50 }); } });

// =================== [10 · AGE FIVE] ===================
shot('b049', { init: T => sizeStage(T, 5), draw: sizeDraw, overlay(g, t) { age(g, t, 5); bigLabel(g, t, 'AS LONG AS THE MINIVAN', E.W / 2, E.H * 0.18, { at: 1.4, size: 64 }); } });
// b050 "You weigh about as much as four big rams." — studio: the dilo and four Old Crooks
shot('b050', { init(T) { const s = STU(T, 5); s.d.position.set(-3.2, 0, 0); s.d.rotation.y = PI / 2; s.r = [0, 1, 2, 3].map(k => { const r = s.add(ram()); r.position.set(1.6 + k * 1.1, 0, (k % 2) * 0.5); r.rotation.y = -PI / 2 + 0.3; return r; }); return s; },
  draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); s.r.forEach((r, k) => { r.pose(i.globalT + k * 1.3, 'Stand_Idle_02'); r.visible = t > wT(i, /four/, 1) - 0.2 + k * 0.18; }); cam(s, t, i, [0.8, 2.2, 10], [0.6, 1.1, 0], { push: 0.1, side: 1, fov: 40 }); },
  overlay(g, t, i) { bigLabel(g, t, '≈ 4 BIG RAMS', E.W / 2, E.H * 0.2, { at: wT(i, /four/, 1) + 0.5, size: 80 }); } });
// b051 "And people are starting to notice." — town at dusk, a neighbour looks
const TOWN = (T, look = 'dusk') => { const W = stgeorge(T, { look }), s = { stage: W.st, add: W.add, up: [] }; [-12, 0, 12].forEach((x, k) => { const h = W.add(house(['#d8c8a8', '#c8b098', '#e0d0b8'][k], look !== 'day')); h.position.set(x, 0, -22); }); return s; };
shot('b051', { init(T) { const s = TOWN(T); s.p = s.add(blocky(1.75, '#7a4a3a')); s.p.position.set(2, 0, -16); s.p2 = s.add(blocky(1.7, '#3a5a7a')); s.p2.position.set(-3, 0, -17); return s; },
  draw(s, t, i) { bob(s.p, i.globalT, 0); bob(s.p2, i.globalT, 2); s.p.rotation.y = 0.4 * Math.sin(t); s.p2.rotation.y = -0.3; cam(s, t, i, [3, 1.8, -6], [0, 1.5, -18], { push: 0.15, side: 1, fov: 40 }); } });
// b052 "Footprints in the wash."
shot('b052', { init(T) { const W = stgeorge(T, { look: 'day' }); for (let k = 0; k < 5; k++) { const p = W.add(printSlab(0.8, 0.8, false, 0.9)); p.position.set((k % 2 ? 0.4 : -0.4), 0.016, -10 - k * 1.7); p.rotation.z = PI + (k % 2 ? 0.1 : -0.1); } return { stage: W.st }; },
  draw(s, t, i) { cam(s, t, i, [0.8, 1.5, -6.5], [0, 0, -12], { push: 0.25, side: 0.5, fov: 40 }); },
  overlay(g, t) { placeTag(g, t, 'FOOTPRINTS IN THE WASH'); } });
// b053 "Fish heads on the bank." — fish half hidden in the mud by the reeds
shot('b053', { init(T) { const W = stgeorge(T, { look: 'day' }), s = { stage: W.st, up: [] }; s.f = [0, 1, 2].map(k => { const f = W.add(creature('trout', { length: 0.5 })); f.position.set(-0.6 + k * 0.55, 0.05, RIVER.z - RIVER.w / 2 - 0.6 - (k % 2) * 0.3); f.rotation.set(0, k * 1.3, PI / 2); f.pose(0.2, 'Idle'); return f; }); return s; },
  draw(s, t, i) { cam(s, t, i, [0.4, 1.1, RIVER.z - RIVER.w / 2 - 2.8], [0, 0, RIVER.z - RIVER.w / 2 - 0.6], { push: 0.25, side: 0.4, fov: 38 }); },
  overlay(g, t) { placeTag(g, t, 'FISH HEADS ON THE BANK'); } });
// b054 "A missing pool float." — a backyard pool, empty
shot('b054', { init(T) { const s = TOWN(T, 'day'); const rim = s.add(mesh(new THREE.BoxGeometry(6.4, 0.3, 4.4), '#e8e4dc')); rim.position.set(0, 0.15, -14); const w = s.add(new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.MeshStandardMaterial({ color: '#3ab0d0', roughness: 0.1, metalness: 0.2 }))); w.rotation.x = -PI / 2; w.position.set(0, 0.31, -14); s.w = w;
    const rope = s.add(mesh(new THREE.TorusGeometry(0.6, 0.02, 6, 30), '#ff8fb0')); rope.rotation.x = PI / 2; rope.position.set(1.4, 0.33, -13.2); rope.visible = false; return s; },
  draw(s, t, i) { s.w.position.y = 0.31 + Math.sin(i.globalT * 2) * 0.005; cam(s, t, i, [4, 3, -8], [0, 0.3, -14], { push: 0.2, side: 1, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, 'MISSING: POOL FLOAT', E.W / 2, E.H * 0.3, { at: 0.35, color: '#f2a33a', size: 50 }); } });
// orchard behind the house: rows of small round trees
const ORCH = T => { const W = stgeorge(T, { look: 'dusk' }), s = { stage: W.st, add: W.add, up: [] }; for (let x = -3; x <= 3; x++) for (let z = 0; z < 3; z++) { const tr = new THREE.Group(); tr.add(mesh(new THREE.CylinderGeometry(0.1, 0.14, 1.4, 6), '#5a4030')).position.y = 0.7; tr.add(mesh(new THREE.IcosahedronGeometry(1.1, 0), '#5a7a38')).position.y = 1.9; W.add(tr).position.set(x * 3.4, 0, -16 - z * 3.4); } return s; };
// b055 "Tessa is fourteen now." — Tessa at 14 walks with a fish
shot('b055', { init(T) { const s = ORCH(T); s.g = s.add(ruby(14)); s.f = s.add(creature('trout', { length: 0.45 })); return s; },
  draw(s, t, i) { tick(s, i); s.g.position.set(-3 + t * 0.9, 0, -11); s.g.rotation.y = PI / 2; s.g.act(i.globalT, 'walk'); s.g.updateMatrixWorld(true); const h = boneAt(s.g, /RightHand/); s.f.position.set(h.x, h.y - 0.1, h.z + 0.1); s.f.rotation.set(PI / 2, 0, PI / 2); s.f.pose(0, 'Idle');
    cam(s, t, i, [s.g.position.x + 0.5, 1.4, -6.5], [s.g.position.x, 1.1, -11], { push: 0.12, side: 0.4, fov: 40 }); },
  overlay(g, t) { nameTag(g, t, 'TESSA', 'now 14', { at: 0.3 }); } });
// b056 "She leaves fish for you behind the old orchard."
shot('b056', { init(T) { const s = ORCH(T); s.g = s.add(ruby(14)); s.g.position.set(1.0, 0, -12); s.g.rotation.y = -PI * 0.75; s.f = [0, 1].map(k => { const f = s.add(creature('trout', { length: 0.45 })); f.position.set(0.3 + k * 0.4, 0.05, -12.8 - k * 0.2); f.rotation.set(0, k, PI / 2); f.pose(0.1, 'Idle'); return f; }); return s; },
  draw(s, t, i) { tick(s, i); s.g.act(i.globalT, 'idle'); cam(s, t, i, [3.6, 1.3, -9], [0.6, 0.5, -12.6], { push: 0.15, side: 0.8, fov: 40 }); },
  overlay(g, t) { placeTag(g, t, 'BEHIND THE OLD ORCHARD'); } });
// b057 "You still can't catch one yourself." — a snap at the water, a miss
shot('b057', { init(T) { const W = stgeorge(T, { look: 'dusk' }), s = { stage: W.st, add: W.add, up: [] }; s.d = W.add(dilo(5)); s.d.position.set(0, 0, RIVER.z - RIVER.w / 2 - 0.6); s.d.rotation.y = 0.2; dust(s, 0.6, 0, RIVER.z - RIVER.w / 2 + 2.4, 0.6, { col: '#e8eef4', r: 0.6, n: 18 }); s.f = W.add(creature('trout', { length: 0.6 })); return s; },
  draw(s, t, i) { tick(s, i); s.d.pose(Math.max(0, t - 0.2), 'Bite'); s.f.position.set(0.6 + t * 1.6, -0.3, RIVER.z - RIVER.w / 2 + 2.4); s.f.rotation.y = PI / 2; s.f.pose(i.globalT, 'Surge_Swim'); cam(s, t, i, [-5, 2.2, RIVER.z - 2], [0.2, 1.2, RIVER.z - RIVER.w / 2 + 1], { push: 0.15, side: 0.8, fov: 40 }); } });
// b058 "So you live on hers." — eating at the orchard
shot('b058', { init(T) { const s = ORCH(T); s.d = s.add(dilo(5)); s.d.position.set(0.5, 0, -11); s.d.rotation.y = PI * 0.7; s.f = s.add(creature('trout', { length: 0.45 })); return s; },
  draw(s, t, i) { tick(s, i); s.d.pose(t * 0.9 % 1.25, 'Bite'); const j = jaw(s.d); s.f.position.set(j.x, Math.max(0.05, j.y - 0.1), j.z); s.f.rotation.set(0, 0, PI / 2); s.f.pose(0, 'Idle'); cam(s, t, i, [4.5, 1.8, -6.5], [0.8, 1.2, -11], { push: 0.15, side: 0.6, fov: 40 }); } });
// b059 "Fisher, two. Hunter, one."
shot('b059', { init(T) { const s = ORCH(T); s.d = s.add(dilo(5)); s.d.position.set(0.5, 0, -11); s.d.rotation.y = PI * 0.7; return s; },
  draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [5, 2, -6], [0.5, 1.4, -11], { push: 0.1, side: -0.8, fov: 40 }); },
  overlay(g, t, i) { bigPill(g, t, 2, 1); } });
// dusk road: grandpa (farmer) by the roadside, the dilo crossing
const ROAD = T => { const W = stgeorge(T, { look: 'dusk' }), s = { stage: W.st, add: W.add, up: [] }; const r = W.add(new THREE.Mesh(new THREE.PlaneGeometry(400, 6), new THREE.MeshStandardMaterial({ color: '#2e2c2c', roughness: 0.9 }))); r.rotation.x = -PI / 2; r.position.set(0, 0.01, -16); r.receiveShadow = true;
  for (let x = -60; x < 60; x += 4) { const d = W.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 0.15), new THREE.MeshBasicMaterial({ color: '#c8a040' }))); d.rotation.x = -PI / 2; d.position.set(x, 0.02, -16); }
  s.f = W.add(creature('farmer', { length: 1.75, ground: true })); s.f.position.set(-3, 0, -11.5); s.f.rotation.y = PI * 0.85; s.d = W.add(dilo(5)); s.d.rotation.y = 0; return s; };
shot('b060', { init: ROAD, draw(s, t, i) { tick(s, i); s.f.pose(i.globalT, 'Idle'); s.d.position.set(2, 0, -21 + t * 2.25 * 1.0); s.d.pose(i.globalT, 'Walk'); cam(s, t, i, [-5.5, 1.7, -7.5], [0, 1.4, -17], { push: 0.1, side: 0.6, fov: 40 }); } });
// b061 "He takes off his cap." — grandpa close, cap comes off (a cap mesh we move)
shot('b061', { init(T) { const s = ROAD(T); s.cap = s.add(mesh(new THREE.SphereGeometry(0.12, 14, 8, 0, PI * 2, 0, PI / 2), '#3a5a8a')); s.cap.scale.set(1, 0.6, 1.15); return s; },
  draw(s, t, i) { tick(s, i); s.f.pose(i.globalT, 'Idle'); s.d.position.set(2, 0, -13); s.d.pose(i.globalT, 'Walk'); const h = head(s.f), k = ease.inOut(prog(t, 0.4, 1.2)); s.cap.position.set(h.x + k * 0.25, h.y + 0.12 + k * 0.05 - k * 0.55, h.z + k * 0.15); s.cap.rotation.x = -k * 1.2;
    cam(s, t, i, [h.x - 0.4, h.y, h.z - 1.8], [h.x, h.y - 0.1, h.z], { push: 0.15, side: 0.3, fov: 38 }); } });
// b062 '"Big emu," he says.' — the dilo walks on, stamp
shot('b062', { init: ROAD, draw(s, t, i) { tick(s, i); s.f.pose(i.globalT, 'Idle'); s.d.position.set(2, 0, -11 + t * 1.0); s.d.pose(i.globalT, 'Walk'); cam(s, t, i, [-4.5, 1.6, -9.5], [0.5, 1.6, -10], { push: 0.1, side: 0.6, fov: 42 }); },
  overlay(g, t, i) { stampBox(g, t, 'BIG EMU', E.W * 0.62, E.H * 0.25, { at: wT(i, /emu/, 0.3), color: '#f2a33a', size: 64 }); } });

// =================== [11 · THE FLOOD] ===================
// b063 "Then winter brings rain."
shot('b063', { init: T => flood(T, { level: -0.05, wide: 1, brown: false }), draw(s, t, i) { tick(s, i); cam(s, t, i, [-6, 2.0, -6], [4, 0.6, 6], { push: 0.12, side: 1, fov: 42 }); },
  overlay(g, t) { placeTag(g, t, 'WINTER'); } });
// mountains: snowy peaks in rain
const MTN = T => { const st = T.stage({ sky: ['#5a6068', '#7a8088'], fog: [60, 900], fogColor: '#6a7078', keyColor: '#d8dce4', keyIntensity: 1.2, keyPos: [-30, 50, -20], ambient: 1.0, ambientSky: '#c0c8d0', shadowSize: 30, bloom: 0.1 }), s = { stage: st, add: st.add, up: [] }; st.camera.far = 2000; st.camera.updateProjectionMatrix(); const R = rng(9);
  const g = st.add(new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), mat('#6a5a4a'))); g.rotation.x = -PI / 2; s.caps = [];
  for (let k = 0; k < 9; k++) { const h = 120 + R() * 140, r = 120 + R() * 90, x = -500 + k * 125 + R() * 40, z = -700 - R() * 200; const m = st.add(mesh(new THREE.ConeGeometry(r, h, 7), '#5a5048')); m.position.set(x, h / 2, z); const c = st.add(mesh(new THREE.ConeGeometry(r * 0.45, h * 0.45, 7), '#f2f4f8')); c.position.set(x, h - h * 0.225 + 0.5, z); c.h = h; s.caps.push(c); }
  rain(s, [0, 0, -40], { r: 40 }); return s; };
shot('b064', { init: MTN, draw(s, t, i) { tick(s, i); cam(s, t, i, [0, 8, 0], [0, 120, -700], { push: 0.05, side: 10, fov: 40 }); },
  overlay(g, t) { placeTag(g, t, 'WARM RAIN  ·  DEEP SNOW'); } });
// b065 "The snow melts all at once..." — the caps shrink
shot('b065', { init: MTN, draw(s, t, i) { tick(s, i); const k = ease.inOut(clamp(t / i.dur)); s.caps.forEach(c => { c.scale.setScalar(1 - 0.7 * k); c.position.y = c.h - c.h * 0.225 * (1 - 0.7 * k) + 0.5; }); cam(s, t, i, [40, 12, -100], [0, 140, -700], { push: 0.08, side: 10, fov: 38 }); } });
// b066 "...and the river rises brown and fast."
shot('b066', { init(T) { const s = flood(T, { level: -0.05, wide: 1 }); logs(s, 6, [3, 9], 0.1, 3); return s; },
  draw(s, t, i) { tick(s, i); const k = ease.inOut(clamp(t / i.dur)), w = s.w; if (w) { w.position.y = -0.05 + k * 0.45; w.scale.y = 1 + k * 2.2; } cam(s, t, i, [-4, 1.4, -5], [3, 0.4, 6], { push: 0.15, side: 0.6, fov: 42 }); } });
// b067 "It's happened here before." — wide flooded valley
shot('b067', { init(T) { const s = flood(T, { level: 0.4, wide: 5 }); logs(s, 10, [-6, 18], 0.45, 3.5); [-30, -12, 20].forEach(x => s.add(house('#c8b098')).position.set(x, 0, -24)); return s; },
  draw(s, t, i) { tick(s, i); cam(s, t, i, [-30, 14, -30], [0, 0, 5], { push: 0.1, side: 4, fov: 42 }); } });
// b068 BREAKING frame over the flood with houses at the bank
shot('b068', { init(T) { const s = flood(T, { level: 0.4, wide: 5 }); logs(s, 10, [-6, 18], 0.45, 3.5); const h = s.add(house('#c8b098')); h.position.set(4, -0.6, -3); h.rotation.z = 0.05; s.add(house('#d8c8a8')).position.set(-12, 0, -8); return s; },
  draw(s, t, i) { tick(s, i); cam(s, t, i, [-14, 5, 14], [0, 1, -4], { push: 0.1, side: 2, fov: 40, shake: 0.03 }); },
  overlay(g, t) { camFrame(g, t, { kind: 'live', stamp: 'JAN 2005' }); camFrame(g, t, { kind: 'breaking', label: 'SANTA CLARA RIVER FLOOD' }); } });
// b069 the data card / b070 the count
shot('b069', { init(T) { const s = flood(T, { level: 0.4, wide: 5 }); logs(s, 10, [-6, 18], 0.45, 3.5); return s; }, draw(s, t, i) { tick(s, i); cam(s, t, i, [-20, 8, -14], [0, 0, 5], { push: 0.1, side: 2, fov: 42 }); },
  overlay(g, t) { card(g, t, { val: 'JANUARY 2005', unit: 'SANTA CLARA RIVER FLOOD', sub: 'right next to St. George', src: 'Santa Clara River flood, Washington County, Utah, Jan 2005' }); } });
shot('b070', { init(T) { const s = flood(T, { level: 0.4, wide: 5 }); logs(s, 10, [-6, 18], 0.45, 3.5); return s; }, draw(s, t, i) { tick(s, i); cam(s, t, i, [-20, 8, 14], [0, 0, 0], { push: 0.1, side: -2, fov: 42 }); },
  overlay(g, t) { card(g, t, { n: 30, pre: '≈ ', unit: 'HOMES LOST', src: 'Santa Clara River flood, Jan 2005' }); } });
// the flood bank: the dilo (5 m) on the cut bank above the brown water
const FB = (T, o = {}) => { const s = flood(T, { level: 0.3, wide: 3.4, ...o }); bank(s, -5); logs(s, 8, [-2, 10], 0.35, 3); s.d = s.add(dilo(5)); s.d.position.set(0, 1.0, -7.5); s.d.rotation.y = PI / 2; return s; };
shot('b071', { init: T => FB(T), draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [3, 0.9, -2.6], [0.5, 2.4, -7.5], { push: 0.12, side: 0.8, fov: 42 }); },
  overlay(g, t) { placeTag(g, t, 'BIGGEST ANIMAL FOR 100 MILES'); } });
shot('b072', { init: T => FB(T), draw(s, t, i) { tick(s, i); const x = -6 + t * 7; s.d.position.set(x, 1.0, -7.5); s.d.pose(i.globalT, 'Run'); cam(s, t, i, [x + 1, 2.0, -1.5], [x + 1.5, 1.8, -7.5], { push: 0.05, side: 0.3, fov: 46, shake: 0.03 }); } });
// b073 "The bank collapses under you."
shot('b073', { init(T) { const s = FB(T); s.ch = s.add(mesh(new THREE.BoxGeometry(6, 1.0, 2.4), '#6a4430')); s.ch.position.set(0, 0.5, -3.8); s.d.position.z = -4.2; dust(s, 0, 0.4, -2.8, 0.3, { col: '#8a6a50', r: 1.2 }); return s; },
  draw(s, t, i) { tick(s, i); const k = ease.in(prog(t, 0.2, 1.2)); s.ch.position.set(0, 0.5 - k * 0.9, -3.8 + k * 1.0); s.ch.rotation.x = k * 0.6; s.d.position.set(0, 1.0 - k * 1.1, -4.2 + k * 1.3); s.d.rotation.z = -k * 0.3; s.d.pose(i.globalT, 'Run');
    cam(s, t, i, [6, 1.8, 2], [0, 0.8, -4], { push: 0.1, side: 0.4, fov: 42, shake: 0.06 }); } });
// b074 "The current rolls you over."
shot('b074', { init: T => FB(T), draw(s, t, i) { tick(s, i); s.d.position.set(-2 + t * 2.5, 0.0, 1.5); s.d.rotation.set(0, PI / 2, t * 2.2); s.d.pose(i.globalT, 'Swim'); cam(s, t, i, [t * 2.5 - 1, 2.6, 6.5], [t * 2.5 - 1.5, 0.2, 1.5], { push: 0.1, side: 0.3, fov: 44, shake: 0.06 }); } });
// b075 "A cottonwood trunk swings past."
shot('b075', { init(T) { const s = FB(T); s.tr = s.add(trunk()); return s; },
  draw(s, t, i) { tick(s, i); s.d.position.set(1, 0.0, 2.5); s.d.rotation.set(0, PI / 2, 0.4 + Math.sin(t * 3) * 0.2); s.d.pose(i.globalT, 'Swim'); s.tr.position.set(-6 + t * 4, 0.35, 1.4); s.tr.rotation.y = 0.8 - t * 0.5; cam(s, t, i, [-1, 1.6, 7.5], [0, 0.4, 2], { push: 0.1, side: 0.5, fov: 42, shake: 0.05 }); } });
// b076 "You hook your claws into it."
const HOLD = T => { const s = FB(T); s.tr = s.add(trunk()); s.tr.position.set(0, 0.35, 2.0); s.tr.rotation.y = 0.1; s.d.position.set(0.5, 0.0, 2.9); s.d.rotation.set(0, PI * 0.95, 0); return s; };
shot('b076', { init: HOLD, draw(s, t, i) { tick(s, i); s.d.pose(0.4 + Math.min(t, 0.5) * 0.3, 'Swim'); s.tr.rotation.z = Math.sin(t * 2.4) * 0.05; const h = hand(s.d); cam(s, t, i, [h.x + 1.6, h.y + 0.7, h.z + 1.6], [h.x, h.y, h.z], { push: 0.25, side: 0.3, fov: 38, shake: 0.03 }); s.a = sp(s, h); },
  overlay(g, t, i, s) { leaderTag(g, t, s.a, [s.a[0] + 280, s.a[1] - 220], 'CLAWS', wT(i, /claws/, 0.5)); } });
// b077 "Everything pulls."
shot('b077', { init(T) { const s = HOLD(T); logs(s, 10, [0, 6], 0.35, 6); return s; }, draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Swim'); s.d.rotation.z = Math.sin(t * 7) * 0.12; s.tr.rotation.z = Math.sin(t * 5) * 0.08; cam(s, t, i, [-3, 1.4, 6], [0, 0.4, 2.4], { push: 0.15, side: 0.4, fov: 44, shake: 0.09 }); } });
// b078 "You hold on."
shot('b078', { init: HOLD, draw(s, t, i) { tick(s, i); s.d.pose(0.6, 'Swim'); s.d.rotation.z = Math.sin(t * 3) * 0.05; const h = head(s.d); cam(s, t, i, [h.x - 1.2, h.y + 0.4, h.z + 1.8], [h.x, h.y, h.z], { push: 0.2, side: 0.3, fov: 38, shake: 0.03 }); } });
// b079 "Just like that first night." — memory: the hatchling clinging to a reed stem in the night river
shot('b079', { init(T) { const W = stgeorge(T, { look: 'night' }), s = { stage: W.st, up: [] }; s.d = W.add(dilo(0.4)); s.d.position.set(0, -0.05, RIVER.z - RIVER.w / 2 + 0.6); s.d.rotation.y = PI * 0.9;
    const br = W.add(mesh(new THREE.CylinderGeometry(0.02, 0.03, 1.6, 6), '#5a4632')); br.rotation.z = PI / 2; br.position.set(0, 0.03, RIVER.z - RIVER.w / 2 + 0.45); const l = new THREE.PointLight('#c4d4ff', 4, 3); l.position.set(0.5, 0.6, RIVER.z - 1); W.add(l); return s; },
  draw(s, t, i) { s.d.pose(i.globalT, 'Swim'); s.d.rotation.z = Math.sin(t * 4) * 0.1; cam(s, t, i, [0.5, 0.35, RIVER.z - RIVER.w / 2 - 0.6], [0, 0.02, RIVER.z - RIVER.w / 2 + 0.55], { push: 0.2, side: 0.2, fov: 38 }); },
  overlay(g) { memory(g); } });
// b080 "By morning, you crawl out a mile downstream."
shot('b080', { init(T) { const s = flood(T, { level: 0.05, wide: 1.6, rainy: false }); s.stage.scene.background = new THREE.Color('#b8b0a0'); s.stage.scene.fog.color.set('#b8b0a0'); s.stage.sun.intensity = 1.6; s.d = s.add(dilo(5)); return s; },
  draw(s, t, i) { tick(s, i); const k = clamp(t / i.dur); s.d.position.set(0, Math.min(0, -0.5 + k * 0.8), RIVER.z - RIVER.w / 2 + 1.2 - k * 3.2); s.d.rotation.y = PI; s.d.pose(i.globalT, 'Walk', 0.6); cam(s, t, i, [-5, 1.4, RIVER.z - RIVER.w / 2 - 7], [0, 1.2, RIVER.z - RIVER.w / 2 - 1], { push: 0.12, side: 0.6, fov: 40 }); },
  overlay(g, t) { placeTag(g, t, '1 MILE DOWNSTREAM  ·  MORNING'); } });
// b081 "The town was moved to high ground." — houses on a rise, block figures, no water reaching them
shot('b081', { init(T) { const s = TOWN(T, 'day'); const hill = s.add(mesh(new THREE.CylinderGeometry(14, 22, 4, 10), '#9a5a3a')); hill.position.set(0, 2, -40); const R = rng(7); s.p = []; for (let k = 0; k < 9; k++) { const b = s.add(blocky(1.2 + R() * 0.6, ['#3a6ea5', '#c0503a', '#4a9a5a', '#d0a030', '#7a5aa0'][k % 5])); b.position.set(-8 + k * 2, 4, -34 - R() * 4); s.p.push(b); } return s; },
  draw(s, t, i) { s.p.forEach((b, k) => { bob(b, i.globalT, k); b.position.y = 4; }); cam(s, t, i, [10, 4, -6], [0, 4, -36], { push: 0.15, side: 1.5, fov: 40 }); },
  overlay(g, t) { placeTag(g, t, 'HIGH GROUND'); } });
// b082 "Everybody's safe."
shot('b082', { init(T) { const s = TOWN(T, 'day'); const R = rng(8); s.p = []; for (let k = 0; k < 6; k++) { const b = s.add(blocky(1.2 + R() * 0.6, ['#3a6ea5', '#c0503a', '#4a9a5a'][k % 3])); b.position.set(-4 + k * 1.6, 0, -15 - R() * 2); s.p.push(b); } return s; },
  draw(s, t, i) { s.p.forEach((b, k) => bob(b, i.globalT * 2, k)); cam(s, t, i, [0, 2, -6], [0, 1.2, -16], { push: 0.15, side: 0.6, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, "✓ EVERYBODY'S SAFE", E.W / 2, E.H * 0.25, { at: 0.2, color: '#3aa64a', size: 52 }); } });
// b083 "You're the only one who went for a swim." — dripping on the bank, spray
shot('b083', { init(T) { const s = flood(T, { level: 0.05, wide: 1.6, rainy: false }); s.stage.scene.background = new THREE.Color('#b8b0a0'); s.stage.scene.fog.color.set('#b8b0a0'); s.stage.sun.intensity = 1.6; s.d = s.add(dilo(5)); s.d.position.set(0, 0, MUD - 1); s.d.rotation.y = -PI / 2; dust(s, 0, 1.2, MUD - 1, 0.4, { col: '#dfe8f0', r: 1.4, n: 20 }); return s; },
  draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); s.d.rotation.z = t > 0.4 && t < 1.4 ? Math.sin(t * 30) * 0.03 : 0; cam(s, t, i, [-1, 1.8, MUD + 5], [0, 1.3, MUD - 1], { push: 0.12, side: 0.8, fov: 40 }); } });

// =================== [12 · AGE EIGHT + THE REMATCH] ===================
shot('b084', { init: T => sizeStage(T, 7), draw: sizeDraw, overlay(g, t) { age(g, t, 8); bigLabel(g, t, 'FULLY GROWN', E.W / 2, E.H * 0.18, { at: 1.0, size: 70 }); } });
shot('b085', { init: T => sizeStage(T, 7), draw(s, t, i) { sizeDraw(s, t, i); },
  overlay(g, t, i) { age(g, 9, 8); card(g, t, { val: 'SEVEN METRES', unit: '≈ 400 KG', src: 'size: Marsh & Rowe 2020 · weight: our estimate', dim: false }); } });
shot('b086', { init: T => sizeStage(T, 7), draw(s, t, i) { sizeDraw(s, t, i, { fov: 30 }); s.v0 = sp(s, V(-1.6, 0.1, SZ - 2.55)); s.v1 = sp(s, V(-1.6, 0.1, SZ + 2.55)); s.v2 = sp(s, V(-1.6, 0.1, SZ + 5.1)); },
  overlay(g, t, i, s) { age(g, 9, 8); const k = ease.out(prog(t, 0.3, 1.3)); g.save(); g.lineWidth = 8; g.strokeStyle = '#f2a33a'; g.beginPath(); g.moveTo(...s.v0); g.lineTo(s.v0[0] + (s.v2[0] - s.v0[0]) * k, s.v0[1] + (s.v2[1] - s.v0[1]) * k); g.stroke();
    g.fillStyle = '#f2a33a'; [s.v0, s.v1, s.v2].forEach((p, j) => { if (k * 2 >= j) { g.fillRect(p[0] - 4, p[1] - 22, 8, 44); } }); g.restore(); bigLabel(g, t, 'A MINIVAN AND A HALF', E.W / 2, E.H * 0.18, { at: 0.8, size: 64 }); } });
// rematch set: the adult dilo and the old ram on the ledge
const RM = T => { const s = SO(T, 'dusk', 7); s.d.position.set(-6, TOP, -13); s.r.position.set(3.5, TOP, -13); return s; };
shot('b087', { init: RM, draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); s.r.pose(i.globalT, 'Stand_Idle_02'); cam(s, t, i, [-1, TOP + 2.0, -3], [-1, TOP + 1, -13], { push: 0.12, side: 1, fov: 42 }); } });
shot('b088', { init: RM, draw(s, t, i) { tick(s, i); s.r.position.x = 3.5 - t * 0.3; s.r.pose(i.globalT, 'WalkSlow', 0.7); cam(s, t, i, [2.0, TOP + 0.9, -10.6], [s.r.position.x, TOP + 0.7, -13], { push: 0.2, side: 0.3, fov: 36 }); },
  overlay(g, t, i) { bigLabel(g, t, 'OLDER. SLOWER.', E.W / 2, E.H * 0.2, { at: 0.2, size: 70 }); } });
// b089 / b090 "He charges anyway." — fast cuts
shot('b089', { init(T) { const s = RM(T); dust(s, 3.5, TOP, -13, 0.1, { r: 0.6 }); return s; }, draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); s.r.position.x = 3.5 - t * 5; s.r.pose(i.globalT, 'Sprint'); cam(s, t, i, [s.r.position.x - 1, TOP + 0.6, -10.2], [s.r.position.x, TOP + 0.6, -13], { push: 0.05, side: 0.2, fov: 44, shake: 0.03 }); } });
shot('b090', { init: RM, draw(s, t, i) { tick(s, i); s.r.position.x = -1.5 - t * 5; s.r.pose(i.globalT, 'Sprint'); const h = head(s.d); cam(s, t, i, [h.x + 0.4, h.y, h.z + 0.4], [s.r.position.x, TOP + 0.6, -13], { push: 0.1, side: 0.1, fov: 46, shake: 0.04 }); } });
// b091 "Last time, you stood on the edge." — memory: age three at the brink
shot('b091', { init(T) { const s = SO(T); s.d.position.set(-8.3, TOP, -12); return s; }, draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); s.r.pose(i.globalT, 'Stand_Idle_02'); s.r.position.x = -4; cam(s, t, i, [-12, 0.8, -6], [-7, TOP + 0.5, -12], { push: 0.12, side: 0.6, fov: 40 }); },
  overlay(g) { memory(g); } });
// b092 "This time, you step aside."
shot('b092', { init: RM, draw(s, t, i) { tick(s, i); const k = ease.inOut(prog(t, 0.2, 1.2)); s.d.position.set(-6, TOP, -13 - k * 3); s.d.pose(i.globalT, 'Walk'); s.r.position.x = 0 - t * 4; s.r.pose(i.globalT, 'Sprint'); cam(s, t, i, [-2, TOP + 2.5, -3], [-4, TOP + 0.8, -14], { push: 0.1, side: 0.6, fov: 44 }); } });
// b093 "He skids past."
shot('b093', { init(T) { const s = RM(T); dust(s, -7.5, TOP, -13, 0.2, { r: 0.8 }); s.d.position.z = -16; return s; }, draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); const k = ease.out(clamp(t / 1.0)); s.r.position.x = -5 - k * 3; s.r.rotation.z = -k * 0.15; s.r.pose(i.globalT, k < 1 ? 'Trot' : 'Stand_Idle_02'); cam(s, t, i, [-7, TOP + 0.8, -8.5], [-7.5, TOP + 0.4, -13], { push: 0.1, side: 0.5, fov: 42, shake: 0.03 }); } });
// b094 "You pin him..." / b095 "...with those three-fingered hands."
const PIN = T => { const s = RM(T); s.r.position.set(-7.6, TOP, -13); s.r.rotation.y = 0; s.d.position.set(-6.8, TOP, -16.2); s.d.rotation.y = -0.15; return s; };
shot('b094', { init: PIN, draw(s, t, i) { tick(s, i); s.r.pose(i.globalT, 'Lying_Breathing_01'); s.d.pose(0.5 + Math.min(t, 0.6) * 0.4, 'Bite'); cam(s, t, i, [-2.5, TOP + 1.8, -9.5], [-7.2, TOP + 0.8, -14.2], { push: 0.15, side: 0.5, fov: 40, shake: t < 0.3 ? 0.03 : 0 }); } });
shot('b095', { init: PIN, draw(s, t, i) { tick(s, i); s.r.pose(i.globalT, 'Lying_Breathing_01'); s.d.pose(0.74, 'Bite'); const h = hand(s.d); cam(s, t, i, [h.x + 1.5, h.y + 0.4, h.z + 1.6], [h.x, h.y - 0.2, h.z], { push: 0.2, side: 0.3, fov: 38 }); s.a = sp(s, h); },
  overlay(g, t, i, s) { leaderTag(g, t, s.a, [s.a[0] + 300, s.a[1] - 230], 'THREE-FINGERED HANDS', wT(i, /three/, 0.3)); } });
// b096 "One bite would end it." — menace push into the jaws over the ram
shot('b096', { init: PIN, draw(s, t, i) { tick(s, i); s.r.pose(i.globalT, 'Lying_Breathing_01'); s.d.pose(0.3 + Math.min(t * 0.25, 0.3), 'Bite'); const h = head(s.d); cam(s, t, i, [h.x + 2.2, h.y + 0.3, h.z + 1.4], [h.x, h.y - 0.3, h.z + 0.6], { push: 0.4, side: 0.2, fov: 38 }); } });
// b097 "You let him go." — the dilo steps back, the ram gets up and trots off
shot('b097', { init: PIN, draw(s, t, i) { tick(s, i); const k = ease.inOut(prog(t, 0, 0.9)); s.d.position.set(-6.8, TOP, -16.2 - k * 1.2); s.d.pose(i.globalT, 'Idle'); s.r.pose(Math.min(3.1, t * 2.4), 'Trans_Lying_to_Stand');
    cam(s, t, i, [-1.5, TOP + 2.2, -8], [-7, TOP + 0.8, -14.5], { push: 0.1, side: 0.8, fov: 42 }); } });
// b098 "Hunter, two. Fisher, two."
shot('b098', { init(T) { const s = RM(T); s.d.position.set(-6, TOP, -14); return s; }, draw(s, t, i) { tick(s, i); s.d.pose(i.globalT, 'Idle'); s.r.rotation.y = PI / 2; s.r.position.x = -3 + t * 1.6; s.r.pose(i.globalT, 'Trot'); cam(s, t, i, [-3, TOP + 2.2, -4], [-3, TOP + 1.0, -14], { push: 0.1, side: 1, fov: 42 }); },
  overlay(g, t) { bigPill(g, t, 2, 2); } });
