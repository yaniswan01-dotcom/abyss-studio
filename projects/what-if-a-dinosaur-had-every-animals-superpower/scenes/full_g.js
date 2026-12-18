// Section 11 (g085–g098, 475.2–541.1 s): grown at 10, the bite, January −30, heat vision of the calves, old Cinder creeps in,
// snow-on-rock camouflage, the open jaws, Cinder backs off, the bison steps aside, the final score.
// Beat times inside each shot come from timeline/words.json (t = seconds since the shot start).
import * as THREE from 'three';
import { registerShot, E, ease, prog, clamp, lerp, text, rng, rr } from '/engine/core.js';
import { canvasTex, getRenderer } from '/engine/three-kit.js';
import { nameTag, ageTag, stampBox } from '/engine/hud2d.js';
import { creature } from '/project/scenes/models.js';
import { hybrid } from '/project/scenes/hybrid.js';
import { montana, boulder, ledge } from '/project/scenes/montana.js';
import { V, cam, scr, mesh } from '/project/scenes/sets.js';
import { animate } from '/project/scenes/animal_motion.js';
import { cleanPickup, power, caption, blendPose, away, world, sway, clearArea, noiseTex, fade, M, meshes } from '/project/scenes/full_b.js';
import { heatSetup, thermal, heatFrame, flash, tag, lead, card, cinder, inPlace, turnW, bone } from '/project/scenes/full_d.js';

const PI = Math.PI, ORANGE = '#f2a33a', GREEN = '#5fd16a';
const shot = (id, def) => registerShot(id, { kind: '3d', ...def });
const P3 = (s, o) => scr(s, ...o.getWorldPosition(V()).toArray());
function setOpacity(list, k) { list.forEach(o => [].concat(o.material).forEach(m => { m.transparent = k < 1; m.opacity = k; m.depthWrite = k >= 1; })); }

// ---------- old Cinder: grey muzzle and face (weights of the head/jaw/lip bones, per vertex), burned ear from cinder() ----------
function oldCinder() {
  const c = cinder(2.2);
  c.traverse(o => { if (!o.isSkinnedMesh) return; const g = o.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, bones = o.skeleton.bones;
    const w = bones.map(b => /lips|jaw|tongue|whisk/i.test(b.name) ? 1 : /head|eye/i.test(b.name) ? 0.55 : /neck_bn_skn_05/i.test(b.name) ? 0.2 : 0);
    if (!g.attributes.aGrey) { const a = new Float32Array(si.count); for (let k = 0; k < si.count; k++) a[k] = Math.min(1, w[si.getX(k)] * sw.getX(k) + w[si.getY(k)] * sw.getY(k) + w[si.getZ(k)] * sw.getZ(k) + w[si.getW(k)] * sw.getW(k)); g.setAttribute('aGrey', new THREE.BufferAttribute(a, 1)); }
    o.material = [].concat(o.material).map(m0 => { const m = m0.clone(); m.onBeforeCompile = sh => {
      sh.vertexShader = 'attribute float aGrey; varying float vGrey; varying vec3 vBP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGrey = aGrey; vBP = position;');
      sh.fragmentShader = 'varying float vGrey; varying vec3 vBP;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        float n = fract(sin(dot(floor(vBP * 900.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.6, 0.57) * (0.8 + 0.4 * n), clamp(vGrey * 0.85, 0.0, 1.0));`); };
      m.customProgramCacheKey = () => 'oldCinder'; return m; }); if (o.material.length === 1) o.material = o.material[0]; });
  return c;
}

