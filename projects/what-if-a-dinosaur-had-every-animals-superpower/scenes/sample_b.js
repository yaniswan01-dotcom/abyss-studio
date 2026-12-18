// Sample shots s05–s07 (116–128 s): colour change at the ranch, heat vision on the coyotes, Cinder on the ridge.
import * as THREE from 'three';
import { registerShot, E, ease, prog, lerp, clamp, text, linGrad } from '/engine/core.js';
import { creature } from '/project/scenes/models.js';
import { hybrid } from '/project/scenes/hybrid.js';
import { dale, pickup } from '/project/scenes/people.js';
import { montana, boulder, RANCH } from '/project/scenes/montana.js';
import { V, cam, scr } from '/project/scenes/sets.js';
import { grassField, florAnimate } from '/project/scenes/flora.js';
import { scorchEar } from '/project/scenes/cast_animals.js';

const PI = Math.PI, ORANGE = '#f2a33a';
const shot = (id, def) => registerShot(id, { kind: '3d', ...def });
const S = W => ({ stage: W.st, add: W.add, up: [], W });

// "POWER 1" small orange over "COLOUR CHANGE" big white, low centre; fades in at `at`, out before the cut
function power(g, t, top, big, { at = 0.4, out = 3.6, y = E.H - 150 } = {}) {
  const a = ease.out(prog(t, at, at + 0.35)) * (1 - prog(t, out, out + 0.3)); if (a <= 0) return;
  g.save(); g.globalAlpha *= a; const dy = 14 * (1 - a);
  text(g, top, E.W / 2, y - 62 + dy, { size: 34, color: ORANGE, weight: 900, font: 'Nunito', spacing: 6, stroke: 6, strokeColor: 'rgba(20,16,12,.55)' });
  text(g, big, E.W / 2, y + dy, { size: 78, color: '#fff', weight: 900, font: 'Nunito', spacing: 2, stroke: 12, strokeColor: 'rgba(20,16,12,.6)' });
  g.restore();
}
// blend two clips bone by bone (creature.pose stops all actions, so a clip change would snap)
function blendPose(m, t, a, b, k) {
  if (k <= 0) return m.pose(t, a); if (k >= 1) return m.pose(t, b);
  m.pose(t, a); const bs = []; m.traverse(o => o.isBone && bs.push([o, o.quaternion.clone(), o.position.clone()]));
  m.pose(t, b); bs.forEach(([o, q, p]) => { o.quaternion.slerpQuaternions(q, o.quaternion.clone(), k); o.position.lerpVectors(p, o.position.clone(), k); });
  return m;
}
// ---- s05 day at the ranch: Patch (age 1) walks up to the pickup, crouches by the wheel and flashes bright blue; Uncle Dale flinches
const SWAP = 1.9, P5 = [1.0, 0, 1.3], PV = 0.64, WALK = 1.3, DV = 0.38;
const headBone = m => { let b = null; m.traverse(o => { if (!b && o.isBone && /Head(_|$)/.test(o.name) && !/Top|End/.test(o.name)) b = o; }); return b; };
shot('s05', {
  init(T) {
    const s = S(montana(T, { look: 'day' }));
    s.truck = s.add(pickup(5.8)); s.truck.position.set(-0.6, 0, -0.4); s.truck.rotation.y = PI / 2;
    s.p = [hybrid({ age: 1 }), hybrid({ age: 1, skin: 'blue' })].map(m => { s.add(m); m.rotation.y = -1.9; return m; });
    s.dale = s.add(dale()); s.dale.position.set(-2.6, 0, 2.9); s.dale.rotation.y = 2.4; s.head = headBone(s.dale);
    s.dog = s.add(creature('ranchdog', { length: 1.0, ground: true }));
    s.calves = [[7.5, -9, -0.9, 'Idle_02_Chew'], [10, -11.5, 0.5, 'Eat']].map(([x, z, y, c], j) => { const m = s.add(creature('calf', { length: 1.5, ground: true })); m.position.set(x, 0, z); m.rotation.y = y; m.clip = c; m.ph = j * 2.3; return m; });
    return s;
  },
  draw(s, t, i) {
    florAnimate(i.globalT);
    const dir = V(Math.sin(-1.9), 0, Math.cos(-1.9)), w = Math.min(t, WALK), k = ease.inOut(prog(t, WALK - 0.1, WALK + 0.5));
    s.p.forEach((m, j) => { m.position.set(P5[0] - dir.x * PV * (WALK - w), 0, P5[2] - dir.z * PV * (WALK - w)); /* walks in at the clip's own speed, stops at P5 */
      blendPose(m, t, 'loopWalk', 'loopCreeping', k); m.visible = (t >= SWAP) === (j === 1); });
    /* Dale: idle; at the flash he takes a short step back (walk cycle played backwards) and tilts his head */
    const b0 = SWAP + 0.15, b1 = b0 + 0.45, back = clamp(t - b0, 0, b1 - b0), dy = 2.4, df = V(Math.sin(dy), 0, Math.cos(dy));
    s.dale.position.set(-2.6 - df.x * 0.5 * back, 0, 2.9 - df.z * 0.5 * back);
    if (t > b0 && t < b1) s.dale.act(5 - back, 'walk', { speed: 0.5 }); else s.dale.act(t, 'idle');
    if (s.head) s.head.rotateZ(0.22 * ease.inOut(prog(t, b0, b1 + 0.3)));
    /* ranch dog trots across the yard behind */
    s.dog.position.set(3.2 + DV * t, 0, -3.2); s.dog.rotation.y = PI / 2; s.dog.pose(t, 'Walk');
    s.calves.forEach(m => m.pose(t + m.ph, m.clip));
    cam(s, t, i, [1.4, 1.1, 7.6], [-0.4, 0.75, 1.4], { push: 0.15, side: 0.3, fov: 42 });
  },
  overlay(g, t, i, s) {
    const f = Math.max(0, 1 - Math.abs(t - SWAP) / 0.25); if (f > 0) {
      const [x, y] = scr(s, P5[0], 0.35, P5[2]), r = 380 * (0.4 + 0.6 * prog(t, SWAP - 0.25, SWAP + 0.25)), gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(200,235,255,${0.9 * f})`); gr.addColorStop(0.35, `rgba(70,160,255,${0.45 * f})`); gr.addColorStop(1, 'rgba(40,120,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, E.W, E.H);
    }
    power(g, t, 'POWER 1', 'COLOUR CHANGE', { at: SWAP + 0.15 });
  },
});

// ---- s06 night: three coyotes creep in through the grass; the view flips to Patch's heat vision
// thermal palette by how squarely a surface faces the camera: hot = white-yellow core, orange, red rim; cold = navy to violet
function heatMat(hot) {
  const m = new THREE.MeshStandardMaterial({ color: '#000000', roughness: 1, metalness: 0, fog: !hot, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `
    float f = clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0);
    totalEmissiveRadiance = ${hot
      ? 'f < 0.5 ? mix(vec3(0.45, 0.02, 0.16), vec3(1.3, 0.45, 0.04), f / 0.5) : mix(vec3(1.3, 0.45, 0.04), vec3(1.7, 1.5, 0.85), (f - 0.5) / 0.5)'
      : 'mix(vec3(0.015, 0.012, 0.06), vec3(0.11, 0.07, 0.3), f * f)'};`); };
  return m;
}
const FLIP = 1.05;
function thermal(s, on) {
  if (s.th === on) return; s.th = on; const sc = s.stage.scene;
  s.meshes.forEach(([o, m, hot]) => { o.material = on ? (hot ? s.hot : s.cold) : m; });
  sc.background = on ? new THREE.Color('#07051a') : s.bg; if (sc.fog) sc.fog.color.set(on ? '#0b0826' : s.fogC);
  s.stage.scene.traverse(o => { if (o.isLight) o.visible = on ? false : o.userData.vis ?? true; });
}
const CV = 0.2, DOGS = [[-1.9, -4.4, 0.75], [0.2, -5.9, 0.55], [2.4, -5.0, -0.7]];
shot('s06', {
  init(T) {
    const s = S(montana(T, { look: 'night' })); s.stage.scene.environmentIntensity = 0.15;
    s.add(grassField([-10, -15, 10, -1], 4000, { seed: 7, look: 'night', tall: 0.8 }));
    s.dogs = DOGS.map(([x, z, yaw], j) => { const c = s.add(creature('coyote', { length: 1.2, ground: true })); c.x0 = x; c.z0 = z; c.yaw = yaw; c.ph = j * 0.37; return c; });
    const hot = new Set(); s.dogs.forEach(c => c.traverse(o => hot.add(o)));
    s.meshes = []; s.stage.scene.traverse(o => { if (o.isMesh) s.meshes.push([o, o.material, hot.has(o)]); if (o.isLight) o.userData.vis = o.visible; });
    s.hot = heatMat(true); s.cold = heatMat(false); s.bg = s.stage.scene.background; s.fogC = s.stage.scene.fog ? s.stage.scene.fog.color.clone() : null;
    return s;
  },
  draw(s, t, i) {
    florAnimate(i.globalT);
    s.dogs.forEach(c => { const d = CV * t; /* Stalk clip, moved at its stride speed; phases staggered */
      c.position.set(c.x0 + Math.sin(c.yaw) * d, 0, c.z0 + Math.cos(c.yaw) * d); c.rotation.y = c.yaw; c.pose(t + c.ph, 'Stalk'); });
    thermal(s, t >= FLIP);
    cam(s, t, i, [0.3, 1.05, 2.4], [0.2, 0.3, -7], { push: 0.12, side: 0.25, fov: 40 });
  },
  overlay(g, t) {
    const fl = Math.max(0, 1 - Math.abs(t - FLIP) / 0.22); if (fl > 0) { g.fillStyle = `rgba(255,190,120,${0.75 * fl})`; g.fillRect(0, 0, E.W, E.H); }
    if (t >= FLIP) { /* heat-vision frame: vignette, faint scanlines, temperature scale */
      const a = prog(t, FLIP, FLIP + 0.3); g.save(); g.globalAlpha *= a;
      const v = g.createRadialGradient(E.W / 2, E.H / 2, E.H * 0.35, E.W / 2, E.H / 2, E.W * 0.62); v.addColorStop(0, 'rgba(5,3,20,0)'); v.addColorStop(1, 'rgba(5,3,20,.85)'); g.fillStyle = v; g.fillRect(0, 0, E.W, E.H);
      g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = (t * 60) % 6; y < E.H; y += 6) g.fillRect(0, y, E.W, 2);
      const x = E.W - 110, y0 = 200, h = 520; g.fillStyle = linGrad(g, 0, y0, 0, y0 + h, ['#fff4c8', '#ffb020', '#e0401a', '#6a0a3a', '#1c1250', '#07051a']); g.fillRect(x, y0, 26, h);
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.strokeRect(x, y0, 26, h);
      text(g, 'HOT', x + 13, y0 - 28, { size: 24, color: '#ffe9b0', weight: 900, font: 'Nunito' }); text(g, 'COLD', x + 13, y0 + h + 28, { size: 24, color: '#8f86d8', weight: 900, font: 'Nunito' });
      g.restore();
    }
    power(g, t, 'POWER 2', 'HEAT PITS', { at: FLIP + 0.3 });
  },
});

// ---- s07 dusk: Cinder on the ridge ledge: a few slow steps along it, stops, watches; slow low push-in
function cinder() { const c = creature('cougar', { length: 2.2, ground: true }); scorchEar(c); return c; }
/* Cinder on the world's ridge ledge (RANCH.ridge, top y 6.7, south-west of the yard), facing the ranch; camera below on the yard side */
const RG = RANCH.ridge, YAW = Math.atan2(-RG[0], -RG[2]), FW = V(Math.sin(YAW), 0, Math.cos(YAW)), SD = V(FW.z, 0, -FW.x), at = (f, sd, y) => V(RG[0], y, RG[2]).addScaledVector(FW, f).addScaledVector(SD, sd);
const CW = 0.9, STOP = 1.6;
/* the cougar clips carry root motion: hold the hips over the group origin so the body goes where we move it */
function inPlace(c) { c.updateMatrixWorld(true); const h = c.hip ||= c.getObjectByProperty('isBone', true), w = h.getWorldPosition(V()), r = c.localToWorld(V(0, 0, 0));
  c.position.x -= w.x - r.x; c.position.z -= w.z - r.z; }
shot('s07', {
  init(T) {
    const s = S(montana(T, { look: 'dusk' }));
    [[-1.2, 2.6, 1.5, 2], [-3.4, 1.2, 1.0, 5], [-5.5, 4.5, 2.6, 7], [-6, -2.5, 1.9, 9], [0.3, 4.0, 0.7, 11], [-2.2, -3.6, 0.6, 13]]
      .forEach(([f, sd, r, seed]) => { const b = s.add(boulder(r, { seed, look: 'dusk' })); b.position.copy(at(f, sd, 6)); b.rotation.y = seed; });
    s.c = s.add(cinder());
    return s;
  },
  draw(s, t, i) {
    florAnimate(i.globalT);
    const c = s.c, w = Math.min(t, STOP), yaw = Math.atan2(-SD.x, -SD.z); /* walks along the ledge toward the camera side */
    c.position.copy(at(-0.4, 1.0 - CW * w, RG[1])); c.rotation.y = yaw + ease.inOut(prog(t, STOP, STOP + 1.2)) * -0.5; /* then turns a little to face the yard */
    blendPose(c, t, 'Walk', 'Idle2', ease.inOut(prog(t, STOP - 0.15, STOP + 0.35))); inPlace(c);
    const P = at(2.6, -6.2, 6.4), L = at(-0.4, 0, RG[1] + 0.7);
    cam(s, t, i, [P.x, P.y, P.z], [L.x, L.y, L.z], { push: 0.3, side: 0.35, fov: 32 });
  },
  overlay(g, t) {},
});
