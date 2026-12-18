// Low-poly toon Los Angeles for the 3D look (realistic hero, simple world): Wilshire Blvd, park + tar pit, museum, studio board.
// 1 unit = 1 m. Street runs along x; far sidewalk + buildings at z < 0; hedge, park, tar pit and museum at z > 8.
import * as THREE from 'three';
import { canvasTex, mat, basic } from '/engine/three-kit.js';
import { rng, lerp, clamp, ease } from '/engine/core.js';

const C = c => new THREE.Color(c);
const flat = (c, o = {}) => mat(c, { flat: true, roughness: 0.95, ...o });
const mesh = (geo, m, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };
const grp = (...xs) => { const g = new THREE.Group(); xs.forEach(x => g.add(x)); return g; };

// ---------- props ----------
export function palm(x, z, h = 9, seed = 1) {
  const R = rng(seed), g = new THREE.Group(), lean = (R() - 0.5) * 0.12, trunk = flat('#8a6c4e');
  for (let i = 0; i < 6; i++) { const s = mesh(new THREE.CylinderGeometry(0.17 - i * 0.012, 0.2 - i * 0.012, h / 6 + 0.05, 7), trunk, lean * i * h / 6, h / 12 + i * h / 6, 0); g.add(s); }
  const top = new THREE.Vector3(lean * h, h, 0), leaf = flat('#4f8b3b'), leafD = flat('#3e7330');
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + R(), f = mesh(new THREE.ConeGeometry(0.32, 3.2, 4), i % 2 ? leaf : leafD); f.scale.z = 0.25; f.position.copy(top); f.rotation.set(0, -a, 0); f.rotateZ(-1.15 - R() * 0.4); f.translateY(1.5); g.add(f); }
  g.add(mesh(new THREE.IcosahedronGeometry(0.45, 0), flat('#6b5236'), top.x, top.y - 0.1, 0));
  g.position.set(x, 0, z); return g;
}
export function tree(x, z, s = 1, seed = 2) { const R = rng(seed), g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.18 * s, 0.26 * s, 2.4 * s, 6), flat('#6e5038'), 0, 1.2 * s, 0));
  [['#5f9a3c', 0, 3.4, 0, 1.6], ['#6fab45', 0.7, 3.0, 0.4, 1.1], ['#548c35', -0.6, 3.1, -0.3, 1.2]].forEach(([c, dx, dy, dz, r]) => g.add(mesh(new THREE.IcosahedronGeometry(r * s * (0.9 + R() * 0.2), 0), flat(c), dx * s, dy * s, dz * s)));
  g.position.set(x, 0, z); return g; }
export function cloud(x, y, z, s = 1, seed = 3) { const R = rng(seed), g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: C('#ffffff'), emissive: C('#ffe9d6'), emissiveIntensity: 0.35, roughness: 1 });
  for (let i = 0; i < 7; i++) { const b = mesh(new THREE.IcosahedronGeometry(1, 2), m, (i - 3) * 1.6 + R(), R() * 1.2 + (i % 3 === 1 ? 1 : 0), R() * 1.5, false); b.scale.setScalar(1.4 + R() * 1.4); g.add(b); }
  g.scale.setScalar(s); g.position.set(x, y, z); return g; }
