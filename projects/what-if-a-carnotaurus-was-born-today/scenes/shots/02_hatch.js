// 19.98–81.22: hatching, the fox plant, the What If question, the thesis.
import { E, registerShot, layer, ease, prog, text, circle, alpha, veil, glow, shake, lerp, rng } from '/engine/core.js';
import { carno, fox, foxTrot, steppe, human, sheep, guanaco, eggShell, nightSky } from '/project/scenes/cast.js';
import { trex, bull, rocks, egg, bush } from '/project/scenes/cast2.js';
import { claim, danger, tag, sfxWord, redX, creamBoard, dimLine } from '/project/scenes/shots/00_labels.js';

const push = (t, info, k = 0.05) => 1 + k * ease.inOut(t / info.dur);
const dusk = (g, a = 0.35) => veil(g, '#ff9a5a', a, 'multiply');

registerShot('h01', { draw(g, t, info) { // under a pile of warm rock
  const cam = { z: push(t, info, 0.12) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.6 }); dusk(g, 0.45);
  layer(g, cam, 1, g => rocks(g, t, { x: E.W * 0.5, y: GY + 300, s: 1.4, warm: 0.6 + 0.4 * Math.sin(t * 2) }));
  tag(g, t, 'WARM ROCKS', E.W * 0.5, E.H * 0.14, 1.0);
}});
registerShot('h02', { draw(g, t, info) { // something taps
  const cam = { z: push(t, info, 0.08) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.45 }); dusk(g, 0.4);
  layer(g, cam, 1, g => { rocks(g, t, { x: E.W * 0.2, y: E.H * 0.95, s: 1.6 }); rocks(g, t, { x: E.W * 0.85, y: E.H * 0.98, s: 1.4 }); const tap = (t > 0.3 && (t % 0.6) < 0.15) ? 1 : 0; egg(g, t, { x: E.W * 0.5, y: E.H * 0.86, s: 2.4, shake: tap }); });
  sfxWord(g, t, 'TAP', E.W * 0.68, E.H * 0.3, 0.35, 90); sfxWord(g, t, 'TAP', E.W * 0.78, E.H * 0.42, 0.95, 80, 0.1);
}});
registerShot('h03', { draw(g, t, info) { // shell splits, out comes you
  const [sx, sy] = shake(t, 10 * (1 - prog(t, 0.6, 1.2)), 7); g.save(); g.translate(sx, sy);
  const cam = { z: push(t, info, 0.06) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.45 }); dusk(g, 0.3);
  const k = ease.out(prog(t, 0.7, 1.6));
  layer(g, cam, 1, g => { rocks(g, t, { x: E.W * 0.15, y: E.H * 0.95, s: 1.6 }); if (t < 0.6) egg(g, t, { x: E.W * 0.5, y: E.H * 0.86, s: 2.4, shake: 1, crack: prog(t, 0, 0.6) });
    else { carno(g, t, { x: E.W * 0.44, y: E.H * 0.88, s: lerp(0.2, 0.42, k), baby: 1, look: -0.2 * (1 - k) }); eggShell(g, E.W * 0.47, E.H * 0.9, 1.6, 1); } });
  g.restore(); if (t > 0.55 && t < 0.9) veil(g, '#ffffff', 0.6 * (1 - prog(t, 0.55, 0.9)));
  sfxWord(g, t, 'CRACK!', E.W * 0.72, E.H * 0.3, 0.6, 110);
  tag(g, t, 'YOU', E.W * 0.58, E.H * 0.42, 2.0, 56);
}});
registerShot('h04', { draw(g, t, info) { // wet, wobbly, 70 million years late
  const cam = { z: push(t, info, 0.05) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.55 });
  layer(g, cam, 1, g => { eggShell(g, E.W * 0.62, GY + 330, 1.3, 1); g.save(); g.translate(E.W * 0.42, GY + 340); g.rotate(Math.sin(t * 5) * 0.06); carno(g, t, { x: 0, y: 0, s: 0.5, baby: 1 }); g.restore();
    const R = rng(2); for (let i = 0; i < 5; i++) { const dy = ((t * 120 + R() * 200) % 200); circle(g, E.W * 0.36 + R() * 200, GY + 120 + dy, 6, alpha('#9ad0ff', 0.8 * (1 - dy / 200))); } });
  tag(g, t, 'WET', E.W * 0.2, E.H * 0.2, 0.3); tag(g, t, 'WOBBLY', E.W * 0.35, E.H * 0.13, 0.9);
  claim(g, t, '70,000,000 YEARS LATE', E.W * 0.6, E.H * 0.26, 1.6, 74);
}});
registerShot('h05', { draw(g, t, info) { // two little bumps above your eyes
  const cam = { z: push(t, info, 0.04) }; steppe(g, t, cam, { GY: E.H * 0.3 });
  layer(g, cam, 1, g => carno(g, t, { x: 586, y: E.H * 1.38, s: 1.9, baby: 1 }));
  const k = ease.out(prog(t, 0.6, 1.0)); if (k > 0) { g.save(); g.globalAlpha = k; g.strokeStyle = '#e4473a'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.ellipse(E.W * 0.63, E.H * 0.36, 130, 90, 0, 0, Math.PI * 2 * k); g.stroke(); g.restore(); }
  tag(g, t, 'HORN BUMPS', E.W * 0.6, E.H * 0.1, 1.0, 56);
}});
registerShot('h06', { draw(g, t, info) { // arms too tiny, falls on face. Twice.
  const cam = { z: push(t, info, 0.05) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.55 });
  const f1 = prog(t, 2.9, 3.3), up = prog(t, 3.8, 4.3), f2 = prog(t, 4.6, 4.9);
  const rot = (ease.in(f1) - ease.out(up) + ease.in(f2)) * 0.55;
  layer(g, cam, 1, g => { g.save(); g.translate(E.W * 0.5, GY + 330); g.rotate(rot); carno(g, t, { x: 0, y: 0, s: 0.55, baby: 1 }); g.restore(); });
  if (t < 2.8) { const k = ease.out(prog(t, 0.4, 0.8)); g.save(); g.globalAlpha = k; g.strokeStyle = '#e4473a'; g.lineWidth = 8; g.beginPath(); g.arc(E.W * 0.6, E.H * 0.66, 60, 0, Math.PI * 2); g.stroke(); g.restore(); tag(g, t, 'TINY ARMS', E.W * 0.72, E.H * 0.5, 0.6); }
  sfxWord(g, t, 'THUD', E.W * 0.7, E.H * 0.45, 3.25, 96); if (t > 4.85) sfxWord(g, t, 'THUD', E.W * 0.32, E.H * 0.35, 4.85, 96, 0.08);
  claim(g, t, 'TWICE.', E.W * 0.5, E.H * 0.14, 4.85, 90);
}});
registerShot('h07', { draw(g, t, info) { // the fox stops in the ditch and watches
  const cam = { z: push(t, info, 0.06), x: -10 * t }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.5 });
  layer(g, cam, 1, g => { fox(g, t, { x: E.W * 0.74, y: GY + 210, s: 1.1, facing: -1 }); carno(g, t, { x: E.W * 0.28, y: GY + 420, s: 0.5, baby: 1 }); });
  danger(g, t, 'THE FOX', E.W * 0.74, E.H * 0.16, 0.6);
}});
registerShot('h08', { draw(g, t, info) { // keep an eye on that fox
  const cam = { z: push(t, info, 0.12) }; steppe(g, t, cam, { GY: E.H * 0.35 });
  layer(g, cam, 1, g => fox(g, t, { x: E.W * 0.55, y: E.H * 0.87, s: 3.4, facing: -1, tilt: 0.1 }));
  const k = ease.out(prog(t, 0.4, 0.8)); if (k > 0) { g.save(); g.globalAlpha = k; g.strokeStyle = '#e4473a'; g.lineWidth = 10; g.beginPath(); g.arc(940, 506, 80 + 6 * Math.sin(t * 6), 0, Math.PI * 2); g.stroke(); g.restore(); }
  tag(g, t, 'REMEMBER THIS FOX', E.W * 0.72, E.H * 0.15, 0.6, 50);
}});
registerShot('h09', { draw(g, t, info) { // you are a Carnotaurus
  const cam = { z: push(t, info, 0.06) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.6 });
  layer(g, cam, 1, g => { eggShell(g, E.W * 0.64, GY + 300, 1.1, 1); carno(g, t, { x: E.W * 0.45, y: GY + 300, s: 0.62, baby: 1, mouth: 0.4 * Math.max(0, Math.sin(t * 3)) }); });
  claim(g, t, 'CARNOTAURUS', E.W * 0.5, E.H * 0.15, 0.4, 110);
}});
registerShot('h10', { draw(g, t, info) { // title: what if a carnotaurus was born today?
  nightSky(g, t); g.fillStyle = '#121029'; g.fillRect(-60, E.H * 0.8, E.W + 120, E.H);
  carno(g, t, { x: E.W * 0.5, y: E.H * 0.82, s: 0.5, baby: 1, sil: '#121029' });
  const k = ease.out(prog(t, 0.2, 0.6)); g.save(); g.globalAlpha = k;
  text(g, 'WHAT IF A CARNOTAURUS', E.W / 2, E.H * 0.25, { size: 96, color: '#ffffff', stroke: 18, strokeColor: '#2a1a12' });
  text(g, 'WAS BORN TODAY?', E.W / 2, E.H * 0.38, { size: 120, color: '#ffd23a', stroke: 22, strokeColor: '#2a1a12' }); g.restore();
}});
registerShot('h11', { draw(g, t, info) { // people think of T. rex
  creamBoard(g); const GY = E.H * 0.86; g.fillStyle = alpha('#2a1a12', 0.6); g.fillRect(0, GY, E.W, 5);
  const k = ease.out(prog(t, 0.3, 0.9)); trex(g, t, { x: E.W * lerp(1.3, 0.5, k), y: GY, s: 0.95 });
  claim(g, t, 'T. REX', E.W * 0.5, E.H * 0.1, 2.3, 110);
}});
registerShot('h12', { draw(g, t, info) { // fair enough: bigger, legendary bite
  creamBoard(g); const GY = E.H * 0.86; g.fillStyle = alpha('#2a1a12', 0.6); g.fillRect(0, GY, E.W, 5);
  trex(g, t, { x: E.W * 0.33, y: GY, s: 0.8, mouth: 0.6 * Math.max(0, Math.sin(t * 2.5)) }); carno(g, t, { x: E.W * 0.8, y: GY, s: 0.5 });
  tag(g, t, 'FAIR ENOUGH', E.W * 0.5, E.H * 0.1, 0.1); tag(g, t, 'BIGGER', E.W * 0.2, E.H * 0.24, 0.8); tag(g, t, 'LEGENDARY BITE', E.W * 0.43, E.H * 0.33, 2.1);
}});
registerShot('h13', { draw(g, t, info) { // a stranger problem
  const cam = { z: push(t, info, 0.08) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.6 });
  layer(g, cam, 1, g => carno(g, t, { x: E.W * 0.52, y: GY + 330, s: 0.72, look: -0.1 }));
  danger(g, t, 'A STRANGER PROBLEM', E.W * 0.5, E.H * 0.14, 1.0, 84);
}});
function runCarno(g, t, info, GY, o = {}) { // adult running with speed lines across a scrolling steppe
  const R = rng(5); g.save(); g.strokeStyle = alpha('#ffffff', 0.7); g.lineWidth = 6; g.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const y = E.H * (0.3 + R() * 0.55), x = ((R() * E.W - t * 1800) % E.W + E.W) % E.W; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 140 + R() * 120, y); g.stroke(); } g.restore();
  carno(g, t, { x: o.x ?? E.W * 0.52, y: GY, s: o.s ?? 0.7, walk: 2.4, mouth: o.mouth ?? 0.3 });
}
registerShot('h14', { draw(g, t, info) { // built for sprinting
  const cam = { x: -t * 900 }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.6 }); runCarno(g, t, info, GY + 330);
  claim(g, t, 'BUILT TO SPRINT', E.W * 0.5, E.H * 0.14, 0.9, 96);
}});
registerShot('h15', { draw(g, t, info) { // horns like a bull
  creamBoard(g); carno(g, t, { x: 905, y: 1182, s: 1.2 });
  bull(g, t, { x: E.W * 0.22, y: E.H * 0.6, s: 1.8 });
  tag(g, t, 'BULL', E.W * 0.26, E.H * 0.16, 0.2); tag(g, t, 'CARNOTAURUS', E.W * 0.7, E.H * 0.16, 0.5); claim(g, t, 'HORNS LIKE A BULL', E.W * 0.5, E.H * 0.9, 0.9, 80);
}});
registerShot('h16', { draw(g, t, info) { // nobody has ever found a baby
  creamBoard(g); const GY = E.H * 0.8;
  [0.25, 0.5, 0.75].forEach((u, i) => { const k = ease.out(prog(t, 0.3 + i * 0.3, 0.7 + i * 0.3)); if (k <= 0) return; g.save(); g.globalAlpha = k; g.translate(E.W * u, GY); g.setLineDash([16, 12]); g.lineWidth = 6; g.strokeStyle = alpha('#2a1a12', 0.6); g.beginPath(); g.ellipse(0, -150, 120, 150, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); text(g, '?', 0, -150, { size: 160, color: '#d9553e' }); g.restore(); });
  claim(g, t, 'BABY FOSSILS FOUND:', E.W * 0.42, E.H * 0.12, 2.6, 76); danger(g, t, '0', E.W * 0.86, E.H * 0.12, 4.6, 120);
}});
registerShot('h17', { draw(g, t, info) { // the story of one dinosaur, born into a world that forgot it
  const cam = { z: lerp(1.5, 1, ease.inOut(t / info.dur)) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.6 });
  layer(g, cam, 1, g => carno(g, t, { x: E.W * 0.5, y: GY + 260, s: 0.32, baby: 1 }));
  claim(g, t, 'ONE DINOSAUR', E.W * 0.5, E.H * 0.14, 0.4, 96); tag(g, t, 'A WORLD THAT FORGOT IT', E.W * 0.5, E.H * 0.27, 2.6, 46);
}});
registerShot('h18', { draw(g, t, info) { // trying to grow up anyway
  const cam = { x: -t * 60 }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.6 }); dusk(g, 0.3);
  layer(g, cam, 1, g => carno(g, t, { x: E.W * 0.3 + t * 110, y: GY + 300, s: 0.4, baby: 1, walk: 1.4 }));
  tag(g, t, 'GROWING UP ANYWAY', E.W * 0.5, E.H * 0.15, 0.6);
}});
