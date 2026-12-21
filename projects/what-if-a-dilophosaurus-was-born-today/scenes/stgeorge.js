// St. George, Utah: red sandstone cliffs, desert floor, the Virgin River, reeds and sage. 1 unit = 1 m, ground y = 0.
// stgeorge(T, { look: 'night' | 'dusk' | 'day' }) -> { st, add, look, river }. The river runs along x at z = RIVER.z (width RIVER.w);
// the north bank (z < RIVER.z - RIVER.w/2) is the mud flat where prints are pressed. museum(T) -> the footprint hall.
import * as THREE from 'three';
import { mat, canvasTex } from '/engine/three-kit.js';
import { rng } from '/engine/core.js';
import { sage, juniper } from '/project/scenes/flora.js';
export const RIVER = { z: 6, w: 7 };
const LOOK = {
  night: { sky: ['#05070f', '#0d1426', '#1b2034'], fog: '#0d1222', key: '#a9bdf0', keyI: 1.7, amb: 0.85, ambSky: '#7f94c8', keyPos: [-30, 40, -20], dim: 0.82 },
  dusk: { sky: ['#2c2440', '#b45a3c', '#f0a060'], fog: '#7a4a40', key: '#ffb27a', keyI: 1.8, amb: 0.65, ambSky: '#c79a8a', keyPos: [-40, 18, -30], dim: 0.9 },
  day: { sky: ['#4f86c8', '#9cc3e8', '#e8eef2'], fog: '#c9b6a2', key: '#fff1dc', keyI: 2.4, amb: 0.8, ambSky: '#b8d2ee', keyPos: [-30, 50, -20], dim: 1 },
};
const sn = (x, z, s) => Math.sin(x * 1.7 + s) * Math.cos(z * 1.3 - s * 0.7) * 0.5 + Math.sin(x * 0.37 + z * 0.51 + s) * 0.5;
// three-toed print: a displacement/colour pair; wet = darker, glossy edges
export function printTex(wet = false) {
  const draw = (g, w, h, disp) => {
    g.fillStyle = disp ? '#808080' : (wet ? '#7a4a34' : '#a5583a'); g.fillRect(0, 0, w, h);
    const R = rng(wet ? 3 : 7); for (let i = 0; i < (disp ? 2500 : 0); i++) { const v = disp ? 118 + R() * 20 : 0; g.fillStyle = disp ? `rgb(${v},${v},${v})` : `rgba(${R() < 0.5 ? '0,0,0' : '255,220,190'},${0.05 + R() * 0.06})`; g.beginPath(); g.arc(R() * w, R() * h, 1 + R() * 4, 0, 7); g.fill(); }
    const toe = (ang, len, wid) => { g.save(); g.translate(w / 2, h * 0.66); g.rotate(ang); const gr = g.createLinearGradient(0, 0, 0, -len);
      const c0 = disp ? 'rgb(20,20,20)' : (wet ? 'rgb(28,14,8)' : 'rgba(70,25,12,.7)'); gr.addColorStop(0, c0); gr.addColorStop(1, disp ? 'rgb(45,45,45)' : (wet ? 'rgb(45,22,12)' : 'rgba(70,25,12,.5)'));
      g.fillStyle = gr; g.beginPath(); g.ellipse(0, -len / 2, wid, len / 2, 0, 0, 7); g.fill(); g.restore(); };
    toe(-0.38, h * 0.5, w * 0.045); toe(0, h * 0.6, w * 0.05); toe(0.38, h * 0.5, w * 0.045);
    g.fillStyle = disp ? 'rgb(30,30,30)' : (wet ? 'rgb(28,14,8)' : 'rgba(70,25,12,.7)'); g.beginPath(); g.ellipse(w / 2, h * 0.69, w * 0.07, h * 0.06, 0, 0, 7); g.fill();
  };
  const col = canvasTex(512, 512, (g, w, h) => { draw(g, w, h, false); if (wet) { const r = g.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.5); r.addColorStop(0, 'rgba(122,74,52,0)'); r.addColorStop(1, 'rgba(122,74,52,1)'); g.fillStyle = r; g.fillRect(0, 0, w, h); } }), disp = canvasTex(512, 512, (g, w, h) => draw(g, w, h, true));
  disp.colorSpace = THREE.NoColorSpace; return { col, disp };
}
export function printSlab(w = 0.9, d = 0.9, wet = false, dim = 1) {
  const { col, disp } = printTex(wet), g = new THREE.PlaneGeometry(w, d, 160, 160);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: col, displacementMap: disp, displacementScale: wet ? 0.024 : 0.2, displacementBias: wet ? -0.012 : -0.1, bumpMap: disp, bumpScale: 6, roughness: wet ? 0.45 : 0.95, metalness: 0, color: new THREE.Color(dim, dim, dim) }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; if (wet) m.position.y = 0.016; return m;
}
const sandTex = (c) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); const R = rng(4); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '40,15,5' : '255,210,170'},${0.04 + R() * 0.08})`; g.fillRect(R() * w, R() * h, 1 + R() * 3, 1 + R() * 3); } }, [60, 60]);
const bandTex = () => canvasTex(64, 512, (g, w, h) => { const cs = ['#b4522f', '#c8683c', '#a2442a', '#d9845a', '#9a3c26', '#c25e36', '#e0a070']; let y = 0, i = 0; while (y < h) { const t = 6 + (i * 37 % 29); g.fillStyle = cs[i % cs.length]; g.fillRect(0, y, w, t); y += t; i++; } }, [6, 1]);
export function stgeorge(T, { look = 'night', seed = 5 } = {}) {
  const L = LOOK[look], st = T.stage({ sky: L.sky, fog: look === 'night' ? [40, 380] : [80, 700], fogColor: L.fog, keyColor: L.key, keyIntensity: L.keyI, keyPos: L.keyPos, ambient: L.amb, ambientSky: L.ambSky, shadowSize: 24, bloom: look === 'night' ? 0.35 : 0.15 });
  st.camera.far = 1200; st.camera.updateProjectionMatrix(); const add = st.add, R = rng(seed), dim = L.dim;
  const C = c => new THREE.Color(c).multiplyScalar(dim);
  // ground: red desert sand with gentle swells, a mud flat by the river
  const gg = new THREE.PlaneGeometry(1400, 1400, 200, 200), p = gg.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = -p.getY(i), dz = Math.abs(z - RIVER.z); p.setZ(i, dz < 14 ? 0 : (sn(x / 30, z / 30, seed) * 1.6 + sn(x / 9, z / 9, seed + 2) * 0.4) * Math.min(1, (dz - 14) / 20)); }
  gg.computeVertexNormals(); const gnd = add(new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ map: sandTex('#a65a3a'), color: C('#ffffff'), roughness: 1 }))); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true;
  const mud = add(new THREE.Mesh(new THREE.PlaneGeometry(400, 9), new THREE.MeshStandardMaterial({ map: sandTex('#7a4a34'), color: C('#ffffff'), roughness: 0.45 }))); mud.rotation.x = -Math.PI / 2; mud.position.set(0, 0.005, RIVER.z - RIVER.w / 2 - 3.5); mud.receiveShadow = true;
  // river: dark glossy water with a slow ripple normal
  const nt = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8080ff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { const y = R() * h; g.strokeStyle = `rgba(${R() < 0.5 ? '100,100,255' : '160,160,255'},.5)`; g.lineWidth = 1 + R() * 2; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 6, w * 0.6, y - 6, w, y); g.stroke(); } }, [40, 2]);
  nt.colorSpace = THREE.NoColorSpace;
  const water = add(new THREE.Mesh(new THREE.PlaneGeometry(400, RIVER.w), new THREE.MeshStandardMaterial({ color: C(look === 'night' ? '#1a2a3a' : '#5a6a5a'), roughness: 0.08, metalness: 0.6, normalMap: nt, normalScale: new THREE.Vector2(0.4, 0.4), envMapIntensity: 1 })));
  water.rotation.x = -Math.PI / 2; water.position.set(0, -0.08, RIVER.z);
  // red sandstone cliffs: banded mesas north (behind the town) and south
  const band = bandTex(), side = new THREE.MeshStandardMaterial({ map: band, color: C('#ffffff'), roughness: 1, flatShading: true }), top = new THREE.MeshStandardMaterial({ color: C('#7a3a24'), roughness: 1, flatShading: true });
  for (let i = 0; i < 26; i++) { const a = R() * 6.28, d = 140 + R() * 320, r = 25 + R() * 60, h = 18 + R() * 55, g = new THREE.CylinderGeometry(r * (0.7 + R() * 0.2), r, h, 7 + (i % 4), 3);
    const q = g.attributes.position; for (let k = 0; k < q.count; k++) { q.setX(k, q.getX(k) * (0.9 + R() * 0.2)); q.setZ(k, q.getZ(k) * (0.9 + R() * 0.2)); } g.computeVertexNormals();
    const m = add(new THREE.Mesh(g, [side, top, top])); m.position.set(Math.cos(a) * d, h / 2 - 1, Math.sin(a) * d - (Math.sin(a) < 0 ? 0 : 60)); m.rotation.y = R() * 6; m.castShadow = m.receiveShadow = true; }
  // reeds along both banks, sage and junipers on the sand
  const rg = new THREE.ConeGeometry(0.006, 1, 3); rg.translate(0, 0.5, 0); const reedN = 9000, reeds = add(new THREE.InstancedMesh(rg, new THREE.MeshStandardMaterial({ color: C('#9aa060'), roughness: 0.9 }), reedN)); const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E3 = new THREE.Euler();
  for (let i = 0; i < reedN; i++) { const bank = R() < 0.5 ? -1 : 1, x = -60 + R() * 120, z = RIVER.z + bank * (RIVER.w / 2 + 0.2 + R() * 1.6) + (bank < 0 && Math.abs(x) < 2.5 ? -9 : 0), hh = 0.5 + R() * 0.9; E3.set((R() - 0.5) * 0.3, R() * 6, (R() - 0.5) * 0.3); Q.setFromEuler(E3); M4.compose(new THREE.Vector3(x, 0, z), Q, new THREE.Vector3(1, hh, 1)); reeds.setMatrixAt(i, M4); }
  reeds.castShadow = true;
  for (let i = 0; i < 40; i++) { const s = add(sage(0.6 + R() * 0.6, { look })); s.position.set(-50 + R() * 100, 0, RIVER.z - 14 - R() * 40); }
  for (let i = 0; i < 10; i++) { const j = add(juniper(3 + R() * 3, { look })); j.position.set(-60 + R() * 120, 0, RIVER.z - 25 - R() * 60); }
  if (look === 'night') { const moon = add(new THREE.Mesh(new THREE.SphereGeometry(8, 24, 16), new THREE.MeshBasicMaterial({ color: '#f4efe0' }))); moon.position.set(-120, 140, -400);
    const sg = new THREE.BufferGeometry(), sp = []; for (let i = 0; i < 1500; i++) { const a = R() * 6.28, e = 0.1 + R() * 1.3, r = 800; sp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); } sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false }))); }
  return { st, add, look, water };
}
// the museum hall built over the tracks: dark room, warm spots on a red stone floor slab behind a low rail
export function museum(T) {
  const st = T.stage({ sky: '#120d0b', fog: [10, 40], fogColor: '#120d0b', keyColor: '#ffd2a0', keyIntensity: 1.3, keyPos: [2, 8, 6], ambient: 0.7, ambientSky: '#a08070', shadowSize: 8, bloom: 0.25 }), add = st.add;
  const floor = add(new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: '#3a2c24', roughness: 0.8 }))); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.4;
  const slabBase = add(new THREE.Mesh(new THREE.BoxGeometry(6, 0.4, 4), new THREE.MeshStandardMaterial({ map: sandTex('#a24e30'), roughness: 1 }))); slabBase.position.y = -0.2;
  [[-1.4, -0.6, 0.2], [0.2, 0.5, -0.15], [1.7, -0.4, 0.25]].forEach(([x, z, r]) => { const s = add(printSlab(1.0, 1.0)); s.position.set(x, 0.005, z); s.rotation.z = r; });
  const rail = new THREE.MeshStandardMaterial({ color: '#2a2a2c', metalness: 0.8, roughness: 0.35 });
  const bar = add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 7, 10), rail)); bar.rotation.z = Math.PI / 2; bar.position.set(0, 0.6, 2.3);
  for (let x = -3; x <= 3; x += 1.5) { const p = add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 8), rail)); p.position.set(x, 0.1, 2.3); }
  const wall = add(new THREE.Mesh(new THREE.PlaneGeometry(40, 10), new THREE.MeshStandardMaterial({ color: '#2a201c', roughness: 1 }))); wall.position.set(0, 4, -6);
  [[-1.4, -0.6], [0.2, 0.5], [1.7, -0.4]].forEach(([x, z]) => { const s = new THREE.SpotLight('#ffcf98', 14, 9, 0.45, 0.6, 1.4); s.position.set(x, 4.5, z + 1); s.target.position.set(x, 0, z); s.castShadow = true; add(s, s.target); });
  return { st, add };
}
// the family minivan: the fixed size prop at every age step (about 5.1 m long, nose toward +z)
export function minivan(color = '#8a9aa8') {
  const g = new THREE.Group(), paint = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.4 }), glass = new THREE.MeshStandardMaterial({ color: '#141a22', roughness: 0.1, metalness: 0.6 }), dark = new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.8 });
  const B = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
  B(1.95, 0.85, 5.1, paint, 0, 0.75, 0); B(1.85, 0.75, 3.6, paint, 0, 1.5, -0.45); B(1.87, 0.5, 3.4, glass, 0, 1.55, -0.45);
  const hood = B(1.9, 0.3, 1.2, paint, 0, 1.2, 1.85); hood.rotation.x = -0.18; B(1.7, 0.45, 0.08, glass, 0, 1.55, 1.32).rotation.x = -0.6;
  for (const [x, z] of [[-0.92, 1.6], [0.92, 1.6], [-0.92, -1.65], [0.92, -1.65]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 20), dark); w.rotation.z = Math.PI / 2; w.position.set(x, 0.34, z); w.castShadow = true; g.add(w); }
  for (const x of [-0.65, 0.65]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 0.05), new THREE.MeshStandardMaterial({ color: '#fff6d8', emissive: '#fff6d8', emissiveIntensity: 0.4 })); l.position.set(x, 0.9, 2.56); g.add(l); }
  g.userData.length = 5.1; return g;
}
