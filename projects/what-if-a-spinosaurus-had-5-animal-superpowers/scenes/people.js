// People and props for the ranch. Every helper returns a Group: feet/wheels on y = 0, facing +z, metres.
//
// PEOPLE (all animated; bones are driven in code, so no clip names are needed):
//   ruby(9 | 14, { torch })  Ruby Haugen. At 9: 1.33 m, child proportions, red plaid shirt, jeans, boots, flashlight arm raised.
//                            At 14: 1.6 m, red top, jeans, boots. Both: auburn hair, red ball cap. torch: true adds a flashlight in her hand.
//   dale()                   Uncle Dale, 1.8 m (cowboy hat, plaid shirt, vest, work trousers, boots).
//   paleo()                  The scientist, 1.8 m (khaki field shirt, field hat, clipboard).
//   p.act(t, mode, o)        mode 'idle' (breathing, weight shift, head looks around) or 'walk'.
//                            o.speed = ground speed in m/s that the stride is timed to (move the Group at that speed so feet do not slide).
//                            o.hold = 'flashlight' | 'none' (Ruby: right arm raised forward; default 'flashlight' at 9, 'none' otherwise).
//   p.pose(t, clip, k)       Old API, still works: clip matching /walk|run/ walks at p.walkSpeed * (k || 1) m/s, anything else idles.
//   p.walkSpeed              default walk speed in m/s: Ruby 9 1.1, Ruby 14 1.25, Dale 1.3, scientist 1.3.
// PROPS:
//   pickup(len = 5.8)        dusty blue full-size pickup (dirt on the lower body and wheels, scratches, badges painted out).
//   stockTrailer(len = 5)    white stock trailer with road grime, mud and rust streaks.
//   trailCam()               camo trail camera strapped to a fence post.
import * as THREE from 'three';
import { creature } from '/project/scenes/models.js';
import { canvasTex } from '/engine/three-kit.js';

const M = (c, r = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; return o; };
const bone = (m, re) => { let b = null; m.traverse(o => { if (!b && o.isBone && re.test(o.name)) b = o; }); return b; };
const TAU = Math.PI * 2, V3 = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
// put obj (built in the wrapper's metres, feet at 0) onto a bone, keeping where it is
function pin(g, b, obj) { g.add(obj); g.updateMatrixWorld(true); b.attach(obj); }
// rotate a bone by angle a about a world axis, on top of its current pose
function turnW(b, axis, a) { if (!b || !a) return; const pw = b.parent.getWorldQuaternion(Q()), w = b.getWorldQuaternion(Q());
  w.premultiply(Q().setFromAxisAngle(axis, a)); b.quaternion.copy(pw.invert().multiply(w)); }

