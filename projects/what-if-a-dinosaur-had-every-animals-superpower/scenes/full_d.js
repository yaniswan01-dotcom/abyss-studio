// Sections 5 and 6 (g015–g036, 164.6–262.2 s): power 2 heat pits (rattlesnake, heat vision, Cinder, the 2017 fire, the swat into the creek,
// lesson 2), then age 1: over the pickup's hood, the barbed-wire fence, the tail tip, the axolotl explainer, the tail back, Dale's fence.
// Beat times inside each shot come from timeline/words.json (t = seconds since the shot start).
import * as THREE from 'three';
import { registerShot, E, ease, prog, clamp, lerp, text, rng, rr } from '/engine/core.js';
import { canvasTex } from '/engine/three-kit.js';
import { nameTag, ageTag, stampBox, lessonTag } from '/engine/hud2d.js';
import { creature } from '/project/scenes/models.js';
import { hybrid } from '/project/scenes/hybrid.js';
import { dale, stockTrailer } from '/project/scenes/people.js';
import { montana, boulder, ledge, RANCH } from '/project/scenes/montana.js';
import { V, cam, scr, mesh } from '/project/scenes/sets.js';
import { grassField, sage, straw, florAnimate } from '/project/scenes/flora.js';
import { realize, seaFloor } from '/project/scenes/real.js';
import { animate } from '/project/scenes/animal_motion.js';
import { scorchEar } from '/project/scenes/cast_animals.js';
import { cleanPickup, power, caption, blendPose, away, world, sway, grp, clearArea, noiseTex, fade, M, meshes } from '/project/scenes/full_b.js';

const PI = Math.PI, ORANGE = '#f2a33a', GREEN = '#5fd16a';
const shot = (id, def) => registerShot(id, { kind: '3d', ...def });
const bone = (m, re) => { let b = null; m.traverse(o => { if (!b && o.isBone && re.test(o.name)) b = o; }); return b; };
const P3 = (s, o) => scr(s, ...o.getWorldPosition(V()).toArray());

// ---------- heat vision (as in s06): hot things glow white-orange by facing, everything else cold navy ----------
function heatMat(hot) {
  const m = new THREE.MeshStandardMaterial({ color: '#000000', roughness: 1, metalness: 0, fog: !hot, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `
    float f = clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0);
    totalEmissiveRadiance = ${hot
      ? 'f < 0.5 ? mix(vec3(0.45, 0.02, 0.16), vec3(1.3, 0.45, 0.04), f / 0.5) : mix(vec3(1.3, 0.45, 0.04), vec3(1.7, 1.5, 0.85), (f - 0.5) / 0.5)'
      : 'mix(vec3(0.015, 0.012, 0.06), vec3(0.11, 0.07, 0.3), f * f)'};`); };
  m.customProgramCacheKey = () => 'heat' + hot; return m;
}
/* call once at the end of init with the hot objects */
function heatSetup(s, hotObjs) {
  const hot = new Set(); hotObjs.forEach(h => h.traverse(o => hot.add(o)));
  s.meshes = []; s.stage.scene.traverse(o => { if (o.isMesh || o.isPoints || o.isSprite) s.meshes.push([o, o.material, hot.has(o)]); if (o.isLight) o.userData.vis = o.visible; });
  s.hot = heatMat(true); s.cold = heatMat(false); s.bg = s.stage.scene.background; s.fogC = s.stage.scene.fog ? s.stage.scene.fog.color.clone() : null;
}
function thermal(s, on) {
  if (s.th === on) return; s.th = on; const sc = s.stage.scene;
  s.meshes.forEach(([o, m, hot]) => { if (o.isPoints || o.isSprite) { o.visible = !on; return; } o.material = on ? (hot ? s.hot : s.cold) : m; });
  sc.background = on ? new THREE.Color('#07051a') : s.bg; if (sc.fog) sc.fog.color.set(on ? '#0b0826' : s.fogC);
  sc.traverse(o => { if (o.isLight) o.visible = on ? false : o.userData.vis ?? true; });
}
function heatFrame(g, t, at) { /* vignette, scanlines, HOT/COLD scale */
  const a = prog(t, at, at + 0.3); if (a <= 0) return; g.save(); g.globalAlpha *= a;
  const v = g.createRadialGradient(E.W / 2, E.H / 2, E.H * 0.35, E.W / 2, E.H / 2, E.W * 0.62); v.addColorStop(0, 'rgba(5,3,20,0)'); v.addColorStop(1, 'rgba(5,3,20,.85)'); g.fillStyle = v; g.fillRect(0, 0, E.W, E.H);
  g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = (t * 60) % 6; y < E.H; y += 6) g.fillRect(0, y, E.W, 2);
  const x = E.W - 110, y0 = 200, h = 520, gr = g.createLinearGradient(0, y0, 0, y0 + h); ['#fff4c8', '#ffb020', '#e0401a', '#6a0a3a', '#1c1250', '#07051a'].forEach((c, i) => gr.addColorStop(i / 5, c));
  g.fillStyle = gr; g.fillRect(x, y0, 26, h); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.strokeRect(x, y0, 26, h);
  text(g, 'HOT', x + 13, y0 - 28, { size: 24, color: '#ffe9b0', weight: 900, font: 'Nunito' }); text(g, 'COLD', x + 13, y0 + h + 28, { size: 24, color: '#8f86d8', weight: 900, font: 'Nunito' });
  g.restore();
}
const flash = (g, t, at, col = 'rgba(255,190,120,') => { const f = Math.max(0, 1 - Math.abs(t - at) / 0.22); if (f > 0) { g.fillStyle = `${col}${0.75 * f})`; g.fillRect(0, 0, E.W, E.H); } };
/* small floating label (thermal tags, part names) */
function tag(g, t, str, x, y, at, { col = '#ffffff', size = 30 } = {}) { const k = ease.out(prog(t, at, at + 0.3)); if (k <= 0) return;
  text(g, str, x, y - 10 * (1 - k), { size, font: 'Montserrat', weight: 700, spacing: 5, color: col, alpha: k, glow: 14, glowColor: 'rgba(0,0,0,.9)' }); }
