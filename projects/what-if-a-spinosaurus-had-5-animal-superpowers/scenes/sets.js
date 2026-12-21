// Sets and cast helpers for the full video (37 s → end). Every set returns s = { stage, add, up: [fn(t, G)] }; run(s, t, G) animates it.
import * as THREE from 'three';
import { E, ease, clamp, lerp, rng } from '/engine/core.js';
import { mat, canvasTex } from '/engine/three-kit.js';
import { realize } from '/project/scenes/real.js';
import { gobi, ger, corral, saxaul, boy, mesh } from '/project/scenes/gobi.js';
import { creature } from '/project/scenes/models.js';

export const V = (...a) => new THREE.Vector3(...a);
const flat = (c, o = {}) => mat(c, { flat: true, roughness: 0.95, ...o });
export const run = (s, t, G) => s.up.forEach(f => f(t, G));
// eased push toward the target plus a sideways drift: every shot moves (same as the sample's dolly)
export function cam(s, t, info, p, l, { push = 0.15, side = 0.5, fov = 40, shake = 0 } = {}) {
  const c = s.stage.camera, k = ease.inOut(clamp(t / info.dur)), P = V(...p), L = V(...l), d = L.clone().sub(P), r = V(d.z, 0, -d.x).normalize();
  P.addScaledVector(d, push * k).addScaledVector(r, side * (k - 0.5));
  if (shake) P.add(V(Math.sin(t * 31) * shake, Math.sin(t * 27 + 1) * shake, Math.cos(t * 23) * shake));
  c.position.copy(P); c.lookAt(L); if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); }
}
export const toScreen = (v, c) => { const p = v.clone().project(c); return [(p.x + 1) / 2 * E.W, (1 - p.y) / 2 * E.H]; };
export const scr = (s, x, y, z) => toScreen(V(x, y, z), s.stage.camera);
// walk m from (x, z) along heading yaw at v m/s; model faces +z at yaw 0
export function go(m, t, x, z, yaw, v, clip = 'Walk', sp = 1) { m.position.set(x + Math.sin(yaw) * v * t, 0, z + Math.cos(yaw) * v * t); m.rotation.y = yaw; m.pose(t, clip, sp); return m; }
export function bone(root, re) { let b; root.traverse(o => { if (!b && o.isBone && re.test(o.name)) b = o; }); return b; }
// attach obj (built in metres) to a bone so it follows the animation
export function pin(root, re, obj) { const b = bone(root, re); if (!b) return obj; root.updateMatrixWorld(true); obj.scale.multiplyScalar(1 / b.getWorldScale(V()).x); b.add(obj); return obj; }
export const boneAt = (root, re) => { const b = bone(root, re); root.updateMatrixWorld(true); return b ? b.getWorldPosition(V()) : root.position.clone(); };

// ---- cast
// you: the rigged Therizinosaurus at length L (m); marks = the three bare bite marks on the tail (from age 1)
export function theri(L, { marks = false, branch = false } = {}) {
  const m = creature('theri', { length: L, ground: true });
  if (marks) { const g = new THREE.Group(), skin = mat('#4a2a26', { roughness: 0.95 }); for (let i = 0; i < 3; i++) { const p = mesh(new THREE.TorusGeometry(0.078 * L, 0.0055 * L, 6, 32), skin, 0, (0.03 + i * 0.04) * L, 0, false); p.rotation.x = Math.PI / 2; g.add(p); } pin(m, /tail2/, g); m.marks = g; } // three bare bands around the tail
  if (branch) { const b = new THREE.Group(), w = flat('#6e5f52'); b.add(mesh(new THREE.CylinderGeometry(0.01 * L, 0.018 * L, 0.32 * L, 5), w, 0, -0.12 * L, 0)); for (let i = 0; i < 6; i++) b.add(mesh(new THREE.IcosahedronGeometry(0.035 * L, 0), flat('#6f8a4e'), Math.sin(i * 2) * 0.03 * L, -0.06 * L - i * 0.035 * L, Math.cos(i * 2) * 0.03 * L)); pin(m, /hand\.?R/, b); }
  return m;
}
export const tv = (L, sp = 1) => 0.37 * L * sp; // walk speed that keeps the feet planted
// Arslan: black shaggy bankhar, one white ear (grey when old)
export function dog({ L = 1.15, old = false } = {}) {
  const m = creature('arslan', { length: L, ground: true }), ear = mesh(new THREE.SphereGeometry(0.035, 10, 8), mat('#f2efe8', { roughness: 1 }), 0, 0.025, 0, false);
  ear.scale.set(0.7, 1.1, 0.4); pin(m, /Ohr_L/, ear); if (old) pin(m, /Ohr_R/, mesh(new THREE.SphereGeometry(0.035, 10, 8), mat('#6e6a66', { roughness: 1 }), 0, 0.025, 0, false)).scale.multiply(V(0.7, 1.1, 0.4)); // the black ear gone grey
  return m;
}
export const DOG = { walk: 'Wolf_Walk', idle: 'Wolf_Idle', run: 'Wolf_Run', sit: 'Wolf_seat', creep: 'Wolf_creep' };
export const wolf = (L = 1.4, split = false) => creature(split ? 'splitear' : 'wolf', { length: L, ground: true });
export const person = (kind = 'boy', h) => kind === 'boy' ? boy({ h: h || 1.3 }) : kind === 'granny' ? boy({ file: 'granny', h: h || 1.55, robe: '#7a2630', child: false }) :
  kind === 'ranger' ? boy({ file: 'ranger', h: h || 1.76, robe: null, hat: false, child: false }) : boy({ file: 'sci', h: h || 1.72, robe: null, hat: false, child: false });

