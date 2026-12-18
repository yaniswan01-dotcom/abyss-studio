// Sample shots s01-s04 (100-116 s): Hell Creek at dusk, the lab egg hatching, Ruby's flashlight finds the hatchling, "PATCH".
import * as THREE from 'three';
import { registerShot, E, ease, prog, clamp, lerp, text, rng } from '/engine/core.js';
import { mat, canvasTex } from '/engine/three-kit.js';
import { creature } from '/project/scenes/models.js';
import { montana } from '/project/scenes/montana.js';
import { hybrid } from '/project/scenes/hybrid.js';
import { ruby, stockTrailer } from '/project/scenes/people.js';
import { straw, grassField, sage, florAnimate } from '/project/scenes/flora.js';
import { V, cam, boneAt, mesh } from '/project/scenes/sets.js';

const shot = (id, def) => registerShot(id, { kind: '3d', ...def });
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, metalness: 0, ...o });
const world = (T, look) => { const W = montana(T, { look }); return { stage: W.st, add: W.add, up: [], look: W.look }; };
const fade = (t, a, b, f = 0.45) => clamp(Math.min((t - a) / f, (b - t) / f));
// clean caption: thin rules either side of spaced caps, centred low; small = place title
function caption(g, t, str, { a = 0.5, b = 3.6, y = E.H * 0.8, size = 46, sub = '' } = {}) {
  const k = fade(t, a, b); if (k <= 0) return; const rise = (1 - ease.out(clamp((t - a) / 0.8))) * 14;
  g.save(); g.globalAlpha *= k; g.font = `600 ${size}px "Montserrat"`; if ('letterSpacing' in g) g.letterSpacing = `${size * 0.28}px`;
  const w = g.measureText(str).width / 2 + 40; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(E.W / 2 - w - 90, y + rise - 1, 70, 2); g.fillRect(E.W / 2 + w + 20, y + rise - 1, 70, 2); g.restore();
  text(g, str, E.W / 2 + size * 0.14, y + rise, { size, font: 'Montserrat', weight: 600, spacing: size * 0.28, alpha: k, glow: 22, glowColor: 'rgba(0,0,0,.85)' });
  if (sub) text(g, sub, E.W / 2, y + rise + size * 0.95, { size: size * 0.55, font: 'Montserrat', weight: 600, spacing: 5, alpha: k * 0.95, color: '#ffd9b0', glow: 14, glowColor: 'rgba(0,0,0,.8)' });
}