/* leader line from a point to a label */
function lead(g, t, [x, y], dx, dy, str, at, { col = '#ffffff', sub = '' } = {}) {
  const k = ease.out(prog(t, at, at + 0.35)); if (k <= 0) return; const ex = x + dx * k, ey = y + dy * k;
  g.save(); g.strokeStyle = col; g.lineWidth = 3; g.globalAlpha *= Math.min(1, k * 2); g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.lineTo(ex + Math.sign(dx || 1) * 40, ey); g.stroke();
  g.fillStyle = col; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.restore();
  const al = dx >= 0 ? 'left' : 'right', tx = ex + Math.sign(dx || 1) * 54;
  text(g, str, tx, ey, { size: 34, font: 'Montserrat', weight: 700, spacing: 5, align: al, color: col, alpha: k, glow: 16, glowColor: 'rgba(0,0,0,.9)' });
  if (sub) text(g, sub, tx, ey + 40, { size: 24, font: 'Montserrat', weight: 600, spacing: 3, align: al, color: ORANGE, alpha: k, glow: 12, glowColor: 'rgba(0,0,0,.9)' });
}
/* dark rounded data card at the top: small orange line + big white line */
function card(g, t, top, big, { at = 0, out = 99, y = 70, w = 980, bigSize = 64 } = {}) {
  const k = ease.out(prog(t, at, at + 0.35)) * (1 - prog(t, out, out + 0.3)); if (k <= 0) return;
  g.save(); g.globalAlpha *= k; const h = top ? 170 : 120, x = E.W / 2 - w / 2, yy = y + (1 - k) * 12;
  g.fillStyle = 'rgba(10,14,20,.8)'; rr(g, x, yy, w, h, 22); g.fill(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; g.stroke(); g.restore();
  if (top) text(g, top, E.W / 2, y + 46, { size: 32, font: 'Nunito', weight: 900, color: ORANGE, alpha: k, spacing: 5 });
  text(g, big, E.W / 2, y + (top ? 112 : 62), { size: bigSize, font: 'Nunito', weight: 900, color: '#fff', alpha: k, spacing: 2 });
}
/* Cinder: the rigged cougar with the burned left ear tip; the clips carry root motion, so hold the hips over the group */
const cinder = (L = 2.2) => { const c = creature('cougar', { length: L, ground: true }); scorchEar(c); return c; };
function inPlace(c) { c.updateMatrixWorld(true); const h = c.hip ||= c.getObjectByProperty('isBone', true), w = h.getWorldPosition(V()), r = c.localToWorld(V(0, 0, 0)); c.position.x -= w.x - r.x; c.position.z -= w.z - r.z; }
/* rotate bone b by angle a about a world axis, on top of its pose */
function turnW(b, axis, a) { if (!b || !a) return; b.updateMatrixWorld(true); const pw = b.parent.getWorldQuaternion(new THREE.Quaternion()), w = b.getWorldQuaternion(new THREE.Quaternion());
  w.premultiply(new THREE.Quaternion().setFromAxisAngle(axis, a)); b.quaternion.copy(pw.invert().multiply(w)); b.updateMatrixWorld(true); }
const CV = 0.9; /* Cinder's Walk ground speed (m/s), as in the sample */

// ======================= the ranch at night (g015, g016, g020, g021) =======================
const TRL = [-7, 7], HAT = [-5.0, 0, 9.7];
function ranchNight(T) {
  const s = world(T, 'night'); s.stage.scene.environmentIntensity = 0.15;
  const tr = s.add(stockTrailer(5)); tr.position.set(TRL[0], 0, TRL[1]); tr.rotation.y = PI / 2 - 0.2;
  const st = s.add(straw(0.9, 700, { seed: 4, look: 'night' })); st.position.set(HAT[0] - 0.8, 0, HAT[2] - 0.6);
  s.h = s.add(hybrid({ age: 'hatchling' })); s.h.position.set(...HAT); s.h.rotation.y = 1.2;
  const moon = new THREE.PointLight('#b8c8ff', 6, 6, 1.5); moon.position.set(HAT[0] + 1.2, 1.4, HAT[2] + 1.4); s.add(moon);
  /* little lives in the yard: mice and rabbits in the grass, the ranch dog asleep on the porch */
  s.add(grassField([4, -10, 22, 10], 2500, { seed: 9, look: 'night', tall: 0.6 }));
  s.mice = [[11, 2.2, 1.6], [12.4, 3.1, -0.7], [13.2, 1.2, 2.8]].map(([x, z, y]) => { const m = s.add(creature('mouse', { length: 0.18, ground: true })); m.position.set(x, 0, z); m.rotation.y = y; m.x0 = x; m.z0 = z; return m; });
  s.rabbits = [[17, -2.5, 0.4], [18.5, -4.2, -1.2]].map(([x, z, y]) => { const r = s.add(creature('rabbit', { length: 0.42, ground: true })); r.position.set(x, 0, z); r.rotation.y = y; r.x0 = x; r.z0 = z; return r; });
  s.dog = s.add(creature('ranchdog', { length: 1.0, ground: true })); s.dog.pose(2.0, 'Idle'); /* licensed swap for the Labrador */
  /* lying on her side on the porch boards: find the porch floor under the spot */
  s.stage.scene.updateMatrixWorld(true); const hit = new THREE.Raycaster(V(RANCH.porch[0] + 0.6, 6, -1.6), V(0, -1, 0)).intersectObjects(s.stage.scene.children, true).find(h => !h.object.isInstancedMesh && !s.dog.getObjectById(h.object.id));
  s.dog.rotation.set(0, 0.3, PI / 2); s.dog.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(s.dog, true);
  s.dog.position.set(RANCH.porch[0] + 0.6, (hit ? hit.point.y : 0.6) - b.min.y, -1.6);
  return s;
}
const hopRabbit = (r, t, ph) => { const k = (t * 1.2 + ph) % 1, d = Math.floor(t * 1.2 + ph) * 0.35 + k * 0.35; r.position.set(r.x0 + Math.sin(r.rotation.y) * d, Math.sin(k * PI) * 0.12, r.z0 + Math.cos(r.rotation.y) * d); };
const walkMice = (s, t) => s.mice.forEach((m, j) => { const d = 0.1 * t; m.position.set(m.x0 + Math.sin(m.rotation.y) * d, 0, m.z0 + Math.cos(m.rotation.y) * d); m.pose(t + j * 0.3, 'Walk'); });

// ---- g015 164.55–168.15 "That night you find power number two." (card on "power number two" ~1.9 s)
shot('g015', {
  init(T) { return ranchNight(T); },
  draw(s, t, i) { sway(i.globalT); s.h.pose(t + 1, 'loopIdle_'); const h = s.h.position;
    cam(s, t, i, [h.x + 1.6, 0.35, h.z + 1.9], [h.x - 0.1, 0.32, h.z], { push: 0.25, side: 0.4, fov: 40 }); },
  overlay(g, t) { power(g, t, 'POWER 2', 'HEAT PITS', { at: 1.75, y: 230, bigSize: 96 }); },
});
// ---- g016 168.15–172.83 "Your face has two small pits copied from the prairie rattlesnake." ("pits" 1.3 s, "rattlesnake" 3.3 s)
shot('g016', {
  init(T) { const s = ranchNight(T); s.h.rotation.y = 0.75; const key = new THREE.PointLight('#ffd9a8', 2.5, 3, 1.5); key.position.set(HAT[0] + 0.6, 0.6, HAT[2] + 0.9); s.add(key); return s; },
  draw(s, t, i) { sway(i.globalT); s.h.pose(0.4 + t * 0.25, 'loopIdle_'); s.h.updateMatrixWorld(true);
    const p = s.h.parts.pits[0].getWorldPosition(V()), q = s.h.parts.pits[1].getWorldPosition(V()), m = p.clone().add(q).multiplyScalar(0.5), f = V(Math.sin(s.h.rotation.y), 0, Math.cos(s.h.rotation.y));
    cam(s, t, i, [m.x + f.x * 0.42 + 0.12, m.y + 0.05, m.z + f.z * 0.42 - 0.05], [m.x - f.x * 0.05, m.y - 0.01, m.z - f.z * 0.05], { push: 0.25, side: 0.06, fov: 34 }); },
  overlay(g, t, i, s) {
    const [a, b] = s.h.parts.pits.map(o => P3(s, o)), r = 18 + 4 * Math.sin(t * 5), k = ease.out(prog(t, 1.2, 1.5));
    if (k > 0) [a, b].forEach(([x, y]) => { g.save(); g.globalAlpha *= k; g.strokeStyle = ORANGE; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r * k, 0, 7); g.stroke(); g.restore(); });
    lead(g, t, a[0] > b[0] ? a : b, 260, -200, 'HEAT PITS', 1.3, { sub: t > 3.2 ? 'from the prairie rattlesnake' : '' });
  },
});