// ---------- surface wear: dust/mud rising from the ground, rust streaks, scratches (shader patch on cloned materials) ----------
const NOISE = `
float gH(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float gN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(gH(i), gH(i + vec3(1,0,0)), f.x), mix(gH(i + vec3(0,1,0)), gH(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(gH(i + vec3(0,0,1)), gH(i + vec3(1,0,1)), f.x), mix(gH(i + vec3(0,1,1)), gH(i + vec3(1,1,1)), f.x), f.y), f.z); }
float gF(vec3 p) { return 0.55 * gN(p) + 0.3 * gN(p * 2.7) + 0.15 * gN(p * 7.3); }
`;
// o: { top: dust height in m, dust: colour, amt: 0..1, rust: 0..1, scratch: 0..1, keep: fn(material) -> skip }
export function grime(root, o = {}) {
  const U = { gTop: { value: o.top ?? 0.5 }, gDust: { value: new THREE.Color(o.dust || '#9c8466') }, gAmt: { value: o.amt ?? 0.7 }, gRust: { value: o.rust ?? 0 }, gScr: { value: o.scratch ?? 0 } };
  root.traverse(x => { if (!x.isMesh || x.userData.noGrime) return;
    const f = m0 => { if (o.keep && o.keep(m0)) return m0; const m = m0.clone(), prev = m0.onBeforeCompile, pk = m0.customProgramCacheKey();
      m.onBeforeCompile = (sh, r) => { prev.call(m0, sh, r); Object.assign(sh.uniforms, U);
        sh.vertexShader = 'varying vec3 vGW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vGW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        sh.fragmentShader = 'varying vec3 vGW;\nuniform float gTop, gAmt, gRust, gScr; uniform vec3 gDust;\n' + (sh.fragmentShader.includes('float gH(') ? '' : NOISE) + sh.fragmentShader
          .replace('#include <color_fragment>', `#include <color_fragment>
  float gn = gF(vGW * 6.0), gh = 1.0 - smoothstep(0.0, gTop, vGW.y + (gn - 0.5) * gTop * 0.5);
  float gd = clamp(gh * gAmt * (0.45 + 0.8 * gn), 0.0, 0.92);
  float gs = gScr * step(0.93, gN(vec3(vGW.x * 2.0, vGW.y * 90.0, vGW.z * 2.0))) * step(0.6, gN(vGW * 3.0));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.76, 0.72), gs * 0.6);
  float gr = gRust * smoothstep(0.62, 0.85, gN(vec3(vGW.x * 9.0, vGW.y * 0.8, vGW.z * 9.0))) * (0.4 + 0.6 * gN(vGW * 23.0));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.22, 0.1), gr * 0.75);
  diffuseColor.rgb = mix(diffuseColor.rgb, gDust * (0.8 + 0.35 * gN(vGW * 40.0)), gd);`)
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = mix(roughnessFactor, 1.0, gd);'); };
      m.customProgramCacheKey = () => pk + 'grime1'; return m; };
    x.material = Array.isArray(x.material) ? x.material.map(f) : f(x.material); });
  return root;
}

// ---------- procedural animation shared by all people ----------
// R: bones { hips, sp0, sp1, sp2, neck, head, thigh:[L,R], knee:[L,R], foot:[L,R], arm:[L,R], fore:[L,R] }
function animator(g, m, R, h, o = {}) {
  const k = h / 1.8, rest = [], all = Object.values(R).flat().filter(Boolean);
  const save = () => { rest.length = 0; all.forEach(b => rest.push([b, b.quaternion.clone(), b.position.clone()])); };
  const reset = o.reset || (() => rest.forEach(([b, q, p]) => { b.quaternion.copy(q); b.position.copy(p); }));
  const side = V3(), up = V3(), fwd = V3();
  const axes = () => { const q = g.getWorldQuaternion(Q()); side.set(1, 0, 0).applyQuaternion(q); up.set(0, 1, 0).applyQuaternion(q); fwd.set(0, 0, 1).applyQuaternion(q); };
  const lift = (b, dy, dx = 0) => { if (!b) return; const s = b.parent.getWorldScale(V3()), d = up.clone().multiplyScalar(dy).addScaledVector(side, dx);
    b.position.add(d.applyQuaternion(b.parent.getWorldQuaternion(Q()).invert()).divide(s)); };
  const arms = (hold, t, swing) => { for (const i of [0, 1]) { const raise = hold === 'flashlight' && i === 1;
      if (raise) { turnW(R.arm[1], side, -1.15); turnW(R.arm[1], up, 0.25); turnW(R.fore[1], side, -0.35); }
      else { turnW(R.arm[i], side, (i ? -1 : 1) * swing); turnW(R.fore[i], side, -0.18 - 0.1 * Math.abs(swing)); } } };
  const idle = (t, hold) => { const br = Math.sin(TAU * t / 3.6), w = Math.sin(TAU * t / 6.5 + 0.7);
    if (!o.clipIdle) { lift(R.hips, 0, 0.018 * k * w); turnW(R.hips, fwd, 0.03 * w); turnW(R.sp0, fwd, -0.045 * w);
      for (const i of [0, 1]) turnW(R.thigh[i], fwd, -0.03 * w); turnW(R.knee[w > 0 ? 1 : 0], side, 0.07 * Math.abs(w));
      turnW(R.sp2, side, -0.02 * br); }
    turnW(R.neck, up, 0.1 * Math.sin(TAU * t / 7.3 + 1)); turnW(R.head, up, 0.08 * Math.sin(TAU * t / 5.1)); turnW(R.head, side, 0.035 * Math.sin(TAU * t / 4.3 + 2));
    arms(hold, t, o.clipIdle ? 0 : 0.03 * br); };
  const walk = (t, hold, v) => { const stride = 1.45 * k, p = TAU * t * v / stride, s = Math.sin(p), c = Math.cos(p);
    lift(R.hips, 0.022 * k * Math.cos(2 * p)); turnW(R.hips, up, 0.09 * s); turnW(R.sp0, up, -0.12 * s); turnW(R.sp0, side, 0.06);
    for (const i of [0, 1]) { const sg = i ? -1 : 1, th = -0.42 * sg * s, kn = 0.08 + 0.75 * Math.max(0, sg * c) ** 1.5;
      turnW(R.thigh[i], side, th); turnW(R.knee[i], side, kn); turnW(R.foot[i], side, -(th + kn) * 0.75 + 0.15 * Math.max(0, -sg * c)); }
    turnW(R.head, side, -0.04); arms(hold, t, 0.38 * s); };
  g.walkSpeed = o.speed || 1.3;
  g.act = (t, mode = 'idle', a = {}) => { const hold = a.hold || g.hold || 'none';
    if (mode === 'walk' || mode === 'run') { reset(true); axes(); walk(t, hold, a.speed || g.walkSpeed); }
    else { reset(false, t); axes(); idle(t, hold); }
    o.after && o.after(); return g; };
  g.pose = (t, clip, sp) => g.act(t, clip && /walk|run/i.test(clip) ? 'walk' : 'idle', { speed: g.walkSpeed * (sp || 1) });
  g.parts = { model: m, bones: R };
  return { save };
}
const rigBones = (m, n) => { const B = re => bone(m, re), LR = (l, r) => [B(l), B(r)];
  return { hips: B(n.hips), sp0: B(n.sp0), sp1: B(n.sp1), sp2: B(n.sp2), neck: B(n.neck), head: B(n.head),
    thigh: LR(...n.thigh), knee: LR(...n.knee), foot: LR(...n.foot), arm: LR(...n.arm), fore: LR(...n.fore) }; };
const MIXAMO = p => ({ hips: new RegExp(`^${p}Hips_`), sp0: new RegExp(`^${p}Spine_`), sp1: new RegExp(`^${p}Spine1_`), sp2: new RegExp(`^${p}Spine2_`), neck: new RegExp(`^${p}Neck_`), head: new RegExp(`^${p}Head_`),
  thigh: [new RegExp(`^${p}LeftUpLeg_`), new RegExp(`^${p}RightUpLeg_`)], knee: [new RegExp(`^${p}LeftLeg_`), new RegExp(`^${p}RightLeg_`)], foot: [new RegExp(`^${p}LeftFoot_`), new RegExp(`^${p}RightFoot_`)],
  arm: [new RegExp(`^${p}LeftArm_`), new RegExp(`^${p}RightArm_`)], fore: [new RegExp(`^${p}LeftForeArm_`), new RegExp(`^${p}RightForeArm_`)] });

// ---------- Ruby: jeans, boots and (at 9) a red plaid shirt painted over the model's own texture in bind space ----------
function rubyClothes(body, kid) {
  body.geometry.computeBoundingBox(); const bb = body.geometry.boundingBox, ax = bb.max.y - bb.min.y > bb.max.z - bb.min.z ? 'y' : 'z';
  const U = { rMin: { value: bb.min[ax] }, rH: { value: bb.max[ax] - bb.min[ax] }, rKid: { value: kid ? 1 : 0 } };
  const m = body.material.clone();
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying float vRF; uniform float rMin, rH;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n  vRF = (position.${ax} - rMin) / rH;`);
    sh.fragmentShader = 'varying float vRF; uniform float rKid;\n' + NOISE + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  vec3 rc = diffuseColor.rgb; float rl = dot(rc, vec3(0.3, 0.59, 0.11)), rs = max(rc.r, max(rc.g, rc.b)) - min(rc.r, min(rc.g, rc.b));
  vec2 ru = vMapUv;
  if (rl < 0.09 && vRF < 0.075) diffuseColor.rgb = vec3(0.24, 0.15, 0.09) * (0.8 + 0.4 * gN(vec3(ru * 300.0, 1.0))) + vec3(0.12, 0.1, 0.07) * smoothstep(0.03, 0.0, vRF) ;
  else if (rl < 0.09 && vRF < 0.52) { float wv = gN(vec3(ru.x * 900.0, ru.y * 120.0, 0.0)); diffuseColor.rgb = vec3(0.11, 0.17, 0.29) * (0.78 + 0.35 * wv) + 0.05 * gN(vec3(ru * 40.0, 3.0)); }
  else if (rKid > 0.5 && vRF > 0.45 && vRF < 0.84 && ((rc.r > rc.g * 1.7 && rc.r > 0.2) || (rl > 0.45 && rs < 0.3 && vRF > 0.58))) {
    vec2 pp = fract(ru * 55.0); float a = step(0.55, pp.x), b = step(0.55, pp.y), ln = step(0.93, pp.x) + step(0.93, pp.y);
    diffuseColor.rgb = mix(vec3(0.62, 0.08, 0.06), vec3(0.16, 0.05, 0.05), clamp((a + b) * 0.42, 0.0, 0.84)) + vec3(0.25, 0.2, 0.15) * clamp(ln, 0.0, 1.0) * 0.5; }
  else if (rKid < 0.5 && rl > 0.45 && rs < 0.3 && vRF > 0.58 && vRF < 0.84) diffuseColor.rgb = vec3(0.85, 0.22, 0.16);`); };
  m.customProgramCacheKey = () => 'ruby-clothes-' + ax; body.material = m;
}