// ---------- January night (or the morning after) on the snow: away frame near the ridge, Patch at the origin facing the ridge (-z) ----------
const CALVES = [[-5, 12, 0.4], [-1.5, 15, 2.5], [3, 13, -0.7], [6.5, 17, 1.9], [0.5, 19.5, 0.2]];
function winter(T, { look = 'night', patch = true } = {}) {
  const s = world(T, look), sc = s.stage.scene; clearArea(s, -20, 38, 26, 32); away(s, -20, 30, PI); /* facing south: open snow ahead, the butte off to the right */
  const night = look === 'night', snowT = noiseTex(512, 512, '#e8eef8', [['150,165,195', 0.35], ['255,255,255', 0.5], ['200,210,230', 0.4]], 8, [60, 60]);
  const snow = s.stage.add(mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ map: snowT, color: night ? '#7f8fae' : '#ffffff', roughness: 0.85, metalness: 0, emissive: night ? '#1a2438' : '#000000', polygonOffset: true, polygonOffsetFactor: -4 }), 0, 0.02, 0, false));
  snow.rotation.x = -PI / 2; snow.receiveShadow = true;
  if (night) { sc.background = new THREE.Color('#04070f'); sc.fog.color.set('#0a1222'); sc.fog.near = 25; sc.fog.far = 260; s.stage.hemi.intensity = 0.9; s.stage.hemi.color.set('#6f86b8');
    const R = rng(3), pos = []; for (let k = 0; k < 2400; k++) { const v = V(R() * 2 - 1, R() * 0.9 + 0.05, R() * 2 - 1).normalize().multiplyScalar(420); pos.push(v.x, v.y, v.z); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); s.stage.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#dfe8ff', size: 2, sizeAttenuation: false, fog: false })));
    const moon = new THREE.DirectionalLight('#a8c0ff', 1.2); moon.position.set(...s.at([30, 60, 40])); moon.target.position.set(...s.at([0, 0, 0])); s.stage.add(moon, moon.target); }
  else { sc.background = new THREE.Color('#c9d6e6'); sc.fog.color.set('#dce4ee'); }
  /* snowy rocks: boulders and ledges with a white cap (a second, slightly bigger copy, white, clipped by its own shape) */
  const capM = new THREE.MeshStandardMaterial({ color: night ? '#a9b8d6' : '#f4f7fb', roughness: 0.9 });
  const rock = (r, x, z, seed) => { const b = s.add(boulder(r, { seed, look })); b.position.set(x, 0, z); const c = boulder(r * 1.02, { seed, look }); c.material = capM; c.scale.y = 0.45; c.position.set(x, r * 0.42, z); c.rotation.y = b.rotation.y; s.add(c); return b; };
  [[2.2, -4.5, -1.5, 3], [2.8, 5, 0.5, 4], [1.6, -3.5, 4, 5], [1.3, 3.2, -6.5, 6], [3.5, -7, -9, 7], [2.4, 8, -11, 8], [1.2, -1.5, -14, 9], [4, 4, -24, 10], [5, -6, -26, 11]].forEach(([r, x, z, seed]) => rock(r, x, z, seed));
  [[-2, -27, 12, 3.2, 4, 2], [9, -29, 10, 4.2, 4, 3]].forEach(([x, z, w, h, d, k]) => { const l = s.add(ledge(w, h, d, { seed: k, look })); l.position.set(x, 0, z); const cp = s.add(mesh(new THREE.BoxGeometry(w * 0.9, 0.25, d * 0.85), capM, x, h + 0.1, z)); });
  /* frost in the air: sparkles that twinkle */
  const R = rng(9), fp = []; for (let k = 0; k < 700; k++) fp.push((R() - 0.5) * 40, R() * 8, (R() - 0.5) * 40);
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); s.frost = s.add(new THREE.Points(fg, new THREE.PointsMaterial({ color: '#ffffff', size: 0.03, transparent: true, opacity: 0.5, depthWrite: false })));
  s.calves = CALVES.map(([x, z, y], j) => { const m = s.add(creature('calf', { length: 1.5, ground: true })); m.position.set(x, 0, z); m.rotation.y = y; m.clip = j % 2 ? 'Idle_02_Chew' : 'Idle_01'; m.ph = j * 1.7; return m; });
  if (patch) { s.p = s.add(hybrid({ age: 'adult' })); s.ps = s.add(hybrid({ age: 'adult', skin: 'snow' })); [s.p, s.ps].forEach(m => { m.rotation.y = PI; }); s.ps.scale.multiplyScalar(1.003); s.psm = meshes(s.ps); setOpacity(s.psm, 0); s.ps.visible = false; }
  /* breath: soft white puffs from Patch's mouth every 2.6 s */
  const pt = canvasTex(64, 64, (c, w) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  s.puffs = [0, 1, 2].map(() => s.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: pt, transparent: true, depthWrite: false, opacity: 0 }))));
  return s;
}
function winterTick(s, t, { skin = 0, clip = 'loopIdle_', sp } = {}) {
  s.calves.forEach(m => m.pose(t + m.ph, m.clip)); s.frost.material.opacity = 0.35 + 0.2 * Math.sin(t * 3); s.frost.position.y = -0.1 * (t % 10);
  if (!s.p) return; s.p.pose(t, clip, sp); s.ps.pose(t, clip, sp); s.ps.visible = skin > 0; setOpacity(s.psm, skin); s.p.visible = skin < 1;
  /* breath from the head: the puff grows and drifts up and forward, then fades */
  const P = s.p.visible ? s.p : s.ps; P.updateMatrixWorld(true); const h = P.parts.head.getWorldPosition(V()), f = V(Math.sin(P.rotation.y + s.G.rotation.y), 0, Math.cos(P.rotation.y + s.G.rotation.y));
  s.G.updateMatrixWorld(true); const inv = s.G.matrixWorld.clone().invert();
  s.puffs.forEach((p, j) => { const u = ((t + j * 0.87) % 2.6) / 1.6; p.visible = u < 1; const w = h.clone().addScaledVector(f, 0.9 + 1.2 * u).add(V(0, -0.2 + 0.6 * u, 0)).applyMatrix4(inv);
    p.position.copy(w); p.scale.setScalar(0.4 + 1.6 * u); p.material.opacity = 0.5 * Math.sin(PI * Math.min(1, u)); });
}
const CV = 0.9;
/* Cinder creeping: the walk clip slowed down, body held low */
function creep(c, t, z0, { sp = 0.6, x = 0.4, stop = 99 } = {}) { const w = Math.min(t, stop); c.position.set(x, 0, z0 + CV * sp * w); c.rotation.y = 0;
  if (t < stop) c.pose(t * sp, 'Walk'); else blendPose(c, t, 'Walk', 'Idle', ease.inOut(prog(t, stop, stop + 0.4)), sp, 1); inPlace(c); c.position.y = -0.12 + (c.idleDy || 0) * ease.inOut(prog(t, stop, stop + 0.4)); }