// goats standing around (idle, grazing) in an area; walking ones drift along yaw
export function goats(s, n, { x = [-12, 12], z = [-13, -1.5], seed = 5, walk = null, v = 0.5, size = 1 } = {}) {
  const R = rng(seed), T = ['#ffffff', '#ffffff', '#f3ece2', '#8a6a52', '#4a3a30', '#2a2420', '#c9b8a0'], G = [];
  for (let i = 0; i < n; i++) { const m = s.add(creature('goat', { length: 1.05 * size * (0.85 + R() * 0.25), ground: true, tint: T[Math.floor(R() * T.length)] }));
    m.x0 = lerp(x[0], x[1], R()); m.z0 = lerp(z[0], z[1], R()); m.position.set(m.x0, 0, m.z0); m.rotation.y = walk ?? R() * 6.28; m.ph = R() * 9; G.push(m); }
  s.up.push((t, G0) => G.forEach(m => { if (walk != null) { go(m, t, m.x0, m.z0, walk + Math.sin(m.ph) * 0.15, v, 'Walk', v / 0.56); } else m.pose(t + m.ph, 'Idle', 0.6); }));
  return G;
}
const FLAKE = () => canvasTex(32, 32, (g, w, h) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
// falling snow around a point
export function snowfall(s, { at = [0, 0, 0], r = 30, n = 4000, v = 1.2, size = 0.06 } = {}) {
  const R = rng(9), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = at[0] + (R() - 0.5) * r * 2; p[i * 3 + 1] = R() * 16; p[i * 3 + 2] = at[2] + (R() - 0.5) * r * 2; }
  const g = new THREE.BufferGeometry(), base = p.slice(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = s.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size, map: FLAKE(), transparent: true, opacity: 0.85, depthWrite: false })));
  s.up.push(t => { for (let i = 0; i < n; i++) { p[i * 3 + 1] = ((base[i * 3 + 1] - v * t) % 16 + 16) % 16; p[i * 3] = base[i * 3] + Math.sin(t * 0.7 + i) * 0.3; } g.attributes.position.needsUpdate = true; });
  return pts;
}
// feather burst: white flecks thrown from a point at time at
export function feathers(s, pos, at = 0, n = 120) {
  const R = rng(4), F = [], m = mat('#efe6d6', { roughness: 1, side: THREE.DoubleSide });
  for (let i = 0; i < n; i++) { const f = s.add(mesh(new THREE.PlaneGeometry(0.06, 0.02), m, pos[0], pos[1], pos[2], false)); f.v = V((R() - 0.5) * 3, 1 + R() * 2.5, (R() - 0.5) * 3); f.w = R() * 9; F.push(f); }
  s.up.push(t => { const k = Math.max(0, t - at); F.forEach(f => { f.visible = t >= at; const d = Math.min(k, 0.6); f.position.set(pos[0] + f.v.x * d + Math.sin(k * 3 + f.w) * 0.2 * k, Math.max(0.01, pos[1] + f.v.y * d - 0.35 * Math.max(0, k - 0.3)), pos[2] + f.v.z * d); f.rotation.set(k * f.w, k * 2, f.w); }); });
}
export function rock(s, x, z, r, h = 1, c = '#8a8078', seed = 1) { const m = s.add(mesh(new THREE.DodecahedronGeometry(r, 1), flat(c), x, r * h * 0.55, z)); m.scale.set(1, h, 1); m.rotation.y = seed; return m; }
export function poplar(s, x, z, h = 9, bare = false) {
  const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.15, 0.3, h * 0.55, 7), flat('#6a5848'), 0, h * 0.27, 0));
  if (bare) for (let i = 0; i < 9; i++) { const b = mesh(new THREE.CylinderGeometry(0.03, 0.08, h * 0.45, 5), flat('#5e4e40'), 0, h * 0.4, 0); b.rotation.set(0.5 + (i % 3) * 0.2, i * 0.7, 0); b.position.y = h * (0.45 + (i % 4) * 0.08); b.translateY(h * 0.2); g.add(b); }
  else for (let i = 0; i < 4; i++) g.add(mesh(new THREE.IcosahedronGeometry(h * 0.2, 1), flat(i % 2 ? '#7c9a4a' : '#6a8a40'), (i - 1.5) * h * 0.05, h * (0.55 + i * 0.1), 0));
  g.position.set(x, 0, z); s.add(g); return g;
}

