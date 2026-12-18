// Full video shots f16–f25 (62.7–120 s): size vs pickups, the side mirror, Montana map + the lab, the 1902 dig,
// the open door at 3:10, the night walk, coyotes at sunrise, POWER 1 title, cuttlefish colour change + the nerve diagram.
import * as THREE from 'three';
import { registerShot, E, ease, prog, clamp, lerp, text, rng, rr } from '/engine/core.js';
import { canvasTex } from '/engine/three-kit.js';
import { hybrid } from '/project/scenes/hybrid.js';
import { pickup } from '/project/scenes/people.js';
import { montana, boulder, ledge } from '/project/scenes/montana.js';
import { V, cam, scr, mesh } from '/project/scenes/sets.js';
import { grassField, sage, juniper, florAnimate } from '/project/scenes/flora.js';
import { realize, seaFloor } from '/project/scenes/real.js';
import { coyote } from '/project/scenes/coat.js';

const PI = Math.PI, ORANGE = '#f2a33a';
const shot = (id, def) => registerShot(id, { kind: '3d', ...def });
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, metalness: 0, ...o });
const sway = t => { globalThis.__T = t; florAnimate(t); };
const world = (T, look) => { const W = montana(T, { look }); return { stage: W.st, add: W.add, W }; };
/* the action in a local frame G (world pos [x, z], yaw): s.add puts things in G, s.at maps local points to world for cam() */
function away(s, x, z, yaw) { const G = s.stage.add(grp()); G.position.set(x, 0, z); G.rotation.y = yaw; G.updateMatrixWorld(true);
  s.add = o => (G.add(o), o); s.at = p => G.localToWorld(V(...p)).toArray(); s.G = G; return s; }
const fade = (t, a, b, d = 0.35) => clamp(Math.min((t - a) / d, (b - t) / d));
/* thin-tracked caps between two rules (place titles, labels); top of frame so the captions stay clear */
function caption(g, t, str, { a = 0.4, b = 99, y = 130, size = 44, sub = '' } = {}) {
  const k = fade(t, a, b); if (k <= 0) return; const rise = (1 - ease.out(clamp((t - a) / 0.8))) * 12;
  g.save(); g.globalAlpha *= k; g.font = `600 ${size}px "Montserrat"`; if ('letterSpacing' in g) g.letterSpacing = `${size * 0.28}px`;
  const w = g.measureText(str).width / 2 + 40; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(E.W / 2 - w - 90, y + rise - 1, 70, 2); g.fillRect(E.W / 2 + w + 20, y + rise - 1, 70, 2); g.restore();
  text(g, str, E.W / 2 + size * 0.14, y + rise, { size, font: 'Montserrat', weight: 600, spacing: size * 0.28, alpha: k, glow: 22, glowColor: 'rgba(0,0,0,.85)' });
  if (sub) text(g, sub, E.W / 2, y + rise + size * 0.95, { size: size * 0.55, font: 'Montserrat', weight: 600, spacing: 5, alpha: k * 0.95, color: '#ffd9b0', glow: 14, glowColor: 'rgba(0,0,0,.8)' });
}
/* bold card text (like the sample's "POWER N"): small orange line over big white */
function power(g, t, top, big, { at = 0.4, out = 99, y = 250, bigSize = 84 } = {}) {
  const a = ease.out(prog(t, at, at + 0.35)) * (1 - prog(t, out, out + 0.3)); if (a <= 0) return;
  g.save(); g.globalAlpha *= a; const dy = 14 * (1 - a);
  if (top) text(g, top, E.W / 2, y - bigSize * 0.8 + dy, { size: 36, color: ORANGE, weight: 900, font: 'Nunito', spacing: 6, stroke: 6, strokeColor: 'rgba(20,16,12,.55)' });
  text(g, big, E.W / 2, y + dy, { size: bigSize, color: '#fff', weight: 900, font: 'Nunito', spacing: 2, stroke: 12, strokeColor: 'rgba(20,16,12,.6)' });
  g.restore();
}
/* blend two clips bone by bone (creature.pose stops all actions, so a clip change would snap) */
function blendPose(m, t, a, b, k, sa = 1, sb = 1) {
  if (k <= 0) return m.pose(t, a, sa); if (k >= 1) return m.pose(t, b, sb);
  m.pose(t, a, sa); const bs = []; m.traverse(o => o.isBone && bs.push([o, o.quaternion.clone(), o.position.clone()]));
  m.pose(t, b, sb); bs.forEach(([o, q, p]) => { o.quaternion.slerpQuaternions(q, o.quaternion.clone(), k); o.position.lerpVectors(p, o.position.clone(), k); });
  return m;
}
/* a Group whose add() returns the child (Object3D.add returns the parent), so builders can write const x = g.add(mesh(...)) */
function grp() { const g = new THREE.Group(); g.add = function (...o) { THREE.Object3D.prototype.add.apply(this, o); return o[0]; }; return g; }
/* hide the world's instanced trees/grass/pebbles inside a box around (x, z) so they don't grow through our set */
function clearArea(s, x, z, rx, rz) { const M4 = new THREE.Matrix4(), p = V(), Z = new THREE.Matrix4().makeScale(0, 0, 0);
  s.stage.scene.updateMatrixWorld(true); s.stage.scene.traverse(o => { if (!o.isInstancedMesh) return; let ch = false;
    for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, M4); p.setFromMatrixPosition(M4).applyMatrix4(o.matrixWorld); if (Math.abs(p.x - x) < rx && Math.abs(p.z - z) < rz) { o.setMatrixAt(k, Z); ch = true; } }
    if (ch) o.instanceMatrix.needsUpdate = true; });
  s.stage.scene.children.forEach(o => { if (o.isMesh && o.geometry.boundingSphere?.radius > 60) return; const q = o.getWorldPosition(V()); if (!o.isLight && !o.isCamera && (q.x || q.z) && Math.abs(q.x - x) < rx && Math.abs(q.z - z) < rz) o.visible = false; }); }
const meshes = m => { const a = []; m.traverse(o => { if (o.isMesh) a.push(o); }); return a; };
function noiseTex(w, h, base, specks, seed = 3, rep) { return canvasTex(w, h, (c, W, H) => { const R = rng(seed); c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let i = 0; i < W * H / 40; i++) { const [col, a] = specks[(R() * specks.length) | 0]; c.fillStyle = `rgba(${col},${a * (0.4 + R() * 0.6)})`; c.fillRect(R() * W, R() * H, 1 + R() * 3, 1 + R() * 3); } }, rep); }

// ======================= f16 62.7–71.2: as long as two pickups, heavier than three =======================
/* part A (0–4.3): adult Patch beside two pickups parked nose to tail in the yard. Part B: a giant ranch livestock scale tips toward him */
const CUT16 = 4.15, ARM = 17, HANG = 6.9, PIV = 9.6, TILT = 0.14;
function scale16(s) {
  const steel = M('#7d8186', { roughness: 0.55, metalness: 0.5 }), rust = M('#8a5a3a', { roughness: 0.8, metalness: 0.2 }), deck = M('#9a958c', { roughness: 0.85, map: noiseTex(256, 256, '#9a958c', [['60,50,40', 0.35], ['200,190,170', 0.3], ['120,70,40', 0.3]], 5, [4, 2]) });
  const G = s.add(grp()); G.position.set(0, 0, 14);
  /* A-frame tower: two splayed legs each side, braces, a concrete pad */
  G.add(mesh(new THREE.BoxGeometry(6, 0.4, 5), M('#b3ada2'), 0, 0.2, 0));
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const l = G.add(mesh(new THREE.BoxGeometry(0.45, PIV + 0.6, 0.45), steel, sx * 1.4, PIV / 2, sz * 1.1)); l.rotation.z = -sx * 0.14; l.rotation.x = sz * 0.1; });
  for (let k = 0; k < 3; k++) { const y = 2 + k * 2.6; G.add(mesh(new THREE.BoxGeometry(2.8 - k * 0.6, 0.18, 0.18), rust, 0, y, 1.1 - k * 0.1)); G.add(mesh(new THREE.BoxGeometry(2.8 - k * 0.6, 0.18, 0.18), rust, 0, y, -1.1 + k * 0.1)); }
  const pivot = G.add(grp()); pivot.position.y = PIV; G.add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 2.6, 20), steel, 0, PIV, 0)).rotation.x = PI / 2;
  /* the beam: a riveted box girder, tapering to the ends */
  const beam = pivot.add(mesh(new THREE.BoxGeometry(ARM * 2 + 1, 0.9, 0.6), M('#c0392b', { roughness: 0.6, metalness: 0.3, map: noiseTex(512, 64, '#c0392b', [['90,30,20', 0.5], ['230,120,100', 0.25], ['60,40,30', 0.4]], 8) }), 0, 0, 0));
  for (let x = -ARM; x <= ARM; x += 1.7) pivot.add(mesh(new THREE.BoxGeometry(0.08, 0.95, 0.66), M('#8e2a20'), x, 0, 0));
  pivot.add(mesh(new THREE.ConeGeometry(0.35, 1.1, 4), M('#222'), 0, 0.95, 0.4)); /* the needle */
  const dial = G.add(mesh(new THREE.CircleGeometry(1.1, 40), new THREE.MeshStandardMaterial({ roughness: 0.6, map: canvasTex(256, 256, (c, W) => { c.fillStyle = '#f1ead8'; c.fillRect(0, 0, W, W); c.strokeStyle = '#222'; c.lineWidth = 6; c.beginPath(); c.arc(128, 128, 118, 0, 7); c.stroke(); c.lineWidth = 3; for (let k = -6; k <= 6; k++) { const a = -PI / 2 + k * 0.2; c.beginPath(); c.moveTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); c.lineTo(128 + Math.cos(a) * 116, 128 + Math.sin(a) * 116); c.stroke(); } }) }), 0, PIV - 1.6, 1.4));
  const hand = G.add(mesh(new THREE.BoxGeometry(0.06, 0.9, 0.02), M('#c0392b'), 0, PIV - 1.6, 1.43)); hand.geometry.translate(0, 0.4, 0);
  /* two hanging pans: deck, rails, side posts up to a crossbar hung from the beam end */
  const pan = (w, d) => { const p = G.add(grp());
    p.add(mesh(new THREE.BoxGeometry(w, 0.5, d), deck, 0, -0.25, 0)); p.add(mesh(new THREE.BoxGeometry(w + 0.3, 0.18, d + 0.3), steel, 0, -0.55, 0));
    [-1, 1].forEach(sz => { p.add(mesh(new THREE.BoxGeometry(0.3, HANG, 0.3), steel, 0, HANG / 2, sz * (d / 2 + 0.15)));
      p.add(mesh(new THREE.BoxGeometry(w, 0.12, 0.12), steel, 0, 1.0, sz * (d / 2 + 0.1)));
      for (let x = -w / 2; x <= w / 2 + 0.01; x += w / 6) p.add(mesh(new THREE.BoxGeometry(0.1, 1.0, 0.1), steel, x, 0.5, sz * (d / 2 + 0.1))); });
    p.add(mesh(new THREE.BoxGeometry(0.35, 0.35, d + 0.9), steel, 0, HANG, 0)); return p; };
  const L = pan(15, 6.4), Rp = pan(7.2, 6.4);
  const p = L.add(hybrid({ age: 'adult' })); p.rotation.y = PI / 2; p.position.x = 0.4;
  /* three pickups stacked on their pan, side-on to the camera */
  const trucks = [0, 1, 2].map(j => { const k = Rp.add(cleanPickup()); k.updateMatrixWorld(true); const h = new THREE.Box3().setFromObject(k, true).max.y; k.position.set(0.1 * (j % 2 ? 1 : -1), j * h * 0.97, 0); k.rotation.y = PI / 2 + (j - 1) * 0.04; return k; });
  return { G, pivot, L, R: Rp, p, hand };
}
shot('f16', {
  init(T) {
    const s = world(T, 'day');
    s.a = s.add(grp());
    s.p = s.a.add(hybrid({ age: 'adult' })); s.p.position.set(0, 0, -2.2); s.p.rotation.y = PI / 2;
    s.t = [-2.95, 2.95].map(x => { const k = s.a.add(cleanPickup()); k.position.set(x, 0, 4); k.rotation.y = PI / 2; return k; });
    s.b = scale16(s); s.b.G.visible = false;
    return s;
  },
  draw(s, t, i) {
    sway(i.globalT); const B = t >= CUT16; s.a.visible = !B; s.b.G.visible = B;
    if (!B) { s.p.pose(t + 0.5, 'loopIdle_'); cam(s, t, { dur: CUT16 }, [3, 2.6, 30], [0, 2.4, 0], { push: 0.1, side: 3, fov: 38 }); return; }
    const u = t - CUT16, k = ease.inOut(prog(u, 0.35, 1.3)), bounce = Math.sin(prog(u, 1.3, 2.3) * PI * 2) * 0.12 * (1 - prog(u, 1.3, 2.3)), th = TILT * (k + bounce);
    const { pivot, L, R, p, hand } = s.b; pivot.rotation.z = th; hand.rotation.z = -th * 4;
    L.position.set(-ARM * Math.cos(th), PIV - ARM * Math.sin(th) - HANG, 0); R.position.set(ARM * Math.cos(th), PIV + ARM * Math.sin(th) - HANG, 0);
    p.pose(u + 1, 'loopIdle_');
    cam(s, u, { dur: i.dur - CUT16 }, [3, 6, 52], [0, 5.5, 14], { push: 0.1, side: 4, fov: 40 });
  },
  overlay(g, t, i, s) {
    if (t < CUT16) {
      const k = fade(t, 1.0, CUT16 - 0.1, 0.4); if (k > 0) { /* matching length brackets: Patch nose-to-tail above, the two trucks below */
        const br = (y3, z, yo, col) => { const [x0, y0] = scr(s, -6, y3, z), [x1] = scr(s, 6, y3, z), y = y0 + yo, w = (x1 - x0) * ease.out(prog(t, 1.0, 1.8));
          g.save(); g.globalAlpha *= k; g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y - 14); g.lineTo(x0, y); g.lineTo(x0 + w, y); if (w >= x1 - x0 - 1) g.lineTo(x1, y - 14); g.stroke(); g.restore(); };
        br(5.6, -2.2, 0, '#ffffff'); br(0.0, 4, 22, ORANGE);
      }
      power(g, t, '', 'AS LONG AS 2 PICKUPS', { at: 1.6, out: CUT16 - 0.35, y: 150, bigSize: 70 });
    } else power(g, t - CUT16, '', 'HEAVIER THAN 3 PICKUPS', { at: 0.4, y: 150, bigSize: 70 });
  },
});

