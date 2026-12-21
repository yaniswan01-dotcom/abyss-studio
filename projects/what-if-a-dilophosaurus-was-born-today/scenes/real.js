// Realistic look layer: ocean with reflections + physical sky, underwater surface/caustics/kelp,
// image-based lighting, film grain + vignette, and a handheld documentary camera.
import * as THREE from 'three';
import { Water } from 'three/addons/objects/Water.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { getRenderer, canvasTex } from '/engine/three-kit.js';

export const U = { time: { value: 0 } }; // shared clock for every water/caustic shader
const T = () => globalThis.__T || 0;      // global video time, set by the player for each frame

// small deterministic smooth noise for the handheld camera
const nz = (t, s) => Math.sin(t * 1.13 + s) * 0.5 + Math.sin(t * 2.71 + s * 3.1) * 0.3 + Math.sin(t * 5.3 + s * 7.7) * 0.2;

let envTex = null;
function env() { if (!envTex) { const pm = new THREE.PMREMGenerator(getRenderer()); envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture; } return envTex; }

const GRAIN = { uniforms: { tDiffuse: { value: null }, time: { value: 0 }, vig: { value: 0.35 }, amt: { value: 0.035 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, vig, amt; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time * 17.0) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = vUv - 0.5; c.rgb *= 1.0 - vig * dot(d, d) * 2.2; c.rgb += (h(vUv * 1000.0) - 0.5) * amt * (0.4 + c.rgb); gl_FragColor = c; }` };

// kind: 'sea' (above water) | 'uw' (below) | 'studio'
export function realize(st, kind) {
  const s = st.scene; s.environment = env(); s.environmentIntensity = kind === 'uw' ? 0.35 : kind === 'sea' ? 0.55 : 0.8;
  if (kind === 'sea' && st.bloom) st.bloom.strength = 0; // the HDR sky would bloom the whole frame white
  const gp = new ShaderPass(GRAIN); st.composer.insertPass(gp, st.composer.passes.length - 1);
  const cam = st.camera, base = st.render, q = new THREE.Quaternion(), p = new THREE.Vector3(), f = new THREE.Vector3();
  st.render = () => {
    const t = T(); U.time.value = t; gp.uniforms.time.value = t % 100;
    q.copy(cam.quaternion); p.copy(cam.position);
    if (kind === 'sea' && cam.position.y > 0.5 && cam.position.y < 30) { // lower, water-level perspective; keep the same aim point
      cam.getWorldDirection(f); const d = f.y < -0.02 ? Math.min(60, (cam.position.y - 0.2) / -f.y) : 25, aim = cam.position.clone().addScaledVector(f, d);
      cam.position.y = 0.45 + (cam.position.y - 0.45) * 0.6; cam.lookAt(aim); }
    const a = kind === 'studio' ? 0.4 : 1; // handheld: slow drift + small breathing
    cam.rotateX(nz(t, 1) * 0.006 * a); cam.rotateY(nz(t, 2) * 0.008 * a); cam.rotateZ(nz(t, 3) * 0.004 * a);
    const R = getRenderer(), ex = R.toneMappingExposure; R.toneMappingExposure = kind === 'sea' ? 0.75 : 1;
    cam.updateMatrixWorld(); base(); R.toneMappingExposure = ex;
    cam.quaternion.copy(q); cam.position.copy(p);
  };
  return st;
}

// tileable normal map for the water surface, drawn once
let waterN = null;
function waterNormals() {
  if (waterN) return waterN;
  const N = 256, H = new Float32Array(N * N), W = [[1, 2, 0.5, 0.3], [3, 1, 1.7, 0.2], [5, 4, 2.2, 0.12], [7, -3, 4.1, 0.08], [-2, 9, 0.9, 0.06], [11, 6, 3.3, 0.04], [13, -11, 5.2, 0.03]];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0; for (const [a, b, ph, amp] of W) v += amp * Math.sin((a * x + b * y) / N * 2 * Math.PI + ph); H[y * N + x] = v; }
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), img = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = H[y * N + (x + 1) % N] - H[y * N + (x - 1 + N) % N], dy = H[((y + 1) % N) * N + x] - H[((y - 1 + N) % N) * N + x];
    const nx = -dx * 6, ny = -dy * 6, l = Math.hypot(nx, ny, 1), i = (y * N + x) * 4; img.data[i] = (nx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (ny / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0); waterN = new THREE.CanvasTexture(c); waterN.wrapS = waterN.wrapT = THREE.RepeatWrapping; return waterN;
}

// above water: reflective ocean + physical sky. sun = direction toward the sun
export function ocean(st, { sun = [-0.45, 0.5, 0.75], color = '#082c3a' } = {}) {
  if (st.scene.fog) st.scene.fog.color.set('#9fb4c8');
  const sd = new THREE.Vector3(...sun).normalize();
  const w = new Water(new THREE.PlaneGeometry(1200, 1200), { textureWidth: 1024, textureHeight: 1024, waterNormals: waterNormals(), sunDirection: sd, sunColor: 0xfff2dc, waterColor: new THREE.Color(color), distortionScale: 3.5, fog: true });
  w.rotation.x = -Math.PI / 2; w.material.uniforms.size.value = 3.2; st.scene.add(w);
  const sky = new Sky(); sky.scale.setScalar(450); const u = sky.material.uniforms;
  u.turbidity.value = 1.2; u.rayleigh.value = 3.2; u.mieCoefficient.value = 0.003; u.mieDirectionalG.value = 0.85; u.sunPosition.value.copy(sd); st.scene.add(sky);
  sky.material.fragmentShader = sky.material.fragmentShader.replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb *= 0.32; // noon sky is far brighter than the scene\n#include <tonemapping_fragment>');
  st.scene.background = null;
  return { water: w, sky, update: t => { w.material.uniforms.time.value = t * 0.6; } };
}

// GLSL: tileable water caustics (bright moving web of light)
const CAUSTIC = `float caustic(vec2 uv, float time){ vec2 p = mod(uv * 6.28318, 6.28318) - 250.0; vec2 i = p; float c = 1.0; float inten = 0.005;
  for (int n = 0; n < 4; n++) { float t = time * (1.0 - (3.5 / float(n + 1))); i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + t) / inten), p.y / (cos(i.y + t) / inten))); }
  c /= 4.0; c = 1.17 - pow(c, 1.4); return pow(abs(c), 8.0); }`;

// the water surface seen from below: bright, rippling, darker away from straight up (Snell's window)
export function underSurface(color = '#7fd3e8', deep = '#0b3141') {
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, fog: false,
    uniforms: { time: U.time, c1: { value: new THREE.Color(color) }, c0: { value: new THREE.Color(deep) } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float time; uniform vec3 c1, c0; varying vec3 vW; ${CAUSTIC}
      void main(){ vec3 d = normalize(vW - cameraPosition); float up = clamp(d.y, 0.0, 1.0); float win = smoothstep(0.55, 0.85, up);
        float r = caustic(vW.xz * 0.09, time * 0.35) * 0.6 + caustic(vW.xz * 0.21 + 3.0, time * 0.5) * 0.4;
        vec3 col = mix(c0 * 1.3, c1, win) + r * (0.25 + 0.6 * win); float fade = exp(-length(vW - cameraPosition) * 0.012);
        gl_FragColor = vec4(mix(c0, col, fade), 1.0); }` });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), m); s.rotation.x = Math.PI / 2; return s;
}

