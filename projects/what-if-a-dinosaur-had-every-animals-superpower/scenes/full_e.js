// Full video shots g037–g056 (262.2–350.5 s, voice-timed): age 3 beside the pickup and the ~4,000 N bite, five men on one tooth,
// the creek stand-off with Cinder (circling, the bison walks between, both leave), POWER 4 glass frog (rainforest, thumb, the 2022 study,
// blood packed into the liver, mirror crystals), Patch's skin clears (ribs + backpack-size liver), POWER 4 BROKEN, LESSON 3.
import * as THREE from 'three';
import { registerShot, E, ease, prog, clamp, lerp, text, rng } from '/engine/core.js';
import { canvasTex } from '/engine/three-kit.js';
import { creature } from '/project/scenes/models.js';
import { hybrid } from '/project/scenes/hybrid.js';
import { ruby, dale, paleo, pickup, stockTrailer } from '/project/scenes/people.js';
import { montana, boulder, ledge } from '/project/scenes/montana.js';
import { V, cam, scr, mesh } from '/project/scenes/sets.js';
import { grassField, sage, juniper, pine, florAnimate } from '/project/scenes/flora.js';
import { scorchEar } from '/project/scenes/cast_animals.js';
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
const cinder = (L = 2.2) => { const c = creature('cougar', { length: L, ground: true }); scorchEar(c); return c; };
const PV = 2.5, CV = 0.9; /* age-3 Patch loopWalk ground speed per clip second (0.43 * L), Cinder's Walk */

// ======================= ranch yard, day: the pickup at TRUCK facing +x =======================
const TRUCK = [-1, 0, 3.2];
function yard(T) { const s = world(T, 'day'); s.truck = s.add(pickup(5.8)); s.truck.position.set(...TRUCK); s.truck.rotation.y = PI / 2; return s; }
const PZ = 8.0, STOP37 = 264.6; /* Patch walks in beside the truck (nearer the camera) and stops level with it */
function patch37(s, gt) { const S = trap(gt - 260, STOP37 - 260, 1.0, 1.25), tot = 1.25 * (STOP37 - 261), k = ease.inOut(prog(gt, STOP37 - 0.8, STOP37 + 0.1));
  s.p.position.set(TRUCK[0] - tot + S, 0, PZ); blend2(s.p, S / PV, 'loopWalk', gt, 'loopIdle_', k); }

// ---- g037 262.17–266.83: at three, as long as the pickup
shot('g037', {
  init(T) { const s = yard(T); s.p = s.add(hybrid({ age: 3 })); s.p.rotation.y = PI / 2; return s; },
  draw(s, t, i) { sway(i.globalT); patch37(s, i.globalT); cam(s, t, i, [2.5, 3.6, 21], [-0.6, 1.1, 5.6], { push: 0.1, side: 1.2, fov: 34 }); },
  overlay(g, t, i, s) {
    const k = ease.out(prog(t, 2.3, 2.9)); if (k <= 0) return; const x0 = TRUCK[0] - 2.9, x1 = TRUCK[0] + 2.9, zm = (PZ + TRUCK[2]) / 2;
    const A = scr(s, x0, 3.0, PZ), B = scr(s, x1, 3.0, PZ);
    g.save(); g.globalAlpha *= k; g.strokeStyle = '#fff'; g.lineWidth = 3; g.setLineDash([10, 8]); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 6;
    [[x0, A], [x1, B]].forEach(([x, P]) => { const F = scr(s, x, 0.05, zm); g.beginPath(); g.moveTo(...P); g.lineTo(...F); g.stroke(); });
    g.setLineDash([]); g.lineWidth = 4; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k); g.stroke(); g.restore();
    text(g, 'AGE 3 = ONE PICKUP LONG', (A[0] + B[0]) / 2, A[1] - 34, { size: 40, font: 'Montserrat', weight: 700, spacing: 6, alpha: k, glow: 18, glowColor: 'rgba(0,0,0,.85)' });
  },
});

// ---- g038 266.83–270.17: the jaws open, snap shut on "4,000"; the newton counter runs
const SNAP = 1.52;
shot('g038', {
  init(T) { const s = yard(T); s.p = s.add(hybrid({ age: 3 })); s.p.rotation.y = PI / 2; return s; },
  draw(s, t, i) {
    sway(i.globalT); s.p.position.set(TRUCK[0], 0, PZ);
    const open = ease.inOut(prog(t, 0.15, 0.9)) * (1 - ease.in(prog(t, SNAP - 0.1, SNAP + 0.04)));
    blend2(s.p, i.globalT, 'loopIdle_', 0.9 + t * 0.1, 'StratRoarning', open);
    s.p.updateMatrixWorld(true); const h = s.p.parts.head.getWorldPosition(V()), sh = t > SNAP ? Math.max(0, 1 - (t - SNAP) / 0.35) * 0.05 : 0;
    cam(s, t, i, [h.x - 0.2, h.y + 0.15, h.z + 3.8], [h.x + 0.1, h.y - 0.25, h.z], { push: 0.12, side: 0.3, fov: 34, shake: sh });
  },
  overlay(g, t) { const n = Math.round(4000 * ease.out(prog(t, SNAP + 0.05, SNAP + 0.9)) / 50) * 50;
    power(g, t, 'YOUNG T. REX BITE', `~${n.toLocaleString('en-US')} NEWTONS`, { at: 0.3, bigAt: SNAP + 0.05, y: 230, bigSize: 96 }); },
});

