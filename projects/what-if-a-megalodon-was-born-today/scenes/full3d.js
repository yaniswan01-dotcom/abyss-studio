// Every shot of the full video that isn't hand-built in shots3d.js: data-driven from story/shots.json (fields tpl + p).
// p.w world · p.a actors (3D animal models) · p.props · p.c camera · p.o overlays. Times in p are seconds into the shot.
import * as THREE from 'three';
import { registerShot, E, ease, prog, lerp, clamp, text, rr, shake, alpha } from '/engine/core.js';
import { canvasTex, mat } from '/engine/three-kit.js';
import { stampBox, nameTag, bigLabel, leaderTag, lessonTag, ageTag, scorePill, choiceMenu } from '/engine/hud2d.js';
import { creature, school, grid } from '/project/scenes/models.js';
import { realize, seaFloor, kelp } from '/project/scenes/real.js';
import { bay, under, studio, kayaker, boat, person, toScreen } from '/project/scenes/sea3d.js';

const PLAN = (await (await fetch('/project/story/shots.json')).json()).shots.filter(s => s.tpl);
const V3 = a => new THREE.Vector3(...a), ORANGE = '#f2a33a', RED = '#e2352b', CREAM = '#fff7ea';
const flat = c => mat(c, { flat: true, roughness: 0.9 });
const M = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, typeof m === 'string' ? flat(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const EASE = { io: ease.inOut, lin: k => k, out: ease.out, in: k => k * k };

// ---------- worlds ----------
function world(T, p) {
  const w = p.w || 'uw';
  if (w === 'sea' || w === 'beach') {
    const W = bay(T, { fog: p.fog || [80, 520], shadowSize: p.shadow || 14 }), st = W.st;
    if (w === 'beach') { st.add(M(new THREE.BoxGeometry(400, 1, 60), '#e6d2a6', 0, -0.42, 28)); for (let i = 0; i < 6; i++) st.add(M(new THREE.SphereGeometry(0.6 + (i % 3) * 0.3, 7, 5), '#7d7468', -14 + i * 6.3, -0.2, -3 + (i % 2) * 3)); }
    return { st, update: W.update };
  }
  if (w === 'uw') {
    const U = under(T, { fog: p.fog || [4, 46], fogColor: p.dark ? '#06202c' : undefined }), st = U.st, ups = [U.update];
    if (p.floor !== false) st.add(seaFloor(p.floor ?? -16, p.dark));
    if (p.kelp) { const K = []; for (let i = 0; i < p.kelp; i++) { const x = -24 + ((i * 37) % 48), z = -14 + ((i * 53) % 30) - (i % 3) * 4, k = kelp(10 + (i % 5) * 1.6, i + 1); k.position.set(x, p.floor ?? -16, z); st.add(k); K.push(k); }
      ups.push(t => K.forEach(k => k.sway(t))); }
    if (p.canyon) for (const s of [-1, 1]) st.add(M(new THREE.BoxGeometry(30, 60, 200), '#1c3440', s * 34, -40, -40));
    return { st, update: t => ups.forEach(f => f(t)) };
  }
  if (w === 'tank') { // aquarium gallery: dark room, glowing tank
    const st = T.stage({ sky: '#0d1a22', fog: false, keyColor: '#9fe0ff', keyIntensity: 1.6, keyPos: [0, 9, 6], ambient: 1.0, ambientSky: '#6fb6d6', shadowSize: 10, bloom: 0.35 }); realize(st, 'studio');
    const fl = st.add(M(new THREE.PlaneGeometry(60, 60), '#1b2228')); fl.rotation.x = -Math.PI / 2;
    st.add(M(new THREE.BoxGeometry(14, 6, 6), new THREE.MeshStandardMaterial({ color: '#2fa3c8', transparent: true, opacity: 0.32, roughness: 0.1 }), 0, 3, -4));
    st.add(M(new THREE.BoxGeometry(14.2, 0.3, 6.2), '#222', 0, 6.1, -4), M(new THREE.BoxGeometry(14.2, 0.3, 6.2), '#222', 0, 0.15, -4));
    for (let i = 0; i < 6; i++) { const pp = st.add(person({ shirt: ['#3a3358', '#4a5a70', '#6a4a40'][i % 3] })); pp.position.set(-5 + i * 2, 0, 1.8 + (i % 2) * 0.6); pp.rotation.y = Math.PI; }
    return { st, update: () => {} };
  }
  const S = studio(T), st = S.st; // studio + shop
  if (w === 'shop') { st.add(M(new THREE.PlaneGeometry(40, 14), '#d9c4a0', 0, 7, -3)); st.add(M(new THREE.BoxGeometry(6, 1, 2), '#7a5134', 0, 0.5, 0));
    for (const y of [2.4, 3.6]) st.add(M(new THREE.BoxGeometry(8, 0.1, 0.6), '#7a5134', 0, y, -2.7));
    for (let i = 0; i < 8; i++) st.add(M(new THREE.BoxGeometry(0.4, 0.5, 0.3), ['#2c6fb0', '#e2352b', '#f2c21a', '#3a9a5a'][i % 4], -3.2 + i * 0.9, 2.7 + (i % 2) * 1.2, -2.6)); }
  return { st, update: () => {} };
}

// ---------- props ----------
function card(lines, w = 1.6, h = 0.9) {
  const tex = canvasTex(512, 288, (g, W, H) => { g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, W, H); g.strokeStyle = '#7a5134'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
    lines.forEach((s, i) => { g.fillStyle = i ? '#3a2a1e' : '#b8281f'; g.font = `900 ${i ? 38 : 64}px Nunito`; g.textAlign = 'center'; g.fillText(s, W / 2, 90 + i * 62); }); });
  return M(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
}
const burgers = n => { const cols = Math.ceil(Math.sqrt(n * 1.6)); return grid('burger', n, { length: 0.22, ground: true }, i => [(i % cols) * 0.32 - cols * 0.16, 0, Math.floor(i / cols) * 0.32]); };
const tubs = n => grid('tub', n, { length: 1.6, ground: true }, i => [(i % 10) * 1.7 - 7.6, 0, Math.floor(i / 10) * 0.95]);
const heli = () => creature('heli', { length: 10, outline: 0.004 });
const tooth = (len = 1) => creature('tooth', { length: len, outline: 0.006 });
function prop(st, q) {
  const k = q.k, at = q.at || [0, 0, 0]; let o;
  if (k === 'kayak') { o = kayaker(); if (q.empty) { o.parts.person.visible = false; o.parts.pad.visible = false; } }
  else if (k === 'boat') { o = boat(); for (let i = 0; i < 8; i++) { const pp = person({ shirt: ['#e8562e', '#2c6fb0', '#f2c21a', '#3a9a5a'][i % 4] }); pp.position.set(i % 2 ? 1.2 : -1.2, 0.95, -4 + i * 1.1); pp.rotation.y = i % 2 ? Math.PI / 2 : -Math.PI / 2; o.add(pp); } }
  else if (k === 'heli') o = heli();
  else if (k === 'school') o = school(q.n || 120, { r: q.r || 3 });
  else if (k === 'tooth') o = tooth();
  else if (k === 'card') o = card(q.lines || ['EXTINCT'], q.w, q.h);
  else if (k === 'burgers') o = burgers(q.n || 300);
  else if (k === 'tubs') o = tubs(q.n || 60);
  else if (k === 'person') o = person(q.look || {});
  else if (k === 'eggs') { o = new THREE.Group(); for (let i = 0; i < (q.n || 6); i++) { const e = M(new THREE.SphereGeometry(0.25, 14, 10), new THREE.MeshStandardMaterial({ color: '#e8d8a0', transparent: true, opacity: 0.8, roughness: 0.3 }), (i % 3) * 0.7 - 0.7, 0.3, Math.floor(i / 3) * 0.7); e.scale.set(1, 0.8, 1.5); o.add(e); } }
  else if (k === 'strata') { o = new THREE.Group(); ['#c8a878', '#8a6a4a', '#b09068', '#6a5038'].forEach((c, i) => o.add(M(new THREE.BoxGeometry(6, 0.6, 2), c, 0, 0.3 + i * 0.6, 0)));
    for (let i = 0; i < 9; i++) { const tt = tooth(0.25 + (i % 2) * 0.1); tt.position.set(-2.6 + i * 0.65, 0.9 + (i % 3) * 0.55, 1.02); tt.rotation.z = (i % 4) * 0.7; o.add(tt); } }
  else if (k === 'bars') { o = new THREE.Group(); q.v.forEach((v, i) => o.add(M(new THREE.BoxGeometry(0.9, v, 0.9), q.c?.[i] || '#2c6fb0', i * 1.6, v / 2, 0))); }
  else if (k === 'slab') o = M(new THREE.BoxGeometry(...(q.size || [4, 2.4, 0.1])), q.c || '#2a3038');
  else if (k === 'ped') o = M(new THREE.CylinderGeometry(0.9, 1, 0.5, 20), '#d8d2c6', 0, 0.25, 0);
  else if (k === 'glass') o = M(new THREE.BoxGeometry(...(q.s || [6, 3, 3])), new THREE.MeshStandardMaterial({ color: '#2fa3c8', transparent: true, opacity: 0.25, roughness: 0.1 }));
  o.position.set(...at); if (q.rot) o.rotation.y = q.rot; if (q.s && k !== 'glass' && k !== 'slab') o.scale.setScalar(q.s); st.add(o); return o;
}

// ---------- actors ----------
function actor(st, a) {
  const o = creature(a.n, { length: a.L || 2, ground: a.ground, outline: a.ol ?? (a.L > 6 ? 0.004 : 0.006), color: a.color });
  if (a.scar) o.add(M(new THREE.BoxGeometry(0.16, 0.012, 0.012), '#f0d6cc', 0.06, 0.06, 0.36)).rotation.y = 0.5;
  if (a.tag) o.add(M(new THREE.BoxGeometry(0.008, 0.03, 0.02), '#ff7a1a', 0, 0.12, -0.02));
  st.add(o); return o;
}
function place(o, a, t, dur) {
  const f = a.from || [0, 0, 0], to = a.to || f, k = (EASE[a.e] || EASE.io)(prog(t, a.t0 || 0, a.t1 ?? dur));
  o.position.set(lerp(f[0], to[0], k), lerp(f[1], to[1], k), lerp(f[2], to[2], k));
  const moving = to.some((v, i) => Math.abs(v - f[i]) > 0.01);
  o.rotation.y = a.yaw ?? (moving ? Math.atan2(to[0] - f[0], to[2] - f[2]) : Math.PI / 2);
  if (a.orbit) { const [cx, cz, r, w, ph] = a.orbit, g = ph + w * t; o.position.x = cx + r * Math.sin(g); o.position.z = cz + r * Math.cos(g); o.rotation.y = Math.atan2(w * Math.cos(g), -w * Math.sin(g)); }
  if (a.turn) o.rotation.y += a.turn * ease.inOut(prog(t, a.tt0 || 0, a.tt1 || dur));
  if (a.bob) o.position.y += Math.sin(t * 1.3 + (a.ph || 0)) * a.bob;
  if (a.bite) o.bite(Math.sin(Math.PI * prog(t, a.bite[0], a.bite[0] + (a.bite[1] || 0.8)))); else o.bite(0);
  o.pose(t + (a.ph || 0), a.clip, a.sp ?? 1);
  if (!o.parts.mixer._actions.length || a.sway) o.parts.turn.rotation.z = Math.sin(t * 2.2 + (a.ph || 0)) * 0.03; // models without a swim clip still breathe
}

// ---------- camera ----------
function cam(s, t, dur) {
  const c = s.p.c || {}, camera = s.st.camera, k = (EASE[c.e] || EASE.io)(prog(t, c.t0 || 0, c.t1 ?? dur));
  let pos, look;
  if (c.on !== undefined) { // relative to actor `on`
    const o = s.A[c.on], L = (s.p.a[c.on].L || 2), y = o.rotation.y, f = new THREE.Vector3(Math.sin(y), 0, Math.cos(y)), r = new THREE.Vector3(Math.cos(y), 0, -Math.sin(y)), P = o.position.clone();
    const rel = v => P.clone().addScaledVector(r, v[0] * L).add(new THREE.Vector3(0, v[1] * L, 0)).addScaledVector(f, v[2] * L);
    pos = rel((c.p || [2.4, 0.2, 0]).map((v, i) => lerp(v, (c.p2 || c.p || [2.4, 0.2, 0])[i], k))); look = rel(c.l || [0, 0, 0.1]);
  } else { const p1 = c.p || [0, 2, 10], p2 = c.p2 || p1, l1 = c.l || [0, 0, 0], l2 = c.l2 || l1; pos = V3(p1.map((v, i) => lerp(v, p2[i], k))); look = V3(l1.map((v, i) => lerp(v, l2[i], k))); }
  if (c.sh) { const [x, y] = shake(t, c.sh * prog(t, c.sht || 0, (c.sht || 0) + 0.1) * (1 - prog(t, (c.sht || 0) + (c.shd || 9), (c.sht || 0) + (c.shd || 9) + 0.4)), 2.5); pos.x += x; pos.y += y; }
  camera.position.copy(pos); camera.lookAt(look); const fov = c.fov || 40; if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
}

// ---------- overlays ----------
const X = v => (v <= 1 ? v * E.W : v), Y = v => (v <= 1 ? v * E.H : v);
function phone(g, t, q) {
  const pw = 500, ph = 880, px = E.W * 0.34 - pw / 2, py = (E.H - ph) / 2, k = ease.out(prog(t, q.at || 0, (q.at || 0) + 0.35)); if (k <= 0) return;
  g.save(); g.globalAlpha = k; g.beginPath(); g.rect(0, 0, E.W, E.H); g.roundRect(px, py, pw, ph, 46); g.fillStyle = 'rgba(20,22,28,.92)'; g.fill('evenodd');
  rr(g, px - 14, py - 14, pw + 28, ph + 28, 58); g.lineWidth = 16; g.strokeStyle = '#0d0d10'; g.stroke();
  if (q.views) text(g, q.views, px + 30, py + ph - 70, { size: 36, color: '#fff', weight: 900, align: 'left', font: 'Nunito' });
  (q.cm || []).forEach((c, i) => { const kk = ease.out(prog(t, (q.cat || 0.4) + i * (q.gap || 0.7), (q.cat || 0.4) + i * (q.gap || 0.7) + 0.3)); if (kk <= 0) return; g.save(); g.globalAlpha = k * kk; g.font = '800 36px Nunito';
    const w = g.measureText(c).width + 50, x = px + pw + 60, y = py + 140 + i * 140; rr(g, x, y, w, 80, 40); g.fillStyle = '#f4f1ea'; g.fill(); text(g, c, x + 25, y + 40, { size: 36, color: '#222', weight: 800, align: 'left', font: 'Nunito' }); g.restore(); });
  g.restore();
}
function lessonCard(g, t, q) {
  const k = ease.out(prog(t, q.at || 0, (q.at || 0) + 0.35)); if (k <= 0) return; g.save(); g.globalAlpha = k; g.translate(E.W / 2, E.H / 2); g.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k);
  rr(g, -640, -150, 1280, 300, 28); g.fillStyle = 'rgba(30,32,40,.93)'; g.fill(); text(g, `LESSON ${q.n}`, 0, -62, { size: 60, color: ORANGE, weight: 900, font: 'Nunito' });
  text(g, q.s, 0, 40, { size: q.s.length > 28 ? 52 : 70, color: CREAM, weight: 900, font: 'Nunito' }); g.restore();
}
function overlay(g, t, s) {
  for (const q of s.p.o || []) {
    const at = q.at || 0; if (t < at || (q.to && t > q.to)) continue;
    g.save(); if (q.to) g.globalAlpha = clamp((q.to - t) / 0.3); // fade out instead of popping off
    try {
    if (q.k === 'stamp') stampBox(g, t, q.s, X(q.x ?? 0.5), Y(q.y ?? 0.8), { at, color: q.c || ORANGE, size: q.z || 66 });
    else if (q.k === 'big') bigLabel(g, t, q.s, X(q.x ?? 0.5), Y(q.y ?? 0.22), { at, size: q.z || 96, sub: q.sub || '', color: q.c || CREAM });
    else if (q.k === 'name') nameTag(g, t, q.s, q.sub || '', { at });
    else if (q.k === 'lesson') lessonTag(g, t, { n: q.n, at });
    else if (q.k === 'les') lessonCard(g, t, q);
    else if (q.k === 'age') ageTag(g, t, { age: q.s, size: q.sub || '', fill: q.f ?? 0.3, at });
    else if (q.k === 'score') scorePill(g, t, { left: q.l || 'LOCALS', right: q.r || 'YOU', a: q.a, b: q.b, at, big: q.big });
    else if (q.k === 'menu') choiceMenu(g, t, { title: q.title, options: q.opts, pick: q.pick ?? -1, pickAt: q.pickAt ?? 1, at, x: X(q.x ?? 0.08), y: Y(q.y ?? 0.2) });
    else if (q.k === 'phone') phone(g, t, q);
    else if (q.k === 'title') { const a = clamp(Math.min((t - at) / 0.3, ((q.to || 99) - t) / 0.3)); g.save(); g.globalAlpha = a;
      text(g, q.s, E.W / 2, Y(q.y ?? 0.15), { size: q.z || 92, color: CREAM, weight: 900, font: 'Nunito', stroke: 16, strokeColor: 'rgba(20,40,60,.6)' });
      if (q.s2) text(g, q.s2, E.W / 2, Y(q.y ?? 0.15) + (q.z || 92) * 1.1, { size: q.z || 92, color: ORANGE, weight: 900, font: 'Nunito', stroke: 16, strokeColor: 'rgba(20,40,60,.6)' }); g.restore(); }
    else if (q.k === 'live') { rr(g, 60, 60, 190, 70, 12); g.fillStyle = RED; g.fill(); text(g, '● LIVE', 155, 96, { size: 40, color: '#fff', weight: 900, font: 'Nunito' });
      rr(g, 0, E.H - 150, E.W, 90, 0); g.fillStyle = 'rgba(20,22,28,.85)'; g.fill(); text(g, q.s || 'GIANT SHARK IN MONTEREY BAY?', 80, E.H - 105, { size: 46, color: '#fff', weight: 900, align: 'left', font: 'Nunito' }); }
    else if (q.k === 'count') { const v = Math.round(lerp(q.from || 0, q.v, ease.out(prog(t, at, at + (q.d || 1.2))))); bigLabel(g, 99, (q.pre || '') + v.toLocaleString('en-US') + (q.suf || ''), X(q.x ?? 0.5), Y(q.y ?? 0.22), { at: 0, size: q.z || 110, sub: q.sub || '', color: q.c || CREAM }); }
    else if (q.k === 'lead') { const tgt = q.a !== undefined ? s.A[q.a] : s.P[q.p]; if (!tgt) continue; const L = q.a !== undefined ? (s.p.a[q.a].L || 2) : 1;
      const w = tgt.position.clone().add(V3(q.off || [0, 0.15 * L, 0])); const [x, y] = toScreen(w, s.st.camera); leaderTag(g, t, [x, y], [x + (q.dx ?? 140), y + (q.dy ?? -170)], q.s, at); }
    } finally { g.restore(); }
  }
}

