// Agent C shots c001-c070 (441.4-594.0 s): the doorbell camera, the city's choice, the match, the answers, the dawn bookend and the CTA.
import * as THREE from 'three';
import { registerShot, E, ease, prog, clamp, lerp, text, rng } from '/engine/core.js';
import { canvasTex } from '/engine/three-kit.js';
import { nameTag, leaderTag, camFrame, choiceMenu, scorePill, stampBox, bigLabel } from '/engine/hud2d.js';
import { creature } from '/project/scenes/models.js';
import { ruby, paleo } from '/project/scenes/people.js';
import { stgeorge, museum, printSlab, minivan, RIVER } from '/project/scenes/stgeorge.js';
import { V, cam, toScreen as toScreen0, boneAt, studio, mesh, flat } from '/project/scenes/sets.js';
const toScreen = (v, c) => { c.updateMatrixWorld(); return toScreen0(v, c); }; // the camera matrix is stale until render

const shot = (id, def) => registerShot(id, { kind: '3d', ...def });
const wT = (i, re, d = 0.5) => { const st = i.shot.start, w = (E.words || []).find(w => w.start >= st - 0.05 && w.start < i.shot.end && re.test(w.word)); return w ? w.start - st : d; };
const MUD = RIVER.z - RIVER.w / 2 - 2;
const S = W => ({ stage: W.st, add: W.add, W });
// stgeorge's ground swells away from the river; flatten it between z0 and z1 (blending back over 20 m) for the town sets
function flatten(W, z0, z1) { W.st.scene.traverse(o => { if (!o.isMesh || o.geometry.type !== 'PlaneGeometry' || o.geometry.parameters.width !== 1400) return; const p = o.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const z = -p.getY(i), d = z < z0 ? z0 - z : z > z1 ? z - z1 : 0; p.setZ(i, p.getZ(i) * clamp(d / 20)); } p.needsUpdate = true; o.geometry.computeVertexNormals(); }); }

// ---------- the adult dilo (7 m): crest vertices found once, coloured per vertex; the notch = a dark wedge cut into the left crest
const CREST = { red: [0.85, 0.16, 0.1], brown: [0.45, 0.28, 0.16], base: [1, 1, 1] };
function dilo(L = 7, { notch = true, color } = {}) {
  const d = creature('dilo', { length: L, ground: true, color }); d.updateMatrixWorld(true);
  let sk; d.traverse(o => { if (o.isSkinnedMesh && !sk) sk = o; }); if (!sk) return d;
  sk.geometry = sk.geometry.clone(); sk.material = [].concat(sk.material).map(m => { m = m.clone(); m.vertexColors = true; return m; }); if (sk.material.length === 1) sk.material = sk.material[0];
  const g = sk.geometry, n = g.attributes.position.count, col = new Float32Array(n * 3).fill(1); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const hi = sk.skeleton.bones.findIndex(b => b.name === 'head'), si = g.attributes.skinIndex, sw = g.attributes.skinWeight, v = new THREE.Vector3();
  const head = boneAt(d, /^head$/), jaw = boneAt(d, /^jaw$/), fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(d.getWorldQuaternion(new THREE.Quaternion())), side = new THREE.Vector3(1, 0, 0).applyQuaternion(d.getWorldQuaternion(new THREE.Quaternion()));
  const P = []; let top = -1e9;
  for (let i = 0; i < n; i++) { let w = 0; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === hi) w += sw.getComponent(i, k); if (w < 0.5) continue;
    sk.getVertexPosition(i, v); sk.localToWorld(v); P.push([i, v.y, v.clone().sub(head).dot(fwd), v.clone().sub(head).dot(side)]); top = Math.max(top, v.y); }
  const thr = head.y + (top - head.y) * 0.45, crest = P.filter(p => p[1] > thr && p[2] > -0.01 * L); // the tall ridges on top of the skull
  const f0 = Math.min(...crest.map(p => p[2])), f1 = Math.max(...crest.map(p => p[2]));
  d.crest = crest.map(([i, y, f, s]) => ({ i, u: (f - f0) / (f1 - f0 || 1), h: (y - thr) / (top - thr || 1), s }));
  // notch: a V bite out of the top edge of the left crest, about 60 % back along it
  const nf = 0.55; d.notch = notch ? d.crest.filter(c => c.s > 0 && Math.abs(c.u - nf) < 0.09 && c.h > 0.3 + Math.abs(c.u - nf) * 5) : [];
  d.paint = (mode = 'base', t = 0) => { for (const c of d.crest) { let k = CREST[mode] || CREST.base; if (mode === 'striped') k = Math.floor(c.u * 7) % 2 ? [0.95, 0.85, 0.7] : [0.25, 0.14, 0.1]; col.set(k, c.i * 3); }
    for (const c of d.notch) col.set([0.05, 0.03, 0.03], c.i * 3); g.attributes.color.needsUpdate = true; return d; };
  d.paint('base');
  const nn = d.notch.length ? d.notch[0] : null; d.notchAt = () => { if (!nn) return head; sk.getVertexPosition(nn.i, v); return sk.localToWorld(v.clone()); };
  const tops = d.crest.filter(c => c.h > 0.8).sort((a, b) => Math.abs(a.u - 0.4) - Math.abs(b.u - 0.4)), ct = tops[0];
  d.crestAt = () => { if (!ct) return boneAt(d, /^head$/); sk.getVertexPosition(ct.i, v); return sk.localToWorld(v.clone()); };
  d.headAt = () => boneAt(d, /^head$/); d.jawAt = () => boneAt(d, /^jaw$/);
  return d;
}

// ---------- small procedural props
const B = (add, w, h, d, c, x, y, z, o = {}) => add(mesh(new THREE.BoxGeometry(w, h, d), flat(c, o), x, y + h / 2, z));
const lamp = (add, x, y, z, c = '#ffc98a', I = 3, r = 7) => { const l = new THREE.PointLight(c, I, r, 1.6); l.position.set(x, y, z); add(l); add(mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: c }), x, y, z, false)); return l; };
// a suburban house with a porch light, facing +z (front at z + d/2)
function house(add, x, z, { w = 9, d = 8, c = '#d8c2a2', roof = '#6a4a3a', light = true, yaw = 0 } = {}) {
  const g = new THREE.Group(), a = o => (g.add(o), o);
  B(a, w, 3, d, c, 0, 0, 0); const r = a(mesh(new THREE.ConeGeometry(Math.hypot(w, d) / 2 * 1.05, 2.2, 4), flat(roof), 0, 4.1, 0)); r.rotation.y = Math.PI / 4; r.scale.set(w / Math.hypot(w, d) * 1.4, 1, d / Math.hypot(w, d) * 1.4);
  B(a, 1.1, 2.2, 0.1, '#5a3a2a', -1.2, 0, d / 2 + 0.02); // door
  for (const wx of [1.6, 3.2]) a(mesh(new THREE.PlaneGeometry(1.1, 0.9), new THREE.MeshStandardMaterial({ color: '#2a2418', emissive: light ? '#ffb860' : '#000', emissiveIntensity: light ? 0.5 : 0 }), wx, 1.6, d / 2 + 0.03, false));
  B(a, 2.6, 0.25, 1.6, '#9a8f84', -1.2, 0, d / 2 + 0.8); // porch step
  B(a, 0.12, 0.18, 0.05, '#222', -0.35, 1.25, d / 2 + 0.04); // doorbell camera
  if (light) { const l = new THREE.PointLight('#ffc070', 4, 8, 1.6); l.position.set(-0.4, 2.4, d / 2 + 0.5); g.add(l); a(mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffe0a0' }), -0.4, 2.45, d / 2 + 0.1, false)); }
  g.position.set(x, 0, z); g.rotation.y = yaw; add(g); return g;
}
// blue recycling bin on wheels (1.1 m)
function bin(add, x, z, yaw = 0) { const g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(0.62, 1.0, 0.7), flat('#2a5fae'), 0, 0.52, 0)); const lid = mesh(new THREE.BoxGeometry(0.66, 0.06, 0.74), flat('#244f92'), 0, 1.05, 0); g.add(lid);
  for (const s of [-1, 1]) { const w = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 10), flat('#111'), s * 0.3, 0.1, -0.33); w.rotation.z = Math.PI / 2; g.add(w); }
  g.position.set(x, 0, z); g.rotation.y = yaw; add(g); g.lid = lid; return g; }