// ======================= f17 71.2–75.7: today, the size of the side mirror =======================
// pickup(5.8) with no brand showing: the fender "F-150" lettering covered, door badges in body paint, grille/tailgate emblems dark.
// Built at the origin (the offsets below are measured there); position/rotate it afterwards.
export function cleanPickup() {
  const tr = pickup(5.8); tr.updateMatrixWorld(true);
    /* no brands: paint the door "F-150" badges with the body paint and the grille/tailgate emblems dark (decals = small textured meshes) */
  { let body = null, bv = 0; const ms = meshes(tr), bx = o => new THREE.Box3().setFromObject(o);
    ms.forEach(o => { const v = bx(o).getSize(V()); if (v.x * v.y * v.z > bv) { bv = v.x * v.y * v.z; body = o; } });
    [-1, 1].forEach(sd => { const pt = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.15, 0.6), [].concat(body.material)[0]); pt.position.set(sd * 0.905, 1.095, 1.62); pt.updateMatrixWorld(); tr.attach(pt); }); /* body-colour patch over the fender lettering */
    ms.forEach(o => { const b = bx(o), sz = b.getSize(V()), c = b.getCenter(V()); if (Math.max(sz.x, sz.y, sz.z) > 0.35) return; /* raised chrome lettering on the front fenders, the emblems front and back */
      if (Math.abs(c.x) > 0.85 && c.y > 1.04 && c.y < 1.15 && Math.abs(c.z) > 1.45 && Math.abs(c.z) < 2.2) o.material = [].concat(body.material)[0];
      else if (Math.abs(c.x) < 0.4 && Math.abs(c.z) > 2.5 && c.y > 0.75 && c.y < 1.25 && o.material.color && o.material.color.getHSL({}).l > 0.3) o.material = new THREE.MeshStandardMaterial({ color: '#2e3033', roughness: 0.5, metalness: 0.4 }); });
    ms.forEach(o => { if (![].concat(o.material).some(m => m.map)) return; const b = bx(o), sz = b.getSize(V());
      if (Math.max(sz.x, sz.y, sz.z) > 0.6) return; const side = Math.min(Math.abs(b.min.x), Math.abs(b.max.x)) > 0.84 && b.max.y < 1.15 && b.min.z > -2.37 && b.max.z < 2.37;
      const mid = Math.abs(b.min.x + b.max.x) / 2 < 0.4; if (!side && !mid) return;
      o.material = side ? [].concat(body.material)[0] : new THREE.MeshStandardMaterial({ color: '#2e3033', roughness: 0.5, metalness: 0.4 }); }); }
  return tr;
}
shot('f17', {
  init(T) {
    const s = world(T, 'day'), tr = s.add(cleanPickup()); tr.updateMatrixWorld(true);
    /* the driver-side mirror tip = the widest point at door height; the hatchling stands on the hood just ahead of it */
    const v = V(); let best = null;
    meshes(tr).forEach(o => { const p = o.geometry.attributes.position; if (!p || o.isSkinnedMesh) return; for (let k = 0; k < p.count; k += 3) { const l = v.fromBufferAttribute(p, k).applyMatrix4(o.matrixWorld); if (l.y > 1.0 && l.y < 1.7 && (!best || l.x > best.x)) best = l.clone(); } });
    tr.position.set(2, 0, 2); tr.rotation.y = 0.35; tr.updateMatrixWorld(true);
    s.tr = tr.position; const TM = new THREE.Matrix4().compose(tr.position, tr.quaternion, V(1, 1, 1)); s.mir = best.clone().applyMatrix4(TM);
    const spot = V(best.x - 0.55, 4, best.z + 0.45).applyMatrix4(TM), ray = new THREE.Raycaster(spot, V(0, -1, 0)), hit = ray.intersectObject(tr, true)[0];
    s.h = s.add(hybrid({ age: 'hatchling' })); s.h.position.set(spot.x, hit ? hit.point.y : 1.2, spot.z); s.h.rotation.y = tr.rotation.y + PI / 2 - 0.5;
    return s;
  },
  draw(s, t, i) {
    sway(i.globalT); s.h.pose(t + 0.3, 'loopIdle_');
    const m = s.mir, h = s.h.position, mid = V((m.x + h.x) / 2, (m.y + h.y + 0.15) / 2, (m.z + h.z) / 2), away = V(h.x - m.x, 0, h.z - m.z).normalize(), out = V(m.x - s.tr.x, 0, m.z - s.tr.z).normalize(), dir = away.multiplyScalar(0.8).add(out).normalize(); /* from beside and ahead of the hatchling, so the mirror sits behind it */
    cam(s, t, i, [mid.x + dir.x * 1.5, 1.0, mid.z + dir.z * 1.5], [mid.x, mid.y + 0.12, mid.z], { push: 0.18, side: 0.25, fov: 38 });
  },
  overlay(g, t, i, s) { power(g, t, 'TODAY', 'SIDE-MIRROR SIZE', { at: 0.6, y: 170, bigSize: 74 }); },
});