const facade = (base, cols, rows, seed) => canvasTex(256, 256, (g, w, h) => { const R = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { g.fillStyle = R() < 0.25 ? '#f6e6c4' : '#5d7385'; g.fillRect(14 + c * (w - 20) / cols, 14 + r * (h - 20) / rows, (w - 20) / cols - 12, (h - 20) / rows - 14); } });
export function building(x, z, w, h, d, color, seed = 1) {
  const tx = facade(color, Math.max(2, Math.round(w / 3)), Math.max(2, Math.round(h / 3.2)), seed), side = mat('#ffffff', { map: tx, roughness: 0.9 }), roof = flat(new THREE.Color(color).multiplyScalar(0.8));
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, roof, roof, side, side]); b.position.set(x, h / 2, z); b.castShadow = true; b.receiveShadow = true; return b;
}
export function car(color = '#d8433a', seed = 1) { const g = new THREE.Group(), body = flat(color, { roughness: 0.5 }), glass = flat('#2d3c4c', { roughness: 0.3 }), tyre = flat('#1d1d20');
  g.add(mesh(new THREE.BoxGeometry(4.2, 0.75, 1.8), body, 0, 0.62, 0), mesh(new THREE.BoxGeometry(2.2, 0.62, 1.6), glass, -0.2, 1.3, 0));
  for (const [x, z] of [[1.35, 0.85], [-1.35, 0.85], [1.35, -0.85], [-1.35, -0.85]]) { const w = mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.3, 10), tyre, x, 0.36, z); w.rotation.x = Math.PI / 2; g.add(w); }
  g.add(mesh(new THREE.BoxGeometry(0.06, 0.18, 0.4), basic('#fff6c8'), 2.11, 0.75, 0.55), mesh(new THREE.BoxGeometry(0.06, 0.18, 0.4), basic('#fff6c8'), 2.11, 0.75, -0.55)); return g; }
export function bus() { const g = new THREE.Group(), tyre = flat('#1d1d20');
  const side = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#e07b2a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4efe6'; c.fillRect(0, 0, w, 40); c.fillStyle = '#2b3846'; for (let i = 0; i < 8; i++) c.fillRect(30 + i * 122, 58, 104, 92); c.fillStyle = '#fff'; c.font = '900 40px Nunito'; c.fillText('720  WILSHIRE', 40, 222); });
  const sm = mat('#ffffff', { map: side, roughness: 0.6 }), pl = flat('#e07b2a');
  const b = new THREE.Mesh(new THREE.BoxGeometry(12, 2.6, 2.55), [pl, pl, flat('#f4efe6'), pl, sm, sm]); b.position.y = 1.75; b.castShadow = true; b.receiveShadow = true; g.add(b);
  g.add(mesh(new THREE.BoxGeometry(0.08, 1.3, 2.2), flat('#2b3846', { roughness: 0.3 }), 6.0, 2.1, 0));
  for (const [x, z] of [[4.2, 1.2], [-3.8, 1.2], [4.2, -1.2], [-3.8, -1.2]]) { const w = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 12), tyre, x, 0.5, z); w.rotation.x = Math.PI / 2; g.add(w); } return g; }
export function trafficLight(x, z, rot = 0) { const g = new THREE.Group(), dark = flat('#2a2c30'); g.add(mesh(new THREE.CylinderGeometry(0.1, 0.12, 5.5, 8), dark, 0, 2.75, 0), mesh(new THREE.BoxGeometry(0.12, 0.12, 4), dark, 0, 5.4, -2));
  const box = mesh(new THREE.BoxGeometry(0.5, 1.3, 0.45), flat('#e0b43a'), 0, 4.7, -3.6); g.add(box); [['#ff3b2f', 0.4], ['#5a4a20', 0], ['#20402a', -0.4]].forEach(([c, y]) => g.add(mesh(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshBasicMaterial({ color: C(c) }), 0.26, 4.7 + y, -3.6, false)));
  g.position.set(x, 0, z); g.rotation.y = rot; return g; }
export function hedge(x0, x1, z, gap = null) { const g = new THREE.Group(), m = flat('#3d7a34'), m2 = flat('#4a8c3c'), R = rng(7);
  const seg = (a, b) => { const L = b - a; g.add(mesh(new THREE.BoxGeometry(L, 1.25, 1.1), m, (a + b) / 2, 0.63, z)); for (let x = a + 0.4; x < b - 0.2; x += 0.7) g.add(mesh(new THREE.IcosahedronGeometry(0.48, 0), R() < 0.5 ? m : m2, x, 1.2 + R() * 0.1, z + (R() - 0.5) * 0.4)); };
  if (gap) { seg(x0, gap[0]); seg(gap[1], x1); } else seg(x0, x1); return g; }