// a street: asphalt along x at z = 0 (8 m), sidewalks, houses on the north side, lamp posts
function street(T, { look = 'night', vans = 0 } = {}) {
  const W = stgeorge(T, { look }), s = S(W), add = W.add; flatten(W, -60, -5);
  const road = add(mesh(new THREE.PlaneGeometry(400, 8), flat('#2c2a2c', { roughness: 0.9 }), 0, 0.02, -30, false)); road.rotation.x = -Math.PI / 2;
  for (const z of [-34.6, -25.4]) { const sw = add(mesh(new THREE.BoxGeometry(400, 0.15, 1.6), flat('#8a8480'), 0, 0.075, z)); }
  for (let i = -6; i <= 6; i++) { const dash = add(mesh(new THREE.PlaneGeometry(2, 0.15), flat('#c9b870'), i * 6, 0.03, -30, false)); dash.rotation.x = -Math.PI / 2; }
  const C = ['#d8c2a2', '#c9b6a0', '#e0d0b8', '#bca58a', '#d0b8a0'];
  for (let i = -4; i <= 4; i++) house(add, i * 14, -43, { c: C[(i + 8) % 5], light: look === 'night' || i % 2 === 0, w: 10, d: 9 });
  for (let i = -4; i <= 4; i++) house(add, i * 14 + 7, -17, { c: C[(i + 9) % 5], light: look === 'night' && i % 2 !== 0, yaw: Math.PI });
  for (let i = -3; i <= 3; i++) { add(mesh(new THREE.CylinderGeometry(0.07, 0.09, 6, 6), flat('#3a3a3c'), i * 18 + 4, 3, -25.6)); if (look === 'night') lamp(add, i * 18 + 4, 6, -26.2, '#ffd9a0', 6, 16); }
  s.bin = bin(add, 0.8, -35.6);
  return s;
}
// TV news van: white box van with a mast and dish
function newsVan(c = '#f2f2ee', stripe = '#c8302c') {
  const g = new THREE.Group(), a = o => (g.add(o), o); B(a, 2.1, 1.9, 5.6, c, 0, 0.35, 0); B(a, 2.12, 0.3, 5.62, stripe, 0, 1.0, 0); B(a, 2.0, 0.8, 1.2, '#1a2028', 0, 1.3, 2.25);
  for (const [x, z] of [[-0.95, 1.8], [0.95, 1.8], [-0.95, -1.8], [0.95, -1.8]]) { const w = a(mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.26, 14), flat('#151515'), x, 0.38, z)); w.rotation.z = Math.PI / 2; }
  const mast = a(mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 6), flat('#9a9a9a'), 0, 2.25, -1.6)); mast.scale.y = 0.3; g.mast = mast;
  const dish = a(mesh(new THREE.SphereGeometry(0.55, 14, 8, 0, Math.PI * 2, 0, 0.9), flat('#e8e8e8', { side: THREE.DoubleSide }), 0, 2.4, -1.6)); dish.rotation.x = -1.1; g.dish = dish;
  g.raise = k => { mast.scale.y = 0.3 + k * 4; mast.position.y = 2.25 + (mast.scale.y - 1) / 2; dish.position.y = 2.25 + mast.scale.y - 0.3 + 0.2; };
  g.raise(0); return g;
}
// low-poly cottonwood (big, spreading), thornbush (spiky dome)
function cottonwood(add, x, z, h = 14) { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.45, 0.9, h * 0.5, 8), flat('#6a5848'), 0, h * 0.25, 0));
  for (let i = 0; i < 7; i++) { const a = i * 0.9; g.add(mesh(new THREE.IcosahedronGeometry(h * 0.22, 1), flat(i % 2 ? '#7c9a4a' : '#6a8a40'), Math.cos(a) * h * 0.2, h * (0.62 + (i % 3) * 0.07), Math.sin(a) * h * 0.18)); }
  g.position.set(x, 0, z); add(g); return g; }
function thornbush(add, x, z, r = 1.6) { const g = new THREE.Group(), R = rng(7); g.add(mesh(new THREE.SphereGeometry(r, 9, 6, 0, Math.PI * 2, 0, Math.PI / 2), flat('#4e5a36'), 0, 0, 0));
  for (let i = 0; i < 70; i++) { const a = R() * 6.28, e = R() * 1.3, th = mesh(new THREE.ConeGeometry(0.03, 0.45, 3), flat('#3a3226'), 0, 0, 0); const p = V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); th.position.copy(p.clone().multiplyScalar(r)); th.quaternion.setFromUnitVectors(V(0, 1, 0), p); g.add(th); }
  g.position.set(x, 0, z); add(g); return g; }
// the river-trail fence (posts + two rails) along x at z from x0 to x1
function fence(add, x0, x1, z) { for (let x = x0; x <= x1; x += 2.5) B(add, 0.12, 1.2, 0.12, '#7a5c40', x, 0, z); for (const y of [0.55, 1.0]) B(add, x1 - x0, 0.08, 0.06, '#8a6a4a', (x0 + x1) / 2, y, z); }
// the trail sign: two posts and a board; paint(k) reveals the painted words left to right
const SIGN = 'DINOSAUR CROSSING';
function sign(add, x, z, yaw = 0) {
  const g = new THREE.Group(); for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.12, 2.2, 0.12), flat('#6a4e36'), s * 1.1, 1.1, 0));
  g.add(mesh(new THREE.BoxGeometry(2.6, 1.0, 0.08), flat('#efe6d2'), 0, 1.55, 0));
  const tx = canvasTex(1024, 400, (c, w, h) => { c.fillStyle = '#2f6a3a'; c.font = '900 120px Nunito'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DINOSAUR', w / 2, 120); c.fillText('CROSSING', w / 2, 280); });
  const p = mesh(new THREE.PlaneGeometry(2.4, 0.94), new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: 0.9 }), 0, 1.55, 0.045, false); g.add(p);
  const mask = mesh(new THREE.PlaneGeometry(2.5, 0.96), flat('#efe6d2'), 0, 1.55, 0.05, false); g.add(mask);
  g.paint = k => { k = clamp(k); mask.scale.x = Math.max(0.001, 1 - k); mask.position.x = 1.25 * k; mask.visible = k < 1; };
  g.position.set(x, 0, z); g.rotation.y = yaw; add(g); return g;
}
// steam/breath puffs and a splash burst
let _puff; const puffTex = () => _puff ||= canvasTex(128, 128, (g, w, h) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
function steam(add, x, y, z, n = 14, s = 0.5, col = '#cfd8e8') { const R = rng(9), P = []; for (let i = 0; i < n * 2; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, opacity: 0, color: col })); m.ph = R(); m.dx = (R() - 0.5) * 0.4 * s; add(m); P.push(m); }
  return t => P.forEach(m => { const u = (t * 0.22 + m.ph) % 1; m.position.set(x + m.dx + Math.sin(u * 6 + m.ph * 9) * 0.08 * s, y + u * 1.1 * s, z); m.scale.setScalar((0.08 + u * 0.32) * s); m.material.opacity = Math.sin(u * Math.PI) * 0.16; }); }