// ======================= the lab (shared by f18 and f21): low concrete research building, back door on +z =======================
const LAB = [12, 64];
function lab(look) {
  const g = grp(), night = look === 'night', R = rng(9);
  const conc = noiseTex(512, 256, '#b7b2a8', [['90,85,80', 0.35], ['230,225,215', 0.3], ['120,100,80', 0.25]], 4);
  const wall = new THREE.MeshStandardMaterial({ map: canvasTex(1024, 256, (c, W, H) => { c.drawImage(conc.image, 0, 0, W, H); c.strokeStyle = 'rgba(60,55,50,.35)'; c.lineWidth = 2; for (let x = 0; x < W; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    for (let k = 0; k < 40; k++) { const x = R() * W, gr = c.createLinearGradient(0, H * 0.1, 0, H); gr.addColorStop(0, 'rgba(70,60,50,.25)'); gr.addColorStop(1, 'rgba(70,60,50,0)'); c.fillStyle = gr; c.fillRect(x, H * 0.1, 3 + R() * 6, H * 0.9); } c.fillStyle = 'rgba(110,90,70,.35)'; c.fillRect(0, H * 0.86, W, H * 0.14); }), roughness: 0.95, color: night ? '#6c6f78' : '#ffffff' });
  const W = 24, H = 4.6, D = 12;
  g.add(mesh(new THREE.BoxGeometry(W, H, D), wall, 0, H / 2, 0));
  g.add(mesh(new THREE.BoxGeometry(W + 0.4, 0.35, D + 0.4), M('#7c7a76'), 0, H + 0.1, 0)); /* parapet */
  g.add(mesh(new THREE.BoxGeometry(9, 1.6, 6), wall, -6, H + 0.8, -1)); /* second volume */
  [[4, -2], [7, 2], [-9, 3], [1, 3.5]].forEach(([x, z], k) => { g.add(mesh(new THREE.BoxGeometry(1.6, 0.9, 1.2), M('#9aa0a6', { metalness: 0.4, roughness: 0.5 }), x, H + 0.6, z)); g.add(mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.2, 16), M('#55595e'), x, H + 1.15, z)); });
  const dish = g.add(mesh(new THREE.SphereGeometry(1.1, 24, 10, 0, PI * 2, 0, 0.9), M('#e8e8e4', { side: THREE.DoubleSide }), -8, H + 2.6, -1)); dish.rotation.x = -0.9;
  g.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.4, 8), M('#777'), -8, H + 1.9, -1));
  g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 6, 6), M('#888'), 10.5, H + 3, -4)); /* antenna mast */
  /* window strips, lit warm-white inside (cooler blue at night) */
  const win = new THREE.MeshBasicMaterial({ map: canvasTex(512, 64, (c, w, h) => { c.fillStyle = night ? '#9fc6e8' : '#cfe4f0'; c.fillRect(0, 0, w, h); c.fillStyle = '#2d3238'; for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 6, h); c.fillStyle = 'rgba(40,50,60,.35)'; for (let k = 0; k < 6; k++) c.fillRect(k * 90 + 20, h * 0.5, 30, h * 0.5); }), color: night ? new THREE.Color(1.6, 1.7, 1.9) : new THREE.Color(look === 'day' ? 0.55 : 1.4, look === 'day' ? 0.6 : 1.3, look === 'day' ? 0.65 : 1.0) });
  [-1, 1].forEach(sz => { const w = g.add(mesh(new THREE.PlaneGeometry(W - 4, 1.1), win, 0, 2.6, sz * (D / 2 + 0.02), false)); if (sz < 0) w.rotation.y = PI; });
  /* the back door on the south (+z) side at x = 6, with a lamp and a step */
  g.add(mesh(new THREE.BoxGeometry(1.3, 2.35, 0.1), M('#3a3f45'), 6, 1.18, D / 2 + 0.03));
  g.add(mesh(new THREE.BoxGeometry(2.2, 0.2, 1.4), M(night ? '#5a5652' : '#a29d94'), 6, 0.1, D / 2 + 0.7));
  const lamp = g.add(mesh(new THREE.BoxGeometry(0.4, 0.2, 0.25), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.0, 1.6) }), 6, 2.75, D / 2 + 0.15, false));
  if (look !== 'day') { const pl = new THREE.PointLight('#ffe2b0', night ? 14 : 8, 12, 1.6); pl.position.set(6, 2.6, D / 2 + 0.8); g.add(pl); }
  g.add(mesh(new THREE.BoxGeometry(3.2, 2.8, 0.1), M('#5d6166', { metalness: 0.4, roughness: 0.5 }), -6, 1.4, D / 2 + 0.03)); /* roll-up loading door */
  for (let k = 0; k < 9; k++) g.add(mesh(new THREE.BoxGeometry(3.2, 0.03, 0.12), M('#474b50'), -6, 0.2 + k * 0.3, D / 2 + 0.05));
  /* gravel pad, a white SUV, fence posts with wire, a few crates and a generator */
  const pad = g.add(mesh(new THREE.PlaneGeometry(36, 26), new THREE.MeshStandardMaterial({ map: noiseTex(512, 512, '#9b8f7c', [['70,60,50', 0.4], ['210,200,180', 0.35]], 6, [6, 4]), roughness: 1, color: night ? '#6a6a70' : '#ffffff', polygonOffset: true, polygonOffsetFactor: -2 }), 0, 0.02, 2, false)); pad.rotation.x = -PI / 2; pad.receiveShadow = true;
  const suv = g.add(grp()); suv.position.set(-11, 0, 9); suv.rotation.y = 0.3;
  suv.add(mesh(new THREE.BoxGeometry(1.9, 1.0, 4.6), M('#e9e9e6', { roughness: 0.4, metalness: 0.3 }), 0, 0.85, 0), mesh(new THREE.BoxGeometry(1.8, 0.75, 2.8), M('#e9e9e6', { roughness: 0.4, metalness: 0.3 }), 0, 1.7, -0.4), mesh(new THREE.BoxGeometry(1.82, 0.55, 2.6), M('#1d2328', { roughness: 0.15, metalness: 0.6 }), 0, 1.72, -0.4));
  [[-0.9, 1.4], [0.9, 1.4], [-0.9, -1.4], [0.9, -1.4]].forEach(([x, z]) => { const w = suv.add(mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 16), M('#1a1a1a'), x, 0.4, z)); w.rotation.z = PI / 2; });
  const post = M('#6f6a62', { metalness: 0.3 }), wire = new THREE.MeshBasicMaterial({ color: '#2a2a2a' });
  const fence = [[-18, -11], [18, -11], [18, 15], [-18, 15]]; for (let e = 0; e < 4; e++) { const [ax, az] = fence[e], [bx, bz] = fence[(e + 1) % 4], n = Math.round(Math.hypot(bx - ax, bz - az) / 3);
    for (let k = 0; k <= n; k++) { const x = lerp(ax, bx, k / n), z = lerp(az, bz, k / n); if (e === 2 && Math.abs(x - 6) < 4) continue; g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 2, 6), post, x, 1, z)); }
    [0.6, 1.2, 1.8].forEach(y => { const l = g.add(mesh(new THREE.BoxGeometry(Math.hypot(bx - ax, bz - az), 0.015, 0.015), wire, (ax + bx) / 2, y, (az + bz) / 2, false)); l.rotation.y = -Math.atan2(bz - az, bx - ax); }); }
  [[9, 7.2], [10.2, 7.6], [9.6, 8.6]].forEach(([x, z], k) => g.add(mesh(new THREE.BoxGeometry(0.9, 0.7, 0.9), M(['#7a5c3a', '#6e5236', '#85653f'][k], { map: noiseTex(64, 64, '#9a7a52', [['60,40,20', 0.5]], k) }), x, 0.35 + (k === 1 ? 0 : 0), z)));
  g.add(mesh(new THREE.BoxGeometry(1.6, 1.2, 1), M('#c9a227', { roughness: 0.6, metalness: 0.3 }), 13, 0.6, -3)); /* generator */
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

// ======================= f18 75.7–81.9: Montana map, pin on Hell Creek near Jordan, then the aerial with the lab =======================
/* approximate state border (lon, lat): straight north/east/south lines, the Yellowstone corner and the Bitterroot/Idaho line in the west */
const MT = [[-116.05, 49], [-104.05, 49], [-104.05, 45], [-111.05, 45], [-111.05, 44.5], [-111.4, 44.73], [-111.8, 44.55], [-112.3, 44.55], [-112.8, 44.38], [-113.0, 44.45], [-113.25, 44.8],
  [-113.45, 44.9], [-113.5, 45.1], [-113.8, 45.45], [-113.95, 45.7], [-114.3, 45.5], [-114.55, 45.6], [-114.4, 46.0], [-114.45, 46.65], [-114.65, 46.7], [-114.95, 46.95], [-115.3, 47.25], [-115.7, 47.45], [-115.7, 47.7], [-116.05, 47.98]];
const JORDAN = [-106.91, 47.32], HC = [-106.95, 47.62];
const MAP_END = 3.4, MAP_T = 2.2; /* map beats were designed for 3.4 s; the voice gives it 2.2 s */
function mapXY(lon, lat) { const k = 112; return [E.W / 2 + (lon + 110.05) * k * Math.cos(47 * PI / 180), E.H * 0.47 - (lat - 46.75) * k]; }
shot('f18', {
  init(T) {
    const s = world(T, 'dusk'); clearArea(s, LAB[0], LAB[1] + 3, 24, 22); away(s, LAB[0], LAB[1], 0.25);
    s.add(lab('dusk'));
    [[-26, -10, 2.4], [24, -16, 3], [-30, 20, 2], [28, 22, 1.6]].forEach(([x, z, r], k) => s.add(boulder(r, { seed: k + 3, look: 'dusk' })).position.set(x, 0, z));
    s.add(grassField([-40, -30, 40, 40], 3000, { seed: 12, look: 'dusk', avoid: (x, z) => Math.abs(x - LAB[0]) < 19 && Math.abs(z - LAB[1] - 2) < 14 }));
    return s;
  },
  draw(s, t, i) {
    sway(i.globalT); const u = clamp((t - MAP_T + 0.4) / (i.dur - MAP_T + 0.4)), k = ease.out(u);
    const P = s.at([lerp(60, 26, k), lerp(120, 30, k), lerp(90, 34, k)]), L = s.at([0, 0, 0]);
    const c = s.stage.camera; c.position.set(...P); c.lookAt(...L); c.fov = 40; c.updateProjectionMatrix();
  },
  overlay(g, t, i, s) {
    const t0 = t; t = t * MAP_END / MAP_T; /* map clock */
    if (t < MAP_END + 0.1) {
      const zk = ease.in(prog(t, MAP_END - 1.0, MAP_END)), a = 1 - prog(t, MAP_END - 0.35, MAP_END + 0.1), [px, py] = mapXY(...HC), sc = 1 + zk * 7;
      g.save(); g.globalAlpha *= a;
      const bg = g.createRadialGradient(E.W / 2, E.H / 2, 100, E.W / 2, E.H / 2, E.W * 0.7); bg.addColorStop(0, '#1d2833'); bg.addColorStop(1, '#0a0f15'); g.fillStyle = bg; g.fillRect(0, 0, E.W, E.H);
      g.translate(px, py); g.scale(sc, sc); g.translate(-px, -py);
      g.strokeStyle = 'rgba(140,170,200,.08)'; g.lineWidth = 1; for (let lat = 44; lat <= 50; lat += 1) { const [, y] = mapXY(-110, lat); g.beginPath(); g.moveTo(0, y); g.lineTo(E.W, y); g.stroke(); }
      for (let lon = -118; lon <= -102; lon += 2) { const [x] = mapXY(lon, 47); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, E.H); g.stroke(); }
      const draw = q => { g.beginPath(); MT.forEach(([lo, la], j) => { const [x, y] = mapXY(lo, la); j ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); };
      const dk = ease.inOut(prog(t, 0.1, 1.1));
      g.save(); draw(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 30; g.fillStyle = `rgba(168,140,98,${0.95 * dk})`; g.fill(); g.restore();
      g.save(); draw(); g.clip(); /* badlands texture in the east: soft banding */ g.globalAlpha *= 0.25 * dk; for (let k = 0; k < 30; k++) { g.fillStyle = k % 2 ? '#8a6a48' : '#c8a878'; const [x, y] = mapXY(-108 + (k % 6) * 0.6, 48.2 - (k / 6 | 0) * 0.5); g.beginPath(); g.ellipse(x, y, 60, 18, 0.2, 0, 7); g.fill(); } g.restore();
      draw(); g.lineJoin = 'round'; g.strokeStyle = '#f4efe6'; g.lineWidth = 4 / sc; g.setLineDash([3000]); g.lineDashOffset = 3000 * (1 - dk); g.stroke(); g.setLineDash([]);
      text(g, 'MONTANA', ...mapXY(-110.6, 47.0), { size: 70, font: 'Montserrat', weight: 600, spacing: 24, color: 'rgba(255,255,255,.85)', alpha: prog(t, 0.6, 1.2) * (1 - zk) });
      /* pin drops on Hell Creek, rings pulse; Jordan dot below it */
      const pk = ease.out(prog(t, 1.2, 1.6)), drop = (1 - pk) * 80, [jx, jy] = mapXY(...JORDAN);
      if (t > 1.2) { g.fillStyle = '#fff'; g.beginPath(); g.arc(jx, jy, 6 / Math.sqrt(sc), 0, 7); g.fill();
        text(g, 'JORDAN', jx + 16, jy + 22, { size: 26 / Math.sqrt(sc), font: 'Montserrat', weight: 600, spacing: 4, align: 'left', alpha: prog(t, 1.6, 2.0) * (1 - zk) });
        for (let r = 0; r < 2; r++) { const q = ((t - 1.6) * 0.8 + r * 0.5) % 1; if (t > 1.6) { g.strokeStyle = `rgba(227,38,43,${(1 - q) * 0.8})`; g.lineWidth = 3 / sc; g.beginPath(); g.arc(px, py, (10 + q * 50) / Math.sqrt(sc), 0, 7); g.stroke(); } }
        g.save(); g.translate(px, py - drop); g.scale(1 / Math.sqrt(sc), 1 / Math.sqrt(sc)); g.globalAlpha *= pk;
        g.fillStyle = '#e3262b'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-8, -18, -22, -26, -22, -42); g.arc(0, -42, 22, PI, 0); g.bezierCurveTo(22, -26, 8, -18, 0, 0); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -42, 8, 0, 7); g.fill(); g.restore();
        text(g, 'HELL CREEK', px + 34, py - 42, { size: 36 / Math.sqrt(sc), font: 'Montserrat', weight: 700, spacing: 6, align: 'left', alpha: prog(t, 1.7, 2.1) * (1 - zk), glow: 10, glowColor: 'rgba(0,0,0,.8)' }); }
      g.restore();
    }
    t = t0; if (t > MAP_T - 0.2) { /* the lab tag on the aerial */
      const k = fade(t, MAP_T + 0.25, 9); const P = s.at([0, 6, 0]), [x, y] = scr(s, ...P);
      if (k > 0) { g.save(); g.globalAlpha *= k; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 70, y - 90); g.lineTo(x + 170, y - 90); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.restore();
        text(g, 'THE LAB', x + 180, y - 90, { size: 34, font: 'Montserrat', weight: 600, spacing: 8, align: 'left', alpha: k, glow: 16, glowColor: 'rgba(0,0,0,.85)' }); }
      caption(g, t, 'HELL CREEK  ·  NEAR JORDAN', { a: MAP_T + 0.1, size: 40 });
    }
  },
});