// add moving caustic light to any lit material (sea floor, rocks, animals underwater)
export function caustify(mat, k = 0.6, scale = 0.35) {
  mat.onBeforeCompile = sh => { sh.uniforms.time = U.time;
    sh.vertexShader = 'varying vec3 vCW;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vCW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'uniform float time; varying vec3 vCW;\n' + CAUSTIC + '\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * caustic(vCW.xz * ${scale.toFixed(3)}, time * 0.4) * ${k.toFixed(3)} * clamp(1.0 + vCW.y / 40.0, 0.15, 1.0);`); };
  return mat;
}

// sandy sea floor with caustics
export function seaFloor(y = -16, dark = false) {
  const tex = canvasTex(512, 512, (g, W, H) => { g.fillStyle = dark ? '#2a3a3c' : '#9a8d6a'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) { const v = Math.random(); g.fillStyle = `rgba(${v < 0.5 ? '40,34,24' : '230,220,190'},${0.05 + Math.random() * 0.12})`; g.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 3, 2 + Math.random() * 3); }
    for (let i = 0; i < 30; i++) { g.strokeStyle = 'rgba(60,50,35,.12)'; g.lineWidth = 6; g.beginPath(); const y0 = Math.random() * H; g.moveTo(0, y0); for (let x = 0; x <= W; x += 32) g.lineTo(x, y0 + Math.sin(x / 40 + i) * 8); g.stroke(); } }, [40, 40]);
  const m = caustify(new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }), dark ? 0.25 : 0.7, 0.3);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), m); f.rotation.x = -Math.PI / 2; f.position.y = y; f.receiveShadow = true; return f;
}

// giant kelp: a curving stipe with many golden-brown blades, each on a small gas bladder. .sway(t)
let bladeMat = null;
function blade() {
  bladeMat ||= new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, alphaTest: 0.4, roughness: 0.7, emissive: new THREE.Color('#2a1e05'), emissiveIntensity: 0.6,
    map: canvasTex(64, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#6b5a1c'); gr.addColorStop(1, '#8f7a2a'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(W / 2, 0); for (let y = 0; y <= H; y += 8) g.lineTo(W / 2 + Math.sin(y * 0.3) * 3 + (W / 2 - 4) * Math.sin(Math.PI * y / H) ** 0.6, y);
      for (let y = H; y >= 0; y -= 8) g.lineTo(W / 2 - Math.sin(y * 0.3 + 1) * 3 - (W / 2 - 4) * Math.sin(Math.PI * y / H) ** 0.6, y); g.fill();
      g.strokeStyle = 'rgba(40,30,8,.35)'; g.lineWidth = 2; for (let y = 10; y < H; y += 14) { g.beginPath(); g.moveTo(W / 2, y); g.lineTo(W * 0.15, y + 10); g.moveTo(W / 2, y); g.lineTo(W * 0.85, y + 10); g.stroke(); } }) });
  return bladeMat;
}
export function kelp(h, seed = 1) {
  const g = new THREE.Group(), R = (i) => { const x = Math.sin(seed * 91.7 + i * 12.3) * 43758.5; return x - Math.floor(x); };
  const pts = []; for (let i = 0; i <= 6; i++) pts.push(new THREE.Vector3(Math.sin(i * 0.9 + seed) * 0.4 * i / 6, h * i / 6, Math.cos(i * 0.7 + seed) * 0.3 * i / 6));
  const curve = new THREE.CatmullRomCurve3(pts), stM = new THREE.MeshStandardMaterial({ color: '#5a4a18', roughness: 0.8 });
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.035, 5), stM));
  const n = Math.floor(h * 1.6), geo = new THREE.PlaneGeometry(0.22, 1.1); geo.translate(0, 0.55, 0);
  const bl = new THREE.InstancedMesh(geo, blade(), n), bub = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), stM, n), d = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const p = curve.getPoint((i + 0.5) / n); d.position.copy(p); d.rotation.set(0.5 + R(i) * 0.6, R(i + 50) * 6.28, (R(i + 9) - 0.5) * 1.2); d.scale.setScalar(0.8 + R(i + 3) * 0.5); d.updateMatrix(); bl.setMatrixAt(i, d.matrix);
    d.rotation.set(0, 0, 0); d.scale.setScalar(1); d.updateMatrix(); bub.setMatrixAt(i, d.matrix); }
  g.add(bl, bub); g.ph = seed;
  g.sway = t => { g.rotation.z = Math.sin(t * 0.6 + g.ph) * 0.05; g.rotation.x = Math.cos(t * 0.45 + g.ph) * 0.04; };
  return g;
}

// floating kelp canopy on the surface: blades lying flat, instanced
export function canopy(n, area) {
  const geo = new THREE.PlaneGeometry(0.3, 1.4); geo.rotateX(-Math.PI / 2);
  const im = new THREE.InstancedMesh(geo, blade(), n), d = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const [x, z] = area(i); d.position.set(x, 0.06, z); d.rotation.set(0, (i * 2.39) % 6.28, 0); d.scale.setScalar(0.8 + ((i * 37) % 10) / 15); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
  return im;
}
