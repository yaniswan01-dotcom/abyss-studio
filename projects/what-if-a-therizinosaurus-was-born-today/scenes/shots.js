// Cold open + first data board (0–37.4 s), cut on the recorded voice (timeline/words.json). Shot time t is local; info.globalT is video time.
import * as THREE from 'three';
import { registerShot, E, ease, prog, lerp, clamp, text, rr } from '/engine/core.js';
import { nameTag, bigLabel, leaderTag, ageTag, stampBox } from '/engine/hud2d.js';
import { mat, canvasTex } from '/engine/three-kit.js';
import { realize } from '/project/scenes/real.js';
import { gobi, ger, corral, herd, hatchling, babyOnPath, boy, saxaul, onPath, mesh, ONE } from '/project/scenes/gobi.js';
import { creature } from '/project/scenes/models.js';

const ORANGE = '#f2a33a', RED = '#e2352b', V = (...a) => new THREE.Vector3(...a);
const shot = (id, def) => registerShot(id, { kind: '3d', ...def });
// eased push toward the target (push = share of the distance) plus a sideways drift (m): every shot moves
function dolly(cam, t, dur, p, l, { push = 0.15, side = 0.5, fov = 40 } = {}) {
  const k = ease.inOut(clamp(t / dur)), P = V(...p), L = V(...l), d = L.clone().sub(P), r = V(d.z, 0, -d.x).normalize();
  P.addScaledVector(d, push * k).addScaledVector(r, side * (k - 0.5));
  cam.position.copy(P); cam.lookAt(L); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
}
const toScreen = (v, cam) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * E.W, (1 - p.y) / 2 * E.H]; };
// the farm at dawn: ger, corral, goat line, Temuulen at the right gate post, the hatchling
function farm(T, o = {}) {
  const W = gobi(T, o); W.add(ger()).position.set(-10, 0, 7); W.add(corral());
  const H = herd(W.st, o), b = W.add(boy()); b.position.set(1.7, 0, 0.6); b.rotation.y = -Math.PI / 2;
  const baby = W.add(hatchling()); return { stage: W.st, W, H, b, baby };
}
const live = (s, G) => { s.H.update(G); s.baby.visible = G > ONE - 6; babyOnPath(s.baby, G); };
// goat count: ticks up while the last goats pass, 212 when the line ends, then "and one more"
const count = G => G < 6.16 ? Math.round(lerp(191, 212, ease.out(clamp((G - 2.3) / 3.86)))) : G < ONE ? 212 : 213;
function counter(g, G) {
  const v = count(G), hot = v === 213, pop = hot ? 1 + 0.25 * Math.max(0, 1 - (G - ONE) / 0.3) : 1;
  rr(g, E.W - 440, 50, 380, 124, 18); g.fillStyle = 'rgba(30,32,40,.9)'; g.fill();
  text(g, 'GOATS COUNTED', E.W - 250, 86, { size: 30, color: ORANGE, weight: 900, font: 'Nunito' });
  g.save(); g.translate(E.W - 250, 140); g.scale(pop, pop); text(g, String(v), 0, 0, { size: 70, color: hot ? RED : '#fff', weight: 900, font: 'Nunito' }); g.restore();
}

// s01 — aerial at dawn: ger, corral, a line of goats walking out
shot('s01', { init(T) { return farm(T); },
  draw(s, t, info) { live(s, info.globalT); dolly(s.stage.camera, t, 2.3, [24, 15, 30], [1, 0, 2], { push: 0.22, side: 4, fov: 40 }); },
  overlay(g, t) {
    text(g, 'WHAT IF A THERIZINOSAURUS', 70, 80, { size: 44, color: '#fff7ea', weight: 900, align: 'left', font: 'Nunito', stroke: 10, strokeColor: 'rgba(40,30,20,.55)' });
    text(g, 'WAS BORN TODAY?', 70, 130, { size: 44, color: ORANGE, weight: 900, align: 'left', font: 'Nunito', stroke: 10, strokeColor: 'rgba(40,30,20,.55)' });
    nameTag(g, t, 'NEMEGT BASIN, GOBI DESERT', 'Southern Mongolia · sunrise', { at: 0.4 }); } });
// s02 — at the gate: the goats come out, the boy counts
shot('s02', { init(T) { return farm(T); },
  draw(s, t, info) { live(s, info.globalT); dolly(s.stage.camera, t, 2.3, [4.6, 1.4, 6.2], [0, 0.6, -0.6], { push: 0.18, side: 0.8, fov: 42 }); },
  overlay(g, t, info) { counter(g, info.globalT); nameTag(g, t, 'TEMUULEN, 8', 'counts the goats every morning', { at: 0.2 }); } });