export function ruby(age = 9, opt = {}) {
  const teen = age >= 14, m = creature('rubyteen', { length: 1.6, ground: true }), B = re => bone(m, re), g = new THREE.Group(); g.add(m);
  const R = rigBones(m, MIXAMO('')), head = R.head, chest = R.sp2, spine = R.sp1;
  const up = [R.neck], cl = [B(/^LeftShoulder/), B(/^RightShoulder/)], fr = 0.82, hs = 1.3;
  // at 9: bigger head, shorter chest (undone on the neck), narrower shoulders, shorter legs; shins and feet inherit the thigh scale
  const kid = () => { if (teen) return; head.scale.setScalar(hs); chest.scale.set(1, fr, 1); up.forEach(b => b.scale.set(1, 1 / fr, 1)); cl.forEach(b => b.scale.set(0.86, 0.86 / fr, 0.86));
    R.thigh[0].scale.setScalar(0.86); R.thigh[1].scale.setScalar(0.86); spine.scale.setScalar(0.94); };
  m.pose(0); kid(); m.updateMatrixWorld(true);
  m.traverse(o => { if (!o.isMesh) return;
    if (/^Object_(27|33)$/.test(o.name)) o.visible = false;
    if (o.name === 'Object_36') { o.material = o.material.clone(); o.material.color.multiply(new THREE.Color('#c46a4a')); } });
  // eye shells (27, 33) render opaque in our loader, so hidden; 36 = hair, tinted auburn; 34 = body
  rubyClothes(m.getObjectByName('Object_34'), !teen);
  let f = 1; if (!teen) {
    const b0 = new THREE.Box3().setFromObject(m, true); f = 1.33 / (b0.max.y - b0.min.y); m.scale.multiplyScalar(f); m.updateMatrixWorld(true);
    const b1 = new THREE.Box3().setFromObject(m, true); m.position.y -= b1.min.y; m.updateMatrixWorld(true); }
  const hb = new THREE.Box3().setFromObject(m.getObjectByName('Object_36'), true), hp = head.getWorldPosition(V3());
  const ck = 0.205 / 0.21 * f * (teen ? 1 : hs), red = M('#b3221c', 0.9), cap = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 10, 0, TAU, 0, Math.PI / 2), red); dome.scale.set(1, 0.78, 1.1);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.008, 20, 1, false, -Math.PI / 2, Math.PI), red); brim.position.set(0, 0.006, 0.1); brim.scale.set(0.95, 1, 1.05);
  const button = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 6), red); button.position.y = 0.08;
  [dome, brim, button].forEach(o => o.castShadow = true); cap.add(dome, brim, button);
  cap.scale.setScalar(ck); cap.rotation.x = -0.12; cap.position.set(hp.x, hb.max.y - 0.078 * ck, hp.z); pin(g, head, cap);
  if (opt.torch) { const tg = new THREE.Group(), tb = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.017, 0.19, 12), M('#2b2b2b', 0.5));
    tb.rotation.x = Math.PI / 2; tg.add(tb, new THREE.Mesh(new THREE.CircleGeometry(0.019, 14), new THREE.MeshBasicMaterial({ color: '#fff4d8' })));
    tg.children[1].position.z = 0.096; g.userData.torch = tg; }
  // the file's own idle clip drives idle; walk starts from its first frame. kid() re-applies the proportions after every clip update.
  const reset = (walking, t) => { m.pose(walking ? 0 : t); kid(); };
  animator(g, m, R, teen ? 1.6 : 1.33, { clipIdle: true, reset, speed: teen ? 1.25 : 1.1 });
  g.hold = opt.hold || (teen ? 'none' : 'flashlight');
  if (g.userData.torch) { g.act(0); g.updateMatrixWorld(true); const hand = B(/^RightHand_/), hw = hand.getWorldPosition(V3());
    const tg = g.userData.torch; g.add(tg); tg.position.copy(g.worldToLocal(hw.clone())).add(new THREE.Vector3(0, -0.02, 0.06)); tg.rotation.x = 0.35; hand.attach(tg); }
  grime(g, { top: 0.2 * (teen ? 1.2 : 1), amt: 0.35, dust: '#8f7656', keep: x => x === red });
  g.act(0); return g;
}

