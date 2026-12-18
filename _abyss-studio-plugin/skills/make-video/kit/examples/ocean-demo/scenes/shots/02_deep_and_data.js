// The deep (torch + emerging shark), then the data beats (bar chart, timeline).
import { E, V, registerShot, layer, ease, prog, alpha } from '/engine/core.js';
import * as O from '/engine/ocean.js';
import { creature } from '/engine/creatures.js';
import { diver, POSES, kick } from '/engine/diver.js';
import * as I from '/engine/infographic.js';

registerShot('s10', { draw(g, t, info) {
  const cam = { z: 1 + 0.05 * ease.inOut(t / info.dur), x: -12 * t };
  const { M } = O.abyss(g, t, cam, { mood: 'deep', glowX: E.W * 0.3, glowY: E.H * 0.2 });
  const emerge = ease.inOut(prog(t, 0.2, 3.6));
  layer(g, cam, 0.85, g => creature(g, t, { kind: 'greenland', x: E.W * 0.95 - emerge * 380, y: E.H * 0.66, s: 1.05, facing: -1, fog: 0.85 - emerge * 0.55, fogColor: M.water[2], parasite: true, seed: 3, sceneLight: 0.2, env: { color: M.water[1], k: 0.25 } }));
  const deepEnv = { color: M.water[1], k: 0.4, desat: 0.25 };   // the deep tints the diver: muted suit, grey-blue tank, thin grey outline
  layer(g, cam, 1, g => { const d = diver(g, t, { x: E.W * 0.27, y: E.H * 0.5 + Math.sin(t) * 6, s: 0.95, pose: kick(POSES.torch, t, { amp: 0.12, speed: 0.6 }), env: deepEnv, sceneLight: 0.15 }); O.flashlight(g, t, { x: d.hand[0], y: d.hand[1], ang: -0.02 + Math.sin(t * 0.6) * 0.03, len: 1400, color: M.ray, a: 0.42 });
    I.senseTrail(g, t, { from: [d.head[0] + 10, d.head[1] + 60], to: [E.W * 0.95 - emerge * 380 - 40, E.H * 0.66], color: '#7fd4ff', n: 50, spread: 30, a: 0.55 * prog(t, 1.4, 2.2), bend: -0.12 }); });
  I.stat(g, t, { str: '-1.5 °C', sub: 'SEAWATER FREEZES AT ABOUT -1.9 °C', x: E.W * 0.36, y: E.H * 0.25, at: 0.5, size: 54 });
  O.foregroundSnow(g, t, cam, M, { a: 0.3 });
}});
registerShot('s11', { draw(g, t, info) {
  I.gridBoard(g, t, { z: 1 + 0.03 * t / info.dur });
  I.barChart(g, t, { title: 'BITE FORCE', sub: 'AT THE BACK OF THE JAW', at: 0.1,
    bars: [{ label: 'MOSASAUR', value: 16000, text: k => `${Math.round(16000 * k).toLocaleString('en-US')}+ NEWTONS` }, { label: 'SPOTTED HYENA', value: 4500, text: '4,500 N' }] });
}});
registerShot('s12', { draw(g, t, info) {
  I.gridBoard(g, t, { z: 1 + 0.03 * t / info.dur });
  I.timeline(g, t, { ticks: ['4 BILLION', '3 BILLION', '2 BILLION', '1 BILLION', 'NOW'], pin: 0.2, from: 0.98, to: 0.91, label: '360 MILLION YEARS AGO', at: 0.1, d: 1.6 });
}});
