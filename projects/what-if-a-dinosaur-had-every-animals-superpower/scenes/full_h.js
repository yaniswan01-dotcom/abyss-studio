// Full video shots g099–g122 (541.1–649.5 s, voice-timed): section 12 the honest part (DNA falls apart, half-life 521 years, 6.8 million years,
// 66 million years, the 2015 chicken embryo snout, never hatched, T. rex colour unknown), section 13 the powers alive today (dioramas, Xochimilco,
// the axolotl), section 14 the bookend (2 a.m. snow, the calf, CAM 1, Ruby at 14, the rock-coloured watcher) and the CTA (powers, poll, subscribe).
import * as THREE from 'three';
import { registerShot, E, ease, prog, clamp, lerp, text, rng } from '/engine/core.js';
import { canvasTex } from '/engine/three-kit.js';
import { nameTag, stampBox } from '/engine/hud2d.js';
import { creature } from '/project/scenes/models.js';
import { hybrid } from '/project/scenes/hybrid.js';
import { ruby } from '/project/scenes/people.js';
import { montana, boulder } from '/project/scenes/montana.js';
import { V, cam, scr, mesh } from '/project/scenes/sets.js';
import { grassField, forest, straw, florAnimate } from '/project/scenes/flora.js';
import { animate } from '/project/scenes/animal_motion.js';
import { realize } from '/project/scenes/real.js';

const PI = Math.PI, ORANGE = '#f2a33a';
const shot = (id, def) => registerShot(id, { kind: '3d', ...def });
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, metalness: 0, ...o });
const sway = t => { globalThis.__T = t; florAnimate(t); };
const world = (T, look) => { const W = montana(T, { look }); return { stage: W.st, add: W.add, W }; };
function grp() { const g = new THREE.Group(); g.add = function (...o) { THREE.Object3D.prototype.add.apply(this, o); return o[0]; }; return g; }
function away(s, x, z, yaw) { const G = s.stage.add(grp()); G.position.set(x, 0, z); G.rotation.y = yaw; G.updateMatrixWorld(true);
  s.add = o => (G.add(o), o); s.at = p => G.localToWorld(V(...p)).toArray(); s.G = G; return s; }
const fade = (t, a, b, d = 0.35) => clamp(Math.min((t - a) / d, (b - t) / d));
/* hide the world's instanced grass/pebbles/trees inside a box around (x, z) (same as full_b.js) */
function clearArea(s, x, z, rx, rz) { const M4 = new THREE.Matrix4(), p = V(), Z = new THREE.Matrix4().makeScale(0, 0, 0);
  s.stage.scene.updateMatrixWorld(true); s.stage.scene.traverse(o => { if (!o.isInstancedMesh) return; let ch = false;
    for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, M4); p.setFromMatrixPosition(M4).applyMatrix4(o.matrixWorld); if (Math.abs(p.x - x) < rx && Math.abs(p.z - z) < rz) { o.setMatrixAt(k, Z); ch = true; } }
    if (ch) o.instanceMatrix.needsUpdate = true; });
  s.stage.scene.children.forEach(o => { if (o.isMesh && o.geometry.boundingSphere?.radius > 60) return; const q = o.getWorldPosition(V()); if (!o.isLight && !o.isCamera && (q.x || q.z) && Math.abs(q.x - x) < rx && Math.abs(q.z - z) < rz) o.visible = false; }); }
/* thin-tracked caps between two rules (place titles, labels): full_b.js style */
function caption(g, t, str, { a = 0.4, b = 99, y = 130, size = 44, sub = '' } = {}) {
  const k = fade(t, a, b); if (k <= 0) return; const rise = (1 - ease.out(clamp((t - a) / 0.8))) * 12;
  g.save(); g.globalAlpha *= k; g.font = `600 ${size}px "Montserrat"`; if ('letterSpacing' in g) g.letterSpacing = `${size * 0.28}px`;
  const w = g.measureText(str).width / 2 + 40; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(E.W / 2 - w - 90, y + rise - 1, 70, 2); g.fillRect(E.W / 2 + w + 20, y + rise - 1, 70, 2); g.restore();
  text(g, str, E.W / 2 + size * 0.14, y + rise, { size, font: 'Montserrat', weight: 600, spacing: size * 0.28, alpha: k, glow: 22, glowColor: 'rgba(0,0,0,.85)' });
  if (sub) text(g, sub, E.W / 2, y + rise + size * 0.95, { size: size * 0.55, font: 'Montserrat', weight: 600, spacing: 5, alpha: k * 0.95, color: '#ffd9b0', glow: 14, glowColor: 'rgba(0,0,0,.8)' });
}
/* bold card (full_b.js f23 "POWER N" style): small orange line over big white */
function power(g, t, top, big, { at = 0.4, out = 99, y = 250, bigSize = 84, bigAt = at } = {}) {
  const a = ease.out(prog(t, at, at + 0.35)) * (1 - prog(t, out, out + 0.3)); if (a <= 0) return;
  const b = ease.out(prog(t, bigAt, bigAt + 0.35)) * (1 - prog(t, out, out + 0.3));
  g.save(); g.globalAlpha *= a; const dy = 14 * (1 - a);
  if (top) text(g, top, E.W / 2, y - bigSize * 0.8 + dy, { size: 36, color: ORANGE, weight: 900, font: 'Nunito', spacing: 6, stroke: 6, strokeColor: 'rgba(20,16,12,.55)' });
  g.restore();
  if (big && b > 0) { g.save(); g.globalAlpha *= b; text(g, big, E.W / 2, y + 14 * (1 - b), { size: bigSize, color: '#fff', weight: 900, font: 'Nunito', spacing: 2, stroke: 12, strokeColor: 'rgba(20,16,12,.6)' }); g.restore(); }
}
/* label with a leader line from a point on screen */
function callout(g, k, [px, py], [lx, ly], str, { size = 34, color = '#fff' } = {}) {
  if (k <= 0) return; g.save(); g.globalAlpha *= k; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 8;
  const ex = lerp(px, lx, ease.out(clamp(k * 1.4))), ey = lerp(py, ly, ease.out(clamp(k * 1.4)));
  g.beginPath(); g.moveTo(px, py); g.lineTo(ex, ey); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px, py, 7, 0, 7); g.fill(); g.restore();
  text(g, str, lx + (lx > px ? 12 : -12), ly - 2, { size, align: lx > px ? 'left' : 'right', font: 'Montserrat', weight: 700, spacing: 4, color, alpha: clamp(k * 2 - 1), glow: 16, glowColor: 'rgba(0,0,0,.9)' });
}
/* blend clip a at time ta with clip b at time tb, bone by bone (pose() stops all actions, so a clip change would snap) */
function blend2(m, ta, a, tb, b, k) {
  if (k <= 0.001) return m.pose(ta, a); if (k >= 0.999) return m.pose(tb, b);
  m.pose(ta, a); const bs = []; m.traverse(o => o.isBone && bs.push([o, o.quaternion.clone(), o.position.clone()]));
  m.pose(tb, b); bs.forEach(([o, q, p]) => { o.quaternion.slerpQuaternions(q, o.quaternion.clone(), k); o.position.lerpVectors(p, o.position.clone(), k); });
  return m;
}
/* materials of a model (remembering their own opacity) and a fade that keeps it */
const mats = m => { const a = []; m.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(x => { if (!a.includes(x)) { x.userData.op0 ??= x.transparent ? x.opacity : 1; a.push(x); } }); }); return a; };
function setOp(list, k) { list.forEach(x => { const o0 = x.userData.op0; x.transparent = k < 1 || o0 < 1; x.opacity = o0 * k; x.depthWrite = k >= 1 && o0 >= 1; }); }
/* a 1D move with eased start and stop: speed at tau, distance at tau (D = duration, r = ramp, V = top speed) */
const vel = (u, D, r, Vm) => u <= 0 || u >= D ? 0 : Vm * Math.min(1, u / r, (D - u) / r);
function trap(u, D, r, Vm) { if (u <= 0) return 0; const tot = Vm * (D - r); if (u >= D) return tot;
  if (u < r) return Vm * u * u / (2 * r); if (u > D - r) return tot - Vm * (D - u) ** 2 / (2 * r); return Vm * r / 2 + Vm * (u - r); }