// ---------- Uncle Dale: the file is a T-pose with no clips; arms lowered to a relaxed stand, then all motion is procedural ----------
export function dale(h = 1.8) {
  const m = creature('dale', { length: h, ground: true }), g = new THREE.Group(); g.add(m); m.updateMatrixWorld(true);
  const R = rigBones(m, MIXAMO('mixamorig:?')), Z = new THREE.Vector3(0, 0, 1);
  turnW(R.arm[0], Z, -1.25); turnW(R.arm[1], Z, 1.25); m.updateMatrixWorld(true);
  const A = animator(g, m, R, h, { speed: 1.3 }); A.save();
  grime(g, { top: 0.4, amt: 0.75, dust: '#93795a' }); g.act(0); return g;
}

// ---------- The scientist: field paleontologist in a khaki field shirt, canvas field hat and a clipboard ----------
export function paleo(h = 1.8) {
  const m = creature('paleo', { length: h, ground: true }), g = new THREE.Group(), k = h / 1.8; g.add(m); m.updateMatrixWorld(true);
  const R = rigBones(m, { hips: /^CC_Base_Hip_/, sp0: /^CC_Base_Waist_/, sp1: /^CC_Base_Spine01_/, sp2: /^CC_Base_Spine02_/, neck: /^CC_Base_NeckTwist01_/, head: /^CC_Base_Head_/,
    thigh: [/^CC_Base_L_Thigh_/, /^CC_Base_R_Thigh_/], knee: [/^CC_Base_L_Calf_/, /^CC_Base_R_Calf_/], foot: [/^CC_Base_L_Foot_/, /^CC_Base_R_Foot_/],
    arm: [/^CC_Base_L_Upperarm_/, /^CC_Base_R_Upperarm_/], fore: [/^CC_Base_L_Forearm_/, /^CC_Base_R_Forearm_/] });
  const hd = R.head, hand = bone(m, /R_Hand_/), tan = M('#c2ab7c');
  const shirt = m.getObjectByName('Object_37'); shirt.material = shirt.material.clone(); shirt.material.color.set('#b3ad86');
  const hw = hd.getWorldPosition(V3()), hat = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.01, 24), tan), crown = new THREE.Mesh(new THREE.SphereGeometry(0.112, 24, 10, 0, TAU, 0, Math.PI / 2), tan), band = new THREE.Mesh(new THREE.CylinderGeometry(0.113, 0.113, 0.02, 24, 1, true), M('#5a4630'));
  crown.scale.set(1, 0.95, 1.12); band.position.y = 0.012; band.scale.z = 1.12; hat.add(crown, rim, band); hat.children.forEach(o => o.castShadow = true); hat.scale.setScalar(k); hat.position.set(hw.x, h - 0.075 * k, hw.z + 0.005 * k); pin(g, hd, hat);
  const rw = hand.getWorldPosition(V3()), board = new THREE.Group();
  board.add(box(0.22, 0.3, 0.012, M('#7a5532')), box(0.19, 0.25, 0.004, M('#f2efe6', 0.95), 0, -0.01, 0.008), box(0.06, 0.02, 0.016, M('#9a9a9a', 0.5), 0, 0.15, 0.004));
  board.scale.setScalar(k); board.rotation.y = -Math.PI / 2 + 0.3; board.position.set(rw.x + 0.03 * k, rw.y - 0.1 * k, rw.z + 0.03 * k); pin(g, hand, board);
  const A = animator(g, m, R, h, { speed: 1.3 }); A.save();
  grime(g, { top: 0.3, amt: 0.7, dust: '#9a8262', keep: x => [tan].includes(x) }); g.act(0); return g;
}