// ======================= rattlesnake under the rocks of Hell Creek (g017–g019) =======================
function snakeSet(T, look = 'day') {
  const s = world(T, look); clearArea(s, -31, 26, 6, 6); away(s, -31, 26, PI / 2);
  const base = s.add(ledge(3.2, 0.5, 2.4, { seed: 3, look })); base.position.set(0, 0, -1.4);
  const roof = s.add(ledge(3.8, 0.45, 2.4, { seed: 6, look })); roof.position.set(0.1, 0.5, -0.7); /* overhang: the top slab sticks out over the gap */
  [[-2.3, -0.6, 1.1], [2.4, -1.2, 1.4], [1.6, 0.9, 0.35], [-1.4, 1.2, 0.25], [0.6, 1.6, 0.18]].forEach(([x, z, r], k) => s.add(boulder(r, { seed: k + 4, look })).position.set(x, 0, z));
  [[-3, 1.5, 0.6], [3, 0.5, 0.7]].forEach(([x, z, r], k) => s.add(sage(r, { seed: k + 3, look })).position.set(x, 0, z));
  s.snake = s.add(creature('rattlesnake', { length: 0.9, ground: true })); s.snake.position.set(0.1, 0, 0.75); s.snake.rotation.y = 0.5;
  return s;
}
// ---- g017 172.83–176.01 "Rattlesnakes live right here under the rocks of Hell Creek."
shot('g017', {
  init(T) { return snakeSet(T); },
  draw(s, t, i) { sway(i.globalT); animate(s.snake, t, { gait: 'rattle' }); cam(s, t, i, s.at([0.9, 0.35, 3.0]), s.at([0.1, 0.25, 0.4]), { push: 0.3, side: 0.5, fov: 36 }); },
  overlay(g, t) { caption(g, t, 'PRAIRIE RATTLESNAKE', { a: 0.4, size: 42, sub: 'under the rocks of Hell Creek' }); },
});
// ---- g018 176.01–180.77 "Their pits can sense a temperature change smaller than a thousandth of a degree." (number on "thousandth" 3.0 s)
shot('g018', {
  init(T) { return snakeSet(T); },
  draw(s, t, i) { sway(i.globalT); animate(s.snake, t, { gait: 'rattle' }); cam(s, t, i, s.at([0.8, 0.35, 2.3]), s.at([0.1, 0.2, 0.75]), { push: 0.25, side: 0.2, fov: 30 }); },
  overlay(g, t) { card(g, t, 'SENSES A CHANGE SMALLER THAN', '0.001 °C', { at: 0.6, bigSize: 76, w: 760 }); },
});
// ---- g019 180.77–185.61 "A real rattlesnake can feel a mouse in total darkness in about half a second." (mouse 1.7 s, half a second 3.6 s)
shot('g019', {
  init(T) { const s = snakeSet(T, 'night'); s.mouse = s.add(creature('mouse', { length: 0.18, ground: true })); s.mouse.rotation.y = -PI / 2; heatSetup(s, [s.snake, s.mouse]); thermal(s, true); return s; },
  draw(s, t, i) { /* no animate() here: it would swap the heat material back */ s.mouse.position.set(1.4 - 0.12 * t, 0, 1.1); s.mouse.pose(t, 'Walk');
    s.snake.rotation.y = 0.5 + 0.35 * ease.inOut(prog(t, 3.1, 3.6));
    cam(s, t, i, s.at([0.75, 0.45, 2.6]), s.at([0.55, 0.12, 0.85]), { push: 0.2, side: 0.3, fov: 36 }); },
  overlay(g, t, i, s) {
    heatFrame(g, t, 0); g.fillStyle = `rgba(0,0,0,${0.55 * (1 - prog(t, 0.3, 1.2))})`; g.fillRect(0, 0, E.W, E.H);
    tag(g, t, 'TOTAL DARKNESS', E.W / 2, 110, 0.4, { size: 40 });
    const [mx, my] = P3(s, s.mouse); tag(g, t, 'MOUSE', mx, my - 70, 1.6);
    const k = prog(t, 3.0, 3.6); if (t > 2.9) { const x = 200, y = 210, R = 80; g.save(); g.lineWidth = 12; g.strokeStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.arc(x, y, R, 0, 7); g.stroke();
      g.strokeStyle = ORANGE; g.beginPath(); g.arc(x, y, R, -PI / 2, -PI / 2 + PI * 2 * k); g.stroke(); g.restore();
      text(g, (0.5 * k).toFixed(1) + ' s', x, y + 2, { size: 46, font: 'Nunito', weight: 900, color: '#fff' }); }
  },
});

// ---- g020 185.61–189.31 "So for you, the night prairie glows." (flip on "the night prairie" ~1.3 s)
const FLIP20 = 1.3;
shot('g020', {
  init(T) { const s = ranchNight(T); heatSetup(s, [...s.mice, ...s.rabbits, s.dog]); return s; },
  draw(s, t, i) { sway(i.globalT); walkMice(s, t); s.rabbits.forEach((r, j) => hopRabbit(r, t, j * 0.4)); thermal(s, t >= FLIP20); s.h.pose(t, 'loopIdle_');
    cam(s, t, i, [6.5, 0.6, 5.5], [16, 0.4, 0], { push: 0.12, side: 0.6, fov: 44 }); },
  overlay(g, t) { flash(g, t, FLIP20); if (t >= FLIP20) heatFrame(g, t, FLIP20); },
});
// ---- g021 189.31–193.41 "Mice, rabbits, the ranch dog asleep on the porch." (mice 0.15, rabbits 0.95, ranch dog 2.15 s)
shot('g021', {
  init(T) { const s = ranchNight(T); heatSetup(s, [...s.mice, ...s.rabbits, s.dog]); thermal(s, true); return s; },
  draw(s, t, i) { walkMice(s, t + 4); s.rabbits.forEach((r, j) => hopRabbit(r, t + 4, j * 0.4));
    const a = ease.inOut(prog(t, 0.6, 1.4)), b = ease.inOut(prog(t, 1.8, 2.7)), M0 = V(12.3, 0.05, 2.4), R0 = V(17.8, 0.1, -3.4), D0 = s.dog.position.clone();
    const L = M0.clone().lerp(R0, a).lerp(D0, b), P = V(lerp(7.2, 12, b), lerp(0.7, 1.4, b), lerp(5.2, 3.2, b));
    cam(s, t, i, P.toArray(), L.toArray(), { push: 0, side: 0, fov: lerp(28, 34, b) }); },
  overlay(g, t, i, s) { heatFrame(g, t, -1);
    const [mx, my] = P3(s, s.mice[0]), [rx, ry] = P3(s, s.rabbits[0]), [dx, dy] = P3(s, s.dog);
    tag(g, t, 'MICE', mx, my - 80, 0.1); tag(g, t, 'RABBITS', rx, ry - 90, 0.95); tag(g, t, 'RANCH DOG · ASLEEP', dx, dy - 110, 2.2); },
});