function idleLift(s) { const c = s.c; c.pose(0, 'Idle'); s.stage.scene.updateMatrixWorld(true); const y0 = c.position.y; c.idleDy = -(new THREE.Box3().setFromObject(c, true).min.y - s.G.position.y - y0); }

// ======================= g085 475.21–479.93 "At 10, you're grown. Two pickups long, heavier than three." =======================
shot('g085', {
  init(T) { const s = world(T, 'day'); s.p = s.add(hybrid({ age: 'adult' })); s.p.position.set(0, 0, -2.2); s.p.rotation.y = PI / 2;
    s.t = [-2.95, 2.95].map(x => { const k = s.add(cleanPickup()); k.position.set(x, 0, 4); k.rotation.y = PI / 2; return k; }); return s; },
  draw(s, t, i) { sway(i.globalT); s.p.pose(t + 0.5, 'loopIdle_'); cam(s, t, i, [3, 2.6, 30], [0, 2.4, 0], { push: 0.1, side: 3, fov: 38 }); },
  overlay(g, t, i, s) {
    ageTag(g, t, { age: 'AGE 10', size: '≈ 12 m long · grown', fill: 1, at: 0.15 });
    const k = fade(t, 1.9, 9, 0.4); if (k > 0) { const br = (y3, z, yo, col) => { const [x0, y0] = scr(s, -6, y3, z), [x1] = scr(s, 6, y3, z), y = y0 + yo, w = (x1 - x0) * ease.out(prog(t, 1.9, 2.6));
      g.save(); g.globalAlpha *= k; g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y - 14); g.lineTo(x0, y); g.lineTo(x0 + w, y); if (w >= x1 - x0 - 1) g.lineTo(x1, y - 14); g.stroke(); g.restore(); };
      br(5.6, -2.2, 0, '#ffffff'); br(0.0, 4, 22, ORANGE); }
    power(g, t, '', 'TWO PICKUPS LONG', { at: 2.0, out: 3.35, y: 230, bigSize: 70 }); power(g, t, '', 'HEAVIER THAN THREE', { at: 3.5, y: 230, bigSize: 70 });
  },
});
// ======================= g086 479.93–484.79 "Your bite now lands somewhere between 35 and 57,000 newtons." (35 at 1.9, 57,000 at 2.8) =======================
shot('g086', {
  init(T) { const s = world(T, 'day'); s.p = s.add(hybrid({ age: 'adult' })); s.p.rotation.y = -0.5; return s; },
  draw(s, t, i) { sway(i.globalT); s.p.pose(t * 0.6, 'loopAttackJaw'); s.p.updateMatrixWorld(true); const h = s.p.parts.head.getWorldPosition(V());
    cam(s, t, i, [h.x + 4.5, h.y + 0.2, h.z + 6.5], [h.x, h.y - 0.4, h.z], { push: 0.2, side: 1.2, fov: 40 }); },
  overlay(g, t) { card(g, t, 'BITE FORCE', '35,000 – 57,000 N', { at: 1.6, bigSize: 76, w: 900 }); },
});
// ======================= g087 484.79–488.85 "That's like balancing a pickup and a half on one back tooth." =======================
/* not to scale: a giant back tooth carrying a plank with one pickup and half of another */
shot('g087', {
  init(T) {
    getRenderer().localClippingEnabled = true;
    const st = T.stage({ sky: ['#1c2836', '#070b10'], fog: [30, 90], fogColor: '#070b10', keyColor: '#fff1dc', keyIntensity: 2.4, keyPos: [6, 14, 10], ambient: 1.0, shadowSize: 12, bloom: 0.2 });
    const s = { stage: st, add: st.add };
    s.add(mesh(new THREE.PlaneGeometry(80, 80), M('#141b24', { roughness: 0.4, metalness: 0.3 }), 0, 0, 0, false)).rotation.x = -PI / 2;
    /* gum + tooth: a curved, serrated cone */
    const tg = new THREE.LatheGeometry(Array.from({ length: 16 }, (_, k) => new THREE.Vector2(0.9 * Math.pow(1 - k / 15, 0.8) + 0.02, 3.2 * k / 15)), 40); const p = tg.attributes.position;
    for (let k = 0; k < p.count; k++) { const y = p.getY(k); p.setX(k, p.getX(k) + 0.25 * (y / 3.2) ** 2); p.setZ(k, p.getZ(k) * 0.72); } tg.computeVertexNormals();
    s.tooth = s.add(mesh(tg, M('#efe6cf', { roughness: 0.35 }), 0, 0.5, 0)); s.tooth.receiveShadow = false;
    const fill = new THREE.DirectionalLight('#cfe0ff', 1.6); fill.position.set(-4, 3, 12); s.add(fill);
    s.add(mesh(new THREE.SphereGeometry(1.6, 32, 16, 0, PI * 2, 0, PI / 2), M('#b8545a', { roughness: 0.5 }), 0, 0, 0)).scale.set(1, 0.45, 0.8);
    s.top = s.add(new THREE.Group()); s.top.position.set(0.25, 3.7, 0);
    s.top.add(mesh(new THREE.BoxGeometry(7.4, 0.18, 2.6), M('#7a5634', { map: noiseTex(256, 64, '#7a5634', [['40,26,14', 0.5]], 5) }), 0, 0.09, 0));
    const a = cleanPickup(); a.rotation.y = PI / 2; a.position.y = 0.18; s.top.add(a);
    const b = cleanPickup(); b.rotation.y = PI / 2; s.top.add(b); s.half = b; s.full = a;
    s.clip = new THREE.Plane(V(-1, 0, 0), 0); b.traverse(o => { if (o.isMesh) o.material = [].concat(o.material).map(m => { m = m.clone(); m.clippingPlanes = [s.clip]; m.side = THREE.DoubleSide; return m; }); });
    return s;
  },
  draw(s, t, i) {
    const k1 = ease.out(prog(t, 0.35, 1.1)), k2 = ease.out(prog(t, 1.2, 1.9)), wob = Math.sin(t * 5) * 0.03 * prog(t, 1.9, 2.4) * (1 - prog(t, 3.2, 4));
    s.full.position.y = 0.18 + 6 * (1 - k1); s.half.position.set(-1.45, 0.18 + 1.85 + 6 * (1 - k2), 0); s.half.visible = t > 1.15; s.full.visible = t > 0.3;
    s.top.rotation.z = wob; s.top.updateMatrixWorld(true);
    /* keep only the back half of the upper truck: plane through its middle, in world space */
    const c = s.half.getWorldPosition(V()); s.clip.setFromNormalAndCoplanarPoint(V(-1, 0, 0).applyQuaternion(s.top.quaternion), c);
    const k = ease.inOut(prog(t, 2.2, 3.0)); cam(s, t, i, [lerp(3, 2.2, k), lerp(4.2, 3.2, k), lerp(19, 15, k)], [0, lerp(4.4, 3.6, k), 0], { push: 0.05, side: 0.6, fov: 40 });
  },
  overlay(g, t) { power(g, t, '', '1½ PICKUPS', { at: 1.3, y: E.H - 190, bigSize: 72 }); tag(g, t, 'ON ONE BACK TOOTH', E.W / 2, E.H - 110, 2.3, { size: 40, col: ORANGE }); tag(g, t, '(not to scale)', E.W - 200, E.H - 60, 2.5, { size: 22 }); },
});