// ======================= f19 81.9–89.5: the 1902 dig =======================
/* banded badlands slope rising to -z, fossil bones half dug out of it, picks, shovels, a canvas tent, a crate; sepia, flickering film */
const slopeH = (x, z) => { const r = Math.max(0, -z - 1.5); return r * 0.62 + r * r * 0.012 + Math.sin(x * 0.7 + 1) * 0.25 * Math.min(1, r * 0.4) - Math.max(0, 1 - Math.abs(x - 6.5) / 2.2) * Math.min(1.4, r * 0.3) /* a gully */; };
function bandTex2() { return canvasTex(64, 1024, (c, W, H) => { const R = rng(4); let y = 0; const cols = ['#c9b79c', '#9c8670', '#d8ccb6', '#7e6a58', '#b49a7a', '#e2d6c0', '#8f7e72', '#a8845c', '#5e5048'];
  while (y < H) { const h = 10 + R() * 50; c.fillStyle = cols[(R() * cols.length) | 0]; c.fillRect(0, y, W, h); y += h; }
  for (let k = 0; k < 2500; k++) { c.fillStyle = `rgba(${R() < 0.5 ? '40,30,20' : '250,240,220'},${0.1 + R() * 0.15})`; c.fillRect(R() * W, R() * H, 1 + R() * 2, 1); } }); }
function bones(boneMat, darkMat) {
  const g = grp();
  /* skull: cranium + long snout, orbit and fenestrae holes (dark insets), teeth along the upper jaw; lower jaw slightly apart */
  const sk = g.add(grp()); sk.position.set(-1.6, 0, 0.6); sk.rotation.set(0.15, 0.5, -0.1);
  const cr = sk.add(mesh(new THREE.SphereGeometry(0.5, 20, 14), boneMat, 0, 0.1, 0)); cr.scale.set(1.0, 0.85, 0.65);
  const sn = sk.add(mesh(new THREE.BoxGeometry(1.1, 0.42, 0.42, 6, 2, 2), boneMat, 0.75, 0.0, 0)); { const p = sn.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k) / 1.1 + 0.5; p.setY(k, p.getY(k) * (1 - 0.35 * x)); p.setZ(k, p.getZ(k) * (1 - 0.3 * x)); } sn.geometry.computeVertexNormals(); }
  [[0.05, 0.22, 0.31, 0.13], [0.5, 0.05, 0.22, 0.12], [0.9, 0.03, 0.2, 0.08]].forEach(([x, y, z, r]) => { const h = sk.add(mesh(new THREE.SphereGeometry(r, 12, 8), darkMat, x, y, z)); h.scale.set(1.3, 0.8, 0.35); });
  for (let k = 0; k < 9; k++) { const tt = sk.add(mesh(new THREE.ConeGeometry(0.035, 0.15 - k * 0.006, 6), M('#d8c8a0', { roughness: 0.6 }), 0.25 + k * 0.13, -0.24, 0.17 - k * 0.006)); tt.rotation.z = PI; }
  const jaw = sk.add(mesh(new THREE.BoxGeometry(1.5, 0.14, 0.12), boneMat, 0.55, -0.42, 0.05)); jaw.rotation.z = -0.12;
  /* vertebrae chain with neural spines, curving down into the slope */
  const curve = new THREE.CatmullRomCurve3([V(-0.8, 0.1, 0.3), V(0.3, 0.25, 0.0), V(1.6, 0.2, -0.3), V(2.9, -0.05, -0.4), V(4.0, -0.35, -0.2)]);
  for (let k = 0; k < 13; k++) { const u = k / 12, p = curve.getPointAt(u), tg = curve.getTangentAt(u), v = g.add(grp()); v.position.copy(p); v.lookAt(p.clone().add(tg));
    v.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.22, 10), boneMat, 0, 0, 0)).rotation.x = PI / 2; v.add(mesh(new THREE.BoxGeometry(0.06, 0.38, 0.12), boneMat, 0, 0.26, 0));
    if (k < 8) [-1, 1].forEach(sd => { const r = g.add(mesh(new THREE.TorusGeometry(0.75 - k * 0.04, 0.045, 6, 16, 1.7), boneMat, p.x, p.y - 0.05, p.z)); r.rotation.set(0, PI / 2, PI + sd * 0.3); r.position.z += sd * 0.15; }); }
  /* a femur lying across the slope, half in a white plaster jacket */
  const fm = g.add(grp()); fm.position.set(2.6, 0.05, 1.3); fm.rotation.set(0, -0.6, 0.12);
  fm.add(mesh(new THREE.CylinderGeometry(0.13, 0.16, 1.5, 12), boneMat, 0, 0, 0)).rotation.z = PI / 2;
  fm.add(mesh(new THREE.SphereGeometry(0.22, 12, 10), boneMat, -0.8, 0.03, 0), mesh(new THREE.SphereGeometry(0.2, 12, 10), boneMat, 0.8, 0, 0.05), mesh(new THREE.SphereGeometry(0.18, 12, 10), boneMat, 0.8, 0, -0.12));
  const jk = fm.add(mesh(new THREE.SphereGeometry(0.5, 14, 10), M('#e8e2d4', { roughness: 1, map: noiseTex(128, 64, '#e8e2d4', [['150,140,120', 0.4]], 3) }), 0.6, -0.05, 0)); jk.scale.set(1.1, 0.5, 0.7);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