// ======================= the creek at night, Cinder's rock on the far bank (g022, g023, g026–g028) =======================
const ROCK = [-0.4, -4.6], RH = 1.6;
function creekSet(T) {
  const s = world(T, 'night'); s.stage.scene.environmentIntensity = 0.15; clearArea(s, -18, 40, 9, 9); away(s, -18, 40, PI / 2);
  /* the creek: dark water with moon glints running along x, gravel banks, stones */
  const wt = canvasTex(512, 128, (c, W, H) => { c.fillStyle = '#1a2a3e'; c.fillRect(0, 0, W, H); const R = rng(5); for (let k = 0; k < 300; k++) { c.fillStyle = `rgba(180,200,255,${0.05 + R() * 0.2})`; c.fillRect(R() * W, R() * H, 6 + R() * 30, 1); } }, [4, 1]);
  s.water = s.add(mesh(new THREE.PlaneGeometry(30, 2.6), new THREE.MeshStandardMaterial({ map: wt, color: '#9fb3d6', roughness: 0.12, metalness: 0.5, polygonOffset: true, polygonOffsetFactor: -3 }), 0, 0.04, 0, false)); s.water.rotation.x = -PI / 2; s.water.receiveShadow = true;
  const R = rng(3), peb = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), M('#8a8278', { flatShading: true }), 220), Mx = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let k = 0; k < 220; k++) { const x = (R() - 0.5) * 24, z = (R() < 0.5 ? -1 : 1) * (1.25 + R() * 0.9), r = 0.04 + R() ** 2 * 0.22; q.setFromEuler(new THREE.Euler(R() * 3, R() * 3, 0)); peb.setMatrixAt(k, Mx.compose(V(x, r * 0.2, z), q, V(r, r * 0.6, r))); }
  peb.castShadow = peb.receiveShadow = true; s.add(peb);
  const rk = s.add(ledge(3.4, RH, 2.6, { seed: 5, look: 'night' })); rk.position.set(ROCK[0], 0, ROCK[1]);
  [[-3.2, -4.2, 1.3], [2.6, -5.0, 1.6], [-5.5, -3.4, 0.9], [4.6, -3.1, 0.7]].forEach(([x, z, r], k) => s.add(boulder(r, { seed: k + 7, look: 'night' })).position.set(x, 0, z));
  s.add(grassField([-12, -9, 12, -2.4], 1800, { seed: 13, look: 'night', tall: 0.7, avoid: (x, z) => Math.abs(x - ROCK[0]) < 4 && z > -6.5 }));
  s.add(grassField([-12, 2.4, 12, 8], 1500, { seed: 14, look: 'night', tall: 0.7 }));
  const key = new THREE.PointLight('#b8c8ff', 40, 16, 1.3); key.position.set(2, 4, 0); s.add(key);
  s.c = s.add(cinder()); s.h = s.add(hybrid({ age: 'hatchling' }));
  /* the Idle clip sits ~0.5 m lower than the walk pose the model was grounded on: measure the lift once */
  s.c.pose(0, 'Idle'); s.stage.scene.updateMatrixWorld(true); s.idleDy = -new THREE.Box3().setFromObject(s.c, true).min.y;
  s.rab = s.add(creature('rabbit', { length: 0.42, ground: true })); s.rab.position.set(1.9, 0, -2.4); s.rab.rotation.y = -1.2;
  return s;
}
function onRock(s, t, clip = 'Idle') { s.c.position.set(ROCK[0], RH, ROCK[1] + 0.2); s.c.rotation.y = 0.15; s.c.pose(t, clip); inPlace(s.c); s.c.position.y = RH + s.idleDy; }
// ---- g022 193.41–198.25 "And one shape on a rock above the creek, glowing back at you." (rock 1.7 s, glowing back 3.2 s)
shot('g022', {
  init(T) { const s = creekSet(T); s.h.position.set(0.8, 0, 2.6); s.h.rotation.y = PI; heatSetup(s, [s.c, s.rab]); thermal(s, true);
    s.eyes = [-1, 1].map(sd => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3, 2.2), transparent: true })); s.add(e); return e; }); return s; },
  draw(s, t, i) { onRock(s, t); const hd = bone(s.c, /b_head/); hd.updateMatrixWorld(true); const f = V(Math.sin(s.c.rotation.y), 0, Math.cos(s.c.rotation.y)), sd = V(f.z, 0, -f.x), hp = hd.getWorldPosition(V());
    s.G.updateMatrixWorld(true); const inv = s.G.matrixWorld.clone().invert(); s.eyes.forEach((e, j) => { e.position.copy(hp.clone().addScaledVector(f, 0.14).addScaledVector(sd, (j ? 1 : -1) * 0.05).add(V(0, 0.04, 0)).applyMatrix4(inv)); e.material.opacity = ease.inOut(prog(t, 3.0, 3.5)); });
    cam(s, t, i, s.at([0.9, 0.45, 4.2]), s.at([ROCK[0], RH + 0.3, ROCK[1]]), { push: 0.3, side: 0.4, fov: 38 }); },
  overlay(g, t, i, s) { heatFrame(g, t, -1); },
});
// ---- g023 198.25–203.47 "She's a cougar. The ranchers call her Cinder. Her left ear is burned at the tip." (Cinder 2.2 s, ear 3.1 s)
shot('g023', {
  init(T) { const s = creekSet(T); s.h.visible = false; s.ear = bone(s.c, /b_L_ear/); return s; },
  draw(s, t, i) { sway(i.globalT); onRock(s, t + 2, 'Idle'); const e = s.ear.getWorldPosition(V()), k = ease.inOut(prog(t, 2.6, 3.6)), C = V(...s.at([ROCK[0], RH + 0.6, ROCK[1] + 0.4]));
    const L = C.clone().lerp(e, k), P = V(...s.at([1.6, 1.0, -0.4])).lerp(e.clone().add(V(...s.at([1.5, 0.5, -2.1])).sub(V(...s.at([0, 0, -4.5])))), k);
    cam(s, t, i, P.toArray(), L.toArray(), { push: 0.05, side: 0.2, fov: lerp(36, 30, k) }); },
  overlay(g, t, i, s) { nameTag(g, t, 'CINDER', 'cougar · the ranchers named her', { at: 2.1 }); if (t > 3.3) lead(g, t, P3(s, s.ear), -260, -150, 'BURNED EAR TIP', 3.4); },
});