// ---- g039 270.17–273.67: five grown men standing on one (giant, stylised) tooth
const TOOTH = [6, 0, -4], TTOP = 3.4;
function tooth() {
  const pts = [[0.001, 0], [0.18, 0.12], [0.5, 0.55], [0.9, 1.2], [1.25, 1.95], [1.5, 2.65], [1.64, 3.15], [1.62, TTOP], [0.001, TTOP]].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(pts, 48); g.scale(1, 1, 0.58);
  const map = canvasTex(256, 256, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#d8c9a4'); gr.addColorStop(0.25, '#f2ead6'); gr.addColorStop(1, '#efe6cf'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    const R = rng(5); for (let i = 0; i < 160; i++) { c.strokeStyle = `rgba(150,130,95,${0.05 + R() * 0.12})`; c.lineWidth = 1 + R() * 2; const x = R() * W; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + (R() - 0.5) * 20, H); c.stroke(); }
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(120,100,70,${R() * 0.08})`; c.fillRect(R() * W, R() * H, 2, 2); } });
  const t = mesh(g, M('#ffffff', { map, roughness: 0.45, bumpMap: map, bumpScale: 0.4 }), 0, 0, 0);
  /* serrated edges down both sides */
  const serr = M('#e9dfc4', { roughness: 0.5 });
  for (let k = 0; k < 18; k++) { const y = 0.3 + k * 0.16, r = Math.min(1.62, 0.15 + y * 0.58); [-1, 1].forEach(sx => { const n = mesh(new THREE.ConeGeometry(0.05, 0.13, 4), serr, sx * (r + 0.02), y, 0); n.rotation.z = sx * PI / 2; t.add(n); }); }
  return t;
}
const TINTS = ['#c8d8ff', '#ffd0c0', '#d4f0c8', '#fff0b0', '#e6d0ff'];
shot('g039', {
  init(T) {
    const s = world(T, 'day'); clearArea(s, TOOTH[0], TOOTH[2], 4, 4);
    s.tooth = s.add(tooth()); s.tooth.position.set(...TOOTH);
    /* a dent with cracks where the tip presses into the dirt */
    const dent = mesh(new THREE.CircleGeometry(1.4, 40), new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 1, map: canvasTex(256, 256, (c, W) => {
      const gr = c.createRadialGradient(128, 128, 4, 128, 128, 128); gr.addColorStop(0, 'rgba(40,28,18,.85)'); gr.addColorStop(0.35, 'rgba(70,52,36,.45)'); gr.addColorStop(1, 'rgba(70,52,36,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, W);
      const R = rng(3); c.strokeStyle = 'rgba(30,20,12,.8)'; for (let k = 0; k < 9; k++) { let x = 128, y = 128, a = k * 0.7 + R(); c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 9; j++) { a += (R() - 0.5) * 0.8; x += Math.cos(a) * 12; y += Math.sin(a) * 12; c.lineTo(x, y); c.lineWidth = 3 - j * 0.3; } c.stroke(); } }) }), TOOTH[0], 0.02, TOOTH[2], false);
    dent.rotation.x = -PI / 2; s.add(dent);
    s.men = [-1.24, -0.62, 0, 0.62, 1.24].map((x, k) => { const m = s.add(k % 2 ? paleo() : dale()); m.position.set(TOOTH[0] + x, TTOP, TOOTH[2] + (k % 2 ? 0.18 : -0.12)); m.rotation.y = 0.35 - x * 0.12; m.ph = k * 1.7;
      mats(m).forEach(q => q.color && q.color.multiply(new THREE.Color(TINTS[k]))); return m; });
    return s;
  },
  draw(s, t, i) { sway(i.globalT); s.men.forEach(m => m.act(t + m.ph, 'idle'));
    cam(s, t, i, [TOOTH[0] + 2.4, 1.1, TOOTH[2] + 6.6], [TOOTH[0], 3.3, TOOTH[2]], { push: 0.1, side: 2.0, fov: 46 }); },
  overlay(g, t, i, s) {
    s.men.forEach((m, k) => { const a = ease.out(prog(t, 0.5 + k * 0.22, 0.75 + k * 0.22)); if (a <= 0) return; const [x, y] = scr(s, m.position.x, TTOP + 2.15, m.position.z);
      text(g, String(k + 1), x, y - 10 * (1 - a), { size: 58 * (0.6 + 0.4 * a), weight: 900, font: 'Nunito', color: '#fff', alpha: a, stroke: 9, strokeColor: 'rgba(20,16,12,.6)' }); });
    caption(g, t, '5 GROWN MEN · ONE TOOTH', { a: 1.9, y: E.H - 120, size: 46 });
  },
});

// ======================= the creek at dusk: Cinder, the circling stand-off, the bison =======================
/* local frame south of the yard; creek runs along x with its near bank ~6.6 m north (-z) of the stand-off centre (0, 0) */
const CR = [6, 46], R6 = 4.5, C0 = 278.2, CD = 3.6, CRMP = 0.6, DEL = CV * (CD - CRMP) / R6, ARR = 277.0, BX = 287.3, CLEAVE = 289.0, PLEAVE = 290.3;
const zc = x => -10 + 1.2 * Math.sin(x / 7) + 0.8 * Math.sin(x / 13 + 1), wc = x => 5.5 + Math.sin(x / 5);
function ribbon(x0, x1, n, edge, y) { const p = [], uv = [], ix = [];
  for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, [a, b] = edge(x); p.push(x, y, a, x, y, b); uv.push(x / 6, 0, x / 6, 1); if (k) { const q = 2 * k; ix.push(q - 2, q - 1, q, q - 1, q + 1, q); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; }
function creekSet(T) {
  const s = world(T, 'dusk'); clearArea(s, CR[0], CR[1] - 6, 30, 16); away(s, CR[0], CR[1], 0); const R = rng(17);
  /* gravel bar and wet mud bands under the water, both fading at their edges */
  const band = (base, specks, seed, soft) => { const t = canvasTex(256, 256, (c, W, H) => { const Rr = rng(seed); c.fillStyle = base; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 2600; i++) { const [col, a] = specks[(Rr() * specks.length) | 0]; c.fillStyle = `rgba(${col},${a})`; const r = 1 + Rr() * 3.5; c.beginPath(); c.ellipse(Rr() * W, Rr() * H, r, r * 0.7, Rr() * 3, 0, 7); c.fill(); }
      const fd = c.createLinearGradient(0, 0, 0, H); fd.addColorStop(0, 'rgba(0,0,0,1)'); fd.addColorStop(soft, 'rgba(0,0,0,0)'); fd.addColorStop(1 - soft, 'rgba(0,0,0,0)'); fd.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = fd; c.fillRect(0, 0, W, H); });
    t.wrapS = THREE.RepeatWrapping; return t; };
  const gravel = band('#9a8c78', [['70,60,50', 0.6], ['180,170,150', 0.7], ['120,100,80', 0.6], ['210,200,185', 0.5], ['90,80,72', 0.7]], 4, 0.3);
  const mud = band('#4e4236', [['40,32,24', 0.6], ['90,78,62', 0.5], ['120,110,96', 0.4]], 6, 0.2);
  const flat = (tex, y, off, wide) => { const m = s.add(mesh(ribbon(-50, 50, 120, x => [zc(x) - wc(x) / 2 - wide, zc(x) + wc(x) / 2 + wide], y), new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: off }), 0, 0, 0, false)); m.renderOrder = -off; return m; };
  flat(gravel, 0.012, -3, 4.2); flat(mud, 0.018, -4, 1.4);
  /* a sandy-gravel apron where the stand-off happens */
  const apron = s.add(mesh(new THREE.CircleGeometry(10, 48), new THREE.MeshStandardMaterial({ map: band('#a39478', [['80,70,58', 0.5], ['190,180,160', 0.6], ['130,112,90', 0.5]], 8, 0.0), transparent: true, depthWrite: false, roughness: 1, alphaMap: canvasTex(64, 64, (c, W) => { const gr = c.createRadialGradient(32, 32, 6, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(0.65, '#999'); gr.addColorStop(1, '#000'); c.fillStyle = gr; c.fillRect(0, 0, W, W); }), polygonOffset: true, polygonOffsetFactor: -2 }), 0, 0.01, -2.5, false)); apron.rotation.x = -PI / 2;
  /* water: sky reflection, ripples drifting downstream */
  s.rip = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); const Rr = rng(2); for (let i = 0; i < 500; i++) { c.strokeStyle = `rgba(${Rr() < 0.5 ? '255,255,255' : '0,0,0'},${0.1 + Rr() * 0.2})`; c.lineWidth = 1 + Rr() * 2; const x = Rr() * W, y = Rr() * H; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y + (Rr() - 0.5) * 6, x + 20 + Rr() * 20, y); c.stroke(); } }, [6, 2]);
  s.water = s.add(mesh(ribbon(-50, 50, 120, x => [zc(x) - wc(x) / 2, zc(x) + wc(x) / 2], 0.035), new THREE.MeshStandardMaterial({ color: '#3c6a80', roughness: 0.08, metalness: 0, envMap: envTex(['#2a2f60', '#5a5c96', '#a080a8', '#30384a']), envMapIntensity: 1.3, bumpMap: s.rip, bumpScale: 0.05, transparent: true, opacity: 0.93 }), 0, 0, 0, false)); s.water.renderOrder = 10;
  /* stones in and along the water */
  const stones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 1), M('#ffffff', { roughness: 0.7 }), 420), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), cols = ['#8a7d6c', '#6e655a', '#a89a86', '#5a524a', '#b8ab96'].map(c => new THREE.Color(c));
  for (let k = 0; k < 420; k++) { const x = -40 + R() * 80, side = R() < 0.5 ? -1 : 1, z = zc(x) + side * (wc(x) / 2 + (R() - 0.35) * 2.5), r = 0.05 + R() ** 3 * 0.35;
    m4.compose(V(x, r * 0.25, z), q.setFromEuler(new THREE.Euler(R() * 3, R() * 3, R() * 3)), V(r, r * 0.6, r * (0.8 + R() * 0.4))); stones.setMatrixAt(k, m4); stones.setColorAt(k, cols[(R() * 5) | 0]); }
  stones.castShadow = stones.receiveShadow = true; s.add(stones);
  /* far bank: a cut bank ledge, boulders, junipers and pines; near bank: sage and bunch grass */
  [[-14, -16.5, 16, 2.4, 3.5, 3], [6, -17, 18, 3.0, 4, 4], [25, -16, 14, 2.2, 3.5, 5]].forEach(([x, z, w, h, d, k]) => { const l = s.add(ledge(w, h, d, { seed: k, look: 'dusk' })); l.position.set(x, 0, z); l.rotation.y = (k - 4) * 0.08; });
  [[-9, -13.6, 1.4], [3, -13.2, 1.1], [11, -14, 1.7], [-20, -13, 1.2], [19, -12.6, 0.9], [-4, -6.9, 0.7], [8.5, -6.4, 0.6], [-13, -7.6, 0.9]].forEach(([x, z, r], k) => s.add(boulder(r, { seed: k + 30, look: 'dusk' })).position.set(x, 0, z));
  [[-16, -19, 4.5], [-6, -20, 3.8], [12, -19.5, 5], [22, -18.5, 4]].forEach(([x, z, h], k) => s.add(juniper(h, { seed: k + 3, look: 'dusk' })).position.set(x, 2.5, z));
  [[2, -22, 10], [-24, -21, 9]].forEach(([x, z, h], k) => s.add(pine(h, { seed: k + 9, look: 'dusk' })).position.set(x, 3, z));
  [[-11, 5, 0.9], [10, 7, 1.1], [14, -2, 0.8], [-14, -1, 1.0], [-4, 11, 0.8], [17, 9, 1.2]].forEach(([x, z, k2], k) => s.add(sage(k2, { seed: k + 40, look: 'dusk' })).position.set(x, 0, z));
  s.add(grassField([-30, -14, 30, 18], 4200, { seed: 23, look: 'dusk', tall: 0.8, avoid: (x, z) => Math.hypot(x, z + 2.5) < 9.5 || Math.abs(z - zc(x)) < wc(x) / 2 + 2.6 }));
  s.p = s.add(hybrid({ age: 3 })); s.c = s.add(cinder(2.2)); s.b = s.add(creature('bison', { length: 3.3, ground: true }));
  s.bv = animate(s.b, 0, { gait: 'walk', legs: 0.5 }).speed; s.bstop = BX + 5.2 / s.bv;
  return s;
}
/* Cinder's Idle clip lies down later in its timeline: keep its clock in the standing part (checked at ~277.5) */
const CIDLE = gt => gt;
/* everyone's place at video time gt (continuous across g040–g044) */
function creek(s, gt) {
  s.rip.offset.x = gt * 0.12;
  const at = a => [R6 * Math.cos(a), R6 * Math.sin(a)], face = a => Math.atan2(-Math.cos(a), -Math.sin(a)), tang = a => Math.atan2(Math.sin(a), -Math.cos(a));
  const sc = trap(gt - C0, CD, CRMP, CV), w = vel(gt - C0, CD, CRMP, CV) / CV, ang = DEL - sc / R6;
  /* Cinder: walks in from the prairie to her side of the circle, waits, circles, stares, then turns south and leaves */
  const c = s.c;
  if (gt < ARR) { const u = trap(gt - (ARR - 4.5), 4.5, 0.5, CV), rem = CV * 4.0 - u, [x, z] = at(DEL); c.position.set(x + Math.cos(DEL) * rem, 0, z + Math.sin(DEL) * rem); c.rotation.y = face(DEL);
    blend2(c, u / CV, 'Walk', CIDLE(gt), 'Idle2', 1 - vel(gt - (ARR - 4.5), 4.5, 0.5, CV) / CV); }
  else if (gt < CLEAVE) { const [x, z] = at(ang); c.position.set(x, 0, z); c.rotation.y = lerpA(face(ang), tang(ang), w); blend2(c, sc / CV + 0.4, 'Walk', CIDLE(gt), 'Idle2', 1 - w); }
  else { const r = travel(R6, 0, gt - CLEAVE, CV, 0.4, u => -PI / 2 + PI / 2 * ease.inOut(clamp(u / 1.8))); c.position.set(r.x, 0, r.z); c.rotation.y = r.yaw; blend2(c, r.s / CV + 0.4, 'Walk', CIDLE(gt), 'Idle2', 1 - r.w); }
  /* Patch: waits by the water facing her, circles opposite her, stares, then turns away (through south) and walks off west */
  const p = s.p;
  if (gt < PLEAVE) { const a = ang + PI, [x, z] = at(a); p.position.set(x, 0, z); p.rotation.y = lerpA(face(a), tang(a), w); blend2(p, sc / PV, 'loopWalk', gt, 'loopIdle_', 1 - w); }
  else { const r = travel(-R6, 0, gt - PLEAVE, 1.1, 0.6, u => PI / 2 - PI * ease.inOut(clamp(u / 3.0))); p.position.set(r.x, 0, r.z); p.rotation.y = r.yaw; blend2(p, r.s / PV, 'loopWalk', gt, 'loopIdle_', 1 - r.w); }
  /* the bison bull: walks down from the prairie straight through the middle to drink */
  const bz = Math.max(-5.2, s.bv * (BX - gt)); s.b.position.set(0.3, 0, bz); s.b.rotation.y = PI; s.b.visible = bz < 30;
  animate(s.b, gt, { gait: gt < s.bstop ? 'walk' : 'idle', legs: 0.5 });
}
// ---- g040 273.67–278.05: Cinder finds you again at the creek; this time she doesn't swing
shot('g040', {
  init(T) { return creekSet(T); },
  draw(s, t, i) { sway(i.globalT); creek(s, i.globalT); cam(s, t, i, s.at([8.6, 1.15, 6.6]), s.at([-2.0, 1.0, -1.4]), { push: 0.18, side: 1.0, fov: 36 }); },
});
// ---- g041 278.05–281.49: she circles, you circle
shot('g041', {
  init(T) { return creekSet(T); },
  draw(s, t, i) { sway(i.globalT); creek(s, i.globalT); cam(s, t, i, s.at([1.5, 3.4, 9.5]), s.at([0, 0.5, -0.6]), { push: 0.08, side: 2.5, fov: 46 }); },
});
// ---- g042 281.49–288.83: nobody blinks; the bison bull walks down for his drink right between you
shot('g042', {
  init(T) { return creekSet(T); },
  draw(s, t, i) { sway(i.globalT); creek(s, i.globalT); cam(s, t, i, s.at([5.2, 1.3, 9.6]), s.at([-0.4, 1.1, -1.0]), { push: 0.12, side: 1.2, fov: 42 }); },
});
// ---- g043 288.83–293.41: Cinder leaves; you both decide that was your own idea
shot('g043', {
  init(T) { return creekSet(T); },
  draw(s, t, i) { sway(i.globalT); creek(s, i.globalT); cam(s, t, i, s.at([-1.6, 1.7, -12.6]), s.at([0.3, 1.0, 1.5]), { push: 0.1, side: 1.5, fov: 40 }); },
});
// ---- g044 293.41–296.71: POWER 4, the strangest one (Patch walking off along the creek)
shot('g044', {
  init(T) { return creekSet(T); },
  draw(s, t, i) { sway(i.globalT); creek(s, i.globalT); const p = s.p.position;
    cam(s, t, i, s.at([p.x - 3.4, 1.0, p.z + 4.6]), s.at([p.x - 0.6, 1.5, p.z]), { push: 0.05, side: 0.6, fov: 42 }); },
  overlay(g, t) { power(g, t, 'POWER 4', 'GLASS FROG SKIN', { at: 0.15, bigAt: 0.4, y: 220, bigSize: 92 }); },
});

// ======================= rainforest (Central & South America): leaves, trunks, lianas, mist; the glass frog =======================
const LS = 0.24, FROG_L = 0.03, LEAF = [0, 1.0, 0];
const leafY = (x, z) => 0.12 * Math.abs(x) - 0.1 * z * z * 0.5 + 0.02 * Math.sin(z * 3); /* leaf surface (geometry units: x -0.5..0.5, z 0..2) */
function leafGeo() { const g = new THREE.PlaneGeometry(1, 2, 8, 16); g.rotateX(-PI / 2); g.translate(0, 0, 1); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, leafY(p.getX(i), p.getZ(i))); g.computeVertexNormals(); return g; }
function leafTex(base, light, seed, brown = false) { return canvasTex(256, 512, (c, W, H) => {
  c.beginPath(); c.moveTo(W / 2, 6); c.bezierCurveTo(W * 1.02, H * 0.08, W * 1.0, H * 0.62, W / 2, H - 2); c.bezierCurveTo(0, H * 0.62, -W * 0.02, H * 0.08, W / 2, 6); c.closePath();
  const gr = c.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, base); gr.addColorStop(0.5, light); gr.addColorStop(1, base); c.fillStyle = gr; c.fill(); c.save(); c.clip();
  const R = rng(seed); c.strokeStyle = 'rgba(230,255,200,.3)'; c.lineWidth = 4; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.stroke();
  c.lineWidth = 1.5; c.strokeStyle = 'rgba(220,255,190,.16)'; for (let k = 0; k < 14; k++) { const y = 30 + k * 32; [-1, 1].forEach(sx => { c.beginPath(); c.moveTo(W / 2, y); c.quadraticCurveTo(W / 2 + sx * W * 0.25, y + 20, W / 2 + sx * W * 0.48, y + 60); c.stroke(); }); }
  for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(${brown ? '60,40,20' : '20,50,20'},${R() * 0.12})`; c.fillRect(R() * W, R() * H, 2 + R() * 3, 2 + R() * 3); }
  if (brown) for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(50,30,15,${0.2 + R() * 0.3})`; c.beginPath(); c.arc(R() * W, R() * H, 4 + R() * 12, 0, 7); c.fill(); }
  c.lineWidth = 10; c.strokeStyle = 'rgba(10,30,10,.35)'; c.beginPath(); c.moveTo(W / 2, 6); c.bezierCurveTo(W * 1.02, H * 0.08, W * 1.0, H * 0.62, W / 2, H - 2); c.bezierCurveTo(0, H * 0.62, -W * 0.02, H * 0.08, W / 2, 6); c.stroke(); c.restore(); }); }
function fernTex() { return canvasTex(256, 512, (c, W, H) => { const R = rng(8); c.strokeStyle = '#3f6a2a'; c.lineWidth = 5; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.stroke();
  for (let k = 0; k < 26; k++) { const y = 14 + k * 19, l = (W * 0.46) * Math.sin(PI * (0.15 + 0.85 * (1 - y / H))) ; [-1, 1].forEach(sx => { const gr = c.createLinearGradient(W / 2, 0, W / 2 + sx * l, 0); gr.addColorStop(0, '#2e5a20'); gr.addColorStop(1, '#6aa040'); c.fillStyle = gr;
    c.save(); c.translate(W / 2, y); c.rotate(sx * 0.35); c.beginPath(); c.ellipse(sx * l / 2, 0, l / 2, 7 + R() * 2, 0, 0, 7); c.fill(); c.restore(); }); } }); }
function jungle(T, night = false) {
  const st = T.stage({ sky: night ? ['#050d14', '#0a1c22', '#0f2a28'] : ['#a6c8a0', '#64946a', '#2f5a3a'], fog: night ? [1.2, 14] : [1.5, 19], fogColor: night ? '#0a1a20' : '#6f9878',
    keyColor: night ? '#8fb4ff' : '#fff0c8', keyIntensity: night ? 1.1 : 2.6, keyPos: [2.5, 9, 3.5], ambient: night ? 0.45 : 1.0, ambientSky: night ? '#3c5a80' : '#d6efcc', shadowSize: 3, bloom: night ? 0.4 : 0.22 });
  realize(st, 'land'); st.scene.environmentIntensity = night ? 0.12 : 0.45; st.camera.near = 0.003; st.camera.far = 70; st.camera.updateProjectionMatrix();
  const s = { stage: st, add: st.add, night, sway: [] }, R = rng(night ? 12 : 11), add = st.add;
  const litter = noiseTex(256, 256, '#33281a', [['90,64,36', 0.8], ['30,22,14', 0.9], ['60,100,40', 0.8], ['120,90,50', 0.6], ['40,70,30', 0.9]], 7, [30, 30]);
  const gnd = add(mesh(new THREE.PlaneGeometry(90, 90), M('#ffffff', { map: litter, bumpMap: litter, bumpScale: 1, roughness: 1 }), 0, 0, 0, false)); gnd.rotation.x = -PI / 2;
  /* trunks with buttresses and moss, lianas hanging between them */
  const bark = canvasTex(128, 512, (c, W, H) => { c.fillStyle = '#5a4a3a'; c.fillRect(0, 0, W, H); const Rr = rng(4); for (let i = 0; i < 200; i++) { c.strokeStyle = `rgba(${Rr() < 0.5 ? '30,24,18' : '140,130,110'},${0.2 + Rr() * 0.3})`; c.lineWidth = 1 + Rr() * 3; const x = Rr() * W; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + (Rr() - 0.5) * 12, H); c.stroke(); }
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(70,110,40,${0.3 + Rr() * 0.4})`; c.beginPath(); c.ellipse(Rr() * W, Rr() * H, 6 + Rr() * 18, 10 + Rr() * 40, 0, 0, 7); c.fill(); } }, [2, 6]);
  const barkM = M('#ffffff', { map: bark, bumpMap: bark, bumpScale: 2 });
  const trunks = [[-2.2, -3.5, 0.45], [3.5, -5, 0.7], [-6, -9, 0.9], [7, -12, 1.1], [-1, -13, 0.8], [1.8, 2.8, 0.35], [-4.5, 3.5, 0.5], [11, -4, 0.9], [-11, -3, 1.0], [5, -20, 1.4], [-8, -18, 1.2]];
  for (let k = 0; k < 16; k++) { const a = -PI * R(), d = 6 + R() * 16; trunks.push([Math.cos(a) * d * 1.3, Math.sin(a) * d - 2, 0.3 + R() * 0.9]); }
  trunks.forEach(([x, z, r]) => { add(mesh(new THREE.CylinderGeometry(r * 0.8, r, 40, 14), barkM, x, 20, z));
    for (let k = 0; k < 4; k++) { const a = k * PI / 2 + R(), b = add(mesh(new THREE.ConeGeometry(r * 1.2, r * 4, 3), barkM, x + Math.cos(a) * r * 0.9, r * 1.6, z + Math.sin(a) * r * 0.9)); b.scale.set(0.35, 1, 1); b.rotation.y = -a; } });
  const vineM = M('#4a5a2c', { roughness: 0.8 });
  for (let k = 0; k < 12; k++) { const x = (R() - 0.5) * 16, z = -1 - R() * 14, pts = []; for (let j = 0; j < 6; j++) pts.push(V(x + Math.sin(j + k) * 0.8, 9 - j * 1.7 + (j === 5 ? R() : 0), z + Math.cos(j * 1.3 + k) * 0.6));
    add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.025 + R() * 0.03, 5), vineM, 0, 0, 0)); }
  /* canopy masses far up and back (fog turns them into green haze) */
  const blobM = M(night ? '#0e2418' : '#2e5a34', { flatShading: true });
  for (let k = 0; k < 40; k++) { const a = R() * 6.28, d = 8 + R() * 22, b = add(mesh(new THREE.IcosahedronGeometry(2.5 + R() * 4, 1), blobM, Math.cos(a) * d, 3 + R() * 9, -Math.abs(Math.sin(a) * d) - 3)); b.scale.y = 0.6; }
  /* understorey: clumps of big leaves on stems (instanced, swaying) */
  const geo = leafGeo(), lms = [leafTex('#2d5a22', '#5a9a3a', 1), leafTex('#24501e', '#4f8a34', 2), leafTex('#3a6a26', '#79b04a', 3)].map(t => M('#ffffff', { map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.45 }));
  const L = lms.map(() => []);
  const clump = (x, z, n, sz, h) => { for (let k = 0; k < n; k++) { const a = k / n * 6.28 + R() * 0.5; L[(R() * 3) | 0].push({ p: V(x, h * (0.6 + R() * 0.5), z), yaw: a, pitch: -0.2 - R() * 0.5, s: sz * (0.7 + R() * 0.5), ph: R() * 6 }); }
    add(mesh(new THREE.CylinderGeometry(0.01, 0.015, h, 5), vineM, x, h / 2, z)); };
  for (let k = 0; k < 95; k++) { const a = R() * 6.28, d = 0.9 + R() ** 0.7 * 11; const x = Math.cos(a) * d, z = Math.sin(a) * d - 1.5; if (Math.hypot(x - 0.1, z - 0.6) < 0.7) continue; clump(x, z, 5 + ((R() * 5) | 0), 0.25 + R() * 0.45, 0.4 + R() * 1.6); }
  /* ferns low on the forest floor */
  const fern = M('#ffffff', { map: fernTex(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 }); lms.push(fern); L.push([]);
  for (let k = 0; k < 70; k++) { const a = R() * 6.28, d = 0.8 + R() ** 0.8 * 10, x = Math.cos(a) * d, z = Math.sin(a) * d - 1.5; if (Math.hypot(x, z) < 0.6) continue; const n = 6 + ((R() * 5) | 0), sz = 0.18 + R() * 0.3;
    for (let j = 0; j < n; j++) L[3].push({ p: V(x, 0.02, z), yaw: j / n * 6.28 + R() * 0.4, pitch: -0.5 - R() * 0.4, s: sz * (0.7 + R() * 0.5), ph: R() * 6 }); }
  s.leaves = L.map((list, j) => { const im = new THREE.InstancedMesh(geo, lms[j], list.length); im.castShadow = im.receiveShadow = true; im.list = list; add(im); return im; });
  /* fallen leaves on the ground */
  const dead = new THREE.InstancedMesh(geo, M('#ffffff', { map: leafTex('#6a4a26', '#9a7040', 5, true), alphaTest: 0.5, side: THREE.DoubleSide }), 500), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let k = 0; k < 500; k++) { const sc = 0.06 + R() * 0.08; m4.compose(V((R() - 0.5) * 16, 0.01 + R() * 0.01, -R() * 16 + 3), q.setFromEuler(new THREE.Euler(0, R() * 6.28, 0)), V(sc, sc * 0.3, sc)); dead.setMatrixAt(k, m4); }
  dead.receiveShadow = true; add(dead);
  /* mist banks drifting */
  const fogT = canvasTex(128, 128, (c, W) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, W); });
  s.mist = []; for (let k = 0; k < 34; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: fogT, color: night ? '#7a9ab0' : '#e8f4e8', transparent: true, opacity: (night ? 0.07 : 0.13) * (0.6 + R()), depthWrite: false, fog: false }));
    const d = 1.5 + R() * 13, a = -PI * R(); sp.position.set(Math.cos(a) * d * 1.2, 0.3 + R() * 3, Math.sin(a) * d - 1); sp.scale.setScalar(2 + R() * 4); sp.x0 = sp.position.x; sp.v = 0.04 + R() * 0.08; add(sp); s.mist.push(sp); }
  /* the hero leaf on its stem, droplets on it */
  s.leaf = add(mesh(geo, lms[2], ...LEAF)); s.leaf.scale.setScalar(LS); s.leaf.rotation.y = -0.4;
  add(mesh(new THREE.CylinderGeometry(0.006, 0.01, LEAF[1], 6), vineM, LEAF[0], LEAF[1] / 2, LEAF[2]));
  const dropM = new THREE.MeshStandardMaterial({ color: '#e8fff0', roughness: 0.02, metalness: 0.2, transparent: true, opacity: 0.55 });
  [[0.25, 1.3], [-0.2, 1.05], [0.1, 0.4], [-0.28, 1.6], [0.32, 0.75]].forEach(([x, z]) => { const d = mesh(new THREE.SphereGeometry(0.012, 10, 8), dropM, x, leafY(x, z) + 0.006, z); d.scale.y = 0.6; s.leaf.add(d); });
  /* the frog: tinted lime, see-through body (opacity set per shot), red heart, white gut and the liver inside */
  const f = s.frog = creature('frog', { length: FROG_L, ground: true }); animate(f, 0, { gait: 'idle' });
  const lp = V(0.05, leafY(0.05, 0.8), 0.8); s.leaf.localToWorld(lp); f.position.copy(lp); f.rotation.y = 2.5; add(f);
  f.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(f), inv = f.matrixWorld.clone().invert(), lo = bb.min.clone().applyMatrix4(inv), hi = bb.max.clone().applyMatrix4(inv);
  s.fm = mats(f); s.fm.forEach(m => { m.color.lerp(new THREE.Color('#b6f07c'), 0.4); m.userData.op0 = 1; m.side = THREE.DoubleSide; });
  const H = Math.abs(hi.y - lo.y), cy = Math.min(lo.y, hi.y) + H * 0.38;
  s.liver = mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({ color: '#7a0d12', roughness: 0.5, metalness: 0, envMap: envTex(['#cfe8c0', '#6aa060', '#2a4a24', '#183018']), envMapIntensity: 1.4 }), 0, cy, 0.06);
  s.liver.scale.set(0.13, H * 0.16, 0.11); f.add(s.liver);
  const heart = mesh(new THREE.SphereGeometry(0.045, 14, 10), M('#c81a24', { roughness: 0.4 }), 0, cy + H * 0.06, 0.2); f.add(heart); s.heart = heart;
  const gut = mesh(new THREE.SphereGeometry(1, 16, 12), M('#e8e2cf', { roughness: 0.6 }), 0, cy - H * 0.03, -0.12); gut.scale.set(0.12, H * 0.12, 0.14); f.add(gut);
  /* red blood cells: dots spread through the body (from its own vertices, pulled a little inward); 89 % travel into the liver */
  const vs = []; f.traverse(o => { if (!o.isMesh || o === s.liver || o === heart || o === gut) return; const p = o.geometry.attributes.position, mw = o.matrixWorld;
    for (let k = 0; k < p.count; k += Math.max(1, (p.count / 300) | 0)) vs.push((o.isSkinnedMesh ? o.getVertexPosition(k, V()) : V().fromBufferAttribute(p, k)).applyMatrix4(mw).applyMatrix4(inv)); });
  const ctr = V(0, cy, 0), N = 170;
  s.dots = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: '#e0141e', emissive: '#7a0008', roughness: 0.35 }), N); f.add(s.dots);
  s.cells = []; for (let k = 0; k < N; k++) { const v = vs[(R() * vs.length) | 0].clone().lerp(ctr, 0.22 + R() * 0.15);
    const tgt = V((R() - 0.5) * 0.16, cy + (R() - 0.5) * H * 0.2, 0.06 + (R() - 0.5) * 0.14); s.cells.push({ v, tgt, go: k < N * 0.89, d: R() * 3.4, ph: R() * 6.28 }); }
  return s;
}
const PULL = 309.9, MIRROR = [316.9, 319.6], VANISH = [320.4, 321.3];
function jdraw(s, t, gt, op = 0.6) {
  sway(gt); animate(s.frog, gt, { gait: 'idle' }); setOp(s.fm, op);
  s.mist.forEach(m => { m.position.x = m.x0 + Math.sin(gt * m.v + m.x0) * 0.8; });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  s.leaves.forEach(im => { im.list.forEach((l, k) => { const w = 0.05 * Math.sin(gt * 1.3 + l.ph) + 0.03 * Math.sin(gt * 2.9 + l.ph * 2);
    m4.compose(l.p, q.setFromEuler(e.set(l.pitch + w, l.yaw, w * 0.5, 'YXZ')), V(l.s, l.s, l.s)); im.setMatrixAt(k, m4); }); im.instanceMatrix.needsUpdate = true; });
  s.leaf.rotation.x = 0.012 * Math.sin(gt * 1.1);
  /* blood: drifting through the body until the pull, then flowing into the liver; arrivals disappear behind the mirror */
  const mir = ease.inOut(prog(gt, ...MIRROR)), van = ease.inOut(prog(gt, ...VANISH));
  s.cells.forEach((c, k) => { const u = c.go ? ease.inOut(clamp((gt - PULL - c.d) / 1.5)) : 0, p = c.v.clone().lerp(c.tgt, u);
    p.x += Math.sin(gt * 2 + c.ph) * 0.012 * (1 - u); p.z += Math.cos(gt * 1.7 + c.ph) * 0.012 * (1 - u);
    const r = 0.016 * (c.go ? 1 - van * u : 1); m4.compose(p, q.identity(), V(r, r, r)); s.dots.setMatrixAt(k, m4); });
  s.dots.instanceMatrix.needsUpdate = true;
  const lm = s.liver.material, fill = ease.inOut(prog(gt, PULL + 0.5, PULL + 4.5));
  lm.color.set('#5a0a0e').lerp(new THREE.Color('#b8101c'), fill).lerp(new THREE.Color('#eef6ea'), mir); lm.metalness = mir; lm.roughness = lerp(0.5, 0.06, mir);
  s.heart.scale.setScalar(1 + 0.12 * Math.max(0, Math.sin(gt * 6)) ** 6);
}
const frogPx = (s, d = 0.01) => { const c = s.stage.camera, p = s.frog.getWorldPosition(V()), r = V(1, 0, 0).applyQuaternion(c.quaternion); const a = scr(s, p.x, p.y, p.z), b = scr(s, p.x + r.x * d, p.y + r.y * d, p.z + r.z * d); return [a, Math.hypot(b[0] - a[0], b[1] - a[1]) / d]; };
/* thumb silhouette (dashed outline, faint fill) standing beside the frog at true scale: ~2 cm wide, 5.5 cm tall */
function thumb(g, k, [x, y], ppm, label = 'YOUR THUMB') {
  if (k <= 0) return; const w = 0.021 * ppm, h = 0.055 * ppm; g.save(); g.globalAlpha *= k; g.translate(x, y); g.rotate(-0.12);
  g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(-w / 2, -h + w / 2); g.arc(0, -h + w / 2, w / 2, PI, 0); g.lineTo(w / 2, 0);
  g.fillStyle = 'rgba(255,240,225,.16)'; g.fill(); g.setLineDash([12, 8]); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.95)'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 8; g.stroke();
  g.setLineDash([]); g.lineWidth = 3; g.beginPath(); g.moveTo(-w * 0.3, -h + w * 0.95); g.lineTo(-w * 0.3, -h + w * 0.45); g.arc(0, -h + w * 0.45, w * 0.3, PI, 0); g.lineTo(w * 0.3, -h + w * 0.95); g.closePath(); g.stroke();
  g.restore(); text(g, label, x, y + 34, { size: 30, font: 'Montserrat', weight: 700, spacing: 5, alpha: k, glow: 14, glowColor: 'rgba(0,0,0,.9)' });
}
const FP = () => V(LEAF[0], LEAF[1], LEAF[2]);
// ---- g045 296.71–300.43: glass frogs live in the rainforests of Central and South America
shot('g045', {
  init(T) { return jungle(T); },
  draw(s, t, i) { jdraw(s, t, i.globalT, 0.7); const f = s.frog.position, k = ease.inOut(clamp(t / i.dur));
    const c = s.stage.camera; c.position.set(lerp(2.6, 0.5, k), lerp(2.4, 1.15, k), lerp(4.8, 0.9, k)); c.lookAt(lerp(0, f.x, k), lerp(1.2, f.y, k), lerp(-2, f.z, k)); c.fov = 45; c.updateProjectionMatrix(); },
  overlay(g, t) { caption(g, t, 'GLASS FROGS', { a: 0.2, y: 120, size: 50, sub: 'RAINFORESTS OF CENTRAL & SOUTH AMERICA' }); },
});
// ---- g046 300.43–304.51: about the size of your thumb, and you can see straight through them
shot('g046', {
  init(T) { return jungle(T); },
  draw(s, t, i) { const op = lerp(0.92, 0.42, ease.inOut(prog(t, 2.1, 3.0))); jdraw(s, t, i.globalT, op); const f = s.frog.position;
    cam(s, t, i, [f.x + 0.07, f.y + 0.055, f.z + 0.11], [f.x + 0.012, f.y + 0.008, f.z], { push: 0.15, side: 0.03, fov: 40 }); },
  overlay(g, t, i, s) { const [p, ppm] = frogPx(s); thumb(g, ease.out(prog(t, 1.1, 1.6)), [p[0] + 0.035 * ppm, p[1] + 0.012 * ppm], ppm);
    caption(g, t, 'SEE-THROUGH', { a: 2.4, y: 120, size: 46 }); },
});
// ---- g047 304.51–307.83: in 2022, scientists found out how (night, the frog asleep on its leaf)
function studyCard(g, t) { const a = ease.out(prog(t, 0.25, 0.65)); if (a <= 0) return; const x = E.W * 0.27, y = E.H * 0.5, w = 560, h = 300;
  g.save(); g.globalAlpha *= a; g.translate(0, 18 * (1 - a)); g.fillStyle = 'rgba(8,14,12,.78)'; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 18); g.fill(); g.strokeStyle = 'rgba(242,163,58,.85)'; g.lineWidth = 3; g.stroke(); g.restore();
  text(g, 'STUDY', x, y - 95, { size: 30, font: 'Montserrat', weight: 700, spacing: 10, color: ORANGE, alpha: a });
  text(g, '2022', x, y - 10, { size: 130, font: 'Nunito', weight: 900, alpha: a });
  text(g, 'HOW GLASS FROGS', x, y + 78, { size: 32, font: 'Montserrat', weight: 600, spacing: 5, alpha: a * ease.out(prog(t, 1.6, 2.0)) });
  text(g, 'GO SEE-THROUGH', x, y + 116, { size: 32, font: 'Montserrat', weight: 600, spacing: 5, alpha: a * ease.out(prog(t, 1.6, 2.0)) }); }
