// 40-second sample, shots s08–s10 (128–140 s): camouflage among the rocks, adult Patch beside the pickup, the sunset roar + end title.
import * as THREE from 'three';
import { registerShot, E, ease, prog, clamp, text } from '/engine/core.js';
import { creature } from '/project/scenes/models.js';
import { V, cam, bone } from '/project/scenes/sets.js';
import { montana, boulder, ledge } from '/project/scenes/montana.js';
import { scorchEar } from '/project/scenes/cast_animals.js';
import { florAnimate } from '/project/scenes/flora.js';
import { hybrid } from '/project/scenes/hybrid.js';
import { ruby, pickup } from '/project/scenes/people.js';

const PI = Math.PI, RED = '#E3262B';
/* wind sway for grass and trees: montana's render hook reads globalThis.__T, so set both */
const sway = t => { globalThis.__T = t; florAnimate(t); };
const world = (T, look) => { const W = montana(T, { look }); return { stage: W.st, add: W.add, up: [], W }; };
/* the action in a local frame G away from the ranch yard (pos [x, z], yaw): s.add puts things in G, s.at maps local points to world for cam() */
function away(s, x, z, yaw) { const G = s.add(new THREE.Group()); G.position.set(x, 0, z); G.rotation.y = yaw; G.updateMatrixWorld(true);
  s.add = o => (G.add(o), o); s.at = p => G.localToWorld(V(...p)).toArray(); return s; }
// fade-in/out factor for on-screen text
const fade = (t, a, b, d = 0.35) => clamp(Math.min((t - a) / d, (b - t) / d));
function caption(g, t, str, { a = 0.4, b = 3.7, y = 120, size = 64 } = {}) {
  const k = fade(t, a, b); if (k <= 0) return;
  text(g, str, E.W / 2, y, { size, weight: 900, font: 'Nunito', color: '#fff', alpha: k, spacing: 3, stroke: size * 0.14, strokeColor: 'rgba(20,15,10,.6)' });
}
// Cinder: the rigged cougar with her burned left ear tip
const cinder = (L = 2.2) => { const c = creature('cougar', { length: L, ground: true }); scorchEar(c); return c; };
const CV = 0.9; /* Cinder's ground speed (m/s) matched to her Walk clip */
// pitch bone b about the world axis ax (snout up for negative angles about the creature's +x), keeping its parent
const UP = 0.95;
function tilt(b, ax, a) { b.updateMatrixWorld(true); const pw = b.parent.getWorldQuaternion(new THREE.Quaternion()), w = b.getWorldQuaternion(new THREE.Quaternion());
  w.premultiply(new THREE.Quaternion().setFromAxisAngle(ax, a)); b.quaternion.copy(pw.invert().multiply(w)); b.updateMatrixWorld(true); }
const meshes = m => { const a = []; m.traverse(o => { if (o.isMesh) a.push(o); }); return a; };
function setOpacity(list, k) { list.forEach(o => [].concat(o.material).forEach(m => { m.transparent = k < 1; m.opacity = k; m.depthWrite = k >= 1; })); }

// ---- s08: dusk among the rocks; age-3 Patch freezes and turns to stone as Cinder pads past in the foreground
registerShot('s08', { kind: '3d',
  init(T) {
    const s = away(world(T, 'dusk'), -22, 52, PI / 2);
    /* sandstone backdrop: two ledges behind Patch, boulders around and a few small ones in the foreground */
    [[-4.5, -6, 7, 3.4, 4, 1], [4.5, -6.5, 8, 4.2, 4, 2], [0, -10, 12, 6, 4, 3]].forEach(([x, z, w, h, d, k]) => { const l = s.add(ledge(w, h, d, { seed: k, look: 'dusk' })); l.position.set(x, 0, z); l.rotation.y = (k - 2) * 0.12; });
    [[-6.5, -2.5, 3.2], [6.8, -2.2, 2.8], [-2.8, -3.6, 2.2], [3.3, -3.8, 2.4], [-9, 0.5, 2], [9.5, 0.2, 1.8], [-4, 5.8, 0.9], [5.2, 6.2, 0.7], [1.2, 6.8, 0.45]]
      .forEach(([x, z, r], i) => s.add(boulder(r, { seed: i + 2, look: 'dusk' })).position.set(x, 0, z));
    s.p = s.add(hybrid({ age: 3 })); s.r = s.add(hybrid({ age: 3, skin: 'rock' }));
    [s.p, s.r].forEach(m => { m.position.set(0.3, 0, -1.6); m.rotation.y = PI / 2 - 0.15; });
    s.r.scale.multiplyScalar(1.003); /* a hair larger so the fading rock skin draws over the normal one */
    s.rm = meshes(s.r); setOpacity(s.rm, 0);
    s.c = s.add(cinder(2.2)); return s;
  },
  draw(s, t, i) {
    sway(t);
    /* a beat of idle, then the clip freezes (clip time held at 0.7 s) while the breathing keeps going */
    const k = ease.inOut(prog(t, 0.7, 2.3)), sp = t > 0.7 ? 0.7 / t : 1;
    s.p.pose(t, 'loopIdle_', sp); s.r.pose(t, 'loopIdle_', sp); setOpacity(s.rm, k); s.p.visible = k < 1;
    /* Cinder walks right-to-left through the foreground at her stride speed, unbothered */
    s.c.position.set(4.6 - CV * t, 0, 3.6); s.c.rotation.y = -PI / 2; s.c.pose(t, 'Walk');
    cam(s, t, i, s.at([1.8, 1.25, 10.5]), s.at([0.4, 1.6, 0]), { push: 0.12, side: 0.9, fov: 40 });
  },
  overlay(g, t) { caption(g, t, 'POWER 1 · CAMOUFLAGE', { a: 1.0 }); },
});

