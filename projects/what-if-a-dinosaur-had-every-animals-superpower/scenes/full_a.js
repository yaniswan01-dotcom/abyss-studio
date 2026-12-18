// Full video f01-f15 (0-62.7 s): the lab at night, CCTV, the egg hatches, "that's you", body plan, the five-powers board.
import * as THREE from 'three';
import { registerShot, E, ease, prog, clamp, lerp, text, rng, rr } from '/engine/core.js';
import { canvasTex } from '/engine/three-kit.js';
import { leaderTag } from '/engine/hud2d.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { creature } from '/project/scenes/models.js';
import { montana } from '/project/scenes/montana.js';
import { hybrid } from '/project/scenes/hybrid.js';
import { animate } from '/project/scenes/animal_motion.js';
import { grassField, sage, florAnimate } from '/project/scenes/flora.js';
import { V, cam, mesh, toScreen } from '/project/scenes/sets.js';

const shot = (id, def) => registerShot(id, { kind: '3d', ...def });
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, metalness: 0, ...o });
const glowM = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
const put = (p, o) => { p.add(o); return o; };
const fade = (t, a, b, f = 0.45) => clamp(Math.min((t - a) / f, (b - t) / f));
const SH = id => E.shots.find(s => s.id === id) || { start: 0, end: 1 };
const wAt = (re, from, to = from + 30) => { const w = (E.words || []).find(w => w.start >= from && w.start < to && re.test(w.word)); return w ? w.start : null; };
const SP = {}; /* screen points written by draw() for this frame's overlay() */
const scrOf = (s, v) => { s.stage.camera.updateMatrixWorld(); return toScreen(v, s.stage.camera); };
function caption(g, t, str, { a = 0.5, b = 3.6, y = E.H * 0.8, size = 46, sub = '' } = {}) {
  const k = fade(t, a, b); if (k <= 0) return; const rise = (1 - ease.out(clamp((t - a) / 0.8))) * 14;
  g.save(); g.globalAlpha *= k; g.font = `600 ${size}px "Montserrat"`; if ('letterSpacing' in g) g.letterSpacing = `${size * 0.28}px`;
  const w = g.measureText(str).width / 2 + 40; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(E.W / 2 - w - 90, y + rise - 1, 70, 2); g.fillRect(E.W / 2 + w + 20, y + rise - 1, 70, 2); g.restore();
  text(g, str, E.W / 2 + size * 0.14, y + rise, { size, font: 'Montserrat', weight: 600, spacing: size * 0.28, alpha: k, glow: 22, glowColor: 'rgba(0,0,0,.85)' });
  if (sub) text(g, sub, E.W / 2, y + rise + size * 0.95, { size: size * 0.55, font: 'Montserrat', weight: 600, spacing: 5, alpha: k * 0.95, color: '#ffd9b0', glow: 14, glowColor: 'rgba(0,0,0,.8)' });
}
/* additive soft dot texture (steam, moths, sparkles) */
let DOT; const dot = () => DOT ||= canvasTex(64, 64, (c, w, h) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
const sprite = (color, op = 1) => new THREE.Sprite(new THREE.SpriteMaterial({ map: dot(), color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));

// ================= f01 the field lab at night, at the edge of the badlands =================
const LAB = V(5, 0, 236); /* well south of the ranch, so the ranch stays behind the camera */
function siding(R, base = '#8d9396') {
  return canvasTex(512, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) { const gr = c.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, 'rgba(255,255,255,.18)'); gr.addColorStop(0.5, 'rgba(0,0,0,.05)'); gr.addColorStop(1, 'rgba(0,0,0,.28)'); c.fillStyle = gr; c.fillRect(x, 0, 16, h); }
    for (let k = 0; k < 40; k++) { const x = R() * w, l = 30 + R() * 160; const gr = c.createLinearGradient(0, h - l, 0, h); gr.addColorStop(0, 'rgba(90,60,35,0)'); gr.addColorStop(1, `rgba(90,60,35,${0.25 + R() * 0.3})`); c.fillStyle = gr; c.fillRect(x, h - l, 4 + R() * 14, l); } /* rust streaks and dirt splash */
    for (let k = 0; k < 300; k++) { c.fillStyle = `rgba(40,30,20,${R() * 0.25})`; c.fillRect(R() * w, R() * h, 2, 2); }
    c.fillStyle = 'rgba(60,50,40,.35)'; c.fillRect(0, h - 18, w, 18); });
}
function labBuilding(s, look = 'night') {
  const R = rng(31), g = new THREE.Group(); g.position.copy(LAB); g.rotation.y = 0.15; s.add(g);
  const sid = siding(R); sid.wrapS = THREE.RepeatWrapping; sid.repeat.set(3, 1);
  const wall = M('#ffffff', { map: sid, roughness: 0.7, metalness: 0.35 }), trim = M('#3a3f44', { metalness: 0.5, roughness: 0.5 }), conc = M('#77736c', { roughness: 1 });
  const W = 13, D = 7, H = 3.3;
  put(g, mesh(new THREE.BoxGeometry(W, H, D), wall, 0, H / 2 + 0.3, 0));
  put(g, mesh(new THREE.BoxGeometry(W + 1.2, 0.3, D + 1.2), conc, 0, 0.15, 0)); /* concrete pad */
  put(g, mesh(new THREE.BoxGeometry(W + 0.2, 0.35, D + 0.2), trim, 0, H + 0.45, 0)); /* roof parapet */
  /* roof gear: HVAC with a turning fan, vent stacks, dish, mast with a red beacon */
  put(g, mesh(new THREE.BoxGeometry(2.2, 1.0, 1.4), M('#9aa0a3', { metalness: 0.5, roughness: 0.5 }), -3, H + 1.1, -1));
  const fan = new THREE.Group(); fan.position.set(-3, H + 1.62, -1); g.add(fan); for (let k = 0; k < 4; k++) { const b = put(fan, mesh(new THREE.BoxGeometry(0.9, 0.02, 0.16), trim, 0, 0, 0)); b.rotation.y = k * Math.PI / 4; } s.fan = fan;
  put(g, mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 24), M('#202428'), -3, H + 1.6, -1));
  [[2, -2], [2.6, -1.6], [4.5, 1]].forEach(([x, z], k) => put(g, mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.8 + k * 0.2, 10), trim, x, H + 0.9 + k * 0.1, z)));
  const dish = put(g, mesh(new THREE.SphereGeometry(0.6, 20, 10, 0, Math.PI * 2, 0, 1.0), M('#d0d4d6', { side: THREE.DoubleSide, metalness: 0.3 }), 4.6, H + 1.4, -2)); dish.rotation.set(-1.1, 0.6, 0);
  put(g, mesh(new THREE.CylinderGeometry(0.04, 0.06, 5, 8), trim, -5.6, H + 2.8, -2.5)); s.beacon = put(g, mesh(new THREE.SphereGeometry(0.11, 12, 8), glowM(4, 0.2, 0.1), -5.6, H + 5.35, -2.5));
  /* front (+z): door with canopy and light, one lit window, three dark windows */
  const fz = D / 2 + 0.01;
  put(g, mesh(new THREE.BoxGeometry(1.1, 2.15, 0.08), M('#4c5a63', { metalness: 0.4, roughness: 0.5 }), 3.2, 1.4, fz));
  put(g, mesh(new THREE.BoxGeometry(0.06, 0.04, 0.12), M('#c8c8c8', { metalness: 0.8 }), 3.6, 1.35, fz + 0.06));
  put(g, mesh(new THREE.BoxGeometry(1.7, 0.08, 0.9), trim, 3.2, 2.7, fz + 0.45));
  put(g, mesh(new THREE.BoxGeometry(0.3, 0.12, 0.14), glowM(5, 3.4, 1.6), 3.2, 2.62, fz + 0.2));
  const door = new THREE.PointLight('#ffb766', 30, 9, 1.6); door.position.set(3.2, 2.4, fz + 0.9); g.add(door);
  put(g, mesh(new THREE.BoxGeometry(1.4, 0.04, 0.6), conc, 3.2, 0.32, fz + 0.3));
  const blinds = canvasTex(256, 192, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d8f4ff'); gr.addColorStop(1, '#9fd0e8'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(30,50,70,.85)'; c.fillRect(40, 80, 70, 112); c.fillRect(150, 60, 18, 132); c.fillRect(120, 120, 120, 10); /* shelves and a bench, seen through the glass */
    for (let y = 0; y < 60; y += 9) { c.fillStyle = 'rgba(40,70,90,.5)'; c.fillRect(0, y, w, 4); } c.strokeStyle = '#2b3136'; c.lineWidth = 8; c.strokeRect(0, 0, w, h); c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke(); });
  const lit = put(g, mesh(new THREE.PlaneGeometry(1.8, 1.3), new THREE.MeshBasicMaterial({ map: blinds, color: new THREE.Color(1.6, 1.6, 1.6) }), -1.2, 2.0, fz + 0.01, false));
  const dk = M('#0b0e12', { roughness: 0.15, metalness: 0.6 });
  [-5, -3.2, 0.9].forEach(x => { put(g, mesh(new THREE.PlaneGeometry(1.8, 1.3), x === -3.2 ? M('#16222c', { roughness: 0.1, metalness: 0.7, emissive: '#05080a' }) : dk, x, 2.0, fz + 0.01, false)); });
  [-5, -3.2, -1.2, 0.9].forEach(x => put(g, mesh(new THREE.BoxGeometry(1.95, 0.08, 0.16), trim, x, 1.32, fz + 0.06)));
  const spill = new THREE.SpotLight('#bfe6ff', 60, 16, 0.9, 0.8, 1.5); spill.position.set(-1.2, 2.0, fz - 0.6); spill.target.position.set(-1.2, 0, fz + 5); g.add(spill, spill.target); s.spill = spill; s.litWin = lit;
  /* side: AC condenser, propane tank, generator box, cable conduit */
  put(g, mesh(new THREE.BoxGeometry(0.9, 0.8, 0.9), M('#b8bcbd', { metalness: 0.4, roughness: 0.6 }), W / 2 + 0.7, 0.7, 1.5));
  const tank = put(g, mesh(new THREE.CapsuleGeometry(0.5, 1.6, 6, 16), M('#e8e6df', { roughness: 0.5, metalness: 0.2 }), -W / 2 - 1.6, 0.8, 1.2)); tank.rotation.z = Math.PI / 2;
  [-0.6, 0.6].forEach(x => put(g, mesh(new THREE.BoxGeometry(0.12, 0.4, 0.8), trim, -W / 2 - 1.6 + x, 0.2, 1.2)));
  put(g, mesh(new THREE.BoxGeometry(1.6, 1.1, 1.0), M('#556b4a', { roughness: 0.8, metalness: 0.3 }), W / 2 + 0.9, 0.85, -1.5));
  /* utility pole with a drooping wire to the roof */
  const pole = M('#4a3a2c', { roughness: 1 }); put(g, mesh(new THREE.CylinderGeometry(0.13, 0.16, 8, 8), pole, -W / 2 - 4, 4, 4)); put(g, mesh(new THREE.BoxGeometry(1.6, 0.12, 0.12), pole, -W / 2 - 4, 7.4, 4));
  const wire = new THREE.CatmullRomCurve3([V(-W / 2 - 4.7, 7.4, 4), V(-W / 2 - 2, 5.6, 2.6), V(-W / 2 + 0.2, H + 0.6, 1.2)]); g.add(new THREE.Mesh(new THREE.TubeGeometry(wire, 20, 0.015, 4), M('#111')));
  /* chain-link fence on posts in front, with a gap at the path */
  const link = canvasTex(64, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = 'rgba(190,195,200,1)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, h); c.moveTo(w, 0); c.lineTo(0, h); c.stroke(); }); link.wrapS = link.wrapT = THREE.RepeatWrapping;
  const fm = new THREE.MeshStandardMaterial({ map: link, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, metalness: 0.6, roughness: 0.5 });
  [[-9, -0.8], [4.6, 9]].forEach(([a, b]) => { const l = b - a, f = new THREE.Mesh(new THREE.PlaneGeometry(l, 1.8), fm.clone()); f.material.map = link.clone(); f.material.map.repeat.set(l * 6, 1.8 * 6); f.material.map.needsUpdate = true; f.position.set((a + b) / 2, 0.95, D / 2 + 6); g.add(f);
    for (let x = a; x <= b + 0.01; x += l / Math.round(l / 2.4)) put(g, mesh(new THREE.CylinderGeometry(0.04, 0.04, 2, 6), trim, x, 1, D / 2 + 6)); });
  /* gravel pad with tyre ruts, grass and sage around */
  const grav = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#6e6a62'; c.fillRect(0, 0, w, h); for (let k = 0; k < 3000; k++) { const v = 70 + R() * 90 | 0; c.fillStyle = `rgba(${v},${v - 4},${v - 10},.7)`; c.fillRect(R() * w, R() * h, 2, 2); } c.fillStyle = 'rgba(40,36,30,.35)'; c.fillRect(60, 0, 26, h); c.fillRect(170, 0, 26, h); });
  grav.wrapS = grav.wrapT = THREE.RepeatWrapping; grav.repeat.set(4, 4);
  const pad = put(g, mesh(new THREE.PlaneGeometry(26, 22), M('#ffffff', { map: grav, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }), 0, 0.02, 6, false)); pad.rotation.x = -Math.PI / 2; pad.receiveShadow = true;
  s.add(grassField([LAB.x - 10, LAB.z - 30, 70, 40], 2600, { seed: 9, look, tall: 1.1, avoid: (x, z) => Math.abs(x - LAB.x) < 14 && Math.abs(z - LAB.z - 5) < 12 }));
  for (let k = 0; k < 18; k++) { const a = k * 2.4, d = 16 + (k * 7 % 11); s.add(sage(0.6 + (k % 4) * 0.2, { seed: k + 11, look })).position.set(LAB.x + Math.cos(a) * d, 0, LAB.z + 4 + Math.sin(a) * d * 0.7); }
  /* moths around the door light */
  s.moths = [0, 1, 2, 3, 4, 5, 6].map(k => { const m = sprite('#fff3d8', 0.8); m.scale.setScalar(0.06); g.add(m); return m; }); s.mothC = V(3.2, 2.5, fz + 0.5);
  return g;
}
function stars(s, n = 1400) {
  const R = rng(77), p = []; for (let i = 0; i < n; i++) { const a = R() * 6.283, e = 0.05 + R() * 1.3, r = 700; p.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  s.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#cfdcff', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 })));
}
shot('f01', {
  init(T) { const W = montana(T, { look: 'night' }), s = { stage: W.st, add: W.add }; labBuilding(s); stars(s); return s; },
  draw(s, t, i) { florAnimate(i.globalT ?? t);
    s.fan.rotation.y = t * 7; s.beacon.visible = (t % 1.6) < 0.5;
    s.moths.forEach((m, k) => { const a = t * (2.2 + k * 0.4) + k * 1.7; m.position.copy(s.mothC).add(V(Math.cos(a) * (0.25 + 0.08 * k), Math.sin(a * 1.7) * 0.18, Math.sin(a) * 0.2)); });
    const fl = 1 + 0.04 * Math.sin(t * 9) * Math.sin(t * 2.3); s.spill.intensity = 60 * fl; s.litWin.material.color.setScalar(1.6 * fl);
    cam(s, t, i, [LAB.x + 18, 1.6, LAB.z + 30], [LAB.x - 1, 2.6, LAB.z], { push: 0.3, side: 2.5, fov: 38 });
  },
  overlay(g, t, i) { caption(g, t, 'HELL CREEK, MONTANA', { a: 0.8, b: i.dur - 0.4, y: E.H * 0.13, size: 38, sub: '2:00 AM' }); },
});

// ================= the lab room (f02-f08): bench, incubator, egg, desk, corner camera =================
function egg() {
  const g = new THREE.Group(), shell = M('#efe8da', { side: THREE.DoubleSide, roughness: 0.7 }), R = 0.13, CUT = 0.62;
  const eg = new THREE.SphereGeometry(R, 40, 24, 0, Math.PI * 2, CUT, Math.PI - CUT), p = eg.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0.095) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, y - 0.018 * Math.abs(Math.sin(a * 7))); } }
  eg.computeVertexNormals(); const base = new THREE.Mesh(eg, shell); base.castShadow = true;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 12, 0, Math.PI * 2, 0, CUT + 0.12), shell); cap.castShadow = true;
  const cracks = new THREE.Mesh(new THREE.SphereGeometry(R * 1.004, 40, 24), new THREE.MeshBasicMaterial({ map: canvasTex(512, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.strokeStyle = '#2a2018'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= w; x += 16) c.lineTo(x, h * 0.2 + (x / 16 % 2 ? 10 : -8)); c.stroke();
    for (let k = 0; k < 9; k++) { const x = k * w / 9 + 20; c.beginPath(); c.moveTo(x, h * 0.2); c.lineTo(x + 12, h * 0.3); c.lineTo(x - 6, h * 0.4); c.stroke(); } }), transparent: true, opacity: 0, depthWrite: false }));
  const body = new THREE.Group(); body.add(base, cap, cracks); body.scale.set(1, 1.3, 1); g.add(body);
  return Object.assign(g, { body, cap, cracks, R });
}
const CCTV = V(-2.8, 2.72, -2.0); /* the security camera, high in the back-left corner */
const DESK = V(2.35, 0, -1.25);
function labRoom(T, { hatch = false } = {}) {
  const st = T.stage({ sky: '#06080d', fog: [5, 22], fogColor: '#06080d', keyColor: '#ffb070', keyIntensity: 0.25, keyPos: [2, 6, 3], ambient: 0.16, ambientSky: '#3a4a66', shadowSize: 4, bloom: 0.25 });
  const s = { stage: st, add: st.add }, R = rng(7), dark = M('#14171c');
  const scuff = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#8a8a8a'; c.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { const y = R() * h, v = 110 + R() * 60 | 0; c.strokeStyle = `rgba(${v},${v},${v},.25)`; c.lineWidth = 1; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + (R() - 0.5) * 6); c.stroke(); }
    for (let k = 0; k < 120; k++) { const x = R() * w, y = R() * h, a = R() * 6.28, l = 10 + R() * 60, v = R() < 0.5 ? 200 : 60; c.strokeStyle = `rgba(${v},${v},${v},.5)`; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } });
  const steel = new THREE.MeshStandardMaterial({ color: '#b6bec6', map: scuff, roughnessMap: scuff, metalness: 0.65, roughness: 0.55 }), glass = new THREE.MeshPhysicalMaterial({ color: '#dff3f5', transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0, side: THREE.DoubleSide, depthWrite: false });
  /* room: speckled vinyl floor, painted block walls, ceiling, shelves, an exit sign */
  const vinyl = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#2a2e33'; c.fillRect(0, 0, w, h); for (let k = 0; k < 5000; k++) { const v = 30 + R() * 60 | 0; c.fillStyle = `rgba(${v},${v + 3},${v + 6},.6)`; c.fillRect(R() * w, R() * h, 2, 2); } c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 2; for (let x = 0; x <= w; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); c.beginPath(); c.moveTo(0, x); c.lineTo(w, x); c.stroke(); } });
  vinyl.wrapS = vinyl.wrapT = THREE.RepeatWrapping; vinyl.repeat.set(6, 6);
  s.add(mesh(new THREE.PlaneGeometry(14, 14), M('#ffffff', { map: vinyl, roughness: 0.45 }), 0.5, 0, 1, false)).rotation.x = -Math.PI / 2;
  const block = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#5d646b'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(30,34,38,.7)'; c.lineWidth = 3; for (let y = 0; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 64 % 2) * 64; x < w; x += 128) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 64); c.stroke(); } }
    for (let k = 0; k < 2000; k++) { c.fillStyle = `rgba(0,0,0,${R() * 0.12})`; c.fillRect(R() * w, R() * h, 3, 3); } });
  block.wrapS = block.wrapT = THREE.RepeatWrapping; const wallM = (rx) => { const m = M('#ffffff', { map: block.clone(), roughness: 0.9 }); m.map.repeat.set(rx, 1.5); m.map.needsUpdate = true; return m; };
  s.add(mesh(new THREE.BoxGeometry(14, 3.2, 0.2), wallM(5), 0, 1.6, -2.3));
  s.add(mesh(new THREE.BoxGeometry(0.2, 3.2, 10), wallM(4), -3.1, 1.6, 2.6));
  s.add(mesh(new THREE.BoxGeometry(0.2, 3.2, 10), wallM(4), 4.0, 1.6, 2.6));
  s.add(mesh(new THREE.BoxGeometry(14, 0.1, 10), M('#30353b'), 0, 3.2, 2.6, false));
  [[-1.2, 0.5], [1.4, 0.5]].forEach(([x, z]) => { s.add(mesh(new THREE.BoxGeometry(1.2, 0.06, 0.3), M('#dfe3e6', { emissive: '#101418' }), x, 3.12, z, false)); });
  s.add(mesh(new THREE.BoxGeometry(0.34, 0.14, 0.04), glowM(0.2, 2.2, 0.6), 3.89, 2.55, 0.6, false)).rotation.y = -Math.PI / 2; /* exit sign */
  for (let k = 0; k < 2; k++) { const y = 1.4 + k * 0.45; s.add(mesh(new THREE.BoxGeometry(2.4, 0.04, 0.35), steel, -1.6, y, -2.05)); /* shelves of jars and binders */
    for (let j = 0; j < 9; j++) { const x = -2.6 + j * 0.24 + (R() - 0.5) * 0.05, hh = 0.12 + R() * 0.16; s.add(j % 3 === 0 ? mesh(new THREE.BoxGeometry(0.07, 0.3, 0.24), M(['#2f4a7a', '#7a2f2f', '#3d6a3a'][(j + k) % 3]), x, y + 0.17, -2.0) : mesh(new THREE.CylinderGeometry(0.05, 0.05, hh, 12), M(['#c9b07a', '#8fb7a5', '#d9d2c4'][(j + k) % 3], { roughness: 0.3, transparent: true, opacity: 0.85 }), x, y + 0.02 + hh / 2, -2.0)); } }
  /* bench and incubator (as in the approved sample) */
  s.add(mesh(new THREE.BoxGeometry(2.4, 0.06, 0.9), steel, 0, 0.9, 0));
  [[-1.1, -0.4], [1.1, -0.4], [-1.1, 0.4], [1.1, 0.4]].forEach(([x, z]) => s.add(mesh(new THREE.BoxGeometry(0.05, 0.88, 0.05), steel, x, 0.44, z)));
  s.add(mesh(new THREE.BoxGeometry(2.3, 0.04, 0.8), dark, 0, 0.25, 0));
  const ring = s.add(mesh(new THREE.TorusGeometry(0.1, 0.018, 10, 32), steel, 0, 0.94, 0)); ring.rotation.x = Math.PI / 2;
  [[-0.55, -0.1, 0.045, 0.14, '#3fd0b0', 0.6], [-0.44, 0.08, 0.035, 0.11, '#e8a040', 0.45], [-0.66, 0.1, 0.03, 0.09, '#b05cff', 0.7]].forEach(([x, z, r, h, c, f]) => {
    s.add(mesh(new THREE.CylinderGeometry(r, r * 0.97, h, 24, 1, true), glass, x, 0.93 + h / 2, z, false));
    s.add(mesh(new THREE.CylinderGeometry(r * 0.93, r * 0.9, h * f, 24), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, transparent: true, opacity: 0.8, roughness: 0.1 }), x, 0.93 + h * f / 2 + 0.003, z, false)); });
  s.add(mesh(new THREE.SphereGeometry(0.055, 20, 14), glass, -0.32, 0.985, -0.18, false)); s.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.09, 12, 1, true), glass, -0.32, 1.07, -0.18, false));
  s.add(mesh(new THREE.SphereGeometry(0.05, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#7ad0ff', emissive: '#3a90c0', emissiveIntensity: 0.4, transparent: true, opacity: 0.8 }), -0.32, 0.982, -0.18, false));
  const rack = s.add(new THREE.Group()); rack.position.set(0.42, 0.93, -0.2); rack.rotation.y = -0.3;
  rack.add(mesh(new THREE.BoxGeometry(0.34, 0.012, 0.08), M('#d8dde2', { roughness: 0.5 }), 0, 0.004, 0), mesh(new THREE.BoxGeometry(0.34, 0.012, 0.08), M('#d8dde2', { roughness: 0.5 }), 0, 0.07, 0));
  ['#e04848', '#e04848', '#f0c040', '#40a0e0', '#40a0e0', '#e04848', '#70c060', '#f0c040'].forEach((c, k) => { const x = -0.13 + k * 0.037;
    rack.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.1, 10), glass, x, 0.05, 0, false), mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.018, 10), M(c, { roughness: 0.5 }), x, 0.108, 0)); });
  const notes = canvasTex(256, 340, (c, w, h) => { c.fillStyle = '#f2efe6'; c.fillRect(0, 0, w, h); c.fillStyle = '#334'; c.font = 'bold 22px sans-serif'; c.fillText('SPEC. H-7  /  EGG 3', 16, 34); c.strokeStyle = 'rgba(40,50,80,.55)'; c.lineWidth = 2;
    for (let y = 60; y < h - 20; y += 22) { c.beginPath(); c.moveTo(16, y); for (let x = 16; x < 40 + R() * 200; x += 6) c.lineTo(x, y + (R() - 0.5) * 3); c.stroke(); } });
  const cb = s.add(new THREE.Group()); cb.position.set(0.62, 0.935, 0.18); cb.rotation.y = 0.4;
  put(cb, mesh(new THREE.BoxGeometry(0.24, 0.008, 0.32), M('#7a5532'), 0, 0, 0)); put(cb, mesh(new THREE.PlaneGeometry(0.21, 0.28), new THREE.MeshStandardMaterial({ map: notes, roughness: 0.95 }), 0, 0.0055, 0.01)).rotation.x = -Math.PI / 2;
  const cable = (pts, c = '#101114', r = 0.007) => s.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => V(...q))), 40, r, 6), M(c, { roughness: 0.6 })));
  cable([[-0.75, 1.0, -0.45], [-0.6, 0.94, -0.3], [-0.3, 0.935, -0.38], [0.2, 0.94, -0.44], [0.5, 0.92, -0.46], [0.6, 0.7, -0.5], [0.55, 0.2, -0.55], [0.4, 0.01, -0.7]]);
  cable([[0.06, 0.935, -0.05], [0.12, 0.935, -0.2], [0.25, 0.94, -0.35], [0.5, 0.94, -0.42], [0.9, 0.94, -0.44], [1.2, 0.8, -0.45], [1.22, 0.01, -0.6]], '#d04030', 0.005);
  const lid = s.add(new THREE.Group()); lid.position.set(0, 0.95, -0.16); lid.rotation.x = -1.15;
  put(lid, mesh(new THREE.SphereGeometry(0.16, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), glass, 0, 0, 0.16, false)); put(lid, mesh(new THREE.TorusGeometry(0.16, 0.008, 8, 40), steel, 0, 0, 0.16)).rotation.x = Math.PI / 2;
  s.add(mesh(new THREE.CylinderGeometry(0.17, 0.18, 0.03, 40), M('#2a2e34', { metalness: 0.4, roughness: 0.5 }), 0, 0.945, 0));
  s.add(mesh(new THREE.BoxGeometry(0.05, 0.012, 0.004), glowM(0.3, 2.2, 0.8), 0, 0.95, 0.178, false));
  /* bench monitors with live traces */
  const beat = (x) => { const u = x % 128; return u < 40 ? 0 : u < 46 ? -(u - 40) * 3 : u < 52 ? -18 + (u - 46) * 12 : u < 58 ? 54 - (u - 52) * 14 : u < 64 ? -30 + (u - 58) * 5 : u < 80 ? Math.sin((u - 64) / 16 * Math.PI) * -8 : 0; };
  s.ekg = []; const scr = (seed) => { const tx = canvasTex(512, 160, (c, w, h) => { c.fillStyle = '#04121c'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(60,140,180,.18)'; c.lineWidth = 1; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    c.strokeStyle = seed ? '#ffcf5a' : '#5fffa0'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= w; x += 2) c.lineTo(x, h * 0.55 + (seed ? Math.sin(x * 0.05) * 14 : beat(x))); c.stroke(); });
    tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(0.5, 1); s.ekg.push(tx); return tx; };
  [[-0.75, 0.2, 0.25], [0.8, -0.25, -0.3]].forEach(([x, z, ry], k) => { const m = s.add(mesh(new THREE.BoxGeometry(0.62, 0.4, 0.04), dark, x, 1.25, z - 0.3)); m.rotation.y = ry;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.34), new THREE.MeshBasicMaterial({ map: scr(k), color: new THREE.Color(1.3, 1.3, 1.3) })); p.position.z = 0.021; m.add(p);
    s.add(mesh(new THREE.BoxGeometry(0.04, 0.3, 0.04), dark, x, 1.05, z - 0.3)); });
  const blue = new THREE.PointLight('#4fd0c0', hatch ? 0.5 : 1.4, 3); blue.position.set(0, 1.3, -0.2); s.add(blue);
  s.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.3, 8), steel, 0.35, 1.55, -0.35));
  s.add(mesh(new THREE.ConeGeometry(0.16, 0.16, 24, 1, true), M('#2a2d33', { side: THREE.DoubleSide, metalness: 0.5 }), 0.15, 1.64, 0.25));
  s.add(mesh(new THREE.SphereGeometry(0.04, 12, 8), glowM(4, 3, 1.8), 0.15, 1.58, 0.25));
  const L = new THREE.SpotLight('#ffbf7a', 1.6, 4, 0.6, 0.7, 1.2); L.position.set(0.15, 1.58, 0.25); L.target.position.set(0, 0.9, 0); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); s.add(L, L.target);
  /* the night desk: monitors, keyboard, coffee with steam, the chair turned away */
  const d = s.add(new THREE.Group()); d.position.copy(DESK); d.rotation.y = -0.35; s.desk = d;
  const wood = M('#4a4f55', { roughness: 0.6 }); put(d, mesh(new THREE.BoxGeometry(1.5, 0.04, 0.75), wood, 0, 0.74, 0)); [[-0.7, -0.33], [0.7, -0.33], [-0.7, 0.33], [0.7, 0.33]].forEach(([x, z]) => put(d, mesh(new THREE.BoxGeometry(0.04, 0.72, 0.04), steel, x, 0.36, z)));
  const feed = canvasTex(320, 200, (c, w, h) => { c.fillStyle = '#0d1418'; c.fillRect(0, 0, w, h); c.fillStyle = '#27353c'; c.fillRect(0, 120, w, 80); c.fillStyle = '#c8cfc6'; c.beginPath(); c.ellipse(160, 100, 22, 30, 0, 0, 7); c.fill(); c.fillStyle = '#e33'; c.beginPath(); c.arc(16, 16, 6, 0, 7); c.fill(); c.fillStyle = '#ddd'; c.font = 'bold 16px monospace'; c.fillText('CAM 2', 28, 22); });
  const data = canvasTex(320, 200, (c, w, h) => { c.fillStyle = '#071018'; c.fillRect(0, 0, w, h); c.fillStyle = '#6fd4ff'; c.font = 'bold 15px monospace'; ['EMBRYO H-7  OK', 'TEMP  37.8 C', 'HUM   61 %', 'MOTION: YES', 'LOG 02:00:12'].forEach((l, k) => c.fillText(l, 14, 30 + k * 30)); });
  [[-0.38, feed, 0.15], [0.38, data, -0.15]].forEach(([x, tx, ry]) => { const m = put(d, mesh(new THREE.BoxGeometry(0.56, 0.36, 0.03), dark, x, 1.0, -0.22)); m.rotation.y = ry; const p = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.32), new THREE.MeshBasicMaterial({ map: tx, color: new THREE.Color(1.4, 1.4, 1.4) })); p.position.z = 0.017; m.add(p); put(d, mesh(new THREE.BoxGeometry(0.03, 0.2, 0.03), dark, x, 0.82, -0.24)); });
  put(d, mesh(new THREE.BoxGeometry(0.45, 0.02, 0.15), M('#1d2024'), 0, 0.77, 0.08));
  put(d, mesh(new THREE.BoxGeometry(0.21, 0.003, 0.29), M('#ece8dc'), -0.5, 0.762, 0.12)).rotation.y = 0.3;
  const glowD = new THREE.PointLight('#7fc8ff', 1.6, 2.6); glowD.position.set(0, 1.0, 0.25); d.add(glowD); s.deskGlow = glowD;
  const cup = new THREE.Group(); cup.position.set(0.5, 0.76, 0.12); d.add(cup);
  put(cup, mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.1, 18, 1, true), M('#d9d4cb', { side: THREE.DoubleSide, roughness: 0.4 }), 0, 0.05, 0)); put(cup, mesh(new THREE.CircleGeometry(0.039, 18), M('#2a160b', { roughness: 0.2 }), 0, 0.085, 0)).rotation.x = -Math.PI / 2;
  put(cup, mesh(new THREE.TorusGeometry(0.025, 0.007, 8, 16, Math.PI), M('#d9d4cb'), 0.045, 0.05, 0)).rotation.z = -Math.PI / 2;
  s.steam = [0, 1, 2, 3, 4, 5].map(k => { const p = sprite('#c9d6e0', 0.18); cup.add(p); return p; });
  const chair = new THREE.Group(); chair.position.set(0.05, 0, 0.75); d.add(chair); s.chair = chair; const blk = M('#1b1d21', { roughness: 0.7 }), sw = new THREE.Group(); chair.add(sw); s.chairTop = sw;
  put(sw, mesh(new THREE.BoxGeometry(0.48, 0.08, 0.46), blk, 0, 0.48, 0)); put(sw, mesh(new THREE.BoxGeometry(0.46, 0.55, 0.06), blk, 0, 0.85, 0.24)).rotation.x = -0.12; put(sw, mesh(new THREE.BoxGeometry(0.04, 0.3, 0.04), steel, 0, 0.6, 0.22));
  [-0.26, 0.26].forEach(x => { put(sw, mesh(new THREE.BoxGeometry(0.04, 0.16, 0.04), steel, x, 0.58, 0)); put(sw, mesh(new THREE.BoxGeometry(0.06, 0.03, 0.28), blk, x, 0.66, 0)); });
  put(chair, mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.34, 10), steel, 0, 0.27, 0));
  for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5, leg = put(chair, mesh(new THREE.BoxGeometry(0.04, 0.03, 0.3), steel, Math.sin(a) * 0.15, 0.08, Math.cos(a) * 0.15)); leg.rotation.y = a; put(chair, mesh(new THREE.SphereGeometry(0.028, 8, 6), blk, Math.sin(a) * 0.3, 0.03, Math.cos(a) * 0.3)); }
  /* the security camera on its wall arm, red REC LED */
  const cc = new THREE.Group(); cc.position.copy(CCTV); s.add(cc); s.camRig = cc; const white = M('#e4e6e3', { roughness: 0.45 });
  s.add(mesh(new THREE.BoxGeometry(0.12, 0.16, 0.12), white, CCTV.x - 0.2, CCTV.y + 0.1, CCTV.z - 0.18));
  s.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8), white, CCTV.x - 0.1, CCTV.y + 0.12, CCTV.z - 0.09)).rotation.set(0, 0.8, Math.PI / 2.2);
  const head = new THREE.Group(); cc.add(head); s.camHead = head;
  put(head, mesh(new THREE.BoxGeometry(0.13, 0.11, 0.3), white, 0, 0, 0.05)); put(head, mesh(new THREE.BoxGeometry(0.17, 0.02, 0.36), white, 0, 0.07, 0.08));
  put(head, mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 20), M('#111'), 0, 0, 0.2)).rotation.x = Math.PI / 2;
  put(head, mesh(new THREE.CircleGeometry(0.028, 20), new THREE.MeshStandardMaterial({ color: '#0a1830', roughness: 0.05, metalness: 0.9, emissive: '#102040' }), 0, 0, 0.216));
  s.led = put(head, mesh(new THREE.SphereGeometry(0.009, 10, 8), glowM(6, 0.2, 0.1), 0.045, 0.035, 0.2, false));
  s.ledL = new THREE.PointLight('#ff2010', 0.15, 0.6); s.ledL.position.set(0.045, 0.035, 0.24); head.add(s.ledL);
  const camL = new THREE.PointLight('#a8c0e0', 1.2, 2.2, 1.2); camL.position.set(CCTV.x + 0.6, CCTV.y - 0.3, CCTV.z + 0.7); s.add(camL); s.camAim = (to) => { head.lookAt(to); };
  /* the egg (and the hatchling for f05-f08) */
  s.egg = s.add(egg()); s.egg.position.set(0, 0.93 + 0.13 * 1.3, 0);
  if (hatch) { s.hatch = hybrid({ age: 'hatchling' }); s.hatch.scale.multiplyScalar(0.8); s.hatch.rotation.order = 'YXZ'; s.add(s.hatch);
    const sk = s.hatch.parts.skin; if (sk) [].concat(sk.material).forEach(m => { m.roughness = 0.55; }); /* wet-glass sheen */
    const fill = new THREE.PointLight('#ffd9b0', 0.9, 1.6, 1.2); fill.position.set(0.55, 1.25, 0.95); s.add(fill); const rimL = new THREE.PointLight('#9fc8ff', 0.6, 1.4, 1.2); rimL.position.set(-0.3, 1.2, 0.7); s.add(rimL); }
  s.bits = [0, 1, 2, 3, 4].map(i => { const f = s.add(mesh(new THREE.CircleGeometry(0.02 + 0.008 * (i % 2), 3 + (i % 3)), M('#efe8da', { side: THREE.DoubleSide }), 0, 0, 0)); f.visible = false; return f; });
  return s;
}
/* per-frame room life: monitor traces, LED blink, steam, the chair settling */
function roomLife(s, t, gt) {
  s.ekg.forEach((x, k) => x.offset.x = gt * (k ? 0.12 : 0.35));
  const on = (gt % 1) < 0.5; s.led.material.color.setRGB(on ? 6 : 0.4, on ? 0.2 : 0.02, on ? 0.1 : 0.01); s.ledL.intensity = on ? 0.15 : 0;
  s.steam.forEach((p, k) => { const u = (gt * 0.35 + k / 6) % 1; p.position.set(Math.sin(u * 6 + k) * 0.015 * (1 + u * 2), 0.1 + u * 0.28, Math.cos(u * 5 + k) * 0.01); p.scale.setScalar(0.03 + u * 0.08); p.material.opacity = 0.22 * Math.sin(u * Math.PI); });
  s.chair.rotation.y = Math.PI + 0.5 + 0.25 * Math.exp(-(gt - 9) * 0.35) * Math.cos((gt - 9) * 1.3); /* turned away; still settling after someone stood up */
  s.camHead.lookAt(V(0.05 * Math.sin(gt * 0.4), 1.0, 0.0 + 0.05 * Math.sin(gt * 0.3)));
}
/* egg crack timeline in shot-local seconds (f04) */
function crack(s, t, k0 = 0) {
  const knock = (a) => Math.max(0, 1 - Math.abs(t - a - 0.12) * 7), e = s.egg, rock = Math.sin(t * 38) * 0.07 * (knock(0.6) + knock(1.6) * 0.6 + knock(2.6) + knock(3.3) * 0.8);
  e.rotation.z = rock; e.rotation.x = rock * 0.4; e.cracks.material.opacity = k0 + (1 - k0) * (clamp((t - 0.6) / 0.3) * 0.5 + clamp((t - 2.6) / 0.2) * 0.5);
}
/* CCTV look: grey-green grade, scanlines, grain, vignette, REC dot, CAM 2 timestamp */
function cctv(g, t, gt) {
  const { W, H } = E;
  g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = 'rgba(0,0,0,.85)'; g.fillRect(0, 0, W, H); g.restore();
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#d4e6d8'; g.fillRect(0, 0, W, H); g.restore();
  g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(60,80,70,.3)'; g.fillRect(0, 0, W, H); g.restore();
  g.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 2);
  const f = Math.floor(gt * 12); for (let i = 0; i < 2600; i++) { const x = (i * 7919 + f * 104729) % W, y = (i * 6271 + f * 7907) % H; g.fillStyle = i % 2 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.14)'; g.fillRect(x, y, 2, 2); }
  const by = (gt * 140) % (H + 200) - 100; g.fillStyle = 'rgba(255,255,255,.035)'; g.fillRect(0, by, W, 60); /* rolling bar */
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  const f2 = SH('f02'), sec = 14 + Math.floor(Math.max(0, gt - f2.start - CUT02 * (f2.end - f2.start))), stamp = `CAM 2 · 02:00:${String(sec).padStart(2, '0')}`;
  text(g, stamp, 70, 78, { size: 38, color: '#eef2ea', font: 'DejaVu Sans Mono', weight: 700, align: 'left', glow: 6, glowColor: 'rgba(0,0,0,.9)' });
  if ((gt % 1) < 0.55) { g.fillStyle = '#ff2a20'; g.beginPath(); g.arc(W - 190, 66, 15, 0, 7); g.fill(); }
  text(g, 'REC', W - 160, 68, { size: 38, color: '#eef2ea', font: 'DejaVu Sans Mono', weight: 700, align: 'left', glow: 6, glowColor: 'rgba(0,0,0,.9)' });
  g.strokeStyle = 'rgba(235,240,230,.55)'; g.lineWidth = 3; const m = 40, l = 60; [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([x, y, sx, sy]) => { g.beginPath(); g.moveTo(x, y + l * sy); g.lineTo(x, y); g.lineTo(x + l * sx, y); g.stroke(); });
}
const CUT02 = 0.42; /* f02: the camera itself, then its view (fraction of the shot) */
shot('f02', {
  init(T) { return labRoom(T); },
  draw(s, t, i) { const gt = i.globalT ?? t + 6.2; roomLife(s, t, gt); s.egg.cracks.material.opacity = 0;
    s.egg.rotation.z = Math.sin(gt * 38) * 0.03 * Math.max(0, 1 - Math.abs(t - 3.4) * 6); /* a first tiny twitch on the feed */
    const cut = CUT02 * i.dur; if (t < cut) { const c = CCTV; cam(s, t, { dur: cut }, [c.x + 0.75, c.y - 0.5, c.z + 0.95], [c.x + 0.05, c.y, c.z + 0.05], { push: 0.25, side: 0.15, fov: 34 }); }
    else cam(s, t - cut, { dur: i.dur - cut }, [CCTV.x + 0.15, CCTV.y - 0.1, CCTV.z + 0.25], [0.05, 1.05, 0.05], { push: 0.22, side: 0, fov: 22 });
  },
  overlay(g, t, i) { if (t >= CUT02 * i.dur) cctv(g, t, i.globalT); },
});
shot('f03', {
  init(T) { return labRoom(T); },
  draw(s, t, i) { const gt = i.globalT ?? t + 10.7; roomLife(s, t, gt); s.egg.cracks.material.opacity = 0;
    const dp = s.desk.position; cam(s, t, i, [CCTV.x + 0.15, CCTV.y - 0.1, CCTV.z + 0.25], [dp.x - 0.05, 0.75, dp.z + 0.35], { push: 0.12, side: 0, fov: 34 }); },
  overlay(g, t, i) { cctv(g, t, i.globalT); },
});
shot('f04', {
  init(T) { return labRoom(T); },
  draw(s, t, i) { const gt = i.globalT ?? t + 13.2; roomLife(s, t, gt); crack(s, t * 3.8 / i.dur);
    cam(s, t, i, [0.55, 1.28, 1.0], [0, 1.12, 0], { push: 0.3, side: 0.18, fov: 32 }); },
  overlay(g, t, i) { caption(g, t, 'BUILT, NOT LAID', { a: 0.6, b: i.dur - 0.1, y: E.H * 0.16, size: 54 }); },
});
// f05: the cap pops, the head comes out, it climbs over the rim and steps down onto the bench
const P_OUT = V(0.06, 0.93, 0.24), YAW = 0.75;
function hatchPath(s, t, tp = t) {
  const e = s.egg, h = s.hatch, pop = prog(t, 0.35, 0.9);
  const knock = (a) => Math.max(0, 1 - Math.abs(t - a - 0.12) * 7); e.rotation.z = Math.sin(t * 38) * 0.06 * knock(0.15) - 0.18 * ease.inOut(prog(t, 2.0, 3.0)) * (1 - prog(t, 3.4, 4.2)); e.rotation.x = 0.12 * ease.inOut(prog(t, 2.0, 3.0)) * (1 - prog(t, 3.4, 4.2));
  e.cracks.visible = t < 0.35; e.cracks.material.opacity = 1; const cp = e.cap; cp.visible = true;
  cp.position.set(0.2 * pop, 0.03 + 0.08 * Math.sin(pop * Math.PI) - 0.215 * Math.min(1, pop * 1.2) ** 2, 0.06 * pop); cp.rotation.z = -2.2 * ease.out(pop);
  s.bits.forEach((f, k) => { f.visible = t > 0.4; const q = prog(t, 0.4, 0.75 + k * 0.05); f.position.set((k - 2) * 0.09 * q + 0.02, 0.94 + 0.12 * Math.sin(q * Math.PI) * (1 - q * 0.6), 0.08 * Math.sin(k * 2.1) * q); f.rotation.set(-Math.PI / 2, 0, k * 1.3); });
  /* emerge (0.4-1.3), shake (1.4), climb onto the rim (1.8-3.2), step down to the bench (3.2-4.2), then a few steps */
  const up = ease.out(prog(t, 0.4, 1.3)), climb = ease.inOut(prog(t, 1.8, 3.2)), down = ease.inOut(prog(t, 3.2, 4.2)), walk = Math.max(0, t - 4.3) * 0.12;
  const A = V(0, 0.98 - 0.16 * (1 - up), -0.02), B = V(0.02, 1.16, 0.1), C = P_OUT.clone().add(V(Math.sin(YAW) * walk, 0, Math.cos(YAW) * walk));
  const p = A.clone().lerp(B, climb).lerp(C, down); p.y += Math.sin(down * Math.PI) * 0.05; h.position.copy(p);
  const shk = Math.sin(t * 26) * 0.25 * Math.max(0, 1 - Math.abs(t - 1.45) * 3.5);
  h.rotation.set(lerp(lerp(-0.95, -0.15, climb), 0, down) - 0.1 * Math.sin(prog(t, 0.4, 1.3) * Math.PI * 2), YAW + shk, shk * 0.5);
  h.pose(tp, t > 4.3 ? 'loopWalk' : t > 1.8 ? 'loopCreeping' : 'loopIdle_');
}
shot('f05', {
  init(T) { return labRoom(T, { hatch: true }); },
  draw(s, t, i) { const gt = i.globalT ?? t + 17; roomLife(s, t, gt); hatchPath(s, t * 6 / i.dur, t);
    s.hatch.updateMatrixWorld(true); const hd = s.hatch.parts.head.getWorldPosition(V());
    cam(s, t, i, [0.8, 1.26, 1.0], [lerp(0.02, hd.x, 0.8), lerp(1.08, hd.y, 0.8), lerp(0, hd.z, 0.8)], { push: 0.25, side: 0.2, fov: 34 }); },
});
/* the hatchling on the bench, standing where f05 ended */
function standHatch(s, t, clip = 'loopIdle_', yaw = YAW + 0.5) {
  s.egg.cracks.visible = false; s.egg.cap.visible = true; s.egg.cap.position.set(0.2, -0.185, 0.06); s.egg.cap.rotation.z = -2.2;
  s.bits.forEach((f, k) => { f.visible = true; f.position.set((k - 2) * 0.09 + 0.02, 0.94, 0.08 * Math.sin(k * 2.1)); f.rotation.set(-Math.PI / 2, 0, k * 1.3); });
  const h = s.hatch; h.position.copy(P_OUT).add(V(Math.sin(YAW) * 0.2, 0, Math.cos(YAW) * 0.2)); h.rotation.set(0, yaw, 0); h.pose(t, clip); h.updateMatrixWorld(true); return h;
}
shot('f06', {
  init(T) { const s = labRoom(T, { hatch: true }); if (s.stage.hemi) s.stage.hemi.intensity *= 2.2; s.key6 = new THREE.PointLight('#ffe0c0', 1.6, 1.4, 1.2); s.add(s.key6); return s; },
  draw(s, t, i) { const gt = i.globalT ?? t + 23; roomLife(s, t, gt); const h = standHatch(s, t + 3, 'loopIdle_', YAW + 1.0);
    const hd = h.parts.head.getWorldPosition(V()), pit = (h.parts.pits[0] || h.parts.head).getWorldPosition(V()), nk = h.parts.neck.getWorldPosition(V());
    const side = V(Math.cos(YAW + 1.0), 0, -Math.sin(YAW + 1.0)); /* the hatchling's left */
    cam(s, t, i, [hd.x + side.x * 0.32 + 0.06, hd.y + 0.06, hd.z + side.z * 0.32 + 0.12], [hd.x, hd.y - 0.01, hd.z], { push: 0.3, side: 0.08, fov: 30 });
    s.key6.position.copy(hd).add(side.clone().multiplyScalar(0.35)).add(V(0.1, 0.2, 0.15)); SP.pit = scrOf(s, pit); SP.skin = scrOf(s, nk.clone().lerp(hd, 0.35).add(V(0, -0.015, 0))); },
  overlay(g, t, i) { if (!SP.pit) return; const st = i.shot.start, a = (wAt(/^wet/i, st) ?? st + 0.6) - st, b = (wAt(/^pits/i, st) ?? st + 3) - st;
    leaderTag(g, t, SP.skin, [Math.min(E.W - 300, SP.skin[0] + 260), E.H * 0.2], 'WET-GLASS SKIN', a);
    leaderTag(g, t, SP.pit, [Math.max(280, SP.pit[0] - 260), E.H * 0.28], 'HEAT PITS', b); },
});
shot('f07', {
  init(T) { return labRoom(T, { hatch: true }); },
  draw(s, t, i) { const gt = i.globalT ?? t + 29.1; roomLife(s, t, gt); const h = standHatch(s, t + 6, 'loopIdle_', 0.15);
    const hd = h.parts.head.getWorldPosition(V());
    cam(s, t, i, [hd.x + 0.05, hd.y + 0.01, hd.z + 0.36], [hd.x, hd.y - 0.025, hd.z], { push: 0.25, side: 0.04, fov: 34 });
    SP.head = scrOf(s, hd.clone().add(V(0, -0.01, 0))); },
  overlay(g, t) { if (SP.head) leaderTag(g, t, SP.head, [SP.head[0] + 300, E.H * 0.2], 'YOU', 0.3); },
});
// f08: side view, a ghost outline of the adult T. rex body behind it
function ghostRex(s) {
  const r = creature('trex', { length: 3.2, ground: true }); r.position.set(-0.2, 0.93, -1.35); r.rotation.y = Math.PI / 2; s.add(r);
  const fill = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true }), shellM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.6, 2.2), side: THREE.BackSide, transparent: true, opacity: 0.9, depthWrite: false });
  shellM.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * 0.03;'); };
  const haze = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 0.6, 0.9), transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false });
  const meshes = []; r.traverse(o => { if (o.isMesh) meshes.push(o); });
  meshes.forEach(o => { o.material = fill; o.renderOrder = 5; o.castShadow = false;
    const mk = (m, ro) => { let x; if (o.isSkinnedMesh) { x = new THREE.SkinnedMesh(o.geometry, m); x.bind(o.skeleton, o.bindMatrix); } else x = new THREE.Mesh(o.geometry, m); x.frustumCulled = false; x.renderOrder = ro; o.add(x); return x; };
    mk(shellM, 6); mk(haze, 7); });
  s.ghost = r; s.ghostM = [shellM, haze]; return r;
}
shot('f08', {
  init(T) { const s = labRoom(T, { hatch: true }); ghostRex(s); s.stage.scene.fog.near = 3; return s; },
  draw(s, t, i) { const gt = i.globalT ?? t + 31; roomLife(s, t, gt); const h = standHatch(s, t + 8, 'loopIdle_', Math.PI / 2);
    const k = ease.out(prog(t, 0.6, 2.2)); s.ghostM[0].opacity = 0.85 * k * (0.9 + 0.1 * Math.sin(t * 7)); s.ghostM[1].opacity = 0.07 * k; s.ghost.pose(t, 'loopIdle_');
    const hp = h.position; cam(s, t, i, [hp.x + 0.2, 1.1, hp.z + 0.95], [hp.x + 0.1, 1.15, hp.z - 0.6], { push: -0.25, side: 0.2, fov: 40 }); },
  overlay(g, t, i) { const st = i.shot.start; caption(g, t, 'BODY PLAN · T. REX', { a: Math.max(0.5, (wAt(/^plan/i, st) ?? st + 2.3) - st - 0.3), b: i.dur - 0.2, y: E.H * 0.14, size: 50 }); },
});

