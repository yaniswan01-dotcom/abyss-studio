// Full video g057-g084 (350.5-475.2 s): section 9 (age 5, pronghorn, the August fire, running with Cinder) and section 10 (trail camera, the viral clip, the county vote, the scientists).
import * as THREE from 'three';
import { registerShot, E, ease, prog, clamp, lerp, text, rr, rng } from '/engine/core.js';
import { canvasTex } from '/engine/three-kit.js';
import { leaderTag, nameTag, stampBox, ageTag, choiceMenu } from '/engine/hud2d.js';
import { creature } from '/project/scenes/models.js';
import { montana, ledge, boulder } from '/project/scenes/montana.js';
import { hybrid } from '/project/scenes/hybrid.js';
import { animate } from '/project/scenes/animal_motion.js';
import { scorchEar } from '/project/scenes/cast_animals.js';
import { ruby, dale, paleo, pickup, trailCam } from '/project/scenes/people.js';
import { grassField, sage, florAnimate } from '/project/scenes/flora.js';
import { V, cam, mesh } from '/project/scenes/sets.js';
import { SH, wT, sp, away, clearArea, blendPose, power, bubble } from '/project/scenes/full_c.js';

const PI = Math.PI, ORANGE = '#f2a33a';
const shot = (id, def) => registerShot(id, { kind: '3d', ...def });
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, metalness: 0, ...o });
let DOT; const dot = () => DOT ||= canvasTex(64, 64, (c, w, h) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
const sprite = (color, op = 1, add = true) => new THREE.Sprite(new THREE.SpriteMaterial({ map: dot(), color, transparent: true, opacity: op, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false }));
const L5 = 8, WALK5 = 3.4; /* age 5: 8 m, loopWalk ground speed */
/* thin-tracked caption at the top (place / time) */
function caption(g, t, str, { a = 0.3, b = 99, y = 120, size = 40 } = {}) { const k = clamp(Math.min((t - a) / 0.35, (b - t) / 0.35)); if (k <= 0) return;
  text(g, str, E.W / 2, y, { size, font: 'Montserrat', weight: 600, spacing: size * 0.28, alpha: k, glow: 22, glowColor: 'rgba(0,0,0,.85)' }); }
/* dark stat card: big number + line */
function stat(g, t, big, sub, { at = 0, x = E.W / 2, y = 210, size = 96 } = {}) { const k = ease.outBack(clamp((t - at) / 0.4)); if (k <= 0) return;
  g.save(); g.translate(x, y); g.scale(k, k); g.font = `900 ${size}px Nunito`; const w = Math.max(g.measureText(big).width, sub.length * size * 0.24) + 90, h = size * 1.75;
  rr(g, -w / 2, -h / 2, w, h, 24); g.fillStyle = 'rgba(14,20,30,.86)'; g.fill(); g.fillStyle = ORANGE; g.fillRect(-w / 2, -h / 2 + 18, 7, h - 36); g.restore();
  text(g, big, x, y - size * 0.18 * k, { size: size * k, color: '#fff', weight: 900, font: 'Nunito' }); text(g, sub, x, y + size * 0.52 * k, { size: size * 0.32 * k, color: ORANGE, weight: 800, font: 'Nunito', spacing: 3 }); }

// ======================= section 9: the open prairie (south of the ranch, looking away from it) =======================
function prairie(T, look = 'day', { sky = null, fog = null, avoid = null } = {}) {
  const W = montana(T, { look }), s = { stage: W.st, add: W.add }; away(s, 120, 140, PI); clearArea(s, 120, 140, 60, 60);
  s.add(grassField([-60, -60, 60, 40], 9000, { seed: 41, look, tall: 0.8, avoid }));
  for (let k = 0; k < 26; k++) { const a = k * 2.39, d = 12 + (k * 13 % 40); s.add(sage(0.6 + (k % 4) * 0.25, { seed: k + 50, look })).position.set(Math.cos(a) * d, 0, Math.sin(a) * d - 10); }
  [[-14, -18, 1.6], [16, -24, 2.2], [24, 6, 1.2], [-26, 4, 1.8]].forEach(([x, z, sz], k) => s.add(boulder(sz, { seed: k + 70, look })).position.set(x, 0, z));
  if (sky) { s.stage.scene.background = canvasTex(4, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); sky.forEach((col, i) => gr.addColorStop(i / (sky.length - 1), col)); c.fillStyle = gr; c.fillRect(0, 0, w, h); }); }
  if (fog) { s.stage.scene.fog.color.set(fog[0]); s.stage.scene.fog.near = fog[1]; s.stage.scene.fog.far = fog[2]; }
  return s;
}
const P = (s, p) => V(...s.at(p)); /* local -> world */
// g057 "At five, you're heavier than the pickup. A T. rex teenager put on around two kilograms a day."
shot('g057', {
  init(T) { const s = prairie(T, 'day'); s.p = s.add(hybrid({ age: 5 })); s.p.position.set(0, 0, 0); s.p.rotation.y = PI / 2;
    s.tr = s.add(pickup(5.8)); s.tr.position.set(0.6, 0, 4.2); s.tr.rotation.y = PI / 2; return s; },
  draw(s, t, i) { florAnimate(i.globalT); s.p.pose(t, 'loopIdle_'); cam(s, t, i, s.at([1.5, 2.2, 17]), s.at([0.5, 1.9, 1.5]), { push: 0.12, side: 1.2, fov: 40 }); },
  overlay(g, t, i) { ageTag(g, t, { age: 'AGE 5', fill: 0.5, at: 0.2 }); power(g, t, '', 'HEAVIER THAN THE PICKUP', { at: wT(i, /^heavier/i, 1.3), out: wT(i, /^two/i, 4.4) - 0.5, y: 230, bigSize: 72 });
    stat(g, t, '~2 KG A DAY', 'T. REX TEENAGER GROWTH', { at: wT(i, /^two/i, 4.4) - 0.1, y: 200 }); },
});
// g058 "You started early. Out on the prairie, you are the biggest thing anyone's ever seen."
shot('g058', {
  init(T) { const s = prairie(T, 'day'); s.p = s.add(hybrid({ age: 5 })); s.p.rotation.y = 1.25;
    s.bis = [[-22, -30], [-18, -34], [25, -40]].map(([x, z], k) => { const b = s.add(creature('bison', { length: 3, ground: true })); b.position.set(x, 0, z); b.rotation.y = 1.2 + k; return b; }); return s; },
  draw(s, t, i) { florAnimate(i.globalT); const d = WALK5 * t, dir = V(Math.sin(1.25), 0, Math.cos(1.25)); s.p.position.set(-14 + dir.x * d, 0, -16 + dir.z * d); s.p.pose(t, 'loopWalk');
    s.bis.forEach((b, k) => animate(b, t + k, { gait: 'idle' }));
    cam(s, t, i, s.at([5, 0.6, 14]), s.at([s.p.position.x * 0.6, 3.5, -10]), { push: 0.05, side: 0.6, fov: 44 }); },
});
/* pronghorn herd running across: each at the trot gait's own ground speed */
function herd(s, n = 9, z0 = -4) { const R = rng(9); s.herd = Array.from({ length: n }, (_, k) => { const m = s.add(creature('pronghorn', { length: 1.4, ground: true })); m.rotation.y = PI / 2; m.o = V(-30 - R() * 14, 0, z0 + (R() - 0.5) * 6); m.ph = R(); return m; }); }
function runHerd(s, t) { s.herd.forEach(m => { const { speed } = animate(m, t + m.ph, { gait: 'trot', freq: 4.2, amp: 1.2 }); m.position.set(m.o.x + speed * t, 0, m.o.z); }); return s.herd[0] ? animate(s.herd[0], t, { gait: 'trot', freq: 4.2, amp: 1.2 }).speed : 0; }
// g059 "You are not the fastest. One morning, a herd of pronghorn passes you like you're parked."
shot('g059', {
  init(T) { const s = prairie(T, 'dawn'); s.p = s.add(hybrid({ age: 5 })); s.p.rotation.y = PI / 2; herd(s, 10, 2.5); return s; },
  draw(s, t, i) { florAnimate(i.globalT); s.p.position.set(-6 + WALK5 * t, 0, -2); s.p.pose(t, 'loopWalk'); const st = wT(i, /^herd/i, 3.1) - 1.2; runHerd(s, Math.max(0, t - st) + 1.2);
    cam(s, t, i, s.at([s.p.position.x + 3, 1.4, 16]), s.at([s.p.position.x + 4, 2.4, -1]), { push: 0.05, side: 0, fov: 46 }); },
});
// g060 "Pronghorn are the fastest land animals in North America. They can hit around 88 kilometers an hour."
shot('g060', {
  init(T) { const s = prairie(T, 'dawn'); herd(s, 10, 0); s.herd.forEach(m => m.o.x += 26); return s; },
  draw(s, t, i) { florAnimate(i.globalT); const v = runHerd(s, t + 3), x = s.herd[0].position.x;
    cam(s, t, i, s.at([x + 2, 0.9, 7.5]), s.at([x + 2, 0.7, 0]), { push: 0.05, side: 0, fov: 40 }); },
  overlay(g, t, i) { stat(g, t, '~88 KM/H', 'FASTEST LAND ANIMAL IN NORTH AMERICA', { at: wT(i, /^88/, 3.6) - 0.15, y: 190 }); },
});
// g061 "You try to keep up for about four seconds. Then you just sit down."
shot('g061', {
  init(T) { const s = prairie(T, 'dawn'); s.p = s.add(hybrid({ age: 5 })); s.p.rotation.y = PI / 2; return s; },
  draw(s, t, i) { florAnimate(i.globalT); const sit = wT(i, /^sit/i, 4.0), stop = sit - 0.6, v = 7, run = Math.min(t, stop), slow = clamp((t - stop) / 0.8);
    const dt = clamp(t - stop, 0, 0.8), x = v * run + v * (dt - dt * dt / 1.6);
    s.p.position.set(-20 + x, 0, 0); blendPose(s.p, t, 'loopRuning', 'loopCreeping', slow, v / (3.0 * L5), 0.2);
    s.p.position.y = -0.3 * ease.inOut(clamp((t - sit) / 0.6)); /* settles onto its belly */
    cam(s, t, i, s.at([s.p.position.x + 5, 2.2, 15]), s.at([s.p.position.x + 1.5, 2.0, 0]), { push: 0, side: 0, fov: 42 }); },
  overlay(g, t, i) { const sit = wT(i, /^sit/i, 4.0), sec = Math.min(4, Math.max(0, (t - 0.2) * 4 / Math.max(1, sit - 0.8))); if (t < sit + 0.6) stat(g, t, `${sec.toFixed(1)} s`, 'KEEPING UP', { at: 0.15, x: E.W - 260, y: 140, size: 64 }); },
});
// g062 "Nobody gave you a pronghorn upgrade. You make a note."
shot('g062', {
  init(T) { const s = prairie(T, 'dawn'); s.p = s.add(hybrid({ age: 5 })); s.p.rotation.y = PI / 2 + 0.4; s.p.position.y = -0.3; s.dust = Array.from({ length: 14 }, (_, k) => { const m = sprite('#d8c09c', 0.3, false); s.add(m); m.k = k; return m; }); return s; },
  draw(s, t, i) { florAnimate(i.globalT); s.p.pose(t + 2, 'loopCreeping', 0.2); s.dust.forEach(m => { m.position.set(40 + m.k * 3 + t * 2, 1 + (m.k % 3), -4 + (m.k % 5) - 2); m.scale.setScalar(4 + m.k % 3); m.material.opacity = 0.2; });
    cam(s, t, i, s.at([-7, 2.6, 9]), s.at([3, 2.3, 0]), { push: 0.15, side: 0.5, fov: 40 }); },
  overlay(g, t, i) { const k = ease.outBack(clamp((t - 0.3) / 0.4)); if (k <= 0) return; const x = E.W - 520, y = 120; g.save(); g.translate(x + 220, y + 120); g.rotate(0.04); g.scale(k, k);
    g.fillStyle = '#f5efdc'; rr(g, -220, -120, 440, 240, 10); g.fill(); g.strokeStyle = 'rgba(80,110,160,.35)'; g.lineWidth = 2; for (let yy = -70; yy < 110; yy += 34) { g.beginPath(); g.moveTo(-200, yy); g.lineTo(200, yy); g.stroke(); }
    g.fillStyle = '#c0392b'; g.fillRect(-170, -120, 3, 240); g.restore();
    text(g, 'NOTE TO SELF', x + 220, y + 40, { size: 30 * k, color: '#3a3a3a', weight: 900, font: 'Nunito', spacing: 3 }); text(g, 'NO PRONGHORN', x + 230, y + 115, { size: 44 * k, color: '#1f2a44', weight: 900, font: 'Nunito' }); text(g, 'UPGRADE', x + 230, y + 168, { size: 44 * k, color: '#1f2a44', weight: 900, font: 'Nunito' });
    stampBox(g, t, '✗', x + 400, y + 200, { at: wT(i, /^upgrade/i, 1.6), size: 70 }); },
});
// ---- the August fire
function fireSet(T, look = 'dusk') {
  const s = prairie(T, look, { sky: ['#5a2a14', '#c4561c', '#f0a040'], fog: ['#a05428', 40, 260] }); s.stage.hemi.color.set('#ffb070'); s.stage.sun.color.set('#ff9a50');
  const rg = s.add(ledge(90, 9, 14, { seed: 6, look })); rg.position.set(0, 0, -70);
  s.flames = []; s.smoke = []; const R = rng(3);
  for (let k = 0; k < 70; k++) { const f = sprite(['#ff7a1a', '#ffb040', '#ff4a10'][k % 3], 0); f.base = V(-40 + R() * 80, 9 + R() * 1.5, -66 + R() * 4); f.ph = R() * 6; f.sz = 3 + R() * 5; s.add(f); s.flames.push(f); }
  for (let k = 0; k < 26; k++) { const m = sprite('#3a2a22', 0, false); m.base = V(-45 + R() * 90, 12, -72 + R() * 6); m.ph = R(); s.add(m); s.smoke.push(m); }
  s.fireL = new THREE.PointLight('#ff6a20', 0, 200, 1); s.fireL.position.set(0, 14, -55); s.add(s.fireL); return s;
}
/* fire grows from k = 0 (a spark) to 1 (the whole ridge) */
function burn(s, t, k) {
  s.flames.forEach((f, j) => { const on = clamp(k * 1.6 - Math.abs(f.base.x) / 40 * 0.6 + 0.1), fl = 0.75 + 0.25 * Math.sin(t * 9 + f.ph) * Math.sin(t * 5.3 + j);
    f.position.copy(f.base).add(V(0, ((t * 1.5 + f.ph) % 3) * on, 0)); f.scale.setScalar(f.sz * on * fl * (1 + k)); f.material.opacity = 0.9 * on; });
  s.smoke.forEach((m, j) => { const u = (t * 0.06 + m.ph) % 1; m.position.copy(m.base).add(V(u * 8, u * 40, 0)); m.scale.setScalar((10 + u * 30) * k); m.material.opacity = 0.55 * k * Math.sin(u * PI); });
  s.fireL.intensity = 80 * k;
}
/* heat-pit white-out: everything hot */
function whiteout(g, t, k) { if (k <= 0) return; const { W, H } = E;
  g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(0,0,0,${k})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'screen'; g.fillStyle = `rgba(255,210,120,${0.75 * k})`; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(255,250,235,${0.55 * k})`; g.fillRect(0, 0, W, H); g.restore();
  for (let i = 0; i < 500; i++) { const x = (i * 7919 + Math.floor(t * 24) * 104729) % W, y = (i * 6271 + Math.floor(t * 24) * 7907) % H; g.fillStyle = `rgba(255,255,255,${0.2 * k})`; g.fillRect(x, y, 3, 3); }
  g.fillStyle = `rgba(0,0,0,${0.6 * k})`; g.fillRect(0, 0, W, 70); g.fillRect(0, H - 70, W, 70);
  text(g, 'HEAT VISION', 70, 36, { size: 30, color: `rgba(255,255,255,${k})`, font: 'DejaVu Sans Mono', weight: 700, align: 'left' }); }
// g063 "Then, in a dry August, the sky turns orange."
shot('g063', {
  init(T) { const s = fireSet(T); s.p = s.add(hybrid({ age: 5 })); s.p.rotation.y = PI + 0.3; return s; },
  draw(s, t, i) { florAnimate(i.globalT); burn(s, t, 0); s.p.pose(t, t > 1.5 ? 'loopLookingUp' : 'loopIdle_');
    cam(s, t, i, s.at([3, 1.2, 10]), s.at([-1, 6, -20]), { push: 0.1, side: 0.6, fov: 46 }); },
  overlay(g, t) { caption(g, t, 'AUGUST', { a: 0.4, b: 3.6 }); },
});
// g064 "Lightning has started a fire on the ridge. Your heat pits go white."
shot('g064', {
  init(T) { const s = fireSet(T); s.p = s.add(hybrid({ age: 5 })); s.p.rotation.y = PI + 0.3; return s; },
  draw(s, t, i) { florAnimate(i.globalT); const lt = wT(i, /^Lightning/i, 0.15); burn(s, t, 0.15 + 0.6 * ease.out(clamp((t - lt - 0.3) / 2.5)) * (t > lt + 0.2 ? 1 : 0)); s.p.pose(t, 'loopIdle_');
    cam(s, t, i, s.at([4, 1.6, 12]), s.at([0, 7, -40]), { push: 0.12, side: 0.4, fov: 44 }); s.bolt = sp(s, P(s, [6, 10, -66])); },
  overlay(g, t, i, s) { const lt = wT(i, /^Lightning/i, 0.15), f = Math.max(0, 1 - Math.abs(t - lt - 0.1) / 0.18);
    if (f > 0) { g.fillStyle = `rgba(255,255,255,${0.5 * f})`; g.fillRect(0, 0, E.W, E.H); const R = rng(4); g.strokeStyle = `rgba(255,255,240,${f})`; g.lineWidth = 6; g.shadowColor = '#bcd4ff'; g.shadowBlur = 30; g.beginPath();
      let x = s.bolt[0] - 120, y = 0; g.moveTo(x, y); while (y < s.bolt[1]) { y += 40 + R() * 40; x += (R() - 0.4) * 60; g.lineTo(Math.min(x, s.bolt[0] + 80), Math.min(y, s.bolt[1])); } g.stroke(); g.shadowBlur = 0; }
    whiteout(g, t, ease.inOut(clamp((t - wT(i, /^white/i, 3.4) + 0.1) / 0.5))); },
});
// g065 "Everything glows at once. You can't see a mouse."
shot('g065', {
  init(T) { const s = fireSet(T); s.p = s.add(hybrid({ age: 5 })); s.p.rotation.y = PI + 0.6; return s; },
  draw(s, t, i) { florAnimate(i.globalT); burn(s, t + 4, 0.85); s.p.pose(t, 'loopLookingDown'); cam(s, t, i, s.at([-3, 3, 8]), s.at([1, 0.5, -6]), { push: 0.1, side: 0.6, fov: 44 }); },
  overlay(g, t, i) { whiteout(g, t, 1); stampBox(g, t, '✗ MOUSE', E.W / 2, E.H * 0.5, { at: wT(i, /^mouse/i, 2.5), size: 60 }); },
});
// g066 "You can't see the creek. Here, you're not the biggest thing."
shot('g066', {
  init(T) { const s = fireSet(T); s.p = s.add(hybrid({ age: 5 })); s.p.rotation.y = PI; s.p.position.set(-4, 0, -9); return s; },
  draw(s, t, i) { florAnimate(i.globalT); burn(s, t + 8, 1); s.p.pose(t, 'loopIdle_');
    cam(s, t, i, s.at([3, 1.2, 4]), s.at([0, 7, -50]), { push: -0.15, side: 1.0, fov: 52 }); },
  overlay(g, t, i) { const c = wT(i, /^creek/i, 0.7); whiteout(g, t, 1 - ease.inOut(clamp((t - c - 0.4) / 0.8))); stampBox(g, t, '✗ CREEK', E.W / 2, E.H * 0.5, { at: c, size: 60 }); },
});
// g067 "You're the one running. And running next to you, in the same direction, is Cinder."
const RUNV = 9;
shot('g067', {
  init(T) { const s = fireSet(T); s.p = s.add(hybrid({ age: 5 })); s.p.rotation.y = PI / 2; s.c = s.add(scorchEar(creature('cougar', { length: 2.2, ground: true }))); s.c.rotation.y = PI / 2; return s; },
  draw(s, t, i) { florAnimate(i.globalT); burn(s, t + 10, 1); const x = -30 + RUNV * t; s.p.position.set(x, 0, -14); s.p.pose(t, 'loopRuning', RUNV / (3.0 * L5));
    const ct = wT(i, /^running/i, 1.8), ck = ease.out(clamp((t - ct + 0.6) / 1.2)); s.c.position.set(x + lerp(-14, 1.5, ck), 0, -8.5); s.c.pose(t, 'Walk', 10); s.c.visible = t > ct - 0.8;
    cam(s, t, i, s.at([x + 1, 1.8, -1]), s.at([x - 0.5, 2.0, -12]), { push: 0, side: 0, fov: 50, shake: 0.04 }); },
  overlay(g, t, i, s) { const ct = wT(i, /^cinder/i, 4.85); if (t > ct - 0.2) { const p = sp(s, s.c.position.clone().add(V(0, 1.1, 0))); leaderTag(g, t, p, [p[0] + 120, E.H * 0.3], 'CINDER', ct - 0.1); } },
});
// ---- the river at night, the fire glow behind
function river(T) { const s = prairie(T, 'dusk', { sky: ['#07070c', '#1a0f12', '#6a2a14'], avoid: (x, z) => Math.abs(z + 6) < 7 });
  s.add(mesh(new THREE.PlaneGeometry(200, 9), new THREE.MeshStandardMaterial({ color: '#1b2630', roughness: 0.05, metalness: 0.8 }), 0, 0.05, -6, false)).rotation.x = -PI / 2;
  s.add(mesh(new THREE.PlaneGeometry(200, 13), M('#3a3128', { roughness: 1 }), 0, 0.03, -6, false)).rotation.x = -PI / 2;
  const glow = new THREE.PointLight('#ff6a20', 60, 300, 1); glow.position.set(0, 25, -140); s.add(glow); s.stage.hemi.intensity *= 0.6; s.stage.sun.intensity *= 0.5; s.stage.sun.color.set('#ff8a50'); s.stage.scene.fog.color.set('#2a1612');
  s.p = s.add(hybrid({ age: 5 })); s.p.position.set(-6, 0, 1); s.p.rotation.y = PI + 0.5;
  s.c = s.add(scorchEar(creature('cougar', { length: 2.2, ground: true }))); s.c.position.set(5, 0, -0.6); s.c.rotation.y = PI - 0.4; return s; }
// g068 "For one night, nobody hunts anybody. You both reach the river."
shot('g068', {
  init(T) { return river(T); },
  draw(s, t, i) { florAnimate(i.globalT); const r = wT(i, /^reach/i, 3.5), k = clamp(t / r); s.p.position.set(-6, 0, lerp(9, 1, k)); s.p.pose(t, t < r ? 'loopWalk' : 'loopEating', t < r ? (8 / r) / WALK5 : 1);
    s.c.position.set(5, 0, lerp(7, -0.6, k)); s.c.pose(t, t < r ? 'Walk' : 'Idle', t < r ? (7.6 / r) / 0.9 : 1);
    cam(s, t, i, s.at([0, 3.5, 17]), s.at([0, 1.8, -2]), { push: 0.15, side: 1.0, fov: 44 }); },
});
// g069 "You both pretend the other one isn't there."
shot('g069', {
  init(T) { const s = river(T); s.p.rotation.y = -2.2; s.c.rotation.y = 2.4; return s; },
  draw(s, t, i) { florAnimate(i.globalT); s.p.pose(t, 'loopIdle_'); s.c.pose(t, 'Idle2');
    cam(s, t, i, s.at([-0.5, 2.4, 14]), s.at([-0.5, 1.6, 0]), { push: 0.12, side: 0.3, fov: 52 }); },
});

// ======================= section 10: trail camera, the viral clip, the county, the scientists =======================
const IRSTAMP = 'HAUGEN RANCH   CAM 03   04:52 AM';
function trailSet(T) { const W = montana(T, { look: 'night' }), s = { stage: W.st, add: W.add }; away(s, 120, 140, PI); clearArea(s, 120, 140, 40, 40);
  s.add(grassField([-30, -30, 30, 30], 5000, { seed: 61, look: 'night', tall: 0.8 }));
  s.tc = s.add(trailCam()); s.tc.position.set(0, 0, 6); s.tc.rotation.y = PI;
  for (let k = -4; k <= 4; k++) if (k) { const p = s.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.2, 8), M('#5a4a38'), k * 3, 0.6, 6)); }
  [0.6, 0.95].forEach(y => s.add(mesh(new THREE.BoxGeometry(24, 0.01, 0.01), M('#555'), 0, y, 6.02, false)));
  const ir = new THREE.SpotLight('#d8e4ff', 120, 40, 0.6, 0.5, 1.2); ir.position.set(0, 0.85, 5.8); ir.target.position.set(0, 2, -10); s.add(ir, ir.target);
  s.pc = s.add(hybrid({ age: 5, skin: 'clear' })); s.pc.position.set(1, 0, -6); s.pc.rotation.y = PI / 2; return s; }
const CAMV = s => [s.at([0, 0.85, 5.7]), s.at([0.5, 2.6, -6])];
/* trail-cam look: half desaturated (the red liver survives), cold, grainy, stamp on top */
function trailIR(g, t, stamp = IRSTAMP) { const { W, H } = E;
  g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(40,55,50,.35)'; g.fillRect(0, 0, W, H); g.restore();
  const f = Math.floor(t * 12); for (let i = 0; i < 2200; i++) { const x = (i * 7919 + f * 104729) % W, y = (i * 6271 + f * 7907) % H; g.fillStyle = i % 2 ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.15)'; g.fillRect(x, y, 2, 2); }
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(0, 0, W, 72); text(g, stamp, 60, 38, { size: 32, color: '#e8e8e8', font: 'DejaVu Sans Mono', weight: 700, align: 'left' }); text(g, 'IR ●', W - 60, 38, { size: 32, color: '#e8e8e8', font: 'DejaVu Sans Mono', weight: 700, align: 'right' }); }
// g070 "The next spring, a trail camera on the Haugen Ranch catches you at 4:52 in the morning."
shot('g070', {
  init(T) { return trailSet(T); },
  draw(s, t, i) { florAnimate(i.globalT); const cut = wT(i, /^4$/, 3.4) - 0.3; s.pc.pose(t, 'loopIdle_');
    if (t < cut) cam(s, t, { dur: cut }, s.at([0.7, 1.05, 7.0]), s.at([0, 0.85, 6]), { push: 0.3, side: 0.2, fov: 36 }); else { const [a, b] = CAMV(s); cam(s, t - cut, { dur: 3 }, a, b, { push: 0.03, side: 0, fov: 58 }); } },
  overlay(g, t, i) { if (t >= wT(i, /^4$/, 3.4) - 0.3) trailIR(g, t); else caption(g, t, 'NEXT SPRING', { a: 0.3, b: 2.8 }); },
});
// g071 "You're standing still, so you're mostly clear."
shot('g071', {
  init(T) { return trailSet(T); },
  draw(s, t, i) { florAnimate(i.globalT); s.pc.pose(t + 3, 'loopIdle_'); const [a, b] = CAMV(s); cam(s, t, i, a, b, { push: 0.15, side: 0, fov: 58 }); },
  overlay(g, t, i) { trailIR(g, t); stampBox(g, t, 'MOSTLY CLEAR', E.W / 2, E.H * 0.8, { at: wT(i, /^clear/i, 2.2), color: ORANGE, size: 46 }); },
});
// g072 "The camera catches a backpack-shaped red liver, walking."
shot('g072', {
  init(T) { const s = trailSet(T); s.pc.position.set(-8, 0, -6); return s; },
  draw(s, t, i) { florAnimate(i.globalT); s.pc.position.x = -8 + WALK5 * t * 0.6; s.pc.pose(t, 'loopWalk', 0.6); const [a, b] = CAMV(s); cam(s, t, i, a, b, { push: 0.05, side: 0, fov: 58 });
    s.lv = s.pc.parts.liver ? sp(s, s.pc.parts.liver.getWorldPosition(V())) : null; },
  overlay(g, t, i, s) { trailIR(g, t); if (s.lv) { const a = wT(i, /^liver/i, 3.3), k = ease.out(clamp((t - a + 0.4) / 0.4)); if (k > 0) { g.strokeStyle = '#ff3a2a'; g.lineWidth = 6; g.beginPath(); g.arc(s.lv[0], s.lv[1], 90 * k + 20, 0, 7); g.stroke(); leaderTag(g, t, [s.lv[0], s.lv[1] - 110], [s.lv[0] + 200, E.H * 0.22], 'LIVER', a); } } },
});
/* a social video post with a snapshot of the frame underneath */
function post(g, t, { views = null, comments = [], scale = 1, at = 0 } = {}) {
  const k = ease.out(clamp((t - at) / 0.5)); if (k <= 0) return; const { W, H } = E;
  const snap = document.createElement('canvas'); snap.width = W / 2; snap.height = H / 2; snap.getContext('2d').drawImage(g.canvas, 0, 0, snap.width, snap.height);
  g.fillStyle = `rgba(10,12,16,${0.85 * k})`; g.fillRect(0, 0, W, H);
  const w = 1000 * scale, h = 560 * scale + 260, x = W / 2 - w / 2 - (comments.length ? 260 : 0), y = H / 2 - h / 2 + (1 - k) * 40;
  g.save(); g.globalAlpha *= k; rr(g, x, y, w, h, 28); g.fillStyle = '#ffffff'; g.fill(); g.drawImage(snap, x + 20, y + 120, w - 40, (w - 40) * 9 / 16);
  g.fillStyle = '#c9a26b'; g.beginPath(); g.arc(x + 62, y + 60, 34, 0, 7); g.fill(); g.restore();
  text(g, 'D', x + 62, y + 60, { size: 36, color: '#fff', weight: 900, font: 'Nunito', alpha: k }); text(g, 'Dale', x + 112, y + 46, { size: 30, color: '#222', weight: 900, font: 'Nunito', align: 'left', alpha: k });
  text(g, 'Garfield County, MT', x + 112, y + 80, { size: 22, color: '#777', weight: 700, font: 'Nunito', align: 'left', alpha: k });
  const ty = y + 120 + (w - 40) * 9 / 16 + 56; text(g, 'Biggest Turkey in Garfield County', x + 30, ty, { size: 44, color: '#111', weight: 900, font: 'Nunito', align: 'left', alpha: k });
  if (views !== null) text(g, `${Math.round(views).toLocaleString('en-US')} views`, x + 30, ty + 56, { size: 34, color: '#d02a2a', weight: 900, font: 'Nunito', align: 'left', alpha: k });
  comments.forEach(([str, a], j) => { const q = ease.outBack(clamp((t - a) / 0.3)); if (q <= 0) return; const cx = x + w + 40, cy = y + 40 + j * 118; g.save(); g.translate(cx, cy); g.scale(q, q); rr(g, 0, 0, 500, 96, 18); g.fillStyle = '#ffffff'; g.fill(); g.restore();
    text(g, str, cx + 30 * q, cy + 48 * q, { size: 38 * q, color: /fake/i.test(str) ? '#d02a2a' : '#222', weight: 900, font: 'Nunito', align: 'left' }); });
}
// g073 "And a pale patch on a neck. Uncle Dale posts it online."
shot('g073', {
  init(T) { const s = trailSet(T); s.pc.position.set(1, 0, -6); return s; },
  draw(s, t, i) { florAnimate(i.globalT); s.pc.pose(1.5, 'loopIdle_'); const [a, b] = CAMV(s), pp = s.pc.parts.patch ? s.pc.parts.patch.getWorldPosition(V()) : s.pc.position; const k = ease.inOut(clamp(t / 1.5));
    cam(s, t, i, a, b.map((v, j) => lerp(v, pp.toArray()[j], k)), { push: 0.25 * k, side: 0, fov: lerp(58, 30, k) }); s.pp = sp(s, pp); },
  overlay(g, t, i, s) { trailIR(g, t, IRSTAMP + '   ▌▌ PAUSED'); const a = wT(i, /^patch/i, 0.5); if (t > a) { g.strokeStyle = '#ff3a2a'; g.lineWidth = 6; g.beginPath(); g.arc(s.pp[0], s.pp[1], 70, 0, 7 * ease.out(clamp((t - a) / 0.4))); g.stroke(); }
    post(g, t, { at: wT(i, /^posts/i, 3.4) - 0.1 }); },
});
// g074 "He calls it Biggest Turkey in Garfield County."
shot('g074', {
  init(T) { return trailSet(T); },
  draw(s, t, i) { florAnimate(i.globalT); s.pc.pose(1.5, 'loopIdle_'); const [a, b] = CAMV(s); cam(s, 0, i, a, b, { push: 0, side: 0, fov: 58 }); },
  overlay(g, t) { trailIR(g, t); post(g, 9, { views: lerp(12, 980, clamp(t / 4)), scale: 1 + 0.02 * t }); },
});
// g075 "20 million people watch it. Most of them say it's fake."
shot('g075', {
  init(T) { return trailSet(T); },
  draw(s, t, i) { florAnimate(i.globalT); s.pc.pose(1.5, 'loopIdle_'); const [a, b] = CAMV(s); cam(s, 0, i, a, b, { push: 0, side: 0, fov: 58 }); },
  overlay(g, t, i) { trailIR(g, t); const m = wT(i, /^million/i, 0.4), f = wT(i, /^fake/i, 3.7);
    post(g, 9, { views: 20000000 * ease.inOut(clamp((t + 0.3) / (m + 0.9))), scale: 0.85 + 0.015 * t, comments: [['FAKE', f - 0.2], ['that\'s CGI', f - 0.6], ['FAKE!!', f], ['a turkey??', f + 0.25], ['fake. obviously.', f + 0.45]] }); },
});
// g076 "Then the TV vans arrive in Jordan. The county meets in the school gym."
function town(T) { const W = montana(T, { look: 'day' }), s = { stage: W.st, add: W.add }; away(s, 200, -200, 0); clearArea(s, 200, -200, 50, 30); const R = rng(8);
  s.add(mesh(new THREE.PlaneGeometry(120, 10), M('#4a4846', { roughness: 0.95 }), 0, 0.02, 0, false)).rotation.x = -PI / 2;
  [-1, 1].forEach(sd => s.add(mesh(new THREE.PlaneGeometry(120, 3), M('#a39b8e'), 0, 0.06, sd * 6.5, false)).rotation.x = -PI / 2);
  for (let k = 0; k < 9; k++) { const w = 7 + R() * 4, h = 4 + R() * 3, x = -40 + k * 10, c = ['#9a6b4a', '#b8a58a', '#6f7f8a', '#a8473a', '#c9b48e'][k % 5];
    s.add(mesh(new THREE.BoxGeometry(w, h, 8), M(c), x, h / 2, -12)); s.add(mesh(new THREE.BoxGeometry(w, 1.2, 0.3), M(c), x, h + 0.6, -8)); /* false front */
    for (let j = 0; j < 2; j++) s.add(mesh(new THREE.PlaneGeometry(1.4, 1.6), M('#1e2a33', { roughness: 0.2, metalness: 0.5 }), x - w / 4 + j * w / 2, 1.8, -7.98, false));
    s.add(mesh(new THREE.BoxGeometry(w, 0.15, 1.6), M('#5a4a3a'), x, 3.0, -7.2)); }
  s.vans = [[-8, 3.2, '#e8e8e8', '#c0392b'], [2, 3.3, '#f2f2ee', '#2a6fb0'], [12, 3.1, '#e2e2dc', '#e08a1a']].map(([x, z, body, stripe]) => { const g = new THREE.Group(); s.add(g); g.position.set(x - 30, 0, z);
    g.add(mesh(new THREE.BoxGeometry(5.6, 2.3, 2.1), M(body, { roughness: 0.5 }), 0, 1.55, 0)); g.add(mesh(new THREE.BoxGeometry(5.62, 0.3, 2.12), M(stripe), 0, 1.3, 0));
    g.add(mesh(new THREE.BoxGeometry(1.2, 0.9, 2.0), M('#20252b', { roughness: 0.1, metalness: 0.6 }), 2.3, 2.1, 0));
    [[-1.8, 1], [-1.8, -1], [1.8, 1], [1.8, -1]].forEach(([wx, wz]) => { const w = g.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 16), M('#151515'), wx, 0.42, wz)); });
    g.children.slice(-4).forEach(w => w.rotation.x = PI / 2);
    g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 8), M('#bbb', { metalness: 0.7 }), -1.5, 3.9, 0)); const d = new THREE.Mesh(new THREE.SphereGeometry(0.6, 20, 10, 0, PI * 2, 0, 1), M('#eee', { side: THREE.DoubleSide })); d.position.set(-0.6, 2.9, 0); d.rotation.set(-1.0, 0, 0.5); g.add(d);
    g.target = x; return g; });
  return s; }
shot('g076', {
  init(T) { return town(T); },
  draw(s, t, i) { s.vans.forEach((v, k) => { const arr = 1.2 + k * 0.5; v.position.x = v.target - 30 * (1 - ease.out(clamp(t / arr))); });
    cam(s, t, i, s.at([20, 2.2, 16]), s.at([-2, 2, 0]), { push: 0.12, side: 1.5, fov: 42 }); },
  overlay(g, t, i) { caption(g, t, 'JORDAN, MONTANA', { a: 0.3, b: wT(i, /^county/i, 3.1) - 0.1 }); caption(g, t, 'COUNTY MEETING · SCHOOL GYM', { a: wT(i, /^county/i, 3.1) + 0.1 }); },
});
// ---- the school gym meeting
function gym(T) { const st = T.stage({ sky: '#2a2624', fog: [18, 40], fogColor: '#2a2624', keyColor: '#fff2dc', keyIntensity: 1.2, keyPos: [2, 8, 6], ambient: 0.75, ambientSky: '#fff4e0', shadowSize: 10, bloom: 0.15 }), s = { stage: st, add: st.add };
  const wood = canvasTex(512, 512, (c, w, h) => { const R = rng(2); for (let y = 0; y < h; y += 16) { c.fillStyle = `rgb(${190 + R() * 30 | 0},${140 + R() * 25 | 0},${85 + R() * 20 | 0})`; c.fillRect(0, y, w, 16); c.fillStyle = 'rgba(80,50,20,.3)'; c.fillRect(0, y, w, 1); for (let x = (R() * 200) | 0; x < w; x += 180 + R() * 120) c.fillRect(x, y, 1, 16); } c.strokeStyle = '#e8e2d0'; c.lineWidth = 6; c.beginPath(); c.arc(w / 2, h / 2, 120, 0, 7); c.stroke(); });
  wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(2, 2);
  s.add(mesh(new THREE.PlaneGeometry(30, 30), M('#ffffff', { map: wood, roughness: 0.35 }), 0, 0, 0, false)).rotation.x = -PI / 2;
  [[0, 5, -10, 30, 10, 0.3], [-12, 5, 0, 0.3, 10, 30], [12, 5, 0, 0.3, 10, 30]].forEach(([x, y, z, w, h, d]) => s.add(mesh(new THREE.BoxGeometry(w, h, d), M('#c9c2b0'), x, y, z, false)));
  s.add(mesh(new THREE.BoxGeometry(1.8, 1.05, 0.05), M('#fafafa'), 0, 4.6, -9.6)); s.add(mesh(new THREE.TorusGeometry(0.23, 0.02, 6, 20), M('#e05a1a'), 0, 4.0, -9.2)).rotation.x = PI / 2;
  s.add(mesh(new THREE.PlaneGeometry(6, 1.0), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 170, (c, w, h) => { c.fillStyle = '#7a1e1e'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 92px sans-serif'; c.textAlign = 'center'; c.fillText('COUNTY MEETING', w / 2, 122); }) }), 0, 6.4, -9.8, false));
  const chairM = M('#6a6e72', { metalness: 0.5, roughness: 0.4 });
  for (let r = 0; r < 4; r++) for (let k = -5; k <= 5; k++) { const x = k * 0.9, z = 1 + r * 1.2; s.add(mesh(new THREE.BoxGeometry(0.45, 0.04, 0.42), chairM, x, 0.45, z)); s.add(mesh(new THREE.BoxGeometry(0.45, 0.4, 0.03), chairM, x, 0.68, z + 0.2)); }
  s.add(mesh(new THREE.BoxGeometry(2.4, 0.9, 0.7), M('#6b4a2e'), 0, 0.45, -4)); s.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.4, 8), M('#222'), 1.6, 0.7, -2.4));
  s.crowd = []; const R = rng(4); for (let k = 0; k < 7; k++) { const p = s.add(k % 3 === 0 ? paleo() : dale()); p.position.set(-4.5 + k * 1.5 + R() * 0.3, 0, 6.6 + (k % 2) * 0.8); p.rotation.y = PI; p.ph = R() * 5; s.crowd.push(p); }
  s.board = [-1.6, 1.6].map(x => { const p = s.add(dale()); p.position.set(x, 0, -4.6); p.ph = x; return p; });
  s.r = s.add(ruby(14)); s.r.position.set(1.4, 0, 3.4); s.r.rotation.y = PI; return s; }
const gymLife = (s, t) => { s.crowd.forEach(p => p.act(t + p.ph, 'idle')); s.board.forEach(p => p.act(t + p.ph, 'idle')); };
// g077 "Catch it or leave it be. Ruby is 14 now."
shot('g077', {
  init(T) { return gym(T); },
  draw(s, t, i) { gymLife(s, t); s.r.act(t, 'idle'); cam(s, t, i, [3.2, 1.9, 9.5], [0.3, 1.3, 0], { push: 0.15, side: 0.6, fov: 44 }); s.rp = sp(s, V(1.4, 1.7, 3.4)); },
  overlay(g, t, i, s) { choiceMenu(g, t, { title: 'THE COUNTY DECIDES', options: ['CATCH IT', 'LEAVE IT BE'], at: wT(i, /^Catch/i, 0.15), x: 70, y: 110 });
    nameTag(g, t, 'RUBY HAUGEN, 14', '', { at: wT(i, /^Ruby/i, 2.5), x: s.rp[0] + 40, y: s.rp[1] - 120 }); },
});
// g078 "She stands up. He's lived here five years."
shot('g078', {
  init(T) { return gym(T); },
  draw(s, t, i) { gymLife(s, t); const a = V(1.4, 0, 3.4), b = V(1.6, 0, -2.0), v = 1.25, T0 = 0.2, d = a.distanceTo(b); const u = clamp((t - T0) * v / d);
    s.r.position.lerpVectors(a, b, u); s.r.rotation.y = PI; if (u > 0 && u < 1) s.r.act(t, 'walk', { speed: v }); else s.r.act(t, 'idle');
    cam(s, t, i, [3.4, 1.55, -4.4], [s.r.position.x, 1.35, s.r.position.z], { push: 0.1, side: 0.3, fov: 40 }); s.rp = sp(s, s.r.position.clone().add(V(0, 1.55, 0))); },
  overlay(g, t, i, s) { bubble(g, t, '"He\'s lived here five years."', wT(i, /^He's/i, 2.2) - 0.1, s.rp, { dx: -220, dy: -80 }); },
});
// g079 "He's never hurt anybody. He grew his own tail back."
shot('g079', {
  init(T) { const s = gym(T); s.r.position.set(1.6, 0, -2.0); return s; },
  draw(s, t, i) { gymLife(s, t); s.r.act(t, 'idle'); s.r.rotation.y = PI + 0.25 * Math.sin(t * 0.8);
    cam(s, t, i, [1.0, 1.5, -6.5], [1.6, 1.4, -2.0], { push: 0.15, side: 0.3, fov: 38 }); s.rp = sp(s, V(1.6, 1.55, -2.0)); },
  overlay(g, t, i, s) { const b = wT(i, /^grew/i, 1.8) - 0.3; if (t < b) bubble(g, t, '"He\'s never hurt anybody."', 0.05, s.rp, { dx: 260, dy: -90 }); else bubble(g, t, '"He grew his own tail back."', b, s.rp, { dx: 260, dy: -90 }); },
});
// g080 "The vote is close. You stay."
shot('g080', {
  init(T) { return gym(T); },
  draw(s, t, i) { gymLife(s, t); s.r.position.set(1.6, 0, -2.0); s.r.act(t, 'idle'); cam(s, t, i, [0, 3.2, 11], [0, 1.4, 0], { push: 0.1, side: 0.5, fov: 46 }); },
  overlay(g, t, i) { const k = ease.out(clamp((t - 0.1) / 0.4)); if (k <= 0) return; const x = E.W / 2 - 520, y = 150, w = 1040; g.save(); g.globalAlpha *= k; rr(g, x, y, w, 330, 24); g.fillStyle = 'rgba(14,20,30,.9)'; g.fill(); g.restore();
    text(g, 'THE VOTE', E.W / 2, y + 50, { size: 34, color: ORANGE, weight: 900, font: 'Nunito', spacing: 6, alpha: k });
    [['LEAVE IT BE', 0.52, '#3aa86a'], ['CATCH IT', 0.48, '#c0392b']].forEach(([lab, v, c], j) => { const yy = y + 110 + j * 100, f = v * ease.out(clamp((t - 0.4) / 1.4));
      text(g, lab, x + 40, yy + 30, { size: 38, color: '#fff', weight: 900, font: 'Nunito', align: 'left', alpha: k }); rr(g, x + 330, yy, 660 * f / 0.55, 60, 12); g.fillStyle = c; g.fill(); });
    stampBox(g, t, '✓ YOU STAY', E.W / 2, y + 420, { at: wT(i, /^stay/i, 2.0) - 0.15, color: '#2a9a4a', size: 66, fill: 'rgba(255,255,255,.92)' }); },
});
// ---- the scientists at the ranch
function sci(T) { const s = prairie(T, 'day'); s.p = s.add(hybrid({ age: 5 })); s.p.position.set(0, 0, 0); s.p.rotation.y = PI / 2;
  s.pc = s.add(hybrid({ age: 5, skin: 'clear' })); s.pc.position.copy(s.p.position); s.pc.rotation.y = s.p.rotation.y; s.pc.visible = false;
  s.sc = [paleo(), paleo()].map((m, k) => { s.add(m); return m; }); s.truck = s.add(pickup(5.8)); s.truck.position.set(-6, 0, 12); s.truck.rotation.y = 0.4;
  const tape = s.add(mesh(new THREE.BoxGeometry(1, 0.012, 0.03), M('#f2c81a', { emissive: '#3a2a00' }), 0, 0, 0, false)); s.tape = tape; return s; }
// g081 "A week later, scientists arrive with tape measures."
shot('g081', {
  init(T) { return sci(T); },
  draw(s, t, i) { florAnimate(i.globalT); s.p.pose(t, 'loopIdle_'); s.sc.forEach((m, k) => { const a = V(-4 + k * 1.2, 0, 11), b = V(-1 + k * 1.6, 0, 4.2), v = 1.3, u = clamp(t * v / a.distanceTo(b)); m.position.lerpVectors(a, b, u); m.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); if (u < 1) m.act(t, 'walk', { speed: v }); else m.act(t, 'idle'); });
    const h = s.sc[0].position, h2 = s.sc[1].position; s.tape.position.set((h.x + h2.x) / 2, 0.95, (h.z + h2.z) / 2); s.tape.scale.x = Math.max(0.3, h.distanceTo(h2)); s.tape.rotation.y = -Math.atan2(h2.z - h.z, h2.x - h.x);
    cam(s, t, i, s.at([-6, 2.0, 16]), s.at([0, 2, 2]), { push: 0.15, side: 1, fov: 44 }); },
  overlay(g, t) { caption(g, t, 'A WEEK LATER', { a: 0.2, b: 2.6 }); },
});
/* the 1902 skull cast: the T. rex head in plaster, everything behind the neck clipped away */
function skullCast(s) { const r = creature('trex', { length: 9, ground: true }), plane = new THREE.Plane(V(0, 0, 1), 0); r.pose(0, 'loopIdle'); s.add(r);
  r.traverse(o => { if (o.isMesh) o.material = new THREE.MeshStandardMaterial({ color: '#e6dcc6', roughness: 0.85, clippingPlanes: [plane], side: THREE.DoubleSide }); });
  s.stage.composer.renderer.localClippingEnabled = true; s.cast = r; s.castPlane = plane; return r; }
function placeCast(s) { const r = s.cast; r.updateMatrixWorld(true); let hb; r.traverse(o => { if (!hb && o.isBone && /Head_Top/.test(o.name)) hb = o; });
  const hp = s.G.worldToLocal(hb.getWorldPosition(V())), wantL = V(3.6, 2.1, 2.4); r.position.add(wantL.sub(hp)); r.updateMatrixWorld(true); const want = hb.getWorldPosition(V());
  const n = V(0, 0, 1).applyQuaternion(r.getWorldQuaternion(new THREE.Quaternion())), cut = want.clone().addScaledVector(n, -1.6); s.castPlane.setFromNormalAndCoplanarPoint(n, cut); }
// g082 "They hold your skull up against a cast of the T. rex dug up a few miles away in 1902."
shot('g082', {
  init(T) { const s = sci(T); skullCast(s); s.cast.rotation.y = PI / 2; placeCast(s); return s; },
  draw(s, t, i) { florAnimate(i.globalT); s.p.pose(t, 'loopIdle_'); s.tape.visible = false; s.sc[0].position.set(2.9, 0, 3.7); s.sc[1].position.set(4.4, 0, 3.7); s.sc.forEach((m, k) => { m.rotation.y = PI + (k ? -0.4 : 0.4); m.act(t + k, 'idle'); });
    const hd = s.p.parts.head.getWorldPosition(V()); cam(s, t, i, s.at([2.6, 2.6, 10.5]), [hd.x * 0.5 + P(s, [3.6, 2.1, 2.4]).x * 0.5, 2.2, hd.z * 0.5 + P(s, [3.6, 2.1, 2.4]).z * 0.5], { push: 0.15, side: 0.6, fov: 40 });
    s.cp = sp(s, P(s, [3.6, 2.6, 2.4])); s.hp = sp(s, hd); },
  overlay(g, t, i, s) { leaderTag(g, t, s.cp, [s.cp[0] + 160, E.H * 0.16], '1902 T. REX CAST', wT(i, /^cast/i, 1.7)); leaderTag(g, t, s.hp, [s.hp[0] - 200, E.H * 0.22], 'YOU', 0.4); },
});
// g083 "The tape measure says T. rex. The scanner says frog."
shot('g083', {
  init(T) { return sci(T); },
  draw(s, t, i) { florAnimate(i.globalT); const f = wT(i, /^scanner/i, 2.3); s.p.pose(t, 'loopIdle_'); s.pc.pose(t, 'loopIdle_'); s.p.visible = t < f + 0.2; s.pc.visible = !s.p.visible;
    s.sc[0].position.set(1.5, 0, 3.5); s.sc[0].rotation.y = PI + 0.3; s.sc[0].act(t, 'idle'); s.sc[1].visible = false; s.tape.visible = false;
    cam(s, t, i, s.at([-1.5, 2.6, 11]), s.at([0, 2.0, 0]), { push: 0.12, side: 0.6, fov: 44 }); },
  overlay(g, t, i) { const a = wT(i, /^T$/, 0.7), b = wT(i, /^frog/i, 0.85 + 2);
    const card = (x, head, big, c, at) => { const k = ease.outBack(clamp((t - at) / 0.35)); if (k <= 0) return; g.save(); g.translate(x, 210); g.scale(k, k); rr(g, -300, -110, 600, 220, 24); g.fillStyle = 'rgba(14,20,30,.9)'; g.fill(); g.lineWidth = 6; g.strokeStyle = c; g.stroke(); g.restore();
      text(g, head, x, 210 - 50 * k, { size: 32 * k, color: ORANGE, weight: 900, font: 'Nunito', spacing: 4 }); text(g, big, x, 210 + 25 * k, { size: 76 * k, color: '#fff', weight: 900, font: 'Nunito' }); };
    card(E.W * 0.3, 'TAPE MEASURE SAYS', 'T. REX', '#f2c81a', a - 0.1); card(E.W * 0.7, 'SCANNER SAYS', 'FROG', '#7fe0a0', b - 0.15); },
});
// g084 "They're quiet for a long time."
shot('g084', {
  init(T) { return sci(T); },
  draw(s, t, i) { florAnimate(i.globalT); s.p.pose(t, 'loopIdle_'); s.tape.visible = false; s.sc.forEach((m, k) => { m.position.set(2.2 + k * 1.4, 0, 4.6); m.rotation.y = PI + 0.2 - k * 0.3; m.act(t * 0.4 + k, 'idle'); });
    cam(s, t, i, s.at([-4, 2.4, 12]), s.at([1.5, 2.0, 1.5]), { push: 0.08, side: 0.4, fov: 42 }); },
});