function zzz(g, t, s) { const [p, ppm] = frogPx(s); for (let k = 0; k < 3; k++) { const u = ((t * 0.5 + k / 3) % 1); text(g, 'z', p[0] + 0.006 * ppm + u * 50, p[1] - 0.015 * ppm - u * 90, { size: 30 + k * 6, weight: 900, font: 'Nunito', color: '#dfe9ff', alpha: Math.sin(u * PI) * 0.85 }); } }
shot('g047', {
  init(T) { return jungle(T, true); },
  draw(s, t, i) { jdraw(s, t, i.globalT, 0.5); const f = s.frog.position; cam(s, t, i, [f.x - 0.13, f.y + 0.09, f.z + 0.16], [f.x + 0.03, f.y + 0.01, f.z], { push: 0.12, side: 0.05, fov: 40 }); },
  overlay(g, t, i, s) { zzz(g, t, s); studyCard(g, t); },
});
// ---- g048 307.83–315.61: asleep, it pulls about 89 % of its red blood cells out of its body into its liver
shot('g048', {
  init(T) { return jungle(T, true); },
  draw(s, t, i) { jdraw(s, t, i.globalT, 0.3); const f = s.frog.position; cam(s, t, i, [f.x + 0.05, f.y + 0.06, f.z + 0.075], [f.x, f.y + 0.006, f.z], { push: 0.12, side: 0.03, fov: 38 }); },
  overlay(g, t, i, s) { zzz(g, t, s); const gt = i.globalT, k = ease.out(prog(gt, 310.3, 310.7)), n = Math.round(89 * clamp((gt - 310.3) / 2.6));
    if (k > 0) { text(g, `${n}%`, E.W * 0.8, E.H * 0.42, { size: 120, font: 'Nunito', weight: 900, alpha: k, color: '#ff5a5a', stroke: 10, strokeColor: 'rgba(20,10,10,.6)' });
      text(g, 'OF RED BLOOD CELLS', E.W * 0.8, E.H * 0.42 + 84, { size: 30, font: 'Montserrat', weight: 700, spacing: 5, alpha: k, glow: 14, glowColor: 'rgba(0,0,0,.9)' }); }
    const lp = s.liver.getWorldPosition(V()); callout(g, ease.out(prog(gt, 314.6, 315.2)), scr(s, lp.x, lp.y, lp.z), [E.W * 0.3, E.H * 0.78], 'INTO THE LIVER'); },
});
// ---- g049 315.61–322.75: the liver is coated in tiny mirror-like crystals, so the blood just vanishes
shot('g049', {
  init(T) { const s = jungle(T, true); s.glint = canvasTex(64, 64, (c, W) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(220,255,240,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, W); c.fillStyle = '#fff'; c.fillRect(30, 0, 4, 64); c.fillRect(0, 30, 64, 4); });
    const R = rng(4); s.gl = []; for (let k = 0; k < 14; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: s.glint, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, opacity: 0 })); const a = R() * 6.28, b = R() * 3;
      sp.position.set(Math.cos(a) * Math.sin(b), Math.cos(b), Math.sin(a) * Math.sin(b)).multiplyScalar(1.02); sp.scale.setScalar(0.35 + R() * 0.3); sp.ph = R() * 6; s.liver.add(sp); s.gl.push(sp); } return s; },
  draw(s, t, i) { const gt = i.globalT; jdraw(s, t, gt, lerp(0.3, 0.22, prog(gt, 319, 321))); const f = s.frog.position;
    s.gl.forEach(sp => { sp.material.opacity = ease.out(prog(gt, 318.9, 319.6)) * (0.5 + 0.5 * Math.sin(gt * 5 + sp.ph)); });
    cam(s, t, i, [f.x + 0.035, f.y + 0.03, f.z + 0.05], [f.x, f.y + 0.006, f.z], { push: 0.28, side: 0.02, fov: 36 }); },
  overlay(g, t, i, s) { const gt = i.globalT, lp = s.liver.getWorldPosition(V());
    callout(g, ease.out(prog(gt, 318.2, 318.8)) * (1 - prog(gt, 320.2, 320.5)), scr(s, lp.x, lp.y, lp.z), [E.W * 0.6, E.H * 0.2], 'MIRROR-LIKE CRYSTALS');
    caption(g, t, 'THE BLOOD VANISHES', { a: 320.6 - 315.61, y: E.H - 130, size: 48 }); },
});
// ---- g050 322.75–325.89: it works perfectly on a frog the size of your thumb (day; the frog nearly gone against the leaf)
shot('g050', {
  init(T) { return jungle(T); },
  draw(s, t, i) { jdraw(s, t, i.globalT, lerp(0.42, 0.2, ease.inOut(prog(t, 0.3, 1.6)))); const f = s.frog.position;
    cam(s, t, i, [f.x - 0.02, f.y + 0.11, f.z + 0.13], [f.x + 0.01, f.y, f.z], { push: 0.1, side: 0.03, fov: 40 }); },
  overlay(g, t, i, s) { const [p, ppm] = frogPx(s); thumb(g, ease.out(prog(t, 1.2, 1.7)), [p[0] + 0.035 * ppm, p[1] + 0.012 * ppm], ppm, 'THUMB-SIZE');
    caption(g, t, 'WORKS PERFECTLY', { a: 0.6, y: 120, size: 46 }); },
});