function pick(wood, iron) { const g = grp(); g.add(mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.9, 8), wood, 0, 0.45, 0)); const h = g.add(mesh(new THREE.TorusGeometry(0.32, 0.03, 6, 16, 1.6), iron, 0, 0.88, 0)); h.rotation.z = PI / 2 - 0.8; h.position.x = 0.0; return g; }
function shovel(wood, iron) { const g = grp(); g.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 8), wood, 0, 0.55, 0)); const b = g.add(mesh(new THREE.BoxGeometry(0.26, 0.32, 0.03), iron, 0, -0.12, 0)); g.add(mesh(new THREE.BoxGeometry(0.16, 0.04, 0.04), wood, 0, 1.12, 0)); return g; }
shot('f19', {
  init(T) {
    const s = world(T, 'day'); away(s, -60, -8, 2.2);
    const sg = new THREE.PlaneGeometry(40, 26, 100, 70); sg.rotateX(-PI / 2); sg.translate(0, 0, -11); const p = sg.attributes.position, uv = sg.attributes.uv;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), y = slopeH(x, z); p.setY(k, y); uv.setXY(k, x / 40, y / 12 + Math.sin(x * 0.15) * 0.01); }
    sg.computeVertexNormals(); const bt = bandTex2();
    const slope = s.add(mesh(sg, new THREE.MeshStandardMaterial({ map: bt, bumpMap: bt, bumpScale: 2, roughness: 1, flatShading: true }), 0, 0, 0, false)); slope.receiveShadow = true; slope.castShadow = true;
    /* the dig face: a cut terrace in the slope with loose spoil */
    const boneMat = M('#c4a07a', { roughness: 0.75, map: noiseTex(128, 128, '#c4a07a', [['70,50,30', 0.5], ['230,210,180', 0.4]], 11) }), darkMat = M('#3a2a1e');
    const b = s.add(bones(boneMat, darkMat)); b.position.set(-0.5, slopeH(0, -3.0) - 0.08, -3.0); b.rotation.x = 0.5; b.rotation.y = 0.15; b.scale.setScalar(1.35);
    const spoil = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), M('#a89276', { flatShading: true }), 140), Mx = new THREE.Matrix4(), q = new THREE.Quaternion(), R = rng(5), col = new THREE.Color();
    for (let k = 0; k < 140; k++) { const x = (R() < 0.5 ? -1 : 1) * (3 + R() * 4), z = -1.5 + R() * 2.5, r = 0.03 + R() ** 3 * 0.2; q.setFromEuler(new THREE.Euler(R() * 3, R() * 3, 0)); spoil.setMatrixAt(k, Mx.compose(V(x, slopeH(x, z) + r * 0.2, z), q, V(r, r * 0.6, r))); spoil.setColorAt(k, col.set(['#b9a68c', '#8c7a66', '#d6c6ae', '#6e6256'][k % 4])); }
    spoil.castShadow = spoil.receiveShadow = true; s.add(spoil);
    const wood = M('#6b4a2c', { map: noiseTex(64, 256, '#6b4a2c', [['40,26,14', 0.6], ['140,100,60', 0.3]], 2) }), iron = M('#3c3a38', { metalness: 0.6, roughness: 0.5 });
    const pk = s.add(pick(wood, iron)); pk.position.set(2.2, slopeH(2.2, -1.2), -1.2); pk.rotation.set(-0.55, 0.4, 0.2);
    const sh = s.add(shovel(wood, iron)); sh.position.set(-3.4, 0.1, 0.4); sh.rotation.set(0.25, -0.3, 0.35);
    const pk2 = s.add(pick(wood, iron)); pk2.position.set(-2.0, 0.05, 1.8); pk2.rotation.set(PI / 2 - 0.05, 0.9, 0);
    /* crate, burlap sacks, a felt hat on the crate, a lantern */
    const crate = s.add(mesh(new THREE.BoxGeometry(0.9, 0.6, 0.6), wood, 3.6, 0.3, 1.6)); crate.rotation.y = 0.4;
    const hat = s.add(grp()); hat.position.set(3.6, 0.6, 1.6); hat.add(mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.03, 20), M('#5a4632'), 0, 0.015, 0), mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.16, 16), M('#4e3c2a'), 0, 0.1, 0));
    [[4.4, 0.8], [4.0, 0.4]].forEach(([x, z], k) => { const sk = s.add(mesh(new THREE.SphereGeometry(0.3, 12, 8), M('#a08a62', { map: noiseTex(64, 64, '#a08a62', [['80,60,40', 0.5]], k + 7) }), x, 0.2, z)); sk.scale.set(1, 0.75, 0.9); });
    const ln = s.add(grp()); ln.position.set(-3.8, 0, 1.4); ln.add(mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.22, 10), new THREE.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ff9a40', emissiveIntensity: 0.6, transparent: true, opacity: 0.85 }), 0, 0.15, 0), mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 10), iron, 0, 0.02, 0), mesh(new THREE.ConeGeometry(0.1, 0.1, 10), iron, 0, 0.3, 0));
    /* canvas wall tent on the flat, guy ropes */
    const tent = s.add(grp()); tent.position.set(-8, 0, 3); tent.rotation.y = 0.5;
    const canvas = M('#e6dcc4', { side: THREE.DoubleSide, map: noiseTex(128, 128, '#e6dcc4', [['120,100,70', 0.35], ['255,250,240', 0.3]], 9) });
    const roof = new THREE.BufferGeometry(); roof.setAttribute('position', new THREE.Float32BufferAttribute([-1.5, 1.2, -1.8, 0, 2.4, -1.8, 1.5, 1.2, -1.8, -1.5, 1.2, 1.8, 0, 2.4, 1.8, 1.5, 1.2, 1.8], 3)); roof.setIndex([0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4]); roof.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0.5, 1, 1, 0, 0, 0, 0.5, 1, 1, 0], 2)); roof.computeVertexNormals();
    tent.add(mesh(roof, canvas, 0, 0, 0)); [-1, 1].forEach(sx => { tent.add(mesh(new THREE.PlaneGeometry(3.6, 1.2), canvas, sx * 1.5, 0.6, 0)).rotation.y = PI / 2; });
    const gable = new THREE.BufferGeometry(); gable.setAttribute('position', new THREE.Float32BufferAttribute([-1.5, 0, 0, 1.5, 0, 0, 1.5, 1.2, 0, -1.5, 1.2, 0, 0, 2.4, 0], 3)); gable.setIndex([0, 1, 2, 0, 2, 3, 3, 2, 4]); gable.computeVertexNormals();
    tent.add(mesh(gable, canvas, 0, 0, -1.8)); const fl = tent.add(mesh(gable.clone(), canvas, -0.4, 0, 1.8)); fl.scale.x = 0.6; /* half-open front */
    tent.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.5, 6), wood, 0, 1.25, 1.85), mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.5, 6), wood, 0, 1.25, -1.85));
    [[-1, 1.85], [1, 1.85], [-1, -1.85], [1, -1.85]].forEach(([sx, z]) => { const r = tent.add(mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.9, 4), M('#d8cfb8'), sx * 2.2, 0.75, z)); r.rotation.z = sx * 0.95; });
    tent.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    s.add(grassField([-16, 2, 16, 12], 1500, { seed: 3, look: 'day', tall: 0.8, flowers: false }));
    [[-6, -1], [7, 3], [9, -0.5], [-12, 0]].forEach(([x, z], k) => s.add(sage(0.7 + k * 0.15, { seed: k + 2, look: 'day' })).position.set(x, slopeH(x, z), z));
    return s;
  },
  draw(s, t, i) { sway(i.globalT); cam(s, t, i, s.at([3.4, 3.6, 4.4]), s.at([-0.3, 1.2, -2.6]), { push: 0.22, side: 2.2, fov: 40 }); },
  overlay(g, t) {
    g.save(); g.globalCompositeOperation = 'color'; g.fillStyle = 'rgba(150,110,60,.72)'; g.fillRect(0, 0, E.W, E.H); g.restore(); /* sepia */
    const fl = 0.04 + 0.04 * Math.sin(t * 37) * Math.sin(t * 13); g.fillStyle = `rgba(255,240,210,${fl})`; g.fillRect(0, 0, E.W, E.H);
    const v = g.createRadialGradient(E.W / 2, E.H / 2, E.H * 0.35, E.W / 2, E.H / 2, E.W * 0.65); v.addColorStop(0, 'rgba(30,20,10,0)'); v.addColorStop(1, 'rgba(30,20,10,.75)'); g.fillStyle = v; g.fillRect(0, 0, E.W, E.H);
    g.strokeStyle = 'rgba(40,30,20,.25)'; g.lineWidth = 2; const sx = (Math.floor(t * 6) * 397) % E.W; g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx + 8, E.H); g.stroke(); /* film scratch */
    power(g, t, '', '1902 · FIRST T. REX BONES FOUND', { at: 0.6, y: 130, bigSize: 58 });
  },
});

// ======================= f20 89.5–93.6: 3:10 at night, the back door ajar, the hatchling noses it open =======================
function clockTex() { return canvasTex(256, 256, (c) => { c.fillStyle = '#f4f1ea'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.lineWidth = 12; c.strokeStyle = '#222'; c.stroke();
  for (let k = 0; k < 60; k++) { const a = k / 60 * PI * 2, r0 = k % 5 ? 104 : 92; c.lineWidth = k % 5 ? 2 : 6; c.beginPath(); c.moveTo(128 + Math.sin(a) * r0, 128 - Math.cos(a) * r0); c.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112); c.stroke(); }
  c.fillStyle = '#222'; c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let h = 1; h <= 12; h++) { const a = h / 12 * PI * 2; c.fillText(String(h), 128 + Math.sin(a) * 74, 128 - Math.cos(a) * 74); }
  const hand = (a, l, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); c.stroke(); };
  hand((3 + 10 / 60) / 12 * PI * 2, 58, 10, '#111'); hand(10 / 60 * PI * 2, 92, 6, '#111'); c.fillStyle = '#c0392b'; c.beginPath(); c.arc(128, 128, 8, 0, 7); c.fill(); }); }
