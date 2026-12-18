// Full video g001-g014 (100.8-164.6 s): section 3 rest (blue rock, the bison walks through, lesson 1) and section 4 (Ruby, Uncle Dale, "turkey", the neck patch).
import * as THREE from 'three';
import { registerShot, E, ease, prog, clamp, lerp, text, rr, rng } from '/engine/core.js';
import { canvasTex } from '/engine/three-kit.js';
import { leaderTag, nameTag, stampBox } from '/engine/hud2d.js';
import { creature } from '/project/scenes/models.js';
import { montana, boulder, ledge } from '/project/scenes/montana.js';
import { hybrid } from '/project/scenes/hybrid.js';
import { animate } from '/project/scenes/animal_motion.js';
import { coyote } from '/project/scenes/coat.js';
import { ruby, dale, stockTrailer } from '/project/scenes/people.js';
import { grassField, sage, juniper, straw, florAnimate } from '/project/scenes/flora.js';
import { V, cam, mesh, toScreen } from '/project/scenes/sets.js';

const PI = Math.PI, ORANGE = '#f2a33a';
const shot = (id, def) => registerShot(id, { kind: '3d', ...def });
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, metalness: 0, ...o });
const SH = id => E.shots.find(s => s.id === id) || { start: 0, end: 1 };
/* seconds into the current shot at which a word starts (fallback d) */
const wT = (i, re, d = 0.5) => { const st = i.shot.start, w = (E.words || []).find(w => w.start >= st - 0.05 && w.start < i.shot.end && re.test(w.word)); return w ? w.start - st : d; };
const sp = (s, v) => { s.stage.camera.updateMatrixWorld(); return toScreen(v, s.stage.camera); };
function grp() { const g = new THREE.Group(); g.add = function (...o) { THREE.Object3D.prototype.add.apply(this, o); return o[0]; }; return g; }
function away(s, x, z, yaw) { const G = s.stage.add(grp()); G.position.set(x, 0, z); G.rotation.y = yaw; G.updateMatrixWorld(true);
  s.add = o => (G.add(o), o); s.at = p => G.localToWorld(V(...p)).toArray(); s.G = G; return s; }
function clearArea(s, x, z, rx, rz) { const M4 = new THREE.Matrix4(), p = V(), Z = new THREE.Matrix4().makeScale(0, 0, 0);
  s.stage.scene.updateMatrixWorld(true); s.stage.scene.traverse(o => { if (!o.isInstancedMesh || o.userData.mine) return; let ch = false;
    for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, M4); p.setFromMatrixPosition(M4).applyMatrix4(o.matrixWorld); if (Math.abs(p.x - x) < rx && Math.abs(p.z - z) < rz) { o.setMatrixAt(k, Z); ch = true; } }
    if (ch) o.instanceMatrix.needsUpdate = true; }); }