// ======================= g088 484.85–495.41 "It's January and minus 30. On a night that cold, your heat pits are perfect." =======================
shot('g088', {
  init(T) { return winter(T); },
  draw(s, t, i) { winterTick(s, t); const k = ease.inOut(prog(t, 3.8, 5.6)); s.p.updateMatrixWorld(true); const h = s.p.parts.head.getWorldPosition(V());
    const P = V(...s.at([10, 3.2, 14])).lerp(h.clone().add(V(...s.at([4.8, 0.6, -4.2])).sub(V(...s.at([0, 0, 0])))), k), L = V(...s.at([0, 3, -2])).lerp(h, k);
    cam(s, t, i, P.toArray(), L.toArray(), { push: 0, side: 0, fov: lerp(42, 34, k) }); },
  overlay(g, t, i, s) { card(g, t, 'JANUARY', '−30°', { at: 0.4, out: 3.7, bigSize: 80, w: 560 });
    if (t > 4.6) { const [a] = s.p.parts.pits.map(o => P3(s, o)); lead(g, t, a, -260, -200, 'HEAT PITS', 4.7, { sub: 'perfect in the cold', col: '#ffd27a' }); } },
});
// ======================= g089 495.41–498.39 "Every calf in Ruby's pasture glows." =======================
shot('g089', {
  init(T) { const s = winter(T); s.p.visible = s.ps.visible = false; heatSetup(s, s.calves); thermal(s, true); return s; },
  draw(s, t, i) { s.calves.forEach(m => m.pose(t + m.ph, m.clip)); cam(s, t, i, s.at([0.5, 4.4, 2]), s.at([0.5, 0.6, 15]), { push: 0.15, side: 1, fov: 46 }); },
  overlay(g, t, i, s) { flash(g, t, 0.05); heatFrame(g, t, 0); tag(g, t, 'CALVES', E.W / 2, 150, 0.4, { size: 44 }); },
});
// ======================= g090 498.39–503.27 "So does one shape, low and slow, creeping in from the ridge." =======================
shot('g090', {
  init(T) { const s = winter(T); s.p.visible = s.ps.visible = false; s.c = s.add(oldCinder()); heatSetup(s, [...s.calves, s.c]); thermal(s, true); return s; },
  draw(s, t, i) { s.calves.forEach(m => m.pose(t + m.ph, m.clip)); creep(s.c, t, -22, { sp: 0.55 }); const c = s.c.position;
    cam(s, t, i, s.at([-1.5, 5.5, -3]), s.at([c.x, 0.4, c.z]), { push: 0.25, side: 0.4, fov: 34 }); },
  overlay(g, t, i, s) { heatFrame(g, t, -1); tag(g, t, 'LOW AND SLOW', E.W / 2, 150, 1.7, { size: 40 }); },
});
// ======================= g091 503.27–507.89 "Cinder is old now. Her muzzle is grey. And she's hungry." (grey 1.9–2.3, hungry 3.6) =======================
shot('g091', {
  init(T) { const s = winter(T, { patch: false }); s.c = s.add(oldCinder()); s.head = bone(s.c, /b_head/); const key = new THREE.PointLight('#b8c8ff', 30, 14, 1.4); key.position.set(3, 3, -8); s.add(key); return s; },
  draw(s, t, i) { creep(s.c, t + 2.5, -14, { sp: 0.5 }); s.c.updateMatrixWorld(true); const h = s.head.getWorldPosition(V()), k = ease.inOut(prog(t, 1.5, 2.6));
    cam(s, t, i, h.clone().add(V(...s.at([lerp(1.6, 0.7, k), lerp(0.5, 0.15, k), lerp(4.2, 1.7, k)])).sub(V(...s.at([0, 0, 0])))).toArray(), h.clone().add(V(0, -0.15, 0)).toArray(), { push: 0, side: 0.1, fov: 36 }); },
  overlay(g, t, i, s) { nameTag(g, t, 'CINDER', 'old now', { at: 0.2 }); if (t > 1.8) lead(g, t, P3(s, s.head), 240, -170, 'GREY MUZZLE', 1.9); tag(g, t, 'HUNGRY', E.W / 2, 140, 3.55, { size: 54, col: ORANGE }); },
});
// ======================= g092 507.89–513.39 "You don't run at her. You stand still. And you think: snow on rock." ("snow on rock" 4.07) =======================
shot('g092', {
  init(T) { const s = winter(T); s.c = s.add(oldCinder()); return s; },
  draw(s, t, i) { const sp = t > 1.6 ? 1.6 / t : 1; winterTick(s, t, { sp }); creep(s.c, t + 6, -24, { sp: 0.5 });
    s.p.updateMatrixWorld(true); const h = s.p.parts.head.getWorldPosition(V()); cam(s, t, i, h.clone().add(V(...s.at([-3.2, -0.4, -4.2])).sub(V(...s.at([0, 0, 0])))).toArray(), h.clone().add(V(0, -0.6, 0)).toArray(), { push: 0.15, side: 0.5, fov: 38 }); },
  overlay(g, t) { tag(g, t, 'STAND STILL', E.W / 2, 140, 1.5, { size: 40 });
    const k = ease.out(prog(t, 4.0, 4.35)); if (k > 0) { g.save(); g.globalAlpha *= k; g.fillStyle = 'rgba(255,255,255,.93)'; rr(g, E.W / 2 - 300, 200, 600, 120, 60); g.fill();
      [[E.W / 2 + 180, 345, 22], [E.W / 2 + 230, 385, 13]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); g.restore();
      text(g, 'SNOW ON ROCK.', E.W / 2, 262, { size: 58, font: 'Nunito', weight: 900, color: '#2a3442', alpha: k, spacing: 3 }); } },
});
// ======================= g093 513.39–517.01 "And this time, your skin gets it exactly right." (skin 1.0, exactly right 1.9–2.3) =======================
shot('g093', {
  init(T) { return winter(T); },
  draw(s, t, i) { winterTick(s, t * 0.3 + 3, { skin: ease.inOut(prog(t, 0.6, 2.2)), sp: 0.2 }); cam(s, t, i, s.at([9, 2.4, -16]), s.at([0, 2.2, -1]), { push: 0.12, side: 1.2, fov: 40 }); },
  overlay(g, t) { power(g, t, 'POWER 1 · CUTTLEFISH SKIN', 'SNOW ON ROCK', { at: 0.4, y: 190, bigSize: 72 }); stampBox(g, t, '✓ EXACTLY RIGHT', E.W / 2, 330, { at: 1.9, color: GREEN, size: 50 }); },
});
// ======================= g094 517.01–521.55 "Cinder doesn't see you until she's one step away. You open your jaws." (one step 1.5–1.9, jaws 3.2–3.7) =======================
const STOP94 = 1.7;
function headZ(s) { s.p.pose(0, 'loopIdle_'); s.stage.scene.updateMatrixWorld(true); return s.p.parts.head.getWorldPosition(V()).applyMatrix4(s.G.matrixWorld.clone().invert()).z; }
function roarHold(s, t, at) { const u = Math.max(0, t - at); const tt = u < 0.8 ? u * 0.8 : 0.64 + (u - 0.8) * 0.05; if (t >= at) { s.ps.pose(tt, 'loopRoarning'); } }
shot('g094', {
  init(T) { const s = winter(T); s.c = s.add(oldCinder()); idleLift(s); s.zs = headZ(s) - 1.4 - 1.1; s.head = bone(s.c, /b_head/); const key = new THREE.PointLight('#b8c8ff', 40, 16, 1.4); key.position.set(...[3, 4, -9]); s.add(key); return s; },
  draw(s, t, i) { winterTick(s, 3 + t * 0.2, { skin: 1, sp: 0.2 }); roarHold(s, t, 3.2); creep(s.c, t, s.zs - CV * 0.55 * STOP94, { sp: 0.55, x: 0.2, stop: STOP94 });
    const k = ease.inOut(prog(t, 2.6, 3.4)); cam(s, t, i, s.at([lerp(-5.5, -8, k), lerp(1.4, 2.6, k), s.zs + lerp(1.5, -2, k)]), s.at([0.2, lerp(0.8, 2.6, k), s.zs + lerp(0.8, 2.5, k)]), { push: 0, side: 0.3, fov: 40 }); },
  overlay(g, t) { tag(g, t, 'ONE STEP AWAY', E.W / 2, 140, 1.5, { size: 46, col: ORANGE }); },
});
// ======================= g095 521.55–526.15 "You don't bite. You don't need to. Cinder backs away into the dark." (backs 2.8) =======================
shot('g095', {
  init(T) { const s = winter(T); s.c = s.add(oldCinder()); idleLift(s); s.zs = headZ(s) - 1.4 - 1.1; return s; },
  draw(s, t, i) { winterTick(s, 4 + t * 0.2, { skin: 1, sp: 0.2 }); roarHold(s, t + 1.4, 0);
    const c = s.c, b = Math.max(0, t - 2.6); c.position.set(0.2, 0, s.zs - 0.55 * b); c.rotation.y = 0.15 * Math.min(1, b);
    if (b <= 0) { c.pose(t + 2, 'Idle'); inPlace(c); c.position.y = c.idleDy - 0.12; } else { c.pose(10 - b * 0.6, 'Walk'); inPlace(c); c.position.y = -0.12; } /* the walk cycle played backwards: she backs off */
    c.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { m.color.setScalar(1 - 0.75 * prog(b, 0.3, 1.6)); }); }); /* into the dark */
    cam(s, t, i, s.at([-7.5, 2.2, s.zs - 2.5]), s.at([0.2, 1.6, s.zs + 2]), { push: 0.1, side: 0.5, fov: 40 }); },
  overlay(g, t) { stampBox(g, t, '✗ NO BITE', E.W / 2, 160, { at: 0.35, color: '#e2352b', size: 52 }); },
});
// ======================= g096 526.15–532.07 "And she doesn't come back. The next morning, the bison bull steps off the path to let you pass." =======================
const CUT96 = 1.75;
shot('g096', {
  init(T) { const n = winter(T, { patch: false }), d = winter(T, { look: 'dawn' });
    d.b = d.add(creature('bison', { length: 3.3, ground: true })); d.p.visible = true; d.ps.visible = false;
    /* a trodden path through the snow */
    const pm = d.add(mesh(new THREE.PlaneGeometry(2.4, 60), new THREE.MeshStandardMaterial({ color: '#b9b2a6', roughness: 1, transparent: true, opacity: 0.85, polygonOffset: true, polygonOffsetFactor: -6, map: noiseTex(64, 512, '#b9b2a6', [['120,110,100', 0.5]], 4) }), 0, 0.03, -10, false)); pm.rotation.x = -PI / 2;
    return { n, d, stage: n.stage, add: n.add }; },
  draw(s, t, i) {
    const day = t >= CUT96, W = day ? s.d : s.n; s.stage = W.stage; s.at = W.at;
    if (!day) { winterTick(W, t); cam(W, t, { dur: CUT96 }, W.at([3, 1.2, -6]), W.at([0, 1.5, -26]), { push: 0.05, side: 0.6, fov: 40 }); return; }
    const u = t - CUT96, b = W.b, side = ease.inOut(prog(u, 1.0, 2.4)), { speed } = animate(b, u, { gait: 'walk' });
    b.position.set(lerp(0, 3.4, side), 0, -22 + speed * Math.min(u, 1.2) + speed * 0.3 * Math.max(0, u - 1.2)); b.rotation.y = side < 1 ? 0.9 * Math.sin(PI * side) : 0;
    W.p.rotation.y = PI; W.p.position.set(0, 0, 4 - 5.2 * u * 0.6); W.p.pose(u, 'loopWalk', 0.6); W.calves.forEach(m => m.pose(u + m.ph, m.clip));
    cam(W, u, { dur: i.dur - CUT96 }, W.at([8, 3.5, -24]), W.at([0.5, 2, -8]), { push: 0.1, side: 1, fov: 42 });
  },
  overlay(g, t) { if (t > CUT96) caption(g, t - CUT96, 'NEXT MORNING', { a: 0.1, b: 2.3, y: 110, size: 40 }); },
});

