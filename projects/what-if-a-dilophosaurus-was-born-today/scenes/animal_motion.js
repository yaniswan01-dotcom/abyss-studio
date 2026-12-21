// Procedural motion for creature() models that have no walk/idle clips (static meshes): owned by the animals agent.
//
//   import { animate } from '/project/scenes/animal_motion.js';
//   const r = creature('pronghorn', { length: 1.4, ground: true });
//   each frame: const { speed } = animate(r, t, { gait: 'walk' });   then move r forward (+z of r) by speed * dt metres
//
// gaits: 'idle'    breathing, head and tail sway (any model)
//        'walk'    quadruped leg swing, diagonal pairs, feet lift, body bob (pronghorn, bison, rabbit walk)
//        'trot'    faster walk, bigger swing
//        'hop'     rabbit hop: whole body arcs, hind legs push (speed = hop length x hops per second)
//        'rattle'  coiled rattlesnake: rattle buzz at the tail tip, slow breathing, head sway
//        'slither' straight snake: lateral S-wave travelling tail-ward
//        'swim'    cuttlefish / axolotl: fin ripple along the sides, gentle bob
// options: freq (cycles per second, default per gait), amp (1 = normal), legs (leg top height as a fraction of body height,
//          default 0.55), tip ([x, y, z] of the rattle in body units, default: highest point of the back half).
// Returned speed is ground speed in m/s for this model's length, so feet do not slide; 0 for gaits that stay in place.
// Works in the body frame creature() builds (faces +z, feet at y = 0, length 1 before the root's scale).
// Skinned meshes are bent in their bind pose before skinning: exact when no clip plays (bison spec has none), approximate on top of a clip.
import * as THREE from 'three';

const GAIT = { idle: 0, walk: 1, trot: 1, hop: 2, rattle: 3, slither: 4, swim: 5 };
const FREQ = { idle: 0.25, walk: 1.1, trot: 2.0, hop: 1.6, rattle: 0.3, slither: 0.6, swim: 0.5 };
const SWING = { walk: 0.32, trot: 0.5 };

const VERT = `
uniform float uT, uGait, uAmp, uLeg, uH, uSwing; uniform vec3 uTip; uniform mat4 uToBody, uFromBody;
vec3 animalMotion(vec3 p0) {
  vec3 q = (uToBody * vec4(p0, 1.0)).xyz, d = vec3(0.0); float T = 6.2831853 * uT;
  if (uGait < 0.5 || uGait > 2.5) {
    d.y += sin(T) * 0.012 * uAmp * q.y;
    d.x += sin(T * 0.7) * 0.03 * uAmp * smoothstep(0.25, 0.5, q.z) * (q.y / max(uH, 0.01));
    d.x += sin(T * 1.3) * 0.05 * uAmp * smoothstep(-0.3, -0.5, q.z);
  }
  if (uGait > 0.5 && uGait < 1.5) {
    float top = uLeg * uH, front = step(0.0, q.z), left = step(0.0, q.x);
    float ph = T + 3.1415927 * mod(front + left, 2.0), k = clamp((top - q.y) / max(top, 0.001), 0.0, 1.0);
    d.z += (top - min(q.y, top)) * tan(uSwing * uAmp * sin(ph));
    d.y += max(0.0, cos(ph)) * 0.18 * top * k;
    d.y += sin(2.0 * T) * 0.01 * uH;
  }
  if (uGait > 1.5 && uGait < 2.5) {
    float hop = max(0.0, sin(T)), push = smoothstep(-0.05, -0.3, q.z) * clamp((0.35 * uH - q.y) / (0.35 * uH), 0.0, 1.0);
    d.y += hop * 0.35 * uH;
    d.z -= push * hop * 0.12;
    d.y += (q.y / max(uH, 0.01)) * 0.06 * uH * cos(T);
  }
  if (uGait > 2.5 && uGait < 3.5) {
    float w = 1.0 - smoothstep(0.0, 0.09, distance(q, uTip));
    d.x += w * sin(uT * 6.2831853 * 45.0) * 0.008 * uAmp;
    d.x += sin(T * 2.0) * 0.015 * uAmp * smoothstep(0.6 * uH, uH, q.y) * (1.0 - w);
  }
  if (uGait > 3.5 && uGait < 4.5) d.x += sin(q.z * 12.0 + T) * 0.035 * uAmp * (0.4 + 0.6 * smoothstep(0.45, -0.2, q.z));
  if (uGait > 4.5) { d.y += sin(q.z * 14.0 - T * 3.0) * 0.02 * uAmp * smoothstep(0.05, 0.25, abs(q.x)); d.y += sin(T) * 0.01; }
  return (uFromBody * vec4(q + d, 1.0)).xyz;
}
`;

function setup(root, o) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), box = new THREE.Box3(), v = new THREE.Vector3();
  const meshes = []; root.traverse(m => { if (m.isMesh && !m.material?.isShadowMaterial) meshes.push(m); });
  meshes.forEach(m => { const toB = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld), p = m.geometry.attributes.position;
    for (let i = 0; i < p.count; i += 7) box.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(toB)); });
  const H = box.max.y - Math.max(0, box.min.y);
  let tip = o.tip ? new THREE.Vector3(...o.tip) : null;
  if (!tip) { tip = new THREE.Vector3(0, -1e9, 0); meshes.forEach(m => { const toB = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld), p = m.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(toB); if (v.z < (box.min.z + box.max.z) / 2 && v.y > tip.y) tip.copy(v); } }); }
  const U = { uT: { value: 0 }, uGait: { value: 0 }, uAmp: { value: 1 }, uLeg: { value: o.legs ?? 0.55 }, uH: { value: H }, uSwing: { value: 0.32 }, uTip: { value: tip } };
  const rigid = [];
  meshes.forEach(m => {
    const toB = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld), mu = { uToBody: { value: toB }, uFromBody: { value: toB.clone().invert() } };
    const patch = mat => { mat = mat.clone(); mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, U, mu);
      sh.vertexShader = VERT + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = animalMotion(transformed);'); };
      mat.customProgramCacheKey = () => 'animalMotion'; return mat; };
    m.material = Array.isArray(m.material) ? m.material.map(patch) : patch(m.material);
  });
  return { U, H, rigid, turnY: root.parts?.turn?.position.y ?? 0 };
}

export function animate(root, t, o = {}) {
  const gait = o.gait || 'idle', st = root.userData.motion || (root.userData.motion = setup(root, o)), f = o.freq ?? FREQ[gait], amp = o.amp ?? 1;
  st.U.uT.value = t * f; st.U.uGait.value = GAIT[gait] ?? 0; st.U.uAmp.value = amp; st.U.uSwing.value = SWING[gait] ?? 0.32;
  const turn = root.parts?.turn;
  if (turn && st.rigid.length) turn.position.y = st.turnY + Math.sin(t * f * 6.2831853) * 0.006 * st.H;
  const top = (o.legs ?? 0.55) * st.H, L = root.scale.x;
  const speed = gait === 'walk' || gait === 'trot' ? 4 * top * Math.tan((SWING[gait]) * amp) * f * L
    : gait === 'hop' ? 0.6 * f * L : gait === 'slither' ? (6.2831853 * f / 12) * L : 0;
  return { speed };
}