function splash(add, x, z, n = 60, s = 1) { const R = rng(3), D = [], m = new THREE.MeshBasicMaterial({ color: '#dfeaf2', transparent: true, opacity: 0.85 }); for (let i = 0; i < n; i++) { const d = mesh(new THREE.SphereGeometry(0.03 * s, 5, 4), m, x, 0, z, false); d.v = V((R() - 0.5) * 3 * s, (1.5 + R() * 3) * s, (R() - 0.5) * 3 * s); add(d); D.push(d); }
  return (t, at) => { const k = t - at; D.forEach(d => { d.visible = k > 0 && k < 1.4; if (!d.visible) return; d.position.set(x + d.v.x * k, Math.max(0, d.v.y * k - 4.9 * k * k), z + d.v.z * k); }); }; }
// floating dust motes (every frame moves)
function motes(add, at, r = 6, n = 120, col = '#fff2d8') { const R = rng(5), p = new Float32Array(n * 3), b = []; for (let i = 0; i < n; i++) b.push([at[0] + (R() - 0.5) * r * 2, at[1] + R() * r * 0.6, at[2] + (R() - 0.5) * r * 2, R() * 9]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); add(new THREE.Points(g, new THREE.PointsMaterial({ color: col, size: 0.04, transparent: true, opacity: 0.6, depthWrite: false })));
  return t => { b.forEach(([x, y, z, ph], i) => p.set([x + Math.sin(t * 0.3 + ph) * 0.4, y + Math.sin(t * 0.2 + ph * 2) * 0.3, z + Math.cos(t * 0.25 + ph) * 0.4], i * 3)); g.attributes.position.needsUpdate = true; }; }

// ---------- 2D helpers
const CARD = 'rgba(30,30,36,.94)', CREAM = '#f6f1e6', ORANGE = '#f2a33a', GREEN = '#3fae4a';
const zoomed = (g, t, f) => { const z = 1 + 0.035 * t; g.save(); g.translate(E.W / 2, E.H / 2); g.scale(z, z); g.translate(-E.W / 2, -E.H / 2); f(); g.restore(); };
function dataCard(g, t, { lines = [], at = 0.2, src = '', big = null, n = null, w = 980 } = {}) {
  const k = ease.out(prog(t, at, at + 0.45)); if (k <= 0) return; const h = 160 + lines.length * 74 + (big ? 140 : 0), x = E.W / 2 - w / 2, y = E.H / 2 - h / 2 + (1 - k) * 30;
  zoomed(g, t, () => { g.save(); g.globalAlpha *= k; g.fillStyle = CARD; g.beginPath(); g.roundRect(x, y, w, h, 28); g.fill(); g.fillStyle = '#e86a2a'; g.fillRect(x, y + 30, 8, h - 60); g.restore();
    let yy = y + 90; if (big) { const v = n ? big.replace('#', Math.round(n * ease.out(prog(t, at + 0.2, at + 1.4))).toLocaleString('en-US')) : big; text(g, v, E.W / 2, yy + 30, { size: 130, weight: 900, font: 'Nunito', color: '#fff', alpha: k }); yy += 150; }
    lines.forEach(([s, c = CREAM, sz = 48], j) => text(g, s, E.W / 2, yy + j * 74, { size: sz, weight: 900, font: 'Nunito', color: c, alpha: k * ease.out(prog(t, at + 0.25 + j * 0.25, at + 0.6 + j * 0.25)) }));
    if (src) text(g, src, E.W / 2, y + h - 26, { size: 22, weight: 700, font: 'Nunito', color: '#9aa0aa', alpha: k }); });
}
function placeTag(g, t, str, { at = 0.3 } = {}) { const k = ease.out(prog(t, at, at + 0.5)); if (k <= 0) return; text(g, str, 70, E.H - 70, { size: 34, weight: 900, font: 'Nunito', align: 'left', color: '#ffffff', alpha: k, spacing: 3, glow: 18, glowColor: 'rgba(0,0,0,.8)' }); }
const dim = (g, a = 0.35) => { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, E.W, E.H); };
const STAMP = (g, t, s, x, y, color, at) => stampBox(g, t, s, x, y, { at, color, size: 64 });
// a phone held over the shot: everything but the screen is dark; the 3D shot plays inside the screen
const PH = { w: 560, h: 1000 };
function phone(g, t, f) {
  const x = E.W / 2 - PH.w / 2, y = E.H / 2 - PH.h / 2 + 40, sx = x + 22, sy = y + 70, sw = PH.w - 44, sh = 420;
  g.save(); g.fillStyle = '#0d0f14'; g.beginPath(); g.rect(0, 0, E.W, E.H); g.roundRect(x, y, PH.w, PH.h, 60); g.fill('evenodd'); g.restore();
  g.save(); g.beginPath(); g.roundRect(x, y, PH.w, PH.h, 60); g.rect(sx, sy, sw, sh); g.fillStyle = '#16181e'; g.fill('evenodd'); g.restore();
  g.save(); g.strokeStyle = '#3a3e48'; g.lineWidth = 10; g.beginPath(); g.roundRect(x, y, PH.w, PH.h, 60); g.stroke(); g.restore();
  if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = '#e33'; g.beginPath(); g.arc(sx + 30, sy + 30, 10, 0, 7); g.fill(); }
  f && f({ x, y, sx, sy, sw, sh, by: sy + sh + 30 });
}
function bubble(g, t, x, y, str, at, { color = '#fff', who = '@user' } = {}) {
  const k = ease.out(prog(t, at, at + 0.25)); if (k <= 0) return; g.save(); g.globalAlpha *= k; g.translate(x, y + (1 - k) * 20);
  g.fillStyle = '#262a33'; g.beginPath(); g.roundRect(0, 0, PH.w - 80, 92, 16); g.fill(); g.fillStyle = '#596070'; g.beginPath(); g.arc(34, 46, 20, 0, 7); g.fill();
  text(g, who, 68, 28, { size: 22, weight: 700, font: 'Nunito', color: '#9aa0aa', align: 'left' }); text(g, str, 68, 62, { size: 34, weight: 900, font: 'Nunito', color, align: 'left' }); g.restore();
}
// answer card: question (orange) over an answer line
function answer(g, t, q, a = '', { at = 0.1, aAt = 0.6, sub = '' } = {}) {
  const k = ease.out(prog(t, at, at + 0.4)); if (k <= 0) return; zoomed(g, t, () => {
    const w = 1100, h = a ? 330 : 200, x = E.W / 2 - w / 2, y = E.H / 2 - h / 2;
    g.save(); g.globalAlpha *= k; g.fillStyle = CARD; g.beginPath(); g.roundRect(x, y, w, h, 28); g.fill(); g.restore();
    text(g, q, E.W / 2, y + 80, { size: 60, weight: 900, font: 'Nunito', color: ORANGE, alpha: k });
    if (a) text(g, a, E.W / 2, y + 190, { size: 76, weight: 900, font: 'Nunito', color: '#fff', alpha: ease.out(prog(t, aAt, aAt + 0.3)) });
    if (sub) text(g, sub, E.W / 2, y + 265, { size: 40, weight: 800, font: 'Nunito', color: CREAM, alpha: ease.out(prog(t, aAt + 0.3, aAt + 0.6)), italic: true }); });
}

