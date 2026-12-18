// Cold open: the calm surface → the era title → the hidden predator → the size reveal → the breach → freeze.
import { E, V, registerShot, layer, ease, prog, key, alpha, veil, blurLayer } from '/engine/core.js';
import * as O from '/engine/ocean.js';
import { creature } from '/engine/creatures.js';
import { diver, diverTop, POSES, kick, tread, humanScale } from '/engine/diver.js';
import * as I from '/engine/infographic.js';

// s01 split-level wide: diver floating on the surface
registerShot('s01', { draw(g, t, info) {
  const cam = { z: 1 + 0.06 * ease.inOut(t / info.dur), x: 20 * t };
  const { M, WY, surface, sub } = O.splitLevel(g, t, cam, { mood: 'surface', sun: { x: E.W * 0.72, y: E.H * 0.14, r: 28 } });
  sub(g, g => diver(g, t, { x: E.W * 0.48, y: WY + 2 + Math.sin(t * 1.3) * 3, s: 0.62, pose: POSES.floatBack, rot: 0.03 * Math.sin(t) }));   // below the waterline: tinted + refracted
  surface(g, t);
  O.foregroundSnow(g, t, cam, M, { count: 12 });
}});
// s02 top-down: spread-eagle on teal water
registerShot('s02', { draw(g, t, info) {
  const cam = { z: 1.05 + 0.08 * ease.inOut(t / info.dur), r: 0.04 * t / info.dur };
  O.topDown(g, t, cam, { mood: 'surface', rings: [[E.W * 0.5, E.H * 0.5]] });
  layer(g, cam, 1, g => diverTop(g, t, { x: E.W * 0.5, y: E.H * 0.5, s: 1.5, rot: -0.5 + 0.03 * t }));
}});
// s03 underwater looking up at the diver silhouette
registerShot('s03', { draw(g, t, info) {
  const cam = { z: 1 + 0.05 * ease.inOut(t / info.dur), y: -10 * t };
  const { M, SY } = O.underwater(g, t, cam, { mood: 'midwater', surfaceY: E.H * 0.18, sunX: E.W * 0.55 });
  layer(g, cam, 0.9, g => diver(g, t, { x: E.W * 0.47, y: SY + 18, s: 0.7, pose: kick(POSES.floatBack, t, { amp: 0.06 }), rot: 0, silhouette: true, silColor: alpha(M.water[3], 0.85) }));
  O.foregroundSnow(g, t, cam, M);
}});
// s04 era title over a calm horizon
registerShot('s04', { draw(g, t, info) {
  const cam = { z: 1 + 0.04 * t / info.dur, x: 10 * t };
  const { M, HY } = O.seaHorizon(g, t, cam, { mood: 'surface', sun: { x: E.W * 0.78, y: E.H * 0.36, r: 26 } });
  layer(g, cam, 0.9, g => diver(g, t, { x: E.W * 0.36, y: HY + 120 + Math.sin(t * 1.5) * 3, s: 0.28, pose: POSES.tread }));
  I.eraTitle(g, t, { str: '80 MILLION YEARS AGO', sub: 'THE LATE CRETACEOUS', at: I.atWord(info, 'eighty', 0.2), dur: info.dur });
}});
// s05 top-down: the mosasaur's shadow passes beneath
registerShot('s05', { draw(g, t, info) {
  const cam = { z: 1.15 };
  const k = t / info.dur;
  O.topDown(g, t, cam, { mood: 'surface', rings: [[E.W * 0.52, E.H * 0.45]], belowA: 0.75, belowDepth: 0.25,
    below: g => creature(g, t, { kind: 'mosasaur', x: E.W * (-0.05 + 1.0 * k), y: E.H * 0.62, s: 1.1, rot: -0.12, silhouette: true, silColor: '#0b2f3c' }) });
  layer(g, cam, 1, g => diverTop(g, t, { x: E.W * 0.52, y: E.H * 0.45, s: 0.55, rot: 0.6 }));
}});
// s06 close pass with glowing eye
registerShot('s06', { draw(g, t, info) {
  const cam = { z: 1 + 0.08 * ease.inOut(t / info.dur) };
  const { M } = O.underwater(g, t, cam, { mood: 'midwater', depthK: 0.25, sunX: E.W * 0.3 });
  layer(g, cam, 1, g => creature(g, t, { kind: 'mosasaur', x: E.W * 0.62 - t * 110, y: E.H * 0.5, s: 1.9, facing: -1, rot: 0.04, eyeGlow: '#ff3b2f', jaw: 0.08 + 0.06 * Math.sin(t * 2) }));
  O.foregroundSnow(g, t, cam, M);
}});
// s07 size comparison
registerShot('s07', { draw(g, t, info) {
  const cam = { z: 1 + 0.05 * ease.inOut(t / info.dur) };
  I.gridBoard(g, t, cam);
  layer(g, cam, 1, g => {
    const base = E.H * 0.68;
    humanScale(g, { x: E.W * 0.12, y: base, h: 120 });
    const bk = prog(t, 1.4, 1.9);
    I.refObject(g, 'bus', E.W * 0.26, base, 1080 * 0.8, { k: bk, a: 0.9 });
    creature(g, t, { kind: 'mosasaur', x: E.W * 0.91, y: base - 300, s: 1.0 * 0.92, swim: 0.6, a: ease.out(prog(t, 0.1, 0.6)) });
    I.measureLine(g, t, { x1: E.W * 0.91 - 920, x2: E.W * 0.91, y: base - 420, label: '~12 M', at: I.atWord(info, 'twelve', 0.6) });
    I.caps(g, 'THE LENGTH OF A CITY BUS', E.W * 0.26 + 432, base + 40, { a: bk * 0.85, size: 22 });
  });
}});
// s08 breach next to the treading diver
registerShot('s08', { draw(g, t, info) {
  const cam = { z: 1.08, x: 0, y: 0 }; const hit = 0.6;
  const sh = t > hit && t < hit + 0.5 ? [Math.sin(t * 60) * 6, Math.cos(t * 55) * 5] : [0, 0]; cam.x = sh[0]; cam.y = sh[1];
  const { M, WY, surface, sub } = O.splitLevel(g, t, cam, { mood: 'surface', waterY: E.H * 0.5, sun: { x: E.W * 0.2, y: E.H * 0.12, r: 24 } });
  const tr = tread(t);
  const rise = ease.out(prog(t, 0.2, 1.4));
  sub(g, g => {
    diver(g, t, { x: E.W * 0.36, y: WY + 60 + tr.bob, s: 0.75, pose: tr.pose });
    creature(g, t, { kind: 'mosasaur', x: E.W * 0.62, y: WY + 420 - rise * 560, s: 1.15, facing: -1, rot: 1.0 - rise * 0.1, jaw: ease.out(prog(t, 0.5, 1.1)), swim: 0.4 });
  });
  surface(g, t);
  layer(g, cam, 1, g => O.splash(g, { x: E.W * 0.6, y: WY, k: prog(t, hit, hit + 1.6), size: 1.3 }));
}});
// s09 freeze → polaroid
registerShot('s09', { draw(g, t, info) {
  I.gridBoard(g, t, { z: 1 });
  // freeze the exact last frame of s08, shrink it into a pinned polaroid
  I.polaroid(g, t, { snap: I.snapOf('s08'), caption: '80 million years ago', k: I.freezeK(t, 0.35, 0.8) });
}});
