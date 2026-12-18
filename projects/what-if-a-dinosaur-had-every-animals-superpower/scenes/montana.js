// Hell Creek, Montana: short-grass prairie, banded badlands buttes, junipers, and the Haugen cattle ranch. 1 unit = 1 m, ground y = 0.
// montana(T, { look = 'dusk' | 'dawn' | 'day' | 'night', fog, shadowSize, seed }) -> { st, add, look }.
// Compass: north = -z, east = +x, south = +z, west = -x. The yard around the origin (r ~ 30 m) is flat, open dirt/grass: put the action there.
// RANCH (below) gives every prop position as [x, z] (or [x, y, z] when off the ground):
//   barn  ~25 m north, big doors facing the yard (+z), door centre at barnDoor; hay bales stacked east of the barn;
//         wheelbarrow, buckets, feed sacks, barrel and a pitchfork by the doors (kept off the door gap x -2.2..2.2)
//   house ~30 m east, porch (rocking chairs, screen door) + front door facing the yard (-x), windows lit at dawn/dusk/night
//   corral ~28 m west, round pen r 8 with a gate gap facing the yard (+x), water trough inside
//   road  gravel ranch road (polyline RANCH.road) from the barn doors through the yard, south of the house, out to the south-east;
//         the yard has tyre tracks along it and worn footpaths barn -> porch and barn -> corral gate
//   windmill water pump + round stock tank north-west behind the barn; a rusty plough west of the barn doors
//   ridge top of the rock butte ~55 m south-west: flat top at y = 6, RANCH.ridge = top of the rock ledge (y 6.7) on its yard-facing edge;
//         RANCH.rocks = boulder cluster at its foot (for camouflage shots)
// Also exported: boulder(size, { seed, look }) and ledge(w, h, d, { seed, look }) (see the bottom of the file).
import * as THREE from 'three';
import { mat, canvasTex, windowPane, planks } from '/engine/three-kit.js';
import { rng } from '/engine/core.js';
import { realize } from '/project/scenes/real.js';
import { LOOKS as GL, mesh } from '/project/scenes/gobi.js';
import { grassField, forest, florAnimate } from '/project/scenes/flora.js';

export const RANCH = {
  barn: [0, -25], barnDoor: [0, -17], hay: [10, -22],
  house: [30, 0], porch: [25.6, 0],
  corral: [-28, -2], corralGate: [-20, -2],
  road: [[0, -17], [3, -6], [10, 5], [24, 12], [45, 22], [90, 45], [180, 90], [320, 150]],
  windmill: [-16, -36], tank: [-12.5, -33], plough: [-10, -19],
  ridge: [-37.3, 6.7, 35.5], ridgeCenter: [-42, 40], rocks: [-31, 0, 28],
};

const LOOKS = {
  dawn: { ...GL.dawn, grass: '#a49a66', keyPos: [-45, 12, -40] },
  day: { ...GL.day, grass: '#aaa46c', keyPos: [-30, 45, 25] },
  dusk: { ...GL.dusk, grass: '#968a5a', keyPos: [50, 9, -35] },
  night: { ...GL.night, grass: '#565a5c', keyPos: [25, 40, -20] },
};
LOOKS.dawn.key = '#ffc08a'; /* a touch less orange than the Gobi dawn */

// textures are drawn once per session and shared (st.dispose frees GPU copies; three re-uploads on next use)
const TX = {};
const tx = (k, f) => TX[k] ||= f();
const rep = (t, x, y, ox = 0, oy = 0) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(x, y); c.offset.set(ox, oy); c.needsUpdate = true; return c; };