// ---- s01 Hell Creek badlands at dusk, slow push
/* a dry, river-cut creek bed winding from the foreground toward the buttes: gravel floor, cut banks, sage and grass along it */
function creek(s) {
  const Math = Object.assign(Object.create(globalThis.Math), { random: rng(21) }); /* deterministic: same pebbles in every render chunk */
  const P = [[40, 116], [30, 100], [18, 88], [6, 78], [-8, 70], [-22, 58], [-34, 50]].map(([x, z]) => V(x, 0, z)), C = new THREE.CatmullRomCurve3(P), N = 120;
  const bed = canvasTex(256, 1024, (c, w, h) => { c.fillStyle = '#9a8264'; c.fillRect(0, 0, w, h); for (let k = 0; k < 4000; k++) { const v = 90 + Math.random() * 90 | 0; c.fillStyle = `rgba(${v + 30},${v + 10},${v - 15},${0.3 + Math.random() * 0.5})`; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 0.6 + Math.random() * 2.2, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(70,52,38,.45)'; c.lineWidth = 3; for (let k = 0; k < 14; k++) { c.beginPath(); let x = w * (0.2 + Math.random() * 0.6); for (let y = 0; y <= h; y += 16) { x += (Math.random() - 0.5) * 10; c.lineTo(x, y); } c.stroke(); } });
  const ribbon = (half, y, drop, mat) => { const pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) { const u = i / N, p = C.getPointAt(u), tg = C.getTangentAt(u), n = V(-tg.z, 0, tg.x).normalize(), w = half * (0.8 + 0.4 * Math.sin(u * 17));
      [[-1, -1], [-0.6, 0], [0.6, 0], [1, -1]].forEach(([k, e]) => { pos.push(p.x + n.x * w * k, y + (e ? drop : 0) * 0 + (e === -1 ? 0.02 : -drop), p.z + n.z * w * k); uv.push((k + 1) / 2, u * 8); });
      if (i) for (let j = 0; j < 3; j++) { const a = (i - 1) * 4 + j, b = i * 4 + j; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return s.add(m); };
  bed.wrapS = bed.wrapT = THREE.RepeatWrapping; ribbon(3.2, 0.09, 0.0, new THREE.MeshStandardMaterial({ map: bed, roughness: 1, color: '#a8957c', side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 }));
  const peb = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, flatShading: true }), 500), Mx = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  for (let k = 0; k < 500; k++) { const u = Math.random(), p = C.getPointAt(u), tg = C.getTangentAt(u), n = V(-tg.z, 0, tg.x), off = (Math.random() - 0.5) * 6.5, r = 0.04 + Math.random() ** 3 * 0.45;
    q.setFromEuler(new THREE.Euler(Math.random() * 3, Math.random() * 3, 0)); peb.setMatrixAt(k, Mx.compose(V(p.x + n.x * off, r * 0.3, p.z + n.z * off), q, V(r, r * 0.6, r))); peb.setColorAt(k, col.set(['#b9a68c', '#8c7a66', '#d6c6ae', '#6e6256', '#a08a70'][k % 5])); }
  peb.castShadow = peb.receiveShadow = true; s.add(peb);
  s.add(grassField([0, 60, 60, 120], 3500, { seed: 4, look: 'dusk', tall: 1.2, avoid: (x, z) => { const d = P.reduce((m, p) => Math.min(m, Math.hypot(p.x - x, p.z - z)), 99); return d < 3.5; } }));
  for (let k = 0; k < 26; k++) { const u = k / 26, p = C.getPointAt(u), tg = C.getTangentAt(u), n = V(-tg.z, 0, tg.x), sd = k % 2 ? 1 : -1, d = 4.5 + (k * 7 % 5); s.add(sage(0.7 + (k % 4) * 0.25, { seed: k + 3, look: 'dusk' })).position.set(p.x + n.x * d * sd, 0, p.z + n.z * d * sd); }
}
shot('s01', {
  init(T) { const s = world(T, 'dusk'); creek(s); return s; },
  draw(s, t, i) { florAnimate(i.globalT ?? t); cam(s, t, i, [30, 13, 98], [-40, 4, 40], { push: 0.08, side: 5, fov: 44 }); },
  overlay(g, t) { caption(g, t, 'HELL CREEK, MONTANA', { a: 0.6, b: 3.6, y: E.H * 0.82, size: 40, sub: '66 million years after the last T. rex' }); },
});

// ---- s02 the lab at night: the egg cracks, the hatchling's head comes out
function egg(s) {
  const g = new THREE.Group(), shell = M('#efe8da', { side: THREE.DoubleSide, roughness: 0.7 }), R = 0.13, CUT = 0.62;
  const eg = new THREE.SphereGeometry(R, 40, 24, 0, Math.PI * 2, CUT, Math.PI - CUT), p = eg.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0.095) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, y - 0.018 * Math.abs(Math.sin(a * 7))); } } /* jagged crack line (from cast_hybrid h10) */
  eg.computeVertexNormals(); const base = new THREE.Mesh(eg, shell); base.castShadow = true;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 12, 0, Math.PI * 2, 0, CUT + 0.12), shell); cap.castShadow = true;
  const cracks = new THREE.Mesh(new THREE.SphereGeometry(R * 1.004, 40, 24), new THREE.MeshBasicMaterial({ map: canvasTex(512, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.strokeStyle = '#2a2018'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= w; x += 16) c.lineTo(x, h * 0.2 + (x / 16 % 2 ? 10 : -8)); c.stroke();
    for (let k = 0; k < 9; k++) { const x = k * w / 9 + 20; c.beginPath(); c.moveTo(x, h * 0.2); c.lineTo(x + 12, h * 0.3); c.lineTo(x - 6, h * 0.4); c.stroke(); } }), transparent: true, opacity: 0, depthWrite: false }));
  const body = new THREE.Group(); body.add(base, cap, cracks); body.scale.set(1, 1.3, 1); g.add(body);
  return Object.assign(g, { body, cap, cracks, R });
}
shot('s02', {
  init(T) {
    const st = T.stage({ sky: '#06080d', fog: [4, 16], fogColor: '#06080d', keyColor: '#ffb070', keyIntensity: 0.25, keyPos: [2, 6, 3], ambient: 0.12, ambientSky: '#3a4a66', shadowSize: 3, bloom: 0.25 });
    const s = { stage: st, add: st.add, up: [] }, R = rng(7), dark = M('#14171c');
    const scuff = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#8a8a8a'; c.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { const y = R() * h, v = 110 + R() * 60 | 0; c.strokeStyle = `rgba(${v},${v},${v},.25)`; c.lineWidth = 1; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + (R() - 0.5) * 6); c.stroke(); }
      for (let k = 0; k < 120; k++) { const x = R() * w, y = R() * h, a = R() * 6.28, l = 10 + R() * 60, v = R() < 0.5 ? 200 : 60; c.strokeStyle = `rgba(${v},${v},${v},.5)`; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
      for (let k = 0; k < 14; k++) { const g = c.createRadialGradient(0, 0, 0, 0, 0, 40); g.addColorStop(0, 'rgba(70,60,50,.35)'); g.addColorStop(1, 'rgba(70,60,50,0)'); c.save(); c.translate(R() * w, R() * h); c.scale(1 + R() * 2, 1); c.fillStyle = g; c.fillRect(-80, -40, 160, 80); c.restore(); } });
    const steel = new THREE.MeshStandardMaterial({ color: '#b6bec6', map: scuff, roughnessMap: scuff, metalness: 0.65, roughness: 0.55 }), glass = new THREE.MeshPhysicalMaterial({ color: '#dff3f5', transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0, side: THREE.DoubleSide, depthWrite: false });
    s.add(mesh(new THREE.PlaneGeometry(30, 30), M('#1a1d22', { roughness: 0.6 }), 0, 0, 0, false)).rotation.x = -Math.PI / 2;
    s.add(mesh(new THREE.BoxGeometry(14, 4, 0.2), M('#1c2026'), 0, 2, -2.2));
    s.add(mesh(new THREE.BoxGeometry(2.4, 0.06, 0.9), steel, 0, 0.9, 0)); /* steel bench */
    [[-1.1, -0.4], [1.1, -0.4], [-1.1, 0.4], [1.1, 0.4]].forEach(([x, z]) => s.add(mesh(new THREE.BoxGeometry(0.05, 0.88, 0.05), steel, x, 0.44, z)));
    s.add(mesh(new THREE.BoxGeometry(2.3, 0.04, 0.8), dark, 0, 0.25, 0));
    /* the incubator ring the egg sits in, and a few lab things */
    const ring = s.add(mesh(new THREE.TorusGeometry(0.1, 0.018, 10, 32), steel, 0, 0.94, 0)); ring.rotation.x = Math.PI / 2;
    /* glassware with liquid: beakers and a flask */
    [[-0.55, -0.1, 0.045, 0.14, '#3fd0b0', 0.6], [-0.44, 0.08, 0.035, 0.11, '#e8a040', 0.45], [-0.66, 0.1, 0.03, 0.09, '#b05cff', 0.7]].forEach(([x, z, r, h, c, f]) => {
      s.add(mesh(new THREE.CylinderGeometry(r, r * 0.97, h, 24, 1, true), glass, x, 0.93 + h / 2, z, false));
      s.add(mesh(new THREE.CylinderGeometry(r * 0.93, r * 0.9, h * f, 24), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, transparent: true, opacity: 0.8, roughness: 0.1 }), x, 0.93 + h * f / 2 + 0.003, z, false)); });
    const flask = s.add(mesh(new THREE.SphereGeometry(0.055, 20, 14), glass, -0.32, 0.985, -0.18, false)); s.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.09, 12, 1, true), glass, -0.32, 1.07, -0.18, false));
    s.add(mesh(new THREE.SphereGeometry(0.05, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#7ad0ff', emissive: '#3a90c0', emissiveIntensity: 0.4, transparent: true, opacity: 0.8 }), -0.32, 0.982, -0.18, false));
    /* rack of sample tubes */
    const rack = s.add(new THREE.Group()); rack.position.set(0.42, 0.93, -0.2); rack.rotation.y = -0.3;
    rack.add(mesh(new THREE.BoxGeometry(0.34, 0.012, 0.08), M('#d8dde2', { roughness: 0.5 }), 0, 0.004, 0), mesh(new THREE.BoxGeometry(0.34, 0.012, 0.08), M('#d8dde2', { roughness: 0.5 }), 0, 0.07, 0));
    [-0.16, 0.16].forEach(x => rack.add(mesh(new THREE.BoxGeometry(0.012, 0.08, 0.08), M('#d8dde2'), x, 0.04, 0)));
    ['#e04848', '#e04848', '#f0c040', '#40a0e0', '#40a0e0', '#e04848', '#70c060', '#f0c040'].forEach((c, k) => { const x = -0.13 + k * 0.037;
      rack.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.1, 10), glass, x, 0.05, 0, false), mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.018, 10), M(c, { roughness: 0.5 }), x, 0.108, 0));
      rack.add(mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.04 + (k * 13 % 5) * 0.008, 8), M(['#c03030', '#e0d080', '#90d0f0'][k % 3], { emissive: '#301010', roughness: 0.2 }), x, 0.025 + (k * 13 % 5) * 0.004, 0)); });
    /* clipboard with notes and a pen */
    const notes = canvasTex(256, 340, (c, w, h) => { c.fillStyle = '#f2efe6'; c.fillRect(0, 0, w, h); c.fillStyle = '#334'; c.font = 'bold 22px sans-serif'; c.fillText('SPEC. H-7  /  EGG 3', 16, 34); c.strokeStyle = 'rgba(40,50,80,.55)'; c.lineWidth = 2;
      for (let y = 60; y < h - 20; y += 22) { c.beginPath(); c.moveTo(16, y); for (let x = 16; x < 40 + R() * 200; x += 6) c.lineTo(x, y + (R() - 0.5) * 3); c.stroke(); } c.strokeStyle = '#c03030'; c.beginPath(); c.arc(200, 280, 26, 0, 7); c.stroke(); });
    const cb = s.add(new THREE.Group()); cb.position.set(0.62, 0.935, 0.18); cb.rotation.y = 0.4;
    cb.add(mesh(new THREE.BoxGeometry(0.24, 0.008, 0.32), M('#7a5532'), 0, 0, 0)); const pg = cb.add(mesh(new THREE.PlaneGeometry(0.21, 0.28), new THREE.MeshStandardMaterial({ map: notes, roughness: 0.95 }), 0, 0.0055, 0.01)); pg.rotation.x = -Math.PI / 2;
    cb.add(mesh(new THREE.BoxGeometry(0.07, 0.012, 0.025), M('#9a9a9a', { metalness: 0.7, roughness: 0.3 }), 0, 0.008, -0.15)); const pen = cb.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 8), M('#203060'), 0.15, 0.006, 0)); pen.rotation.set(Math.PI / 2, 0, 0.5);
    /* cables from the monitors and the incubator, draped over the bench edge to the floor */
    const cable = (pts, c = '#101114', r = 0.007) => s.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => V(...q))), 40, r, 6), M(c, { roughness: 0.6 })));
    cable([[-0.75, 1.0, -0.45], [-0.6, 0.94, -0.3], [-0.3, 0.935, -0.38], [-0.1, 0.935, -0.42], [0.2, 0.94, -0.44], [0.5, 0.92, -0.46], [0.6, 0.7, -0.5], [0.55, 0.2, -0.55], [0.4, 0.01, -0.7]]);
    cable([[0.8, 1.0, -0.6], [0.9, 0.94, -0.4], [1.05, 0.935, -0.2], [1.22, 0.85, -0.1], [1.25, 0.4, 0.0], [1.4, 0.01, 0.2]], '#202428');
    cable([[0.06, 0.935, -0.05], [0.12, 0.935, -0.2], [0.25, 0.94, -0.35], [0.5, 0.94, -0.42], [0.9, 0.94, -0.44], [1.2, 0.8, -0.45], [1.22, 0.01, -0.6]], '#d04030', 0.005);
    /* incubator lid, a glass dome swung open behind the egg on a steel hinge arm */
    const lid = s.add(new THREE.Group()); lid.position.set(0, 0.95, -0.16); lid.rotation.x = -1.15;
    lid.add(mesh(new THREE.SphereGeometry(0.16, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), glass, 0, 0, 0.16, false)); const rim = lid.add(mesh(new THREE.TorusGeometry(0.16, 0.008, 8, 40), steel, 0, 0, 0.16)); rim.rotation.x = Math.PI / 2;
    s.add(mesh(new THREE.BoxGeometry(0.06, 0.03, 0.03), steel, 0, 0.945, -0.16));
    const base = s.add(mesh(new THREE.CylinderGeometry(0.17, 0.18, 0.03, 40), M('#2a2e34', { metalness: 0.4, roughness: 0.5 }), 0, 0.945, 0));
    s.add(mesh(new THREE.BoxGeometry(0.05, 0.012, 0.004), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 2.2, 0.8) }), 0, 0.95, 0.178, false)); /* green status light */
    /* monitors with a soft blue glow */
    const beat = (x) => { const u = x % 128; return u < 40 ? 0 : u < 46 ? -(u - 40) * 3 : u < 52 ? -18 + (u - 46) * 12 : u < 58 ? 54 - (u - 52) * 14 : u < 64 ? -30 + (u - 58) * 5 : u < 80 ? Math.sin((u - 64) / 16 * Math.PI) * -8 : 0; };
    s.ekg = []; const scr = (seed) => { const tx = canvasTex(512, 160, (c, w, h) => { c.fillStyle = '#04121c'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(60,140,180,.18)'; c.lineWidth = 1; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.strokeStyle = seed ? '#ffcf5a' : '#5fffa0'; c.lineWidth = 3; c.shadowColor = c.strokeStyle; c.shadowBlur = 8; c.beginPath(); for (let x = 0; x <= w; x += 2) c.lineTo(x, h * 0.55 + (seed ? Math.sin(x * 0.05) * 14 : beat(x))); c.stroke(); });
      tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(0.5, 1); s.ekg.push(tx); return tx; };
    [[-0.75, 0.2, 0.25], [0.8, -0.25, -0.3]].forEach(([x, z, ry], k) => { const m = s.add(mesh(new THREE.BoxGeometry(0.62, 0.4, 0.04), dark, x, 1.25, z - 0.3)); m.rotation.y = ry;
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.34), new THREE.MeshBasicMaterial({ map: scr(k), color: new THREE.Color(1.3, 1.3, 1.3) })); p.position.z = 0.021; m.add(p);
      const hud = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.08), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(512, 72, (c, w, h) => { c.fillStyle = 'rgba(120,220,255,.85)'; c.font = 'bold 34px monospace'; c.fillText(k ? 'TEMP 37.8 C   O2 98%' : 'HR 182   EMBRYO H-7', 12, 48); }) })); hud.position.set(0, 0.12, 0.022); m.add(hud);
      s.add(mesh(new THREE.BoxGeometry(0.04, 0.3, 0.04), dark, x, 1.05, z - 0.3)); });
    const blue = new THREE.PointLight('#4fd0c0', 1.4, 3); blue.position.set(0, 1.3, -0.2); s.add(blue);
    /* the lamp: arm, shade, bulb, warm spot pool */
    s.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.3, 8), steel, 0.35, 1.55, -0.35));
    const shade = s.add(mesh(new THREE.ConeGeometry(0.16, 0.16, 24, 1, true), M('#2a2d33', { side: THREE.DoubleSide, metalness: 0.5 }), 0.15, 1.64, 0.25));
    s.add(mesh(new THREE.SphereGeometry(0.04, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3, 1.8) }), 0.15, 1.58, 0.25));
    const L = new THREE.SpotLight('#ffbf7a', 1.6, 4, 0.6, 0.7, 1.2); L.position.set(0.15, 1.58, 0.25); L.target.position.set(0, 0.9, 0); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); s.add(L, L.target);
    s.egg = s.add(egg(s)); s.egg.position.set(0, 0.93 + 0.13 * 1.3, 0);
    s.hatch = hybrid({ age: 'hatchling' }); s.hatch.scale.multiplyScalar(0.8); s.hatch.rotation.set(-0.95, 0.35, 0); s.add(s.hatch);
    s.hatch.position.set(0, 0.95, 0.02); s.hatch.updateMatrixWorld(true);
    const hp = s.hatch.parts.head.getWorldPosition(V()); s.head0 = V(-hp.x, s.egg.position.y + 0.19 - hp.y, -hp.z).add(s.hatch.position); /* head just over the crack */
    s.bits = [0, 1, 2, 3, 4].map(i => { const f = s.add(mesh(new THREE.CircleGeometry(0.02 + 0.008 * (i % 2), 3 + (i % 3)), M('#efe8da', { side: THREE.DoubleSide }), 0, 0, 0)); f.visible = false; return f; });
    return s;
  },
  draw(s, t, i) {
    s.ekg.forEach((x, k) => x.offset.x = t * (k ? 0.12 : 0.35));
    const knock = (a) => Math.max(0, 1 - Math.abs(t - a - 0.12) * 7), e = s.egg, rock = Math.sin(t * 38) * 0.07 * (knock(0.15) + knock(1.0) * 0.6 + knock(1.75)); /* shakes on the crack sounds (0.15, 1.75) */
    e.rotation.z = t < 2.15 ? rock : 0; e.rotation.x = t < 2.15 ? rock * 0.4 : 0; e.cracks.material.opacity = clamp((t - 0.15) / 0.3) * 0.5 + clamp((t - 1.75) / 0.2) * 0.5;
    const pop = prog(t, 2.15, 2.85), cp = e.cap; cp.visible = t < 3.3; e.cracks.visible = t < 2.15;
    cp.position.set(0.18 * pop, 0.03 + 0.08 * Math.sin(pop * Math.PI) - 0.2 * pop * pop, 0.05 * pop); cp.rotation.z = -2.2 * ease.out(pop);
    s.bits.forEach((f, k) => { f.visible = t > 2.2; const q = prog(t, 2.2, 2.55 + k * 0.05); f.position.set((k - 2) * 0.09 * q + 0.02, 0.94 + 0.12 * Math.sin(q * Math.PI) * (1 - q * 0.6), 0.08 * Math.sin(k * 2.1) * q); f.rotation.set(-Math.PI / 2, 0, k * 1.3); });
    /* struggles out in two pushes (the second on the peep at 2.7), then shakes its head free */
    const up = 0.55 * ease.out(prog(t, 2.2, 2.5)) + 0.45 * ease.out(prog(t, 2.7, 3.1)), shk = Math.sin(t * 26) * 0.22 * Math.max(0, 1 - Math.abs(t - 3.3) * 3);
    s.hatch.position.copy(s.head0).add(V(0, -0.17 * (1 - up), 0)); s.hatch.visible = t > 2.15;
    s.hatch.rotation.set(-0.95 - 0.12 * Math.sin(prog(t, 2.2, 3.1) * Math.PI * 2), 0.35 + shk + Math.sin(t * 1.7) * 0.1 * up, shk * 0.6); s.hatch.pose(t, 'loopIdle_');
    cam(s, t, i, [0.45, 1.3, 1.15], [0, 1.16, 0], { push: 0.3, side: 0.25, fov: 34 });
  },
  overlay(g, t) { caption(g, t, 'BUILT, NOT LAID', { a: 1.6, b: 3.7, y: E.H * 0.84, size: 50 }); },
});

