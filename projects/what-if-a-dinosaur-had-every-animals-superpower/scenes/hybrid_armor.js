// Patch's armour, added on top of the skinned T. rex by hybrid(). Our own pattern (not any film creature):
// a double row of tall, backward-raked, curved keratin spikes from the back of the skull over the shoulders, shrinking at the hips
// into one row of low scutes down the tail; flat round scutes on the flanks; a low row of small knobs on top of the snout
// (in front of the eyes, nothing above them); three big hooked claws on each hand.
// armor(m, { age, skin, bones }): every piece is placed on a skinned vertex (world space, pose 0) and attached to that vertex's main bone.
import * as THREE from 'three';

const COL = { /* base, tip */
  normal: ['#3b3833', '#e0d8c4'], blue: ['#123462', '#a6ccf2'], rock: ['#4f4a44', '#a39d94'],
  snow: ['#66635e', '#ffffff'], clear: ['#8ea2ad', '#e4ecef'],
};
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const CLAW = { normal: ['#15100c', '#ebe1c8'] }; /* claws: near-black root to ivory tip */
/* keratin: lengthwise ridges and streaks, a dirty root, a worn smoother tip, small chips; a bump from the same ridges (matte: no gloss) */
const KERATIN = `
float kh(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float kn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(kh(i), kh(i + vec3(1, 0, 0)), f.x), mix(kh(i + vec3(0, 1, 0)), kh(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(kh(i + vec3(0, 0, 1)), kh(i + vec3(1, 0, 1)), f.x), mix(kh(i + vec3(0, 1, 1)), kh(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
varying vec3 vHp; varying float vSeed;
`;
function keratin(mt) {
  mt.onBeforeCompile = sh => {
    sh.vertexShader = 'varying vec3 vHp; varying float vSeed;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHp = position; vSeed = fract(dot(modelMatrix[3].xyz, vec3(12.9898, 78.233, 37.719)) * 43.7);');
    sh.fragmentShader = KERATIN + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float kA = atan(vHp.z, vHp.x), kY = vHp.y, sd = vSeed * 17.0;
      float ridge = 0.5 + 0.5 * sin(kA * 9.0 + kn(vec3(kA * 1.5, kY * 1.5, sd)) * 3.0);
      float streak = kn(vec3(kA * 7.0 + sd, kY * 2.5, 1.0)) * 0.6 + kn(vec3(kA * 22.0, kY * 7.0, sd)) * 0.4; /* streaks run lengthwise */
      float tipW = smoothstep(0.7, 1.0, kY), chip = smoothstep(0.78, 0.86, kn(vec3(kA * 4.0 + sd, kY * 14.0, 5.0))) * (1.0 - tipW);
      float kH = ridge * 0.35 + streak * 0.5 - chip * 0.8;
      diffuseColor.rgb *= (0.9 + 0.12 * ridge * (1.0 - tipW)) * (0.78 + 0.44 * streak) * mix(0.62, 1.0, smoothstep(0.0, 0.3, kY)) * (0.9 + 0.2 * vSeed);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.5 + vec3(0.04, 0.03, 0.02), chip * 0.7);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition), r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1);
        normal = normalize(abs(det) * normal - sign(det) * (dFdx(kH) * r1 + dFdy(kH) * r2) * 0.6); }`);
  };
  mt.customProgramCacheKey = () => 'patchKeratin' + mt.transparent;
  return mt;
}

/* a lathe horn (or a closed ball for domes, centred on y = 0; ConeGeometry lost half its triangles once bent) with its base at y = 0, tip at y = 1, bent toward local -z, coloured base -> tip */
function horn(bend, base, tip, dome = false) {
  const g = dome ? new THREE.SphereGeometry(1, 14, 9) : new THREE.LatheGeometry([...Array(12).keys()].map(i => new THREE.Vector2(Math.max(1e-3, (1 - i / 11) ** 1.15), i / 11)), 14);
  const p = g.attributes.position, c = [], a = new THREE.Color(base), b = new THREE.Color(tip), k = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i); p.setZ(i, p.getZ(i) - bend * y * y);
    k.copy(a).lerp(b, THREE.MathUtils.smoothstep(y, dome ? 0.3 : 0.5, 1) * (dome ? 0.3 : 1)); c.push(k.r, k.g, k.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
}

export function armor(m, { age = 'adult', skin = 'normal', bones = {} } = {}) {
  let sm; m.traverse(o => { if (o.isSkinnedMesh && !sm) sm = o; });
  if (!sm) return m;
  m.updateMatrixWorld(true);
  const pos = sm.geometry.attributes.position, si = sm.geometry.attributes.skinIndex, sw = sm.geometry.attributes.skinWeight, sk = sm.skeleton.bones;
  const verts = [], owner = [];
  for (let i = 0; i < pos.count; i++) {
    verts.push(sm.getVertexPosition(i, V3()).applyMatrix4(sm.matrixWorld));
    let bi = 0, bw = -1; for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (w > bw) { bw = w; bi = si.getComponent(i, j); } }
    owner.push(sk[bi]);
  }
  const zs = verts.map(p => p.z), L = Math.max(...zs) - Math.min(...zs);
  const B = re => Object.values(bones).find(b => re.test(b.name)), W = b => b.getWorldPosition(V3());
  const baby = age === 'hatchling', f = baby ? 1 : String(age) === '1' ? 0.55 : String(age) === '3' ? 0.9 : 1;
  const [cb, ct] = COL[skin] || COL.normal, clear = skin === 'clear';
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, side: THREE.DoubleSide, /* lathe winding faces inward */ ...(clear ? { transparent: true, opacity: 0.35, depthWrite: false } : {}) });
  keratin(mat); const [kb, kt] = CLAW[skin] || [cb, ct];
  const G = { spike: horn(1.1, cb, ct), scute: horn(0.3, cb, ct), claw: horn(3.4, kb, kt), dome: horn(0, cb, ct, true) };
  const pieces = [], follow = []; let vi = -1; /* vertex index of the piece being put */
  /* holder at p, local +y = dir, bending toward 'back'; mesh scaled (r, h, r) inside the unscaled holder (attach() keeps uniform scale only) */
  const put = (geo, p, dir, back, r, h, bone, sink = 0.18) => {
    const y = dir.clone().normalize(), z = back.clone().addScaledVector(y, -back.dot(y)).normalize().negate(), x = V3().crossVectors(y, z);
    const hold = new THREE.Group(); hold.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    hold.position.copy(p).addScaledVector(y, -sink * h);
    const me = new THREE.Mesh(geo, mat); me.scale.set(r, h, r); me.castShadow = !clear; me.receiveShadow = false; /* thin cones self-shadow into a checker pattern */ hold.add(me);
    bone.attach(hold); pieces.push(hold); if (vi >= 0) follow.push({ hold, vi, a: hold.worldToLocal(p.clone()) });
  };

  /* the body line, head -> tail tip, through the bones */
  const chainRe = /Neck|Spine|ROOT|Tail|Head_Top/;
  const names = ['Head_Top', 'Neck_Top', 'Neck_01', 'Spine_Top', 'Spine_04', 'Spine_03', 'Spine_02', 'Spine_01', 'ROOTSHJnt',
    ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `Tail_01_0${i}SHJnt_\\d+_\\d+$`), 'Tail_01_09SHJnt_067_end'];
  const P = names.map(n => B(new RegExp(n))).filter(Boolean).map(W), arc = [0];
  for (let i = 1; i < P.length; i++) arc.push(arc[i - 1] + P[i].distanceTo(P[i - 1]));
  const at = s => { let i = 1; while (i < P.length - 1 && arc[i] < s) i++; const t = (s - arc[i - 1]) / (arc[i] - arc[i - 1] || 1);
    return { c: P[i - 1].clone().lerp(P[i], THREE.MathUtils.clamp(t, 0, 1)), t: P[i].clone().sub(P[i - 1]).normalize() }; };
  const aRoot = arc[names.indexOf('ROOTSHJnt')] ?? arc[arc.length - 1] * 0.45, aEnd = arc[arc.length - 1], aNeck = arc[1], aSh = arc[names.indexOf('Spine_Top')] ?? aNeck;
  /* skin vertex at arc s, on the side 'dir(up, side)'; only vertices ridden by body bones */
  const surf = (s, how, ok = b => chainRe.test(b.name)) => {
    const { c, t } = at(s), up = V3(0, 1, 0).addScaledVector(t, -t.y).normalize(), side = V3().crossVectors(t, up), d = how(up, side).normalize();
    let bi = -1, bs = -Infinity;
    for (let i = 0; i < verts.length; i++) {
      const q = verts[i].clone().sub(c); if (Math.abs(q.dot(t)) > 0.012 * L || q.length() > 0.3 * L || !ok(owner[i])) continue;
      const sc = q.dot(d); if (sc > bs) { bs = sc; bi = i; }
    }
    vi = bi; return bi < 0 ? null : { p: verts[bi], bone: owner[bi], up, side, t, n: d };
  };

  const Hmax = 0.09 * L * f;
  const done = () => { m.parts.armor = pieces; m.parts.armorPins = follow;
  /* blended skin slides against a single bone (up to ~2.7 % of length in idle/walk): after each pose, shift every piece so its anchor sits on its skinned vertex again */
  const p0 = m.pose, sv = V3(), aw = V3();
  m.pose = (...a) => { p0(...a); m.updateMatrixWorld(true);
    for (const f of follow) { sm.getVertexPosition(f.vi, sv).applyMatrix4(sm.matrixWorld); f.hold.localToWorld(aw.copy(f.a)); f.hold.position.add(f.hold.parent.worldToLocal(sv.sub(aw).add(f.hold.parent.getWorldPosition(aw)))); }
    return m; };
  return m; };
  if (baby) {
    /* hatchlings: a single line of tiny soft nubs down the neck and back */
    for (let k = 0; k < 9; k++) { const v = surf(aNeck + (aRoot * 1.2 - aNeck) * k / 8, up => up); if (v) put(G.dome, v.p, v.n, v.t, 0.009 * L, 0.006 * L, v.bone, 0.2); }
    return done();
  }
  /* double row: back of the skull -> hips, staggered, tallest over the shoulders */
  const N = 15;
  for (const s of [1, -1]) for (let k = 0; k < N; k++) {
    const u = (k + (s > 0 ? 0 : 0.5)) / N, a = aNeck * 0.45 + (aRoot * 1.08 - aNeck * 0.45) * u;
    const h = Hmax * (u < 0.3 ? 0.6 + 0.4 * u / 0.3 : u < 0.65 ? 1 : 1 - 0.7 * (u - 0.65) / 0.35);
    const v = surf(a, (up, side) => up.clone().addScaledVector(side, 0.55 * s)); if (!v) continue;
    const dir = v.up.clone().addScaledVector(v.side, 0.3 * s).addScaledVector(v.t, 0.5);
    put(G.spike, v.p, dir, v.t, 0.27 * h, h, v.bone);
  }
  /* paired, smaller spikes along the first two-thirds of the tail, then a single row of low scutes to the tip */
  const NT = 11;
  for (const s of [1, -1]) for (let k = 0; k < NT; k++) {
    const u = (k + (s > 0 ? 0 : 0.5)) / NT, a = aRoot * 1.12 + ((aRoot + (aEnd - aRoot) * 0.66) - aRoot * 1.12) * u, h = Hmax * (0.5 - 0.3 * u);
    const v = surf(a, (up, side) => up.clone().addScaledVector(side, 0.45 * s)); if (!v || v.p.clone().sub(at(a).c).dot(v.up) < 0.02 * L * f) continue; /* only on the upper tail, never on the thigh */
    put(G.spike, v.p, v.up.clone().addScaledVector(v.side, 0.35 * s).addScaledVector(v.t, 0.6), v.t, 0.3 * h, h, v.bone);
  }
  for (let k = 0; k < 6; k++) {
    const u = k / 5, a = aRoot + (aEnd - aRoot) * (0.7 + 0.2 * u), h = Hmax * (0.14 - 0.06 * u);
    const v = surf(a, up => up); if (!v) continue;
    put(G.scute, v.p, v.up.clone().addScaledVector(v.t, 0.5), v.t, 0.6 * h, h, v.bone);
  }
  /* flat round scutes scattered on both flanks, two loose staggered lines from the shoulders to the tail base */
  for (const s of [1, -1]) for (const [row, upw, sz] of [[0, 0.95, 1], [1, 0.5, 0.85], [2, 0.15, 0.7]]) for (let k = 0; k < 13; k++) {
    const a = aSh + (aRoot * 1.45 - aSh) * ((k + 0.5 + row * 0.33 + (s > 0 ? 0 : 0.15)) / 13), r = 0.0085 * L * f * sz * (0.85 + 0.3 * ((k * 7 + row) % 3) / 2);
    const v = surf(a, (up, side) => side.clone().multiplyScalar(s).addScaledVector(up, upw)); if (!v) continue;
    put(G.dome, v.p, v.n, v.t, r, r * 0.4, v.bone, 0.2);
  }
  /* snout knobs: one low line along the top of the snout, from just in front of the eyes toward the nostrils */
  const head = B(/Head_Top/), eL = B(/l_Eyes_01SHJnt_012_017$/), eR = B(/r_Eyes_01SHJnt_013_018$/);
  if (head && eL && eR) {
    const ec = W(eL).lerp(W(eR), 0.5), fwd = ec.clone().sub(W(B(/Neck_Top/) || head)).setY(0).normalize();
    const hv = verts.map((p, i) => i).filter(i => owner[i] === head && verts[i].distanceTo(ec) < 0.25 * L && verts[i].y > ec.y - 0.03 * L);
    const tip = hv.reduce((a, i) => verts[i].dot(fwd) > a.dot(fwd) ? verts[i] : a, ec), span = tip.clone().sub(ec).dot(fwd);
    const sl = tip.clone().sub(ec).normalize(), nz = V3(0, 1, 0).addScaledVector(sl, -sl.y).normalize(); /* snout-top normal */
    for (let k = 0; k < 5; k++) {
      const g = ec.clone().addScaledVector(fwd, span * (0.3 + 0.13 * k));
      let bi = -1; for (const i of hv) { const q = verts[i].clone().sub(g); if (Math.abs(q.dot(fwd)) < 0.06 * span && (bi < 0 || verts[i].y > verts[bi].y)) bi = i; }
      if (bi < 0) continue; const r = 0.008 * L * f * (1 - 0.12 * k);
      vi = bi; put(G.dome, verts[bi], nz, fwd.clone().negate(), r, r * 0.6, head, 0.25);
    }
  }
  /* three big hooked claws on each hand, fanned across the finger tip, hooking down */
  for (const sd of ['l', 'r']) {
    const f1 = B(new RegExp(`${sd}_Finger_01_01`)), f2 = B(new RegExp(`${sd}_Finger_01_02SHJnt_\\d+_\\d+$`)); if (!f1 || !f2) continue;
    vi = -1; const fv = verts.filter((p, i) => /Finger|Wrist/.test(owner[i].name) && owner[i].name.includes(`_${sd}_`));
    const d = W(f2).sub(W(f1)).normalize(), tip = fv.length ? fv.reduce((a, p) => p.dot(d) > a.dot(d) ? p : a) : W(f2);
    let w = V3().crossVectors(d, V3(0, 1, 0)); if (w.lengthSq() < 1e-4) w = V3(1, 0, 0); w.normalize();
    const wide = fv.length ? Math.max(...fv.map(p => Math.abs(p.clone().sub(tip).dot(w)))) : 0.01 * L, len = 0.06 * L * f;
    [-1, 0, 1].forEach(j => {
      const l = len * (j ? 0.85 : 1), p = tip.clone().addScaledVector(w, j * Math.min(wide * 0.5, l * 0.35)).addScaledVector(d, -0.25 * l);
      put(G.claw, p, d.clone().addScaledVector(w, j * 0.25), V3(0, -1, 0), 0.2 * l, l, f2, 0.1);
    });
  }
  return done();
}