// ================= [13 · THE CAMERA] =================
// street geometry: road z = -30, north houses' fronts at z = -38.5, the bin on the north sidewalk at (0.8, -35.6)
const DOOR = [-14 - 1.2, 1.25, -38.3]; // doorbell of the house at x = -14
function nightStreet(T) { const s = street(T, { look: 'night' }); s.d = s.add(dilo(7)); return s; }

shot('c001', { // "The next spring, a doorbell camera catches you at" — quiet street at night, porch lights
  init(T) { const s = nightStreet(T); s.d.visible = false; s.m = motes(s.add, [0, 2, -32], 10); return s; },
  draw(s, t, i) { s.m(i.globalT); cam(s, t, i, [-22, 4.5, -20], [2, 1.2, -36], { push: 0.15, side: 2, fov: 42 }); },
  overlay(g, t) { placeTag(g, t, 'ST. GEORGE  ·  NEXT SPRING'); },
});
shot('c002', { // "4:10 in the morning." — doorbell camera: the dilo walks into frame on the sidewalk
  init(T) { return nightStreet(T); },
  draw(s, t, i) { const x = 2 - t * 0.45 * 7 * 0.9; s.d.position.set(x, 0, -33.2); s.d.rotation.y = -Math.PI / 2; s.d.pose(i.globalT, 'Walk', 0.9);
    const c = s.stage.camera; c.position.set(-16.8, 1.3, -37.9); c.lookAt(-8, 1.6, -31); c.fov = 92; c.updateProjectionMatrix(); },
  overlay(g, t) { camFrame(g, t, { kind: 'rec', stamp: '04:10 AM' }); },
});
shot('c003', { // "Two crests. One notch." — doorbell cam, the head passes close: the notch tagged
  init(T) { return nightStreet(T); },
  draw(s, t, i) { s.d.position.set(-15.8 + t * 0.6, 0, -34.6); s.d.rotation.y = Math.PI / 2; s.d.pose(i.globalT * 0.5, 'Walk', 0.5);
    const c = s.stage.camera, h = s.d.headAt(); c.position.set(-15.4, 1.35, -38.2); c.lookAt(h.x, h.y + 0.2, h.z); c.fov = lerp(40, 32, ease.inOut(clamp(t / i.dur))); c.updateProjectionMatrix();
    s.n = toScreen(s.d.notchAt(), c); },
  overlay(g, t, i, s) { camFrame(g, t, { kind: 'rec', stamp: '04:10 AM' }); leaderTag(g, t, s.n, [s.n[0] - 300, s.n[1] - 160], 'ONE NOTCH', wT(i, /One/, 1)); },
});
shot('c004', { // "A seven-metre dinosaur, sniffing a recycling bin." — doorbell cam wide: head down at the bin
  init(T) { return nightStreet(T); },
  draw(s, t, i) { s.d.position.set(4.2, 0, -34.4); s.d.rotation.y = -Math.PI / 2 - 0.15; s.d.pose(i.globalT * 0.6 + 0.3, 'Bite', 0.25); s.bin.rotation.z = Math.sin(t * 9) * 0.02 * clamp(t - 1.5);
    const c = s.stage.camera; c.position.set(-1.6, 1.3, -38.0); c.lookAt(lerp(2.6, 2.0, ease.inOut(clamp(t / i.dur))), 1.7, -33); c.fov = 80; c.updateProjectionMatrix(); },
  overlay(g, t) { camFrame(g, t, { kind: 'rec', stamp: '04:10 AM' }); },
});
// phone feed: the same doorbell clip playing inside a phone screen
const feedCam = (s, t) => { const c = s.stage.camera; c.position.set(-1.6, 1.3, -38.0); c.lookAt(lerp(1.6, 1.2, t / 3), 1.4, -34); c.fov = 62; c.setViewOffset(E.W, E.H, 0, 220, E.W, E.H); c.updateProjectionMatrix(); };
const feedInit = T => { const s = nightStreet(T); s.d.position.set(4.2, 0, -34.4); s.d.rotation.y = -Math.PI / 2 - 0.15; return s; };
shot('c005', { // "Six million views in a day." — phone feed, views counting up
  init: feedInit, draw(s, t, i) { s.d.pose(i.globalT * 0.6, 'Bite', 0.25); feedCam(s, t); },
  overlay(g, t, i) { phone(g, t, ({ sx, by }) => { const v = Math.round(6e6 * ease.out(prog(t, 0.2, i.dur - 0.4))); text(g, `${v.toLocaleString('en-US')} views`, sx + 10, by + 20, { size: 46, weight: 900, font: 'Nunito', color: '#fff', align: 'left' });
    text(g, 'DINOSAUR AT MY DOOR?? (real)', sx + 10, by + 80, { size: 28, weight: 800, font: 'Nunito', color: '#c9ccd4', align: 'left' }); }); },
});
shot('c006', { // "Most of the comments say it's fake."
  init: feedInit, draw(s, t, i) { s.d.pose(i.globalT * 0.6, 'Bite', 0.25); feedCam(s, t); },
  overlay(g, t, i) { phone(g, t, ({ sx, by }) => { text(g, '6,000,000 views', sx + 10, by + 20, { size: 40, weight: 900, font: 'Nunito', color: '#fff', align: 'left' });
    bubble(g, t, sx + 10, by + 70, 'FAKE', wT(i, /fake/i, 0.9), { color: '#ff5a4a', who: '@desertdad' }); bubble(g, t, sx + 10, by + 180, 'fake. obviously CGI', 0.5, { who: '@kyle_ut' }); bubble(g, t, sx + 10, by + 290, 'FAKE 😂', 1.2, { color: '#ff5a4a', who: '@m.rosa' }); }); },
});
shot('c007', { // "Where's the frill?" "It's not even spitting."
  init: feedInit, draw(s, t, i) { s.d.pose(i.globalT * 0.6, 'Bite', 0.25); feedCam(s, t); },
  overlay(g, t, i) { phone(g, t, ({ sx, by }) => { text(g, '6,000,000 views', sx + 10, by + 20, { size: 40, weight: 900, font: 'Nunito', color: '#fff', align: 'left' });
    bubble(g, t, sx + 10, by + 70, "Where's the frill?", 0.05, { who: '@jp_fan93' }); bubble(g, t, sx + 10, by + 180, "It's not even spitting.", wT(i, /^"?It's/i, 0.7), { who: '@movienight' }); bubble(g, t, sx + 10, by + 290, 'FAKE', 1.6, { color: '#ff5a4a', who: '@realtalk' }); }); },
});
// news vans: they arrive from the east and park on the south kerb (z = -27)
function vansInit(T, n) { const s = street(T, { look: 'night' }); s.vans = []; const C = [['#f2f2ee', '#c8302c'], ['#f2f2ee', '#2a5fae'], ['#e8e4dc', '#e0a020'], ['#f2f2ee', '#3a8a4a']];
  for (let k = 0; k < n; k++) { const v = s.add(newsVan(...C[k])); v.rotation.y = -Math.PI / 2; s.vans.push(v); } return s; }
shot('c008', { // "Then a news van parks at the end of the street." — a van rolls in and stops, the mast goes up
  init(T) { return vansInit(T, 1); },
  draw(s, t, i) { const k = ease.out(clamp(t / 1.6)), v = s.vans[0]; v.position.set(lerp(40, 18, k), 0, -27.6); v.raise(ease.inOut(prog(t, 1.6, i.dur))); cam(s, t, i, [-6, 1.6, -33], [16, 1.6, -28], { push: 0.15, side: 0.8, fov: 40 }); },
});
shot('c009', { // "Then three more." — three more vans pull up behind it, masts rising
  init(T) { return vansInit(T, 4); },
  draw(s, t, i) { s.vans.forEach((v, k) => { const a = k ? ease.out(prog(t, (k - 1) * 0.35, (k - 1) * 0.35 + 1.1)) : 1; v.position.set(lerp(60, 18 + k * 6.5, a), 0, -27.6); v.raise(k ? ease.inOut(prog(t, 0.9 + k * 0.2, 1.6 + k * 0.2)) : 1); });
    cam(s, t, i, [4, 7, -42], [26, 1, -27], { push: 0.1, side: 2, fov: 42 }); },
});
shot('c010', { // "Now the city has to decide." — LIVE news shot of the street, BREAKING banner
  init(T) { const s = vansInit(T, 4); s.vans.forEach((v, k) => { v.position.set(18 + k * 6.5, 0, -27.6); v.raise(1); }); s.d = s.add(dilo(7)); s.d.position.set(-4, 0, -34); s.d.rotation.y = 0.4; return s; },
  draw(s, t, i) { s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [12, 2.2, -27], [-3, 2.2, -34], { push: 0.2, side: 0.6, fov: 34, shake: 0.02 }); },
  overlay(g, t) { camFrame(g, t, { kind: 'breaking', label: 'ST. GEORGE: THE CITY HAS TO DECIDE' }); camFrame(g, t, { kind: 'live', stamp: '6:02 AM' }); },
});
// by the river at night: the dilo standing on the north bank
function riverNight(T, look = 'night') { const W = stgeorge(T, { look }), s = S(W); s.d = s.add(dilo(7)); s.d.position.set(0, 0, MUD - 1); s.d.rotation.y = Math.PI / 2; return s; }
const choice = (pick = -1, pickAt = 1) => (g, t) => { dim(g, 0.3); choiceMenu(g, t, { title: "THE CITY'S CHOICE", options: ['CATCH IT', 'PROTECT IT'], pick, pickAt, at: 0.1, x: E.W - 860, y: E.H * 0.3 }); };
shot('c011', { // "Catch you? Or protect you?"
  init(T) { return riverNight(T); },
  draw(s, t, i) { s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [-9, 2.5, MUD + 6], [0, 2.2, MUD - 1], { push: 0.15, side: 1, fov: 38 }); },
  overlay: choice(),
});
// 2025 dig site: a pit with bones, new house frames behind, an excavator parked at the edge
function frame(add, x, z, w = 8, d = 7) { const c = '#c8a878'; for (let a = 0; a <= w; a += 1.2) for (const zz of [0, d]) B(add, 0.1, 2.8, 0.1, c, x + a, 0, z + zz); for (let b = 0; b <= d; b += 1.2) for (const xx of [0, w]) B(add, 0.1, 2.8, 0.1, c, x + xx, 0, z + b);
  for (const zz of [0, d]) B(add, w, 0.12, 0.12, c, x + w / 2, 2.8, z + zz); for (const xx of [0, w]) B(add, 0.12, 0.12, d, c, x + xx, 2.8, z + d / 2);
  for (let a = 0; a <= w; a += 1.2) { const r = add(mesh(new THREE.BoxGeometry(0.08, 0.08, d * 0.62), flat(c), x + a, 3.6, z + d * 0.25)); r.rotation.x = 0.6; const r2 = add(mesh(new THREE.BoxGeometry(0.08, 0.08, d * 0.62), flat(c), x + a, 3.6, z + d * 0.75)); r2.rotation.x = -0.6; } }
function excavator(add, x, z, yaw = 0) { const g = new THREE.Group(), a = o => (g.add(o), o), Y = '#e0a020';
  B(a, 2.6, 0.7, 3.6, '#2a2a2a', 0, 0, 0); B(a, 2.4, 1.2, 2.6, Y, 0, 0.8, -0.2); B(a, 1.1, 1.3, 1.2, Y, 0.6, 2.0, 0.4); B(a, 1.0, 0.9, 1.1, '#20262e', 0.6, 2.2, 0.45);
  const boom = a(mesh(new THREE.BoxGeometry(0.4, 0.4, 4), flat(Y), -0.4, 2.8, 2.2)); boom.rotation.x = -0.5; const arm = a(mesh(new THREE.BoxGeometry(0.3, 0.3, 2.8), flat(Y), -0.4, 2.6, 4.6)); arm.rotation.x = 0.9;
  B(a, 1.0, 0.6, 0.7, '#555', -0.4, 1.3, 5.4); g.position.set(x, 0, z); g.rotation.y = yaw; add(g); return g; }
function digSite(T) {
  const W = stgeorge(T, { look: 'day', seed: 9 }), s = S(W), add = W.add, R = rng(4); flatten(W, -60, -5);
  const pit = add(mesh(new THREE.BoxGeometry(14, 0.02, 9), flat('#8a4a2e'), 0, 0.01, -30, false));
  for (let k = 0; k < 4; k++) B(add, 14 - k * 2, 0.25, 9 - k * 2, ['#a65a3a', '#9a5034', '#8c482e', '#7e4028'][k], 0, -0.25 * (k + 1) + 0.25, -30); // stepped trench edges
  for (let k = 0; k < 26; k++) { const b = add(mesh(new THREE.CapsuleGeometry(0.06, 0.5 + R() * 0.6, 3, 6), flat('#e8dcc0'), -5 + R() * 10, 0.08, -33 + R() * 6)); b.rotation.set(Math.PI / 2, 0, R() * 6); }
  for (let k = 0; k < 10; k++) { const p = add(printSlab(0.9, 0.9, false, 0.95)); p.position.set(-5.5 + (k % 5) * 2.6, 0.02, -27.5 - Math.floor(k / 5) * 1.6); }
  for (let k = 0; k < 6; k++) B(add, 0.05, 0.5, 0.05, '#e04a2a', -7 + k * 2.8, 0, -25.2); // survey stakes
  frame(add, -18, -48); frame(add, -6, -50); frame(add, 6, -48); frame(add, 18, -49);
  s.ex = excavator(add, 10, -30, -Math.PI / 2);
  s.crew = []; for (let k = 0; k < 3; k++) { const p = add(paleo(1.75)); p.position.set(-3 + k * 3, 0, -31 + (k % 2) * 2); p.rotation.y = k * 1.7; s.crew.push(p); }
  return s;
}
shot('c012', { // "St. George has faced a choice like this before." — daytime St. George, cliffs and town
  init(T) { const s = street(T, { look: 'day' }); s.m = motes(s.add, [0, 3, -30], 14); return s; },
  draw(s, t, i) { s.m(i.globalT); cam(s, t, i, [-30, 14, 6], [10, 2, -38], { push: 0.12, side: 4, fov: 44 }); },
  overlay(g, t) { placeTag(g, t, 'ST. GEORGE, UTAH'); },
});
shot('c013', { // "In 2025, when a dig site full of fossils" — the dig site wide, year tag
  init: digSite, draw(s, t, i) { s.crew.forEach((p, k) => p.act(i.globalT + k, 'idle')); cam(s, t, i, [-14, 7, -16], [0, 0, -31], { push: 0.15, side: 2, fov: 42 }); },
  overlay(g, t) { placeTag(g, t, 'ST. GEORGE  ·  2025', { at: 0.1 }); },
});
shot('c014', { // "was about to be lost to new houses," — low past the prints to the house frames behind
  init: digSite, draw(s, t, i) { s.crew.forEach((p, k) => p.act(i.globalT + k, 'idle')); cam(s, t, i, [-4, 1.1, -24], [0, 2.4, -48], { push: 0.25, side: 1, fov: 40 }); },
});
shot('c015', { // "city leaders stepped in at the last minute." — the excavator bucket stops short over the prints
  init: digSite, draw(s, t, i) { const k = ease.out(prog(t, 0, 1.4)); s.ex.position.x = lerp(14, 9.2, k); s.ex.rotation.z = Math.sin(t * 20) * 0.004 * (1 - k);
    s.crew.forEach((p, k2) => p.act(i.globalT + k2, 'idle')); cam(s, t, i, [-1, 2.2, -22], [6, 1.4, -30], { push: 0.15, side: 0.8, fov: 40 }); },
  overlay(g, t, i) { STAMP(g, t, 'STOP', E.W * 0.62, E.H * 0.32, '#e2352b', 1.3); },
});
shot('c016', { // "Crews pulled more than a thousand fossils out of the ground." — data card over the dig
  init: digSite, draw(s, t, i) { s.crew.forEach((p, k) => p.act(i.globalT + k, 'idle')); cam(s, t, i, [-8, 4, -24], [0, 0, -30], { push: 0.15, side: 1.5, fov: 42 }); },
  overlay(g, t) { dim(g, 0.3); dataCard(g, t, { big: '#+', n: 1000, lines: [['FOSSILS SAVED FROM A BUILDING SITE', ORANGE, 40], ['ST. GEORGE  ·  2025', CREAM, 36]], src: 'St. George, Utah, 2025' }); },
});
shot('c017', { // "This time, the council votes to protect you." — PROTECT IT picked, green ✓
  init(T) { return riverNight(T); },
  draw(s, t, i) { s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [-8, 2.2, MUD + 5], [0, 2.4, MUD - 1], { push: 0.2, side: 1, fov: 38 }); },
  overlay(g, t, i) { const p = wT(i, /protect/i, 1.6); choice(1, p)(g, t); STAMP(g, t, '✓ PROTECT', E.W * 0.3, E.H * 0.72, GREEN, p + 0.2); },
});
// the river trail by day: a fence along the north bank and the sign
function trail(T) { const W = stgeorge(T, { look: 'day' }), s = S(W); fence(W.add, -30, 30, MUD - 3); s.sign = sign(W.add, 1.5, MUD - 3.8); s.m = motes(W.add, [0, 2, MUD - 3], 8); return s; }
shot('c018', { // "The river trail gets a fence and a sign." — fence running along the bank, the sign
  init: trail, draw(s, t, i) { s.m(i.globalT); s.sign.paint(1); cam(s, t, i, [-6, 1.7, MUD + 0.5], [2, 1.3, MUD - 3.5], { push: 0.2, side: 1.2, fov: 40 }); },
});
shot('c019', { // "Tessa paints the sign." — Tessa (14) paints DINOSAUR CROSSING
  init(T) { const s = trail(T); s.tess = s.add(ruby(14)); s.tess.position.set(0.2, 0, MUD - 3.1); s.tess.rotation.y = Math.PI + 0.4;
    s.brush = s.add(mesh(new THREE.BoxGeometry(0.04, 0.04, 0.25), flat('#c8302c'), 0, 0, 0)); return s; },
  draw(s, t, i) { s.m(i.globalT); const k = prog(t, 0.2, i.dur - 0.2); s.sign.paint(0.25 + 0.75 * k); s.tess.act(i.globalT, 'idle');
    s.brush.position.set(0.5 + 2.4 * clamp(k) - 1.2 + Math.sin(t * 12) * 0.05, 1.55 + Math.sin(t * 16) * 0.2, MUD - 3.7); s.brush.rotation.x = Math.sin(t * 16) * 0.4;
    cam(s, t, i, [3.4, 1.6, MUD + 0.2], [0.6, 1.4, MUD - 3.6], { push: 0.2, side: 0.6, fov: 40 }); },
  overlay(g, t) { nameTag(g, t, 'TESSA', 'age 14', { at: 0.2 }); },
});

// ================= [14 · THE MATCH] =================
// the old photo: sepia print of a crested skull in rock
let _photo; const photoTex = () => _photo ||= canvasTex(800, 600, (c, w, h) => {
  c.fillStyle = '#c9b48e'; c.fillRect(0, 0, w, h); const R = rng(3); for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(${R() < 0.5 ? '60,40,20' : '255,240,210'},${0.05 + R() * 0.08})`; c.fillRect(R() * w, R() * h, 2 + R() * 4, 2 + R() * 4); }
  c.fillStyle = '#efe4cc'; c.strokeStyle = '#5a4026'; c.lineWidth = 5; c.beginPath(); // skull in profile with two crests, facing right
  c.moveTo(170, 360); c.lineTo(250, 250); c.lineTo(300, 150); c.lineTo(360, 240); c.lineTo(400, 140); c.lineTo(470, 250); c.lineTo(640, 300); c.lineTo(680, 340); c.lineTo(600, 350); c.lineTo(575, 330); c.lineTo(545, 352); c.lineTo(300, 400); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(300, 410); c.lineTo(640, 360); c.lineTo(620, 385); c.lineTo(310, 440); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#5a4026'; c.beginPath(); c.ellipse(330, 300, 38, 30, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(470, 310, 50, 26, 0.2, 0, 7); c.fill();
  c.strokeStyle = 'rgba(60,40,20,.35)'; c.lineWidth = 18; c.strokeRect(10, 10, w - 20, h - 20);
  c.fillStyle = '#3a2a18'; c.font = 'italic 700 34px Nunito'; c.fillText('Dilophosaurus wetherilli — holotype, 1940', 40, h - 40); });
function photoBoard(w = 1.0) { const g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(w + 0.06, w * 0.75 + 0.06, 0.02), flat('#2a2a2a'), 0, 0, -0.012)); g.add(mesh(new THREE.PlaneGeometry(w, w * 0.75), new THREE.MeshStandardMaterial({ map: photoTex(), roughness: 0.8 }), 0, 0, 0.001, false)); return g; }
// the scientists on the trail by day
function sciTrail(T, n = 3) { const s = trail(T); s.sign.paint(1); s.sci = []; for (let k = 0; k < n; k++) s.sci.push(s.add(paleo(1.72 + k * 0.05))); return s; }
shot('c020', { // "Then the scientists come." — three scientists walk up the river trail toward the camera
  init(T) { return sciTrail(T); },
  draw(s, t, i) { s.m(i.globalT); s.sci.forEach((p, k) => { p.position.set(-14 + 1.3 * t + k * 1.3, 0, MUD - 4.6 - (k % 2) * 1.1 + k * 0.1); p.rotation.y = Math.PI / 2; p.act(i.globalT + k * 0.3, 'walk'); });
    cam(s, t, i, [-1, 1.5, MUD - 6.5], [-10, 1.2, MUD - 4.6], { push: 0.15, side: 0.6, fov: 40 }); },
});
shot('c021', { // "They bring photos of the first Dilophosaurus ever found." — a scientist lifts the old photo
  init(T) { const s = sciTrail(T, 1); s.p = s.sci[0]; s.p.position.set(-4, 0, MUD - 5); s.p.rotation.y = 0.3; s.ph = s.add(photoBoard(0.9)); return s; },
  draw(s, t, i) { s.m(i.globalT); s.p.act(i.globalT, 'idle'); const k = ease.out(prog(t, 0.1, 1.0)); s.ph.position.set(-3.75, lerp(1.0, 1.45, k), MUD - 4.55); s.ph.rotation.set(-0.1 * (1 - k), 0.3, 0);
    cam(s, t, i, [-2.8, 1.5, MUD - 2.6], [-3.75, 1.4, MUD - 4.6], { push: 0.25, side: 0.3, fov: 36 }); },
  overlay(g, t) { nameTag(g, t, 'THE FIRST DILOPHOSAURUS', 'photo of the 1940 find', { at: 0.9 }); },
});
// northern Arizona: open desert by day (no river in view), sepia
function desert(T) { const W = stgeorge(T, { look: 'day', seed: 21 }), s = S(W); s.m = motes(W.add, [0, 2, -40], 20); return s; }
const sepia = g => { g.save(); g.globalCompositeOperation = 'color'; g.fillStyle = 'rgba(150,110,60,.55)'; g.fillRect(0, 0, E.W, E.H); g.restore(); };
shot('c022', { // "In 1940, a Navajo man named Jesse Williams found its bones" — card over the desert
  init: desert, draw(s, t, i) { s.m(i.globalT); cam(s, t, i, [0, 6, -20], [10, 2, -120], { push: 0.1, side: 3, fov: 44 }); },
  overlay(g, t) { sepia(g); dim(g, 0.25); dataCard(g, t, { big: '1940', lines: [['JESSE WILLIAMS', '#fff', 54], ['near Tuba City, Arizona', ORANGE, 40]], src: 'Welles 1954 · found on Navajo land, northern Arizona', at: 0.05 }); },
});
shot('c023', { // "near Tuba City, in northern Arizona." — aerial with a pin
  init: desert, draw(s, t, i) { s.m(i.globalT); cam(s, t, i, [-60, 90, 40], [20, 0, -80], { push: 0.2, side: 10, fov: 46 }); },
  overlay(g, t) { sepia(g); const k = ease.out(prog(t, 0.2, 0.6)), x = E.W / 2, y = E.H / 2 - 40 * (1 - k); g.save(); g.globalAlpha *= k; g.fillStyle = '#d9363e'; g.beginPath(); g.arc(x, y - 60, 30, Math.PI, 0); g.lineTo(x, y); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y - 60, 11, 0, 7); g.fill(); g.restore();
    nameTag(g, t, 'TUBA CITY', 'northern Arizona', { at: 0.5 }); },
});
shot('c024', { // "In 1970, your kind got its name. Dilophosaurus."
  init(T) { const W = museum(T), s = S(W); s.m = motes(W.add, [0, 1.5, 0], 4); return s; },
  draw(s, t, i) { s.m(i.globalT); cam(s, t, i, [0, 3.2, 3.4], [0, 0, 0], { push: 0.3, side: 1.2, fov: 42 }); },
  overlay(g, t, i) { dim(g, 0.3); dataCard(g, t, { big: '1970', lines: [['NAMED', CREAM, 40], ['DILOPHOSAURUS', ORANGE, 64]], src: 'Welles 1970', at: 0.05 }); },
});
// studio board: the dilo head in profile
function board(T, L = 3) { const s = studio(T), d = s.add(dilo(L)); d.rotation.y = Math.PI / 2; s.d = d; return s; }
shot('c025', { // "Two-crested lizard." — studio profile of the head, the crests up
  init(T) { return board(T); },
  draw(s, t, i) { s.d.pose(i.globalT, 'Idle'); const h = s.d.headAt(); cam(s, t, i, [h.x - 0.1, h.y + 0.05, 1.5], [h.x + 0.05, h.y + 0.02, 0], { push: 0.2, side: 0.3, fov: 34 }); s.c = toScreen(s.d.crestAt(), s.stage.camera); },
  overlay(g, t, i, s) { bigLabel(g, t, '"TWO-CRESTED LIZARD"', E.W / 2, 150, { at: 0.1, size: 84, color: '#2a2a2e' }); },
});
// by the river by day: the dilo on the mud flat
function riverDay(T, look = 'day') { const W = stgeorge(T, { look }), s = S(W); s.d = s.add(dilo(7)); s.d.position.set(0, 0, MUD); s.d.rotation.y = Math.PI / 2; s.m = motes(W.add, [0, 2, MUD], 10); return s; }
shot('c026', { // "They hold the photos up next to you." — a scientist raises the photo, the dilo beyond
  init(T) { const s = riverDay(T); s.d.position.set(4, 0, MUD + 0.5); s.d.rotation.y = -Math.PI / 2 - 0.5; s.p = s.add(paleo(1.75)); s.p.position.set(-4, 0, MUD - 2); s.p.rotation.y = Math.PI / 2 - 0.3; s.ph = s.add(photoBoard(0.9)); return s; },
  draw(s, t, i) { s.m(i.globalT); s.d.pose(i.globalT, 'Idle'); s.p.act(i.globalT, 'idle'); const k = ease.out(prog(t, 0, 0.8)); s.ph.position.set(-3.5, lerp(1.1, 1.6, k), MUD - 1.8); s.ph.rotation.y = -0.9;
    cam(s, t, i, [-8, 1.6, MUD - 6], [0, 1.9, MUD], { push: 0.15, side: 0.8, fov: 40 }); },
});
// comparison board: the fossil cast (bone white, left) and you (right), head to head on the studio floor
const BL = 3;
function compare(T) { const s = studio(T); s.f = s.add(dilo(BL, { notch: false, color: '#e6dcc4' })); s.d = s.add(dilo(BL)); s.f.rotation.y = Math.PI / 2; s.d.rotation.y = -Math.PI / 2; s.f.position.x = -1.65; s.d.position.x = 1.65; s.m = motes(s.add, [0, 1, 0], 2, 60, '#b0a898'); return s; }
function compareDraw(s, t, i, push = 0.2) { s.m(i.globalT); s.f.pose(0.4, 'Idle'); s.d.pose(i.globalT, 'Idle'); const a = s.f.headAt(), b = s.d.headAt(), c = a.clone().add(b).multiplyScalar(0.5);
  cam(s, t, i, [c.x, c.y + 0.1, 2.3], [c.x, c.y - 0.02, 0], { push, side: 0.3, fov: 36 }); }
// one label, two leader lines (one to each head)
function twinTag(g, t, a, b, to, str, at = 0.2) { leaderTag(g, t, a, to, str, at); leaderTag(g, t, b, to, str, at); }
const snout = (d, k = 0.06) => { const h = d.headAt(), q = d.getWorldQuaternion(new THREE.Quaternion()), f = V(0, 0, 1).applyQuaternion(q); return h.add(f.multiplyScalar(k * BL)).add(V(0, -0.012 * BL, 0)); };
shot('c027', { // "Same skull."
  init: compare, draw(s, t, i) { compareDraw(s, t, i); const c = s.stage.camera; s.a = toScreen(s.f.headAt().add(V(0.05, 0, 0)), c); s.b = toScreen(s.d.headAt().add(V(-0.05, 0, 0)), c); },
  overlay(g, t, i, s) { text(g, 'FOSSIL', E.W * 0.22, 110, { size: 44, weight: 900, font: 'Nunito', color: '#6a6258' }); text(g, 'YOU', E.W * 0.78, 110, { size: 44, weight: 900, font: 'Nunito', color: '#6a6258' }); twinTag(g, t, s.a, s.b, [E.W / 2, E.H * 0.8], 'SAME SKULL', 0.1); },
});
shot('c028', { // "Same notched upper jaw."
  init: compare, draw(s, t, i) { compareDraw(s, t, i, 0.35); const c = s.stage.camera; s.a = toScreen(snout(s.f), c); s.b = toScreen(snout(s.d), c); },
  overlay(g, t, i, s) { twinTag(g, t, s.a, s.b, [E.W / 2, E.H * 0.82], 'NOTCHED UPPER JAW', 0.1); },
});
shot('c029', { // "Same two crests."
  init: compare, draw(s, t, i) { compareDraw(s, t, i, 0.3); const c = s.stage.camera; s.a = toScreen(s.f.crestAt(), c); s.b = toScreen(s.d.crestAt(), c); },
  overlay(g, t, i, s) { twinTag(g, t, s.a, s.b, [E.W / 2, E.H * 0.16], 'TWO CRESTS', 0.1); },
});
shot('c030', { // "It's a match." — green ✓ MATCH
  init: compare, draw(s, t, i) { compareDraw(s, t, i, -0.25); },
  overlay(g, t, i) { STAMP(g, t, '✓ MATCH', E.W / 2, E.H * 0.2, GREEN, wT(i, /match/i, 0.3)); },
});

// ================= [15 · THE ANSWERS] =================
shot('c031', { // "So, would you survive?"
  init(T) { return riverDay(T); },
  draw(s, t, i) { s.m(i.globalT); s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [-6, 2, MUD + 8], [0, 2.2, MUD], { push: 0.15, side: 1, fov: 40 }); },
  overlay(g, t) { dim(g, 0.2); answer(g, t, 'WOULD YOU SURVIVE?'); },
});
shot('c032', { // "Yes. But only just."
  init(T) { return riverDay(T); },
  draw(s, t, i) { s.m(i.globalT); s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [-4.5, 2, MUD + 6.5], [0, 2.4, MUD], { push: 0.15, side: 1, fov: 40 }); },
  overlay(g, t, i) { dim(g, 0.2); answer(g, t, 'WOULD YOU SURVIVE?', 'YES', { at: -1, aAt: 0, sub: 'only just' }); STAMP(g, t, '✓', E.W / 2 + 420, E.H / 2 - 40, GREEN, 0.15); },
});
// quick recap shots
shot('c033', { // "A bull," — the bull in its dusk pasture
  init(T) { const W = stgeorge(T, { look: 'dusk' }), s = S(W); s.b = s.add(creature('bull', { length: 2.8, ground: true })); s.b.position.set(0, 0, -4); s.b.rotation.y = 0.6; fence(W.add, -10, 10, -1); return s; },
  draw(s, t, i) { s.b.pose(i.globalT, 'Idle'); cam(s, t, i, [3.5, 1.3, 0.5], [0, 1.1, -4], { push: 0.3, side: 0.6, fov: 40 }); },
});
shot('c034', { // "a thornbush" — the thornbush that sheltered you
  init(T) { const W = stgeorge(T, { look: 'dusk' }), s = S(W); thornbush(W.add, 0, -3, 1.8); s.m = motes(W.add, [0, 1, -3], 4, 60); return s; },
  draw(s, t, i) { s.m(i.globalT); cam(s, t, i, [3, 1.2, 1.5], [0, 0.8, -3], { push: 0.35, side: 0.6, fov: 40 }); },
});
shot('c035', { // "and a cottonwood tree saved your life." — the cottonwood by the river, you under it
  init(T) { const s = riverDay(T); cottonwood(s.add, 0, MUD - 3, 15); s.d.position.set(2, 0, MUD - 1.5); s.d.rotation.y = -Math.PI / 2; return s; },
  draw(s, t, i) { s.m(i.globalT); s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [-14, 3, MUD + 9], [0, 5, MUD - 3], { push: 0.15, side: 2, fov: 44 }); },
  overlay(g, t) { STAMP(g, t, 'SAVED YOUR LIFE', E.W / 2, E.H * 0.18, ORANGE, 1.2); },
});
shot('c036', { // "How long would you last?"
  init(T) { return riverNight(T); },
  draw(s, t, i) { s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [-8, 2.5, MUD + 6], [0, 2.2, MUD - 1], { push: 0.15, side: 1, fov: 40 }); },
  overlay(g, t) { dim(g, 0.2); answer(g, t, 'HOW LONG?'); },
});
// nights counter card: 9 YEARS then the nights count up
function nightsCard(g, t, i, { from = 0, to = 3000, at = 0.1, plus = true } = {}) {
  const k = ease.out(prog(t, at, at + 0.4)); if (k <= 0) return; zoomed(g, t, () => { const w = 1000, h = 360, x = E.W / 2 - w / 2, y = E.H / 2 - h / 2;
    g.save(); g.globalAlpha *= k; g.fillStyle = CARD; g.beginPath(); g.roundRect(x, y, w, h, 28); g.fill(); g.restore();
    text(g, '9 YEARS', E.W / 2, y + 90, { size: 90, weight: 900, font: 'Nunito', color: '#fff', alpha: k });
    const v = Math.round(lerp(from, to, ease.out(prog(t, wT(i, /thousand/i, 0.9) - 0.4, i.dur - 0.2)))); text(g, `${v.toLocaleString('en-US')}${plus ? '+' : ''} NIGHTS`, E.W / 2, y + 230, { size: 76, weight: 900, font: 'Nunito', color: ORANGE, alpha: k * ease.out(prog(t, 0.8, 1.1)) });
    text(g, 'our guess', E.W / 2, y + 310, { size: 28, weight: 700, font: 'Nunito', color: '#9aa0aa', alpha: k }); });
}
shot('c037', { // "Nine years so far. More than three thousand nights."
  init(T) { return riverNight(T); },
  draw(s, t, i) { s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [-6, 2.5, MUD + 5], [0, 2.2, MUD - 1], { push: 0.2, side: 1, fov: 40 }); },
  overlay(g, t, i) { dim(g, 0.3); nightsCard(g, t, i); },
});
shot('c038', { // "And counting." — under the stars, you rest; the nights keep ticking
  init(T) { const s = riverNight(T); s.d.position.set(0, 0, MUD - 2); s.d.rotation.y = 0.9; return s; },
  draw(s, t, i) { s.d.pose(i.globalT, 'Sit'); cam(s, t, i, [-9, 1.2, MUD + 4], [0, 4, MUD - 2], { push: 0.1, side: 1.5, fov: 48 }); },
  overlay(g, t) { const v = 3287 + Math.floor(t * 2.2); g.save(); g.fillStyle = 'rgba(30,30,36,.9)'; g.beginPath(); g.roundRect(E.W - 470, 50, 410, 80, 40); g.fill(); g.restore(); text(g, `NIGHT ${v.toLocaleString('en-US')}`, E.W - 265, 91, { size: 44, weight: 900, font: 'Nunito', color: ORANGE }); },
});
shot('c039', { // "And what happens next?"
  init(T) { const s = street(T, { look: 'dusk' }); return s; },
  draw(s, t, i) { cam(s, t, i, [-24, 6, -20], [4, 1.5, -36], { push: 0.15, side: 2, fov: 42 }); },
  overlay(g, t) { dim(g, 0.2); answer(g, t, 'WHAT HAPPENS NEXT?'); },
});
shot('c040', { // "A whole town decides to protect you." — the fenced trail and the sign at dusk
  init(T) { const W = stgeorge(T, { look: 'dusk' }), s = S(W); fence(W.add, -30, 30, MUD - 3); s.sign = sign(W.add, 1.5, MUD - 3.8); s.sign.paint(1); s.d = s.add(dilo(7)); s.d.position.set(-6, 0, MUD + 1); s.d.rotation.y = Math.PI / 2 + 0.3; return s; },
  draw(s, t, i) { s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [-1, 1.6, MUD + 0.2], [-3, 1.8, MUD - 3], { push: 0.1, side: 1.5, fov: 46 }); },
  overlay(g, t) { answer(g, t, 'WHAT HAPPENS NEXT?', 'A TOWN PROTECTS YOU', { at: -1, aAt: 0.1 }); },
});