/* walk along a turning heading (yawAt(tau)) at speed vel(tau): integrates position, returns distance for the clip clock */
function travel(x, z, u, Vm, r, yawAt) { const dt = 1 / 60; let s = 0;
  for (let q = 0; q < u; q += dt) { const h = Math.min(dt, u - q), v = vel(q + h / 2, 1e4, r, Vm), y = yawAt(q + h / 2); x += Math.sin(y) * v * h; z += Math.cos(y) * v * h; s += v * h; }
  return { x, z, s, yaw: yawAt(Math.max(0, u)), w: vel(u, 1e4, r, Vm) / Vm };
}
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a)), lerpA = (a, b, k) => a + wrapA(b - a) * k;
function noiseTex(w, h, base, specks, seed = 3, rep) { return canvasTex(w, h, (c, W, H) => { const R = rng(seed); c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let i = 0; i < W * H / 40; i++) { const [col, a] = specks[(R() * specks.length) | 0]; c.fillStyle = `rgba(${col},${a * (0.4 + R() * 0.6)})`; c.fillRect(R() * W, R() * H, 1 + R() * 3, 1 + R() * 3); } }, rep); }
/* sky-ish equirect for reflections */
function envTex(cols) { const t = canvasTex(256, 128, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); cols.forEach((x, i) => gr.addColorStop(i / (cols.length - 1), x)); c.fillStyle = gr; c.fillRect(0, 0, W, H);
  const R = rng(9); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,240,${0.05 + R() * 0.15})`; c.beginPath(); c.arc(R() * W, R() * H * 0.5, 3 + R() * 12, 0, 7); c.fill(); } });
  t.mapping = THREE.EquirectangularReflectionMapping; return t; }

const at = (gt, a, d = 0.35) => ease.out(prog(gt, a, a + d));
const glowM = c => new THREE.MeshBasicMaterial({ color: c });
function spriteTex() { return canvasTex(64, 64, (c, W) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, W); }); }
const SPT = { t: null };
const sprite = (c, o = 0.8) => new THREE.Sprite(new THREE.SpriteMaterial({ map: SPT.t ||= spriteTex(), color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending }));

// ======================= the dark explainer lab (sections 12, 13 dioramas, CTA): grid floor, hex wall, dust in the light =======================
function lab(T, { fog = [14, 40] } = {}) {
  const st = T.stage({ sky: ['#101a28', '#05080d'], fog, fogColor: '#05080d', keyColor: '#cfe0ff', keyIntensity: 0.9, keyPos: [3, 8, 9], ambient: 0.45, ambientSky: '#6a7a99', shadowSize: 8, bloom: 0.4 });
  const s = { stage: st, add: st.add }, R = rng(12);
  const floorT = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#0d1219'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,130,170,.16)'; c.lineWidth = 2; for (let x = 0; x <= w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); c.beginPath(); c.moveTo(0, x); c.lineTo(w, x); c.stroke(); }
    for (let k = 0; k < 1500; k++) { c.fillStyle = `rgba(160,190,220,${R() * 0.05})`; c.fillRect(R() * w, R() * h, 2, 2); } }, [10, 10]);
  s.add(mesh(new THREE.PlaneGeometry(60, 60), M('#ffffff', { map: floorT, roughness: 0.3, metalness: 0.4 }), 0, 0, 0, false)).rotation.x = -PI / 2;
  const wallT = canvasTex(1024, 512, (c, w, h) => { c.fillStyle = '#0e1622'; c.fillRect(0, 0, w, h); for (let k = 0; k < 1800; k++) { c.fillStyle = `rgba(120,160,210,${R() * 0.05})`; c.fillRect(R() * w, R() * h, 3, 3); }
    c.strokeStyle = 'rgba(120,170,220,.08)'; c.lineWidth = 2; for (let y = 0; y < h; y += 40) for (let x = (y / 40 % 2) * 23; x < w; x += 46) { c.beginPath(); for (let a = 0; a < 7; a++) c.lineTo(x + Math.cos(a * PI / 3) * 22, y + Math.sin(a * PI / 3) * 22); c.stroke(); } });
  s.add(mesh(new THREE.PlaneGeometry(40, 12), M('#ffffff', { map: wallT, roughness: 0.8 }), 0, 5, -4, false));
  s.dust = Array.from({ length: 50 }, (_, k) => { const p = sprite('#9fc4ff', 0.25); p.scale.setScalar(0.03 + (k % 3) * 0.012); s.add(p); return p; });
  return s;
}
function dust(s, gt, cx = 0, cz = 0) { s.dust.forEach((p, k) => { const u = (gt * 0.03 + k * 0.137) % 1; p.position.set(cx - 4 + ((k * 0.618) % 1) * 8 + Math.sin(gt * 0.3 + k) * 0.2, 0.3 + u * 3, cz + (k % 5) * 0.5); p.material.opacity = 0.25 * Math.sin(u * PI); }); }
const pedestal = (s, x, z, r = 0.7) => { s.add(mesh(new THREE.CylinderGeometry(r, r * 1.08, 0.5, 48), M('#1a2230', { metalness: 0.5, roughness: 0.3 }), x, 0.25, z));
  s.add(mesh(new THREE.TorusGeometry(r, 0.015, 6, 64), glowM(new THREE.Color(0.4, 0.7, 1.2)), x, 0.5, z, false)).rotation.x = PI / 2; };
const spot = (s, c, p, tg, i = 30) => { const L = new THREE.SpotLight(c, i, 14, 0.5, 0.7, 1.2); L.position.set(...p); L.target.position.set(...tg); s.add(L, L.target); return L; };

// ---- the DNA helix: two backbones of beads + base-pair rungs; each rung has a fixed random 'r' that decides when it decays
function helix(s, { n = 40, h = 3.2, r = 0.38, y0 = 0.7 } = {}) {
  const H = { n, beads: new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3, emissive: '#1a3a66' }), n * 2),
    rungs: new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 8), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4, emissive: '#221100' }), n), R: rng(21), d: [] };
  const cols = ['#ff6a4a', '#ffd24a', '#4ad2ff', '#7aff8a'].map(c => new THREE.Color(c));
  for (let k = 0; k < n; k++) { H.d.push({ r: H.R(), vx: (H.R() - 0.5) * 2, vz: (H.R() - 0.5) * 2, vy: 0.5 + H.R(), delay: H.R() * 0.9, spin: H.R() * 6 }); H.rungs.setColorAt(k, cols[k % 4]); H.beads.setColorAt(2 * k, new THREE.Color('#bcd8ff')); H.beads.setColorAt(2 * k + 1, new THREE.Color('#bcd8ff')); }
  H.g = s.add(grp()); H.g.add(H.beads); H.g.add(H.rungs); H.h = h; H.r = r; H.y0 = y0; H.beads.castShadow = true; return H;
}
/* keep(k) 0..1 = how much of rung k remains; fall 0..1 = time since it broke (pieces drop and tumble) */
function helixRun(H, gt, keep = () => 1, fall = () => 0) {
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), up = V(0, 1, 0);
  H.g.rotation.y = gt * 0.5;
  for (let k = 0; k < H.n; k++) { const d = H.d[k], a = k * 0.45, y = H.y0 + k / H.n * H.h, kp = clamp(keep(k)), f = Math.max(0, fall(k));
    const drop = V(d.vx * f, d.vy * f - 4.9 * f * f, d.vz * f), ends = [0, PI].map(o => V(Math.cos(a + o) * H.r, Math.max(0.05, y + drop.y), Math.sin(a + o) * H.r).add(V(drop.x, 0, drop.z)));
    ends.forEach((p, j) => { p.y = Math.max(0.06, p.y); m4.compose(p, q.identity(), V(1, 1, 1).multiplyScalar(0.06 * kp)); H.beads.setMatrixAt(2 * k + j, m4); });
    const mid = ends[0].clone().add(ends[1]).multiplyScalar(0.5), dir = ends[1].clone().sub(ends[0]); q.setFromUnitVectors(up, dir.clone().normalize()); if (f > 0) q.multiply(new THREE.Quaternion().setFromEuler(e.set(f * d.spin, 0, f * 2)));
    m4.compose(mid, q, V(0.025 * kp, dir.length() * (f > 0 ? 0.5 : 0.92) * (kp > 0 ? 1 : 0), 0.025 * kp)); H.rungs.setMatrixAt(k, m4); }
  H.beads.instanceMatrix.needsUpdate = H.rungs.instanceMatrix.needsUpdate = true;
}
function helixSet(T) { const s = lab(T); pedestal(s, 0, 0, 0.9); s.H = helix(s); spot(s, '#bfe0ff', [2, 6, 4], [0, 1.5, 0], 60); spot(s, '#ff9a5a', [-3, 4, 2], [0, 1.5, 0], 25); return s; }
const helixCam = (s, t, i, d = 5.2) => cam(s, t, i, [1.2, 2.3, d], [0, 2.0, 0], { push: 0.12, side: 0.8, fov: 40 });

// ======================= SECTION 12: the honest part =======================
// ---- g099 541.11–545.47: nobody can actually build you (wireframe Patch on the grid, glitching apart on "build")
shot('g099', {
  init(T) { const s = lab(T); pedestal(s, 0, 0, 2.6); s.p = s.add(hybrid({ age: 3 })); s.p.position.y = 0.5; s.p.scale.multiplyScalar(0.7);
    s.wm = new THREE.MeshBasicMaterial({ color: '#5fd0ff', wireframe: true, transparent: true, opacity: 0.55, depthWrite: false }); s.p.traverse(o => { if (o.isMesh) o.material = s.wm; });
    spot(s, '#9fd0ff', [0, 6, 3], [0, 1, 0], 40); return s; },
  draw(s, t, i) { const gt = i.globalT, gl = prog(gt, 544.4, 545.4); dust(s, gt); s.p.rotation.y = 0.9 + t * 0.12; s.p.pose(gt, 'loopIdle_');
    const fl = gl > 0 && Math.sin(gt * 47) > 0.2 ? 0.15 : 1; s.wm.opacity = 0.55 * fl * (1 - 0.6 * gl); s.wm.color.set('#5fd0ff').lerp(new THREE.Color('#ff4a3a'), gl); s.p.position.x = gl > 0 ? Math.sin(gt * 61) * 0.05 * gl : 0;
    cam(s, t, i, [0.5, 2.4, 6.4], [0, 1.2, 0], { push: 0.1, side: 1, fov: 40 }); },
  overlay(g, t, i) { const gt = i.globalT; caption(g, t, 'THE HONEST PART', { a: 541.9 - 541.11, y: 120, size: 48 });
    if (gt > 543.3) power(g, gt, '', 'NOBODY CAN BUILD YOU', { at: 543.3, y: E.H - 150, bigSize: 76 }); },
});
// ---- g100 545.47–547.19: DNA falls apart
shot('g100', {
  init(T) { return helixSet(T); },
  draw(s, t, i) { const gt = i.globalT; dust(s, gt); helixRun(s.H, gt, () => 1, k => (gt - 546.0 - s.H.d[k].delay * 0.6) * 1.0); helixCam(s, t, i); },
  overlay(g, t, i) { power(g, i.globalT, '', 'DNA FALLS APART', { at: 545.6, y: 150, bigSize: 80 }); },
});
// ---- g101 547.19–554.57: 2012 study of 158 fossil bones; half-life ~521 years: the rungs halve, three times
const HL0 = 551.5, HLD = 0.95; /* one half-life per HLD seconds of screen time, starting on "half-life" */
const halves = gt => Math.max(0, (gt - HL0) / HLD);
shot('g101', {
  init(T) { return helixSet(T); },
  draw(s, t, i) { const gt = i.globalT, n = Math.min(3, halves(gt)); dust(s, gt); helixRun(s.H, gt, k => clamp((0.5 ** n - s.H.d[k].r) * 12 + 1)); helixCam(s, t, i, 5.6); },
  overlay(g, t, i) { const gt = i.globalT, a = at(gt, 547.45);
    if (a > 0) { g.save(); g.globalAlpha *= a; g.fillStyle = 'rgba(8,14,22,.82)'; g.beginPath(); g.roundRect(70, 90, 560, 190, 16); g.fill(); g.strokeStyle = ORANGE; g.lineWidth = 3; g.stroke(); g.restore();
      text(g, '2012 STUDY', 350, 150, { size: 50, weight: 900, font: 'Nunito', color: ORANGE, alpha: a }); text(g, `${Math.round(158 * at(gt, 548.3, 0.9))} FOSSIL BONES`, 350, 220, { size: 46, weight: 900, font: 'Nunito', alpha: at(gt, 548.3) }); }
    const b = at(gt, 551.4); if (b > 0) { text(g, 'DNA HALF-LIFE ≈ 521 YEARS', E.W * 0.7, 170, { size: 54, weight: 900, font: 'Nunito', alpha: b, stroke: 9, strokeColor: 'rgba(0,0,0,.6)' });
      const n = Math.min(3, Math.floor(halves(gt))); ['521 YRS · ½ LEFT', '1,042 YRS · ¼ LEFT', '1,563 YRS · ⅛ LEFT'].forEach((str, k) => { if (k < n) text(g, str, E.W * 0.7, 250 + k * 52, { size: 36, font: 'Montserrat', weight: 700, spacing: 3, color: k === n - 1 ? '#ffd9a0' : 'rgba(255,255,255,.55)', alpha: at(gt, HL0 + (k + 1) * HLD, 0.25) }); }); } },
});
// ---- g102 554.57–559.73: even frozen, every strand gone within ~6.8 million years (frost on the helix; the last rungs go)
shot('g102', {
  init(T) { const s = helixSet(T); s.H.beads.material.emissive.set('#3a7aaa'); s.frost = []; const R = rng(5);
    for (let k = 0; k < 40; k++) { const p = sprite('#cfefff', 0.6); const a = R() * 6.28; p.position.set(Math.cos(a) * 0.6, 0.8 + R() * 3, Math.sin(a) * 0.6); p.scale.setScalar(0.08 + R() * 0.1); p.ph = R() * 6; s.add(p); s.frost.push(p); }
    s.add(mesh(new THREE.CylinderGeometry(0.85, 0.85, 3.6, 40, 1, true), new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.12, roughness: 0.1, metalness: 0.3, side: THREE.DoubleSide, depthWrite: false }), 0, 2.3, 0, false)); return s; },
  draw(s, t, i) { const gt = i.globalT, n = 3 + 9 * ease.in(prog(gt, 555.9, 558.7)); dust(s, gt); s.frost.forEach(p => { p.material.opacity = 0.4 + 0.3 * Math.sin(gt * 3 + p.ph); });
    helixRun(s.H, gt * 0.4, k => clamp((0.5 ** n - s.H.d[k].r) * 12 + 1)); helixCam(s, t, i, 5.0); },
  overlay(g, t, i) { const gt = i.globalT; caption(g, t, 'EVEN FROZEN', { a: 554.72 - 554.57, y: 120, size: 44 });
    if (gt > 557.4) power(g, gt, '(EVEN FROZEN)', 'GONE WITHIN ~6.8 MILLION YEARS', { at: 557.4, y: E.H - 140, bigSize: 64 }); },
});
// ---- g103 559.73–563.35: the last T. rex died 66 million years ago: a timeline with the huge gap
shot('g103', {
  init(T) { const s = lab(T); s.rex = s.add(creature('trex', { length: 5, ground: true })); s.rex.position.set(-4.5, 0, -1.5); s.rex.rotation.y = 0.7;
    s.rex.traverse(o => { if (o.isMesh) o.material = M('#3a3430', { roughness: 0.8 }); }); spot(s, '#ff7a4a', [-2, 5, 3], [-4.5, 1.5, -1.5], 80); return s; },
  draw(s, t, i) { const gt = i.globalT; dust(s, gt); s.rex.pose(gt, 'loopIdle'); cam(s, t, i, [0, 2.6, 9], [-1, 1.8, 0], { push: 0.08, side: 0.5, fov: 42 }); },
  overlay(g, t, i) { const gt = i.globalT, X1 = E.W - 200, X0 = 330, Y = E.H * 0.72, x68 = X1 - (X1 - X0) * 6.8 / 66;
    const a = at(gt, 559.8), b = ease.inOut(prog(gt, 560.2, 561.3)); if (a <= 0) return; g.save(); g.globalAlpha *= a;
    g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(X0, Y - 6, X1 - X0, 12); g.fillStyle = '#ff5a4a'; g.fillRect(x68, Y - 6, X1 - x68, 12);
    g.fillStyle = 'rgba(255,90,74,.18)'; g.fillRect(X1 - (X1 - X0) * b, Y - 30, (X1 - X0) * b - (X1 - x68), 60); g.restore();
    const tick = (x, str, sub, k, up) => { if (k <= 0) return; g.save(); g.globalAlpha *= k; g.fillStyle = '#fff'; g.fillRect(x - 2, Y - 34, 4, 68); g.restore();
      text(g, str, x, Y + (up ? -70 : 72), { size: 42, weight: 900, font: 'Nunito', alpha: k, stroke: 6, strokeColor: 'rgba(0,0,0,.6)' }); if (sub) text(g, sub, x, Y + (up ? -110 : 110), { size: 30, font: 'Montserrat', weight: 700, spacing: 3, color: '#ffb0a0', alpha: k }); };
    tick(X1, 'NOW', '', a, false); tick(x68, '6.8 MILLION YRS', 'DNA GONE', at(gt, 560.0), true);
    tick(X1 - (X1 - X0) * b, b > 0.98 ? '66 MILLION YEARS AGO' : `${Math.round(66 * b)} MILLION`, b > 0.98 ? 'LAST T. REX' : '', b, false);
    text(g, 'NO DNA LEFT', (X0 + x68) / 2, Y - 60, { size: 30, font: 'Montserrat', weight: 700, spacing: 8, color: 'rgba(255,255,255,.7)', alpha: at(gt, 562.0) }); },
});
// ---- the egg (g104–g107): a big candled chicken egg on a pedestal with the embryo inside; the beak can morph into a snout
function eggSet(T) {
  const s = lab(T); pedestal(s, 0, 0, 0.8);
  const pts = []; for (let k = 0; k <= 24; k++) { const u = k / 24, y = u * 1.5, r = 0.52 * Math.sin(PI * u) ** 0.8 * (1 - 0.18 * u); pts.push(new THREE.Vector2(Math.max(0.001, r), y)); }
  const shellT = noiseTex(256, 256, '#f2e2c6', [['200,170,130', 0.4], ['255,250,240', 0.5], ['170,140,110', 0.3]], 3);
  s.shell = s.add(mesh(new THREE.LatheGeometry(pts, 48), new THREE.MeshStandardMaterial({ map: shellT, color: '#ffe8c8', transparent: true, opacity: 0.32, roughness: 0.5, depthWrite: false, side: THREE.DoubleSide, emissive: '#ff8a3a', emissiveIntensity: 0.25 }), 0, 0.5, 0, false));
  s.glow = new THREE.PointLight('#ffb070', 8, 3, 1.5); s.glow.position.set(0, 1.1, 0); s.add(s.glow);
  const E2 = s.emb = s.add(grp()); E2.position.set(0, 1.15, 0); E2.rotation.y = -0.4; const skin = M('#f0a890', { roughness: 0.5, emissive: '#401810', emissiveIntensity: 0.4 });
  E2.add(mesh(new THREE.SphereGeometry(0.22, 24, 16), M('#ffc23a', { roughness: 0.4, emissive: '#6a3a00', emissiveIntensity: 0.6 }), 0, -0.28, 0)); /* yolk */
  for (let k = 0; k < 6; k++) { const a = k * 1.05, c = new THREE.CatmullRomCurve3([V(0, -0.1, 0), V(Math.cos(a) * 0.18, -0.18, Math.sin(a) * 0.18), V(Math.cos(a + 0.4) * 0.24, -0.3, Math.sin(a + 0.4) * 0.24)]); E2.add(mesh(new THREE.TubeGeometry(c, 12, 0.008, 4), M('#c8202a', { emissive: '#600', emissiveIntensity: 0.5 }), 0, 0, 0, false)); }
  const body = E2.add(mesh(new THREE.TorusGeometry(0.13, 0.075, 12, 28, PI * 1.35), skin, 0, 0, 0)); body.rotation.set(0, PI / 2, 0.4);
  const head = E2.add(grp()); head.position.set(0, 0.12, 0.1); head.add(mesh(new THREE.SphereGeometry(0.1, 20, 14), skin, 0, 0, 0));
  head.add(mesh(new THREE.SphereGeometry(0.045, 14, 10), M('#1a1012', { roughness: 0.2 }), 0.06, 0.02, 0.04));
  s.beak = head.add(mesh(new THREE.ConeGeometry(0.035, 0.13, 14), M('#e8b84a', { roughness: 0.4 }), 0, -0.01, 0.14)); s.beak.rotation.x = PI / 2;
  s.snout = head.add(mesh(new THREE.CapsuleGeometry(0.05, 0.06, 6, 14), skin, 0, -0.02, 0.11)); s.snout.rotation.x = PI / 2; s.snout.scale.setScalar(0.01);
  [-1, 1].forEach(x => s.snout.add(mesh(new THREE.SphereGeometry(0.009, 8, 6), M('#5a2a20'), x * 0.02, 0.05, 0.02)));
  s.heart = E2.add(mesh(new THREE.SphereGeometry(0.03, 10, 8), M('#ff2a2a', { emissive: '#a00', emissiveIntensity: 1 }), 0, 0.02, 0.1));
  E2.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, -0.02, -0.1), V(0.02, -0.14, -0.14), V(0.06, -0.2, -0.05)]), 16, 0.025, 6), skin, 0, 0, 0)); /* tail */
  spot(s, '#fff0dc', [1.5, 4, 3], [0, 1.2, 0], 25); return s;
}
function eggRun(s, gt, morph = 0, dim = 0) { const b = Math.max(0, Math.sin(gt * 8)) ** 6; s.heart.scale.setScalar(1 + 0.4 * b * (1 - dim)); s.emb.rotation.y = -0.4 + 0.1 * Math.sin(gt * 0.6); s.emb.position.y = 1.15 + 0.01 * Math.sin(gt * 1.4);
  s.beak.scale.set(1 + morph * 0.6, 1 - morph * 0.95, 1 + morph * 0.6); s.beak.visible = morph < 0.97; s.snout.scale.setScalar(Math.max(0.01, ease.out(clamp(morph * 1.2 - 0.1))));
  s.glow.intensity = 8 * (1 - 0.75 * dim); s.shell.material.emissiveIntensity = 0.25 * (1 - 0.7 * dim); }
const eggCam = (s, t, i, d = 3.2, y = 1.3) => cam(s, t, i, [0.6, y + 0.2, d], [0, 1.15, 0], { push: 0.12, side: 0.4, fov: 36 });
// ---- g104 563.35–567.45: the closest anyone has come was in 2015
shot('g104', { init(T) { return eggSet(T); },
  draw(s, t, i) { dust(s, i.globalT); eggRun(s, i.globalT); eggCam(s, t, i, 4.4, 1.6); },
  overlay(g, t, i) { const gt = i.globalT; if (gt > 565.3) power(g, gt, 'THE CLOSEST ANYONE HAS COME', '2015', { at: 565.3, y: 200, bigSize: 120 }); } });
// ---- g105 567.45–571.03: scientists switched off two signals in chicken embryos
function toggle(g, x, y, label, off) { g.save(); g.fillStyle = 'rgba(8,14,22,.85)'; g.beginPath(); g.roundRect(x - 190, y - 44, 380, 88, 44); g.fill(); g.strokeStyle = off > 0.5 ? '#ff5a4a' : '#5fd0ff'; g.lineWidth = 3; g.stroke();
  const kx = x + 110 + lerp(30, -30, off); g.fillStyle = off > 0.5 ? '#ff5a4a' : '#5fd0ff'; g.beginPath(); g.roundRect(x + 60, y - 24, 100, 48, 24); g.globalAlpha *= 0.35; g.fill(); g.globalAlpha /= 0.35; g.beginPath(); g.arc(kx, y, 20, 0, 7); g.fill(); g.restore();
  text(g, label, x - 60, y, { size: 30, weight: 900, font: 'Nunito' }); text(g, off > 0.5 ? 'OFF' : 'ON', x + 110, y + 50, { size: 22, weight: 900, font: 'Nunito', color: off > 0.5 ? '#ff8a7a' : '#9fe0ff' }); }
shot('g105', { init(T) { return eggSet(T); },
  draw(s, t, i) { dust(s, i.globalT); eggRun(s, i.globalT); eggCam(s, t, i, 3.0); },
  overlay(g, t, i) { const gt = i.globalT; caption(g, t, 'CHICKEN EMBRYO', { a: 569.6 - 567.45, y: 110, size: 40 });
    const a = at(gt, 568.3); if (a > 0) { g.save(); g.globalAlpha *= a; toggle(g, E.W - 300, E.H * 0.42, 'SIGNAL 1', ease.inOut(prog(gt, 568.64, 568.9))); toggle(g, E.W - 300, E.H * 0.42 + 120, 'SIGNAL 2', ease.inOut(prog(gt, 568.9, 569.2))); g.restore(); } } });
// ---- g106 571.03–575.47: and the beak grew back into a dinosaur-like snout
shot('g106', { init(T) { return eggSet(T); },
  draw(s, t, i) { const gt = i.globalT; dust(s, gt); eggRun(s, gt, ease.inOut(prog(gt, 571.9, 574.1))); const h = s.snout.getWorldPosition(V());
    s.shell.material.opacity = 0.18; s.shell.material.emissiveIntensity = 0.08; cam(s, t, i, [h.x + 0.9, h.y + 0.15, h.z + 2.0], [h.x, h.y, h.z], { push: 0.15, side: 0.2, fov: 26 }); },
  overlay(g, t, i, s) { const gt = i.globalT, h = s.snout.getWorldPosition(V()), p = scr(s, h.x, h.y, h.z), m = prog(gt, 571.9, 574.1);
    callout(g, at(gt, 571.4) * (1 - prog(gt, 572.6, 572.9)), p, [p[0] + 260, p[1] - 160], 'BEAK');
    callout(g, at(gt, 573.6), p, [p[0] + 260, p[1] - 160], 'DINOSAUR-LIKE SNOUT', { color: '#ffd9a0' }); } });
// ---- g107 575.47–581.01: those embryos never hatched; and some things we still don't know
shot('g107', { init(T) { return eggSet(T); },
  draw(s, t, i) { const gt = i.globalT; dust(s, gt); eggRun(s, gt, 1, ease.inOut(prog(gt, 576.3, 577.6))); eggCam(s, t, i, 4.0, 1.5); },
  overlay(g, t, i) { const gt = i.globalT; stampBox(g, gt, 'NEVER HATCHED', E.W * 0.66, E.H * 0.3, { at: 577.0, size: 64 });
    for (let k = 0; k < 7; k++) { const a = at(gt, 578.6 + k * 0.18, 0.5); if (a > 0) text(g, '?', 260 + k * 230, 200 + (k % 3) * 120 + Math.sin(gt * 1.5 + k) * 14, { size: 70 + (k % 3) * 24, weight: 900, font: 'Nunito', color: 'rgba(170,200,235,.75)', alpha: a * 0.8 }); } } });
// ---- g108 581.01–584.13: what colour was a real T. rex? (the model cycles through candidate colours)
const REXC = ['#6b7d4a', '#8a5a3a', '#3a5a7a', '#b0a890', '#5a3a5a', '#c08040', '#4a4a44'].map(c => new THREE.Color(c));
function rexSet(T) { const s = lab(T); pedestal(s, 0, 0, 2.6); s.rex = s.add(creature('trex', { length: 5.5, ground: true })); s.rex.position.y = 0.5; s.rex.rotation.y = 0.9; s.rm = mats(s.rex); s.rm.forEach(m => { m.userData.c0 = m.color.clone(); });
  spot(s, '#ffffff', [3, 7, 6], [0, 1.5, 0], 70); spot(s, '#7ab0ff', [-4, 5, -1], [0, 1.5, 0], 30); return s; }
shot('g108', { init(T) { return rexSet(T); },
  draw(s, t, i) { const gt = i.globalT, u = Math.max(0, gt - 581.3) / 0.45, k = Math.floor(u), f = ease.inOut(clamp((u - k) * 3)), c = REXC[k % 7].clone().lerp(REXC[(k + 1) % 7], f);
    s.rm.forEach(m => m.color.copy(m.userData.c0).multiply(c).multiplyScalar(1.6)); dust(s, gt); s.rex.pose(gt, 'loopIdle'); cam(s, t, i, [1.5, 2.6, 8.5], [0, 1.9, 0], { push: 0.1, side: 1, fov: 42 }); },
  overlay(g, t, i) { power(g, i.globalT, '', 'WHAT COLOUR WAS T. REX?', { at: 581.2, y: 130, bigSize: 80 }); } });
// ---- g109 584.13–585.71: nobody knows (the colour drains to a silhouette with a big question mark)
shot('g109', { init(T) { return rexSet(T); },
  draw(s, t, i) { const gt = i.globalT, k = ease.inOut(prog(gt, 584.2, 584.8)); s.rm.forEach(m => m.color.copy(m.userData.c0).multiply(REXC[6]).multiplyScalar(1.6 * (1 - k) + 0.04)); dust(s, gt); s.rex.pose(gt, 'loopIdle'); cam(s, t, i, [1.5, 2.6, 8.5], [0, 1.9, 0], { push: 0.1, side: 1, fov: 42 }); },
  overlay(g, t, i) { const gt = i.globalT, a = ease.outBack(clamp((gt - 584.3) / 0.4)); if (a > 0) { g.save(); g.translate(E.W * 0.5, E.H * 0.42); g.scale(a, a); text(g, '?', 0, 0, { size: 380, weight: 900, font: 'Nunito', color: 'rgba(255,255,255,.9)', stroke: 18, strokeColor: 'rgba(0,0,0,.5)' }); g.restore(); }
    power(g, gt, '', 'NOBODY KNOWS', { at: 584.3, y: E.H - 130, bigSize: 72 }); } });

// ======================= SECTION 13: every power is real and alive today =======================
const POW = [{ t: 'BITE', c: '#ff5a2e' }, { t: 'SKIN', c: '#3aa8ff' }, { t: 'HEAT SENSE', c: '#ff9a1a' }, { t: 'REGROWTH', c: '#4be08a' }, { t: 'SEE-THROUGH', c: '#9ff0e8' }];
/* hand-drawn power icons in a circle (k = 0..4) */
function icon(g, k, x, y, r, a = 1) {
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.fillStyle = 'rgba(12,18,28,.9)'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.lineWidth = r * 0.07; g.strokeStyle = POW[k].c; g.stroke();
  g.fillStyle = POW[k].c; g.strokeStyle = POW[k].c; g.lineWidth = r * 0.06; const s = r / 100;
  if (k === 0) { g.beginPath(); g.moveTo(-38 * s, -40 * s); g.quadraticCurveTo(0, -60 * s, 38 * s, -40 * s); g.quadraticCurveTo(20 * s, 10 * s, 4 * s, 55 * s); g.quadraticCurveTo(-12 * s, 10 * s, -38 * s, -40 * s); g.fill(); }
  if (k === 1) { g.beginPath(); g.ellipse(0, 0, 55 * s, 28 * s, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(12,18,28,.8)'; for (let j = -2; j <= 2; j++) g.fillRect(j * 18 * s - 3 * s, -18 * s, 6 * s, 36 * s); g.fillStyle = POW[k].c;
    for (let j = 0; j < 5; j++) { g.beginPath(); g.moveTo(-55 * s, (j - 2) * 6 * s); g.quadraticCurveTo(-80 * s, (j - 2) * 14 * s, -88 * s, (j - 2) * 18 * s); g.stroke(); } }
  if (k === 2) { g.beginPath(); g.moveTo(-50 * s, 30 * s); g.quadraticCurveTo(-50 * s, -40 * s, 10 * s, -30 * s); g.quadraticCurveTo(60 * s, -20 * s, 55 * s, 15 * s); g.quadraticCurveTo(0, 40 * s, -50 * s, 30 * s); g.fill();
    g.fillStyle = 'rgba(12,18,28,1)'; g.beginPath(); g.arc(5 * s, -12 * s, 8 * s, 0, 7); g.arc(32 * s, 0, 5 * s, 0, 7); g.fill(); g.strokeStyle = '#ffd06a'; for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(70 * s, 0, (14 + j * 12) * s, -0.6, 0.6); g.stroke(); } }
  if (k === 3) { g.beginPath(); g.ellipse(0, 10 * s, 42 * s, 34 * s, 0, 0, 7); g.fill(); [-1, 1].forEach(sx => { for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(sx * 36 * s, (j * 14 - 10) * s); g.quadraticCurveTo(sx * 62 * s, (j * 22 - 40) * s, sx * 70 * s, (j * 26 - 34) * s); g.stroke(); } });
    g.fillStyle = 'rgba(12,18,28,1)'; [-1, 1].forEach(sx => { g.beginPath(); g.arc(sx * 15 * s, 0, 5 * s, 0, 7); g.fill(); }); g.strokeStyle = 'rgba(12,18,28,1)'; g.beginPath(); g.arc(0, 18 * s, 14 * s, 0.3, PI - 0.3); g.stroke(); }
  if (k === 4) { g.globalAlpha *= 0.5; g.beginPath(); g.ellipse(0, 12 * s, 50 * s, 36 * s, 0, 0, 7); g.fill(); [-1, 1].forEach(sx => { g.beginPath(); g.arc(sx * 26 * s, -24 * s, 16 * s, 0, 7); g.fill(); }); g.globalAlpha /= 0.5;
    g.lineWidth = r * 0.04; g.beginPath(); g.ellipse(0, 12 * s, 50 * s, 36 * s, 0, 0, 7); g.stroke(); g.fillStyle = '#ff3a3a'; g.beginPath(); g.arc(0, 14 * s, 10 * s, 0, 7); g.fill(); g.fillStyle = '#111'; [-1, 1].forEach(sx => { g.beginPath(); g.arc(sx * 26 * s, -24 * s, 6 * s, 0, 7); g.fill(); }); }
  g.restore(); text(g, POW[k].t, x, y + r + 34, { size: r * 0.26, weight: 900, font: 'Nunito', color: POW[k].c, alpha: a, spacing: 2 });
}
function iconRow(g, gt, t0, { y = E.H * 0.5, r = 110, step = 0.25, checkAt = null } = {}) {
  for (let k = 0; k < 5; k++) { const a = ease.outBack(clamp((gt - t0 - k * step) / 0.4)); if (a <= 0) continue; const x = E.W / 2 + (k - 2) * r * 3.1;
    g.save(); g.translate(x, y); g.scale(a, a); g.translate(-x, -y); icon(g, k, x, y, r); g.restore();
    if (checkAt) { const c = ease.outBack(clamp((gt - checkAt - k * 0.12) / 0.35)); if (c > 0) { g.save(); g.translate(x + r * 0.72, y - r * 0.72); g.scale(c, c); g.fillStyle = '#3ad06a'; g.beginPath(); g.arc(0, 0, r * 0.28, 0, 7); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = r * 0.07; g.beginPath(); g.moveTo(-r * 0.12, 0); g.lineTo(-r * 0.03, r * 0.1); g.lineTo(r * 0.14, -r * 0.1); g.stroke(); g.restore(); } } }
}
// ---- g110 585.71–587.35: but here's the part I love (sunrise over the badlands, adult Patch on the prairie)
shot('g110', {
  init(T) { const W = montana(T, { look: 'dawn' }), s = { stage: W.st, add: W.add }; s.p = s.add(hybrid({ age: 'adult' })); s.p.position.set(-6, 0, 6); s.p.rotation.y = -0.9; return s; },
  draw(s, t, i) { sway(i.globalT); s.p.pose(i.globalT, 'loopIdle_'); cam(s, t, i, [14, 1.2, 26], [-6, 4.5, 4], { push: 0.12, side: 2, fov: 40 }); },
});
// ---- g111 587.35–593.15: every one of your five powers is real and alive today
shot('g111', {
  init(T) { const s = lab(T); spot(s, '#bfe0ff', [0, 6, 5], [0, 1, 0], 30); return s; },
  draw(s, t, i) { dust(s, i.globalT); cam(s, t, i, [0, 2, 7], [0, 1.6, 0], { push: 0.1, side: 0.5, fov: 40 }); },
  overlay(g, t, i) { const gt = i.globalT; iconRow(g, gt, 588.5, { y: E.H * 0.5, checkAt: 590.6 }); power(g, gt, 'YOUR 5 POWERS', 'REAL · ALIVE TODAY', { at: 587.5, bigAt: 590.2, y: 200, bigSize: 80 }); },
});
// ---- g112 593.15–607.03: four living dioramas: cuttlefish (sea), rattlesnake (Hell Creek rocks), glass frog (rainforest), axolotl (CRITICALLY ENDANGERED)
const DX = [-6, -2, 2, 6];
const LEAFG = () => { const g = new THREE.PlaneGeometry(1, 2, 6, 12); g.rotateX(-PI / 2); g.translate(0, 0, 1); const p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setY(k, 0.12 * Math.abs(p.getX(k)) - 0.05 * p.getZ(k) ** 2); g.computeVertexNormals(); return g; };
const leafMat = () => M('#ffffff', { side: THREE.DoubleSide, alphaTest: 0.5, roughness: 0.45, map: canvasTex(128, 256, (c, W, H) => { c.beginPath(); c.moveTo(W / 2, 3); c.bezierCurveTo(W, H * 0.1, W, H * 0.6, W / 2, H - 2); c.bezierCurveTo(0, H * 0.6, 0, H * 0.1, W / 2, 3); c.fillStyle = '#3f7a2a'; c.fill(); c.strokeStyle = 'rgba(200,255,170,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.stroke(); }) });
function dioramas(T) {
  const s = lab(T, { fog: [10, 30] }), R = rng(3);
  /* frames: dark booths with a coloured rim */
  DX.forEach((x, k) => { s.add(mesh(new THREE.BoxGeometry(3.6, 0.5, 2.6), M('#1a2230', { metalness: 0.5, roughness: 0.3 }), x, 0.25, 0)); s.add(mesh(new THREE.BoxGeometry(3.6, 0.03, 0.03), glowM(new THREE.Color(POW[k + 1].c).multiplyScalar(2)), x, 0.51, 1.3, false)); });
  /* 1 sea tank: glass, sand, cuttlefish */
  s.add(mesh(new THREE.BoxGeometry(3.2, 2.2, 2.2), new THREE.MeshStandardMaterial({ color: '#4aa0d8', transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2, depthWrite: false }), DX[0], 1.6, 0, false));
  s.add(mesh(new THREE.BoxGeometry(3.1, 0.15, 2.1), M('#c8b890'), DX[0], 0.58, 0)); s.cut = s.add(creature('cuttlefish', { length: 0.6 })); s.cut.position.set(DX[0], 1.5, 0.2); animate(s.cut, 0, { gait: 'swim' });
  const blueL = new THREE.PointLight('#5ab0ff', 12, 5, 1.5); blueL.position.set(DX[0], 2.6, 0.8); s.add(blueL);
  /* 2 Hell Creek rocks: boulders, a ledge, the rattlesnake coiled underneath */
  [[-0.9, -0.3, 0.7], [0.8, -0.5, 0.9], [0.2, -0.8, 0.6]].forEach(([x, z, r], k) => s.add(boulder(r, { seed: k + 3, look: 'day' })).position.set(DX[1] + x, 0.5, z));
  s.add(mesh(new THREE.BoxGeometry(3.1, 0.06, 2.1), M('#a8906a'), DX[1], 0.52, 0)); s.snake = s.add(creature('rattlesnake', { length: 0.9, ground: true })); s.snake.position.set(DX[1] + 0.1, 0.55, 0.35); s.snake.rotation.y = -0.4; animate(s.snake, 0, { gait: 'rattle' });
  const warmL = new THREE.PointLight('#ffb070', 10, 5, 1.5); warmL.position.set(DX[1], 2.4, 1); s.add(warmL);
  /* 3 rainforest: leaves on stems, the glass frog on one */
  const lg = LEAFG(), lm = leafMat(); for (let k = 0; k < 14; k++) { const l = s.add(mesh(lg, lm, DX[2] + (R() - 0.5) * 2.6, 0.6 + R() * 1.4, (R() - 0.5) * 1.6)); l.scale.setScalar(0.25 + R() * 0.3); l.rotation.set(-0.2 - R() * 0.4, R() * 6.28, 0); }
  s.leaf = s.add(mesh(lg, lm, DX[2], 1.2, 0.3)); s.leaf.scale.setScalar(0.4); s.leaf.rotation.y = -0.5;
  s.frog = s.add(creature('frog', { length: 0.07, ground: true })); animate(s.frog, 0, { gait: 'idle' }); mats(s.frog).forEach(m => { m.transparent = true; m.opacity = 0.5; m.depthWrite = false; m.color.lerp(new THREE.Color('#b6f07c'), 0.4); });
  const fp = V(0, -0.05 * 0.8 * 0.8, 0.8); s.leaf.localToWorld(fp); s.frog.position.copy(fp); s.frog.rotation.y = 2.4;
  const greenL = new THREE.PointLight('#c8ffb0', 8, 4, 1.5); greenL.position.set(DX[2], 2.4, 1.2); s.add(greenL);
  /* 4 canal tank: murky green water, mud, reeds, the axolotl */
  s.add(mesh(new THREE.BoxGeometry(3.2, 2.0, 2.2), new THREE.MeshStandardMaterial({ color: '#5a7a3a', transparent: true, opacity: 0.3, roughness: 0.1, depthWrite: false }), DX[3], 1.5, 0, false));
  s.add(mesh(new THREE.BoxGeometry(3.1, 0.15, 2.1), M('#4a3a2a'), DX[3], 0.58, 0));
  for (let k = 0; k < 16; k++) { const h = 0.6 + R() * 1.2, r = s.add(mesh(new THREE.BoxGeometry(0.02, h, 0.06), M('#5a7a30'), DX[3] + (R() - 0.5) * 2.8, 0.65 + h / 2, -0.4 - R() * 0.6)); r.rotation.z = (R() - 0.5) * 0.3; }
  s.axo = s.add(creature('axolotl', { length: 0.45, ground: true })); s.axo.position.set(DX[3], 0.66, 0.3); s.axo.rotation.y = -0.6; animate(s.axo, 0, { gait: 'swim' });
  const murkL = new THREE.PointLight('#d0ffb0', 8, 4, 1.5); murkL.position.set(DX[3], 2.4, 1.2); s.add(murkL);
  return s;
}
const DT = [593.3, 594.9, 597.5, 599.8]; /* 'Cuddlefish', 'rattlesnakes', 'glass', 'axolotl' */
const DCAM = [{ p: [DX[0] + 0.3, 1.7, 2.6], l: [DX[0], 1.45, 0] }, { p: [DX[1] + 0.4, 1.4, 2.4], l: [DX[1], 0.7, 0.2] }, { p: [DX[2] + 0.12, 1.35, 0.85], l: [DX[2] + 0.02, 1.18, 0.3] }, { p: [DX[3] + 0.3, 1.1, 1.7], l: [DX[3], 0.75, 0.2] }];
shot('g112', {
  init(T) { return dioramas(T); },
  draw(s, t, i) { const gt = i.globalT; dust(s, gt, DX[3]); animate(s.cut, gt, { gait: 'swim', amp: 1.4 }); s.cut.position.y = 1.5 + 0.08 * Math.sin(gt); s.cut.rotation.y = 0.3 * Math.sin(gt * 0.4);
    animate(s.snake, gt, { gait: 'rattle', amp: 1.3 }); animate(s.frog, gt, { gait: 'idle' }); animate(s.axo, gt, { gait: 'swim' }); s.axo.position.x = DX[3] + 0.1 * Math.sin(gt * 0.3);
    let k = 0; while (k < 3 && gt > DT[k + 1] - 0.4) k++; const f = k > 0 ? ease.inOut(clamp((gt - DT[k] + 0.4) / 0.8)) : 1, A = DCAM[Math.max(0, k - 1)], B = DCAM[k];
    const P = V(...A.p).lerp(V(...B.p), f), L = V(...A.l).lerp(V(...B.l), f), c = s.stage.camera, dr = Math.sin(gt * 0.3) * 0.05; c.position.copy(P).add(V(dr, 0, 0)); c.lookAt(L); if (c.fov !== 40) { c.fov = 40; c.updateProjectionMatrix(); } c.near = 0.02; c.updateProjectionMatrix(); },
  overlay(g, t, i) { const gt = i.globalT; [['CUTTLEFISH', 'IN THE SEA'], ['RATTLESNAKE', 'UNDER THE ROCKS OF HELL CREEK'], ['GLASS FROG', 'IN THE RAINFOREST'], ['AXOLOTL', 'REGROWS ALMOST ANYTHING']].forEach(([a, b], k) => {
      const k2 = clamp(Math.min((gt - DT[k] - 0.1) / 0.3, ((DT[k + 1] || 1e9) - 0.4 - gt) / 0.3)); if (k2 > 0) nameTag(g, gt, a, b, { at: DT[k] + 0.1, y: E.H - 190 }); });
    stampBox(g, gt, 'CRITICALLY ENDANGERED', E.W * 0.66, E.H * 0.22, { at: 604.5, size: 56 }); },
});
// ---- g113 607.03–611.53: its last wild home is a few canals in Mexico City (Xochimilco: chinampas, trajineras)
function canal(T, under = false) {
  const st = T.stage({ sky: ['#7ab8e8', '#cfe6f2'], fog: [30, 160], fogColor: '#cfe2ea', keyColor: '#fff2dc', keyIntensity: 2.4, keyPos: [-20, 30, 10], ambient: 0.9, ambientSky: '#dff0ff', shadowSize: 20, bloom: 0.15 });
  realize(st, 'land'); const s = { stage: st, add: st.add }, R = rng(14);
  const grass = noiseTex(256, 256, '#5a7a34', [['40,60,20', 0.6], ['120,150,60', 0.5], ['90,70,40', 0.4]], 2, [20, 20]);
  [-1, 1].forEach(sd => { s.add(mesh(new THREE.BoxGeometry(30, 0.6, 200), M('#ffffff', { map: grass }), sd * 20, 0.0, -60)); s.add(mesh(new THREE.BoxGeometry(0.3, 0.7, 200), M('#5a4a34'), sd * 5.1, -0.05, -60)); });
  s.add(mesh(new THREE.PlaneGeometry(10.2, 200), new THREE.MeshStandardMaterial({ color: '#4a6a4a', roughness: 0.1, metalness: 0.1, envMap: envTex(['#7ab8e8', '#cfe6f2', '#5a7a44', '#3a4a30']), envMapIntensity: 1.2, transparent: true, opacity: 0.94 }), 0, -0.05, -60, false)).rotation.x = -PI / 2;
  s.add(mesh(new THREE.PlaneGeometry(10.2, 200), M('#2e3a22'), 0, -0.8, -60, false)).rotation.x = -PI / 2;
  /* ahuejote-like tall narrow trees lining the chinampas, a few willows */
  const trees = []; for (let z = 10; z > -140; z -= 4 + R() * 3) [-1, 1].forEach(sd => trees.push([sd * (6.2 + R()), z, 8 + R() * 5, 0.3]));
  s.add(forest('pine', trees, { look: 'day', seed: 4 }));
  s.add(grassField([-12, -60, -5.5, 12], 1500, { seed: 3, look: 'day', tall: 1.2, yucca: false })).position.y = 0.3; s.add(grassField([5.5, -60, 12, 12], 1500, { seed: 4, look: 'day', tall: 1.2, yucca: false })).position.y = 0.3;
  /* trajineras: painted flat boats with an arch over the canopy and a name board */
  const names = ['LUPITA', 'XOCHITL', 'MARIBEL', 'ROSITA'], cols = ['#e83a4a', '#2a9ae8', '#f2c02a', '#3ac06a', '#e86a2a'];
  s.boats = names.map((nm, k) => { const b = s.add(grp()); const c = cols[k % 5];
    b.add(mesh(new THREE.BoxGeometry(2.2, 0.5, 7), M('#7a4a2a'), 0, 0.15, 0)); b.add(mesh(new THREE.BoxGeometry(2.25, 0.18, 7.05), M(c), 0, 0.3, 0));
    b.add(mesh(new THREE.BoxGeometry(2.3, 0.12, 6), M(cols[(k + 2) % 5]), 0, 2.1, 0)); [-1, 1].forEach(x => [-2.5, 0, 2.5].forEach(z => b.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.8, 6), M('#f0e6d0'), x * 1.0, 1.2, z))));
    const board = b.add(mesh(new THREE.PlaneGeometry(2.0, 0.6), new THREE.MeshStandardMaterial({ map: canvasTex(256, 80, (g, W, H) => { g.fillStyle = c; g.fillRect(0, 0, W, H); g.fillStyle = '#fff6d8'; g.font = '900 44px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nm, W / 2, H / 2 + 2);
      for (let j = 0; j < 10; j++) { g.fillStyle = cols[j % 5]; g.beginPath(); g.arc(12 + j * 26, 8, 6, 0, 7); g.fill(); g.beginPath(); g.arc(12 + j * 26, H - 8, 6, 0, 7); g.fill(); } }), roughness: 0.7 }), 0, 2.5, 3.01)); board.rotation.y = 0;
    for (let j = 0; j < 18; j++) b.add(mesh(new THREE.SphereGeometry(0.09, 8, 6), M(cols[j % 5]), (R() - 0.5) * 2.2, 2.25, -3 + j * 0.35, false));
    b.x0 = (k % 2 ? 2.4 : -2.4); b.z0 = -6 - k * 16; b.v = 0.25 + R() * 0.15; b.ph = R() * 6; return b; });
  return s;
}
shot('g113', {
  init(T) { return canal(T); },
  draw(s, t, i) { const gt = i.globalT; sway(gt); s.boats.forEach((b, k) => { b.position.set(b.x0, 0.05 * Math.sin(gt * 1.2 + b.ph), b.z0 + b.v * (gt - 607) * (k % 2 ? 1 : -1)); b.rotation.z = 0.02 * Math.sin(gt * 0.9 + b.ph); });
    cam(s, t, i, [1.5, 2.6, 12], [0, 1.5, -20], { push: 0.15, side: 1.2, fov: 44 }); },
  overlay(g, t, i) { caption(g, t, 'XOCHIMILCO, MEXICO CITY', { a: 0.3, y: 120, size: 44, sub: 'THE AXOLOTL\'S LAST WILD HOME' }); },
});
// ---- g114 611.53–616.03: it can regrow a leg; it can't regrow a canal (the axolotl in the murky canal water)
shot('g114', {
  init(T) { const st = T.stage({ sky: ['#3a5a3a', '#1a2a1a'], fog: [0.3, 3.2], fogColor: '#3a5434', keyColor: '#e8ffd0', keyIntensity: 1.6, keyPos: [0.5, 4, 1], ambient: 0.7, ambientSky: '#a8d090', shadowSize: 2, bloom: 0.3 });
    realize(st, 'uw'); const s = { stage: st, add: st.add }, R = rng(8); st.camera.near = 0.01;
    s.add(mesh(new THREE.PlaneGeometry(20, 20), M('#ffffff', { map: noiseTex(256, 256, '#3a2e20', [['20,16,10', 0.8], ['90,80,50', 0.5], ['60,80,30', 0.5]], 4, [8, 8]) }), 0, 0, 0, false)).rotation.x = -PI / 2;
    for (let k = 0; k < 40; k++) { const h = 0.3 + R() * 1.4, r = s.add(mesh(new THREE.BoxGeometry(0.01, h, 0.03), M('#4a6a28'), (R() - 0.5) * 3, h / 2, -0.3 - R() * 2)); r.rotation.z = (R() - 0.5) * 0.4; r.ph = R() * 6; }
    s.motes = Array.from({ length: 60 }, (_, k) => { const p = sprite('#d8ffc0', 0.3); p.scale.setScalar(0.01 + R() * 0.015); p.o = V((R() - 0.5) * 1.6, R() * 0.8, (R() - 0.5) * 1.4); s.add(p); return p; });
    s.axo = s.add(creature('axolotl', { length: 0.25, ground: true })); s.axo.rotation.y = -0.9; s.axo.position.set(0, 0.0, 0); animate(s.axo, 0, { gait: 'swim' });
    s.spark = sprite('#7dffb0', 0); s.spark.scale.setScalar(0.06); s.add(s.spark); return s; },
  draw(s, t, i) { const gt = i.globalT; animate(s.axo, gt, { gait: 'swim' }); s.motes.forEach((p, k) => p.position.copy(p.o).add(V(Math.sin(gt * 0.2 + k) * 0.05, ((gt * 0.02 + k * 0.1) % 0.8), 0)));
    const sp = Math.sin(clamp(prog(gt, 612.0, 613.3)) * PI); s.spark.material.opacity = sp; s.spark.position.set(0.04, 0.025, 0.05);
    cam(s, t, i, [0.22, 0.1, 0.38], [0, 0.04, 0], { push: 0.12, side: 0.1, fov: 40 }); },
  overlay(g, t, i) { const gt = i.globalT; text(g, 'IT CAN REGROW A LEG', E.W / 2, 150, { size: 64, weight: 900, font: 'Nunito', color: '#9fffc0', alpha: at(gt, 611.7), stroke: 10, strokeColor: 'rgba(0,0,0,.55)' });
    text(g, 'IT CAN\'T REGROW A CANAL', E.W / 2, E.H - 150, { size: 72, weight: 900, font: 'Nunito', color: '#ff7a6a', alpha: at(gt, 613.7), stroke: 10, strokeColor: 'rgba(0,0,0,.55)' }); },
});

// ======================= SECTION 14: 2 a.m., snow, the calf, the barn camera, Ruby (14), and something rock-coloured watching =======================
function snowNight(T) {
  const W = montana(T, { look: 'night' }), s = { stage: W.st, add: W.add }, R = rng(19);
  const st = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#e8eef6'; c.fillRect(0, 0, w, h); for (let k = 0; k < 3000; k++) { const v = 200 + R() * 55 | 0; c.fillStyle = `rgba(${v - 20},${v - 10},${v},.5)`; c.fillRect(R() * w, R() * h, 2, 2); } }, [60, 60]);
  s.add(mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: '#7c8aa2', map: st, bumpMap: st, bumpScale: 0.3, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -6 }), 0, 0.04, 0, false)).rotation.x = -PI / 2;
  const n = 5000, p = new Float32Array(n * 3); for (let k = 0; k < n; k++) { p[k * 3] = (R() - 0.5) * 80; p[k * 3 + 1] = R() * 20; p[k * 3 + 2] = (R() - 0.5) * 80; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); s.flakes = s.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#dfe8ff', size: 0.07, transparent: true, opacity: 0.8, depthWrite: false })));
  /* light leaking from the barn doors and its loft window */
  s.add(mesh(new THREE.PlaneGeometry(0.25, 2.6), glowM(new THREE.Color(3, 2, 1)), 0, 1.35, -16.9, false));
  const bl = new THREE.PointLight('#ffc070', 25, 14, 1.6); bl.position.set(0, 2, -15.5); s.add(bl);
  s.stage.scene.fog.color.set('#1a2232'); return s;
}
const snowRun = (s, gt, c) => { s.flakes.position.set(c.x, 20 - ((gt * 1.2) % 20), c.z); };
// ---- g115 616.03–621.53: 2 a.m. in eastern Montana, a calf is being born (snowy barn at night)
shot('g115', {
  init(T) { return snowNight(T); },
  draw(s, t, i) { const gt = i.globalT; sway(gt); snowRun(s, gt, V(4, 0, 4)); cam(s, t, i, [10, 1.7, 14], [0, 3, -18], { push: 0.25, side: 2, fov: 40 }); },
  overlay(g, t, i) { caption(g, t, 'EASTERN MONTANA', { a: 0.6, y: E.H * 0.13, size: 38, sub: '2:00 AM' }); },
});
// ---- the stall inside the barn: plank walls, straw, a bulb, the cow licking her newborn calf, the corner camera
const BCAM = V(-2.6, 2.7, -2.2);
function stall(T) {
  const st = T.stage({ sky: '#120c08', fog: [6, 18], fogColor: '#120c08', keyColor: '#ffd8a0', keyIntensity: 0.4, keyPos: [1, 6, 2], ambient: 0.35, ambientSky: '#ffd8a8', shadowSize: 5, bloom: 0.35 });
  realize(st, 'land'); const s = { stage: st, add: st.add };
  const pl = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#6a4a30'; c.fillRect(0, 0, w, h); const R = rng(6); for (let x = 0; x < w; x += 32) { c.fillStyle = `rgba(${40 + R() * 40},${26 + R() * 20},${14 + R() * 10},.5)`; c.fillRect(x, 0, 30, h); c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(x + 30, 0, 2, h); }
    for (let k = 0; k < 400; k++) { c.strokeStyle = `rgba(30,18,8,${R() * 0.25})`; c.beginPath(); const x = R() * w; c.moveTo(x, R() * h); c.lineTo(x + (R() - 0.5) * 4, R() * h); c.stroke(); } }, [3, 1]);
  const wall = M('#ffffff', { map: pl });
  s.add(mesh(new THREE.BoxGeometry(8, 3.4, 0.1), wall, 0, 1.7, -3)); s.add(mesh(new THREE.BoxGeometry(0.1, 3.4, 7), wall, -3.2, 1.7, 0)); s.add(mesh(new THREE.BoxGeometry(0.1, 3.4, 7), wall, 3.2, 1.7, 0));
  s.add(mesh(new THREE.PlaneGeometry(8, 8), M('#8a7040'), 0, 0, 0, false)).rotation.x = -PI / 2; s.add(straw([5.6, 5.0], 5000, { seed: 3, look: 'dusk' }));
  for (let k = 0; k < 3; k++) s.add(mesh(new THREE.BoxGeometry(6.4, 0.16, 0.06), wall, 0, 0.4 + k * 0.45, 2.6)); /* stall gate rails */
  s.add(mesh(new THREE.BoxGeometry(0.22, 3.4, 0.22), wall, -1.5, 1.7, -2.9)); s.add(mesh(new THREE.BoxGeometry(8, 0.22, 0.22), wall, 0, 3.2, -1));
  s.bulb = s.add(mesh(new THREE.SphereGeometry(0.07, 12, 8), glowM(new THREE.Color(4, 3, 1.6)), 0.4, 2.6, 0)); s.add(mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.6, 4), M('#111'), 0.4, 2.95, 0));
  s.bl = new THREE.PointLight('#ffc888', 14, 9, 1.4); s.bl.position.set(0.4, 2.5, 0); s.bl.castShadow = true; s.add(s.bl);
  s.cow = s.add(creature('calf', { length: 2.3, ground: true, tint: '#7a5a48' })); s.cow.position.set(0.5, 0.02, -0.9); s.cow.rotation.y = -1.9;
  s.calf = s.add(creature('calf', { length: 0.95, ground: true, tint: '#5a4232' })); s.calf.position.set(-0.75, 0.02, -0.4); s.calf.rotation.y = 0.9;
  /* the corner camera, white housing on a bracket, red REC LED */
  const white = M('#e4e6e3', { roughness: 0.45 }); s.add(mesh(new THREE.BoxGeometry(0.14, 0.12, 0.26), white, BCAM.x, BCAM.y, BCAM.z)).rotation.y = 0.8;
  s.add(mesh(new THREE.BoxGeometry(0.06, 0.2, 0.06), white, BCAM.x - 0.1, BCAM.y + 0.14, BCAM.z - 0.1)); s.led = s.add(mesh(new THREE.SphereGeometry(0.012, 8, 6), glowM(new THREE.Color(4, 0.2, 0.1)), BCAM.x + 0.07, BCAM.y + 0.04, BCAM.z + 0.1, false));
  return s;
}
function stallRun(s, gt) { s.cow.pose(gt, 'Eat', 0.8); s.calf.pose(gt + 2, 'Idle_01'); s.calf.rotation.z = 0.04 * Math.sin(gt * 3.1); s.calf.position.y = 0.02 + 0.01 * Math.abs(Math.sin(gt * 3.1)); s.led.visible = gt % 1 < 0.55; s.bl.intensity = 14 * (1 + 0.03 * Math.sin(gt * 11)); }
function cctv(g, gt, stamp) { const { W, H } = E;
  g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = 'rgba(0,0,0,.85)'; g.fillRect(0, 0, W, H); g.restore();
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#d4e6d8'; g.fillRect(0, 0, W, H); g.restore();
  g.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 2);
  const f = Math.floor(gt * 12); for (let k = 0; k < 2600; k++) { const x = (k * 7919 + f * 104729) % W, y = (k * 6271 + f * 7907) % H; g.fillStyle = k % 2 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.14)'; g.fillRect(x, y, 2, 2); }
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  text(g, stamp, 70, 78, { size: 38, color: '#eef2ea', font: 'DejaVu Sans Mono', weight: 700, align: 'left', glow: 6, glowColor: 'rgba(0,0,0,.9)' });
  if ((gt % 1) < 0.55) { g.fillStyle = '#ff2a20'; g.beginPath(); g.arc(W - 190, 66, 15, 0, 7); g.fill(); }
  text(g, 'REC', W - 160, 68, { size: 38, color: '#eef2ea', font: 'DejaVu Sans Mono', weight: 700, align: 'left', glow: 6, glowColor: 'rgba(0,0,0,.9)' });
  g.strokeStyle = 'rgba(235,240,230,.55)'; g.lineWidth = 3; const m = 40, l = 60; [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([x, y, sx, sy]) => { g.beginPath(); g.moveTo(x, y + l * sy); g.lineTo(x, y); g.lineTo(x + l * sx, y); g.stroke(); }); }
const stamp = gt => `CAM 1 · BARN · 02:00:${String(Math.floor(gt - 616.03 + 14) % 60).padStart(2, '0')}`;
const CUT116 = 622.95; /* the camera itself, then (on "recording") its view */
// ---- g116 621.53–624.75: a camera in the corner of the barn is recording
shot('g116', {
  init(T) { return stall(T); },
  draw(s, t, i) { const gt = i.globalT; stallRun(s, gt); const c = BCAM;
    if (gt < CUT116) cam(s, t, { dur: CUT116 - 621.53 }, [c.x + 0.8, c.y - 0.55, c.z + 1.0], [c.x + 0.05, c.y, c.z + 0.05], { push: 0.25, side: 0.15, fov: 34 });
    else cam(s, gt - CUT116, { dur: 624.75 - CUT116 }, [c.x + 0.25, c.y - 0.1, c.z + 0.3], [-0.1, 0.6, -0.6], { push: 0.15, side: 0, fov: 46 }); },
  overlay(g, t, i) { if (i.globalT >= CUT116) cctv(g, i.globalT, stamp(i.globalT)); },
});
// ---- the house at night: Ruby (14) at the desk, the monitor showing the barn feed
function feedTex() { const c = document.createElement('canvas'); c.width = 320; c.height = 200; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.c = c; return t; }
function drawFeed(t, gt) { const c = t.c.getContext('2d'), w = 320, h = 200; c.fillStyle = '#18201c'; c.fillRect(0, 0, w, h); c.fillStyle = '#2c3a30'; c.fillRect(0, 130, w, 70);
  c.fillStyle = '#5a6a5c'; c.beginPath(); c.ellipse(170, 120, 60, 28, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(118, 138 + 3 * Math.sin(gt * 2), 18, 12, 0.6, 0, 7); c.fill(); /* cow, head down */
  c.fillStyle = '#4a564c'; c.beginPath(); c.ellipse(95, 140, 22, 12, 0, 0, 7); c.fill(); c.fillRect(80 + Math.sin(gt * 3) * 1.5, 146, 4, 20); c.fillRect(106, 146, 4, 20); /* calf */
  for (let k = 0; k < 600; k++) { c.fillStyle = `rgba(255,255,255,${Math.random() * 0.08})`; c.fillRect(Math.random() * w, Math.random() * h, 1, 1); }
  c.fillStyle = '#dfe8dc'; c.font = 'bold 13px monospace'; c.fillText(stamp(gt), 8, 18); if (gt % 1 < 0.55) { c.fillStyle = '#e33'; c.beginPath(); c.arc(w - 14, 13, 5, 0, 7); c.fill(); } t.needsUpdate = true; }
function room(T) {
  const st = T.stage({ sky: '#0a0c12', fog: [6, 16], fogColor: '#0a0c12', keyColor: '#8aa8ff', keyIntensity: 0.3, keyPos: [-3, 5, 2], ambient: 0.25, ambientSky: '#5a6a8a', shadowSize: 4, bloom: 0.45 });
  realize(st, 'land'); const s = { stage: st, add: st.add };
  const wallT = noiseTex(256, 256, '#6a5a48', [['40,30,20', 0.4], ['120,100,80', 0.3]], 5, [3, 2]);
  s.add(mesh(new THREE.BoxGeometry(7, 3, 0.1), M('#ffffff', { map: wallT }), 0, 1.5, -1.4)); s.add(mesh(new THREE.BoxGeometry(0.1, 3, 6), M('#ffffff', { map: wallT }), -3.0, 1.5, 1.4));
  s.add(mesh(new THREE.PlaneGeometry(8, 8), M('#4a3626', { map: noiseTex(256, 256, '#4a3626', [['30,20,12', 0.5], ['90,70,50', 0.3]], 7, [6, 6]) }), 0, 0, 0, false)).rotation.x = -PI / 2;
  /* window to the snowy night with frost in the corners */
  s.add(mesh(new THREE.PlaneGeometry(1.3, 1.1), new THREE.MeshBasicMaterial({ map: canvasTex(256, 216, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1430'); gr.addColorStop(0.7, '#1a2848'); gr.addColorStop(1, '#a8b4cc'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    const R = rng(2); for (let k = 0; k < 200; k++) { c.fillStyle = `rgba(230,240,255,${R() * 0.8})`; c.fillRect(R() * w, R() * h, 2, 2); } c.fillStyle = '#ffd890'; c.fillRect(180, 150, 20, 12);
    c.strokeStyle = '#3a2a1c'; c.lineWidth = 10; c.strokeRect(0, 0, w, h); c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); }) }), -1.6, 1.7, -1.34, false));
  /* desk, monitor (live barn feed), keyboard, a mug */
  s.add(mesh(new THREE.BoxGeometry(1.6, 0.05, 0.7), M('#5a3c26', { roughness: 0.6 }), 0.6, 0.76, -0.9)); [-0.7, 0.7].forEach(x => s.add(mesh(new THREE.BoxGeometry(0.05, 0.76, 0.6), M('#4a3020'), 0.6 + x, 0.38, -0.9)));
  s.add(mesh(new THREE.BoxGeometry(0.62, 0.4, 0.04), M('#111'), 0.6, 1.08, -1.05)); s.add(mesh(new THREE.BoxGeometry(0.05, 0.2, 0.05), M('#222'), 0.6, 0.86, -1.06));
  s.feed = feedTex(); s.add(mesh(new THREE.PlaneGeometry(0.56, 0.35), new THREE.MeshBasicMaterial({ map: s.feed, color: new THREE.Color(1.4, 1.4, 1.4) }), 0.6, 1.08, -1.028, false));
  s.add(mesh(new THREE.BoxGeometry(0.45, 0.02, 0.15), M('#222'), 0.6, 0.79, -0.75)); s.add(mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 14), M('#b8322a', { roughness: 0.4 }), 1.15, 0.83, -0.8));
  s.ml = new THREE.PointLight('#bfe0d0', 2.2, 3.5, 1.5); s.ml.position.set(0.6, 1.1, -0.7); s.add(s.ml);
  s.r = s.add(ruby(14)); s.r.position.set(0.55, 0, 0.05); s.r.rotation.y = PI;
  return s;
}
function roomRun(s, gt) { drawFeed(s.feed, gt); s.r.act(gt, 'idle'); s.ml.intensity = 2.2 * (1 + 0.05 * Math.sin(gt * 13)); }
// ---- g117 624.75–628.13: this time somebody is watching the camera
shot('g117', { init(T) { return room(T); },
  draw(s, t, i) { roomRun(s, i.globalT); cam(s, t, i, [1.9, 1.55, 1.6], [0.5, 1.15, -0.9], { push: 0.2, side: 0.3, fov: 40 }); } });
// ---- g118 628.13–629.45: it's Ruby (close on her face in the monitor glow)
shot('g118', { init(T) { return room(T); },
  draw(s, t, i) { roomRun(s, i.globalT); s.r.updateMatrixWorld(true); cam(s, t, i, [0.95, 1.45, -0.55], [0.5, 1.5, 0.05], { push: 0.1, side: 0.1, fov: 36 }); },
  overlay(g, t, i) { nameTag(g, i.globalT, 'RUBY HAUGEN, 14', '', { at: 628.55, y: E.H - 180 }); } });
// ---- g119 629.45–636.07: outside against the snow, something the exact colour of a rock is watching too
shot('g119', {
  init(T) { const s = snowNight(T); const P = [-16, 22]; s.p = s.add(hybrid({ age: 'adult', skin: 'snow' })); s.p.position.set(P[0], 0, P[1]); s.p.rotation.y = Math.atan2(0 - P[0], -17 - P[1]);
    [[-21, 19, 2.2], [-11, 25, 1.8], [-19, 27, 2.8], [-13, 17, 1.4], [-23, 24, 1.6]].forEach(([x, z, r], k) => { const b = s.add(boulder(r, { seed: k + 50, look: 'night' })); b.position.set(x, 0, z);
      const cap = s.add(mesh(new THREE.SphereGeometry(r * 0.62, 16, 10, 0, 6.3, 0, 1.2), M('#9aa6ba', { roughness: 0.9 }), x, r * 0.58, z)); cap.scale.y = 0.5; });
    s.eye = sprite('#ffe8b0', 0); s.eye.scale.setScalar(0.25); s.add(s.eye); return s; },
  draw(s, t, i) { const gt = i.globalT; sway(gt); snowRun(s, gt, s.p.position); s.p.pose(gt * 0.6, 'loopIdle_'); s.p.updateMatrixWorld(true);
    const h = s.p.parts.head.getWorldPosition(V()); s.eye.position.copy(h).add(V(0, 0.1, 0).addScaledVector(V(Math.sin(s.p.rotation.y), 0, Math.cos(s.p.rotation.y)), 0.6)); s.eye.material.opacity = 0.7 * Math.sin(clamp(prog(gt, 633.4, 635.4)) * PI);
    cam(s, t, i, [-4, 2.2, 38], [-15, 3.5, 20], { push: 0.25, side: 2, fov: 38 }); },
});

// ======================= CTA =======================
// ---- g120 636.07–639.75: which power would you have given it? tell me in the comments
shot('g120', { init(T) { return lab(T); },
  draw(s, t, i) { dust(s, i.globalT); cam(s, t, i, [0, 2, 7], [0, 1.6, 0], { push: 0.1, side: 0.5, fov: 40 }); },
  overlay(g, t, i) { const gt = i.globalT, sel = Math.floor(Math.max(0, gt - 637.6) * 2.2) % 5; iconRow(g, gt, 636.3, { y: E.H * 0.52, step: 0.12 });
    if (gt > 637.6) { const x = E.W / 2 + (sel - 2) * 110 * 3.1; g.save(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.globalAlpha *= 0.85; g.beginPath(); g.arc(x, E.H * 0.52, 130, 0, 7); g.stroke(); g.restore(); }
    power(g, gt, '', 'WHICH POWER WOULD YOU HAVE GIVEN IT?', { at: 636.2, y: 190, bigSize: 66 });
    const c = at(gt, 638.2); if (c > 0) { g.save(); g.globalAlpha *= c; g.fillStyle = 'rgba(14,20,30,.9)'; g.beginPath(); g.roundRect(E.W / 2 - 330, E.H - 190, 660, 90, 45); g.fill(); g.strokeStyle = ORANGE; g.lineWidth = 3; g.stroke(); g.restore();
      text(g, '💬  TELL ME IN THE COMMENTS', E.W / 2, E.H - 145, { size: 40, weight: 900, font: 'Nunito', alpha: c }); } } });
// ---- g121 639.75–643.77: next one's your call: Spinosaurus or Argentinosaurus?
function pollCard(g, gt, t0, vote = 0) { const a = at(gt, t0, 0.4); if (a <= 0) return; const cx = E.W / 2, cy = E.H * 0.54, w = 1300, h = 440;
  g.save(); g.globalAlpha *= a; g.translate(0, 30 * (1 - a)); g.fillStyle = 'rgba(12,18,28,.94)'; g.beginPath(); g.roundRect(cx - w / 2, cy - h / 2, w, h, 26); g.fill(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 3; g.stroke();
  text(g, 'POLL · NEXT VIDEO', cx, cy - h / 2 + 50, { size: 30, font: 'Montserrat', weight: 700, spacing: 8, color: ORANGE });
  [['SPINOSAURUS', '#2ab0c8', 641.42], ['ARGENTINOSAURUS', '#e8a030', 642.4]].forEach(([nm, c, tw], k) => { const b = at(gt, tw, 0.3), y = cy - 40 + k * 130; g.save(); g.globalAlpha *= b; g.fillStyle = 'rgba(255,255,255,.06)'; g.beginPath(); g.roundRect(cx - 560, y - 50, 1120, 100, 50); g.fill();
    g.fillStyle = c; g.globalAlpha *= 0.8; g.beginPath(); g.roundRect(cx - 560, y - 50, 1120 * (0.5 + (k ? -1 : 1) * 0.03 * Math.sin(gt)) * vote + 100 * (1 - vote), 100, 50); g.fill(); g.restore();
    text(g, nm, cx - 500, y, { size: 50, weight: 900, font: 'Nunito', align: 'left', alpha: b }); });
  text(g, 'VS', cx + 470, cy + 25, { size: 60, weight: 900, font: 'Nunito', color: 'rgba(255,255,255,.35)', alpha: at(gt, 642.0) }); g.restore(); }
shot('g121', { init(T) { return lab(T); },
  draw(s, t, i) { dust(s, i.globalT); cam(s, t, i, [0, 2, 7], [0, 1.6, 0], { push: 0.1, side: -0.5, fov: 40 }); },
  overlay(g, t, i) { const gt = i.globalT; power(g, gt, '', 'NEXT ONE\'S YOUR CALL', { at: 639.9, y: 140, bigSize: 64 }); pollCard(g, gt, 640.5, ease.inOut(prog(gt, 642.8, 643.7))); } });
// ---- g122 643.77–649.5: vote in the poll; subscribe so you don't miss what hatches next; fade to black
shot('g122', { init(T) { const s = eggSet(T); return s; },
  draw(s, t, i) { const gt = i.globalT; dust(s, gt); eggRun(s, gt, 1); s.emb.rotation.y = gt * 0.3; eggCam(s, t, i, 4.6, 1.6); },
  overlay(g, t, i) { const gt = i.globalT, out = prog(gt, 644.5, 645.0);
    g.save(); g.globalAlpha *= 1 - out; pollCard(g, gt, -1, 1); g.restore();
    power(g, gt, '', 'VOTE IN THE POLL', { at: 643.9, out: 644.6, y: 150, bigSize: 64 });
    const sb = ease.outBack(clamp((gt - 645.4) / 0.4)), click = prog(gt, 646.3, 646.6), on = click > 0.5; if (sb > 0) { g.save(); g.translate(E.W / 2, E.H * 0.8); g.scale(sb * (1 - 0.08 * Math.sin(click * PI)), sb * (1 - 0.08 * Math.sin(click * PI)));
      g.fillStyle = on ? '#555' : '#e62117'; g.beginPath(); g.roundRect(-230, -52, 460, 104, 52); g.fill(); g.restore(); text(g, on ? 'SUBSCRIBED ✓' : 'SUBSCRIBE', E.W / 2, E.H * 0.8 + 2, { size: 52 * sb, weight: 900, font: 'Nunito' });
      if (gt > 646.0 && gt < 647.0) { const k = prog(gt, 646.0, 646.35); g.fillStyle = '#fff'; g.beginPath(); const x = E.W / 2 + 150 + 120 * (1 - k), y = E.H * 0.8 + 40 + 60 * (1 - k); g.moveTo(x, y); g.lineTo(x + 18, y + 48); g.lineTo(x + 28, y + 30); g.lineTo(x + 48, y + 26); g.closePath(); g.fill(); } }
    text(g, 'WHAT HATCHES NEXT?', E.W / 2, 160, { size: 70, weight: 900, font: 'Nunito', alpha: at(gt, 647.3), stroke: 10, strokeColor: 'rgba(0,0,0,.5)' });
    const b = prog(gt, 648.6, 649.45); if (b > 0) { g.fillStyle = `rgba(0,0,0,${b})`; g.fillRect(0, 0, E.W, E.H); } } });
