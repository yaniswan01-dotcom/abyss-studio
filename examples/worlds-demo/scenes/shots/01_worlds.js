// One shot per world: jungle, jungle night, sky, sky sunset, city street/skyline, desert, savanna, snow, cave, space.
import { E, V, registerShot, layer, ease, prog, alpha } from '/engine/core.js';
import * as W from '/engine/worlds.js';
import * as O from '/engine/ocean.js';
import { diver, KITS, POSES, walk, kick } from '/engine/diver.js';
import * as I from '/engine/infographic.js';

const push = (t, info, k = 0.06) => 1 + k * ease.inOut(t / info.dur);
const walker = (g, t, x0, GY, kit, s = 1, speed = 90) => { const w = walk(t); return diver(g, t, { x: x0 + t * speed * s, y: GY - 118 * s + w.bob, s, pose: w.pose, kit }); };

registerShot('w01', { draw(g, t, info) {
  const cam = { z: push(t, info), x: 14 * t }; const { GY, front } = W.jungle(g, t, cam, { river: false });
  layer(g, cam, 1, g => walker(g, t, E.W * 0.4, GY + 6, KITS.explorer, 0.95));
  front(g, t);
}});
registerShot('w02', { draw(g, t, info) {
  const cam = { z: push(t, info) }; const { M, GY, front } = W.jungle(g, t, cam, { mood: 'jungleNight', sun: false, fgLeaves: true });
  layer(g, cam, 1, g => { const d = diver(g, t, { x: E.W * 0.35, y: GY - 112, s: 0.95, pose: kick(POSES.torch, t, { amp: 0.04 }), kit: KITS.explorer }); O.flashlight(g, t, { x: d.hand[0], y: d.hand[1], ang: 0.08, len: 1100, color: M.ray, a: 0.35 }); });
  layer(g, cam, 0.8, g => W.motes(g, t, { count: 40, color: M.accent, a: 0.9, size: 2.4, drift: [8, -6], seed: 7 }));
  front(g, t);
}});
registerShot('w03', { draw(g, t, info) {
  const cam = { z: push(t, info, 0.04), x: 20 * t }; const { M, front } = W.skyWorld(g, t, cam, {});
  layer(g, cam, 1, g => { W.bird(g, t, { x: E.W * 0.42 + t * 60, y: E.H * 0.42 + Math.sin(t) * 10, s: 1.4, flap: 0.25, speed: 0.6, color: '#2a3138' }); W.bird(g, t, { x: E.W * 0.62, y: E.H * 0.32, s: 0.5, color: alpha('#2a3138', 0.7), seed: 2 }); });
  front(g, t);
}});
registerShot('w04', { draw(g, t, info) {
  const cam = { z: push(t, info) }; const { M, front } = W.skyWorld(g, t, cam, { mood: 'skySunset', sunX: E.W * 0.3, sunY: E.H * 0.55, ground: false });
  layer(g, cam, 1, g => diver(g, t, { x: E.W * 0.55, y: E.H * 0.42 + Math.sin(t * 1.2) * 8, s: 1.1, pose: POSES.swim, rot: -0.2, kit: KITS.pilot }));
  I.caps(g, 'CRUISING ALTITUDE · 10,000 M', E.W / 2, E.H * 0.14, { a: ease.out(prog(t, 0.3, 0.8)), size: 24 });
  front(g, t);
}});
registerShot('w05', { draw(g, t, info) {
  const cam = { z: push(t, info, 0.04), x: 10 * t }; const { GY } = W.city(g, t, cam, { mood: 'cityDusk', view: 'street', GY: E.H * 0.7 });
  layer(g, cam, 1, g => walker(g, t, E.W * 0.3, GY, KITS.city, 0.95));
}});
registerShot('w06', { draw(g, t, info) {
  const cam = { z: push(t, info), y: -8 * t }; W.city(g, t, cam, { mood: 'cityNight', view: 'skyline' });
  I.eraTitle(g, t, { str: 'NEW YORK, 1920', sub: 'THE CITY THAT NEVER SLEPT', at: 0.2, dur: info.dur });
}});
registerShot('w07', { draw(g, t, info) {
  const cam = { z: push(t, info), x: 18 * t }; const { GY } = W.desert(g, t, cam, {});
  layer(g, cam, 1, g => walker(g, t, E.W * 0.38, GY + 10, KITS.explorer, 0.8, 70));
  I.stat(g, t, { str: '50 °C', sub: 'GROUND TEMPERATURE AT NOON', x: E.W * 0.6, y: E.H * 0.3, at: 0.4, plate: true });
}});
registerShot('w08', { draw(g, t, info) {
  const cam = { z: push(t, info), x: 12 * t }; const { GY } = W.savanna(g, t, cam, {});
  layer(g, cam, 0.6, g => [0, 1, 2].forEach(i => W.bird(g, t, { x: E.W * (0.55 + i * 0.07) + t * 40, y: E.H * (0.3 + i * 0.04), s: 0.35, seed: i, color: '#2a2018' })));
  layer(g, cam, 1, g => walker(g, t, E.W * 0.2, GY + 30, KITS.explorer, 0.85));
}});
registerShot('w09', { draw(g, t, info) {
  const cam = { z: push(t, info) }; const { GY } = W.snowPeaks(g, t, cam, {});
  layer(g, cam, 1, g => walker(g, t, E.W * 0.42, GY + 14, KITS.arctic, 0.95, 50));
  I.pill(g, '-40 °C WIND CHILL', E.W * 0.5, E.H * 0.16, { a: ease.out(prog(t, 0.3, 0.7)) });
}});
registerShot('w10', { draw(g, t, info) {
  const cam = { z: push(t, info) }; const { M, GY } = W.cave(g, t, cam, { mouthX: E.W * 0.72 });
  layer(g, cam, 1, g => diver(g, t, { x: E.W * 0.66, y: GY - 108, s: 0.9, pose: kick(POSES.stand, t, { amp: 0.02 }), kit: KITS.explorer, silhouette: true, silColor: '#0b0907' }));
}});
registerShot('w11', { draw(g, t, info) {
  const cam = { z: push(t, info, 0.04), r: 0.01 * t }; W.space(g, t, cam, { ring: true });
  layer(g, cam, 1, g => diver(g, t, { x: E.W * 0.3, y: E.H * 0.42 + Math.sin(t) * 10, s: 1.3, pose: POSES.tread, rot: -0.3 + 0.05 * t, kit: KITS.astronaut }));
}});
registerShot('w12', { draw(g, t, info) {
  const cam = { z: push(t, info, 0.04), x: 10 * t }; const { GY } = W.city(g, t, cam, { mood: 'cityDay', view: 'street', GY: E.H * 0.7 });
  layer(g, cam, 1, g => walker(g, t, E.W * 0.55, GY, KITS.city, 0.95));
  I.stat(g, t, { str: '8.3 MILLION', sub: 'PEOPLE LIVE HERE', x: E.W * 0.08, y: E.H * 0.2, at: 0.3, size: 58, plate: true });
}});