// ======================= back at the ranch, day: Patch stands still and his skin clears; Ruby (9) stares =======================
const TR2 = [-4, 0, -8], PST = [2.5, -1.0], RUBY = [-1.6, 3.4], WALK0 = 324.0, STILL = 330.84, CLEAR = [330.9, 332.4], GO2 = 341.6;
function yard2(T) {
  const s = world(T, 'day'); s.truck = s.add(pickup(5.8)); s.truck.position.set(...TR2); s.truck.rotation.y = PI / 2 + 0.15;
  const tr = s.add(stockTrailer(5)); tr.position.set(-12, 0, -3); tr.rotation.y = 0.5;
  s.pn = s.add(hybrid({ age: 3 })); s.pc = s.add(hybrid({ age: 3, skin: 'clear' })); s.mn = mats(s.pn); s.mc = mats(s.pc);
  s.r = s.add(ruby(9, { hold: 'none' })); s.r.position.set(RUBY[0], 0, RUBY[1]); s.r.rotation.y = Math.atan2(PST[0] - RUBY[0], PST[1] - RUBY[1]);
  return s;
}
/* Patch: walks in from the east, stops (STILL), clears, walks on west (GO2) and stops again */
function patch2(s, gt) {
  const S1 = trap(gt - WALK0, STILL - WALK0, 1.2, 1.25), T1 = 1.25 * (STILL - WALK0 - 1.2), S2 = trap(gt - GO2, 3.4, 0.7, 1.25), x = PST[0] + T1 - S1 - S2;
  const w = (vel(gt - WALK0, STILL - WALK0, 1.2, 1.25) + vel(gt - GO2, 3.4, 0.7, 1.25)) / 1.25, k = ease.inOut(prog(gt, ...CLEAR));
  [s.pn, s.pc].forEach(m => { m.position.set(x, 0, PST[1]); m.rotation.y = -PI / 2; blend2(m, (S1 + S2) / PV, 'loopWalk', gt, 'loopIdle_', 1 - w); });
  setOp(s.mn, 1 - k); setOp(s.mc, k); s.pn.visible = k < 0.999; s.pc.visible = k > 0.001;
  s.r.act(gt, 'idle', { hold: 'none' });
}
// ---- g051 325.89–330.21: on you, at three, it works less well
shot('g051', {
  init(T) { return yard2(T); },
  draw(s, t, i) { sway(i.globalT); patch2(s, i.globalT); cam(s, t, i, [-1.5, 2.0, 13.5], [3.2, 1.2, -1.5], { push: 0.12, side: 1.2, fov: 40 }); },
});
// ---- g052 330.21–332.93: when you stand still, your skin clears
shot('g052', {
  init(T) { return yard2(T); },
  draw(s, t, i) { sway(i.globalT); patch2(s, i.globalT); cam(s, t, i, [PST[0] + 0.8, 1.6, 6.8], [PST[0] + 0.2, 1.3, PST[1]], { push: 0.1, side: 0.6, fov: 42 }); },
});
// ---- g053 332.93–340.45: Ruby can see your ribs and a backpack-size, very, very red liver
function backpack(g, x, y, k) { if (k <= 0) return; g.save(); g.globalAlpha *= k; g.translate(x, y); g.strokeStyle = '#fff'; g.lineWidth = 4; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 8;
  g.beginPath(); g.roundRect(-26, -30, 52, 64, 12); g.stroke(); g.beginPath(); g.roundRect(-16, 6, 32, 20, 5); g.stroke(); g.beginPath(); g.arc(0, -30, 10, PI, 0); g.stroke(); g.restore(); }