function blendPose(m, t, a, b, k, sa = 1, sb = 1) {
  if (k <= 0) return m.pose(t, a, sa); if (k >= 1) return m.pose(t, b, sb);
  m.pose(t, a, sa); const bs = []; m.traverse(o => o.isBone && bs.push([o, o.quaternion.clone(), o.position.clone()]));
  m.pose(t, b, sb); bs.forEach(([o, q, p]) => { o.quaternion.slerpQuaternions(q, o.quaternion.clone(), k); o.position.lerpVectors(p, o.position.clone(), k); });
  return m;
}
/* bold card (as in full_b): small orange line over big white */
function power(g, t, top, big, { at = 0.4, out = 99, y = 250, bigSize = 84 } = {}) {
  const a = ease.out(prog(t, at, at + 0.35)) * (1 - prog(t, out, out + 0.3)); if (a <= 0) return;
  g.save(); g.globalAlpha *= a; const dy = 14 * (1 - a);
  if (top) text(g, top, E.W / 2, y - bigSize * 0.8 + dy, { size: 36, color: ORANGE, weight: 900, font: 'Nunito', spacing: 6, stroke: 6, strokeColor: 'rgba(20,16,12,.55)' });
  text(g, big, E.W / 2, y + dy, { size: bigSize, color: '#fff', weight: 900, font: 'Nunito', spacing: 2, stroke: 12, strokeColor: 'rgba(20,16,12,.6)' });
  g.restore();
}
/* dark rounded lesson card */
function lesson(g, t, head, lines, { at = 0.3 } = {}) {
  const k = ease.out(prog(t, at, at + 0.4)); if (k <= 0) return; const w = 1240, h = 110 + lines.length * 62, x = E.W / 2 - w / 2, y = E.H * 0.5 - h / 2 + (1 - k) * 20;
  g.save(); g.globalAlpha *= k; rr(g, x, y, w, h, 26); g.fillStyle = 'rgba(14,20,30,.88)'; g.fill(); g.fillStyle = ORANGE; g.fillRect(x, y + 24, 8, h - 48);
  text(g, head, E.W / 2, y + 58, { size: 40, color: ORANGE, weight: 900, font: 'Nunito', spacing: 6 });
  lines.forEach((l, j) => { const kj = ease.out(prog(t, at + 0.25 + j * 0.25, at + 0.6 + j * 0.25)); text(g, l, E.W / 2, y + 122 + j * 62, { size: 50, color: '#fff', weight: 900, font: 'Nunito', alpha: kj }); });
  g.restore();
}
/* speech bubble pointing at a screen point */
function bubble(g, t, str, at, [px, py], { dx = 80, dy = -170 } = {}) {
  const k = ease.outBack(clamp((t - at) / 0.3)); if (k <= 0) return; g.save(); g.font = '900 46px Nunito'; const w = g.measureText(str).width + 70, h = 92, x = px + dx - w / 2, y = py + dy - h;
  g.translate(px, py); g.scale(k, k); g.translate(-px, -py);
  g.fillStyle = '#ffffff'; rr(g, x, y, w, h, 40); g.fill(); g.beginPath(); g.moveTo(px + dx - 30, y + h - 2); g.lineTo(px + 6, py - 18); g.lineTo(px + dx + 10, y + h - 2); g.fill();
  g.lineWidth = 4; g.strokeStyle = 'rgba(30,30,30,.25)'; rr(g, x, y, w, h, 40); g.stroke(); g.restore();
  text(g, str, px + (dx) * k + (1 - k) * 0, py + (dy - h / 2) * k, { size: 46 * k, color: '#1b1b1b', weight: 900, font: 'Nunito' });
}

