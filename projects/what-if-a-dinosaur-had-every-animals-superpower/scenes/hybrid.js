// Patch, the hero: a T. rex body (input/models/trex.glb) with borrowed powers.
// hybrid({ age: 'hatchling'|'1'|'3'|'5'|'adult', skin: 'normal'|'blue'|'rock'|'snow'|'clear' }) -> creature Group facing +z, feet on y = 0,
// with .pose(t, clip) (default clip loopIdle_) and .parts { mixer, turn, head, neck, patch, pulse, pits, ribs, liver }.
// Powers: rattlesnake heat pits (two dark dimples on the snout), the pale neck patch with a pulse (left side), cuttlefish skins, glass-frog 'clear'.
import * as THREE from 'three';
import { creature } from '/project/scenes/models.js';
import { armor } from '/project/scenes/hybrid_armor.js';

export const HYBRID_LEN = { hatchling: 0.5, 1: 3.4, 3: 5.8, 5: 8, adult: 12 };
const ARM = 1.9, SKULL = 1.13, LEAN = 0.16, TAILUP = 0.04; // long Allosaurus-like arms (uniform scale on the shoulder: no shear in any pose)
const JAW = -0.3, EYE = 1.05;
const HEAD = { hatchling: 1.25, 1: 1.12, 3: 1.05, 5: 1, adult: 1 }; // babies read by a bigger head
// mode 0 = base/bands/belly, 2 = rock, 3 = snow on rock. detail = how much of the file's scale texture shows (low = smooth 'wet glass')
const SKIN = {
  normal: { mode: 0, a: '#a2a49d', b: '#4a5155', c: '#cfc8b5', bands: 0.9, dark: 0.22, snout: 0.6, detail: 0.9 }, // pale ash-grey, broken slate bands, cream underside, dark snout top
  blue: { mode: 0, a: '#2f86e8', b: '#1c58b0', c: '#a3cdf6', bands: 0.35, detail: 0.3 },
  rock: { mode: 2, a: '#8e8376', b: '#5c544a', c: '#37312b', bands: 0, detail: 0.45 },
  snow: { mode: 3, a: '#8e8a84', b: '#5c5954', c: '#f3f3f1', bands: 0, detail: 0.35 },
  clear: { mode: 0, a: '#a3b5bf', b: '#8a9fab', c: '#c9d5db', bands: 0.3, detail: 0.15, opacity: 0.38 },
};
const GLSL = `
varying vec3 vBp; varying vec3 vBn;
uniform vec3 uA, uB, uC, uPatch, uPit0, uPit1, uEye0, uEye1; uniform float uSnout, uBump, uMode, uBands, uDark, uDetail, uPatchR, uPitR, uPulse, uEyeR, uBlink;
float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float vn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
vec2 cells(vec3 p) { vec3 i = floor(p), f = fract(p); float d1 = 9.0, d2 = 9.0; /* worley F1, F2: scale plates */
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 g = vec3(x, y, z), o = vec3(h3(i + g), h3(i + g + 17.0), h3(i + g + 31.0));
    float d = length(g + o - f); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } return vec2(d1, d2); }
float fbm(vec3 p) { return (0.5 * vn(p) + 0.25 * vn(p * 2.03) + 0.125 * vn(p * 4.1) + 0.0625 * vn(p * 8.3)) / 0.9375; }
`;
function skinMat(m, k, U) {
  m = m.clone(); m.roughness = 0.92; m.roughnessMap = null; m.metalness = 0;
  if (k.opacity) { m.transparent = true; m.opacity = k.opacity; m.depthWrite = false; m.alphaTest = 0; }
  m.customProgramCacheKey = () => 'hybridSkin';
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, { uA: { value: new THREE.Color(k.a) }, uB: { value: new THREE.Color(k.b) }, uC: { value: new THREE.Color(k.c) }, uMode: { value: k.mode }, uBands: { value: k.bands }, uDetail: { value: k.detail }, uDark: { value: k.dark || 0 }, uSnout: { value: k.snout || 0 } });
    sh.vertexShader = 'varying vec3 vBp; varying vec3 vBn;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBp = position; vBn = normal;');
    sh.fragmentShader = GLSL + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    float hB = 0.0, eyeG = 0.0;
    { vec3 tx = diffuseColor.rgb; float L = dot(tx, vec3(0.3, 0.59, 0.11)), mx = max(tx.r, max(tx.g, tx.b)), sat = (mx - min(tx.r, min(tx.g, tx.b))) / (mx + 1e-3);
      float keep = max(smoothstep(0.32, 0.5, sat), smoothstep(0.5, 0.65, L)); // mouth, eyes, teeth, claws stay as in the file
      vec3 P = vBp / 100.0, n = normalize(vBn); float dors = smoothstep(0.15, 0.7, n.y * DORS), belly = smoothstep(0.1, 0.6, -n.y * DORS);
      vec3 col;
      if (uMode < 1.0) { float band = smoothstep(0.35, 0.7, sin(P.z * 3.4 + P.y * 2.2 + fbm(P * 1.3) * 3.0)) * smoothstep(0.3, 0.45, fbm(P * 2.6 + 4.0)) * smoothstep(-0.25, 0.45, n.y * DORS) * uBands; /* broken, angled bands (our own layout) */
        col = mix(mix(uA, uB, max(band, smoothstep(-0.25, 0.85, n.y * DORS) * uDark)), uC, belly * 0.8); }
      else { float m = fbm(P * 2.2 + 3.0), s = fbm(P * 7.0);
        col = mix(uA, uB, smoothstep(0.42, 0.6, m)); col = mix(col, uC * (uMode > 2.5 ? 0.0 : 1.0) + vec3(0.22, 0.2, 0.19) * (uMode > 2.5 ? 1.0 : 0.0), smoothstep(0.62, 0.72, s));
        if (uMode > 2.5) col = mix(col, uC, smoothstep(0.5, 0.56, fbm(P * 3.1 + 7.0) + dors * 0.25 - belly * 0.2)); }
      col *= clamp(mix(1.0, L / 0.28, uDetail * 0.5), 0.55, 1.4);
      /* scales: fine pebbles everywhere, big plates on the back and tail top; folds across throat, belly and joints; colour mottling; dark crevices */
      float back = smoothstep(0.2, 0.75, n.y * DORS);
      vec2 cf = cells(P * 34.0), cb = cells(P * 13.0 + 5.0);
      float af = 1.0 - smoothstep(0.25, 0.8, length(fwidth(P * 34.0))), ab = 1.0 - smoothstep(0.25, 0.8, length(fwidth(P * 13.0))); /* fade sub-pixel scales: no sparkle */
      float gf = mix(0.75, smoothstep(0.0, 0.2, cf.y - cf.x), af), gb = mix(0.8, smoothstep(0.0, 0.12, cb.y - cb.x), ab), grain = mix(gf, gb * (0.75 + 0.25 * gf), back);
      float dome = mix((1.0 - cf.x) * af, (1.0 - cb.x * 0.8) * ab, back);
      float fz = P.z * 7.0 + fbm(P * 2.5) * 2.2 + P.y * 0.6;
      float fold = 1.0 - smoothstep(0.02, 0.09, abs(fract(fz) - 0.5)); fold *= (0.25 + 0.75 * smoothstep(-0.2, 0.5, -n.y * DORS)) * smoothstep(0.35, 0.6, fbm(P * 1.7 + 9.0));
      float mot = fbm(P * 3.2 + 2.0), spk = h3(floor(P * 34.0 + 0.5));
      vec3 detailCol = (0.58 + 0.42 * grain) * (0.9 + 0.2 * spk * af) * (0.84 + 0.32 * fbm(P * 7.0)) * vec3(1.0 + 0.07 * (mot - 0.5), 1.0, 1.0 - 0.07 * (mot - 0.5)) * (1.0 - 0.35 * fold);
      col *= mix(vec3(1.0), detailCol, uDetail);
      hB = (grain * 0.25 + dome * 0.75) * uDetail - fold * 0.8 * uDetail;
      // the neck patch: pale clear oval, two vessels and the pulse under it (painted in bind space, so it rides the skin in every pose and skin)
      vec3 q = (vBp - uPatch) / uPatchR; q.y *= 1.35; float d = length(q + 0.12 * (fbm(vBp / uPatchR * 1.7) - 0.5)), pm = 1.0 - smoothstep(0.35, 1.0, d);
      float w = fbm(q * 3.0) - 0.5, vein = max(max(1.0 - smoothstep(0.03, 0.065, abs(q.y - 0.28 - 0.12 * sin(q.z * 4.0) - 0.1 * w)), 1.0 - smoothstep(0.025, 0.055, abs(q.y + 0.3 - 0.1 * sin(q.z * 5.0 + 1.0) + 0.1 * w))),
        0.8 * (1.0 - smoothstep(0.02, 0.045, abs(q.z * 0.8 + q.y * 0.6 - 0.15 * sin(q.y * 6.0) - 0.05))));
      float heart = 1.0 - smoothstep(0.12 * uPulse, 0.3 * uPulse, length(q * vec3(1.0, 1.2, 0.8)));
      vec3 pc = mix(mix(col, vec3(0.62, 0.46, 0.46), 0.5), vec3(0.62, 0.06, 0.1), max(heart * 0.95, vein * 0.75 * (1.0 - smoothstep(0.45, 0.95, d))));
      col = mix(col, pc, pm); keep *= 1.0 - pm; diffuseColor.a = max(diffuseColor.a, pm * 0.85);
      // heat pits: dark dimples with a soft edge
      vec3 sq = vec3(1.0, 1.0, 0.7); float pd = min(length((vBp - uPit0) * sq), length((vBp - uPit1) * sq)) / uPitR, /* a little oval */ pit = 1.0 - smoothstep(0.5, 0.75, pd), lip = smoothstep(0.6, 0.75, pd) * (1.0 - smoothstep(0.8, 0.95, pd));
      col = mix(mix(col, vec3(0.7, 0.68, 0.64), lip * 0.15), vec3(0.025, 0.02, 0.02), pit); keep *= 1.0 - pit; hB = mix(hB, -0.5, pit); diffuseColor.a = max(diffuseColor.a, pit);
      /* eyes: wet gloss on the file's eye colour only; a skin lid slides down for a blink */
      vec3 e0 = vBp - uEye0, e1 = vBp - uEye1; vec3 ev = dot(e0, e0) < dot(e1, e1) ? e0 : e1; float ed = length(ev) / uEyeR;
      float lid = (1.0 - smoothstep(0.95, 1.15, ed)) * step(1.0 - 2.2 * uBlink, ev.y / uEyeR);
      eyeG = (1.0 - smoothstep(0.8, 1.1, ed)) * keep * (1.0 - lid); keep *= 1.0 - lid; hB *= 1.0 - max(keep, eyeG);
      float side = dot(e0, e0) < dot(e1, e1) ? sign(uEye0.x) : sign(uEye1.x), cat = (1.0 - smoothstep(0.1, 0.2, length(ev / uEyeR - 0.6 * normalize(vec3(side * 0.8, 0.5, 0.45))))) * (1.0 - lid) * step(ed, 1.0); /* painted catch-light */
      tx = mix(tx, vec3(1.0), cat); tx = mix(tx, tx * vec3(1.08, 0.82, 0.5), eyeG * (1.0 - cat)); /* pale amber iris */
      /* mean face: dark socket shadow over and around the eye (a low brow by shading, no horns); darker snout top */
      float sock = (1.0 - smoothstep(1.0, 2.4, ed)) * smoothstep(0.7, 1.0, ed) * (0.12 + 0.88 * smoothstep(-0.1, 0.6, ev.y / uEyeR / max(ed, 1e-3)));
      col *= 1.0 - 0.45 * sock;
      vec3 pm2 = (uPit0 + uPit1) * 0.5; float snt = (1.0 - smoothstep(22.0, 38.0, length(vBp - pm2) / uPitR)) * smoothstep(0.1, 0.6, n.y);
      col *= 1.0 - 0.55 * snt * uSnout;
      diffuseColor.rgb = mix(col, tx, keep); }`).replace(/DORS/g, '1.0')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.14, eyeG);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition), r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1); /* bump from the scale height */
        normal = normalize(abs(det) * normal - sign(det) * (dFdx(hB) * r1 + dFdy(hB) * r2) * uBump); }`);
  };
  return m;
}
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, metalness: 0, ...o });