// ======================= the 2017 Lodgepole Complex fire (g024, g025) =======================
function fireSet(T) {
  const s = world(T, 'dusk'); clearArea(s, 40, -60, 80, 80); away(s, 40, -50, PI);
  const sc = s.stage.scene; sc.background = canvasTex(4, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a1a12'); g.addColorStop(0.55, '#c2481a'); g.addColorStop(0.75, '#f08a2a'); g.addColorStop(1, '#5a2a1a'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  sc.fog.color.set('#7a3a1e'); sc.fog.near = 20; sc.fog.far = 180; s.stage.sun.color.set('#ff8a40');
  const fl = canvasTex(64, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h * 0.75, 2, w / 2, h * 0.7, w * 0.5); g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(0.35, 'rgba(255,170,40,.9)'); g.addColorStop(0.7, 'rgba(220,60,10,.5)'); g.addColorStop(1, 'rgba(120,20,0,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(w / 2, 0); c.quadraticCurveTo(w * 0.95, h * 0.6, w / 2, h); c.quadraticCurveTo(w * 0.05, h * 0.6, w / 2, 0); c.fill(); });
  const sm = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(60,45,40,.8)'); g.addColorStop(1, 'rgba(60,45,40,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const R = rng(17); s.flames = []; s.smoke = [];
  for (let k = 0; k < 140; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: fl, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, color: new THREE.Color(1.6, 1.3, 1.0) }));
    const x = (R() - 0.5) * 120, z = -30 - R() * 50 - Math.abs(x) * 0.2; sp.position.set(x, 0, z); sp.h = 2 + R() * 5; sp.ph = R() * 9; s.add(sp); s.flames.push(sp); }
  for (let k = 0; k < 40; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sm, depthWrite: false, transparent: true, opacity: 0.7 })); sp.position.set((R() - 0.5) * 120, 6 + R() * 25, -40 - R() * 60); sp.scale.setScalar(20 + R() * 25); sp.y0 = sp.position.y; sp.ph = R() * 30; s.add(sp); s.smoke.push(sp); }
  const glow = new THREE.PointLight('#ff7a30', 400, 80, 1.6); glow.position.set(0, 4, -28); s.add(glow);
  const pos = []; for (let k = 0; k < 600; k++) pos.push((R() - 0.5) * 60, R() * 20, -10 - R() * 40);
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); s.embers = s.add(new THREE.Points(eg, new THREE.PointsMaterial({ color: new THREE.Color(2.5, 1.2, 0.3), size: 0.12, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  s.add(grassField([-20, -26, 20, 6], 3000, { seed: 23, look: 'dusk', tall: 0.8 }));
  [[-8, -10, 1.6], [9, -14, 2.2], [3, -6, 0.7]].forEach(([x, z, r], k) => s.add(boulder(r, { seed: k + 2, look: 'dusk' })).position.set(x, 0, z));
  return s;
}
function fireTick(s, t) { s.flames.forEach(f => { const k = 0.75 + 0.35 * Math.sin(t * 9 + f.ph) * Math.sin(t * 5.3 + f.ph * 2); f.scale.set(f.h * 0.5 * (0.9 + 0.2 * Math.sin(t * 7 + f.ph)), f.h * k, 1); f.position.y = f.h * k * 0.45; });
  s.smoke.forEach(m => { m.position.y = m.y0 + ((t * 1.5 + m.ph) % 30); m.material.opacity = 0.6 * (1 - ((t * 1.5 + m.ph) % 30) / 30); }); s.embers.position.y = (t * 1.2) % 8; }
// ---- g024 203.47–210.13 "In the summer of 2017, the Lodgepole Complex fire burned around 270,000 acres out here." (2017 0.7, fire 1.7, 270,000 3.7–5.4)
shot('g024', {
  init(T) { return fireSet(T); },
  draw(s, t, i) { sway(i.globalT); fireTick(s, t); cam(s, t, i, s.at([0, 1.6, 8]), s.at([0, 4, -40]), { push: 0.15, side: 4, fov: 46 }); },
  overlay(g, t) { card(g, t, '2017 · LODGEPOLE COMPLEX FIRE', '', { at: 0.6, out: 99, w: 900 });
    const k = prog(t, 3.6, 5.2); if (t > 3.5) { const n = Math.round(270000 * ease.out(k) / 1000) * 1000; text(g, '≈ ' + n.toLocaleString('en-US') + ' ACRES', E.W / 2, 182, { size: 72, font: 'Nunito', weight: 900, color: '#fff', alpha: ease.out(prog(t, 3.5, 3.8)), stroke: 10, strokeColor: 'rgba(20,10,5,.6)' }); } },
});
// ---- g025 210.13–214.17 "That's bigger than New York City. Cinder walked out of it." (map 0–2.05 s, Cinder out of the smoke on "Cinder walked out" 2.2 s)
/* fire area vs New York City at the same scale: ~270,000 acres ≈ 1,090 km², NYC land ≈ 780 km² (stylised outlines) */
function fireBlob(g, cx, cy, k) { const R = rng(31); g.beginPath(); for (let a = 0; a <= 64; a++) { const an = a / 64 * PI * 2, r = k * 18.6 * (1 + 0.16 * Math.sin(an * 3 + 1) + 0.08 * Math.sin(an * 7 + 2)); a ? g.lineTo(cx + Math.cos(an) * r * 1.15, cy + Math.sin(an) * r * 0.87) : g.moveTo(cx + Math.cos(an) * r * 1.15, cy + Math.sin(an) * r * 0.87); } g.closePath(); }
const NYC = [ /* km, rough borough outlines (x east, y south) */
  [[-1, -9], [1, -9], [3, -2], [2, 6], [0, 7], [-1.5, 0]],                                       /* Manhattan */
  [[1, -9], [4, -17], [10, -16], [12, -11], [6, -7], [3, -6]],                                   /* Bronx */
  [[2, 6], [3, -2], [9, -4], [19, -2], [21, 6], [14, 12], [8, 13], [4, 10]],                     /* Queens */
  [[0, 7], [4, 10], [8, 13], [6, 18], [-1, 17], [-5, 13], [-3, 9]],                               /* Brooklyn */
  [[-8, 12], [-4, 14], [-6, 22], [-12, 24], [-15, 19], [-12, 13]]];                               /* Staten Island */
/* scale the rough NYC outline so its area is NYC's ~780 km² of land */
const NYS = Math.sqrt(780 / NYC.reduce((a, p) => a + Math.abs(p.reduce((s, [x, y], j) => { const [u, v] = p[(j + 1) % p.length]; return s + x * v - u * y; }, 0)) / 2, 0));
shot('g025', {
  init(T) { const s = fireSet(T); s.c = s.add(cinder()); return s; },
  draw(s, t, i) { sway(i.globalT); fireTick(s, t + 6.7); const u = Math.max(0, t - 1.6); s.c.position.set(-0.5, 0, -8 + CV * u); s.c.rotation.y = 0; s.c.pose(u, 'Walk'); inPlace(s.c);
    cam(s, t, i, s.at([0.9, 0.6, -2.5]), s.at([-0.4, 0.6, -7.5]), { push: 0.1, side: 0.4, fov: 34 }); },
  overlay(g, t) {
    const a = 1 - prog(t, 1.8, 2.15); if (a <= 0) return; g.save(); g.globalAlpha *= a;
    const bg = g.createRadialGradient(E.W / 2, E.H / 2, 100, E.W / 2, E.H / 2, E.W * 0.7); bg.addColorStop(0, '#1d2833'); bg.addColorStop(1, '#0a0f15'); g.fillStyle = bg; g.fillRect(0, 0, E.W, E.H);
    const K = 11, cx = E.W / 2, cy = E.H * 0.53, k1 = ease.out(prog(t, 0.0, 0.35)), k2 = ease.out(prog(t, 0.45, 0.8));
    const fx = cx - 300; g.save(); g.globalAlpha *= k1; fireBlob(g, fx, cy, K); const fg = g.createRadialGradient(fx, cy, 10, fx, cy, K * 24); fg.addColorStop(0, '#ff9a3a'); fg.addColorStop(1, '#b8341a'); g.fillStyle = fg; g.fill(); g.restore();
    g.save(); g.globalAlpha *= k2; g.translate(cx + 300 - 3 * K * NYS, cy - 3.5 * K * NYS); g.scale(NYS, NYS); g.fillStyle = 'rgba(255,255,255,.35)'; g.strokeStyle = '#ffffff'; g.lineWidth = 4 / NYS; g.lineJoin = 'round';
    NYC.forEach(p => { g.beginPath(); p.forEach(([x, y], j) => j ? g.lineTo(x * K, y * K) : g.moveTo(x * K, y * K)); g.closePath(); g.fill(); g.stroke(); }); g.restore();
    text(g, 'LODGEPOLE FIRE · 2017', fx, cy - 290, { size: 34, font: 'Montserrat', weight: 700, spacing: 6, color: ORANGE, alpha: k1 });
    text(g, 'NEW YORK CITY', cx + 300, cy + 290, { size: 34, font: 'Montserrat', weight: 700, spacing: 6, color: '#fff', alpha: k2 });
    text(g, 'SAME SCALE', E.W / 2, 90, { size: 30, font: 'Montserrat', weight: 600, spacing: 10, color: 'rgba(255,255,255,.7)', alpha: k1 });
    g.restore(); },
});

// ---- g026 214.17–219.61 "A baby dinosaur does not impress her. One paw, you're in the creek." (swat on "One paw" 3.15 s, splash 3.6 s)
const SWAT = 3.15, LAND = 3.6, H0 = V(0.5, 0, -1.9), H1 = V(0.9, -0.05, 0.1);
function splash(s) { const R = rng(4), n = 90, pos = new Float32Array(n * 3); s.sv = []; for (let k = 0; k < n; k++) { const a = R() * PI * 2, sp = 0.6 + R() * 1.6; s.sv.push([Math.cos(a) * sp * 0.6, 1.5 + R() * 2.2, Math.sin(a) * sp * 0.6]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); s.sp = s.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#cfe0ff', size: 0.035, transparent: true, depthWrite: false })));
  s.ring = s.add(mesh(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: '#cfe0ff', transparent: true, depthWrite: false, side: THREE.DoubleSide }), H1.x, 0.06, H1.z, false)); s.ring.rotation.x = -PI / 2; }
function splashTick(s, t) { const u = t - LAND, p = s.sp.geometry.attributes.position; s.sp.visible = u > 0 && u < 1.2; s.ring.visible = u > 0;
  if (u > 0) { s.sv.forEach(([vx, vy, vz], k) => p.setXYZ(k, H1.x + vx * u, Math.max(0.04, 0.05 + vy * u - 4.9 * u * u), H1.z + vz * u)); p.needsUpdate = true; s.ring.scale.setScalar(0.15 + u * 0.7); s.ring.material.opacity = Math.max(0, 0.7 - u * 0.4); } }
function hatchInCreek(s, t) { /* the hatchling flies off the bank into the water, then bobs there */
  const h = s.h; if (t < SWAT + 0.05) { h.position.copy(H0); h.rotation.set(0, -0.3, 0); h.pose(t, 'loopIdle_'); return; }
  const u = clamp((t - SWAT - 0.05) / (LAND - SWAT - 0.05)); h.position.lerpVectors(H0, H1, u); h.position.y += Math.sin(u * PI) * 0.7 - (u >= 1 ? 0 : 0);
  if (u >= 1) h.position.y = H1.y + Math.sin((t - LAND) * 3) * 0.015; h.rotation.set(u < 1 ? -u * 2.5 : 0, -0.3 + u * 1.2, u < 1 ? u * 1.2 : 0); h.pose(t, u < 1 ? 'loopHitFront' : 'loopIdle_'); }
shot('g026', {
  init(T) { const s = creekSet(T); splash(s); s.arm = bone(s.c, /b_R_F_Leg_01/); return s; },
  draw(s, t, i) { sway(i.globalT);
    /* Cinder pads in along the far bank, stops by the hatchling, one fast swipe with the right forepaw */
    const w = Math.min(t, 2.6), c = s.c; c.position.set(-3.2 + CV * w, 0, -2.3); c.rotation.y = PI / 2 - 0.15;
    const kb = ease.inOut(prog(t, 2.4, 2.9)); blendPose(c, t, 'Walk', 'Idle', kb); inPlace(c); c.position.y = s.idleDy * kb;
    c.updateMatrixWorld(true); const ax = V(1, 0, 0).transformDirection(c.matrixWorld), sw = Math.sin(PI * clamp((t - SWAT + 0.2) / 0.5)); turnW(s.arm, ax, -1.1 * sw);
    hatchInCreek(s, t); splashTick(s, t);
    cam(s, t, i, s.at([1.7, 0.6, 2.4]), s.at([0, 0.3, -1.1]), { push: 0.15, side: 0.4, fov: 42 }); },
});
// ---- g027 219.61–224.61 "She takes the rabbit you are watching. Power two, working." (rabbit 0.7, grab 1.3, power two 2.4, working 3.8)
shot('g027', {
  init(T) { const s = creekSet(T); s.jaw = bone(s.c, /b_head/); s.rab.position.set(1.4, 0, -3.3); return s; },
  draw(s, t, i) { sway(i.globalT); const c = s.c, h = s.h; h.position.set(H1.x, H1.y + Math.sin(t * 3) * 0.015, H1.z); h.rotation.set(0, PI + 0.6, 0); h.pose(t, 'loopIdle_');
    /* she turns, lunges two strides onto the rabbit, then walks off left with it */
    const l = ease.inOut(prog(t, 0.6, 1.3)); c.position.set(lerp(-0.2, 0.6, l) - CV * Math.max(0, t - 1.9), 0, lerp(-2.3, -3.2, l)); c.rotation.y = lerp(PI / 2, PI / 2 - 0.4, l) + (t > 1.9 ? -PI * ease.inOut(prog(t, 1.6, 2.2)) : 0);
    const cl = l > 0 && l < 1 ? 'Walk' : t > 1.9 ? 'Walk' : 'Idle'; c.pose(t, cl, l > 0 && l < 1 ? 1.8 : 1); inPlace(c); c.position.y = cl === 'Idle' ? s.idleDy : 0;
    if (t < 1.3) { s.rab.position.set(1.4, 0, -3.3); s.rab.rotation.set(0, -1.2, 0); animate(s.rab, t, { gait: 'idle' }); }
    else { c.updateMatrixWorld(true); const hp = s.jaw.getWorldPosition(V()), f = V(Math.sin(c.rotation.y), 0, Math.cos(c.rotation.y)); s.G.updateMatrixWorld(true);
      s.rab.position.copy(hp.addScaledVector(f, 0.22).add(V(0, -0.18, 0)).applyMatrix4(s.G.matrixWorld.clone().invert())); s.rab.rotation.set(0.4, c.rotation.y + PI / 2, 1.2); }
    cam(s, t, i, s.at([2.6, 0.45, 2.4]), s.at([0.2, 0.4, -2.4]), { push: 0.1, side: 0.5, fov: 42 }); },
  overlay(g, t) { power(g, t, 'POWER 2', 'WORKING', { at: 2.3, y: 210, bigSize: 92 }); stampBox(g, t, '✓', E.W / 2 + 330, 150, { at: 3.75, color: GREEN, size: 64, rot: -0.1 }); },
});
// ---- g028 224.61–228.83 "Lesson two, seeing danger is not the same as beating it."
function lesson(g, t, n, lines, { at = 0.1, at2 = 1.0 } = {}) {
  const k = ease.out(prog(t, at, at + 0.4)); if (k <= 0) return; const w = 1300, h = 250, x = E.W / 2 - w / 2, y = E.H * 0.3 - h / 2 + (1 - k) * 16;
  g.save(); g.globalAlpha *= k; g.fillStyle = 'rgba(12,16,22,.85)'; rr(g, x, y, w, h, 26); g.fill(); g.fillStyle = ORANGE; g.fillRect(x, y + 26, 8, h - 52); g.restore();
  text(g, 'LESSON ' + n, E.W / 2, y + 58, { size: 40, font: 'Nunito', weight: 900, color: ORANGE, alpha: k, spacing: 8 });
  const k2 = ease.out(prog(t, at2, at2 + 0.4)); lines.forEach((l, j) => text(g, l, E.W / 2, y + 128 + j * 66, { size: 54, font: 'Nunito', weight: 900, color: '#fff', alpha: k2 }));
}
shot('g028', {
  init(T) { const s = creekSet(T); s.c.visible = false; s.rab.visible = false; s.h.position.set(0.7, 0, 1.6); s.h.rotation.y = PI + 0.4; return s; },
  draw(s, t, i) { sway(i.globalT); s.h.pose(t + 2, 'loopLookingDown'); cam(s, t, i, s.at([2.4, 0.5, 4.2]), s.at([0.4, 0.3, 0.6]), { push: 0.15, side: 0.5, fov: 40 }); },
  overlay(g, t) { lessonTag(g, t, { n: 2, total: 3, at: 0.2 }); lesson(g, t, 2, ['SEEING DANGER IS NOT', 'THE SAME AS BEATING IT'], { at: 0.1, at2: 1.1 }); },
});

// ======================= age 1 (g029–g036) =======================
// ---- g029 228.83–231.99 "At one year old, you can see over the pickup's hood."
shot('g029', {
  /* age 1 is 3.4 m long: standing on the far side of the hood, his head is well above it */
  init(T) { const s = world(T, 'day'); s.tr = s.add(cleanPickup()); s.tr.rotation.y = PI / 2;
    s.p = s.add(hybrid({ age: 1 })); s.p.position.set(4.0, 0, -1.6); s.p.rotation.y = -PI / 2 + 0.35; return s; },
  draw(s, t, i) { sway(i.globalT); s.p.pose(t, 'loopLookingUp'); s.p.updateMatrixWorld(true); turnW(s.p.parts.neck, V(1, 0, 0).transformDirection(s.p.matrixWorld), -0.35 * ease.inOut(prog(t, 0.3, 1.2))); /* head up to look over the hood */ cam(s, t, i, [5.2, 1.15, 5.8], [2.6, 1.3, -0.6], { push: 0.15, side: 0.5, fov: 40 }); },
  overlay(g, t) { ageTag(g, t, { age: 'AGE 1', size: '≈ 3.4 m long', fill: 0.28, at: 0.2 }); },
});
/* barbed-wire fence along x at z = 0: posts every 3 m, three strands with barbs; the strands bend where something pushes through */
const FY = [0.35, 0.68, 1.0];
function fence(s, { flat = false } = {}) {
  const post = M('#6e5a44', { map: noiseTex(64, 256, '#6e5a44', [['40,30,20', 0.5], ['150,130,100', 0.3]], 3) }), wire = M('#5a5652', { metalness: 0.6, roughness: 0.4 });
  const F = { posts: [], wires: [] };
  for (let x = -15; x <= 15; x += 3) { const p = s.add(mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.3, 7), post, 0, 0, 0)); p.geometry.translate(0, 0.65, 0); p.position.set(x, 0, 0); if (flat) { p.rotation.set(PI / 2 - 0.08, 0, (x % 2) * 0.2); p.position.y = 0.07; } F.posts.push(p); }
  const seg = () => { const m = s.add(mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 4), wire, 0, 0, 0)); return m; };
  FY.forEach((y, j) => F.wires.push({ y: flat ? 0.04 + j * 0.02 : y, segs: [seg(), seg(), seg(), seg()] }));
  const bg = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.008, 0.008), wire, 240), Mx = new THREE.Matrix4(), q = new THREE.Quaternion(); let n = 0;
  F.wires.forEach(w => { for (let x = -15; x <= 15 && n < 240; x += 0.4) { if (Math.abs(x) < 1.8) continue; [0.7, -0.7].forEach(a => { if (n < 240) bg.setMatrixAt(n++, Mx.compose(V(x, w.y, 0), q.setFromEuler(new THREE.Euler(0, a, a)), V(1, 1, 1))); }); } });
  bg.count = n; s.add(bg); F.flat = flat; return F;
}
const setSeg = (m, a, b) => { m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, a.distanceTo(b), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); };
function fenceTick(F, push, cx = 0) { /* push = how far the middle of the span (at x = cx) is shoved to +z */
  F.posts.forEach(p => { const d = Math.abs(p.position.x - cx); if (!F.flat && d < 3.1) p.rotation.x = push * 0.35 * (1 - d / 3.1); });
  F.wires.forEach(w => { const z = F.flat ? 0.3 : push, y = w.y - (F.flat ? 0 : push * 0.08), A = V(-15, w.y, 0), B = V(cx - 1.5, w.y, 0), C = V(cx, y, z), D = V(cx + 1.5, w.y, 0), Z = V(15, w.y, 0);
    setSeg(w.segs[0], A, B); setSeg(w.segs[1], B, C); setSeg(w.segs[2], C, D); setSeg(w.segs[3], D, Z); }); }