// ---------- low-poly person (block style). Faces +z. .walk(phase, run) .phone(k) .point(k) ----------
export function person({ shirt = '#3d7fd0', pants = '#2c3550', skin = '#e0b48c', hair = '#3a2a1e', cap = null, s = 1 } = {}) {
  const root = new THREE.Group(), b = new THREE.Group(); root.add(b); b.scale.setScalar(s);
  const sk = flat(skin), sh = flat(shirt), pa = flat(pants), shoe = flat('#f2f2f2');
  const limb = (w, h, d, m, px, py) => { const pivot = new THREE.Group(); pivot.position.set(px, py, 0); const m1 = mesh(new THREE.BoxGeometry(w, h, d), m, 0, -h / 2, 0); pivot.add(m1); b.add(pivot); return pivot; };
  const legL = limb(0.17, 0.86, 0.19, pa, -0.11, 0.92), legR = limb(0.17, 0.86, 0.19, pa, 0.11, 0.92);
  [legL, legR].forEach(l => l.add(mesh(new THREE.BoxGeometry(0.18, 0.1, 0.3), shoe, 0, -0.86, 0.05)));
  b.add(mesh(new THREE.BoxGeometry(0.44, 0.62, 0.25), sh, 0, 1.22, 0));
  const armL = limb(0.12, 0.6, 0.13, sh, -0.29, 1.5), armR = limb(0.12, 0.6, 0.13, sh, 0.29, 1.5);
  [armL, armR].forEach(a => a.add(mesh(new THREE.BoxGeometry(0.11, 0.12, 0.12), sk, 0, -0.64, 0)));
  const head = new THREE.Group(); head.position.y = 1.68; b.add(head); head.add(mesh(new THREE.BoxGeometry(0.28, 0.32, 0.27), sk, 0, 0, 0), mesh(new THREE.BoxGeometry(0.3, 0.1, 0.29), flat(hair), 0, 0.17, -0.01), mesh(new THREE.BoxGeometry(0.3, 0.2, 0.06), flat(hair), 0, 0.06, -0.13));
  for (const x of [-0.065, 0.065]) head.add(mesh(new THREE.BoxGeometry(0.04, 0.05, 0.01), flat('#1a1410'), x, 0.02, 0.14, false));
  if (cap) { head.add(mesh(new THREE.BoxGeometry(0.31, 0.1, 0.3), flat(cap), 0, 0.2, 0), mesh(new THREE.BoxGeometry(0.28, 0.03, 0.16), flat(cap), 0, 0.16, 0.2)); }
  const phone = mesh(new THREE.BoxGeometry(0.08, 0.15, 0.015), flat('#15161a'), 0, -0.62, 0.08); phone.visible = false; armR.add(phone);
  root.parts = { legL, legR, armL, armR, head, phone, b };
  root.walk = (ph, run = 0) => { const A = 0.45 + run * 0.5, s2 = Math.sin(ph); legL.rotation.x = s2 * A; legR.rotation.x = -s2 * A; armL.rotation.x = -s2 * A * 0.9; armR.rotation.x = s2 * A * 0.9; b.position.y = Math.abs(Math.cos(ph)) * (0.03 + run * 0.08); b.rotation.x = run * 0.15; return root; };
  root.phone = (k = 1) => { armR.rotation.x = -1.45 * k; armR.rotation.z = 0.35 * k; armL.rotation.x = -1.3 * k; armL.rotation.z = -0.35 * k; phone.visible = k > 0.5; return root; };
  root.point = (k = 1) => { armR.rotation.x = -1.5 * k; return root; };
  return root;
}

// ---------- mammoth statue (grey, stuck in the tar) ----------
export function mammothStatue() { const g = new THREE.Group(), m = flat('#8d867e'), tusk = flat('#e9e1d1');
  const body = mesh(new THREE.IcosahedronGeometry(1, 1), m, 0, 2.5, 0); body.scale.set(2.3, 1.75, 1.45); g.add(body);
  const head = mesh(new THREE.IcosahedronGeometry(1, 1), m, 2.2, 3.5, 0); head.scale.set(0.95, 1.15, 0.95); g.add(head);
  g.add(mesh(new THREE.IcosahedronGeometry(0.55, 0), m, 1.6, 4.4, 0));
  for (const z of [-0.75, 0.75]) { const e = mesh(new THREE.IcosahedronGeometry(0.6, 0), m, 1.7, 3.6, z); e.scale.set(0.3, 1, 1); g.add(e); }
  const tube = (pts, r, mm) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 16, r, 6), mm);
  g.add(tube([[2.9, 3.4, 0], [3.3, 2.4, 0], [3.25, 1.3, 0], [3.5, 0.8, 0]], 0.22, m));
  for (const z of [-0.45, 0.45]) g.add(tube([[2.7, 2.9, z], [3.4, 2.2, z * 1.6], [4.0, 2.6, z * 2.2], [4.1, 3.3, z * 1.8]], 0.12, tusk));
  for (const [x, z] of [[1.3, 0.7], [1.3, -0.7], [-1.3, 0.7], [-1.3, -0.7]]) g.add(mesh(new THREE.CylinderGeometry(0.42, 0.5, 2.2, 8), m, x, 1.0, z));
  return g; }

