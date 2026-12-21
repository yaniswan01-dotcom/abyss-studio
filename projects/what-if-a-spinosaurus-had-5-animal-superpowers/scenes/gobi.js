// The Gobi at the Nemegt Basin, 1 unit = 1 m: gravel plain, low ridges, saxaul bushes, the family ger and the goat corral.
// gobi(T, {look}) -> { st, add }. Props: ger(), corral(), saxaul(), herd(), hatchling(), boy(). Time-driven props take the GLOBAL video time.
import * as THREE from 'three';
import { mat, canvasTex } from '/engine/three-kit.js';
import { rng, clamp, lerp } from '/engine/core.js';
import { creature } from '/project/scenes/models.js';
import { realize } from '/project/scenes/real.js';

const flat = (c, o = {}) => mat(c, { flat: true, roughness: 0.95, ...o });
export const mesh = (geo, m, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };

export const LOOKS = {
  dawn: { sky: ['#4f6a9a', '#b98f93', '#f0b98a', '#f8dcb0'], fog: '#e6c3a0', key: '#ffb26a', keyI: 2.8, keyPos: [-70, 14, -90], amb: 1.0, ambSky: '#a7b6d8', sand: '#b48e66' },
  day: { sky: ['#6f9fd0', '#b9d2e4', '#efe2c8'], fog: '#e7dcc4', key: '#fff0d8', keyI: 2.8, keyPos: [-40, 50, 30], amb: 1.3, ambSky: '#cfe0f0', sand: '#bd9a70' },
  night: { sky: ['#03060f', '#0c1428', '#1c2744'], fog: '#141c30', key: '#9db4ff', keyI: 1.1, keyPos: [30, 40, -20], amb: 0.35, ambSky: '#40507e', sand: '#5a5a66' },
  snow: { sky: ['#9aa6b4', '#c9d0d8', '#e8ecf0'], fog: '#dfe4ea', key: '#f4f6ff', keyI: 1.8, keyPos: [-40, 40, 30], amb: 1.4, ambSky: '#dfe8f4', sand: '#e6eaee', mtn: '#c8ced8' },
  snownight: { sky: ['#05080f', '#111a2c', '#243049'], fog: '#1a2234', key: '#a8bcff', keyI: 1.0, keyPos: [30, 40, -20], amb: 0.4, ambSky: '#4a5a86', sand: '#8a92a6', mtn: '#2a3148' },
  dusk: { sky: ['#2c3354', '#7a5a6e', '#d98a5c', '#f2b77a'], fog: '#c99478', key: '#ff9a5a', keyI: 2.2, keyPos: [80, 10, -60], amb: 0.8, ambSky: '#8a90b8', sand: '#a07c5c' },
  cretaceous: { sky: ['#6aa3d0', '#bcd9e2', '#e8edd8'], fog: '#c4d6c4', key: '#fff1d6', keyI: 2.6, keyPos: [-40, 40, 20], amb: 1.3, ambSky: '#d0e6e8', sand: '#6f8a4e' },
};

function sandTex(base, seed = 2) {
  const R = rng(seed);
  return canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = R(); g.fillStyle = v < 0.45 ? 'rgba(80,52,30,.22)' : v < 0.8 ? 'rgba(255,236,200,.14)' : 'rgba(55,40,30,.4)'; const r = v < 0.95 ? 1 + R() * 2 : 2 + R() * 3; g.fillRect(R() * w, R() * h, r, r); } }, [90, 90]);
}

export function gobi(T, { look = 'dawn', fog = [40, 460], shadowSize = 16, seed = 3, mountains = true } = {}) {
  const L = LOOKS[look];
  const st = T.stage({ sky: L.sky, fog, fogColor: L.fog, keyColor: L.key, keyIntensity: L.keyI, keyPos: L.keyPos, ambient: L.amb, ambientSky: L.ambSky, shadowSize, bloom: /night/.test(look) ? 0.3 : 0.15 });
  realize(st, 'land');
  const add = st.add, R = rng(seed);
  const gnd = add(mesh(new THREE.PlaneGeometry(1600, 1600), mat('#ffffff', { map: sandTex(L.sand, seed), roughness: 1 }), 0, 0, 0, false)); gnd.rotation.x = -Math.PI / 2;
  // gentle swells and the low ridges of the basin; the Nemegt range far behind
  for (let i = 0; i < 26; i++) { const r = 20 + R() * 40, a = R() * 6.28, d = 120 + R() * 160, m = add(mesh(new THREE.IcosahedronGeometry(r, 2), flat(L.sand), Math.cos(a) * d, -r * 0.82, Math.sin(a) * d, false)); m.scale.set(1.6, 1, 1); }
  if (mountains) for (let i = 0; i < 18; i++) { const r = 40 + R() * 60, m = add(mesh(new THREE.IcosahedronGeometry(r, 1), flat(L.mtn || (look === 'night' ? '#2a3148' : '#9c7f78')), -700 + i * 85 + R() * 30, -r * 0.35, -520 - R() * 60, false)); m.scale.set(1.8, 0.75, 1); }
  for (let i = 0; i < 140; i++) { const a = R() * 6.28, d = 14 + R() * 160; if (Math.abs(Math.cos(a) * d) < 18 && Math.sin(a) * d > -25 && Math.sin(a) * d < 30) continue; const b = add(saxaul(0.6 + R() * 0.9, i)); b.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); b.rotation.y = R() * 6; }
  for (let i = 0; i < 300; i++) { const s = 0.05 + R() * 0.18; add(mesh(new THREE.DodecahedronGeometry(s, 0), flat(R() < 0.5 ? '#7d6650' : '#a58a6a'), -40 + R() * 80, s * 0.3, -40 + R() * 80)); }
  return { st, add, look: L };
}

