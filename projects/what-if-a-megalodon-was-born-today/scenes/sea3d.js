// Low-poly toon Monterey Bay (1 unit = 1 m). Water surface at y = 0, shore + Cannery Row far away at z < -200.
// bay(): above water. under(): below the surface looking around/up. studio(): cream board. Props: kayaker, otter, boat.
import * as THREE from 'three';
import { mat, basic, canvasTex, shaft } from '/engine/three-kit.js';
import { rng, clamp } from '/engine/core.js';
import { creature } from '/project/scenes/models.js';
import { realize, ocean, underSurface, canopy } from '/project/scenes/real.js';

const flat = (c, o = {}) => mat(c, { flat: true, roughness: 0.95, ...o });
const mesh = (geo, m, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };

// ---------- props ----------
// people: a realistic rigged Sketchfab man, 1.78 m, feet at y = 0, facing +z. seated: arms forward (kayak paddler)
export function person({ seated = false } = {}) {
  const b = new THREE.Group(), m = creature('h3', { length: 1.78, ground: true }); m.pose(seated ? 1.0 : 0.25); b.add(m);
  b.parts = { armL: new THREE.Object3D(), armR: new THREE.Object3D(), head: m }; // whole body turns for a head look
  return b;
}
// two-person sit-on-top kayak, 4 m, along z; one paddler in the back seat. .paddle(t, rate) .still()
export function kayaker(o = {}) {
  const g = new THREE.Group(), hull = creature('kayak', { length: 4, outline: 0.004 }); hull.position.y = 0.08; g.add(hull);
  const p = person({ seated: true }); p.position.set(0, -0.62, -0.6); g.add(p);
  const pad = new THREE.Group(); pad.position.set(0, 0.62, -0.2); p.parent.add(pad);
  pad.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.2, 6), flat('#3a3a3a'), 0, 0, 0)); pad.children[0].rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { const bl = mesh(new THREE.BoxGeometry(0.4, 0.03, 0.16), flat('#e2352b'), s * 1.15, 0, 0); pad.add(bl); }
  g.parts = { person: p, pad, hull };
  g.paddle = (t, rate = 1, amp = 1) => { const a = t * Math.PI * 1.6 * rate; pad.rotation.z = Math.sin(a) * 0.55 * amp; pad.rotation.y = Math.cos(a) * 0.35 * amp; pad.position.z = -0.25 + Math.cos(a) * 0.15 * amp; return g; };
  g.paddle(0, 1, 0.2);
  return g;
}
// sea otter (3D model) floating on its back, head toward +z. .crack(t) busy with a crab / .look(k) (k: 0 relaxed .. 1 head up, frozen)
export function otter() { // 3D otter swimming at the surface, head toward +z, back and head above water
  const g = new THREE.Group(), m = creature('otter', { length: 1.2, outline: false }), P = 0.32, Y = 0.02; m.rotation.x = P; m.position.y = Y; g.add(m);
  g.parts = { model: m };
  g.crack = t => { m.rotation.x = P + Math.sin(t * 2.2) * 0.04; m.rotation.z = Math.sin(t * 1.3) * 0.06; m.position.y = Y + Math.sin(t * 1.7) * 0.015; return g; };
  g.look = k => { m.rotation.x = P - 0.25 * k; m.rotation.z = 0; m.position.y = Y + 0.05 * k; return g; };
  return g;
}
export function boat() { // fishing boat model, 12 m, waterline at y = 0
  const g = new THREE.Group(), m = creature('boat', { length: 12, ground: true, outline: 0.003 }); m.position.y = -1.1; g.add(m); return g;
}

// ---------- water ----------
function water(size, segs, color, amp) {
  const geo = new THREE.PlaneGeometry(size, size, segs, segs); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, mat(color, { flat: true, roughness: 0.28, metalness: 0.05 })); m.receiveShadow = true;
  const P = geo.attributes.position, base = Float32Array.from(P.array);
  m.update = t => { for (let i = 0; i < P.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; P.array[i * 3 + 1] = amp * (Math.sin(x * 0.35 + t * 0.9) + Math.sin(z * 0.28 - t * 0.7) * 0.8 + Math.sin((x + z) * 0.9 + t * 1.7) * 0.25); } P.needsUpdate = true; geo.computeVertexNormals(); };
  m.update(0); return m;
}