// ---------- Wilshire + park world. Returns handles for the shots ----------
export function buildLA(T, o = {}) {
  const st = T.stage({ sky: ['#7fb6e3', '#bcd8ec', '#f5dcc0'], fog: o.fog || [70, 300], fogColor: '#e9dccb', keyColor: '#ffe7c4', keyIntensity: 3.0, keyPos: [-30, 26, 14], ambient: 1.35, ambientSky: '#dcebf7', shadowSize: o.shadowSize || 22, bloom: 0.25 });
  st.sun.shadow.camera.far = 120; const add = st.add;
  add(mesh(new THREE.PlaneGeometry(900, 900), flat('#9a9284'), 0, -0.02, 0, false)).rotation.x = -Math.PI / 2;
  const road = add(mesh(new THREE.PlaneGeometry(400, 10), flat('#55565c'), 0, 0, 0, false)); road.rotation.x = -Math.PI / 2;
  const lines = new THREE.Group(); for (let x = -200; x < 200; x += 6) { lines.add(mesh(new THREE.BoxGeometry(3, 0.02, 0.15), basic('#efd36a'), x, 0.01, 0, false)); for (const z of [-2.5, 2.5]) lines.add(mesh(new THREE.BoxGeometry(2, 0.02, 0.12), basic('#e8e8e8'), x + 3, 0.01, z, false)); } add(lines);
  for (const [z0, z1] of [[-8.5, -5], [5, 8.5]]) add(mesh(new THREE.BoxGeometry(400, 0.18, z1 - z0), flat('#d6cfbf'), 0, 0.09, (z0 + z1) / 2, false));
  const lawn = add(mesh(new THREE.PlaneGeometry(140, 60), flat('#83b752'), 0, 0.02, 39, false)); lawn.rotation.x = -Math.PI / 2;
  const path = add(mesh(new THREE.RingGeometry(7, 8.4, 40), flat('#e3d3aa'), 16, 0.05, 24, false)); path.rotation.x = -Math.PI / 2;
  // far side: shops and offices
  const R = rng(11), cols = ['#f0c9a0', '#cfe0d8', '#f4dfb0', '#e8b4a0', '#d9d2ea', '#f2e8d8', '#bfd5e6'];
  for (let x = -140; x < 140; x += 0) { const w = 9 + R() * 10, h = 7 + R() * 16; add(building(x + w / 2, -14 - R() * 2, w, h, 10, cols[Math.floor(R() * cols.length)], Math.floor(R() * 99))); x += w + 0.6; }
  for (let x = -160; x < 160; x += 0) { const w = 12 + R() * 14, h = 20 + R() * 30; add(building(x + w / 2, -32 - R() * 8, w, h, 14, cols[Math.floor(R() * cols.length)], Math.floor(R() * 99))); x += w + 2; }
  for (let i = 0; i < 9; i++) add(building(-260 + i * 22, -170 - R() * 40, 16, 60 + R() * 70, 16, '#c9d6e3', i)); // hazy downtown towers
  for (let x = -110; x < 120; x += 14) { add(palm(x, -6.9, 9 + R() * 3, Math.floor(x))); add(palm(x + 7, 6.9, 9 + R() * 3, Math.floor(x) + 5)); }
  for (let x = -60; x < 70; x += 0) { const w = 10 + R() * 12; add(building(x + w / 2, 80 + R() * 6, w, 8 + R() * 14, 10, cols[Math.floor(R() * cols.length)], Math.floor(R() * 99))); x += w + 1; }
  add(hedge(-40, 40, 9.2, [-0.8, 0.8]));
  [[-26, 16], [-30, 34], [32, 16], [36, 30], [2, 32], [-4, 18], [26, 50], [-20, 50], [46, 22]].forEach(([x, z], i) => add(tree(x, z, 1.1 + (i % 3) * 0.15, i + 3)));
  // tar pit with the mammoth statue
  const tar = add(mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshStandardMaterial({ color: C('#100e0c'), roughness: 0.12, metalness: 0.2 }), -12, 0.04, 26, false)); tar.rotation.x = -Math.PI / 2; tar.scale.set(9, 5.5, 1);
  const rim = add(mesh(new THREE.RingGeometry(1, 1.12, 28), flat('#6a5a44'), -12, 0.035, 26, false)); rim.rotation.x = -Math.PI / 2; rim.scale.set(9, 5.5, 1);
  const mammoth = add(mammothStatue()); mammoth.position.set(-13, -0.6, 25); mammoth.rotation.y = 0.5;
  // art museum: long white pavilion with a glass band and a banner
  const museum = new THREE.Group(); museum.add(mesh(new THREE.BoxGeometry(34, 7, 12), flat('#f1ede4'), 0, 3.5, 0), mesh(new THREE.BoxGeometry(34.4, 2.2, 12.4), flat('#30404e', { roughness: 0.25 }), 0, 2.2, 0), mesh(new THREE.BoxGeometry(36, 0.5, 14), flat('#d9d2c3'), 0, 7.2, 0));
  const ban = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#c7372f'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 64px Nunito'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ART MUSEUM', w / 2, h / 2 + 4); });
  for (let i = 0; i <= 16; i++) museum.add(mesh(new THREE.BoxGeometry(0.28, 3.4, 0.36), flat('#e2dacb'), -16 + i * 2, 5.3, -6.15));
  const banner = mesh(new THREE.PlaneGeometry(9, 2.25), mat('#ffffff', { map: ban }), 0, 5.0, -6.45, false); banner.rotation.y = Math.PI; museum.add(banner); // Group.add returns the group, so rotate the banner itself
  museum.add(mesh(new THREE.BoxGeometry(8, 0.3, 3), flat('#d9d2c3'), 0, 3.4, -7.4)); museum.position.set(16, 0, 42); add(museum);
  // traffic, bus, traffic lights
  add(trafficLight(10, -6.4, Math.PI)); add(trafficLight(-10, 6.4, 0));
  const carCols = ['#d8433a', '#f2f0ea', '#2f6fb5', '#f0c23a', '#3a3d44', '#7cc3d9', '#c8c8cc'];
  const cars = [...Array(14)].map((_, i) => { const c = car(carCols[i % carCols.length], i); const lane = [-3.75, -1.25, 1.25, 3.75][i % 4]; c.userData = { lane, x0: -150 + i * 23 + (i % 3) * 7, v: (lane < 0 ? -1 : 1) * (9 + (i % 3) * 2) }; c.position.z = lane; if (lane < 0) c.rotation.y = Math.PI; add(c); return c; });
  const theBus = add(bus()); theBus.position.set(-70, 0, 3.6); // parked off-screen unless a shot moves it
  [[-30, 120, 2, 0.8], [40, -60, 1.5, 1.2], [-120, -40, 3, 1], [140, 20, 2.5, 0.9], [0, -200, 4, 1.4]].forEach(([x, z, s, y], i) => add(cloud(x, 55 + y * 18, z - 120, s * 2.2, i + 1)));
  const api = { st, cars, bus: theBus, mammoth, museum, tar,
    traffic(t, stopX = null) { for (const c of cars) { const u = c.userData; let x = ((u.x0 + u.v * t + 150) % 300 + 300) % 300 - 150; c.position.x = x; } },
    focus(x, z, size = 22) { st.sun.target.position.set(x, 0, z); st.sun.position.set(x - 30, 26, z + 14); const c = st.sun.shadow.camera; Object.assign(c, { left: -size, right: size, top: size, bottom: -size }); c.updateProjectionMatrix(); } };
  return api;
}