shot('f20', {
  init(T) {
    const st = T.stage({ sky: '#05070b', fog: [3, 14], fogColor: '#05070b', keyColor: '#9fb8ff', keyIntensity: 0.35, keyPos: [1, 3, 5], ambient: 0.12, ambientSky: '#30405a', shadowSize: 4, bloom: 0.5 });
    const s = { stage: st, add: st.add }; realize(st, 'studio'); st.scene.environmentIntensity = 0.08;
    const block = new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#9a9a94'; c.fillRect(0, 0, W, H); const R = rng(2); for (let k = 0; k < 4000; k++) { c.fillStyle = `rgba(${R() < 0.5 ? '60,60,58' : '200,200,190'},.2)`; c.fillRect(R() * W, R() * H, 2, 2); }
      c.strokeStyle = 'rgba(60,60,55,.8)'; c.lineWidth = 4; for (let y = 0; y <= H; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (y / 64) % 2 ? 0 : 64; x <= W; x += 128) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 64); c.stroke(); } } }, [3, 2]) });
    const floor = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.1, map: noiseTex(512, 512, '#5c5e60', [['30,30,32', 0.4], ['140,140,140', 0.25]], 3, [3, 3]) });
    /* corridor along -z toward the back wall (z = 0) with the door; we look down it */
    const f = s.add(mesh(new THREE.PlaneGeometry(4, 12), floor, 0, 0, -6, false)); f.rotation.x = -PI / 2; f.receiveShadow = true;
    [-1.4, 1.4].forEach(x => { const w = s.add(mesh(new THREE.PlaneGeometry(12, 3), block, x, 1.5, -6)); w.rotation.y = -Math.sign(x) * PI / 2; });
    s.add(mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshStandardMaterial({ color: '#2c2f33', roughness: 0.9 }), 0, 1.5, -12));
    s.add(mesh(new THREE.BoxGeometry(2.8, 0.1, 12), M('#3a3c40'), 0, 3.0, -6));
    /* back wall with the door opening (0.9 x 2.1) */
    [[-0.95, 1.5, 0.9, 3], [0.95, 1.5, 0.9, 3], [0, 2.55, 1.0, 0.9]].forEach(([x, y, w, h]) => s.add(mesh(new THREE.BoxGeometry(w, h, 0.2), block, x, y, 0.1)));
    const steel = M('#4a5058', { metalness: 0.5, roughness: 0.45 });
    s.add(mesh(new THREE.BoxGeometry(0.06, 2.12, 0.22), steel, -0.48, 1.06, 0.1), mesh(new THREE.BoxGeometry(0.06, 2.12, 0.22), steel, 0.48, 1.06, 0.1), mesh(new THREE.BoxGeometry(1.0, 0.06, 0.22), steel, 0, 2.12, 0.1));
    s.door = s.add(grp()); s.door.position.set(-0.45, 0, 0.2); /* hinge on the left, opens outward (+z) */
    s.door.add(mesh(new THREE.BoxGeometry(0.9, 2.08, 0.05), M('#5a6470', { metalness: 0.45, roughness: 0.5, map: noiseTex(128, 256, '#5a6470', [['30,35,40', 0.4], ['150,160,170', 0.2]], 4) }), 0.45, 1.04, 0));
    s.door.add(mesh(new THREE.BoxGeometry(0.7, 0.05, 0.06), M('#c8ccd0', { metalness: 0.8, roughness: 0.3 }), 0.47, 1.0, -0.06)); /* push bar */
    /* outside: moonlit blue night through the gap */
    const out = s.add(mesh(new THREE.PlaneGeometry(8, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.18, 0.3, 0.55), fog: false }), 0, 1.5, 3.5, false));
    const moon = new THREE.SpotLight('#9fc0ff', 18, 8, 0.6, 0.6, 1.2); moon.position.set(0.6, 2.2, 3); moon.target.position.set(-0.2, 0, -2.5); s.add(moon, moon.target);
    s.add(mesh(new THREE.PlaneGeometry(6, 0.02), new THREE.MeshBasicMaterial({ color: '#203050' }), 0, 0, 3, false));
    /* clock above the door, EXIT sign, extinguisher, pipes, a mop bucket, a trash can */
    s.clock = s.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 40), [M('#222'), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.4, emissive: '#ffffff', emissiveIntensity: 0.12, emissiveMap: clockTex() }), M('#222')], 0.95, 2.45, -0.03));
    s.clock.rotation.x = -PI / 2;
    const exitT = canvasTex(256, 96, (c, W, H) => { c.fillStyle = '#0a2a12'; c.fillRect(0, 0, W, H); c.fillStyle = '#4dff7a'; c.font = 'bold 64px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EXIT', W / 2, H / 2 + 2); });
    s.add(mesh(new THREE.BoxGeometry(0.45, 0.17, 0.08), [M('#ddd'), M('#ddd'), M('#ddd'), M('#ddd'), new THREE.MeshBasicMaterial({ map: exitT, color: new THREE.Color(1.6, 1.6, 1.6) }), M('#ddd')], 0, 2.32, -0.05));
    const gl = new THREE.PointLight('#40ff70', 0.5, 2.5, 1.5); gl.position.set(0, 2.2, -0.3); s.add(gl);
    s.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.5, 14), M('#c0281e', { roughness: 0.4 }), -1.25, 0.65, -1.4), mesh(new THREE.BoxGeometry(0.2, 0.04, 0.04), M('#222'), -1.25, 0.95, -1.4));
    [[2.75, -0.1], [2.85, 0.1]].forEach(([y, x]) => s.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 12, 10), M('#7a7f86', { metalness: 0.5, roughness: 0.4 }), 1.2 + x, y, -6)).rotation.x = PI / 2);
    s.add(mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.32, 18), M('#d8b41e', { roughness: 0.5 }), 1.1, 0.16, -2.0), mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.3, 6), M('#8a6a40'), 1.08, 0.7, -2.0));
    s.add(mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.6, 18), M('#3d4a3a'), -1.15, 0.3, -3.2));
    const lamp = s.add(mesh(new THREE.BoxGeometry(0.3, 0.04, 1.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 0.25, 0.22) }), 0, 2.94, -4.5)); /* lights off */
    s.h = s.add(hybrid({ age: 'hatchling' })); s.h.rotation.y = 0.05;
    s.fill = new THREE.PointLight('#c8d8ff', 1.2, 2.5, 1.5); s.add(s.fill);
    return s;
  },
  draw(s, t, i) {
    const z = -1.6 + 0.21 * Math.min(t, 3.6); s.h.position.set(0.22, 0, z); s.h.pose(t, 'loopWalk'); s.fill.position.set(0.5, 0.6, z - 0.6);
    s.door.rotation.y = -(0.16 + 0.85 * ease.inOut(prog(t, 2.9, 4.1)));
    const c = s.stage.camera, k = ease.inOut(prog(t, 0.9, 2.5)), P = V(lerp(0.4, 0.55, k), lerp(1.5, 0.42, k), lerp(-3.2, -2.9, k) + 0.1 * t), L = V(lerp(0.85, 0.15, k), lerp(2.35, 0.45, k), lerp(0, 0, k));
    c.position.copy(P); c.lookAt(L); c.fov = lerp(30, 44, k); c.updateProjectionMatrix();
  },
  overlay(g, t) { power(g, t, '', '3:10 AM', { at: 1.8, out: 3.4, y: 170, bigSize: 72 }); },
});

// ======================= night sky helpers (f21) =======================
function stars(n = 2500, seed = 4) { const R = rng(seed), pos = [], col = [];
  for (let k = 0; k < n; k++) { let x, y, z; if (k < n * 0.45) { const a = R() * PI * 2, w = (R() - 0.5) * 0.25; x = Math.cos(a); z = Math.sin(a) * 0.5; y = 0.75 * Math.abs(Math.sin(a)) + w; } else { x = R() * 2 - 1; y = R(); z = R() * 2 - 1; } /* a milky band + the rest */
    const v = V(x, y, z).normalize().multiplyScalar(420); if (v.y < 4) continue; pos.push(v.x, v.y, v.z); const b = 0.4 + R() * 0.9, w2 = R(); col.push(b * (w2 < 0.2 ? 1 : 0.85), b * 0.9, b * (w2 > 0.7 ? 1.1 : 0.95)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, depthWrite: false })); }

// ======================= f21 93.6–99.0: out into the moonlit badlands, following the cool air =======================
shot('f21', {
  init(T) {
    const s = world(T, 'night'); clearArea(s, LAB[0] + 3, LAB[1] + 8, 24, 26); away(s, LAB[0], LAB[1], 0.25);
    s.stage.add(stars()); s.stage.scene.fog.near = 60; s.stage.scene.fog.far = 420;
    const moon = s.stage.add(mesh(new THREE.SphereGeometry(7, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.4, 2.2), fog: false }), 0, 0, 0, false)); moon.position.set(...s.at([-120, 110, 330]));
    s.add(lab('night'));
    /* the back door stands open: a warm slab of light on the gravel */
    const dr = s.add(mesh(new THREE.BoxGeometry(0.9, 2.08, 0.05), M('#3a4048'), 6.72, 1.04, 6.5)); dr.rotation.y = PI / 2;
    const glow = s.add(mesh(new THREE.PlaneGeometry(1.4, 3.2), new THREE.MeshBasicMaterial({ map: canvasTex(64, 128, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,220,160,.55)'); gr.addColorStop(1, 'rgba(255,220,160,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 6, 0.04, 7.7, false)); glow.rotation.x = -PI / 2;
    s.add(mesh(new THREE.PlaneGeometry(0.85, 2.05), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.1, 0.8) }), 6, 1.03, 6.07, false));
    [[-6, 24, 2.2], [9, 30, 1.6], [16, 20, 2.8], [-2, 36, 1.2]].forEach(([x, z, r], k) => s.add(boulder(r, { seed: k + 5, look: 'night' })).position.set(x, 0, z));
    [[-4, 15, 0.9], [11, 13, 1.1], [3, 26, 0.8], [14, 28, 1.3], [-9, 18, 1]].forEach(([x, z, r], k) => s.add(sage(r, { seed: k + 9, look: 'night' })).position.set(x, 0, z));
    s.add(grassField([-20, 9, 30, 50], 2500, { seed: 21, look: 'night', tall: 0.9, avoid: (x, z) => Math.abs(x - 5.5) < 2.5 && z < 16 }));
    s.key = new THREE.PointLight('#9fb6ff', 6, 5, 1.5); s.add(s.key);
    s.h = s.add(hybrid({ age: 'hatchling' })); s.h.rotation.y = 0.1;
    return s;
  },
  draw(s, t, i) {
    sway(i.globalT); const d = 0.21 * t; s.h.position.set(6 + d * Math.sin(0.1), 0, 7.7 + d * Math.cos(0.1)); s.h.pose(t, 'loopWalk'); s.key.position.set(s.h.position.x - 0.6, 0.8, s.h.position.z + 1.5);
    /* from the doorway, looking out: the hatchling walks away from the light into the dark under the stars */
    /* close low behind the hatchling, then a slow pull back and rise: it shrinks under the stars and moon ahead */
    const k = ease.inOut(prog(t, 0.4, i.dur)), h = s.h.position; /* local to G */ const c = s.stage.camera;
    c.position.set(...s.at([h.x + lerp(0.45, -0.35, k), lerp(0.14, 0.6, k), h.z - lerp(0.55, 1.45, k)])); c.lookAt(...s.at([h.x - 0.1, lerp(0.2, 0.75, k), h.z + 2.2])); c.fov = 50; c.updateProjectionMatrix();
  },
});

// ======================= f22 99.0–102.4: sunrise, three coyotes on the ridge: sniff, then stalk =======================
const CY = 0.23; /* coyote Walking ground speed at length 1.2 m (measured from the planted paws) */
const RIDGE = { w: 16, h: 1.1, d: 4.4, z: -5.6 };
function dawnSet(T) {
  const s = world(T, 'dawn'); away(s, -46, -4, 0.15);
  const r = s.add(ledge(RIDGE.w, RIDGE.h, RIDGE.d, { seed: 4, look: 'dawn' })); r.position.set(0, 0, RIDGE.z);
  [[-8.5, -8.6, 1.4], [8.2, -9.6, 1.8], [-5, -6.2, 0.6], [5.5, -6.3, 0.5], [2.2, -1.2, 0.35], [-2.4, 0.8, 0.3]].forEach(([x, z, sz], k) => s.add(boulder(sz, { seed: k + 11, look: 'dawn' })).position.set(x, 0, z));
  s.add(grassField([-14, -7, 14, 5], 3500, { seed: 31, look: 'dawn', tall: 0.7, avoid: (x, z) => Math.hypot(x - 0.6, z - 1.8) < 2.2 }));
  [[-3.5, -2.5, 0.6], [3.6, -4, 0.8], [-6.5, -4.5, 0.9], [6.4, 1.5, 0.7]].forEach(([x, z, sz], k) => s.add(sage(sz, { seed: k + 20, look: 'dawn' })).position.set(x, 0, z));
  s.add(juniper(3.2, { seed: 7, look: 'dawn' })).position.set(-9, RIDGE.h, RIDGE.z - 1.2);
  s.dogs = [[-2.3, -0.3, 0.0], [0.2, 0.4, 0.6], [2.2, -0.5, 1.3]].map(([x, dz, ph], j) => { const c = s.add(coyote()); c.x0 = x; c.z0 = RIDGE.z + 1.1 + dz; c.ph = ph; c.yaw = -x * 0.05; return c; });
  s.h = s.add(hybrid({ age: 'hatchling' })); s.h.position.set(0.4, 0, 1.2); s.h.rotation.y = PI + 0.25;
  return s;
}
function dogs(s, t, from = 0) {
  s.dogs.forEach(c => { const tt = t + from, k = ease.inOut(prog(tt, 1.0 + c.ph * 0.3, 1.6 + c.ph * 0.3)), walk = Math.max(0, tt - (1.3 + c.ph * 0.3));
    const d = CY * 0.85 * walk; /* stalking: the Walking clip slowed to 85 %, moved at the same 85 % of its stride speed */
    c.position.set(c.x0 + Math.sin(c.yaw) * d, RIDGE.h, c.z0 + Math.cos(c.yaw) * d); c.rotation.y = c.yaw;
    blendPose(c, tt + c.ph, 'Sniffing', 'Walking', k, 1, 0.85); });
}
shot('f22', {
  init(T) { return dawnSet(T); },
  draw(s, t, i) { sway(i.globalT); dogs(s, t); s.h.pose(t, 'loopIdle_'); cam(s, t, i, s.at([0.9, 0.55, 2.6]), s.at([-0.1, 1.25, RIDGE.z + 1]), { push: 0.22, side: 0.4, fov: 30 }); },
});