// ---- s03 / s04 night at the ranch: stock trailer, straw, the hatchling; Ruby's flashlight
const HP = V(2.2, 0, 2.6); /* the hatchling's spot in the straw */
function ranch(T) {
  const s = world(T, 'night');
  const tr = s.add(stockTrailer(5)); tr.rotation.y = Math.PI / 2; tr.position.set(0, 0, 0);
  s.add(straw(1.3, 3000, { seed: 3, look: 'night' })).position.set(HP.x, 0, HP.z + 0.1); /* straw spilled out of the trailer */
  s.add(straw([1.6, 0.9], 1200, { seed: 8, look: 'night' })).position.set(HP.x - 1.3, 0, HP.z - 0.9);
  s.hatch = s.add(hybrid({ age: 'hatchling' })); s.hatch.position.copy(HP).add(V(0, 0.04, 0)); s.hatch.rotation.y = -0.9;
  s.stage.hemi.intensity *= 0.7;
  /* yard light on the barn side, far behind: a cold blue pool so the set isn't black */
  const yard = new THREE.PointLight('#8fb0ff', 12, 30); yard.position.set(-8, 6, -6); s.add(yard);
  return s;
}
function flashlight(s, power = 40, body = true, showBeam = true) {
  const f = new THREE.Group(); f.visible = body; f.add(mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.2, 12), M('#2b2b2b', { metalness: 0.5, roughness: 0.4 }), 0, 0, 0));
  f.children[0].rotation.x = Math.PI / 2; f.add(mesh(new THREE.CircleGeometry(0.02, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 4.6, 3.6) }), 0, 0, 0.101)); s.add(f);
  const L = new THREE.SpotLight('#fff1d6', power, 14, 0.24, 0.45, 1.4); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); s.add(L, L.target);
  const cone = new THREE.ConeGeometry(1, 1, 32, 1, true); cone.translate(0, -0.5, 0); cone.rotateX(-Math.PI / 2); /* apex at origin, opening along +z */
  const tex = canvasTex(8, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.25, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const beam = s.add(new THREE.Mesh(cone, new THREE.MeshBasicMaterial({ color: '#fff0cc', map: tex, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }))); beam.visible = showBeam;
  return (from, to) => { f.position.copy(from); f.lookAt(to); L.position.copy(from); L.target.position.copy(to); const d = from.distanceTo(to);
    beam.position.copy(from); beam.lookAt(to); beam.scale.set(d * Math.tan(0.2), d * Math.tan(0.2), d); };
}
shot('s03', {
  init(T) { const s = ranch(T); s.ruby = s.add(ruby(9, { torch: true })); s.aim = flashlight(s, 40, false); return s; },
  draw(s, t, i) {
    /* Ruby walks at exactly her stride speed (1.1 m/s) toward the straw, stops at 2.7 s (just before her gasp at 2.85), then idles */
    const r = s.ruby, V0 = 1.1, STOP = 2.7, yaw = 2.3, d = V0 * Math.min(t, STOP);
    r.position.set(-1.9 + Math.sin(yaw) * d, 0, 6.6 + Math.cos(yaw) * d); r.rotation.y = yaw;
    if (t < STOP) r.act(t, 'walk', { speed: V0, hold: 'flashlight' }); else r.act(t - STOP, 'idle', { hold: 'flashlight' });
    r.updateMatrixWorld(true); const tg = r.userData.torch, from = tg.localToWorld(V(0, 0, 0.1));
    const sweep = ease.inOut(prog(t, 0.2, 2.8)), to = V(lerp(-1.4, HP.x, sweep), 0.15, lerp(1.4, HP.z, sweep)).add(V(Math.sin(t * 2.1) * 0.06 * (1 - sweep), 0, 0));
    s.aim(from, to); s.hatch.pose(t, 'loopIdle_');
    cam(s, t, i, [-3.6, 1.5, 7.4], [1.5, 0.4, 2.8], { push: 0.38, side: 0.4, fov: 40 });
  },
});
shot('s04', {
  init(T) { const s = ranch(T); s.aim = flashlight(s, 22, false, false); s.hatch.rotation.y = -0.55;
    s.glow = s.add(new THREE.Mesh(new THREE.SphereGeometry(0.02, 16, 12), new THREE.MeshBasicMaterial({ color: '#ff9a3a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))); return s; },
  draw(s, t, i) {
    const h = s.hatch; h.pose(t, t < 1.0 ? 'loopIdle_' : 'loopLookingUp'); h.updateMatrixWorld(true);
    const hd = h.parts.head.getWorldPosition(V()); s.aim(V(0.9, 1.05, 4.6).add(V(Math.sin(t * 2.3) * 0.02, Math.sin(t * 3.1) * 0.015, 0)), hd.clone().add(V(0, -0.05, 0)));
    if (h.parts.patch) { const pp = h.parts.patch.getWorldPosition(V()), q = Math.max(0, ...[0.3, 1.8, 3.3].map(a => t < a ? 0 : Math.exp(-(t - a) * 4) * (t - a < 0.08 ? (t - a) / 0.08 : 1))); s.glow.position.copy(pp); s.glow.scale.setScalar(0.8 + 0.7 * q); s.glow.material.opacity = 0.25 + 0.6 * q; } else s.glow.visible = false;
    cam(s, t, i, [HP.x - 0.6, 0.42, HP.z + 1.15], [hd.x, hd.y - 0.04, hd.z], { push: 0.3, side: 0.15, fov: 34 });
  },
  overlay(g, t) { caption(g, t, 'PATCH', { a: 1.5, b: 3.75, y: E.H * 0.2, size: 72 }); },
});