// walk an object along a straight line at speed m/s from 'from' toward 'to' (stops at 'to'); faces the motion (+z model forward)
// top of the ground at z: sidewalk slabs (|z| 5..8.5) are 0.18 m high; a 0.4 m ramp after the slab so a walker steps up instead of popping
export const groundY = z => { const a = Math.abs(z); return a < 5 ? 0 : 0.18 * clamp((8.9 - a) / 0.4); };
export function walkTo(obj, t, from, to, speed) { const dx = to[0] - from[0], dz = to[1] - from[1], L = Math.hypot(dx, dz), d = Math.min(L, Math.max(0, t) * speed), z = from[1] + dz / L * d; obj.position.set(from[0] + dx / L * d, groundY(z), z); obj.rotation.y = Math.atan2(dx, dz); return d >= L; }

// ---------- museum hall: glass case with a bone-white Smilodon ----------
export function buildMuseum(T) {
  const st = T.stage({ sky: '#17161c', fog: [10, 40], fogColor: '#17161c', keyColor: '#fff2dc', keyIntensity: 0.6, keyPos: [-4, 9, 6], ambient: 0.35, ambientSky: '#6a6a80', shadowSize: 6, bloom: 0.4 });
  const add = st.add; add(mesh(new THREE.PlaneGeometry(60, 60), flat('#3a2c24'), 0, 0, 0, false)).rotation.x = -Math.PI / 2;
  add(mesh(new THREE.PlaneGeometry(60, 12), flat('#24232b'), 0, 6, -6, false));
  const spot = new THREE.SpotLight(C('#fff1d8'), 70, 18, 0.42, 0.5, 1.4); spot.position.set(0.5, 8, 2); spot.target.position.set(0, 0.8, 0); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); add(spot); add(spot.target);
  add(mesh(new THREE.BoxGeometry(3.2, 0.6, 1.9), flat('#e7e1d6'), 0, 0.3, 0));
  const glass = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.7, 1.7), new THREE.MeshStandardMaterial({ color: C('#cfe6f2'), transparent: true, opacity: 0.12, roughness: 0.05, depthWrite: false })); glass.position.set(0, 1.45, 0); add(glass);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(glass.geometry), new THREE.LineBasicMaterial({ color: C('#d8ecf6') })); edges.position.copy(glass.position); add(edges);
  const plaque = canvasTex(512, 160, (c, w, h) => { c.fillStyle = '#1e1c22'; c.fillRect(0, 0, w, h); c.fillStyle = '#f3ead8'; c.font = 'italic 800 46px Nunito'; c.textAlign = 'center'; c.fillText('Smilodon fatalis', w / 2, 66); c.font = '700 30px Nunito'; c.fillText('RANCHO LA BREA', w / 2, 120); });
  const pl = add(mesh(new THREE.PlaneGeometry(1.1, 0.34), mat('#ffffff', { map: plaque }), 0, 0.32, 0.951, false));
  return { st, glass };
}

// ---------- white studio board (anatomy / size) ----------
export function buildStudio(T) {
  const st = T.stage({ sky: '#ecebe8', fog: false, keyColor: '#ffffff', keyIntensity: 2.4, keyPos: [-3, 7, 5], ambient: 1.7, ambientSky: '#ffffff', shadowSize: 4, bloom: 0.1 });
  const fl = st.add(new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.18 }))); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true;
  return { st };
}
// world point -> screen pixels (1920x1080 space) for 2D labels
export function toScreen(v, camera, W = 1920, H = 1080) { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H, p.z < 1]; }
export function fridge() { const g = new THREE.Group(), m = flat('#f4f4f2', { roughness: 0.4 }); g.add(mesh(new THREE.BoxGeometry(0.75, 1.75, 0.7), m, 0, 0.875, 0), mesh(new THREE.BoxGeometry(0.77, 0.02, 0.72), flat('#c9c9c6'), 0, 1.15, 0)); for (const y of [1.45, 0.75]) g.add(mesh(new THREE.BoxGeometry(0.04, 0.35, 0.05), flat('#9a9a9a'), 0.3, y, 0.37)); return g; }