// ======================= f23 102.4–106.2: POWER 1 · CUTTLEFISH SKIN over the hatchling crouched in the dirt =======================
shot('f23', {
  init(T) { return dawnSet(T); },
  draw(s, t, i) {
    sway(i.globalT); dogs(s, t, 3.4); s.h.rotation.y = 0.3; s.h.pose(0.9 + t * 0.15, 'loopCreeping');
    const h = s.h.position; cam(s, t, i, s.at([h.x + 0.3, 0.24, h.z + 0.95]), s.at([h.x - 0.02, 0.2, h.z - 0.05]), { push: 0.12, side: 0.2, fov: 50 });
  },
  overlay(g, t) { power(g, t, 'POWER 1', 'CUTTLEFISH SKIN', { at: 1.4, y: 220, bigSize: 92 }); },
});

// ======================= cuttlefish (f24, f25): procedural body with a colour-change skin shader =======================
/* body along +x (head +x), mantle length ~1.1. uniforms: uT time, uW pattern weights (mottle, zebra, pale-spots, passing clouds), uHit[6] nerve hits (xyz, strength) */
const SKIN_FS = `
uniform float uT; uniform vec4 uW; uniform vec4 uHit[6]; varying vec3 vP;
float ch(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float cn(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(ch(i), ch(i + vec3(1, 0, 0)), f.x), mix(ch(i + vec3(0, 1, 0)), ch(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(ch(i + vec3(0, 0, 1)), ch(i + vec3(1, 0, 1)), f.x), mix(ch(i + vec3(0, 1, 1)), ch(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
vec3 skin() {
  vec3 p = vP; float top = smoothstep(-0.05, 0.12, p.y);
  float m = cn(p * 9.0) * 0.6 + cn(p * 23.0) * 0.4;
  vec3 mottle = mix(vec3(0.42, 0.30, 0.20), vec3(0.78, 0.66, 0.50), smoothstep(0.35, 0.65, m));
  float zb = sin(p.z * 26.0 / (0.4 + abs(p.x)) + p.x * 4.0 + sin(p.x * 9.0 - uT * 3.0)); /* zebra bands that wobble */
  vec3 zebra = mix(vec3(0.95, 0.93, 0.88), vec3(0.08, 0.06, 0.05), smoothstep(-0.15, 0.15, zb) * top);
  float sp = smoothstep(0.62, 0.7, cn(p * 14.0 + 3.0));
  vec3 pale = mix(vec3(0.93, 0.9, 0.84), vec3(0.18, 0.12, 0.08), sp * 0.9); pale = mix(pale, vec3(1.0), smoothstep(0.12, 0.08, length(p.xz - vec2(-0.05, 0.0))) * top);
  float cl = smoothstep(0.2, 0.9, sin(p.x * 14.0 + uT * 11.0 + cn(p * 5.0) * 3.0)); /* passing clouds: dark waves racing nose-to-tail */
  vec3 clouds = mix(vec3(0.62, 0.28, 0.16), vec3(0.12, 0.05, 0.04), cl * (0.4 + 0.6 * top));
  vec3 c = mottle * uW.x + zebra * uW.y + pale * uW.z + clouds * uW.w;
  /* chromatophores: tiny pigment dots everywhere; they swell where a nerve fires */
  float hit = 0.0; for (int i = 0; i < 6; i++) hit += uHit[i].w * smoothstep(0.22, 0.0, length(p - uHit[i].xyz));
  vec3 q = p * 70.0; vec3 cell = fract(q) - 0.5; float r = 0.12 + 0.3 * clamp(hit, 0.0, 1.0) + 0.04 * ch(floor(q));
  float dotm = smoothstep(r, r - 0.08, length(cell.xz));
  vec3 pig = mix(vec3(0.35, 0.12, 0.05), vec3(0.75, 0.42, 0.08), ch(floor(q) + 1.0));
  c = mix(c, pig, dotm * (0.35 + 0.6 * clamp(hit, 0.0, 1.0)));
  c = mix(c, vec3(0.25, 0.08, 0.04), clamp(hit, 0.0, 1.0) * 0.45);
  c = mix(c, c * vec3(1.05, 1.0, 0.95) + vec3(0.04), 1.0 - top); /* paler belly */
  return c;
}`;
function skinMat(U) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.42, metalness: 0, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vP; uniform mat4 uBodyInv;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vP = (modelMatrix * vec4(position, 1.0)).xyz;').replace('#include <project_vertex>', '#include <project_vertex>\n vP = (uBodyInv * vec4(vP, 1.0)).xyz;');
    sh.fragmentShader = SKIN_FS + '\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= pow(skin(), vec3(2.2));'); };
  m.customProgramCacheKey = () => 'cuttleSkin1'; return m;
}
function cuttle() {
  const U = { uT: { value: 0 }, uW: { value: new THREE.Vector4(1, 0, 0, 0) }, uHit: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }, uBodyInv: { value: new THREE.Matrix4() } };
  const g = grp(), body = g.add(grp()), sk = skinMat(U);
  const mantle = body.add(mesh(new THREE.SphereGeometry(1, 64, 32), sk, 0, 0, 0)); mantle.scale.set(0.56, 0.2, 0.27);
  const head = body.add(mesh(new THREE.SphereGeometry(1, 40, 24), sk, 0.6, 0.0, 0)); head.scale.set(0.15, 0.15, 0.2);
  /* fins: a thin skirt along both sides, undulating */
  const finGeo = (sd) => { const N = 60, pos = [], idx = []; for (let k = 0; k <= N; k++) { const u = k / N, x = -0.54 + u * 1.04, hw = 0.27 * Math.sqrt(Math.max(0, 1 - (x / 0.56) ** 2)); pos.push(x, 0, sd * (hw - 0.01), x, 0, sd * (hw + 0.07 * Math.sin(PI * Math.min(1, u * 1.15)))); if (k) { const a = (k - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setIndex(idx); ge.computeVertexNormals(); return ge; };
  const finM = new THREE.MeshStandardMaterial({ color: '#b89a78', roughness: 0.5, side: THREE.DoubleSide, transparent: true, opacity: 0.7 });
  finM.onBeforeCompile = sh => { sh.uniforms.uT = U.uT; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float e = abs(transformed.z) - 0.2; transformed.y += max(e, 0.0) * 0.3 * sin(transformed.x * 22.0 - uT * 9.0);'); };
  const fins = [-1, 1].map(sd => body.add(mesh(finGeo(sd), finM, 0, 0, 0, false)));
  /* eyes: golden with a W-shaped pupil */
  const eyeT = canvasTex(128, 128, (c) => { c.fillStyle = '#d8b04a'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#111'; c.lineWidth = 16; c.lineJoin = 'round'; c.beginPath(); c.moveTo(20, 50); c.lineTo(44, 84); c.lineTo(64, 58); c.lineTo(84, 84); c.lineTo(108, 50); c.stroke(); });
  [-1, 1].forEach(sd => { const e = body.add(mesh(new THREE.SphereGeometry(0.055, 20, 14), new THREE.MeshStandardMaterial({ map: eyeT, roughness: 0.2 }), 0.62, 0.06, sd * 0.17)); e.rotation.y = sd > 0 ? 0 : PI; e.rotation.x = 0; });
  /* eight arms in a loose bundle + two tucked tentacles */
  const armM = skinMat(U); g.arms = [];
  for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2, ag = body.add(grp()); ag.position.set(0.72, Math.sin(a) * 0.05, Math.cos(a) * 0.07);
    const L = 0.32 - (k % 4 === 0 ? 0.06 : 0), ge = new THREE.CylinderGeometry(0.008, 0.035, L, 10, 8); ge.rotateZ(-PI / 2); ge.translate(L / 2, 0, 0);
    ag.add(mesh(ge, armM, 0, 0, 0)); ag.rotation.set(0, -Math.cos(a) * 0.35, Math.sin(a) * 0.3); ag.a = a; g.arms.push(ag); }
  g.body = body; g.U = U; g.fins = fins; g.mantle = mantle;
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.tick = t => { U.uT.value = t; g.arms.forEach((ag, k) => { ag.rotation.y = -Math.cos(ag.a) * 0.35 + Math.sin(t * 2.2 + k) * 0.08; ag.rotation.z = Math.sin(ag.a) * 0.3 + Math.cos(t * 1.9 + k * 1.7) * 0.07; });
    g.updateMatrixWorld(true); U.uBodyInv.value.copy(body.matrixWorld).invert(); };
  return g;
}
function seaSet(T) {
  const st = T.stage({ sky: ['#1b6c86', '#0b3a4e', '#06202c'], fog: [2, 16], fogColor: '#0b3a4e', keyColor: '#cfefff', keyIntensity: 2.0, keyPos: [1, 8, 2], ambient: 0.7, ambientSky: '#6fc0d8', shadowSize: 4, bloom: 0.3 });
  realize(st, 'uw'); const s = { stage: st, add: st.add };
  s.add(seaFloor(-1.1));
  [[-1.6, -2.2, 0.7], [2.4, -3.0, 1.0], [-3.2, -1.0, 0.5], [1.2, -1.6, 0.35]].forEach(([x, z, r], k) => s.add(boulder(r, { seed: k + 30 })).position.set(x, -1.1, z));
  const weed = M('#5d7a3a', { side: THREE.DoubleSide }); for (let k = 0; k < 14; k++) { const w = s.add(mesh(new THREE.PlaneGeometry(0.06, 0.5 + (k % 4) * 0.2), weed, -3 + k * 0.45, -0.85, -2.5 - (k % 3) * 0.5)); w.rotation.y = k; }
  /* drifting specks of marine snow */
  const R = rng(8), pos = []; for (let k = 0; k < 500; k++) pos.push((R() - 0.5) * 10, -1 + R() * 4, -6 + R() * 8);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); s.snow = s.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: '#cfefff', size: 0.012, transparent: true, opacity: 0.6, depthWrite: false })));
  s.c = s.add(cuttle());
  return s;
}
/* pattern weights over time: fast swaps (0.12 s) between mottle, zebra, pale spots, passing clouds */
const SWAPS = [[0, 0], [0.92, 1], [1.77, 2], [2.55, 3], [3.25, 1], [3.82, 0]];
function weights(t) { const w = [0, 0, 0, 0]; let cur = SWAPS[0][1], prev = cur, k = 1;
  for (const [at, p] of SWAPS) if (t >= at) { prev = cur; cur = p; k = clamp((t - at) / 0.12); }
  w[prev] += 1 - k; w[cur] += k; return new THREE.Vector4(...w); }