// ================= f09-f15 the five-powers board =================
const SLOTS = [
  { title: 'BITE', sub: 'T. REX', color: '#ff5a2e' },
  { title: 'SKIN', sub: 'CUTTLEFISH', color: '#3aa8ff' },
  { title: 'HEAT SENSE', sub: 'RATTLESNAKE', color: '#ff9a1a' },
  { title: 'REGROWTH', sub: 'AXOLOTL', color: '#4be08a' },
  { title: 'SEE-THROUGH', sub: 'GLASS FROG', color: '#9ff0e8' },
];
const SX = k => (k - 2) * 2.05, WIN_Y = [0.5, 2.3], PED = 0.62, HEAD_Y = 2.42;
/* chain an extra shader step after animal_motion's patch (it clones the materials on first animate()) */
function chain(root, key, U, { vtx = '', vmain = '', vafter = '', frag = '', fmain = '' } = {}) {
  root.traverse(o => { if (!o.isMesh) return; const one = m => { const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('void main() {', vtx + '\nvoid main() {').replace('transformed = animalMotion(transformed);', vmain || 'transformed = animalMotion(transformed);') + '';
      if (vafter) sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n' + vafter);
      sh.fragmentShader = frag + '\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + fmain); };
    m.customProgramCacheKey = () => key; m.needsUpdate = true; }; [].concat(o.material).forEach(one); });
}
function bodyVerts(root) { root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), out = [];
  root.traverse(m => { if (!m.isMesh) return; const toB = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld), p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) out.push(V().fromBufferAttribute(p, i).applyMatrix4(toB)); }); return out; }