// gnarled desert shrub: grey-brown twisted stems, small dull green tufts
export function saxaul(s = 1, seed = 1) {
  const g = new THREE.Group(), R = rng(seed + 11), wood = flat('#6e5f52'), leaf = flat('#7f8a5e');
  for (let i = 0; i < 6; i++) {
    const h = (0.6 + R() * 0.8) * s, b = mesh(new THREE.CylinderGeometry(0.02 * s, 0.05 * s, h, 5), wood, 0, h / 2, 0);
    const p = new THREE.Group(); p.rotation.set((R() - 0.5) * 1.3, R() * 6, (R() - 0.5) * 1.3); p.add(b); g.add(p);
    for (let k = 0; k < 3; k++) p.add(mesh(new THREE.IcosahedronGeometry((0.14 + R() * 0.16) * s, 0), leaf, (R() - 0.5) * 0.3 * s, h * (0.75 + R() * 0.3), (R() - 0.5) * 0.3 * s));
  }
  return g;
}

// the family ger: white felt wall and roof, rope bands, wooden crown, stove pipe, painted orange door facing +z. ~6 m wide, 2.9 m to the crown
export function ger() {
  const g = new THREE.Group(), felt = mat('#efe7da', { roughness: 1 });
  g.add(mesh(new THREE.CylinderGeometry(3, 3, 1.7, 40), felt, 0, 0.85, 0));
  g.add(mesh(new THREE.ConeGeometry(3.2, 1.25, 40), felt, 0, 1.7 + 0.6, 0));
  for (const y of [0.45, 1.25]) { const b = mesh(new THREE.TorusGeometry(3.02, 0.035, 6, 48), flat('#7b5b3e'), 0, y, 0); b.rotation.x = Math.PI / 2; g.add(b); }
  g.add(mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.14, 20), flat('#b8732f'), 0, 2.88, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.2, 8), flat('#4a4a4a', { metalness: 0.4 }), 0.25, 3.2, 0.2));
  const door = canvasTex(128, 192, (c, w, h) => { c.fillStyle = '#d4562a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f4c04a'; c.lineWidth = 6; c.strokeRect(10, 10, w - 20, h - 20); c.lineWidth = 4;
    for (const y of [60, 132]) { c.beginPath(); for (let x = 20; x <= w - 20; x += 12) c.lineTo(x, y + ((x / 12) % 2 ? 8 : -8)); c.stroke(); } });
  g.add(mesh(new THREE.BoxGeometry(0.9, 1.5, 0.08), new THREE.MeshStandardMaterial({ map: door, roughness: 0.8 }), 0, 0.75, 3.0));
  return g;
}

// wooden corral behind a gate at the origin: front fence along x with a 2.2 m gap, sides going back to z = -14
export function corral() {
  const g = new THREE.Group(), wood = flat('#6a4a31'), post = (x, z, h = 1.25, r = 0.06) => g.add(mesh(new THREE.CylinderGeometry(r, r * 1.2, h, 6), wood, x, h / 2, z));
  const rail = (x0, z0, x1, z1, y) => { const d = Math.hypot(x1 - x0, z1 - z0), m = mesh(new THREE.BoxGeometry(0.05, 0.08, d), wood, (x0 + x1) / 2, y, (z0 + z1) / 2); m.rotation.y = Math.atan2(x1 - x0, z1 - z0); g.add(m); };
  for (const s of [-1, 1]) {
    for (let x = 1.1; x <= 14; x += 1.8) post(s * x, 0);
    for (const y of [0.45, 1.0]) rail(s * 1.1, 0, s * 13.7, 0, y);
    for (let z = -1.8; z >= -14; z -= 1.8) post(s * 13.7, z);
    for (const y of [0.45, 1.0]) rail(s * 13.7, 0, s * 13.7, -14, y);
  }
  post(-1.1, 0, 1.6, 0.1); post(1.1, 0, 1.6, 0.1);
  return g;
}

