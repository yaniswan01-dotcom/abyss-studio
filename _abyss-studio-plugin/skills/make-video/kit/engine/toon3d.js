// engine/toon3d.js — cel-shaded ("toon") 3D with ink outlines, so 3D shots match the flat 2D look.
// Use it for shots that need REAL depth: orbiting a character, tilting up a giant tree, flying through a forest.
//   const T3 = await import('/engine/toon3d.js')  — or import in a 3D shot module (kind: '3d'):
//   init(T, info) { const st = toonNight({...}); st.add(toonGround(90)); st.add(toonTree(6)); ... return { stage: st }; }
// Pieces: toonMat (3-step cel shading), outline (inverted-hull ink line), toonNight (moonlit stage preset),
//         glowSprite (additive glow for eyes / lanterns / embers), fireflies, toonTree, toonBalete, toonGround.
// Build characters from capsules, spheres, cones and tubes in a joint hierarchy (Group per joint) with a .pose({...}) method.
import * as THREE from 'three';
import { stage, canvasTex } from './three-kit.js';
import { S, rng, mood } from './core.js';

const C = (c) => new THREE.Color(c);
let _ramp = null;
function ramp(steps = 3) { if (_ramp && _ramp.steps === steps) return _ramp; const d = new Uint8Array(steps * 4); for (let i = 0; i < steps; i++) { const v = Math.round((0.35 + 0.65 * (i / (steps - 1))) * 255); d.set([v, v, v, 255], i * 4); } const t = new THREE.DataTexture(d, steps, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; t.steps = steps; _ramp = t; return t; }
// flat cel-shaded material (shadow / mid / lit bands)
export const toonMat = (color, o = {}) => new THREE.MeshToonMaterial({ color: C(color), gradientMap: ramp(o.steps || 3), ...(o.emissive ? { emissive: C(o.emissive), emissiveIntensity: o.emissiveIntensity ?? 1 } : {}) });
// ink outline: a back-face copy pushed out along the normals (constant thickness in metres)
export function outline(mesh, width = 0.025, color = null) {
  const m = new THREE.MeshBasicMaterial({ color: C(color || S().ink), side: THREE.BackSide });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * ${width.toFixed(4)};`); };
  const o = new THREE.Mesh(mesh.geometry, m); o.castShadow = false; o.receiveShadow = false; mesh.add(o); return mesh;
}
// mesh + toon material + outline in one call
export function ink(geo, color, o = {}) { const m = new THREE.Mesh(geo, o.material || toonMat(color, o)); m.castShadow = o.cast !== false; m.receiveShadow = true; if (o.line !== false) outline(m, o.lineW ?? 0.025); return m; }
const capsule = (r, len, color, o) => ink(new THREE.CapsuleGeometry(r, len, 6, 12), color, o);

// moonlit night stage: cold rim/moon light from behind-right, low warm fill, fog, dark sky gradient
export function toonNight(o = {}) {
  const st = stage({ mood: o.mood || 'jungleNight', fov: o.fov || 38, fog: o.fog || [8, 42], fogColor: o.fogColor || '#0f2a20', sky: o.sky || ['#0a1a1a', '#14322a', '#21493a'], keyColor: o.moon || '#cfe3ff', keyIntensity: o.keyIntensity ?? 2.2, keyPos: o.keyPos || [6, 12, -8], ambient: o.ambient ?? 0.55, ambientSky: '#3a6a68', bloom: o.bloom ?? 0.75, bloomThreshold: 0.7 });
  st.camera.near = 0.05; st.camera.updateProjectionMatrix();
  return st;
}
// soft additive glow sprite (eyes, embers, lanterns, fireflies)
let _glowTex = null;
export function glowSprite(color = '#ff5a2a', size = 0.4, opacity = 1) {
  _glowTex ||= canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: _glowTex, color: C(color), transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(size); return s;
}
export function fireflies(n = 60, box = [16, 5, 16], color = '#c8ff8a', seed = 3) { const R = rng(seed), g = new THREE.Group(); for (let i = 0; i < n; i++) { const s = glowSprite(color, 0.12 + R() * 0.1, 0.9); s.position.set((R() - 0.5) * box[0], 0.3 + R() * box[1], (R() - 0.5) * box[2]); s.userData.ph = R() * 6.28; g.add(s); } g.tick = (t) => g.children.forEach((s, i) => { s.position.y += Math.sin(t * 0.9 + s.userData.ph) * 0.003; s.material.opacity = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.3 + s.userData.ph)); }); return g; }
export function toonGround(size = 80, color = '#1a3a26', pathColor = '#4a4232') {
  const tex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = color; g.fillRect(0, 0, w, h); const R = rng(4); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${0.08 + R() * 0.1})`; g.fillRect(R() * w, R() * h, 2 + R() * 4, 2 + R() * 4); } g.fillStyle = pathColor; g.beginPath(); g.moveTo(0, h * 0.46); g.bezierCurveTo(w * 0.3, h * 0.42, w * 0.6, h * 0.58, w, h * 0.5); g.lineTo(w, h * 0.6); g.bezierCurveTo(w * 0.6, h * 0.68, w * 0.3, h * 0.52, 0, h * 0.56); g.closePath(); g.fill(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshToonMaterial({ map: tex, gradientMap: ramp(3) })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
}
// stylised tree: trunk + 3 leaf blobs (icosahedra), toon + outline
export function toonTree(h = 6, o = {}) { const { trunk = '#3a2a1e', leaf = '#1f4a30', seed = 1 } = o; const R = rng(seed), g = new THREE.Group(); const tr = ink(new THREE.CylinderGeometry(0.12 * h / 6, 0.2 * h / 6, h * 0.6, 8), trunk); tr.position.y = h * 0.3; g.add(tr); for (let i = 0; i < 3; i++) { const b = ink(new THREE.IcosahedronGeometry(h * (0.16 + R() * 0.08), 1), leaf, { lineW: 0.03 }); b.position.set((R() - 0.5) * h * 0.3, h * (0.62 + R() * 0.2), (R() - 0.5) * h * 0.3); g.add(b); } return g; }
// balete (strangler fig): fused twisted trunk tubes, hanging aerial roots, big leafy crown
export function toonBalete(o = {}) {
  const { h = 9, bark = '#7f8574', root = '#959b88', leaf = '#1d4630', seed = 3 } = o; const R = rng(seed), g = new THREE.Group();
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, r0 = 1.0 + R() * 0.3, pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8, tw = a + u * 1.6, rr = r0 * (1 - u * 0.55); pts.push(new THREE.Vector3(Math.cos(tw) * rr, u * h * 0.85, Math.sin(tw) * rr)); }
    g.add(ink(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.32 + R() * 0.15, 8), i % 3 ? bark : root, { lineW: 0.02 })); }
  for (let i = 0; i < 40; i++) { const a = R() * Math.PI * 2, d = 1.2 + R() * 3.2, top = h * (0.7 + R() * 0.2), len = h * (0.3 + R() * 0.55); const pts = [new THREE.Vector3(Math.cos(a) * d, top, Math.sin(a) * d), new THREE.Vector3(Math.cos(a) * d + (R() - 0.5) * 0.4, top - len * 0.5, Math.sin(a) * d), new THREE.Vector3(Math.cos(a) * d + (R() - 0.5) * 0.3, top - len, Math.sin(a) * d)];
    const rootM = ink(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.03 + R() * 0.04, 5), root, { line: false, cast: false }); rootM.userData.sway = R() * 6.28; g.add(rootM); }
  for (let i = 0; i < 9; i++) { const b = ink(new THREE.IcosahedronGeometry(1.6 + R() * 1.4, 1), leaf, { lineW: 0.04 }); b.position.set((R() - 0.5) * 7, h * (0.95 + R() * 0.25), (R() - 0.5) * 7); g.add(b); }
  g.tick = (t) => g.children.forEach(c => { if (c.userData.sway != null) c.rotation.z = Math.sin(t * 0.6 + c.userData.sway) * 0.015; }); return g;
}