function boardAnimals(s) {
  const A = [];
  /* 1 T. rex, snapping */
  const rex = creature('trex', { length: 1.55, ground: true }); rex.position.set(SX(0) + 0.1, PED, 0.45); rex.rotation.y = -0.55; A.push({ o: rex, run: t => rex.pose(t, 'loopAttackJaw') });
  /* 2 cuttlefish, swimming with travelling colour bands */
  const cut = creature('cuttlefish', { length: 1.0 }); cut.position.set(SX(1), 1.45, 0.4); animate(cut, 0, { gait: 'swim' });
  const UC = { uBandT: { value: 0 } };
  chain(cut, 'cuttleBands', UC, { vtx: 'varying vec3 vQc;', vafter: 'vQc = (uToBody * vec4(position, 1.0)).xyz;', frag: 'varying vec3 vQc; uniform float uBandT;',
    fmain: 'float bw = sin(vQc.z * 38.0 - uBandT * 7.0 + sin(vQc.x * 30.0) * 1.2); vec3 bc = mix(vec3(0.22, 0.1, 0.05), vec3(0.85, 0.6, 0.38), smoothstep(-0.3, 0.4, bw)); float cl = smoothstep(0.55, 1.0, sin(vQc.z * 9.0 + vQc.x * 6.0 - uBandT * 4.0)); bc = mix(bc, vec3(0.08, 0.05, 0.04), 0.7 * cl); bc = mix(bc, vec3(0.25, 0.55, 1.0), 0.3 * smoothstep(0.7, 1.0, sin(vQc.x * 25.0 + uBandT * 2.0))); diffuseColor.rgb = bc; totalEmissiveRadiance += bc * 0.08;' });
  A.push({ o: cut, run: t => { animate(cut, t, { gait: 'swim', amp: 1.6 }); UC.uBandT.value = t; cut.position.y = 1.45 + Math.sin(t * 1.3) * 0.06; cut.rotation.y = 0.12 * Math.sin(t * 0.8); cut.position.x = SX(1) + Math.sin(t * 0.7) * 0.08; } });
  /* 3 rattlesnake, coiled and rattling, glowing hot */
  const sn = creature('rattlesnake', { length: 1.05, ground: true }); sn.position.set(SX(2), PED, 0.4); sn.rotation.y = -0.4; animate(sn, 0, { gait: 'rattle' });
  sn.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { m.emissive = new THREE.Color('#ff6a10'); m.emissiveIntensity = 0.5; }); });
  A.push({ o: sn, run: t => { animate(sn, t, { gait: 'rattle', amp: 1.4 }); sn.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { m.emissiveIntensity = 0.45 + 0.25 * Math.sin(t * 3); }); }); } });
  /* 4 axolotl, the front-left leg regrows with a green glow */
  const ax = creature('axolotl', { length: 1.4, ground: true }); ax.position.set(SX(3), PED, 0.4); ax.rotation.y = -Math.PI / 2 + 0.55; animate(ax, 0, { gait: 'swim' });
  const vs = bodyVerts(ax), ymin = Math.min(...vs.map(p => p.y)), H = Math.max(...vs.map(p => p.y)) - ymin, zc = (Math.min(...vs.map(p => p.z)) + Math.max(...vs.map(p => p.z))) / 2;
  const foot = vs.filter(p => p.y < ymin + 0.25 * H && p.z > zc).reduce((a, p) => (p.x + 0.3 * p.z > a.x + 0.3 * a.z ? p : a), V(-9, 0, -9));
  const body = vs.filter(p => Math.abs(p.z - foot.z) < 0.05 && p.y > ymin + 0.3 * H), bodyX = body.length ? Math.max(...body.map(p => p.x)) : foot.x * 0.4;
  const J = V(Math.min(bodyX, foot.x) * 0.92, ymin + 0.38 * H, foot.z - 0.02), RR = foot.distanceTo(J) * 1.15;
  const UA = { uGrow: { value: 1 }, uGlow: { value: 0 }, uJ: { value: J }, uRR: { value: RR } };
  chain(ax, 'axoRegrow', UA, { vtx: 'uniform float uGrow; uniform vec3 uJ; uniform float uRR; varying float vLimb;\nvec3 regrow(vec3 p0) { vec3 q = (uToBody * vec4(p0, 1.0)).xyz; float w = step(uJ.x, q.x) * (1.0 - smoothstep(uRR, uRR * 1.2, distance(q, uJ))); vLimb = w; q = mix(q, uJ + (q - uJ) * max(uGrow, 0.02), w); return (uFromBody * vec4(q, 1.0)).xyz; }',
    vmain: 'transformed = animalMotion(regrow(transformed));', frag: 'varying float vLimb; uniform float uGlow;', fmain: 'totalEmissiveRadiance += vec3(0.3, 1.0, 0.55) * vLimb * uGlow;' });
  const spark = sprite('#7dffb0', 0.9); spark.material.depthTest = false; spark.renderOrder = 9; ax.add(spark); spark.position.copy(J.clone().lerp(foot, 0.5)).divideScalar(1); spark.scale.setScalar(0.25);
  A.push({ o: ax, run: (t, fillT) => { animate(ax, t, { gait: 'swim' }); const g = prog(t - fillT, 0.5, 2.3); UA.uGrow.value = fillT > 50 ? 1 : 0.05 + 0.95 * ease.inOut(g); UA.uGlow.value = fillT > 50 ? 0 : 3 * Math.sin(Math.min(1, prog(t - fillT, 0.3, 2.8)) * Math.PI);
    spark.material.opacity = Math.min(1, UA.uGlow.value * 0.4); spark.scale.setScalar(0.3 + 0.08 * Math.sin(t * 9)); } });
  /* 5 glass frog: see-through skin, red heart beating, organs and bones visible */
  const fr = creature('frog', { length: 1.0, ground: true }); fr.position.set(SX(4), PED, 0.45); fr.rotation.y = -0.35;
  fr.traverse(o => { if (!o.isMesh) return; o.material = [].concat(o.material).map(m => { m = m.clone(); if (/eye/i.test(o.name)) return m; m.transparent = true; m.opacity = 0.32; m.depthWrite = false; m.color.set('#b8f070'); m.roughness = 0.15; m.side = THREE.FrontSide; return m; })[0]; o.renderOrder = 3; o.castShadow = false; });
  fr.pose(0, 'Action'); const fb = new THREE.Box3().setFromObject(fr, true), fc = fb.getCenter(V()).sub(fr.position).divideScalar(fr.scale.x), fs = fb.getSize(V()).divideScalar(fr.scale.x);
  const org = new THREE.Group(); org.position.copy(fc); fr.add(org); const om = (c, e = 0) => M(c, { roughness: 0.35, emissive: c, emissiveIntensity: e });
  const heart = put(org, mesh(new THREE.SphereGeometry(fs.x * 0.11, 16, 12), om('#e0101a', 0.35), 0, -fs.y * 0.12, fs.z * 0.14, false));
  put(org, mesh(new THREE.SphereGeometry(fs.x * 0.16, 16, 10), om('#7a1418', 0.1), 0, -fs.y * 0.14, -fs.z * 0.02, false)).scale.set(1.2, 0.6, 1);
  put(org, mesh(new THREE.TorusGeometry(fs.x * 0.09, fs.x * 0.035, 8, 20), om('#e8d6c4'), 0, -fs.y * 0.16, -fs.z * 0.16, false)).rotation.x = Math.PI / 2;
  put(org, mesh(new THREE.BoxGeometry(fs.x * 0.05, fs.x * 0.05, fs.z * 0.55), om('#f4f0e6', 0.1), 0, fs.y * 0.12, -fs.z * 0.05, false));
  [-1, 1].forEach(sd => { put(org, mesh(new THREE.CylinderGeometry(fs.x * 0.02, fs.x * 0.02, fs.z * 0.35, 6), om('#f4f0e6', 0.1), sd * fs.x * 0.22, -fs.y * 0.05, -fs.z * 0.25, false)).rotation.set(0.6, 0, sd * 0.5); });
  org.traverse(o => { o.renderOrder = 1; });
  A.push({ o: fr, run: t => { fr.pose(t * 0.6, 'Action'); const b = Math.max(0, Math.sin(t * 9)) ** 6; heart.scale.setScalar(1 + 0.3 * b); heart.material.emissiveIntensity = 0.35 + 0.8 * b; } });
  A.forEach((a, k) => { a.o.userData.home = a.o.scale.x; s.add(a.o); });
  return A;
}
function board(T) {
  const st = T.stage({ sky: ['#101a28', '#05080d'], fog: [14, 40], fogColor: '#05080d', keyColor: '#cfe0ff', keyIntensity: 0.6, keyPos: [3, 8, 9], ambient: 0.35, ambientSky: '#6a7a99', shadowSize: 8, bloom: 0.35 });
  const s = { stage: st, add: st.add }, R = rng(12);
  const floorT = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#0d1219'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,130,170,.12)'; c.lineWidth = 2; for (let x = 0; x <= w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); c.beginPath(); c.moveTo(0, x); c.lineTo(w, x); c.stroke(); } }); floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(8, 8);
  s.add(mesh(new THREE.PlaneGeometry(40, 40), M('#ffffff', { map: floorT, roughness: 0.3, metalness: 0.4 }), 0, 0, 0, false)).rotation.x = -Math.PI / 2;
  const wallT = canvasTex(1024, 512, (c, w, h) => { c.fillStyle = '#0e1622'; c.fillRect(0, 0, w, h); for (let k = 0; k < 1800; k++) { c.fillStyle = `rgba(120,160,210,${R() * 0.05})`; c.fillRect(R() * w, R() * h, 3, 3); }
    c.strokeStyle = 'rgba(120,170,220,.07)'; c.lineWidth = 2; for (let y = 0; y < h; y += 40) for (let x = (y / 40 % 2) * 23; x < w; x += 46) { c.beginPath(); for (let a = 0; a < 7; a++) c.lineTo(x + Math.cos(a * Math.PI / 3) * 22, y + Math.sin(a * Math.PI / 3) * 22); c.stroke(); } });
  s.add(mesh(new THREE.PlaneGeometry(30, 10), M('#ffffff', { map: wallT, roughness: 0.8 }), 0, 4, -0.6, false));
  const frameM = M('#2a3340', { metalness: 0.6, roughness: 0.35 });
  s.slots = SLOTS.map((d, k) => { const x = SX(k), c = new THREE.Color(d.color);
    const fr = s.add(mesh(new RoundedBoxGeometry(1.86, 2.06, 0.5, 4, 0.08), frameM, x, (WIN_Y[0] + WIN_Y[1]) / 2, -0.25));
    const inner = new THREE.MeshStandardMaterial({ color: '#0a0f16', emissive: c, emissiveIntensity: 0.0, roughness: 0.8, map: canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * 0.6, 10, w / 2, h / 2, w * 0.75); gr.addColorStop(0, k === 2 ? '#7a2a9a' : '#ffffff'); gr.addColorStop(1, k === 2 ? '#101850' : '#202630'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) });
    inner.emissiveMap = inner.map; const win = s.add(mesh(new THREE.PlaneGeometry(1.66, 1.82), inner, x, (WIN_Y[0] + WIN_Y[1]) / 2, 0.01, false));
    const rim = s.add(mesh(new THREE.BoxGeometry(1.7, 0.03, 0.03), glowM(c.r * 0.3, c.g * 0.3, c.b * 0.3), x, WIN_Y[0] + 0.02, 0.05, false));
    const rimT = s.add(mesh(new THREE.BoxGeometry(1.7, 0.03, 0.03), rim.material, x, WIN_Y[1] - 0.02, 0.05, false));
    const ped = s.add(mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.12, 40), M('#1a2230', { metalness: 0.5, roughness: 0.3 }), x, PED - 0.06, 0.4)); const pedRing = s.add(mesh(new THREE.TorusGeometry(0.65, 0.012, 6, 48), rim.material, x, PED, 0.4, false)); pedRing.rotation.x = Math.PI / 2;
    const L = new THREE.SpotLight(d.color, 0, 5, 0.6, 0.6, 1.2); L.position.set(x + 0.4, 2.2, 1.6); L.target.position.set(x, 1.0, 0.4); s.add(L, L.target);
    const key = new THREE.SpotLight('#ffffff', 0, 6, 0.55, 0.7, 1.2); key.position.set(x - 0.6, 2.6, 2.4); key.target.position.set(x, 1.0, 0.4); s.add(key, key.target);
    return { inner, rim, L, key, c, x }; });
  s.A = boardAnimals(s);
  /* drifting dust motes in the light */
  s.dust = Array.from({ length: 50 }, (_, k) => { const p = sprite('#9fc4ff', 0.25); p.scale.setScalar(0.03 + (k % 3) * 0.01); s.add(p); return p; });
  return s;
}
/* fills: absolute video time at which slot k fills (null = not yet in this video) */
const FILL = [40.28, 42.58, 44.82, 47.34, 50.48]; /* voice: 'T-Rex', 'cuttlefish', 'rattlesnake', 'axolotl', 'glass frog' */
function boardRun(s, t, gt) {
  s.slots.forEach((sl, k) => { const f = clamp((gt - FILL[k]) / 0.35), flash = Math.exp(-Math.max(0, gt - FILL[k]) * 3) * (gt >= FILL[k] ? 1 : 0);
    sl.inner.emissiveIntensity = 0.06 + f * (k === 2 ? 0.55 : 0.32) + flash * 0.8; sl.rim.material.color.setRGB(sl.c.r * (0.3 + 2.2 * f), sl.c.g * (0.3 + 2.2 * f), sl.c.b * (0.3 + 2.2 * f)); sl.L.intensity = f * 8; sl.key.intensity = f * 10;
    const a = s.A[k], pop = ease.outBack(clamp((gt - FILL[k] - 0.05) / 0.45)); a.o.visible = pop > 0.01; a.o.scale.setScalar(a.o.userData.home * Math.max(0.01, pop)); a.run(gt - FILL[k] + 2, 2); });
  s.dust.forEach((p, k) => { const u = (gt * 0.03 + k * 0.137) % 1; p.position.set(-5.5 + ((k * 0.618) % 1) * 11 + Math.sin(gt * 0.3 + k) * 0.2, 0.4 + u * 2.6, 0.6 + (k % 5) * 0.35); p.material.opacity = 0.22 * Math.sin(u * Math.PI); });
  SP.slots = s.slots.map((sl, k) => ({ head: scrOf(s, V(sl.x, HEAD_Y, 0.05)), mid: scrOf(s, V(sl.x, 1.4, 0.05)), w: Math.abs(scrOf(s, V(sl.x + 0.85, HEAD_Y, 0.05))[0] - scrOf(s, V(sl.x - 0.85, HEAD_Y, 0.05))[0]), box: scrOf(s, V(sl.x, WIN_Y[1] - 0.3, 0.05)) }));
}
function boardHud(g, t, gt, { title = null, sub = '', at = 0.3, checks = false, counter = true } = {}) {
  if (!SP.slots) return;
  SP.slots.forEach((p, k) => { const on = gt >= FILL[k], f = ease.out(clamp((gt - FILL[k]) / 0.4)), size = clamp(p.w * 0.13, 26, 64);
    if (!on || f < 1) { const q = (1 - f) * (0.75 + 0.25 * ease.outBack(clamp((gt - SH('f09').start - 0.4 - k * 0.25) / 0.4))); if (q > 0.01) text(g, '?', p.mid[0], p.mid[1], { size: p.w * 0.45 * q * (1 + 0.04 * Math.sin(gt * 3 + k)), color: 'rgba(170,190,215,.55)', weight: 900, font: 'Nunito', alpha: clamp(q) }); }
    /* header card above the window */
    const w = p.w * 0.94, h = size * 1.95, x = p.head[0] - w / 2, y = p.head[1] - h - size * 0.1;
    g.save(); rr(g, x, y, w, h, size * 0.3); g.fillStyle = 'rgba(14,20,30,.88)'; g.fill(); g.lineWidth = Math.max(2, size * 0.06); g.strokeStyle = on ? SLOTS[k].color : 'rgba(120,140,170,.35)'; g.globalAlpha *= on ? 0.5 + 0.5 * f : 1; g.stroke(); g.restore();
    if (on) { text(g, SLOTS[k].title, p.head[0], y + h * 0.36, { size: size * (0.9 + 0.1 * f), color: '#ffffff', weight: 900, font: 'Nunito', alpha: f });
      text(g, SLOTS[k].sub, p.head[0], y + h * 0.74, { size: size * 0.56, color: SLOTS[k].color, weight: 800, font: 'Nunito', alpha: f, spacing: 2 }); }
    else text(g, `UPGRADE ${k + 1}`, p.head[0], y + h / 2, { size: size * 0.55, color: 'rgba(170,190,215,.6)', weight: 800, font: 'Nunito', spacing: 3 });
    if (checks) { const kk = ease.outBack(clamp((t - 0.6 - k * 0.12) / 0.35)), bs = clamp(p.w * 0.16, 30, 60); if (kk > 0) { g.save(); g.translate(p.box[0], p.box[1]); g.scale(kk, kk); rr(g, -bs / 2, -bs / 2, bs, bs, bs * 0.18); g.fillStyle = 'rgba(14,20,30,.85)'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#ffffff'; g.stroke(); g.restore(); } }
  });
  if (title) { const k = ease.out(clamp((t - at) / 0.5)); text(g, title, E.W / 2, 92 + (1 - k) * 20, { size: 64, color: '#ffffff', weight: 900, font: 'Nunito', alpha: k, stroke: 9, strokeColor: 'rgba(0,0,0,.5)' });
    if (sub) text(g, sub, E.W / 2, 150 + (1 - k) * 20, { size: 30, color: '#ffb35c', weight: 800, font: 'Nunito', alpha: k, spacing: 4 }); }
  if (counter) { const n = FILL.filter(f => gt >= f).length; if (n) { rr(g, 60, 50, 250, 60, 30); g.fillStyle = 'rgba(14,20,30,.85)'; g.fill(); text(g, `UPGRADES ${n}/5`, 185, 81, { size: 30, color: '#ffffff', weight: 900, font: 'Nunito', spacing: 2 }); } }
}
const WIDE = { p: [0, 1.75, 9.6], l: [0, 1.5, 0] };
const near = k => ({ p: [SX(k) + 0.35, 1.7, 5.2], l: [SX(k), 1.55, 0] });
function boardCam(s, t, i, from, to, mv = 0.7) { const k = ease.inOut(clamp(t / mv)), P = V(...from.p).lerp(V(...to.p), k), L = V(...from.l).lerp(V(...to.l), k), d = clamp(t / i.dur);
  const c = s.stage.camera; c.position.copy(P).add(V(Math.sin(t * 0.4) * 0.05 - 0.15 * d, Math.sin(t * 0.33) * 0.03, -0.35 * d)); c.lookAt(L); if (c.fov !== 40) { c.fov = 40; c.updateProjectionMatrix(); } }
shot('f09', {
  init(T) { return board(T); },
  draw(s, t, i) { const gt = i.globalT ?? 35.6 + t; boardCam(s, t, i, { p: [0.4, 1.9, 6.2], l: [0, 1.5, 0] }, WIDE, i.dur); boardRun(s, t, gt); },
  overlay(g, t, i) { boardHud(g, t, i.globalT, { title: '5 UPGRADES', sub: 'BORROWED FROM LIVING ANIMALS', at: 0.6, counter: false }); },
});
[['f10', 0, 43.3], ['f11', 1, 46.2], ['f12', 2, 48.7], ['f13', 3, 51.6], ['f14', 4, 54.4]].forEach(([id, k, t0]) => shot(id, {
  init(T) { return board(T); },
  draw(s, t, i) { const gt = i.globalT ?? t0 + t; boardCam(s, t, i, k ? near(k - 1) : WIDE, near(k), k ? 0.55 : 0.8); boardRun(s, t, gt); },
  overlay(g, t, i) { boardHud(g, t, i.globalT); },
}));
shot('f15', {
  init(T) { return board(T); },
  draw(s, t, i) { const gt = i.globalT ?? 58.2 + t; boardCam(s, t, i, near(4), { p: [0, 1.7, 8.4], l: [0, 1.45, 0] }, 1.0); boardRun(s, t, gt); },
  overlay(g, t, i) { boardHud(g, t, i.globalT, { title: 'HOW MANY ACTUALLY WORK?', at: 1.3, checks: true, counter: false }); },
});