// ---- s09: golden-hour ranch; adult Patch (12 m) beside the pickup (5.8 m), Ruby (14) calm in front of him
registerShot('s09', { kind: '3d',
  init(T) {
    const s = world(T, 'day');
    s.p = s.add(hybrid({ age: 'adult' })); s.p.position.set(-1, 0, -2); s.p.rotation.y = PI / 2;
    s.t = s.add(pickup(5.8)); s.t.position.set(-4.5, 0, 4); s.t.rotation.y = PI / 2;
    s.g = s.add(ruby(14)); s.g.position.set(6.6, 0, 1.4); s.g.rotation.y = -PI / 2 - 0.5; /* a few metres before his head, facing him, back 3/4 to camera */
    /* life behind them: calves grazing in the pasture, the ranch dog resting by the truck */
    s.calves = [[-9, -9, 0.4, 'Eat'], [-12.5, -7.5, 2.2, 'Idle_02_Chew'], [10, -9.5, -0.6, 'Eat'], [13, -7, 2.8, 'Idle_01']].map(([x, z, r, c], j) => { const m = s.add(creature('calf', { length: 1.5, ground: true })); m.position.set(x, 0, z); m.rotation.y = r; m.clip = c; m.off = j * 1.3; return m; });
    s.dog = s.add(creature('ranchdog', { length: 1.0, ground: true })); s.dog.position.set(-1.2, 0, 5.6); s.dog.rotation.y = 0.9;
    return s;
  },
  draw(s, t, i) { sway(t); s.p.pose(t + 1); s.g.act(t, 'idle'); s.calves.forEach(m => m.pose(t + m.off, m.clip)); s.dog.pose(t, 'Idle'); cam(s, t, i, [2.5, 1.9, 17], [1.2, 3.2, 0], { push: 0.06, side: 2.5, fov: 40 }); },
});

// ---- s10: sunset, low camera; adult Patch roars at the sky; end title, fade to black
registerShot('s10', { kind: '3d',
  init(T) { const s = away(world(T, 'dusk'), 5, 75, PI / 2); s.p = s.add(hybrid({ age: 'adult' })); s.p.position.set(0, 0, 0); s.p.rotation.y = 2.2; s.n1 = bone(s.p, /Neck_01/); return s; },
  draw(s, t, i) {
    sway(t); s.p.pose(t < 1 ? t : 1 + (t - 1) * 0.2, 'loopRoarning'); /* hold the wide-open roar after 1 s */ s.p.updateMatrixWorld(true);
    const up = ease.inOut(prog(t, 0.5, 1.3)) * (1 - ease.inOut(prog(t, 3.0, 3.9))), ax = V(1, 0, 0).transformDirection(s.p.matrixWorld);
    [[s.n1, 0.5], [s.p.parts.neck, 0.5]] /* jaw and skull both hang off Neck_Top, so tilt the neck chain */.forEach(([b, w]) => tilt(b, ax, -UP * w * up)); const r = prog(t, 0.9, 1.3) * (1 - prog(t, 2.4, 3.2));
    cam(s, t, i, s.at([12, 0.9, 11]), s.at([2.5, 5, -2]), { push: 0.1, side: 1.5, fov: 44, shake: 0.06 * r });
  },
  overlay(g, t) {
    const k = ease.out(prog(t, 2.0, 2.6)), y = E.H * 0.8;
    if (k > 0) {
      g.save(); g.fillStyle = `rgba(0,0,0,${0.35 * k})`; g.fillRect(0, y - 140, E.W, 260); g.restore();
      const o = { size: 76, weight: 900, font: 'Nunito', alpha: k, stroke: 10, strokeColor: 'rgba(10,8,6,.6)' };
      text(g, "WHAT IF A DINOSAUR HAD", E.W / 2, y - 50, { ...o, color: '#fff' });
      g.save(); g.font = `900 ${o.size}px "Nunito"`; const a = "EVERY ANIMAL'S ", wa = g.measureText(a).width, wb = g.measureText('SUPERPOWER?').width; g.restore();
      const x0 = E.W / 2 - (wa + wb) / 2;
      text(g, a, x0, y + 45, { ...o, color: '#fff', align: 'left' }); text(g, 'SUPERPOWER?', x0 + wa, y + 45, { ...o, color: RED, align: 'left' });
    }
    const b = prog(t, 3.5, 4.0); if (b > 0) { g.fillStyle = `rgba(0,0,0,${b})`; g.fillRect(0, 0, E.W, E.H); }
  },
});