// the goat line: goats walk out through the gate along PATH. Goat i crosses the gate at the global time tc(i); the last one at LAST.
export const PATH = new THREE.CatmullRomCurve3([[-7, 0, -12], [-2.5, 0, -6], [0, 0, -1.8], [0, 0, 0], [0, 0, 2], [1.8, 0, 6], [6.5, 0, 10.5], [13, 0, 14], [22, 0, 16.5]].map(p => new THREE.Vector3(...p)));
const PLEN = PATH.getLength(), SGATE = (() => { let best = 0, bd = 9; for (let i = 0; i <= 400; i++) { const p = PATH.getPointAt(i / 400), d = Math.abs(p.z) + Math.abs(p.x); if (d < bd) { bd = d; best = i / 400 * PLEN; } } return best; })();
export const LAST = 6.0, GAP = 1.35, GOAT_V = 0.95;
const TINTS = ['#ffffff', '#ffffff', '#f3ece2', '#8a6a52', '#4a3a30', '#2a2420', '#c9b8a0', '#ffffff'];
const tmp = new THREE.Vector3();
export function onPath(s, side = 0) { // position + heading at arc length s, shifted sideways (narrows to 0 in the gate)
  const u = clamp(s / PLEN), p = PATH.getPointAt(u), d = PATH.getTangentAt(u), k = clamp(Math.abs(s - SGATE) / 2.5);
  p.x += d.z * side * k; p.z -= d.x * side * k; return { p, yaw: Math.atan2(d.x, d.z) };
}
export function herd(st, { n = 48, pasture = 34, seed = 7, size = 1.0 } = {}) {
  const R = rng(seed), G = [];
  for (let i = 0; i < n; i++) { const m = st.add(creature('goat', { length: 1.05 * size * (0.85 + R() * 0.25), ground: true, tint: TINTS[Math.floor(R() * TINTS.length)] })); m.i = i; m.side = (R() - 0.5) * 1.1; m.ph = R() * 5; m.tc = LAST - i * GAP * (0.8 + R() * 0.4); G.push(m); }
  const P = []; for (let i = 0; i < pasture; i++) { const m = st.add(creature('goat', { length: 1.05 * size * (0.85 + R() * 0.25), ground: true, tint: TINTS[Math.floor(R() * TINTS.length)] }));
    m.position.set(16 + R() * 26, 0, 12 + R() * 22); m.rotation.y = R() * 6.28; m.ph = R() * 9; P.push(m); }
  return { goats: G, pasture: P,
    update(T) { // T = global video time
      for (const m of G) { const s = SGATE + GOAT_V * (T - m.tc);
        if (s > PLEN) { m.visible = false; continue; } m.visible = true;
        const { p, yaw } = onPath(Math.max(0, s), m.side); m.position.copy(p); m.rotation.y = yaw; m.pose(T + m.ph, s < 0.3 ? 'Idle' : 'Walk', s < 0.3 ? 1 : 1.7); }
      for (const m of P) m.pose(T + m.ph, 'Idle', 0.6);
    } };
}

// the hatchling: the rigged Therizinosaurus at ~0.6 m long. Crosses the gate at ONE (global time); walk(T) follows the path
export const ONE = 10.16, BABY_V = 0.5;
export function hatchling(o = {}) { const m = creature('theri', { length: o.length || 0.6, ground: true }); m.castShadow = true; return m; }
export function babyOnPath(m, T) { const s = SGATE + BABY_V * (T - ONE), { p, yaw } = onPath(Math.max(0, s), 0); m.position.copy(p); m.rotation.y = yaw; m.pose(T, 'Walk', 1.5); return s; }

// Temuulen, 8: the rigged man at child height, standing at the right gate post looking at the line
export function boy({ file = 'boy', h = 1.3, robe = '#2b4c94', hat: hatOn = true, child = h < 1.6 } = {}) { // the rigged man repainted (deel), optional flared robe skirt and fur-trimmed hat
  const b = new THREE.Group(), m = creature(file, { length: h, ground: true }), k = h / 1.3; m.pose(0.25); b.add(m);
  if (child) m.traverse(o => { if (/head/i.test(o.name) && o.isBone && !/end|top/i.test(o.name)) o.scale.setScalar(1.15); }); // child proportions
  if (robe) b.add(mesh(new THREE.CylinderGeometry(0.15 * k, 0.23 * k, 0.42 * k, 20, 1, true), mat(robe, { roughness: 0.9, side: THREE.DoubleSide }), 0, 0.56 * k, 0));
  const hat = new THREE.Group(); hat.position.y = child ? 1.235 * k : h * 0.958; hat.scale.setScalar(k * (child ? 1 : 0.87)); if (hatOn) b.add(hat); // rounded hat with a fur brim, sitting on the head
  hat.add(mesh(new THREE.SphereGeometry(0.095, 16, 10, 0, 6.29, 0, 1.6), mat('#8e2a22', { roughness: 0.9 }), 0, 0.02, 0));
  const fur = mesh(new THREE.TorusGeometry(0.1, 0.03, 8, 20), mat('#6b4a32', { roughness: 1 }), 0, 0.02, 0); fur.rotation.x = Math.PI / 2; hat.add(fur);
  b.updateMatrixWorld(true); let hip = null; m.traverse(o => { if (!hip && /hips/i.test(o.name)) hip = o; });
  if (hip) { const h = hip.getWorldPosition(new THREE.Vector3()); b.children.slice(1).forEach(o => { o.position.x = h.x; o.position.z = h.z; }); } // robe and hat follow the body, not the bounding box
  b.parts = { model: m }; return b; }
