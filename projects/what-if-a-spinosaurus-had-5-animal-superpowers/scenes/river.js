// The Tapajos River look: mirror-dark water, low mist, layered jungle, sun low behind the hero. 1 unit = 1 m, water at y = 0.
// river(T, { look: 'dawn' | 'day' | 'night' | 'dusk', sun: [x, y, z] }) -> { st, add, tick(t) }. Call tick(globalT) every frame.
import * as THREE from 'three';
import { Water } from 'three/addons/objects/Water.js';
import { canvasTex } from '/engine/three-kit.js';
import { rng } from '/engine/core.js';
import { realize } from '/project/scenes/real.js';
export const LOOK = {
  dawn: { top: '#5f6c80', mid: '#c79a80', low: '#f3b98a', fog: '#c39a80', near: '#2a2a1e', sun: '#ffb070', sunI: 5.5, fill: '#cfdcf2', fillI: 1.5, amb: 0.55, water: '#0b1512', mist: 0.34, glow: 1 },
  dusk: { top: '#20263e', mid: '#8a4a48', low: '#e07a46', fog: '#6a4240', near: '#171412', sun: '#ff8a4a', sunI: 5, fill: '#93a5d2', fillI: 1.1, amb: 0.4, water: '#0a0f14', mist: 0.24, glow: 0.8 },
  day: { top: '#6f9cc4', mid: '#b8cfd8', low: '#e6e6d8', fog: '#b9c8c4', near: '#26351c', sun: '#fff0d8', sunI: 4, fill: '#ffffff', fillI: 1.4, amb: 0.8, water: '#1c2a1c', mist: 0.14, glow: 0.35 },
  night: { top: '#04070f', mid: '#0e1a2c', low: '#22364e', fog: '#13202f', near: '#05080a', sun: '#a9c4ff', sunI: 2.6, fill: '#7f9cd6', fillI: 0.8, amb: 0.3, water: '#03070b', mist: 0.2, glow: 0.35 },
};
const C = c => new THREE.Color(c);
// one strip of jungle: crowns, trunks, palms and hanging vines painted as leaf clusters, transparent sky
function jungle(seed, lit) {
  return canvasTex(2048, 1024, (g, w, h) => {
    const R = rng(seed), leaf = (x, y, r, l) => { g.fillStyle = `rgb(${l * 0.92 | 0},${l | 0},${l * 0.7 | 0})`; const q = R() * 3.1; for (const o of [-w, 0, w]) if (x + o > -r && x + o < w + r) { g.beginPath(); g.ellipse(x + o, y, r, r * 0.55, q, 0, 7); g.fill(); } }; /* wraps, so the strip tiles without a cut edge */
    const crown = (x, y, rx, ry) => { for (let i = 0; i < rx * 7; i++) { const a = R() * 6.28, d = Math.sqrt(R()), px = x + Math.cos(a) * d * rx, py = y + Math.sin(a) * d * ry; leaf(px, py, 3 + R() * 6, (py < y - ry * 0.25 ? 120 : 70) + R() * 60 * lit - d * 10); } };
    for (let i = 0; i < 60; i++) { const x = R() * w, top = h * (i < 7 ? 0.08 + R() * 0.1 : 0.24 + i / 60 * 0.36 + R() * 0.12); g.strokeStyle = `rgb(${95 + R() * 40},${88 + R() * 30},75)`; g.lineWidth = 4 + R() * 7; g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + (R() - 0.5) * 60, (h + top) / 2, x + (R() - 0.5) * 40, top); g.stroke(); const n = 5 + R() * 5; for (let k = 0; k < n; k++) crown(x + (R() - 0.5) * 130, top + (R() - 0.25) * 130, 30 + R() * 48, 26 + R() * 40); }
    for (let i = 0; i < 9; i++) { const x = R() * w, y = h * (0.35 + R() * 0.25); g.strokeStyle = '#6a6250'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, h); g.lineTo(x + 10, y); g.stroke(); for (let k = 0; k < 15; k++) { const a = -3.3 + k / 14 * 3.5, L = 70 + R() * 45; for (let q = 0; q < 26; q++) { const u = q / 26, px = x + 10 + Math.cos(a) * L * u, py = y + Math.sin(a) * L * u * 0.8 + u * u * 62; g.strokeStyle = `rgb(${70 + R() * 40},${95 + R() * 50},60)`; g.lineWidth = 2; g.beginPath(); g.moveTo(px, py); g.lineTo(px + (R() - 0.5) * 8, py + 18 * (1 - u * 0.6)); g.stroke(); } } }
    for (let i = 0; i < 120; i++) crown(R() * w, h * (0.6 + R() * 0.38), 40 + R() * 60, 34 + R() * 46);
    g.lineWidth = 1.6; for (let i = 0; i < 60; i++) { const x = R() * w, y = h * (0.35 + R() * 0.3), L = 60 + R() * 220; g.strokeStyle = 'rgba(70,80,50,.9)'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (R() - 0.5) * 40, y + L * 0.6, x + (R() - 0.5) * 20, y + L); g.stroke(); }
    for (let i = 0; i < 500; i++) { const x = R() * w; g.strokeStyle = `rgb(${60 + R() * 40},${75 + R() * 40},45)`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x, h - 40, x + (R() - 0.5) * 50, h - 50 - R() * 60); g.stroke(); }
  });
}
const cache = {}; const memo = (k, f) => cache[k] ||= f();
const puff = () => memo('puff', () => canvasTex(256, 128, (g, w, h) => { const R = rng(3); for (let i = 0; i < 46; i++) { const x = w * (0.2 + R() * 0.6), y = h * (0.35 + R() * 0.35), r = 18 + R() * 30, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.10)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); } }));
// ripples as a tangent-space normal map from summed sines (tiles exactly)
const ripples = () => memo('rip', () => { const t = canvasTex(512, 512, (g, w, h) => { const R = rng(8), W = Array.from({ length: 34 }, () => { const m = 1 + R() * 13 | 0, n = (R() < 0.5 ? -1 : 1) * (1 + R() * 13 | 0); return [m, n, R() * 6.28, 1 / Math.hypot(m, n) ** 1.05]; }), im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let dx = 0, dy = 0; for (const [m, n, p, a] of W) { const c = Math.cos(6.28318 * (m * x / w + n * y / h) + p) * a; dx += c * m; dy += c * n; } const i = (y * w + x) * 4; im.data[i] = 128 + dx * 7; im.data[i + 1] = 128 + dy * 7; im.data[i + 2] = 255; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; return t; });
export function river(T, { look = 'dawn', sun = [-26, 9, -44], seed = 5, trees = true } = {}) {
  const L = LOOK[look], st = T.stage({ sky: [L.top, L.mid, L.low], fog: [16, 150], fogColor: L.fog, keyColor: L.sun, keyIntensity: L.sunI, keyPos: sun, ambient: L.amb, ambientSky: L.fill, shadowSize: 14, bloom: look === 'night' ? 0.5 : 0.28, bloomThreshold: 0.92 });
  realize(st, 'land'); st.scene.environmentIntensity = look === 'night' ? 0.08 : 0.3; st.camera.far = 600; st.camera.updateProjectionMatrix(); const add = st.add, R = rng(seed), up = [];
  // sky dome with the glow of the low sun, so the water has something to mirror
  const sd = new THREE.Vector3(...sun).normalize();
  const sky = add(new THREE.Mesh(new THREE.SphereGeometry(400, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: C(L.top) }, b: { value: C(L.mid) }, c: { value: C(L.low) }, s: { value: sd }, sc: { value: C(L.sun) }, gl: { value: L.glow } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec3 d; uniform vec3 a, b, c, s, sc; uniform float gl; void main(){ vec3 n = normalize(d); float y = max(n.y, 0.); vec3 k = mix(c, b, smoothstep(0., .16, y)); k = mix(k, a, smoothstep(.12, .6, y)); float q = max(dot(n, normalize(s)), 0.); k += sc * gl * (.55 * pow(q, 10.) + .5 * pow(q, 60.) + 2. * pow(q, 1600.)); gl_FragColor = vec4(k, 1.); }' }))); sky.renderOrder = -10;
  const fill = new THREE.DirectionalLight(C(L.fill), L.fillI); fill.position.set(14, 9, 22); add(fill);
  const water = new Water(new THREE.PlaneGeometry(700, 700), { textureWidth: 1024, textureHeight: 1024, waterNormals: ripples(), sunDirection: sd, sunColor: C(L.sun).multiplyScalar(0.35), waterColor: C(L.water), distortionScale: 0.42, fog: true, alpha: 1 }); water.rotation.x = -Math.PI / 2; water.material.uniforms.size.value = 15; add(water); up.push(t => { water.material.uniforms.time.value = t * 0.6; });
  // jungle on both banks: three layers, each paler with distance (aerial perspective)
  if (trees) [[-34, 15, 0.12, 11], [-52, 22, 0.42, 12], [-78, 32, 0.68, 13], [44, 17, 0.2, 14]].forEach(([z, hh, k, s]) => { const t = memo('jg' + s, () => { const q = jungle(s, 1); q.wrapS = THREE.RepeatWrapping; return q; }).clone(); t.repeat.x = 5; t.offset.x = R(); t.needsUpdate = true;
    const m = add(new THREE.Mesh(new THREE.PlaneGeometry(hh * 10, hh), new THREE.MeshBasicMaterial({ map: t, color: C(L.near).multiplyScalar(2.4), alphaTest: 0.35, side: THREE.DoubleSide, fog: false }))); m.position.set(0, hh / 2 - 0.7, z);
    /* aerial perspective: pale with distance, and mist pooling at the foot of the trees */
    m.material.onBeforeCompile = sh => { sh.uniforms.hz = { value: C(L.fog) }; sh.uniforms.k = { value: k }; sh.fragmentShader = 'uniform vec3 hz; uniform float k;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, hz, clamp(k + (1. - k) * .75 * smoothstep(.42, .02, vMapUv.y), 0., 1.));\n#include <opaque_fragment>'); }; });
  // mist: soft sheets that slide over the water
  for (let i = 0; i < 40; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff(), color: C(L.low).lerp(C('#ffffff'), 0.25), transparent: true, depthWrite: false, opacity: L.mist * (0.5 + R() * 0.7), fog: false })); const x0 = -60 + R() * 120, v = 0.12 + R() * 0.25; m.position.set(x0, 0.5 + R() * 1.4, -30 + R() * 24); const w = 16 + R() * 20; m.scale.set(w, w * 0.2, 1); add(m); up.push(t => { m.position.x = ((x0 + v * t + 60) % 120 + 120) % 120 - 60; }); }
  return { st, add, look, water, tick: t => up.forEach(f => f(t)) };
}
// expanding rings and a bow wave where the hero breaks the surface
export function ringTex() { return memo('ring', () => canvasTex(256, 256, (g, w, h) => { for (const [r, a] of [[118, 0.28], [96, 0.5], [70, 0.22]]) { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 3; g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); } })); }
export function rings(W, x, z, { n = 4, r = 5, every = 1.6, op = 0.22 } = {}) { const M = Array.from({ length: n }, () => { const m = W.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ringTex(), transparent: true, depthWrite: false, opacity: 0, color: LOOK[W.look].low }))); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.02, z); return m; }); return t => M.forEach((m, i) => { const u = ((t / every + i) / n) % 1; m.scale.setScalar(0.4 + u * r); m.material.opacity = op * Math.sin(Math.min(1, u * 5) * 1.57) * (1 - u); }); }