// ======================= section 3: the dawn ridge set (same layout as f22/f23), plus the creek in front =======================
const RIDGE = { w: 16, h: 1.1, d: 4.4, z: -5.6 }, HP = V(0.4, 0, 1.2), CY = 0.23;
const DOGS = [[-1.9, -2.5, 0.0], [0.4, -2.9, 0.5], [2.4, -2.4, 1.0]]; /* where the coyotes stand once they've come down off the ridge */
function dawn(T) {
  const W = montana(T, { look: 'dawn' }), s = { stage: W.st, add: W.add }; away(s, -46, -4, 0.15); clearArea(s, -46, -4, 16, 12);
  const r = s.add(ledge(RIDGE.w, RIDGE.h, RIDGE.d, { seed: 4, look: 'dawn' })); r.position.set(0, 0, RIDGE.z);
  [[-8.5, -8.6, 1.4], [8.2, -9.6, 1.8], [-5, -6.2, 0.6], [5.5, -6.3, 0.5], [2.2, -1.2, 0.35], [-2.4, 0.8, 0.3]].forEach(([x, z, sz], k) => s.add(boulder(sz, { seed: k + 11, look: 'dawn' })).position.set(x, 0, z));
  const gf = s.add(grassField([-14, -7, 14, 9], 3500, { seed: 31, look: 'dawn', tall: 0.7, avoid: (x, z) => Math.hypot(x - 0.6, z - 1.8) < 2.2 || Math.abs(z - 6.3) < 1.6 })); gf.traverse(o => { o.userData.mine = true; });
  [[-3.5, -2.5, 0.6], [3.6, -4, 0.8], [-6.5, -4.5, 0.9], [6.4, 1.5, 0.7]].forEach(([x, z, sz], k) => s.add(sage(sz, { seed: k + 20, look: 'dawn' })).position.set(x, 0, z));
  s.add(juniper(3.2, { seed: 7, look: 'dawn' })).position.set(-9, RIDGE.h, RIDGE.z - 1.2);
  /* the creek: a shallow strip of water over gravel, crossing in front (z ~ 6.3) */
  const R = rng(5), bed = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#7d6c58'; c.fillRect(0, 0, w, h); for (let k = 0; k < 2500; k++) { const v = 90 + R() * 90 | 0; c.fillStyle = `rgba(${v + 20},${v + 5},${v - 15},.6)`; c.beginPath(); c.arc(R() * w, R() * h, 0.7 + R() * 2.2, 0, 7); c.fill(); } });
  bed.wrapS = THREE.RepeatWrapping; bed.repeat.set(6, 1);
  s.add(mesh(new THREE.PlaneGeometry(40, 3.2), M('#ffffff', { map: bed, roughness: 1 }), 0, 0.015, 6.3, false)).rotation.x = -PI / 2;
  s.water = s.add(mesh(new THREE.PlaneGeometry(40, 1.8), new THREE.MeshStandardMaterial({ color: '#7f9fb0', roughness: 0.08, metalness: 0.6, transparent: true, opacity: 0.75 }), 0, 0.04, 6.3, false)); s.water.rotation.x = -PI / 2;
  /* pebbles that hop when the ground shakes, dust puffs */
  s.peb = Array.from({ length: 26 }, (_, k) => { const r0 = 0.02 + R() * 0.05, p = s.add(mesh(new THREE.DodecahedronGeometry(r0, 0), M(['#b9a68c', '#8c7a66', '#6e6256'][k % 3], { flatShading: true }), HP.x + (R() - 0.5) * 3, r0 * 0.6, HP.z + (R() - 0.4) * 2.4)); p.r0 = r0; p.ph = R() * 6; return p; });
  const dt = canvasTex(64, 64, (c, w, h) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  s.dust = Array.from({ length: 18 }, () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: dt, color: '#c9ad88', transparent: true, opacity: 0, depthWrite: false })); s.add(m); return m; });
  s.dogs = DOGS.map(([x, z, ph]) => { const c = s.add(coyote()); c.ph = ph; c.home = V(x, 0, z); return c; });
  s.h = [hybrid({ age: 'hatchling' }), hybrid({ age: 'hatchling', skin: 'blue' })].map(m => { s.add(m); m.position.copy(HP); m.rotation.y = 0.3; return m; });
  s.bison = s.add(creature('bison', { length: 3.0, ground: true })); s.bison.visible = false;
  return s;
}
const BISON0 = () => SH('g003').start + 1.6; /* the bull appears just after "ground starts to shake" */
/* bison bull: walks from the back-left down to the creek, across the group (local frame); returns its position */
function bull(s, gt) {
  const tb = gt - BISON0(), { speed } = animate(s.bison, Math.max(0, tb), { gait: 'walk' }), d = speed * tb, A = V(-5.5, 0, -2.6), dir = V(1, 0, 0.42).normalize();
  const p = A.clone().addScaledVector(dir, d - 0); s.bison.position.copy(p); s.bison.rotation.y = Math.atan2(dir.x, dir.z); s.bison.visible = tb > -0.01; return p;
}
/* shared section-3 life: skin swap, the shake, coyotes */
function life3(s, t, gt, { blue = true, crouch = true } = {}) {
  florAnimate(gt); s.h.forEach((m, j) => { m.visible = (j === 1) === blue; m.pose(gt, crouch ? 'loopCreeping' : 'loopIdle_'); });
  const sh = clamp((gt - (SH('g003').start + 1.2)) / 0.8) * (1 - clamp((gt - (SH('g004').end)) / 1)), thud = sh * Math.max(0, Math.sin(gt * 2 * PI * 1.1)) ** 8;
  s.peb.forEach(p => { p.position.y = p.r0 * 0.6 + thud * 0.06 * (0.5 + 0.5 * Math.sin(p.ph)); p.rotation.x = p.ph + thud; });
  s.dust.forEach((m, k) => { const u = (gt * 0.4 + k / 18) % 1; m.position.set(HP.x - 2 + (k * 0.37 % 1) * 5, 0.05 + u * 0.6, HP.z - 1.5 + (k * 0.61 % 1) * 3); m.scale.setScalar(0.3 + u * 0.8); m.material.opacity = sh * 0.28 * Math.sin(u * PI); });
  if (s.water) s.water.position.y = 0.04 + Math.sin(gt * 3) * 0.003;
  return thud;
}
/* coyotes: come down and creep closer (g002), freeze and look at the bull (g003), scatter (g004-g005) */
function dogs3(s, gt) {
  const g2 = SH('g002').start, run0 = SH('g004').start + 2.4, bp = s.bison.position;
  s.dogs.forEach((c, j) => { const creep = Math.max(0, Math.min(gt, SH('g003').start + 1.0) - g2 - c.ph * 0.3), d = CY * 0.85 * creep;
    const to = HP.clone().sub(c.home).setY(0).normalize(), p = c.home.clone().addScaledVector(to, Math.min(d, 1.4)); let yaw = Math.atan2(to.x, to.z);
    const rt = gt - run0 - j * 0.25;
    if (rt > 0) { const away2 = V(c.home.x * 0.6 + (j - 1) * 2, 0, -9).sub(p).normalize(); yaw = Math.atan2(away2.x, away2.z); const k = ease.inOut(clamp(rt / 0.35)); p.addScaledVector(away2, 4.2 * Math.max(0, rt - 0.2)); c.rotation.y = lerp(Math.atan2(to.x, to.z), yaw, k);
      c.position.copy(p); blendPose(c, gt * 1.0 + c.ph, 'Sniffing', 'Running', k); return; }
    const look = clamp((gt - BISON0()) / 0.6), by = Math.atan2(bp.x - p.x, bp.z - p.z);
    c.rotation.y = s.bison.visible ? lerp(yaw, by, look * 0.8) : yaw; c.position.copy(p);
    const walking = gt < SH('g003').start + 1.0 && gt > g2 + c.ph * 0.3; blendPose(c, gt + c.ph, 'Sniffing', 'Walking', walking ? 1 : 0, 1, 0.85); });
}
const flash = (g, s, t, at) => { const f = Math.max(0, 1 - Math.abs(t - at) / 0.25); if (f <= 0) return; const [x, y] = sp(s, V(...s.at([HP.x, 0.2, HP.z]))), r = 420 * (0.4 + 0.6 * prog(t, at - 0.25, at + 0.25)), gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(200,235,255,${0.9 * f})`); gr.addColorStop(0.35, `rgba(70,160,255,${0.45 * f})`); gr.addColorStop(1, 'rgba(40,120,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, E.W, E.H); };

// g001 "You think, rock, be a rock. You turn bright blue."
shot('g001', {
  init(T) { return dawn(T); },
  draw(s, t, i) { const gt = i.globalT, sw = wT(i, /^blue/i, 3.7); life3(s, t, gt, { blue: t >= sw }); dogs3(s, gt);
    s.dogs.forEach((c, j) => { c.position.set(DOGS[j][0] * 0.9, RIDGE.h, RIDGE.z + 1.4 + j * 0.1); c.rotation.y = -DOGS[j][0] * 0.05; c.pose(gt + c.ph, 'Sniffing'); }); /* still up on the ridge */
    cam(s, t, i, s.at([HP.x + 0.35, 0.22, HP.z + 0.95]), s.at([HP.x - 0.05, 0.16, HP.z - 0.05]), { push: 0.25, side: 0.2, fov: 46 }); },
  overlay(g, t, i, s) { flash(g, s, t, wT(i, /^blue/i, 3.7)); },
});
// g002 "The coyotes have never seen a blue rock. They want a closer look."
shot('g002', {
  init(T) { return dawn(T); },
  draw(s, t, i) { const gt = i.globalT; life3(s, t, gt); dogs3(s, gt);
    cam(s, t, i, s.at([HP.x + 0.6, 0.35, HP.z + 1.7]), s.at([0.2, 0.35, -1.6]), { push: 0.2, side: 0.4, fov: 40 }); },
});
// g003 "Then the ground starts to shake. A rancher's bison bull is walking down to the creek for a drink."
shot('g003', {
  init(T) { return dawn(T); },
  draw(s, t, i) { const gt = i.globalT, th = life3(s, t, gt); dogs3(s, gt); const bp = bull(s, gt);
    const k = ease.inOut(prog(t, 2.6, 4.2)), aim = V(...s.at([lerp(0.4, bp.x * 0.5, k), lerp(0.3, 1.0, k), lerp(-0.5, bp.z, k)]));
    cam(s, t, i, s.at([HP.x + 1.2, lerp(0.9, 1.1, k), HP.z + 3.2]), aim.toArray(), { push: 0.1, side: 0.3, fov: lerp(40, 46, k), shake: 0.015 + th * 0.05 }); },
});
// g004 "He doesn't notice you, he doesn't notice the coyotes. He just walks straight through all of you."
shot('g004', {
  init(T) { return dawn(T); },
  draw(s, t, i) { const gt = i.globalT, th = life3(s, t, gt); dogs3(s, gt); const bp = bull(s, gt);
    cam(s, t, i, s.at([3.4, 1.15, 5.2]), s.at([lerp(-1.2, 0.8, t / i.dur), 0.55, -0.3]), { push: 0.08, side: 0.6, fov: 46, shake: th * 0.03 }); },
});
// g005 "The coyotes decide this morning is over."
shot('g005', {
  init(T) { return dawn(T); },
  draw(s, t, i) { const gt = i.globalT; life3(s, t, gt); dogs3(s, gt); bull(s, gt);
    cam(s, t, i, s.at([HP.x + 0.5, 0.5, HP.z + 1.6]), s.at([0.2, 0.9, -4.5]), { push: -0.15, side: 0.3, fov: 46 }); },
});
// g006 "Power one, half working. Lesson one,"
shot('g006', {
  init(T) { return dawn(T); },
  draw(s, t, i) { const gt = i.globalT; life3(s, t, gt, { crouch: false }); dogs3(s, gt); bull(s, gt);
    cam(s, t, i, s.at([HP.x + 1.1, 0.5, HP.z + 2.3]), s.at([HP.x, 0.2, HP.z]), { push: 0.2, side: 0.4, fov: 38 }); },
  overlay(g, t, i) { power(g, t, 'POWER 1 · CUTTLEFISH SKIN', 'HALF WORKING', { at: wT(i, /^half/i, 1.2) - 0.1, y: 230 });
    const st = wT(i, /^half/i, 1.2); stampBox(g, t, '½', E.W / 2 + 430, 200, { at: st + 0.2, color: ORANGE, size: 64 }); },
});
// g007 "color only hides you if you know what you're hiding against."
shot('g007', {
  init(T) { return dawn(T); },
  draw(s, t, i) { const gt = i.globalT; life3(s, t, gt, { crouch: false }); dogs3(s, gt); bull(s, gt);
    cam(s, t, i, s.at([HP.x + 0.3, 2.2, HP.z + 2.6]), s.at([HP.x, 0.1, HP.z]), { push: 0.25, side: 0.3, fov: 40 }); },
  overlay(g, t) { lesson(g, t, 'LESSON 1', ['COLOUR ONLY HIDES YOU', "IF YOU KNOW WHAT YOU'RE HIDING AGAINST"], { at: 0.1 }); },
});

// ======================= section 4: afternoon at the ranch, the stock trailer =======================
const TR = V(0, 0, 0), HU = V(0.9, 0, 0.55), RUBY = V(1.3, 0, 2.6), DALE = V(-0.9, 0, 3.2);
function yard(T) {
  const W = montana(T, { look: 'day' }), s = { stage: W.st, add: W.add };
  const tr = s.add(stockTrailer(5)); tr.rotation.y = PI / 2; tr.position.copy(TR);
  s.add(straw(1.3, 2500, { seed: 3, look: 'day' })).position.set(1.2, 0, 1.6);
  s.h = s.add(hybrid({ age: 'hatchling' })); s.h.position.copy(HU); s.h.rotation.y = 0.35;
  s.ruby = s.add(ruby(9, { hold: 'none' })); s.dale = s.add(dale());
  s.ruby.position.copy(RUBY); s.ruby.rotation.y = PI + 0.35; s.dale.position.copy(DALE); s.dale.rotation.y = PI - 0.45;
  s.glow = s.add(new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), new THREE.MeshBasicMaterial({ color: '#ff9a3a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))); s.glow.visible = false;
  return s;
}
/* walk p from a to b at speed v starting at t0 (seconds of shot time), idle after; faces the walk direction then turns to face yaw */
function walkTo(p, t, a, b, v, yaw, t0 = 0) { const d = a.distanceTo(b), T = d / v, u = clamp((t - t0) / T), dir = b.clone().sub(a).normalize();
  p.position.copy(a).lerp(b, u); const wy = Math.atan2(dir.x, dir.z);
  if (t > t0 && u < 1) { p.rotation.y = wy; p.act(t, 'walk', { speed: v }); } else { p.rotation.y = u >= 1 ? lerp(wy, yaw, ease.inOut(clamp((t - t0 - T) / 0.6))) : wy; p.act(t, 'idle'); } }
const pulseK = t => Math.max(...[0, 0.85, 1.7, 2.55, 3.4, 4.25].map(a => t < a ? 0 : Math.exp(-(t - a) * 4) * (t - a < 0.08 ? (t - a) / 0.08 : 1)), 0);
function patchGlow(s, t) { const h = s.h; h.updateMatrixWorld(true); if (!h.parts.patch) return null; const pp = h.parts.patch.getWorldPosition(V()), q = pulseK(t % 5.1);
  s.glow.visible = true; s.glow.position.copy(pp); s.glow.scale.setScalar(0.8 + 0.7 * q); s.glow.material.opacity = 0.25 + 0.6 * q; return pp; }

// g008 "That afternoon a girl finds you under her family's stock trailer."
shot('g008', {
  init(T) { return yard(T); },
  draw(s, t, i) { florAnimate(i.globalT); s.h.pose(t, 'loopIdle_'); s.h.rotation.y = 0.35;
    walkTo(s.ruby, t, V(4.6, 0, 4.4), RUBY, 1.1, PI + 0.35, 0); s.dale.visible = false;
    cam(s, t, i, [2.7, 0.3, 0.9], [0.9, 0.16, 0.55], { push: 0.25, side: 0.15, fov: 38 }); },
});
// g009 "Her name is Ruby Haugen, she's nine. Her Uncle Dale takes one look at you."
shot('g009', {
  init(T) { return yard(T); },
  draw(s, t, i) { florAnimate(i.globalT); s.h.position.set(1.0, 0, 1.05); s.h.rotation.y = 0.15; s.h.pose(t, 'loopLookingUp');
    s.ruby.act(t, 'idle'); walkTo(s.dale, t, V(-4.5, 0, 6.5), DALE, 1.3, PI - 0.45, Math.max(0, wT(i, /^Uncle/i, 2.6) - 2.6));
    cam(s, t, i, [3.6, 1.2, 5.6], [0.2, 0.75, 1.9], { push: 0.15, side: 0.5, fov: 42 }); },
  overlay(g, t, i) { nameTag(g, t, 'RUBY HAUGEN, 9', 'Haugen cattle ranch · Jordan, Montana', { at: wT(i, /^Ruby/i, 0.6), y: 90 }); },
});
// g010 "That, he says, is the biggest turkey in Garfield County."
shot('g010', {
  init(T) { return yard(T); },
  draw(s, t, i) { florAnimate(i.globalT); s.h.position.set(1.0, 0, 1.05); s.h.rotation.y = -0.3; s.h.pose(t, 'loopIdle_');
    s.ruby.act(t + 3, 'idle'); s.dale.rotation.y = PI - 0.45; s.dale.act(t, 'idle');
    s.mouth = V(DALE.x, 1.62, DALE.z);
    cam(s, t, i, [0.9, 0.3, 1.9], [lerp(-0.4, -0.7, t / i.dur), lerp(1.25, 1.45, t / i.dur), DALE.z], { push: 0.15, side: 0.2, fov: 40 }); },
  overlay(g, t, i, s) { const p = sp(s, s.mouth); bubble(g, t, '"Biggest turkey in Garfield County."', wT(i, /^biggest/i, 2.2) - 0.25, [p[0], p[1]], { dx: 260, dy: -60 }); },
});
// g011 "You are not a turkey. You are, to be fair, about the size of one." (light studio size check)
function turkey() {
  const tx = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#26211d'; c.beginPath();
    c.ellipse(250, 300, 150, 110, -0.15, 0, 7); c.fill(); /* body */
    c.beginPath(); c.moveTo(120, 250); for (let a = 0; a <= 1; a += 0.1) c.lineTo(120 - Math.cos(a * PI) * 10 - 90 * Math.sin(a * PI), 250 - 150 * a + 40); c.fill();
    c.beginPath(); for (let k = 0; k < 9; k++) { const a = -2.6 + k * 0.3; c.moveTo(170, 290); c.lineTo(170 + Math.cos(a) * 200, 290 + Math.sin(a) * 200); c.lineTo(170 + Math.cos(a + 0.22) * 200, 290 + Math.sin(a + 0.22) * 200); } c.fill(); /* fan tail */
    c.lineWidth = 34; c.strokeStyle = '#26211d'; c.beginPath(); c.moveTo(370, 260); c.quadraticCurveTo(420, 200, 400, 120); c.stroke(); /* neck */
    c.beginPath(); c.arc(405, 105, 26, 0, 7); c.fill(); c.beginPath(); c.moveTo(425, 100); c.lineTo(455, 112); c.lineTo(425, 118); c.fill();
    c.lineWidth = 12; [[230, 400], [290, 400]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 10, 490); c.lineTo(x + 40, 500); c.stroke(); }); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: 0.5, color: '#3a332d' })); return m;
}
shot('g011', {
  init(T) { const st = T.stage({ sky: ['#f3efe6', '#e2dccf'], fog: false, keyColor: '#fff4e4', keyIntensity: 2.2, keyPos: [3, 6, 5], ambient: 0.9, ambientSky: '#ffffff', shadowSize: 3, bloom: 0.1 });
    const s = { stage: st, add: st.add }; const fl = s.add(mesh(new THREE.PlaneGeometry(30, 30), M('#e9e3d6', { roughness: 1 }), 0, 0, 0, false)); fl.rotation.x = -PI / 2; fl.receiveShadow = true;
    s.add(mesh(new THREE.PlaneGeometry(4, 0.012), new THREE.MeshBasicMaterial({ color: '#b8ae9c' }), 0, 0.002, 0.3, false)).rotation.x = -PI / 2;
    s.h = s.add(hybrid({ age: 'hatchling' })); s.h.position.set(-0.45, 0, 0); s.h.rotation.y = PI / 2;
    s.tk = s.add(turkey()); s.tk.position.set(0.55, 0.5, -0.02); return s; },
  draw(s, t, i) { s.h.pose(t, 'loopIdle_'); s.tk.rotation.z = Math.sin(t * 2) * 0.01; s.tk.position.y = 0.5 + Math.abs(Math.sin(t * 1.4)) * 0.004;
    cam(s, t, i, [0.05, 0.45, 2.3], [0.05, 0.32, 0], { push: 0.12, side: 0.1, fov: 36 });
    s.hd = sp(s, s.h.parts.head.getWorldPosition(V())); s.tkp = sp(s, V(0.95, 0.9, 0)); },
  overlay(g, t, i, s) { leaderTag(g, t, s.hd, [s.hd[0] - 120, E.H * 0.2], 'YOU', 0.3); leaderTag(g, t, s.tkp, [s.tkp[0] + 80, E.H * 0.16], 'WILD TURKEY', 0.6);
    stampBox(g, t, '✗ NOT A TURKEY', E.W * 0.5, E.H * 0.82, { at: wT(i, /^turkey/i, 1.1), color: '#e2352b', size: 46, rot: -0.05 });
    stampBox(g, t, '✓ SAME SIZE', E.W * 0.5, E.H * 0.82, { at: wT(i, /^size/i, 3.6), color: '#2a9a4a', size: 50, rot: 0.04, fill: 'rgba(255,255,255,.9)' }); },
});
// g012 "Ruby notices a pale patch on your neck where the skin is clear."
shot('g012', {
  init(T) { return yard(T); },
  draw(s, t, i) { florAnimate(i.globalT); const h = s.h; h.position.set(2.8, 0, 0.5); h.rotation.y = 1.9; h.pose(t, 'loopIdle_'); s.ruby.act(t + 6, 'idle');
    const pp = patchGlow(s, t) || h.position, hd = h.parts.head.getWorldPosition(V());
    cam(s, t, i, [pp.x + 0.08, pp.y + 0.12, pp.z + 0.55], [lerp(hd.x, pp.x, 0.5 + 0.5 * ease.inOut(prog(t, 0.3, 2))), pp.y + 0.02, lerp(hd.z, pp.z, 0.5 + 0.5 * ease.inOut(prog(t, 0.3, 2)))], { push: 0.3, side: 0.05, fov: 34 });
    s.pp = sp(s, pp); },
  overlay(g, t, i, s) { leaderTag(g, t, s.pp, [Math.min(E.W - 260, s.pp[0] + 320), E.H * 0.2], 'CLEAR SKIN', wT(i, /^clear/i, 3.1) - 0.1); },
});
// g013 "You can see your own pulse through it. She calls you patch."
shot('g013', {
  init(T) { return yard(T); },
  draw(s, t, i) { florAnimate(i.globalT); const h = s.h; h.position.set(2.8, 0, 0.5); h.rotation.y = 1.9; h.pose(t + 4, 'loopIdle_'); s.ruby.act(t + 10, 'idle');
    const pp = patchGlow(s, t + 0.2) || h.position; cam(s, t, i, [pp.x + 0.03, pp.y + 0.05, pp.z + 0.32], [pp.x, pp.y + 0.01, pp.z], { push: 0.2, side: 0.03, fov: 32 }); s.pp = sp(s, pp); },
  overlay(g, t, i, s) { leaderTag(g, t, s.pp, [s.pp[0] - 360, E.H * 0.24], 'PULSE', wT(i, /^pulse/i, 0.8));
    const a = wT(i, /^patch/i, 3.0), k = ease.outBack(clamp((t - a) / 0.35)); if (k > 0) text(g, 'PATCH', E.W / 2, E.H * 0.8, { size: 130 * k, color: '#ffffff', weight: 900, font: 'Nunito', spacing: 10, stroke: 16, strokeColor: 'rgba(20,16,12,.6)' }); },
});
// g014 "Uncle Dale calls you turkey. You answer to both because they both bring food."
shot('g014', {
  init(T) { const s = yard(T); const pan = s.add(mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.05, 24), M('#8a8f94', { metalness: 0.6, roughness: 0.4 }), 1.0, 0.025, 3.75));
    s.feed = s.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.01, 24), M('#c49a52', { roughness: 1 }), 1.0, 0.05, 3.75)); return s; },
  draw(s, t, i) { florAnimate(i.globalT); const h = s.h; h.position.set(1.0, 0, 3.25); h.rotation.y = 0; h.pose(t, t < 1.2 ? 'loopIdle_' : 'loopEating');
    s.ruby.position.set(2.1, 0, 3.9); s.ruby.rotation.y = -1.9; s.ruby.act(t, 'idle'); s.dale.position.set(-0.2, 0, 3.9); s.dale.rotation.y = 2.0; s.dale.act(t + 2, 'idle');
    cam(s, t, i, [0.8, 1.5, 7.6], [0.8, 0.7, 3.4], { push: 0.2, side: 0.4, fov: 40 }); s.rp = sp(s, V(2.1, 1.65, 3.9)); s.dp = sp(s, V(-0.05, 1.45, 3.9)); },
  overlay(g, t, i, s) { const tag = (p, str, at, c) => { const k = ease.outBack(clamp((t - at) / 0.3)); if (k <= 0) return; g.save(); g.translate(p[0], p[1] - 40); g.scale(k, k); g.font = '900 44px Nunito'; const w = g.measureText(str).width + 50; rr(g, -w / 2, -36, w, 72, 16); g.fillStyle = 'rgba(14,20,30,.88)'; g.fill(); g.lineWidth = 4; g.strokeStyle = c; g.stroke(); g.restore(); text(g, str, p[0], p[1] - 40, { size: 44 * k, color: '#fff', weight: 900, font: 'Nunito' }); };
    tag(s.rp, '"PATCH"', 0.1, ORANGE); tag(s.dp, '"TURKEY"', wT(i, /^turkey/i, 0.9), '#e2352b');
    const f = wT(i, /^food/i, 4.0); stampBox(g, t, 'BOTH BRING FOOD', E.W / 2, E.H * 0.84, { at: f - 0.1, color: '#2a9a4a', size: 44, fill: 'rgba(255,255,255,.9)' }); },
});
export { SH, wT, sp, grp, away, clearArea, blendPose, power, lesson, bubble };