// ---------- register ----------
for (const sh of PLAN) {
  const p = sh.p || {}, dur = sh.end - sh.start;
  registerShot(sh.id, { kind: '3d',
    init(T) { const W = world(T, p), st = W.st; const A = (p.a || []).map(a => actor(st, a)); const P = {}; (p.props || []).forEach((q, i) => { P[q.id || i] = prop(st, q); }); return { stage: st, st, W, A, P, p }; },
    draw(s, t) { const tt = t + (p.t0 || 0); s.W.update(tt); (p.a || []).forEach((a, i) => place(s.A[i], a, t, dur));
      for (const [id, o] of Object.entries(s.P)) { const q = (p.props || []).find((x, i) => (x.id || i) == id); if (o.swim) o.swim(tt * (q.sp || 1)); if (o.paddle) { o.paddle(tt, q.rate ?? 0.5, q.amp ?? 0.6); o.position.y = Math.sin(tt * 1.3) * 0.04; }
        if (o.rotor) o.rotor.rotation.y = tt * 25; if (q.to) { const k = ease.inOut(prog(t, q.t0 || 0, q.t1 || dur)); o.position.set(...q.at.map((v, i) => lerp(v, q.to[i], k))); }
        if (q.spin) o.rotation.y = (q.rot || 0) + tt * q.spin; if (q.fall) { const k = ease.in(prog(t, q.fall[0], q.fall[1])); o.position.y = lerp(q.at[1], q.fall[2], k); o.rotation.z = k * 3; } }
      cam(s, t, dur); },
    overlay(g, t, info, s) { overlay(g, t, s); }
  });
}