// ---------- Trail camera: camo box (0.15 m) strapped to a weathered fence post ----------
let TC = null;
function trailTex() { if (TC) return TC;
  const wood = canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#7b6248'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { c.strokeStyle = `rgba(${40 + (i * 37) % 60},${30 + (i * 23) % 40},${20 + (i * 13) % 30},${0.25 + (i % 5) * 0.08})`; c.lineWidth = 1 + (i % 3); const x = (i * 53) % w; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 6, h * 0.3, x - 5, h * 0.7, x + 3, h); c.stroke(); }
    c.fillStyle = 'rgba(70,55,35,.55)'; c.fillRect(0, h * 0.86, w, h * 0.14); });
  const camo = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#5d5a3c'; c.fillRect(0, 0, w, h); const cols = ['#3f4a2c', '#2e2a1e', '#7a6f4b', '#4d5233'];
    for (let i = 0; i < 40; i++) { c.fillStyle = cols[i % 4]; c.beginPath(); c.ellipse((i * 47) % w, (i * 29) % h, 6 + (i % 7) * 3, 4 + (i % 5) * 2, i, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(140,120,90,.35)'; for (let i = 0; i < 300; i++) c.fillRect((i * 97) % w, (i * 61) % h, 1, 1); });
  return TC = { wood, camo };
}
export function trailCam() {
  const t = trailTex(), g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ map: t.wood, roughness: 1 }), camo = new THREE.MeshStandardMaterial({ map: t.camo, roughness: 0.9 }), dark = M('#1d1f1c', 0.6);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 1.0, 14), wood); post.position.y = 0.5; post.castShadow = true; g.add(post);
  const cut = new THREE.Mesh(new THREE.CircleGeometry(0.05, 14), M('#a08566', 1)); cut.rotation.x = -Math.PI / 2; cut.position.y = 1.0005; g.add(cut);
  const c = new THREE.Group(); c.position.set(0, 0.8, 0.09); g.add(c);
  c.add(box(0.11, 0.15, 0.07, camo), box(0.115, 0.012, 0.075, M('#2f3022', 0.8), 0, 0.077, 0));
  c.add(box(0.07, 0.04, 0.006, dark, 0, 0.045, 0.037));
  for (let i = 0; i < 12; i++) { const led = new THREE.Mesh(new THREE.CircleGeometry(0.0035, 8), M('#5a1712', 0.4)); led.position.set(-0.027 + (i % 6) * 0.011, 0.038 + Math.floor(i / 6) * 0.014, 0.0405); c.add(led); }
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.012, 20), dark); lens.rotation.x = Math.PI / 2; lens.position.set(0, -0.005, 0.04); c.add(lens);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.012, 20), M('#2b3a48', 0.2)); glass.position.set(0, -0.005, 0.0465); c.add(glass);
  c.add(box(0.02, 0.012, 0.006, M('#c9302c', 0.5), 0.03, -0.05, 0.037), box(0.012, 0.03, 0.01, M('#2a2a26', 0.7), 0.058, -0.02, 0));
  g.add(box(0.125, 0.025, 0.125, M('#2a2a26', 0.9), 0, 0.8, 0.035));
  return grime(g, { top: 0.35, amt: 0.8, dust: '#6e5a40', rust: 0.25 });
}

// ---------- The pickup: single-sided faces (the file's inner grey shell shows through double-sided paint), badges painted out, dust ----------
export function pickup(len = 5.8) {
  const t = creature('pickup', { length: len, ground: true });
  const badge = c => (c.r < 0.02 && c.g < 0.02 && (Math.abs(c.b - 0.5) < 0.03 || Math.abs(c.b - 0.8) < 0.03)) || (c.r > 0.99 && c.g > 0.97 && c.g < 0.99) || (c.r < 0.02 && Math.abs(c.g - 0.7) < 0.03 && c.b < 0.02);
  t.traverse(o => { if (o.isMesh) { const f = m => { m = m.clone(); m.side = THREE.FrontSide; if (badge(m.color)) { m.color.set('#2e3033'); m.map = null; } return m; }; o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material); } });
  return grime(t, { top: 0.95, amt: 0.85, dust: '#a48a68', scratch: 0.6 });
}
// ---------- The stock trailer with road grime, mud and rust streaks ----------
export function stockTrailer(len = 5) {
  return grime(creature('stocktrailer', { length: len, ground: true }), { top: 0.9, amt: 0.8, dust: '#8d7558', rust: 0.55, scratch: 0.3 });
}