// ======================= the final score (g097, g098) =======================
const POW = [
  { title: 'BITE', sub: 'T. REX', color: '#ff5a2e', st: 'W' },
  { title: 'SKIN', sub: 'CUTTLEFISH', color: '#3aa8ff', st: 'H' },
  { title: 'HEAT SENSE', sub: 'RATTLESNAKE', color: '#ff9a1a', st: 'W' },
  { title: 'REGROWTH', sub: 'AXOLOTL', color: '#4be08a', st: 'W' },
  { title: 'SEE-THROUGH', sub: 'GLASS FROG', color: '#9ff0e8', st: 'B' },
];
/* simple icons, drawn in a 100 x 100 box centred on (0,0) */
function icon(g, k, col) {
  g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
  if (k === 0) { g.beginPath(); g.moveTo(-26, -40); g.quadraticCurveTo(-30, 10, 6, 44); g.quadraticCurveTo(24, 6, 22, -40); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = -30; y < 30; y += 12) g.fillRect(14, y, 8, 4); } /* a serrated tooth */
  if (k === 1) { g.beginPath(); g.ellipse(-6, 0, 38, 20, 0, 0, 7); g.fill(); for (let a = -3; a <= 3; a++) { g.beginPath(); g.moveTo(30, a * 4); g.quadraticCurveTo(44, a * 7, 50, a * 10); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.35)'; for (let x = -36; x < 26; x += 14) g.fillRect(x, -18, 6, 36); } /* a banded cuttlefish */
  if (k === 2) { g.beginPath(); g.arc(-6, 6, 30, PI * 0.2, PI * 1.6); g.stroke(); g.beginPath(); g.ellipse(22, -22, 16, 10, -0.5, 0, 7); g.fill(); [14, 26, 38].forEach(r => { g.beginPath(); g.arc(38, -34, r * 0.6, -1.2, 0.2); g.stroke(); }); } /* a coiled snake and heat waves */
  if (k === 3) { g.beginPath(); g.ellipse(-4, 4, 36, 14, 0, 0, 7); g.fill(); [-14, 10].forEach(x => { g.beginPath(); g.moveTo(x, 14); g.lineTo(x - 6, 32); g.stroke(); });
    [[-38, -6], [-40, 4], [-38, 14]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x + 6, y - 2); g.lineTo(x - 10, y - 10); g.stroke(); }); g.beginPath(); g.moveTo(30, 4); g.quadraticCurveTo(50, 2, 54, -10); g.stroke(); } /* an axolotl with gills */
  if (k === 4) { g.globalAlpha *= 0.55; g.beginPath(); g.ellipse(0, 6, 34, 26, 0, 0, 7); g.fill(); g.globalAlpha /= 0.55; g.fillStyle = '#e0101a'; g.beginPath(); g.arc(0, 8, 9, 0, 7); g.fill(); g.fillStyle = col; [-18, 18].forEach(x => { g.beginPath(); g.arc(x, -18, 9, 0, 7); g.fill(); }); } /* a see-through frog with its red heart */
  g.restore();
}
function scoreboard(g, t, { at = 0.1, marks = [0.65, 2.4, 3.6], focus = -1, focusAt = 0 } = {}) {
  const k0 = ease.out(prog(t, at, at + 0.4)); if (k0 <= 0) return; const W = 300, H = 380, gap = 34, x0 = E.W / 2 - (5 * W + 4 * gap) / 2, y0 = E.H * 0.33;
  const fk = focus >= 0 ? ease.inOut(prog(t, focusAt, focusAt + 0.5)) : 0;
  g.save(); g.fillStyle = `rgba(4,8,14,${0.55 * k0})`; g.fillRect(0, 0, E.W, E.H); g.restore();
  text(g, 'FINAL SCORE', E.W / 2, 150, { size: 72, font: 'Nunito', weight: 900, color: '#fff', alpha: k0 * (1 - fk), stroke: 10, strokeColor: 'rgba(0,0,0,.5)' });
  POW.forEach((p, j) => { const cx = x0 + j * (W + gap) + W / 2, isF = j === focus, dim = focus >= 0 && !isF ? 1 - 0.7 * fk : 1, sc = isF ? 1 + 0.25 * fk : 1;
    const pop = ease.outBack(clamp((t - at - j * 0.08) / 0.4)); if (pop <= 0) return;
    g.save(); g.globalAlpha *= dim * Math.min(1, pop); g.translate(cx, y0 + H / 2 - (isF ? 40 * fk : 0)); g.scale(pop * sc, pop * sc);
    rr(g, -W / 2, -H / 2, W, H, 26); g.fillStyle = 'rgba(14,20,30,.92)'; g.fill(); g.lineWidth = isF ? 6 : 4; g.strokeStyle = p.color; if (isF) { g.shadowColor = p.color; g.shadowBlur = 40 * fk; } g.stroke(); g.shadowBlur = 0;
    g.save(); g.translate(0, -70); g.scale(1.3, 1.3); icon(g, j, p.color); g.restore();
    text(g, p.title, 0, 50, { size: 38, font: 'Nunito', weight: 900, color: '#fff' }); text(g, p.sub, 0, 92, { size: 24, font: 'Nunito', weight: 800, color: p.color, spacing: 2 });
    const mt = p.st === 'W' ? marks[0] + [0, 0, 0.3, 0.6][[0, 0, 1, 2][j]] : p.st === 'H' ? marks[1] : marks[2], mk = ease.outBack(clamp((t - mt) / 0.35));
    if (mk > 0) { const [lab, c] = p.st === 'W' ? ['WORKING', GREEN] : p.st === 'H' ? ['HALF', ORANGE] : ['BROKEN', '#e2352b']; g.save(); g.translate(0, 150); g.scale(mk, mk); g.rotate(-0.06);
      rr(g, -112, -30, 224, 60, 14); g.fillStyle = 'rgba(255,255,255,.08)'; g.fill(); g.lineWidth = 5; g.strokeStyle = c; g.stroke(); text(g, lab, 0, 2, { size: 34, font: 'Nunito', weight: 900, color: c }); g.restore(); }
    g.restore(); });
  /* the tally under the cards */
  const tk = ease.out(prog(t, marks[2] + 0.4, marks[2] + 0.8)); if (tk > 0 && fk < 1) text(g, '3 WORKING · 1 HALF · 1 BROKEN', E.W / 2, y0 + H + 80, { size: 46, font: 'Nunito', weight: 900, color: '#fff', alpha: tk * (1 - fk), spacing: 3 });
}
function dawnBoard(T) { const s = winter(T, { look: 'dawn' }); s.ps.visible = true; s.p.visible = false; setOpacity(s.psm, 1); s.ps.position.set(0, 0, 4); s.ps.rotation.y = 2.6; return s; }
// ---- g097 532.07–536.81 "Final score? Three working, one half, one broken." (three working 0.65–1.6, one half 2.4, one broken 3.6)
shot('g097', {
  init(T) { return dawnBoard(T); },
  draw(s, t, i) { s.calves.forEach(m => m.pose(t + m.ph, m.clip)); s.ps.pose(t, 'loopIdle_'); cam(s, t, i, s.at([12, 4, 18]), s.at([0, 2.5, 8]), { push: 0.08, side: 2, fov: 42 }); },
  overlay(g, t) { scoreboard(g, t, { at: 0.1, marks: [0.65, 2.4, 3.6] }); },
});
// ---- g098 536.81–541.11 "And the power that saved the calves was the one that failed first." (saved the calves 0.9–1.6, failed first 2.9)
shot('g098', {
  init(T) { return dawnBoard(T); },
  draw(s, t, i) { s.calves.forEach(m => m.pose(t + 5 + m.ph, m.clip)); s.ps.pose(t + 5, 'loopIdle_'); cam(s, t, i, s.at([12, 4, 18]), s.at([0, 2.5, 8]), { push: 0.12, side: 2, fov: 42 }); },
  overlay(g, t) { scoreboard(g, t, { at: -5, marks: [-5, -5, -5], focus: 1, focusAt: 0.3 });
    tag(g, t, 'SAVED THE CALVES', E.W / 2, 150, 0.9, { size: 54, col: '#ffffff' }); tag(g, t, 'FAILED FIRST', E.W / 2, E.H * 0.33 + 380 + 90, 2.85, { size: 46, col: ORANGE }); },
});