export function montana(T, { look = 'dusk', fog, shadowSize = 32, seed = 5 } = {}) {
  const L = LOOKS[look] || LOOKS.dusk, night = look === 'night', dim = night ? 0.55 : 1;
  const st = T.stage({ sky: L.sky, fog: fog || (night ? [30, 280] : [60, 560]), fogColor: L.fog, keyColor: L.key, keyIntensity: L.keyI, keyPos: L.keyPos, ambient: L.amb, ambientSky: L.ambSky, shadowSize, bloom: night ? 0.3 : 0.15 });
  realize(st, 'land'); if (night) st.scene.environmentIntensity = 0.14;
  st.camera.far = 900; st.camera.updateProjectionMatrix();
  const add = st.add, R = rng(seed);
  const C = c => new THREE.Color(c).multiplyScalar(dim);
  const F = (c, o = {}) => mat(C(c), { flat: true, roughness: 0.95, ...o });
  const TM = (map, c = '#ffffff', o = {}) => new THREE.MeshStandardMaterial({ map, color: C(c), roughness: 0.95, metalness: 0, ...o });
  const K = { F, C, TM, look, lit: look !== 'day', R };

  // prairie floor with large-scale colour breakup (vertex colours), the worn yard, the gravel road
  const gg = new THREE.PlaneGeometry(2000, 2000, 160, 160), gp = gg.attributes.position, col = [];
  for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = -gp.getY(i), n = sn(x / 70, 0.3, z / 70, 1) * 0.6 + sn(x / 24, 1.1, z / 24, 2) * 0.4, m = sn(x / 40, 2.2, z / 40, 5);
    const c = n > 0.15 ? [0.9, 1.0, 0.82] : n < -0.2 ? [1.1, 1.03, 0.85] : [1, 1, 1]; if (m > 0.45) { c[0] *= 1.02; c[1] *= 0.93; c[2] *= 0.86; } col.push(...c); }
  gg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const gt = tx('grass' + L.grass, () => grassTex(L.grass, seed));
  const gnd = add(mesh(gg, mat('#ffffff', { map: gt, bumpMap: gt, bumpScale: 0.6, roughness: 1, color: C('#ffffff'), vertexColors: true }), 0, 0, 0, false)); gnd.rotation.x = -Math.PI / 2;
  const yt = tx('yard', yardTex), yard = add(mesh(new THREE.PlaneGeometry(48, 48), mat('#ffffff', { map: yt, bumpMap: yt, bumpScale: 0.8, color: C('#ffffff'), roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 2, 0.012, -6, false)); yard.rotation.x = -Math.PI / 2; yard.renderOrder = 1;
  const rt = tx('road', roadTex), road = add(ribbon(RANCH.road, 4.4, mat('#ffffff', { map: rt, bumpMap: rt, bumpScale: 0.8, color: C('#ffffff'), roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }))); road.renderOrder = 0;
  // pebbles and gravel bits over the yard
  const peb = []; for (let i = 0; i < 700; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * 20; peb.push([2 + Math.cos(a) * d, -6 + Math.sin(a) * d]); }
  inst(add, new THREE.DodecahedronGeometry(0.06, 0), F('#ffffff'), peb, (m) => { const s = 0.4 + R() * 1.6; m.makeScale(s, s * 0.6, s); }, ['#8a7a68', '#b0a08a', '#6c6258', '#c8b89c', '#7c6a56'].map(C), R, false, 0.01);

  // rolling swells beyond the yard
  for (let i = 0; i < 30; i++) { const r = 30 + R() * 50, a = R() * 6.28, d = 140 + R() * 220, m = add(mesh(new THREE.IcosahedronGeometry(r, 2), mat('#ffffff', { map: rep(gt, 40, 40), color: C('#ffffff'), roughness: 1, flatShading: true }), Math.cos(a) * d, -r * 0.86, Math.sin(a) * d, false)); m.scale.set(1.8, 1, 1.4); m.rotation.y = R() * 3; }

  // badlands: banded buttes [x, z, rBottom, rTop, h]; the SW ridge first, then the mid buttes, haystack mounds, far mesas
  const band = tx('band', bandTex), side = new THREE.MeshStandardMaterial({ map: band, bumpMap: band, bumpScale: 2, color: C('#d8cabb'), roughness: 1, flatShading: true }), cap = mat('#ffffff', { map: rep(gt, 4, 4), color: C('#ffffff'), roughness: 1 });
  const B = [[-42, 40, 13, 9, 6], [-75, 62, 16, 7, 11], [-95, -70, 24, 15, 18], [-40, -105, 20, 12, 14], [60, -95, 22, 10, 16], [115, -40, 18, 12, 12], [-130, 10, 26, 18, 20], [70, 95, 14, 4, 9], [-20, 120, 18, 10, 13], [150, 60, 20, 14, 15], [-60, -160, 30, 22, 22], [10, -190, 28, 20, 24]];
  for (let i = 0; i < 9; i++) { const a = 3.4 + R() * 1.6, d = 70 + R() * 70; B.push([Math.cos(a) * d * 0.9 - 20, Math.sin(a) * d + 30, 5 + R() * 6, 0.6 + R(), 4 + R() * 6]); } /* gullied haystack mounds south-west, behind the ridge */
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28 + R() * 0.3, d = 330 + R() * 150, r = 45 + R() * 50; B.push([Math.cos(a) * d, Math.sin(a) * d, r, r * (0.7 + R() * 0.15), 22 + R() * 26]); }
  const tops = [], rub = [], rubR = [];
  B.forEach(([x, z, rb, rt, h], i) => { const m = add(new THREE.Mesh(butte(rb, rt, h, i * 1.7 + 1), [side, cap, cap])); m.position.set(x, 0, z); m.rotation.y = R() * 6; m.castShadow = Math.hypot(x, z) < 90; m.receiveShadow = true;
    if (Math.hypot(x, z) < 220) { tops.push([x, z, rt, h]); for (let k = 0; k < Math.min(60, rb * 3); k++) { const a = R() * 6.28, d = rb * (1.3 + R() * 0.45); rub.push([x + Math.cos(a) * d, z + Math.sin(a) * d]); rubR.push(rb); } } });
  inst(add, rubbleGeo(), rockMat(look), rub, (m, i) => { const s = (0.25 + Math.pow(R(), 2) * 1.4) * Math.min(1.6, rubR[i] / 12); m.makeScale(s, s * (0.5 + R() * 0.4), s * (0.8 + R() * 0.4)); }, ['#ffffff', '#e0d2c0', '#cfc6be', '#f0dcc0', '#bfb2a2'].map(c => new THREE.Color(c)), R, true, 0.1);
  // boulders at the ridge foot and a few scattered (camouflage rocks)
  for (let i = 0; i < 18; i++) { const [x, , z] = RANCH.rocks, k = i < 12 ? 1 : 6; add(boulder(0.8 + R() * 2.4, { seed: i + 1, look })).position.set(x + (R() - 0.5) * 9 * k - (i < 12 ? 4 : 0), 0, z + (R() - 0.3) * 6 * k); }
  add(ledge(4, 0.8, 3, { seed: 2, look })).position.set(RANCH.ridge[0] + 0.3, 5.9, RANCH.ridge[2] - 0.3); /* rock ledge at the ridge edge: top at RANCH.ridge y = 6.7 */

  // vegetation from flora.js (instanced): bunch grass, sagebrush, junipers + ponderosa pines on and around the buttes
  const keep = (x, z) => Math.hypot(x - 2, z + 6) > 16 && !near(x, z, 7) && !(Math.abs(x) < 9 && z < -14 && z > -36) && Math.hypot(x - 30, z) > 9 && Math.hypot(x + 28, z + 2) > 10 && Math.hypot(x + 42, z - 40) > 14 && Math.hypot(x + 15, z + 35) > 6;
  const pts = (n, r0, r1, pow = 1.6) => { const o = []; for (let k = 0; o.length < n && k < n * 6; k++) { const a = R() * 6.28, d = r0 + (r1 - r0) * Math.pow(R(), pow), x = Math.cos(a) * d, z = Math.sin(a) * d; if (keep(x, z) && !inButte(B, x, z)) o.push([x, z]); } return o; };
  const bad = (x, z) => !keep(x, z) || inButte(B, x, z);
  add(grassField([-45, -45, 45, 45], 6500, { seed, look, avoid: bad }));
  add(grassField([-150, -150, 150, 150], 6000, { seed: seed + 1, look, avoid: (x, z) => Math.abs(x) < 45 && Math.abs(z) < 45 || bad(x, z), flowers: false }));
  add(forest('sage', pts(650, 28, 170, 1.5).map(([x, z]) => [x, z, 0.6 + R() * 0.9]), { look, seed }));
  const tree = []; tops.forEach(([x, z, rt, h], i) => { if (rt < 3) return; for (let k = 0; k < 2 + (rt / 4 | 0); k++) { const a = R() * 6.28, d = rt * (0.3 + R() * 0.55); tree.push([x + Math.cos(a) * d, z + Math.sin(a) * d, 2.5 + R() * 3, h]); } });
  pts(60, 35, 200, 1).forEach(([x, z]) => tree.push([x, z, 2.5 + R() * 3, 0]));
  add(forest('juniper', tree.filter((_, i) => i % 4), { look, seed }));
  add(forest('pine', tree.filter((_, i) => !(i % 4)).map(([x, z, h, y]) => [x, z, h * 2, y]), { look, seed }));
  const r0 = st.render; st.render = () => { florAnimate(globalThis.__T || 0); r0(); }; /* gentle wind sway on every frame */

  // the ranch
  const barn = add(barnMesh(K)); barn.position.set(RANCH.barn[0], 0, RANCH.barn[1]);
  const house = add(houseMesh(K)); house.position.set(RANCH.house[0], 0, RANCH.house[1]); house.rotation.y = -Math.PI / 2;
  const cor = add(corralMesh(K)); cor.position.set(RANCH.corral[0], 0, RANCH.corral[1]);
  const wm = add(windmill(K)); wm.position.set(RANCH.windmill[0], 0, RANCH.windmill[1]); wm.rotation.y = 0.5;
  add(stockTank(K)).position.set(RANCH.tank[0], 0, RANCH.tank[1]);
  const pl = add(plough(K)); pl.position.set(RANCH.plough[0], 0, RANCH.plough[1]); pl.rotation.y = 0.9;
  const bales = [[0, 0, 0, 0], [1.8, 0, 0, 0.4], [3.6, 0, 0, 1.1], [0.9, 1.45, 0, 2], [2.7, 1.45, 0, 2.6], [1, 0, 2.2, 0.3]].map(([x, y, z, r]) => [RANCH.hay[0] + x, y, RANCH.hay[1] + z, r, 0]);
  [[-14, 22], [55, -18], [62, -14]].forEach(([x, z]) => bales.push([x, 0, z, R() * 3, 1]));
  bales.forEach(([x, y, z, r, old]) => { const m = add(hayBale(K, old)); m.position.set(x, 0.85 + y, z); m.rotation.set(Math.PI / 2, r, 0, 'YXZ'); });
  // barbed-wire fence lines: along both sides of the road beyond the house, and a pasture line west and north
  const fence = [[[40, 25], [320, 155]], [[46, 14], [320, 144]], [[-60, 70], [-60, -60]], [[-60, -60], [40, -60]], [[40, -60], [40, -14]]];
  fenceLines(add, fence, TM(tx('post', () => woodTex(true)), '#9a8a78'), C('#7d7a76'), R);
  if (look !== 'day') { const p = new THREE.PointLight(night ? '#ffcf88' : '#ffd8a0', night ? 30 : 12, 18, 1.6); p.position.set(RANCH.porch[0] - 0.5, 2.6, 0); add(p); }
  return { st, add, look: L };
}

const near = (x, z, w) => { const P = RANCH.road; for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < w) return true; } return false; };
// grass tuft: 6 thin crossed blades fanning out from one root
function tuft() { const p = []; for (let i = 0; i < 6; i++) { const a = i * 1.05, c = Math.cos(a), s = Math.sin(a), l = 0.12 + (i % 2) * 0.1; p.push(-s * 0.05, 0, c * 0.05, s * 0.05, 0, -c * 0.05, c * l, 0.45 - (i % 3) * 0.08, s * l); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; }
const inButte = (B, x, z) => B.some(([bx, bz, rb]) => Math.hypot(x - bx, z - bz) < rb * 1.1);

function inst(add, geo, m, P, shape, cols, R, cast, yOff = 0) {
  const im = new THREE.InstancedMesh(geo, m, P.length), M = new THREE.Matrix4(), Q = new THREE.Matrix4();
  P.forEach(([x, z, y = 0], i) => { shape(M, i); Q.makeRotationY(R() * 6.28); M.premultiply(Q); M.setPosition(x, y + yOff * M.elements[5], z); im.setMatrixAt(i, M); if (cols) im.setColorAt(i, cols[(R() * cols.length) | 0]); });
  im.castShadow = cast; im.receiveShadow = true; add(im); return im;
}

// eroded butte: a tapered cylinder with lobes, deep rain gullies and a talus skirt; flat top at y = h (UV v runs up the bands)
function butte(rb, rt, h, s) {
  const g = new THREE.CylinderGeometry(rt, rb, h, 48, 10); g.translate(0, h / 2, 0); const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const r = Math.hypot(v.x, v.z); if (r < 1e-3) continue; const a = Math.atan2(v.z, v.x), u = v.y / h;
    const gul = Math.pow(Math.abs(Math.sin(a * 11 + s)), 6) * 0.16 + Math.pow(Math.abs(Math.sin(a * 23 + s * 2.7 + u * 0.8)), 10) * 0.09;
    const k = (1 + 0.12 * Math.sin(a * 3 + s) + 0.07 * Math.sin(a * 7 + s * 2.3) + 0.025 * Math.sin(u * 30 + a * 2) - gul * (1 - 0.4 * u)) * (1 + 0.35 * Math.pow(1 - u, 3));
    p.setXYZ(i, v.x * k, v.y, v.z * k); }
  g.computeVertexNormals(); return g;
}
function rubbleGeo() { const g = new THREE.IcosahedronGeometry(0.5, 1), p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + 0.25 * sn(v.x * 4, v.y * 4, v.z * 4, 3)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }

// ---- canvas textures
const speck = (g, w, h, R, n, cols, a = 1, b = 3) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[(R() * cols.length) | 0]; const s = a + R() * (b - a); g.fillRect(R() * w, R() * h, s, s); } };
function cracks(g, x, y, n, R, step = 5, w = 1.2) { /* branching dry-mud cracks as short segments */
  const q = [[x, y, R() * 6.28, n, w]]; while (q.length) { let [cx, cy, a, k, lw] = q.pop(); g.lineWidth = lw;
    for (let i = 0; i < k; i++) { a += (R() - 0.5) * 1.1; const nx = cx + Math.cos(a) * step, ny = cy + Math.sin(a) * step; g.beginPath(); g.moveTo(cx, cy); g.lineTo(nx, ny); g.stroke(); cx = nx; cy = ny; if (R() < 0.18 && q.length < 40) q.push([cx, cy, a + (R() < 0.5 ? 1.4 : -1.4), k * 0.6 | 0, lw * 0.75]); } }
}
// grey/tan/buff layers with wavy contacts, a dark lignite coal seam, thin sublayers and runoff streaks (canvas top = butte top)
function bandTex() {
  const R = rng(9);
  return canvasTex(256, 1024, (g, w, h) => {
    const L = [['#8a7656', 20], ['#c0a27a', 80], ['#8b8682', 92], ['#d2bc90', 60], ['#a8865e', 72], ['#7a7774', 48], ['#221c1a', 18], ['#3a302a', 8], ['#6e6a66', 52], ['#c7ab82', 100], ['#958d84', 80], ['#b08a62', 88], ['#d0bc94', 72], ['#86807a', 100], ['#a8875f', 114]];
    let y = 0; for (const [c, t] of L) { const ph = R() * 6, amp = 2 + R() * 4; g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x / w * 6.283 * 2 + ph) * amp + Math.sin(x / w * 6.283 * 5 + ph * 2) * amp * 0.4); g.lineTo(w, h); g.fill(); y += t; }
    for (let i = 0; i < 160; i++) { const yy = R() * h; g.strokeStyle = R() < 0.5 ? 'rgba(50,40,32,.18)' : 'rgba(255,245,225,.16)'; g.lineWidth = 1 + R() * 2; g.beginPath(); g.moveTo(0, yy); for (let x = 0; x <= w; x += 16) g.lineTo(x, yy + Math.sin(x * 0.05 + i) * 2); g.stroke(); } /* sublayers */
    speck(g, w, h, R, 9000, ['rgba(60,45,35,.18)', 'rgba(255,245,225,.16)', 'rgba(30,25,20,.25)'], 1, 3);
    for (let i = 0; i < 70; i++) { const x = R() * w, y0 = R() * h * 0.7, len = 60 + R() * 380, gr = g.createLinearGradient(0, y0, 0, y0 + len); gr.addColorStop(0, 'rgba(60,48,40,.28)'); gr.addColorStop(1, 'rgba(60,48,40,0)'); g.fillStyle = gr; g.fillRect(x, y0, 1.5 + R() * 4, len); } /* runoff streaks */
    for (let i = 0; i < 30; i++) { const x = R() * w, y0 = R() * h * 0.6, len = 80 + R() * 300, gr = g.createLinearGradient(0, y0, 0, y0 + len); gr.addColorStop(0, 'rgba(240,228,205,.22)'); gr.addColorStop(1, 'rgba(240,228,205,0)'); g.fillStyle = gr; g.fillRect(x, y0, 2 + R() * 6, len); } /* salt-white wash */
  });
}
function grassTex(base, seed) {
  const R = rng(seed);
  return canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = ['rgba(120,130,70,.2)', 'rgba(230,210,150,.18)', 'rgba(110,90,60,.16)', 'rgba(150,120,80,.18)'][(R() * 4) | 0]; const r = 6 + R() * 30; g.beginPath(); g.ellipse(R() * w, R() * h, r, r * 0.6, R() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(140,115,85,.35)'; const r = 2 + R() * 7; g.beginPath(); g.ellipse(R() * w, R() * h, r, r * 0.7, R() * 3, 0, 7); g.fill(); } /* bare soil */
    g.lineCap = 'round'; for (let i = 0; i < 26000; i++) { const x = R() * w, y = R() * h, a = -1.57 + (R() - 0.5) * 1.2, l = 2 + R() * 6; g.strokeStyle = ['rgba(80,75,40,.45)', 'rgba(240,225,170,.4)', 'rgba(150,150,80,.4)', 'rgba(60,50,35,.35)'][(R() * 4) | 0]; g.lineWidth = 0.8 + R(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    speck(g, w, h, R, 2500, ['rgba(120,110,95,.6)', 'rgba(210,200,180,.5)'], 1, 2.5); }, [200, 200]);
}
// yard decal: 48 x 48 m from x -22..26, z -30..18. Dirt patches fading into the grass, gravel, dry-mud cracks, tyre tracks, footpaths, hoof prints
function yardTex() {
  return canvasTex(1024, 1024, (g, W, H) => { const R = rng(17), S = W / 48, P = (x, z) => [(x + 22) * S, (z + 30) * S];
    const blob = (x, z, r, c, a) => { const [px, py] = P(x, z), gr = g.createRadialGradient(px, py, 0, px, py, r * S); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(0.55, `rgba(${c},${a * 0.85})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.beginPath(); g.arc(px, py, r * S, 0, 7); g.fill(); };
    blob(2, -6, 17, '150,126,96', 0.85); blob(0, -17, 9, '146,122,92', 0.9); blob(-20, -2, 6, '140,116,88', 0.8); blob(23, 1, 5, '150,126,96', 0.7); blob(10, -21, 5, '160,138,100', 0.6);
    for (let i = 0; i < 30; i++) blob(2 + (R() - 0.5) * 34, -6 + (R() - 0.5) * 34, 2 + R() * 6, R() < 0.5 ? '140,118,90' : '165,145,112', 0.35 + R() * 0.3);
    g.globalCompositeOperation = 'source-atop';
    speck(g, W, H, R, 60000, ['rgba(70,55,40,.35)', 'rgba(235,220,195,.3)', 'rgba(40,35,30,.45)', 'rgba(190,175,150,.4)'], 1, 3.2);
    for (let i = 0; i < 40; i++) blob(2 + (R() - 0.5) * 34, -6 + (R() - 0.5) * 34, 1 + R() * 3, R() < 0.6 ? '110,90,66' : '190,172,140', 0.25);
    g.strokeStyle = 'rgba(70,52,38,.55)'; for (let i = 0; i < 14; i++) { const [px, py] = P(2 + (R() - 0.5) * 26, -6 + (R() - 0.5) * 26); for (let k = 0; k < 6; k++) cracks(g, px + (R() - 0.5) * 60, py + (R() - 0.5) * 60, 10, R, 4, 1.1); }
    g.globalCompositeOperation = 'source-over'; g.lineCap = 'round'; g.lineJoin = 'round';
    const curve = pts => new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z))).getSpacedPoints(120);
    const stroke = (pts, off, lw, c) => { g.strokeStyle = c; g.lineWidth = lw * S; g.beginPath(); pts.forEach((p, i) => { const q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)], dx = q.x - o.x, dz = q.z - o.z, d = Math.hypot(dx, dz) || 1, [px, py] = P(p.x - dz / d * off, p.z + dx / d * off); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke(); };
    const tracks = [curve([[0, -16], [2.5, -7], [8, 2], [16, 8], [26, 13]]), curve([[1, -16], [-4, -11], [-7, -4], [-3, 2], [6, 3], [12, 6], [20, 10]]), curve([[-1, -15], [4, -10], [12, -3], [20, 0], [24, 2]])];
    tracks.forEach(t => { for (const s of [-0.85, 0.85]) { stroke(t, s, 0.6, 'rgba(95,76,56,.12)'); stroke(t, s, 0.36, 'rgba(85,66,48,.14)'); stroke(t, s + 0.05, 0.16, 'rgba(70,54,40,.12)'); } });
    tracks.forEach(t => stroke(t, 0, 0.5, 'rgba(120,130,70,.18)')); /* grassy hump between the ruts */
    const paths = [curve([[1.5, -16.5], [8, -10], [16, -4], [24.5, 0]]), curve([[-1.5, -16.5], [-8, -12], [-15, -6], [-20, -2]]), curve([[24.5, 0.5], [18, 3], [10, 3.5], [3, 1]])];
    paths.forEach(t => { stroke(t, 0, 1.0, 'rgba(178,158,124,.35)'); stroke(t, 0, 0.5, 'rgba(196,178,146,.35)'); });
    g.fillStyle = 'rgba(55,42,32,.45)'; for (let i = 0; i < 260; i++) { const a = R() * 6.28, d = R() * 6, [px, py] = P(-20 + Math.cos(a) * d * 0.8 + 3, -2 + Math.sin(a) * d); g.beginPath(); g.ellipse(px, py, 2.4, 3, a, 0, 7); g.fill(); } /* hoof prints by the corral gate */
    g.fillStyle = 'rgba(70,55,40,.35)'; for (let i = 0; i < 40; i++) { const t = paths[0], p = t[(R() * t.length) | 0], [px, py] = P(p.x + (R() - 0.5) * 0.6, p.z + (R() - 0.5) * 0.6); g.beginPath(); g.ellipse(px, py, 2, 4, R() * 3, 0, 7); g.fill(); } /* boot prints */
  });
}
// gravel road (u across, v along, 40 m per tile): ragged grassy edges, two wheel ruts, grass down the middle
function roadTex() {
  return canvasTex(256, 1024, (g, w, h) => { const R = rng(23); g.fillStyle = '#a2927c'; g.fillRect(0, 0, w, h);
    speck(g, w, h, R, 30000, ['rgba(70,58,45,.4)', 'rgba(235,225,205,.35)', 'rgba(50,45,40,.5)', 'rgba(170,150,120,.5)'], 1, 3.5);
    for (const u of [0.28, 0.72]) { const gr = g.createLinearGradient((u - 0.1) * w, 0, (u + 0.1) * w, 0); gr.addColorStop(0, 'rgba(80,64,48,0)'); gr.addColorStop(0.5, 'rgba(80,64,48,.16)'); gr.addColorStop(1, 'rgba(80,64,48,0)'); g.fillStyle = gr; g.fillRect((u - 0.1) * w, 0, 0.2 * w, h); }
    g.lineCap = 'round'; for (let i = 0; i < 2400; i++) { const x = w * (0.5 + (R() - 0.5) * 0.16), y = R() * h; g.strokeStyle = R() < 0.5 ? 'rgba(120,125,70,.3)' : 'rgba(200,185,130,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 3, y - 3 - R() * 5); g.stroke(); }
    g.globalCompositeOperation = 'destination-out'; for (let y = 0; y < h; y += 4) for (const s of [0, 1]) { const e = (0.06 + 0.05 * Math.sin(y * 0.03 + s * 3) + R() * 0.05) * w, gr = g.createLinearGradient(s ? w - e : e, 0, s ? w : 0, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = gr; g.fillRect(s ? w - e : 0, y, e, 4); }
  }, [1, 1]);
}
// weathered wood: grey-brown with grain (vertical = grain along v, for posts)
function woodTex(vertical = false) {
  return canvasTex(256, 256, (g, w, h) => { const R = rng(vertical ? 41 : 43); g.fillStyle = '#8c7c68'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 220; i++) { const p = R() * (vertical ? w : h); g.strokeStyle = R() < 0.6 ? 'rgba(50,38,28,.3)' : 'rgba(220,210,190,.25)'; g.lineWidth = 0.6 + R() * 1.6; g.beginPath(); for (let k = 0; k <= 16; k++) { const q = k / 16 * (vertical ? h : w), o = p + Math.sin(k * 0.7 + i) * 1.5; vertical ? g.lineTo(o, q) : g.lineTo(q, o); } g.stroke(); }
    for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(45,32,24,.5)'; g.beginPath(); g.ellipse(R() * w, R() * h, vertical ? 3 : 7, vertical ? 7 : 3, 0, 0, 7); g.fill(); } /* knots */
    speck(g, w, h, R, 1500, ['rgba(40,30,22,.3)', 'rgba(230,220,200,.2)'], 1, 2); }, [1, 1]);
}
// rust / galvanised metal
const rustTex = () => canvasTex(256, 256, (g, w, h) => { const R = rng(51); g.fillStyle = '#7a4a2e'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 400; i++) { g.fillStyle = ['rgba(160,90,40,.35)', 'rgba(60,35,25,.4)', 'rgba(190,120,60,.3)', 'rgba(90,90,85,.3)'][(R() * 4) | 0]; const r = 2 + R() * 14; g.beginPath(); g.ellipse(R() * w, R() * h, r, r * (0.5 + R()), R() * 3, 0, 7); g.fill(); }
  speck(g, w, h, R, 3000, ['rgba(30,20,15,.4)', 'rgba(220,150,90,.3)'], 1, 2.5); }, [1, 1]);
const galvTex = () => canvasTex(256, 256, (g, w, h) => { const R = rng(53); g.fillStyle = '#9a9c9c'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 8) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x, 0, 3, h); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + 4, 0, 3, h); }
  for (let i = 0; i < 260; i++) { g.fillStyle = ['rgba(230,232,232,.25)', 'rgba(90,92,95,.25)', 'rgba(150,100,60,.25)'][(R() * 3) | 0]; const r = 3 + R() * 16; g.beginPath(); g.ellipse(R() * w, R() * h, r, r * 0.6, R() * 3, 0, 7); g.fill(); }
  const gr = g.createLinearGradient(0, h * 0.7, 0, h); gr.addColorStop(0, 'rgba(120,80,50,0)'); gr.addColorStop(1, 'rgba(120,80,50,.45)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, [1, 1]);
// barn boards: 16 x 16 m per tile, red paint peeling to grey wood, nails, board seams, grime at the foot (canvas bottom = ground)
function barnTex() {
  return canvasTex(1024, 1024, (g, w, h) => { const R = rng(61), bw = 16; g.fillStyle = '#8e2f24'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += bw) { g.fillStyle = `rgba(${R() < 0.5 ? '50,15,10' : '200,120,100'},${0.05 + R() * 0.12})`; g.fillRect(x, 0, bw, h); }
    for (let i = 0; i < 900; i++) { g.strokeStyle = R() < 0.5 ? 'rgba(60,20,15,.18)' : 'rgba(220,140,120,.12)'; g.lineWidth = 1; const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 2, y + 10 + R() * 50); g.stroke(); }
    for (let i = 0; i < 110; i++) { const cx = R() * w, cy = R() * h, r = 3 + Math.pow(R(), 3) * 22; g.fillStyle = R() < 0.75 ? '#7a7268' : '#8e8474'; g.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28, rr = r * (0.5 + R() * 0.7); g.lineTo(cx + Math.cos(a) * rr * 0.6, cy + Math.sin(a) * rr * 1.3); } g.fill(); g.strokeStyle = 'rgba(200,120,110,.4)'; g.lineWidth = 1; g.stroke(); } /* peeled paint */
    for (let x = 0; x < w; x += bw) { g.fillStyle = 'rgba(25,8,6,.6)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(255,200,180,.08)'; g.fillRect(x + 2, 0, 1, h); }
    for (let x = 0; x < w; x += bw) for (let y = 30; y < h; y += 96) for (const dx of [4, 11]) { g.fillStyle = 'rgba(25,20,18,.85)'; g.fillRect(x + dx, y, 2, 2); if (R() < 0.3) { const gr = g.createLinearGradient(0, y, 0, y + 30); gr.addColorStop(0, 'rgba(110,60,30,.5)'); gr.addColorStop(1, 'rgba(110,60,30,0)'); g.fillStyle = gr; g.fillRect(x + dx, y + 2, 2, 30); } } /* nails + rust drips */
    const gr = g.createLinearGradient(0, h - 80, 0, h); gr.addColorStop(0, 'rgba(70,52,36,0)'); gr.addColorStop(1, 'rgba(70,52,36,.75)'); g.fillStyle = gr; g.fillRect(0, h - 80, w, 80);
    speck(g, w, h, R, 8000, ['rgba(30,10,8,.25)', 'rgba(230,200,190,.15)'], 1, 2); }, [1, 1]);
}
// rusty corrugated tin: ribs run along u (down the slope), rust blotches and streaks
function tinTex() {
  return canvasTex(512, 512, (g, w, h) => { const R = rng(71); g.fillStyle = '#7d7a74'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) { g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, y + 3, w, 2); }
    for (let i = 0; i < 90; i++) { const x = R() * w, y = R() * h, l = 20 + R() * 160, t = 4 + R() * 26; g.fillStyle = ['rgba(140,72,34,.45)', 'rgba(110,55,30,.5)', 'rgba(170,100,50,.35)'][(R() * 3) | 0]; g.beginPath(); g.ellipse(x, y, l, t, (R() - 0.5) * 0.2, 0, 7); g.fill(); }
    for (let y = 0; y < h; y += 64) { g.fillStyle = 'rgba(30,25,20,.5)'; g.fillRect(0, y, w, 1); } /* sheet overlaps */
    speck(g, w, h, R, 4000, ['rgba(40,30,20,.35)', 'rgba(200,130,70,.3)'], 1, 2.5); }, [1, 1]);
}
// lap siding: 8 x 8 m per tile, white paint, board shadow lines, worn paint, grime at the foot
function sidingTex() {
  return canvasTex(512, 512, (g, w, h) => { const R = rng(81); g.fillStyle = '#ebe8e1'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 12.8) { const gr = g.createLinearGradient(0, y, 0, y + 12.8); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.8, 'rgba(0,0,0,.05)'); gr.addColorStop(1, 'rgba(40,35,30,.35)'); g.fillStyle = gr; g.fillRect(0, y, w, 12.8); }
    for (let i = 0; i < 300; i++) { g.fillStyle = R() < 0.7 ? 'rgba(150,140,125,.3)' : 'rgba(110,100,90,.3)'; g.fillRect(R() * w, R() * h, 2 + R() * 14, 1 + R() * 2); }
    const gr = g.createLinearGradient(0, h - 50, 0, h); gr.addColorStop(0, 'rgba(120,100,80,0)'); gr.addColorStop(1, 'rgba(120,100,80,.5)'); g.fillStyle = gr; g.fillRect(0, h - 50, w, 50);
    speck(g, w, h, R, 3000, ['rgba(90,80,70,.15)'], 1, 2); }, [1, 1]);
}
// asphalt shingles: rows along the slope's depth (constant u lines)
const shingleTex = () => canvasTex(512, 512, (g, w, h) => { const R = rng(91); g.fillStyle = '#56575a'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 12) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, 0, 2, h); for (let y = (x / 12 % 2) * 10; y < h; y += 20) { g.fillStyle = `rgba(${R() < 0.5 ? '0,0,0' : '255,255,255'},${0.05 + R() * 0.08})`; g.fillRect(x + 2, y, 10, 19); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 2, y, 10, 1); } }
  speck(g, w, h, R, 5000, ['rgba(255,255,255,.12)', 'rgba(0,0,0,.2)', 'rgba(120,90,60,.2)'], 1, 2); }, [1, 1]);
// straw: side strands wrap around (along u), net wrap; end cap spiral
const strawSide = () => canvasTex(512, 256, (g, w, h) => { const R = rng(101); g.fillStyle = '#c4a258'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 6000; i++) { const x = R() * w, y = R() * h, l = 6 + R() * 22; g.strokeStyle = ['rgba(120,90,40,.45)', 'rgba(240,215,140,.45)', 'rgba(160,130,60,.4)', 'rgba(90,75,40,.35)'][(R() * 4) | 0]; g.lineWidth = 0.8 + R() * 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (R() - 0.5) * 3); g.stroke(); }
  for (let y = 10; y < h; y += 22) { g.strokeStyle = 'rgba(240,240,225,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 3); g.stroke(); } }, [3, 1]);
const strawCap = () => canvasTex(256, 256, (g, w, h) => { const R = rng(103); g.fillStyle = '#b8964e'; g.fillRect(0, 0, w, h);
  for (let r = 4; r < 128; r += 2.5) { g.strokeStyle = R() < 0.5 ? 'rgba(90,70,35,.5)' : 'rgba(235,210,140,.45)'; g.lineWidth = 1 + R(); g.beginPath(); g.arc(128, 128, r, R() * 6, R() * 6 + 4 + R() * 2); g.stroke(); }
  for (let i = 0; i < 400; i++) { const a = R() * 6.28, r = R() * 120, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r; g.strokeStyle = 'rgba(230,205,130,.5)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 10, y + (R() - 0.5) * 10); g.stroke(); } });

// flat strip of width w along a polyline of [x, z] points, just above the ground
function ribbon(P, w, m) {
  const pos = [], uv = [], idx = []; let s = 0;
  P.forEach(([x, z], i) => { const [ax, az] = P[Math.max(0, i - 1)], [bx, bz] = P[Math.min(P.length - 1, i + 1)], d = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / d * w / 2, nz = (bx - ax) / d * w / 2;
    if (i) s += Math.hypot(x - P[i - 1][0], z - P[i - 1][1]); pos.push(x + nx, 0.015, z + nz, x - nx, 0.015, z - nz); uv.push(0, s / 40, 1, s / 40); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; if (g.attributes.normal.getY(0) < 0) m.side = THREE.DoubleSide; return o;
}

// ---- buildings and props
const M = (geo, m, x = 0, y = 0, z = 0) => mesh(geo, m, x, y, z);
const bx = (w, h, d, m, x, y, z) => M(new THREE.BoxGeometry(w, h, d), m, x, y, z);
function beam(g, a, b, r, m, seg = 6) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), c = M(new THREE.CylinderGeometry(r, r, A.distanceTo(B), seg), m); c.position.copy(A).add(B).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); g.add(c); return c; }
// gable walls with UVs in metres (texture repeat 1/tile): front/back pentagons at z = +-d/2 and side planes at x = +-w/2
function shell(g, w, wh, rh, d, m, tile) {
  const sh = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, wh], [0, rh], [-w / 2, wh]].map(([x, y]) => new THREE.Vector2(x, y))), map = m.map;
  const fm = m.clone(); fm.map = rep(map, 1 / tile, 1 / tile, 0.5, 0); if (m.bumpMap) fm.bumpMap = fm.map;
  for (const s of [1, -1]) { const f = M(new THREE.ShapeGeometry(sh), fm, 0, 0, s * d / 2); f.rotation.y = s > 0 ? 0 : Math.PI; g.add(f); }
  const sm = m.clone(); sm.map = rep(map, d / tile, wh / tile); if (m.bumpMap) sm.bumpMap = sm.map;
  for (const s of [1, -1]) { const p = M(new THREE.PlaneGeometry(d, wh), sm, s * w / 2, wh / 2, 0); p.rotation.y = s * Math.PI / 2; g.add(p); }
  g.add(bx(w - 0.05, wh, d - 0.05, new THREE.MeshStandardMaterial({ color: '#1a1410' }), 0, wh / 2, 0)); /* dark inside so gaps never show sky */
}
function roof(g, w, wh, rh, d, m, over = 0.5) {
  const half = w / 2 + over, rise = (rh - wh) * half / (w / 2), len = Math.hypot(half, rise), a = Math.atan2(rise, half);
  for (const sgn of [-1, 1]) { const r = bx(len, 0.12, d + over * 2, m, sgn * half / 2, rh - rise / 2 + 0.08, 0); r.rotation.z = -sgn * a; g.add(r); }
  const cap = bx(0.35, 0.12, d + over * 2, m, 0, rh + 0.12, 0); g.add(cap);
}
// weathered red barn, 12 x 16 m, ridge 8.6 m, big doors and an open loft door with hay hood on the +z face; tools by the doors
function barnMesh({ F, C, TM }) {
  const g = new THREE.Group(), bt = tx('barn', barnTex), boards = TM(bt, '#ffffff', { bumpMap: bt, bumpScale: 1.5 });
  shell(g, 12, 5.2, 8.6, 16, boards, 16);
  roof(g, 12, 5.2, 8.6, 16, TM(tx('tin', tinTex), '#ffffff', { metalness: 0.35, roughness: 0.75 }));
  const white = TM(tx('wood', () => woodTex(false)), '#f4efe4'), red = TM(rep(bt, 2.1 / 16, 3.8 / 16), '#ffffff'), dark = F('#1c1410'), iron = F('#3a3634', { metalness: 0.5, roughness: 0.6 });
  g.add(bx(12.3, 0.35, 16.3, TM(tx('galv', galvTex), '#b8b2a8'), 0, 0.12, 0)); /* concrete footing */
  g.add(bx(4.6, 4.0, 0.05, dark, 0, 2.0, 8.01));
  for (const sx of [-1, 1]) { const x0 = sx * 1.1; g.add(bx(2.1, 3.8, 0.12, red, x0 + sx * 0.05, 1.95, 8.1)); /* big doors, slightly ajar on the right */
    for (const [w, h, x, y] of [[2.1, 0.14, x0, 3.8], [2.1, 0.14, x0, 0.12], [0.14, 3.8, x0 - 1.0, 1.95], [0.14, 3.8, x0 + 1.0, 1.95], [2.1, 0.12, x0, 1.95]]) g.add(bx(w, h, 0.06, white, x, y, 8.18));
    for (const sg of [-1, 1]) for (const y of [1.03, 2.87]) { const b = bx(0.12, 2.6, 0.05, white, x0, y, 8.2); b.rotation.z = sg * 0.835; g.add(b); }
    g.add(bx(0.06, 0.06, 0.08, iron, x0 + sx * 0.8, 3.2, 8.24)); g.add(bx(0.06, 0.06, 0.08, iron, x0 + sx * 0.8, 0.7, 8.24)); }
  g.add(bx(5.2, 0.12, 0.12, iron, 0, 4.1, 8.2)); /* sliding-door track */
  g.add(bx(1.7, 1.7, 0.05, dark, 0, 6.2, 8.01)); /* loft opening, door swung open */
  for (const [w, h, x, y] of [[2.0, 0.14, 0, 7.1], [2.0, 0.14, 0, 5.3], [0.14, 1.9, -0.93, 6.2], [0.14, 1.9, 0.93, 6.2]]) g.add(bx(w, h, 0.06, white, x, y, 8.1));
  const ld = bx(0.9, 1.7, 0.08, red, 0, 0, 0), lg = new THREE.Group(); ld.position.set(0.45, 0, 0); lg.add(ld); lg.position.set(0.86, 6.2, 8.12); lg.rotation.y = -1.2; g.add(lg);
  g.add(bx(0.22, 0.22, 1.6, F('#5a4a3c'), 0, 7.75, 8.6)); const pul = M(new THREE.TorusGeometry(0.13, 0.03, 6, 14), iron, 0, 7.5, 9.25); g.add(pul); beam(g, [0, 7.4, 9.36], [0, 4.6, 9.4], 0.012, F('#c8b890')); /* hay hood, pulley, rope */
  for (const x of [-6.02, 6.02]) g.add(bx(0.16, 5.2, 0.16, white, x, 2.6, 8.05));
  for (const s of [-1, 1]) for (const z of [-4, 3]) { const wp = windowPane(0.9, 0.9, { lit: false, cols: 2, rows: 2, frame: '#e8e2d6' }); wp.position.set(s * 6.02, 3.2, z); wp.rotation.y = s * Math.PI / 2; g.add(wp); }
  /* by the doors: wheelbarrow, buckets, feed sacks, barrel, pitchfork */
  const wb = wheelbarrow(F, TM); wb.position.set(4.3, 0, 9.6); wb.rotation.y = -0.7; g.add(wb);
  const galv = TM(tx('galv', galvTex), '#ffffff', { metalness: 0.4, roughness: 0.55, side: THREE.DoubleSide });
  [[-3.1, 8.7], [-3.55, 9.05], [3.0, 8.65]].forEach(([x, z], i) => { const b = new THREE.Group(); b.add(M(new THREE.CylinderGeometry(0.17, 0.13, 0.32, 14, 1, true), galv, 0, 0.16, 0)); b.add(M(new THREE.CircleGeometry(0.13, 12), galv, 0, 0.01, 0).rotateX(-Math.PI / 2)); b.add(M(new THREE.CircleGeometry(0.16, 12), F(i ? '#b89a5a' : '#6a5038'), 0, 0.26, 0).rotateX(-Math.PI / 2)); const hd = M(new THREE.TorusGeometry(0.17, 0.008, 4, 16, Math.PI), iron, 0, 0.32, 0); b.add(hd); hd.rotation.y = i; b.position.set(x, 0, z); g.add(b); });
  const sack = TM(tx('sack', () => canvasTex(128, 128, (c, w, h) => { const r = rng(5); c.fillStyle = '#b89c6e'; c.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 3) { c.fillStyle = 'rgba(90,70,40,.18)'; c.fillRect(i, 0, 1, h); c.fillRect(0, i, w, 1); } c.fillStyle = 'rgba(150,40,30,.7)'; c.font = 'bold 22px sans-serif'; c.fillText('FEED', 34, 70); speck(c, w, h, r, 300, ['rgba(80,60,40,.3)'], 1, 3); })));
  [[-4.6, 0.14, 8.9, 0.2], [-5.25, 0.14, 8.85, -0.1], [-4.9, 0.4, 8.9, 0.05]].forEach(([x, y, z, r]) => { const s = M(new THREE.SphereGeometry(0.4, 12, 8), sack, x, y, z); s.scale.set(0.75, 0.5, 1.05); s.rotation.y = r + 1.57; g.add(s); });
  const rust = TM(tx('rust', rustTex), '#ffffff', { metalness: 0.3, roughness: 0.8 }); g.add(M(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 16), rust, 5.4, 0.45, 8.7)); g.add(M(new THREE.TorusGeometry(0.3, 0.02, 4, 20), iron, 5.4, 0.7, 8.7).rotateX(Math.PI / 2));
  const pf = new THREE.Group(); pf.add(M(new THREE.CylinderGeometry(0.018, 0.018, 1.5, 6), F('#a88860'), 0, 0.75, 0)); for (let k = -1.5; k <= 1.5; k++) pf.add(M(new THREE.CylinderGeometry(0.006, 0.006, 0.3, 4), iron, k * 0.04, 1.62, 0)); pf.add(bx(0.18, 0.03, 0.02, iron, 0, 1.48, 0)); pf.position.set(2.5, 0, 8.4); pf.rotation.x = -0.2; g.add(pf);
  return g;
}
function wheelbarrow(F, TM) {
  const g = new THREE.Group(), paint = TM(tx('rust', rustTex), '#7aa088', { side: THREE.DoubleSide }), wood = F('#8a6a48'), dark = F('#222');
  const tray = M(new THREE.CylinderGeometry(0.5, 0.3, 0.32, 4, 1, true), paint, 0, 0.52, 0); tray.rotation.y = Math.PI / 4; tray.scale.set(1, 1, 1.4); g.add(tray);
  g.add(M(new THREE.TorusGeometry(0.18, 0.06, 8, 18), dark, 0, 0.2, 0.62).rotateY(Math.PI / 2)); g.add(bx(0.04, 0.04, 0.3, F('#555'), 0, 0.2, 0.62));
  for (const s of [-1, 1]) { beam(g, [s * 0.22, 0.36, 0.62], [s * 0.3, 0.6, -0.9], 0.022, wood); beam(g, [s * 0.25, 0.4, -0.35], [s * 0.25, 0, -0.42], 0.02, wood); }
  return g;
}
// small white ranch house (built facing +z, rotated to face the yard): 10 x 7 m, porch with chairs, screen door, steps
function houseMesh({ F, C, TM, lit }) {
  const g = new THREE.Group(), st = tx('siding', sidingTex), white = TM(st, '#ffffff', { bumpMap: st, bumpScale: 1 }), trim = F('#f2efe8'), wood = F('#5a4a3e'), grey = TM(tx('shingle', shingleTex));
  shell(g, 10, 3, 5, 7, white, 8); roof(g, 10, 3, 5, 7, grey, 0.4);
  g.add(bx(10.2, 0.5, 7.2, F('#8a8478'), 0, 0.1, 0)); /* foundation */
  const deck = TM(rep(tx('deck', () => planks('#8a7a66', 24, [1, 1])), 1, 1), '#ffffff'); g.add(bx(11, 0.45, 2.6, deck, 0, 0.22, 4.8));
  for (const x of [-5.2, -1.8, 1.8, 5.2]) g.add(bx(0.16, 2.6, 0.16, trim, x, 1.75, 5.95));
  const pr = bx(11.2, 0.1, 2.9, grey, 0, 3.05, 4.85); pr.rotation.x = 0.12; g.add(pr); g.add(bx(11.2, 0.22, 0.08, trim, 0, 2.92, 6.25));
  for (const [x0, x1] of [[-5.2, -1.0], [1.0, 5.2]]) { g.add(bx(x1 - x0, 0.07, 0.07, trim, (x0 + x1) / 2, 1.3, 5.95)); g.add(bx(x1 - x0, 0.05, 0.05, trim, (x0 + x1) / 2, 0.55, 5.95)); for (let x = x0 + 0.15; x < x1; x += 0.15) g.add(bx(0.035, 0.75, 0.035, trim, x, 0.92, 5.95)); }
  for (let i = 0; i < 2; i++) g.add(bx(2.0, 0.18, 0.4, deck, 0, 0.09 + i * 0.18 - 0.0, 6.5 - i * 0.35 + 0.0)); /* steps */
  g.add(bx(1.2, 2.25, 0.06, trim, 0, 1.55, 3.51)); g.add(bx(1.0, 2.1, 0.08, wood, 0, 1.5, 3.53)); /* door frame + door */
  const sd = new THREE.Group(), sdf = F('#e8e4da'); for (const [w, h, x, y] of [[0.05, 2.1, 0, 1.05], [0.05, 2.1, 0.95, 1.05], [1.0, 0.05, 0.475, 2.1], [1.0, 0.05, 0.475, 0.02], [1.0, 0.08, 0.475, 1.0]]) sd.add(bx(w, h, 0.04, sdf, x, y, 0));
  sd.add(M(new THREE.PlaneGeometry(0.92, 2.04), new THREE.MeshStandardMaterial({ color: '#2a2e30', transparent: true, opacity: 0.45, side: THREE.DoubleSide }), 0.475, 1.05, 0)); sd.position.set(-0.5, 0.45, 3.62); sd.rotation.y = -0.35; g.add(sd);
  for (const x of [-3, 3]) { const w = windowPane(1.3, 1.2, { lit, cols: 2, rows: 2, power: lit ? 0.9 : 0.35, frame: '#f2efe8', interior: lit }); w.position.set(x, 1.75, 3.52); g.add(w); for (const s of [-1, 1]) g.add(bx(0.4, 1.3, 0.05, F('#4a5a64'), x + s * 0.88, 1.75, 3.53)); }
  for (const x of [-2, 2]) { const w = windowPane(1.2, 1.1, { lit, cols: 2, rows: 2, power: lit ? 0.8 : 0.35, frame: '#f2efe8' }); w.position.set(x, 1.7, -3.52); w.rotation.y = Math.PI; g.add(w); }
  const sw = windowPane(1.0, 1.0, { lit, cols: 2, rows: 2, power: lit ? 0.8 : 0.35, frame: '#f2efe8' }); sw.position.set(5.02, 1.7, 0); sw.rotation.y = Math.PI / 2; g.add(sw);
  g.add(bx(0.6, 1.6, 0.6, TM(tx('brick', () => canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#7a4a3a'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(220,210,200,.6)'; for (let y = 0; y < h; y += 16) { c.fillRect(0, y, w, 2); for (let x = (y / 16 % 2) * 16; x < w; x += 32) c.fillRect(x, y, 2, 16); } }))), 2.5, 5, -1));
  /* porch furniture: two rocking chairs, a side table, a bench */
  const cw = F('#6a5440'); for (const [x, r] of [[-3.7, 0.3], [-2.4, -0.2]]) { const ch = new THREE.Group(); ch.add(bx(0.5, 0.05, 0.45, cw, 0, 0.42, 0)); ch.add(bx(0.5, 0.6, 0.05, cw, 0, 0.75, -0.24)); for (const s of [-1, 1]) { ch.add(bx(0.04, 0.42, 0.04, cw, s * 0.22, 0.21, 0.18)); ch.add(bx(0.04, 0.42, 0.04, cw, s * 0.22, 0.21, -0.2)); const rk = M(new THREE.TorusGeometry(0.9, 0.02, 4, 16, 0.6), cw, s * 0.22, 0.92, 0); rk.rotation.set(0, Math.PI / 2, -Math.PI / 2 - 0.3); ch.add(rk); ch.add(bx(0.05, 0.04, 0.45, cw, s * 0.25, 0.62, 0)); } ch.position.set(x, 0.45, 4.6); ch.rotation.y = r; g.add(ch); }
  g.add(M(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 12), cw, -3.05, 0.7, 4.3)); g.add(M(new THREE.CylinderGeometry(0.05, 0.06, 0.18, 8), F('#c8d0d4'), -3.05, 1.04, 4.3));
  g.add(bx(1.4, 0.06, 0.4, cw, 3.4, 0.9, 4.1)); for (const s of [-1, 1]) g.add(bx(0.05, 0.45, 0.35, cw, 3.4 + s * 0.6, 0.67, 4.1));
  g.add(bx(0.12, 0.18, 0.1, new THREE.MeshStandardMaterial({ color: '#fff2c8', emissive: lit ? '#ffd890' : '#000000', emissiveIntensity: 1.2 }), 0.85, 2.45, 3.56)); /* porch lamp */
  g.add(M(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), F('#8a8a8a'), -4.6, 2.75, 5.9)); /* wind chime / hook */
  return g;
}
// round wooden pen, r 8, 3 weathered rails, gate gap facing +x, galvanised water trough inside, churned dirt floor
function corralMesh({ F, C, TM }) {
  const g = new THREE.Group(), n = 18, r = 8, rail = TM(tx('wood', () => woodTex(false)), '#d8cfc2'), post = TM(tx('post', () => woodTex(true)), '#b8a890');
  for (let i = 0; i < n; i++) { const a = i / n * 6.28 + 0.17, lean = Math.sin(i * 7.3) * 0.04; const p = M(new THREE.CylinderGeometry(0.09, 0.12, 1.75, 7), post, Math.cos(a) * r, 0.86, Math.sin(a) * r); p.rotation.set(lean, i, Math.cos(i * 3.1) * 0.04); g.add(p);
    if (i === n - 1) continue; const b = (i + 1) / n * 6.28 + 0.17, mx = (Math.cos(a) + Math.cos(b)) / 2 * r, mz = (Math.sin(a) + Math.sin(b)) / 2 * r, len = 2 * r * Math.sin(Math.PI / n);
    for (const y of [0.5, 1.0, 1.5]) { const m = bx(0.07, 0.13, len + 0.2, rail, mx * 1.01, y + Math.sin(i * 5 + y * 9) * 0.04, mz * 1.01); m.rotation.set(0, Math.atan2(Math.cos(a) - Math.cos(b), Math.sin(a) - Math.sin(b)), Math.sin(i * 2.7 + y) * 0.03); g.add(m); } }
  const galv = TM(tx('galv', galvTex), '#ffffff', { metalness: 0.4, roughness: 0.55 }); const tr = new THREE.Group();
  for (const [w, h, d, x, z] of [[2.4, 0.6, 0.04, 0, 0.35], [2.4, 0.6, 0.04, 0, -0.35], [0.04, 0.6, 0.7, 1.2, 0], [0.04, 0.6, 0.7, -1.2, 0], [2.4, 0.04, 0.7, 0, 0]]) tr.add(bx(w, h, d, galv, x, w === 2.4 && h === 0.04 ? 0.08 : 0.38, z));
  tr.add(bx(2.36, 0.02, 0.66, new THREE.MeshStandardMaterial({ color: C('#3d4a4a'), roughness: 0.15, metalness: 0.2 }), 0, 0.55, 0)); tr.position.set(5.2, 0, -2.2); tr.rotation.y = 0.4; g.add(tr);
  const fl = M(new THREE.CircleGeometry(8.6, 40), mat('#ffffff', { map: tx('pen', () => canvasTex(512, 512, (c, w, h) => { const R = rng(7); const gr = c.createRadialGradient(256, 256, 60, 256, 256, 256); gr.addColorStop(0, 'rgba(128,104,78,.95)'); gr.addColorStop(0.85, 'rgba(128,104,78,.8)'); gr.addColorStop(1, 'rgba(128,104,78,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-atop';
    speck(c, w, h, R, 9000, ['rgba(60,45,32,.4)', 'rgba(220,200,170,.3)'], 1, 3); for (let i = 0; i < 900; i++) { c.fillStyle = 'rgba(55,40,28,.45)'; c.beginPath(); c.ellipse(R() * w, R() * h, 3, 4, R() * 3, 0, 7); c.fill(); } })), color: C('#ffffff'), roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), 0, 0.014, 0);
  fl.rotation.x = -Math.PI / 2; fl.castShadow = false; fl.renderOrder = 2; g.add(fl);
  return g;
}
// barbed wire: leaning posts every ~4 m (instanced) and 3 sagging strands
function fenceLines(add, lines, wood, wire, R) {
  const P = [], W = [];
  for (const [[x0, z0], [x1, z1]] of lines) { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / 4), tops = [];
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n, lx = (R() - 0.5) * 0.16, lz = (R() - 0.5) * 0.16; P.push([x, z, lx, lz]); tops.push([x, z, lx, lz]); }
    for (const y of [0.55, 0.85, 1.12]) for (let i = 0; i < n; i++) { const [ax, az, alx, alz] = tops[i], [bx_, bz, blx, blz] = tops[i + 1], sag = 0.05 + R() * 0.08;
      for (let k = 0; k < 4; k++) { const t0 = k / 4, t1 = (k + 1) / 4, pt = t => { const yy = y - sag * 4 * t * (1 - t); return [ax + (bx_ - ax) * t + (alx + (blx - alx) * t) * yy, yy, az + (bz - az) * t - (alz + (blz - alz) * t) * yy]; }; W.push(...pt(t0), ...pt(t1)); } } }
  const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.075, 1.3, 6), wood, P.length), Mx = new THREE.Matrix4(), E = new THREE.Euler();
  P.forEach(([x, z, lx, lz], i) => { E.set(-lz, 0, -lx); Mx.makeRotationFromEuler(E); Mx.setPosition(x + lx * 0.62, 0.62, z - lz * 0.62); im.setMatrixAt(i, Mx); }); im.castShadow = true; im.receiveShadow = true; add(im);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(W, 3)); add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: wire, transparent: true, opacity: 0.75 })));
}
// round bale, r 0.85 x 1.5 m, axis along local y; old = greyer, weathered
function hayBale({ C, TM }, old) {
  const side = TM(tx('straw', strawSide), old ? '#b8b0a0' : '#ffffff'), cap = TM(tx('strawcap', strawCap), old ? '#b8b0a0' : '#ffffff');
  const g = new THREE.CylinderGeometry(0.85, 0.85, 1.5, 24, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + 0.03 * Math.sin(i * 1.7) - (Math.abs(y) > 0.7 ? 0.04 : 0); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals();
  const m = new THREE.Mesh(g, [side, cap, cap]); m.castShadow = m.receiveShadow = true; return m;
}
// windmill water pump: 9 m lattice tower, 18-blade wheel facing +z, tail vane, pump rod
function windmill({ F, TM }) {
  const g = new THREE.Group(), steel = TM(tx('galv', galvTex), '#c0c0bc', { metalness: 0.4, roughness: 0.6 }), rust = TM(tx('rust', rustTex), '#ffffff', { metalness: 0.3, roughness: 0.8 });
  const c = [[1, 1], [1, -1], [-1, -1], [-1, 1]], at = (k, y) => { const s = 1.25 - y / 9 * 1.0; return [c[k][0] * s, y, c[k][1] * s]; };
  for (let k = 0; k < 4; k++) { beam(g, at(k, 0), at(k, 9), 0.045, steel); for (const [y0, y1] of [[0, 2.5], [2.5, 5], [5, 7.2], [7.2, 9]]) { beam(g, at(k, y0), at((k + 1) % 4, y1), 0.018, steel, 4); beam(g, at((k + 1) % 4, y0), at(k, y1), 0.018, steel, 4); } for (const y of [2.5, 5, 7.2]) beam(g, at(k, y), at((k + 1) % 4, y), 0.025, steel, 4); g.add(bx(0.4, 0.2, 0.4, F('#8a8478'), at(k, 0)[0], 0.1, at(k, 0)[2])); }
  g.add(bx(0.7, 0.08, 0.7, F('#6a5a48'), 0, 9.0, 0)); beam(g, [0, 0, 0], [0, 9.4, 0], 0.025, steel, 6);
  const head = new THREE.Group(); head.position.set(0, 9.6, 0); g.add(head); head.add(bx(0.3, 0.3, 0.6, rust, 0, 0, 0)); head.add(M(new THREE.CylinderGeometry(0.12, 0.12, 0.3, 10), rust, 0, 0, 0.42).rotateX(Math.PI / 2));
  const wheel = new THREE.Group(); wheel.position.set(0, 0, 0.62); head.add(wheel); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, b = bx(0.2, 1.15, 0.02, steel, Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0); b.rotation.set(0, 0.35, a - Math.PI / 2); wheel.add(b); }
  for (const r of [0.45, 1.5]) wheel.add(M(new THREE.TorusGeometry(r, 0.02, 4, 36), rust)); for (let i = 0; i < 6; i++) beam(wheel, [0, 0, 0], [Math.cos(i * 1.047) * 1.5, Math.sin(i * 1.047) * 1.5, 0], 0.015, rust, 4);
  beam(head, [0, 0, -0.2], [0, 0.1, -2.4], 0.03, steel, 4); const vane = bx(0.03, 0.9, 1.3, TM(tx('rust', rustTex), '#c89a80'), 0, 0.15, -2.6); head.add(vane); head.rotation.y = 0.3;
  return g;
}
// round galvanised stock tank, 2.4 m across, with water
function stockTank({ C, TM }) {
  const g = new THREE.Group(), galv = TM(rep(tx('galv', galvTex), 6, 1), '#ffffff', { metalness: 0.4, roughness: 0.5, side: THREE.DoubleSide });
  g.add(M(new THREE.CylinderGeometry(1.2, 1.2, 0.65, 32, 1, true), galv, 0, 0.325, 0)); g.add(M(new THREE.TorusGeometry(1.2, 0.03, 6, 40), galv, 0, 0.65, 0).rotateX(Math.PI / 2));
  const w = M(new THREE.CircleGeometry(1.19, 32), new THREE.MeshStandardMaterial({ color: C('#33403f'), roughness: 0.08, metalness: 0.3 }), 0, 0.55, 0); w.rotation.x = -Math.PI / 2; g.add(w);
  return g;
}
// old rusty disc plough: frame, 4 discs, two iron wheels
function plough({ F, TM }) {
  const g = new THREE.Group(), rust = TM(tx('rust', rustTex), '#ffffff', { metalness: 0.3, roughness: 0.85, side: THREE.DoubleSide });
  beam(g, [-1.4, 0.75, 0], [1.4, 0.75, 0], 0.06, rust, 6); beam(g, [0, 0.75, 0], [0, 0.6, 1.6], 0.05, rust, 6); beam(g, [-1.2, 0.75, 0], [-1.2, 0.75, -0.6], 0.04, rust, 6);
  for (let i = 0; i < 4; i++) { const x = -1.0 + i * 0.65, d = M(new THREE.CylinderGeometry(0.3, 0.3, 0.025, 18), rust, x, 0.36, 0.1); d.rotation.set(0.35, 0.3, 1.25); g.add(d); beam(g, [x, 0.75, 0], [x, 0.42, 0.1], 0.03, rust, 4); }
  for (const s of [-1, 1]) { const wg = new THREE.Group(); wg.position.set(s * 1.55, 0.45, 0); wg.rotation.y = Math.PI / 2; wg.add(M(new THREE.TorusGeometry(0.42, 0.035, 6, 24), rust)); for (let k = 0; k < 8; k++) beam(wg, [0, 0, 0], [Math.cos(k * 0.785) * 0.42, Math.sin(k * 0.785) * 0.42, 0], 0.012, rust, 4); g.add(wg); }
  g.add(M(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 12), F('#3a3634'), 0, 1.0, 0.6)); beam(g, [0, 0.75, 0.6], [0, 1.0, 0.6], 0.03, rust, 4); /* seat */
  return g;
}

// ---- rocks for close shots (Cinder's ledge, camouflage). Both sit with their base at y = 0, matte, cast + receive shadows.
const sn = (x, y, z, s) => Math.sin(x * 1.7 + s) * Math.sin(y * 2.3 + s * 1.3) * Math.sin(z * 1.9 + s * 0.7) + 0.5 * Math.sin(x * 4.1 + z * 3.3 + s * 2.1) * Math.sin(y * 3.7 + s) + 0.25 * Math.sin(x * 9.3 - y * 7.1 + z * 8.7 + s * 3);
let _rockTex = null;
const rockTex = () => _rockTex ||= canvasTex(256, 256, (g, w, h) => { const R = rng(21); g.fillStyle = '#b9a07c'; g.fillRect(0, 0, w, h); /* soft sandstone: low-contrast layers, speckle, lichen */
  for (let y = 0; y < h;) { const t = 6 + R() * 26; g.fillStyle = ['rgba(120,95,70,.18)', 'rgba(235,215,180,.18)', 'rgba(140,130,120,.2)', 'rgba(170,120,80,.15)'][(R() * 4) | 0]; g.fillRect(0, y, w, t); y += t; }
  for (let i = 0; i < 5000; i++) { g.fillStyle = R() < 0.5 ? 'rgba(60,45,35,.22)' : 'rgba(250,240,220,.2)'; g.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2); }
  for (let i = 0; i < 40; i++) { g.fillStyle = R() < 0.5 ? 'rgba(150,150,110,.25)' : 'rgba(80,70,60,.2)'; g.beginPath(); g.ellipse(R() * w, R() * h, 3 + R() * 9, 2 + R() * 6, R() * 3, 0, 7); g.fill(); } });
const rockMat = (look, tint = '#ffffff') => new THREE.MeshStandardMaterial({ map: rockTex(), bumpMap: rockTex(), bumpScale: 1.5, color: new THREE.Color(tint).multiplyScalar(look === 'night' ? 0.55 : 1), roughness: 1, metalness: 0, flatShading: true });
// boulder(size, { seed, look }): weathered sandstone boulder about size m across, flattened base at y = 0
export function boulder(size = 2, { seed = 1, look } = {}) {
  const R = rng(seed * 31 + 7), g = new THREE.IcosahedronGeometry(0.5, 4), p = g.attributes.position, v = new THREE.Vector3(), sq = 0.72 + R() * 0.28, st = 0.8 + R() * 0.4;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.22 * sn(v.x * 3, v.y * 3, v.z * 3, seed) + 0.06 * Math.sin(v.y * 40 + seed); v.multiplyScalar(k); v.y *= sq; v.x *= st; if (v.y < -0.12 * sq) v.y = -0.12 * sq + (v.y + 0.12 * sq) * 0.15; p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); g.computeBoundingBox(); g.translate(0, -g.boundingBox.min.y, 0); g.scale(size, size, size);
  const m = new THREE.Mesh(g, rockMat(look, ['#ffffff', '#e8dccb', '#d9d2cc', '#f0dcc0'][seed % 4])); m.castShadow = m.receiveShadow = true; m.rotation.y = R() * 6.28; return m;
}
// ledge(w, h, d, { seed, look }): layered sandstone outcrop w x d, flat top at y = h (stacked, slightly offset, eroded slabs)
export function ledge(w = 4, h = 2.5, d = 3, { seed = 1, look } = {}) {
  const R = rng(seed * 17 + 3), grp = new THREE.Group(), n = Math.max(2, Math.round(h / 0.6)), cols = ['#f0d8b8', '#c8c0b8', '#ffffff', '#d4c8bc', '#e8c8a4', '#fff0d8'];
  const th = Array.from({ length: n }, () => 0.8 + R() * 0.4), sum = th.reduce((a, b) => a + b);
  let y = 0; for (let i = 0; i < n; i++) {
    const t = th[i] / sum * h, sw = w * (1 - 0.06 * (n - 1 - i) * R() - 0.05 * i), sd = d * (1 - 0.05 * i - 0.08 * R());
    const g = new THREE.BoxGeometry(sw, t, sd, 8, 2, 6), p = g.attributes.position, v = new THREE.Vector3();
    for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); const e = 1 + 0.13 * sn(v.x * 1.3, v.y * 4 + i, v.z * 1.3, seed + i) - (v.y < 0 ? 0.04 : 0); p.setXYZ(k, v.x * e, v.y, v.z * e); }
    g.computeVertexNormals(); g.translate((R() - 0.5) * 0.15 * w, y + t / 2, (R() - 0.5) * 0.12 * d);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: rockTex(), color: new THREE.Color(cols[(i + seed) % cols.length]).multiplyScalar(look === 'night' ? 0.55 : 1), roughness: 1, flatShading: true }));
    m.castShadow = m.receiveShadow = true; grp.add(m); y += t; }
  return grp;
}