// s03 — side-on, low: the last goats pass the posts; the count lands on 212
shot('s03', { init(T) { return farm(T); },
  draw(s, t, info) { live(s, info.globalT); dolly(s.stage.camera, t, 2.6, [-3.4, 0.6, 2.2], [0.2, 0.45, 0.4], { push: 0.15, side: 0.6, fov: 42 }); },
  overlay(g, t, info) { counter(g, info.globalT); } });
// s04 — over the boy's shoulder: an empty gate, 212
shot('s04', { init(T) { return farm(T); },
  draw(s, t, info) { live(s, info.globalT); dolly(s.stage.camera, t, 2.6, [5.6, 1.0, 3.4], [-0.6, 0.5, -2.5], { push: 0.15, side: 0.4, fov: 38 }); },
  overlay(g, t, info) { counter(g, info.globalT); } });
// s05 — ground level in the gate: something small walks through; 213
shot('s05', { init(T) { return farm(T); },
  draw(s, t, info) { live(s, info.globalT); dolly(s.stage.camera, t, 1.8, [0.5, 0.28, 3.2], [0, 0.25, -1.5], { push: 0.25, side: 0.3, fov: 36 }); },
  overlay(g, t, info) { counter(g, info.globalT); stampBox(g, t, '+1', E.W - 520, 210, { at: ONE - info.globalT + t, color: RED, size: 50 }); } });
// s06 — reveal: low in front of it, walking at the camera; feathers
shot('s06', { init(T) { return farm(T); },
  draw(s, t, info) { live(s, info.globalT); const b = s.baby.position, c = s.stage.camera;
    dolly(c, t, 1.7, [b.x + 0.9, 0.32, b.z + 1.9], [b.x, 0.3, b.z], { push: 0.3, side: 0.4, fov: 34 }); },
  overlay(g, t, info, s) { const [x, y] = toScreen(s.baby.position.clone().add(V(0, 0.3, -0.12)), s.stage.camera); leaderTag(g, t, [x, y], [x + 260, y - 220], 'FEATHERS', 0.7); counter(g, info.globalT); } });
// s07 — close on the hands: claws it can barely lift
shot('s07', { init(T) { const s = farm(T); s.baby.position.set(-3, 0, 4); s.baby.rotation.y = 0.5; return s; },
  draw(s, t, info) { s.H.update(info.globalT); s.baby.pose(0.12 + 0.1 * Math.max(0, Math.sin(t * 2.6 - 0.6)), 'ArmsUp');
    const b = s.baby.position; dolly(s.stage.camera, t, 2.2, [b.x + 0.75, 0.3, b.z + 0.55], [b.x + 0.05, 0.22, b.z + 0.1], { push: 0.25, side: 0.15, fov: 34 }); },
  overlay(g, t, info, s) { const [x, y] = toScreen(s.baby.position.clone().add(V(0.06, 0.1, 0.18)), s.stage.camera); leaderTag(g, t, [x, y], [x - 300, y - 160], 'CLAWS', 0.85); } });
// s08 — "That's you": it stops and looks into the lens
shot('s08', { init(T) { const s = farm(T); s.baby.position.set(-3, 0, 4); return s; },
  draw(s, t, info) { s.H.update(info.globalT); s.baby.pose(t * 0.9, 'Look'); const b = s.baby.position;
    dolly(s.stage.camera, t, 2.4, [b.x - 0.2, 0.3, b.z + 1.5], [b.x, 0.38, b.z], { push: 0.3, side: 0.3, fov: 34 }); },
  overlay(g, t) { bigLabel(g, t, 'YOU', E.W * 0.72, E.H * 0.42, { at: 0.8, size: 120 }); ageTag(g, t, { age: 'DAY 1', size: 'smaller than a goat', fill: 0.02, at: 1.0 }); } });