function pasture(T) { const s = world(T, 'day'); clearArea(s, 20, 60, 22, 22); away(s, 20, 60, -0.4); s.add(grassField([-14, -14, 14, 10], 3500, { seed: 41, look: 'day', tall: 0.8, avoid: (x, z) => Math.abs(z) < 0.5 || (x > 0 && x < 4.5 && z > -3 && z < 3) })); return s; }
// ---- g030 231.99–236.61 "Power three gets tested by a barbed wire fence. You hit it at full speed." (fence 1.6–2.05, hit 3.0, full speed 3.6)
const HIT = 3.15, RUN = 10.2; /* age-1 run speed = 3.0 x 3.4 m */
shot('g030', {
  init(T) { const s = pasture(T); s.F = fence(s); s.p = s.add(hybrid({ age: 1 })); return s; },
  draw(s, t, i) { sway(i.globalT); const nose = 1.6, z = Math.min(t - HIT, 0) * RUN - nose, after = Math.max(0, t - HIT), push = after > 0 ? 0.55 * (1 - Math.exp(-after * 6)) : 0;
    s.p.position.set(0, 0, z + push * 1.0); s.p.rotation.y = 0; if (after <= 0) s.p.pose(t, 'loopRuning'); else blendPose(s.p, t, 'loopRuning', 'loopHitFront', ease.out(prog(after, 0, 0.25)));
    fenceTick(s.F, push);
    cam(s, t, i, s.at([6.5, 1.6, 3.2]), s.at([0, 1.0, Math.max(z, -14) * 0.5]), { push: 0.1, side: 0.3, fov: 44, shake: after > 0 && after < 0.5 ? 0.04 : 0 }); },
  overlay(g, t) { power(g, t, 'POWER 3', 'AXOLOTL REGROWTH', { at: 0.1, out: 2.4, y: 210, bigSize: 84 }); },
});
// ---- g031 236.61–238.47 "It takes the tip of your tail." (snap ~0.7 s)
shot('g031', {
  init(T) { const s = pasture(T); s.F = fence(s); s.p = s.add(hybrid({ age: 1 })); s.p.position.set(0.75, 0, 2.3); s.p.rotation.y = 0.15;
    const tb = []; s.p.traverse(o => { if (o.isBone && /Tail/i.test(o.name)) tb.push(o); }); s.tip = tb[tb.length - 1]; s.tip2 = tb[tb.length - 2];
    s.bit = s.add(mesh(new THREE.ConeGeometry(0.055, 0.24, 8), M('#8f918b'), 0, 0, 0)); return s; },
  draw(s, t, i) { sway(i.globalT); s.p.pose(t + 1, 'loopIdle_'); fenceTick(s.F, 0.5); const snap = 0.7;
    s.p.updateMatrixWorld(true); const w = s.tip.getWorldPosition(V()); s.G.updateMatrixWorld(true); const inv = s.G.matrixWorld.clone().invert(), lw = w.clone().applyMatrix4(inv);
    if (t < snap) { s.tip.scale.setScalar(1); s.bit.visible = false; s.bit.p0 = lw; } else { s.tip.scale.setScalar(0.02); s.bit.visible = true; const u = t - snap, p0 = s.bit.p0 || lw;
      s.bit.position.set(p0.x + 0.1 * u, Math.max(0.03, p0.y - 4.9 * u * u), p0.z - 0.2 * u); s.bit.rotation.set(u * 6, 0, PI / 2 + u * 3); }
    cam(s, t, i, s.at([3.4, 1.0, -1.8]), s.at([0.6, 0.6, 0.0]), { push: 0.15, side: 0.15, fov: 38 }); },
});