shot('g053', {
  init(T) { return yard2(T); },
  draw(s, t, i) { const gt = i.globalT; sway(gt); patch2(s, gt);
    const lm = s.pc.parts.liver.material, red = Math.max(0, 1 - Math.abs(gt - 338.1) / 0.35) + Math.max(0, 1 - Math.abs(gt - 338.85) / 0.35) + 0.6 * ease.out(prog(gt, 339.2, 339.8));
    lm.emissive = lm.emissive || new THREE.Color(); lm.emissive.set('#ff1020'); lm.emissiveIntensity = 0.12 + 0.55 * red;
    cam(s, t, i, [RUBY[0] - 0.4, 1.35, RUBY[1] + 3.4], [PST[0] - 0.6, 1.2, PST[1]], { push: 0.14, side: 0.5, fov: 40 }); },
  overlay(g, t, i, s) { const gt = i.globalT, rb = s.pc.parts.ribs[2].getWorldPosition(V()), lv = s.pc.parts.liver.getWorldPosition(V());
    const R = scr(s, rb.x, rb.y + 0.1, rb.z), L = scr(s, lv.x, lv.y, lv.z);
    callout(g, ease.out(prog(gt, 333.8, 334.3)), R, [R[0] + 120, R[1] - 190], 'RIBS');
    callout(g, ease.out(prog(gt, 335.1, 335.6)), L, [L[0] + 260, L[1] + 150], 'LIVER');
    const b = ease.out(prog(gt, 337.0, 337.5)); backpack(g, L[0] + 300, L[1] + 225, b); text(g, '= BACKPACK SIZE', L[0] + 345, L[1] + 228, { size: 30, align: 'left', font: 'Montserrat', weight: 700, spacing: 4, alpha: b, glow: 14, glowColor: 'rgba(0,0,0,.9)' }); },
});
// ---- g054 340.45–343.87: not invisible, a walking science class
shot('g054', {
  init(T) { return yard2(T); },
  draw(s, t, i) { sway(i.globalT); patch2(s, i.globalT); const x = s.pc.position.x; cam(s, t, i, [x + 1.2, 1.5, 7.2], [x - 0.6, 1.3, PST[1]], { push: 0.05, side: 0.4, fov: 44 }); },
  overlay(g, t, i, s) { const rb = s.pc.parts.ribs[2].getWorldPosition(V()), lv = s.pc.parts.liver.getWorldPosition(V()), R = scr(s, rb.x, rb.y + 0.1, rb.z), L = scr(s, lv.x, lv.y, lv.z);
    callout(g, 1, R, [R[0] - 160, R[1] - 170], 'RIBS'); callout(g, 1, L, [L[0] - 220, L[1] + 150], 'LIVER');
    caption(g, t, 'NOT INVISIBLE', { a: 0.25, b: 1.2, y: 120, size: 46 }); caption(g, t, 'A WALKING SCIENCE CLASS', { a: 1.45, y: 120, size: 46 }); },
});
// ---- g055 343.87–347.15: POWER 4? BROKEN. Lesson three.
shot('g055', {
  init(T) { return yard2(T); },
  draw(s, t, i) { sway(i.globalT); patch2(s, i.globalT); cam(s, t, i, [5, 3.6, 14], [-1.2, 1.2, -2.5], { push: 0.1, side: 1.5, fov: 40 }); },
  overlay(g, t) { power(g, t, 'POWER 4', 'BROKEN', { at: 0.1, bigAt: 1.0, out: 2.05, y: 230, bigSize: 110 }); power(g, t, 'LESSON 3', '', { at: 2.3, y: 230, bigSize: 64 }); },
});
// ---- g056 347.15–350.49: LESSON 3: some powers only work if you stay small
shot('g056', {
  init(T) { return yard2(T); },
  draw(s, t, i) { sway(i.globalT); patch2(s, i.globalT); cam(s, t, i, [3, 5.5, 18], [-1.5, 1.0, -2.5], { push: -0.15, side: 2, fov: 40 }); },
  overlay(g, t) { power(g, t, 'LESSON 3', 'SOME POWERS ONLY WORK IF YOU STAY SMALL', { at: -1, bigAt: 0.1, y: 230, bigSize: 62 }); },
});