export function hybrid({ age = 'adult', skin = 'normal' } = {}) {
  const L = HYBRID_LEN[age] ?? age, k = SKIN[skin] || SKIN.normal, hk = HEAD[age] ?? 1;
  const m = creature('trex', { length: L, ground: true }), bones = {}, verts = [];
  let sm; m.traverse(o => { if (o.isBone) bones[o.name] = o; if (o.isSkinnedMesh) sm = o; });
  const B = re => Object.values(bones).find(b => re.test(b.name)), V3 = () => new THREE.Vector3();
  const U = { uPatch: { value: V3() }, uPatchR: { value: 1e-6 }, uPit0: { value: V3() }, uPit1: { value: V3() }, uPitR: { value: 1e-6 }, uPulse: { value: 1 }, uEye0: { value: V3() }, uEye1: { value: V3() }, uEyeR: { value: 1e-6 }, uBlink: { value: 0 }, uBump: { value: 0.0016 * L } };
  sm.material = skinMat([].concat(sm.material)[0], k, U);
  const neck = B(/Neck_Top/), neck1 = B(/Neck_01/), chest = B(/Spine_04/), top = B(/Spine_TopSH/), head = B(/Head_Top/), jaw = B(/Head_JawSHJnt/), tongue = B(/Tounq_01_01/), arms = [B(/l_Arm_Shoulder/), B(/r_Arm_Shoulder/)], base = m.pose;
  const shut = new THREE.Quaternion(0.70165, 0.09537, -0.70012, 0.09175); // the file's bind-pose jaw (still a snarl)
  const SHUT = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), JAW); // -x closes this rig's jaw
  const sp1 = B(/Spine_01/), tail1 = B(/Tail_01_01/), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), ax = V3();
  /* pitch a bone about the creature's own left axis (+ = front end down), whatever the clip did */
  const pitch = (b, a) => { m.getWorldQuaternion(qa); b.parent.getWorldQuaternion(qb); ax.set(1, 0, 0).applyQuaternion(qa).applyQuaternion(qb.invert()); b.quaternion.premultiply(qa.setFromAxisAngle(ax, a)); };
  m.pose = (t, clip = 'loopIdle_', sp) => { base(t, clip, sp); neck.scale.setScalar(hk); arms.forEach(a => a.scale.setScalar(ARM));
    head.scale.set(1, 1, SKULL); jaw.scale.set(1, 1.1, SKULL); /* longer, heavier skull (snout runs along the head's local -z) */
    m.updateMatrixWorld(true); pitch(sp1, LEAN); pitch(tail1, TAILUP); /* lower, forward-leaning stance; legs untouched so feet stay planted */
    if (clip === 'loopIdle_') { jaw.quaternion.copy(shut).multiply(SHUT); tongue.scale.setScalar(0.4); } /* idle gapes: keep Patch calm, mouth just parted */
    /* alive: breathing swells the chest (the child undoes it, so neck, head and arms keep their size), idle head looks about, blinks */
    const br = 1 + 0.022 * Math.sin(t * 2 * Math.PI / 3.2); chest.scale.setScalar(br); top.scale.setScalar(1 / br);
    if (/idle|smell|looking/i.test(clip)) { neck1.rotateX(0.035 * Math.sin(t * 0.9) + 0.02 * Math.sin(t * 2.3 + 1)); neck.rotateY(0.07 * Math.sin(t * 0.55 + 0.5)); neck.rotateX(0.03 * Math.sin(t * 1.3)); }
    const bp = (t + 2.1) % 3.7; U.uBlink.value = bp < 0.16 ? Math.sin(bp / 0.16 * Math.PI) : 0; U.uPulse.value = 0.85 + 0.3 * Math.max(0, Math.sin(t * 7.5)) ** 4; return m; };
  m.pose(0); m.updateMatrixWorld(true);
  // skinned vertex positions in world (m sits at the origin, unturned): left = +x, up = +y, forward = +z
  const pos = sm.geometry.attributes.position, bind = i => V3().fromBufferAttribute(pos, i);
  for (let i = 0; i < pos.count; i++) verts.push(sm.getVertexPosition(i, V3()).applyMatrix4(sm.matrixWorld));
  sm.geometry.computeBoundingBox(); const kb = sm.geometry.boundingBox.getSize(V3()).z / (Math.max(...verts.map(p => p.z)) - Math.min(...verts.map(p => p.z))); // bind units per metre
  const W = b => b.getWorldPosition(V3());
  const best = (ok, score) => { let bi = -1, bs = -Infinity; verts.forEach((p, i) => { if (ok(p)) { const s = score(p); if (s > bs) { bs = s; bi = i; } } }); return bi; };
  // an empty marker on the skin at vertex i, riding bone (for cameras and the animation stage)
  const mark = (i, bone) => { const o = new THREE.Object3D(); o.position.copy(verts[i]); bone.attach(o); return o; };

  // neck patch (left side) at the base of the neck
  const n0 = W(B(/Neck_01/)), nc = W(B(/Spine_Top/)).lerp(n0, 0.6), ip = best(p => Math.abs(p.z - nc.z) < 0.02 * L && Math.abs(p.y - nc.y) < 0.03 * L, p => p.x);
  let patch = null;
  if (ip >= 0) { U.uPatch.value.copy(bind(ip)); U.uPatchR.value = Math.max(0.02 * L, verts[ip].x - nc.x) * 0.4 * kb; patch = mark(ip, B(/Neck_01/)); }
  // heat pits: two dark dimples between eyes and nostrils
  const eye = W(B(/l_Eyes_01SHJnt_012_017/)), eyeR = W(B(/r_Eyes_01SHJnt_013_018/)), ec = eye.clone().lerp(eyeR, 0.5);
  const fwd = ec.clone().sub(W(neck)).setY(0).normalize(), tip = verts.filter(p => p.distanceTo(ec) < 0.25 * L && p.y > ec.y - 0.07 * L).reduce((a, p) => p.dot(fwd) > a.dot(fwd) ? p : a, ec);
  const pits = [];
  [1, -1].forEach((s, j) => {
    const e = s > 0 ? eye : eyeR, c = e.clone().lerp(tip, 0.74), dir = new THREE.Vector3(s, 0.2, 0.3).normalize(), i = best(p => p.distanceTo(c) < e.distanceTo(tip) * 0.15, p => p.clone().sub(c).dot(dir));
    if (i < 0) return; U[j ? 'uPit1' : 'uPit0'].value.copy(bind(i)); U.uPitR.value = e.distanceTo(tip) * 0.04 * kb; pits.push(mark(i, head));
  });
  // eyes: centres in bind space (from the skeleton's bind matrices), radius tuned on the file's eyeballs
  const ball = w => { const c = V3(), ps = []; verts.forEach((p, i) => { if (p.distanceTo(w) < 0.008 * L) ps.push(bind(i)); });
    ps.forEach(p => c.add(p)); c.divideScalar(Math.max(1, ps.length)); return [c, Math.max(0, ...ps.map(p => p.distanceTo(c)))]; }; /* the eyeball = skin within 0.8 % of length of the eye bone */
  const [c0, r0] = ball(eye), [c1, r1] = ball(eyeR);
  U.uEye0.value.copy(c0); U.uEye1.value.copy(c1); U.uEyeR.value = Math.max(r0, r1) * EYE || 1e-6;
  // see-through extras: rib arcs and a big red liver, stuck to the spine (only in 'clear')
  const ribs = [], sp = ['ROOTSHJnt', 'Spine_01', 'Spine_02', 'Spine_03', 'Spine_04', 'Spine_Top'].map(n => B(new RegExp(n)));
  const slab = z => { const s = verts.filter(p => Math.abs(p.z - z) < 0.02 * L && p.y > 0.05 * L); return { lo: Math.min(...s.map(p => p.y)), hi: Math.max(...s.map(p => p.y)), w: Math.max(...s.map(p => Math.abs(p.x))) }; };
  const spz = sp.map(b => W(b).z), z0 = Math.min(...spz), z1 = Math.max(...spz);
  let liver = null;
  if (skin === 'clear') {
    const ribM = mat('#efe6d2');
    for (let i = 0; i < 5; i++) {
      const z = z0 + (z1 - z0) * (0.3 + i * 0.12), s = slab(z), cy = (s.lo + s.hi) / 2, rib = new THREE.Mesh(new THREE.TorusGeometry(1, 0.07, 6, 28, Math.PI * 1.55), ribM);
      rib.scale.set(s.w * 0.7, (s.hi - s.lo) * 0.38, s.w * 0.7); rib.rotation.set(0.5, 0, Math.PI * 1.725); // ribs sweep back from the spine
      const rg = new THREE.Group(); rg.position.set(0, cy, z); rg.add(rib); // unscaled holder: attach() can't keep a non-uniform scale under a turned bone
      sp.reduce((a, bb) => Math.abs(W(bb).z - z) < Math.abs(W(a).z - z) ? bb : a).attach(rg); ribs.push(rg);
    }
    const zl = z0 + (z1 - z0) * 0.45, s = slab(zl);
    liver = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), mat('#a8101a', { roughness: 0.85 }));
    liver.scale.set(s.w * 0.55, (s.hi - s.lo) * 0.17, (z1 - z0) * 0.42); const lg = new THREE.Group(); lg.position.set(0, s.lo + (s.hi - s.lo) * 0.3, zl); lg.add(liver); sp[2].attach(lg);
    [...ribs, liver].forEach(o => o.traverse(x => { x.castShadow = false; }));
  }
  Object.assign(m.parts, { head, neck, patch, pits, ribs, liver, skin: sm, uniforms: U });
  armor(m, { age, skin, bones });
  return m.pose(0);
}