// ======================= axolotl (g032, g033) =======================
function canal(T, dark = false) {
  const st = T.stage({ sky: dark ? '#0b1420' : ['#5a7a5a', '#2a4232', '#16261c'], fog: dark ? false : [1, 7], fogColor: '#2a3e2e', keyColor: '#e8f2d8', keyIntensity: 1.6, keyPos: [1, 6, 2], ambient: 0.8, ambientSky: '#9ab88a', shadowSize: 3, bloom: 0.3 });
  realize(st, 'uw'); const s = { stage: st, add: st.add };
  if (!dark) { s.add(seaFloor(-0.25, true)); const reed = M('#6f7f3a', { side: THREE.DoubleSide }); const R = rng(6);
    for (let k = 0; k < 40; k++) { const h = 0.6 + R() * 1.2, r = s.add(mesh(new THREE.PlaneGeometry(0.03, h), reed, (R() - 0.5) * 4, -0.25 + h / 2, -0.8 - R() * 2.5)); r.rotation.set(0, R() * 3, (R() - 0.5) * 0.2); }
    [[-0.7, -0.6, 0.25], [0.9, -0.9, 0.35]].forEach(([x, z, r], k) => s.add(boulder(r, { seed: k + 40 })).position.set(x, -0.25, z)); }
  s.a = s.add(creature('axolotl', { length: 0.25, ground: true })); s.a.position.set(0, dark ? 0 : -0.22, 0); s.a.rotation.y = PI / 2;
  s.a.updateMatrixWorld(true); s.box = new THREE.Box3().setFromObject(s.a, true);
  return s;
}
/* a point on the axolotl in its own frame: u along the body (0 tail tip .. 1 snout), v height (0 belly .. 1 back) */
const axo = (s, u, v) => { const b = s.box; return V(lerp(b.min.x, b.max.x, u), lerp(b.min.y, b.max.y, v), (b.min.z + b.max.z) / 2); };
// ---- g032 238.47–244.09 "A real axolotl, a salamander from the canals of Mexico City, can regrow a lost leg." (Mexico City 2.45, regrow a lost leg 3.7)
shot('g032', {
  init(T) { return canal(T); },
  draw(s, t, i) { animate(s.a, t, { gait: 'swim' }); s.a.position.x = 0.02 * t; cam(s, t, i, [0.08, -0.08, 0.55], [0.02, -0.17, 0], { push: 0.2, side: 0.1, fov: 40 }); },
  overlay(g, t) { caption(g, t, 'AXOLOTL', { a: 0.5, y: 120, size: 44, sub: 'canals of Mexico City' });
    const k = ease.out(prog(t, 3.5, 3.9)); if (k <= 0) return; const x0 = E.W - 700, y0 = E.H - 330; /* leg regrowth strip: stump, bud, small leg, full leg */
    g.save(); g.globalAlpha *= k; g.fillStyle = 'rgba(10,16,20,.82)'; rr(g, x0, y0, 640, 260, 22); g.fill(); g.restore();
    text(g, 'REGROWS A LOST LEG', x0 + 320, y0 + 40, { size: 30, font: 'Nunito', weight: 900, color: ORANGE, alpha: k, spacing: 4 });
    for (let j = 0; j < 4; j++) { const a = ease.out(prog(t, 3.8 + j * 0.3, 4.1 + j * 0.3)); if (a <= 0) continue; const cx = x0 + 90 + j * 150, cy = y0 + 110, L = [0.15, 0.4, 0.7, 1][j];
      g.save(); g.globalAlpha *= a * k; g.fillStyle = '#e9b7b0'; rr(g, cx - 50, cy - 14, 100, 28, 14); g.fill();
      g.strokeStyle = j ? '#7fe3ff' : '#e9b7b0'; g.shadowColor = '#7fe3ff'; g.shadowBlur = j ? 16 : 0; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy + 10); g.lineTo(cx + 10 * L, cy + 10 + 90 * L); g.stroke();
      if (j === 3) { g.lineWidth = 6; [-1, -0.3, 0.4, 1].forEach(d => { g.beginPath(); g.moveTo(cx + 10, cy + 100); g.lineTo(cx + 10 + d * 18, cy + 122); g.stroke(); }); } g.restore();
      text(g, ['CUT', 'WEEK 1', 'WEEK 3', 'NEW LEG'][j], cx, y0 + 236, { size: 20, font: 'Montserrat', weight: 700, spacing: 3, color: '#fff', alpha: a * k }); }
  },
});
// ---- g033 244.09–248.29 "It can regrow its spinal cord and even parts of its heart and brain." (spinal cord 0.9, heart 2.6, brain 3.2)
shot('g033', {
  init(T) { return canal(T, true); },
  draw(s, t, i) { animate(s.a, t, { gait: 'idle' }); const c = s.box.getCenter(V()); cam(s, t, i, [c.x + 0.02, c.y + 0.05, 0.42], [c.x, c.y, 0], { push: 0.1, side: 0.03, fov: 36 }); },
  overlay(g, t, i, s) {
    const k = prog(t, 0.8, 1.6); if (k > 0) { g.save(); g.strokeStyle = '#7fe3ff'; g.shadowColor = '#7fe3ff'; g.shadowBlur = 22; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath();
      for (let j = 0; j <= 30 * k; j++) { const u = 0.82 - j / 30 * 0.7, [x, y] = scr(s, ...axo(s, u, 0.72 - 0.15 * (1 - u)).toArray()); j ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore(); }
    const blob = (u, v, at, col) => { const a = ease.out(prog(t, at, at + 0.3)); if (a <= 0) return null; const [x, y] = scr(s, ...axo(s, u, v).toArray());
      g.save(); g.globalAlpha *= a; g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 30; g.beginPath(); g.arc(x, y, 16 + 4 * Math.sin(t * 6), 0, 7); g.fill(); g.restore(); return [x, y]; };
    const [sx, sy] = scr(s, ...axo(s, 0.5, 0.75).toArray()); lead(g, t, [sx, sy], -120, -200, 'SPINAL CORD', 0.9, { col: '#7fe3ff' });
    const hp = blob(0.74, 0.35, 2.55, '#ff5a6a'); if (hp) lead(g, t, hp, -200, 200, 'HEART', 2.6, { col: '#ff8a96' });
    const bp = blob(0.88, 0.7, 3.15, '#ffd27a'); if (bp) lead(g, t, bp, 160, -200, 'BRAIN', 3.2, { col: '#ffd27a' });
  },
});

// ---- g034 248.29–253.19 "A few weeks later, the tip of your tail is back. The fence is not." (tail back 1.7, fence is not 3.1)
shot('g034', {
  init(T) { const s = pasture(T); s.F = fence(s, { flat: true }); fenceTick(s.F, 0); s.p = s.add(hybrid({ age: 1 })); return s; },
  draw(s, t, i) { sway(i.globalT); const v = 1.46; s.p.position.set(-4 + v * t, 0, 2.2); /* age-1 walk: 0.43 x 3.4 m */ s.p.rotation.y = PI / 2; s.p.pose(t, 'loopWalk');
    const P = s.p.position, k = ease.inOut(prog(t, 2.6, 3.4)); cam(s, t, i, s.at([P.x + lerp(0.5, 2.5, k), lerp(1.3, 2.2, k), lerp(8, 9, k)]), s.at([P.x - lerp(1.2, 0.4, k), lerp(0.9, 0.4, k), lerp(2.2, 0.6, k)]), { push: 0, side: 0, fov: 40 }); },
  overlay(g, t, i, s) { caption(g, t, 'A FEW WEEKS LATER', { a: 0.1, b: 2.6, y: 110, size: 40 });
    const tb = []; s.p.traverse(o => { if (o.isBone && /Tail/i.test(o.name)) tb.push(o); }); if (t > 1.5 && t < 3.0) lead(g, t, P3(s, tb[tb.length - 1]), -200, -170, 'TAIL TIP: BACK', 1.6, { col: '#8fe08a' });
    stampBox(g, t, '✗ FENCE', E.W * 0.7, E.H * 0.72, { at: 3.1, color: '#e2352b', size: 60 }); },
});
// ---- g035 253.19–259.87 "Uncle Dale fixes the fence. 'Turkeys,' he says, 'are getting stronger every year.'" (Turkeys 2.5 s)
shot('g035', {
  init(T) { const s = pasture(T); s.F = fence(s); fenceTick(s.F, 0); s.F.posts.forEach(p => { if (Math.abs(p.position.x) < 2) p.material = M('#b89a70'); }); /* fresh posts */
    s.d = s.add(dale()); s.d.position.set(0.6, 0, 0.9); s.d.rotation.y = 0.5; s.p = s.add(hybrid({ age: 1 })); s.p.position.set(-4.6, 0, 3.4); s.p.rotation.y = 2.2; return s; },
  draw(s, t, i) { sway(i.globalT); s.d.act(t, 'idle'); s.p.pose(t, 'loopIdle_'); cam(s, t, i, s.at([2.0, 1.6, 8.5]), s.at([-1.6, 1.2, 1.6]), { push: 0.12, side: 0.8, fov: 42 }); },
  overlay(g, t, i, s) { nameTag(g, t, 'UNCLE DALE', 'fixing the fence', { at: 0.2, y: E.H - 230 });
    const k = ease.out(prog(t, 2.35, 2.7)); if (k <= 0) return; s.d.updateMatrixWorld(true); const hb = bone(s.d, /Head/) || s.d, [x, y] = P3(s, hb), bx = x - 690, by = y - 240;
    g.save(); g.globalAlpha *= k; g.fillStyle = 'rgba(255,255,255,.95)'; rr(g, bx, by, 620, 150, 28); g.fill(); g.beginPath(); g.moveTo(bx + 480, by + 150); g.lineTo(x - 10, y - 40); g.lineTo(bx + 560, by + 150); g.fill(); g.restore();
    text(g, '"TURKEYS ARE GETTING', bx + 310, by + 52, { size: 40, font: 'Nunito', weight: 900, color: '#222', alpha: k });
    text(g, 'STRONGER EVERY YEAR."', bx + 310, by + 104, { size: 40, font: 'Nunito', weight: 900, color: '#222', alpha: ease.out(prog(t, 3.9, 4.2)) }); },
});
// ---- g036 259.87–262.17 "Power three, working." (working 0.95)
shot('g036', {
  init(T) { const s = pasture(T); s.p = s.add(hybrid({ age: 1 })); s.p.position.set(0, 0, 3); s.p.rotation.y = 0.9; return s; },
  draw(s, t, i) { sway(i.globalT); s.p.pose(t + 0.5, 'loopIdle_'); cam(s, t, i, s.at([3.6, 1.6, 10]), s.at([0, 1.2, 3]), { push: 0.2, side: 0.4, fov: 38 }); },
  overlay(g, t) { power(g, t, 'POWER 3', 'WORKING', { at: 0.1, y: 210, bigSize: 96 }); stampBox(g, t, '✓', E.W / 2 + 330, 150, { at: 0.9, color: GREEN, size: 64, rot: -0.1 }); },
});

// shared with full_g.js
export { heatSetup, thermal, heatFrame, flash, tag, lead, card, cinder, inPlace, turnW, bone };