// ---------- above water ----------
export function bay(T, o = {}) {
  const st = T.stage({ sky: ['#8ec0e4', '#cfe2ec', '#f4dfc4'], fog: o.fog || [80, 520], fogColor: '#dde4e4', keyColor: '#ffe2bd', keyIntensity: 2.6, keyPos: [-27, 30, 45], ambient: 1.35, ambientSky: '#d8e8f2', shadowSize: o.shadowSize || 12, bloom: 0.2 });
  const add = st.add, R = rng(5);
  realize(st, 'sea'); const sea = ocean(st);
  // coast: beach, Cannery Row, golden hills, dark cypress
  const shore = new THREE.Group(); shore.position.z = -260; add(shore);
  shore.add(mesh(new THREE.BoxGeometry(900, 2, 30), flat('#e6d2a6'), 0, 0, -10, false));
  for (let x = -160; x < 120; x += 0) { const w = 10 + R() * 14, h = 6 + R() * 10; shore.add(mesh(new THREE.BoxGeometry(w, h, 12), flat(['#c9b49a', '#9c7d62', '#d8c9b0', '#7f6a58', '#b8a48c'][Math.floor(R() * 5)]), x + w / 2, h / 2, -22, false)); x += w + 1; }
  for (let i = 0; i < 40; i++) { const r = 30 + R() * 60, m = mesh(new THREE.IcosahedronGeometry(r, 2), mat(R() < 0.6 ? '#a8986a' : '#6f7a50', { roughness: 1 }), -450 + i * 24, -r * 0.45, -70 - R() * 60, false); m.scale.y = 0.55; shore.add(m); }
  for (let i = 0; i < 28; i++) shore.add(mesh(new THREE.IcosahedronGeometry(4 + R() * 3, 2), mat('#2f4a32', { roughness: 1 }), -200 + R() * 400, 4 + R() * 3, -32 - R() * 10, false));
  // kelp canopy: dark olive patches lying on the surface
  const P = []; for (let i = 0; i < (o.kelp ?? 26); i++) P.push([-70 + R() * 140, -20 - R() * 120, 1.5 + R() * 3]);
  add(canopy(P.length * 60, i => { const [x, z, r] = P[i % P.length], a = i * 2.39, d = r * Math.sqrt(((i * 53) % 60) / 60); return [x + Math.cos(a) * d * 1.8, z + Math.sin(a) * d]; }));
  return { st, sea, update: t => sea.update(t) };
}

// ---------- below the surface ----------
export function under(T, o = {}) {
  const st = T.stage({ sky: ['#1d6f8c', '#0c3346', '#05141d'], fog: o.fog || [4, 46], fogColor: o.fogColor || '#0b3141', keyColor: '#bfe8ff', keyIntensity: 2.0, keyPos: [4, 30, 6], ambient: 1.1, ambientSky: '#6fc0dd', shadowSize: 14, bloom: 0.45 });
  const add = st.add, R = rng(9);
  realize(st, 'uw'); st.scene.fog = new THREE.FogExp2(new THREE.Color(o.fogColor || '#0b3a4a'), 1.6 / (o.fog?.[1] || 46));
  add(underSurface('#8fe0ee', o.fogColor || '#0b3a4a'));
  for (let i = 0; i < 9; i++) { const s = add(shaft(1.5 + R() * 2.5, 40, '#cfefff', 0.06)); s.position.set(-30 + R() * 60, -14, -18 - R() * 12); /* far behind the action: a shaft passing the camera flashes the frame */ s.rotation.z = 0.15; }
  const pts = new Float32Array(4000 * 3); for (let i = 0; i < 4000; i++) pts.set([-30 + R() * 60, -30 + R() * 30, -30 + R() * 60], i * 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pts, 3));
  const snow = add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#cfe9f2', size: 0.03, transparent: true, opacity: 0.5 })));
  return { st, update: t => { snow.position.y = (t * 0.08) % 2; } };
}

// ---------- studio board ----------
export function studio(T) {
  const st = T.stage({ sky: '#ecebe8', fog: false, keyColor: '#ffffff', keyIntensity: 2.4, keyPos: [-3, 7, 5], ambient: 1.7, ambientSky: '#ffffff', shadowSize: 6, bloom: 0.1 });
  const fl = st.add(new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.18 }))); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true;
  realize(st, 'studio'); return { st };
}
export function toScreen(v, camera, W = 1920, H = 1080) { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H, p.z < 1]; }