// s09 — last night: moonlight, a saxaul bush, broken shells; tracks lead away toward the ger, two kilometres off
shot('s09', { init(T) {
    const W = gobi(T, { look: 'night', fog: [30, 260] }); W.st.scene.environmentIntensity = 0.12; const bush = W.add(saxaul(1.6, 4)), shell = mat('#e8e2d2', { roughness: 0.8 });
    for (let i = 0; i < 6; i++) { const e = W.add(mesh(new THREE.SphereGeometry(0.07, 14, 10, 0, 6.29, 0, 1.2 + (i % 3) * 0.4), shell, 0.5 + Math.cos(i * 1.7) * 0.25, 0.03, 0.4 + Math.sin(i * 1.7) * 0.2)); e.rotation.set(1.4 + i, i, 0.4 * i); e.material.side = THREE.DoubleSide; }
    const tr = mat('#3e3a3a'); for (let i = 0; i < 60; i++) { const z = 0.8 + i * 0.6, f = W.add(mesh(new THREE.CircleGeometry(0.04, 8), tr, 0.7 + Math.sin(i * 0.5) * 0.4 + (i % 2) * 0.12, 0.005, z, false)); f.rotation.x = -Math.PI / 2; }
    const glow = W.add(mesh(new THREE.SphereGeometry(1.2, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffc46a' }), 6, 1, 160, false)); const baby = W.add(hatchling()); baby.position.set(0.75, 0, 0.55); baby.rotation.y = 0.4;
    return { stage: W.st, baby, glow }; },
  draw(s, t) { s.baby.pose(t, 'Idle'); dolly(s.stage.camera, t, 2.5, [2.2, 0.5, -1.4], [0.6, 0.25, 1.4], { push: 0.25, side: 0.6, fov: 42 }); },
  overlay(g, t, info, s) { nameTag(g, t, 'LAST NIGHT', 'under a saxaul bush', { at: 0.2 }); const [x, y] = toScreen(V(6, 2.5, 160), s.stage.camera);
    if (t > 2.3) text(g, '2 KM TO THE GER →', E.W - 330, E.H * 0.42, { size: 46, color: ORANGE, weight: 900, font: 'Nunito', stroke: 8, strokeColor: 'rgba(0,0,0,.5)' }); } });

// s10 — map: Mongolia, the Gobi, the pin on the Nemegt Basin (2D board)
const MN = [[87.8, 49.1], [89.5, 49.8], [90.8, 50.5], [92.5, 50.8], [94.3, 50.5], [96.5, 49.9], [98.2, 50.4], [98.0, 51.6], [100.0, 51.7], [102.1, 51.3], [102.4, 50.3], [104.5, 50.3], [106.6, 50.3], [108.4, 49.3], [110.7, 49.1], [112.5, 49.6], [114.4, 50.2], [116.7, 49.8], [116.0, 48.0], [117.8, 47.7], [119.7, 47.0], [119.9, 46.7], [117.4, 46.6], [116.0, 45.7], [114.0, 44.9], [112.0, 45.1], [111.0, 44.3], [111.9, 43.7], [110.0, 42.6], [107.5, 42.4], [105.0, 41.6], [100.8, 42.6], [96.4, 42.7], [95.3, 44.3], [93.5, 44.9], [90.9, 45.3], [90.6, 46.6], [90.0, 47.8], [88.6, 48.2]];
export const NEMEGT = [101.0, 43.6];
registerShot('s10', { draw(g, t) { mongoliaMap(g, t); } });
// map board; route: draw a dashed line from the pin to route.to as t passes route.at..route.at+1.5
export function mongoliaMap(g, t, { from = [104, 46.8, 1], to = [NEMEGT[0], 44.2, 1.6], dur = 3.6, route = null, pinAt = 0.7, tag = true } = {}) {
  const e = ease.inOut(clamp(t / dur)), z = lerp(from[2], to[2], e), cx = lerp(from[0], to[0], e), cy = lerp(from[1], to[1], e);
  const P = ([lo, la]) => [E.W / 2 + (lo - cx) * 40 * z, E.H / 2 - (la - cy) * 60 * z];
  g.fillStyle = '#e9ddc6'; g.fillRect(0, 0, E.W, E.H);
  g.save(); g.beginPath(); MN.forEach((p, i) => { const [x, y] = P(p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath();
  g.fillStyle = '#c9a77c'; g.fill(); g.clip(); const gb = g.createLinearGradient(0, P([0, 42])[1], 0, P([0, 46])[1]); gb.addColorStop(0, 'rgba(176,120,70,.75)'); gb.addColorStop(1, 'rgba(176,120,70,0)'); g.fillStyle = gb; g.fillRect(0, 0, E.W, E.H); g.restore();
  g.save(); g.beginPath(); MN.forEach((p, i) => { const [x, y] = P(p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.lineWidth = 5; g.strokeStyle = '#5a4030'; g.stroke(); g.restore();
  const [gx, gy] = P([107, 43.1]); text(g, 'GOBI DESERT', gx, gy, { size: 34 * z ** 0.5, color: 'rgba(90,60,40,.7)', weight: 900, font: 'Nunito', spacing: 6 });
  const [ux, uy] = P([106.9, 47.9]); g.fillStyle = '#5a4030'; g.beginPath(); g.arc(ux, uy, 7, 0, 7); g.fill(); text(g, 'Ulaanbaatar', ux + 14, uy - 4, { size: 24, color: '#5a4030', weight: 800, align: 'left', font: 'Nunito' });
  const k = ease.out(clamp((t - pinAt) / 0.4)), [px, py] = P(NEMEGT);
  if (k > 0) { g.save(); g.translate(px, py - 70 * (1 - k)); g.globalAlpha = clamp(k * 2); g.fillStyle = RED; g.beginPath(); g.arc(0, -46, 22, 0, 7); g.moveTo(-18, -36); g.lineTo(0, 0); g.lineTo(18, -36); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -46, 8, 0, 7); g.fill(); g.restore(); }
  if (tag) nameTag(g, t, 'NEMEGT BASIN', 'southern Mongolia', { at: pinAt + 0.4, x: px + 40, y: py - 150 });
  if (route) { const k2 = clamp((t - route.at) / 1.5), pts = route.pts.map(P); g.save(); g.setLineDash([18, 14]); g.lineDashOffset = -t * 50; g.lineWidth = 8; g.strokeStyle = RED; g.lineCap = 'round'; g.beginPath();
    const n = pts.length - 1, f = k2 * n; for (let i = 0; i <= Math.floor(f) && i <= n; i++) i ? g.lineTo(...pts[i]) : g.moveTo(...pts[i]);
    if (f < n) { const i = Math.floor(f), u = f - i; g.lineTo(lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)); } g.stroke(); g.restore();
    if (k2 >= 1 && route.label) { const [x, y] = pts[n]; nameTag(g, t, route.label, route.sub || '', { at: route.at + 1.5, x: x - 140, y: y + 40 }); } }
  text(g, 'MONGOLIA', E.W / 2, 90, { size: 60, color: '#3a2a20', weight: 900, font: 'Nunito', spacing: 8 }); }

// s11 — the name: on a gravel rise against the sunrise
shot('s11', { init(T) { const W = gobi(T, { look: 'dawn' }); W.add(saxaul(1.2, 9)).position.set(-1.4, 0, -1); const baby = W.add(hatchling()); baby.rotation.y = 0.9; return { stage: W.st, baby }; },
  draw(s, t) { s.baby.pose(t, 'Idle'); const a = lerp(-0.5, 0.15, ease.inOut(clamp(t / 2.3))), c = s.stage.camera; c.position.set(Math.sin(a) * 1.7, 0.22, Math.cos(a) * 1.7); c.lookAt(0, 0.32, 0); c.fov = 36; c.updateProjectionMatrix(); },
  overlay(g, t) { bigLabel(g, t, 'THERIZINOSAURUS', E.W / 2, 170, { at: 0.65, size: 104, sub: '"SCYTHE LIZARD"' }); } });

// s12/s13 — the same valley 70 million years ago: rivers and forest; adults browsing
function cretaceous(T) {
  const W = gobi(T, { look: 'cretaceous', fog: [40, 380], mountains: true }), R = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  const river = W.add(mesh(new THREE.PlaneGeometry(26, 900), mat('#4f8fa6', { roughness: 0.15, metalness: 0.2 }), 10, 0.03, 0, false)); river.rotation.set(-Math.PI / 2, 0, 0.18);
  for (let i = 0; i < 160; i++) { const x = -150 + R(i, 1) * 300, z = -220 + R(i, 2) * 300; if (z > -6 || Math.abs(x - 10 - z * 0.18) < 14) continue; const h = 8 + R(i, 3) * 12;
    W.add(mesh(new THREE.CylinderGeometry(0.25, 0.45, h * 0.5, 6), mat('#5a4330'), x, h * 0.25, z)); W.add(mesh(new THREE.ConeGeometry(h * 0.22, h * 0.8, 7), mat(R(i, 4) < 0.5 ? '#2f5a35' : '#3e6b3a', { flat: true }), x, h * 0.62, z)); }
  for (let i = 0; i < 70; i++) W.add(mesh(new THREE.IcosahedronGeometry(0.6 + R(i, 5), 1), mat('#567d3e', { flat: true }), -40 + R(i, 6) * 80, 0.3, -40 + R(i, 7) * 34));
  const tree = new THREE.Group(); tree.add(mesh(new THREE.CylinderGeometry(0.35, 0.5, 7, 7), mat('#5a4330'), 0, 3.5, 0)); for (const [x, y, z] of [[0, 8, 0], [1.4, 7, 0.5], [-1.2, 7.4, -0.4]]) tree.add(mesh(new THREE.IcosahedronGeometry(2.2, 1), mat('#3f6e36', { flat: true }), x, y, z));
  W.add(tree).position.set(4, 0, -6);
  const A = [W.add(creature('theri', { length: 8, ground: true })), W.add(creature('theri', { length: 7, ground: true }))];
  A[0].position.set(2, 0, -4.5); A[0].rotation.y = 0.6; A[1].position.set(-14, 0, -28); A[1].rotation.y = 1.2;
  return { stage: W.st, A };
}
shot('s12', { init(T) { return cretaceous(T); },
  draw(s, t) { s.A[0].pose(t, 'Pull'); s.A[1].position.x = -14 + t * 1.1; s.A[1].pose(t, 'Walk', 0.8); dolly(s.stage.camera, t, 3, [-16, 9, 26], [0, 3, -8], { push: 0.2, side: 3, fov: 42 }); },
  overlay(g, t) { stampBox(g, t, '70 MILLION YEARS AGO', E.W / 2, 150, { at: 1.8, color: '#2f5a35', size: 58, rot: -0.04 }); nameTag(g, t, 'NEMEGT BASIN', 'the same valley', { at: 0.3 }); } });
shot('s13', { init(T) { return cretaceous(T); },
  draw(s, t) { s.A[0].pose(t + 3, 'Pull'); s.A[1].position.x = -10.7 + t * 1.1; s.A[1].pose(t + 3, 'Walk', 0.8); dolly(s.stage.camera, t, 3.4, [12, 1.6, 9], [3, 4, -5], { push: 0.15, side: 1.5, fov: 44 }); },
  overlay(g, t, info, s) { const c = s.stage.camera, [rx, ry] = toScreen(V(9, 0, -4), c), [fx, fy] = toScreen(V(-6, 6, -30), c);
    leaderTag(g, t, [rx, ry], [rx - 40, ry - 150], 'RIVERS', 1.0); leaderTag(g, t, [fx, fy], [fx + 40, fy - 140], 'FOREST', 1.6); } });

// s14 — board: today vs one day. The hatchling grows next to the boy and the ger; weight counter to 5 tonnes
shot('s14', { init(T) {
    const st = T.stage({ sky: '#ecebe8', fog: false, keyColor: '#ffffff', keyIntensity: 2.4, keyPos: [-6, 12, 8], ambient: 1.7, ambientSky: '#ffffff', shadowSize: 10, bloom: 0.1 });
    const fl = st.add(new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.18 }))); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; realize(st, 'studio');
    st.add(ger()).position.set(4.2, 0, -1); const b = st.add(boy()); b.position.set(0.6, 0, 1.6); b.rotation.y = -0.3;
    const d = st.add(creature('theri', { length: 1, ground: true })); d.position.set(-2.4, 0, 0.8); d.rotation.y = 0.5; return { stage: st, d }; },
  draw(s, t) { const g = ease.inOut(prog(t, 1.4, 2.4)), L = lerp(0.6, 6.2, g); s.d.scale.setScalar(L); s.d.pose(t, g > 0 && g < 1 ? 'Idle' : 'Look');
    const up = ease.inOut(prog(t, 2.6, 3.6)); dolly(s.stage.camera, t, 5.1, [lerp(1, 1.5, g), lerp(1.3, 3.4, g) + up * 1.6, lerp(7.5, 17, g)], [0.2, lerp(0.6, 2.6, g) + up * 0.6, 0], { push: 0.06, side: 0.6, fov: 40 }); },
  overlay(g, t, info, s) { const w = ease.inOut(prog(t, 1.4, 2.4)), tn = lerp(0, 5, w);
    rr(g, 60, 50, 400, 124, 18); g.fillStyle = 'rgba(30,32,40,.9)'; g.fill(); text(g, 'WEIGHT', 260, 86, { size: 30, color: ORANGE, weight: 900, font: 'Nunito' });
    text(g, w <= 0 ? 'TODAY' : `≈ ${tn.toFixed(1)} T`, 260, 140, { size: 64, color: '#fff', weight: 900, font: 'Nunito' });
    bigLabel(g, t, 'ONE DAY', E.W / 2, 140, { at: 0.2, size: 84, sub: 'AROUND FIVE TONNES' });
    const [x, y] = toScreen(V(4.2, 2.9, -1), s.stage.camera); leaderTag(g, t, [x, y], [x + 300, y - 90], 'THE GER ROOF', 2.8); } });