// ---- sets (all add their animals to s.up)
const S = (W, extra = {}) => ({ stage: W.st, add: W.add, up: [], W, ...extra });
// the family camp: ger, corral, optional goats in the pen
export function camp(T, { look = 'day', pen = 0, fog, snow = false, seed = 5 } = {}) {
  const W = gobi(T, { look, fog: fog || (/night/.test(look) ? [25, 220] : [40, 460]) }); if (/night/.test(look)) W.st.scene.environmentIntensity = 0.14;
  W.add(ger()).position.set(-10, 0, 7); W.add(corral()); const s = S(W);
  if (pen) s.goats = goats(s, pen, { seed }); if (snow) snowfall(s, { at: [0, 0, 0], r: 26 });
  return s;
}
// open plain with saxaul to browse
export function plain(T, { look = 'day', fog, seed = 3 } = {}) { const W = gobi(T, { look, fog, seed }); const s = S(W); for (let i = 0; i < 10; i++) W.add(saxaul(1.8 + (i % 3) * 0.5, i + 40)).position.set(-14 + i * 3.4, 0, -4 - (i % 4) * 2.5); return s; }
// summer mountains: a stony path along x at z = 0, a ledge above it at (2, 3.2, -4)
export function mountain(T) {
  const W = gobi(T, { look: 'day', fog: [30, 300], seed: 8 }), s = S(W);
  for (let i = 0; i < 40; i++) { const R = rng(i + 3); rock(s, -40 + i * 2.2 + R() * 2, -8 - R() * 10, 1 + R() * 2, 0.6 + R() * 0.8, R() < 0.5 ? '#8a8078' : '#9a8f84', i); rock(s, -40 + i * 2.2, 10 + R() * 12, 0.8 + R() * 1.6, 0.5 + R() * 0.7, '#8f857a', i + 9); }
  rock(s, 2, -4.2, 2, 0.9, '#7e756c', 2); // her ledge, top at y ≈ 2.7
  for (let i = 0; i < 6; i++) { const m = s.add(mesh(new THREE.ConeGeometry(30 + i * 6, 50 + i * 10, 6), flat(i % 2 ? '#8c7f74' : '#9b8e80'), -120 + i * 50, 20, -120 - i * 10, false)); m.rotation.y = i; }
  return s;
}
// spring oasis at the foot of the mountains: pond, reeds, poplars, wild rhubarb, mud
export function oasis(T) {
  const W = gobi(T, { look: 'day', fog: [40, 400], seed: 12 }), s = S(W);
  const pond = W.add(mesh(new THREE.CircleGeometry(9, 40), mat('#4f7f94', { roughness: 0.1, metalness: 0.2 }), 0, 0.03, -10, false)); pond.rotation.x = -Math.PI / 2; pond.scale.set(1.6, 1, 1);
  const mud = W.add(mesh(new THREE.CircleGeometry(12, 40), mat('#6a5440', { roughness: 1 }), 0, 0.015, -10, false)); mud.rotation.x = -Math.PI / 2; mud.scale.set(1.7, 1, 1);
  const R = rng(5); for (let i = 0; i < 70; i++) { const a = R() * 6.28, d = 9.5 + R() * 3; W.add(mesh(new THREE.ConeGeometry(0.12, 1 + R(), 4), flat('#6e8a44'), Math.cos(a) * d * 1.6, 0.5, -10 + Math.sin(a) * d)); }
  for (let i = 0; i < 9; i++) poplar(s, -26 + i * 6 + R() * 2, -24 - R() * 6, 8 + R() * 4);
  s.rhubarb = []; for (let i = 0; i < 8; i++) { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.3, 5), flat('#a83a3a'), 0, 0.15, 0)); const lf = mesh(new THREE.CircleGeometry(0.2, 7), flat('#5f8a3c', { side: THREE.DoubleSide }), 0, 0.3, 0); lf.rotation.x = -1.2; g.add(lf); g.position.set(6.4 + (i % 4) * 0.5, 0, -0.2 - Math.floor(i / 4) * 0.6 - R() * 0.3); g.rotation.y = i; W.add(g); s.rhubarb.push(g); }
  return s;
}
// the coal road: a dusty track along x at z = -6, trucks nose to tail
export function road(T, { trucks = 6, v = 7 } = {}) {
  const W = gobi(T, { look: 'day', fog: [40, 420], seed: 21 }), s = S(W);
  const r = W.add(mesh(new THREE.PlaneGeometry(1600, 9), mat('#8a7258', { roughness: 1 }), 0, 0.02, -6, false)); r.rotation.x = -Math.PI / 2;
  for (const z of [-7.8, -4.2]) { const l = W.add(mesh(new THREE.PlaneGeometry(1600, 0.6), mat('#6e5a46', { roughness: 1 }), 0, 0.025, z, false)); l.rotation.x = -Math.PI / 2; }
  const T0 = []; for (let i = 0; i < trucks; i++) { const k = W.add(creature('truck', { length: 9, ground: true })); k.x0 = -40 - i * 14; T0.push(k); }
  s.trucks = T0; s.tv = v; s.up.push(t => T0.forEach(k => { k.position.set(k.x0 + v * t, 0, -7.3); k.rotation.y = Math.PI / 2; }));
  const elm = W.add(new THREE.Group()); elm.add(mesh(new THREE.CylinderGeometry(0.25, 0.4, 4, 7), flat('#5e4e40'), 0, 2, 0)); for (const [x, y, z] of [[0, 5, 0], [1.2, 4.4, 0.4], [-1.1, 4.6, -0.3]]) elm.add(mesh(new THREE.IcosahedronGeometry(1.6, 1), flat('#6f8a4e'), x, y, z));
  elm.position.set(6, 0, -1.5); s.elm = elm;
  return s;
}
// the winter camp in the dzud: snow, bare poplars on a frozen riverbed behind the pen
export function winter(T, { night = false, snow = true } = {}) {
  const s = camp(T, { look: night ? 'snownight' : 'snow', snow, fog: night ? [20, 160] : [25, 260] });
  const river = s.add(mesh(new THREE.PlaneGeometry(400, 10), mat('#b9d3e2', { roughness: 0.15, metalness: 0.1 }), 0, 0.03, -40, false)); river.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 14; i++) poplar(s, -60 + i * 9, -48 + (i % 3) * 2, 10 + (i % 4), true);
  return s;
}
// studio board: cream floor, soft shadow
export function studio(T, { sky = '#ecebe8' } = {}) {
  const st = T.stage({ sky, fog: false, keyColor: '#ffffff', keyIntensity: 2.4, keyPos: [-6, 12, 8], ambient: 1.7, ambientSky: '#ffffff', shadowSize: 14, bloom: 0.1 });
  const fl = st.add(new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.18 }))); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; realize(st, 'studio');
  return { stage: st, add: st.add, up: [] };
}
export { ger, corral, saxaul, mesh, flat };