// ======================= f24 106.2–112.0: a cuttlefish swaps its whole pattern in a flash =======================
shot('f24', {
  init(T) { const s = seaSet(T); s.c.position.set(0, 0.1, 0); s.c.rotation.y = 0.2; return s; },
  draw(s, t, i) {
    const c = s.c; c.position.set(-0.12 + 0.04 * t, 0.1 + Math.sin(t * 1.3) * 0.03, 0); c.rotation.z = Math.sin(t * 0.9) * 0.03; c.U.uW.value.copy(weights(t)); c.tick(t);
    s.snow.position.y = -0.03 * t; s.snow.position.x = 0.02 * t;
    cam(s, t, i, [0.45, 0.42, 1.85], [0.05, 0.05, 0], { push: 0.12, side: 0.25, fov: 42 });
  },
  overlay(g, t) {
    const flash = SWAPS.slice(1).reduce((a, [at]) => Math.max(a, 1 - Math.abs(t - at) / 0.1), 0); if (flash > 0) { g.fillStyle = `rgba(220,245,255,${0.12 * flash})`; g.fillRect(0, 0, E.W, E.H); }
    const k = ease.out(prog(t, 2.0, 2.4)); if (k <= 0) return;
    g.save(); g.globalAlpha *= k; const w = 900, h = 150, x = E.W / 2 - w / 2, y = 70 + (1 - k) * 12;
    g.fillStyle = 'rgba(10,16,22,.78)'; rr(g, x, y, w, h, 22); g.fill(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; g.stroke(); g.restore();
    text(g, 'FULL PATTERN CHANGE', E.W / 2, y + 52, { size: 54, font: 'Nunito', weight: 900, color: '#fff', alpha: k, spacing: 2 });
    text(g, 'IN A FRACTION OF A SECOND', E.W / 2, y + 108, { size: 34, font: 'Nunito', weight: 900, color: ORANGE, alpha: k, spacing: 5 });
  },
});

// ======================= f25 112.0–120.0: colour cells wired straight to the brain =======================
/* nerves: glowing lines from the brain (behind the eyes) through the mantle to six skin points; pulses run out, the cells there swell dark */
const HITS = [[0.25, 0.17, 0.16], [0.0, 0.19, 0.12], [-0.25, 0.17, 0.12], [0.1, 0.1, 0.25], [-0.15, 0.08, 0.25], [-0.38, 0.1, 0.18]];
const BRAIN = [0.56, 0.05, 0.0], RATE = 0.75;
const pulse = (t, k) => { const ph = ((t - 0.8) * RATE + k * 0.17) % 1.3; return t < 0.8 + 0 ? -1 : ph; }; /* 0..1 = travelling, 1..1.3 = arrived */
shot('f25', {
  init(T) {
    const s = seaSet(T); s.c.position.set(-0.05, 0.1, 0); s.c.rotation.y = 0.12; s.c.updateMatrixWorld(true);
    s.nerves = HITS.map((h, k) => { const a = V(...BRAIN), b = V(...h), m = a.clone().lerp(b, 0.5); m.y -= 0.03; m.z *= 0.6;
      const cv = new THREE.QuadraticBezierCurve3(a, m, b), U = { uT: { value: 0 }, uPh: { value: -1 } };
      const mt = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: 'varying float vU; void main(){ vU = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform float uPh; varying float vU; void main(){ float p = exp(-pow((vU - uPh) * 14.0, 2.0)); float a = 0.35 + 1.6 * p; gl_FragColor = vec4(vec3(0.35, 0.85, 1.0) * a + vec3(1.0) * p * 0.8, min(1.0, 0.45 + p)); }' });
      const tube = s.c.body.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 40, 0.004, 6), mt)); tube.renderOrder = 10; tube.cv = cv; tube.U = U; return tube; });
    s.brain = s.c.body.add(new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 2.2, 2.6), transparent: true, depthTest: false, blending: THREE.AdditiveBlending })));
    s.brain.position.set(...BRAIN); s.brain.scale.set(1.2, 0.8, 1.4); s.brain.renderOrder = 11;
    return s;
  },
  draw(s, t, i) {
    const c = s.c; c.position.y = 0.1 + Math.sin(t * 1.1) * 0.02; c.U.uW.value.set(1, 0, 0, 0); c.tick(t);
    s.nerves.forEach((n, k) => { const ph = pulse(t, k); n.U.uPh.value = ph; const hit = ph > 1 ? 1 - (ph - 1) / 0.3 : ph > 0.85 ? (ph - 0.85) / 0.15 : 0; c.U.uHit.value[k].set(...HITS[k], hit); });
    s.brain.scale.setScalar(1 + 0.15 * Math.max(0, Math.sin(t * RATE * PI * 2 * 1.3))); s.brain.scale.y *= 0.7;
    s.snow.position.y = -0.03 * t;
    cam(s, t, i, [0.05, 0.75, 1.55], [0.02, 0.06, 0.05], { push: 0.1, side: 0.2, fov: 40 });
  },
  overlay(g, t, i, s) {
    const lab = (str, p3, dx, dy, at) => { const k = fade(t, at, 3.5); if (k <= 0) return; const [x, y] = scr(s, ...s.c.body.localToWorld(V(...p3)).toArray());
      g.save(); g.globalAlpha *= k; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx * 0.6, y + dy); g.lineTo(x + dx, y + dy); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.restore();
      text(g, str, x + dx + (dx > 0 ? 14 : -14), y + dy, { size: 30, font: 'Montserrat', weight: 700, spacing: 5, align: dx > 0 ? 'left' : 'right', alpha: k, glow: 14, glowColor: 'rgba(0,0,0,.9)' }); };
    lab('BRAIN', BRAIN, 180, -200, 2.5); lab('NERVES', s.nerves[1].cv.getPoint(0.55).toArray(), 60, -260, 1.8); lab('COLOUR CELLS', HITS[3], -260, 150, 1.0);
    /* magnified inset: chromatophore sacs with radial muscles; they stretch open the moment a pulse arrives */
    const k = fade(t, 1.1, 3.6); if (k > 0) {
      const cx = E.W * 0.17, cy = E.H * 0.34, R = 190, [hx, hy] = scr(s, ...s.c.body.localToWorld(V(...HITS[0])).toArray()), ph = pulse(t, 0), hit = ph > 1 ? 1 - (ph - 1) / 0.3 : ph > 0.85 ? (ph - 0.85) / 0.15 : 0;
      g.save(); g.globalAlpha *= k; g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.setLineDash([8, 8]); g.beginPath(); g.moveTo(hx, hy); g.lineTo(cx + R * 0.7, cy + R * 0.7); g.stroke(); g.setLineDash([]);
      g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = '#e9dcc4'; g.fill(); g.save(); g.clip();
      const Rn = rng(3); for (let j = 0; j < 22; j++) { const x = cx - R + 30 + (j % 5) * 85 + (Math.floor(j / 5) % 2) * 40, y = cy - R + 50 + Math.floor(j / 5) * 80, col = ['#7a2a10', '#c06a10', '#e0b030', '#5a1a0a'][j % 4], r = 12 + 20 * hit * (0.8 + Rn() * 0.4);
        g.strokeStyle = 'rgba(140,90,70,.5)'; g.lineWidth = 2; for (let a = 0; a < 8; a++) { const an = a / 8 * PI * 2; g.beginPath(); g.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r); g.lineTo(x + Math.cos(an) * 36, y + Math.sin(an) * 36); g.stroke(); }
        g.fillStyle = col; g.beginPath(); g.ellipse(x, y, r, r * 0.9, j, 0, 7); g.fill(); }
      /* the nerve into the inset with its travelling spark */
      g.strokeStyle = 'rgba(90,210,255,.9)'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - R, cy + 20); g.bezierCurveTo(cx - 80, cy + 40, cx - 40, cy - 30, cx + R, cy - 10); g.stroke();
      if (ph >= 0.6 && ph <= 1) { const q = (ph - 0.6) / 0.4, x = cx - R + q * 2 * R, y = cy + 20 - q * 30; g.fillStyle = '#fff'; g.shadowColor = '#5ad2ff'; g.shadowBlur = 25; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); }
      g.restore(); g.lineWidth = 6; g.strokeStyle = '#fff'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); g.restore();
      text(g, 'CHROMATOPHORES', cx, cy + R + 36, { size: 26, font: 'Montserrat', weight: 700, spacing: 5, alpha: k, glow: 12, glowColor: 'rgba(0,0,0,.9)' });
    }
    const q = ease.out(prog(t, 3.5, 3.9)); if (q > 0) { g.save(); g.fillStyle = `rgba(4,12,18,${0.45 * q})`; g.fillRect(0, 0, E.W, E.H); g.restore();
      text(g, "IT DOESN'T DECIDE.", E.W / 2, E.H * 0.36, { size: 86, font: 'Nunito', weight: 900, color: '#fff', alpha: q, stroke: 12, strokeColor: 'rgba(10,15,20,.6)' });
      text(g, 'IT JUST DOES.', E.W / 2, E.H * 0.36 + 100, { size: 86, font: 'Nunito', weight: 900, color: ORANGE, alpha: ease.out(prog(t, 5.05, 5.4)), stroke: 12, strokeColor: 'rgba(10,15,20,.6)' }); }
  },
});

// shared with full_d.js
export { power, caption, blendPose, away, world, sway, grp, clearArea, noiseTex, fade, M, meshes };
