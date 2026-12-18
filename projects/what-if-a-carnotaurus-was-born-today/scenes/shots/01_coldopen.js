// Sample: cold open (0–20 s) + size board (81–98 s).
import { E, registerShot, layer, ease, prog, text, circle, alpha, veil, glow, shake, lerp } from '/engine/core.js';
import { carno, fox, foxTrot, steppe, human, fence, sheep, guanaco, mapSA, car, nightSky } from '/project/scenes/cast.js';
import { claim, danger, tag, sfxWord, redX, creamBoard, dimLine } from '/project/scenes/shots/00_labels.js';

const push = (t, info, k = 0.05) => 1 + k * ease.inOut(t / info.dur);

registerShot('c01', { draw(g, t, info) { // map → Chubut
  const f = ease.inOut(prog(t, 0.1, info.dur)), z = lerp(1, 1.8, f);
  mapSA(g, t, { h: 980, z, focus: f * 0.85, pin: prog(t, 1.4, 1.9) });
  claim(g, t, 'CHUBUT, ARGENTINA', E.W * 0.5, E.H * 0.1, 1.7, 80);
}});
registerShot('c02', { draw(g, t, info) { // farmer fixing fence in the wind
  const cam = { z: push(t, info), x: 8 * t }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.66 });
  layer(g, cam, 0.85, g => { sheep(g, t, { x: E.W * 0.18, y: GY + 60, s: 0.7 }); sheep(g, t, { x: E.W * 0.3, y: GY + 50, s: 0.6, facing: -1, seed: 2 }); });
  layer(g, cam, 1, g => { fence(g, t, { y: GY + 200, h: 130 }); human(g, t, { x: E.W * 0.62, y: GY + 250, s: 1.05, pose: 'hammer', hat: 'farmer', look: -1 }); });
  tag(g, t, 'SHEEP FARM', E.W * 0.78, E.H * 0.18, 1.1);
}});
registerShot('c03', { draw(g, t, info) { // guanacos graze on the slope
  const cam = { z: push(t, info), x: -6 * t }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.62 });
  layer(g, cam, 1, g => { guanaco(g, t, { x: E.W * 0.3, y: GY + 210, s: 1, graze: 1 }); guanaco(g, t, { x: E.W * 0.62, y: GY + 170, s: 0.8, graze: 0.2 + 0.2 * Math.sin(t), seed: 2, facing: -1 }); guanaco(g, t, { x: E.W * 0.82, y: GY + 120, s: 0.55, graze: 1, seed: 4 }); });
  claim(g, t, 'GUANACOS', E.W * 0.5, E.H * 0.12, 0.3, 84);
}});
registerShot('c04', { draw(g, t, info) { // fox trots along the ditch (the plant)
  const cam = { z: push(t, info, 0.04) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.6 });
  layer(g, cam, 1, g => { g.fillStyle = alpha('#8a6a48', 0.35); g.beginPath(); g.ellipse(E.W / 2, GY + 330, E.W * 0.8, 70, 0, 0, Math.PI * 2); g.fill(); foxTrot(g, t, { x: E.W * 0.15 + t * 330, y: GY + 330, s: 1.15 }); });
  danger(g, t, 'THE FOX', E.W * 0.5, E.H * 0.14, 0.6, 78);
}});
registerShot('c05', { draw(g, t, info) { // nobody worries about dinosaurs
  const cam = { z: push(t, info, 0.06) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.72 });
  layer(g, cam, 1, g => human(g, t, { x: E.W * 0.36, y: GY + 300, s: 1.8, pose: 'stand', hat: 'farmer', look: 1 }));
  const k = ease.out(prog(t, 0.3, 0.6)); if (k > 0) { g.save(); g.globalAlpha = k; [[E.W * 0.47, E.H * 0.36, 14], [E.W * 0.5, E.H * 0.3, 22]].forEach(([x, y, r]) => { circle(g, x, y, r + 5, '#2a1a12'); circle(g, x, y, r, '#fff'); });
    g.beginPath(); g.ellipse(E.W * 0.66, E.H * 0.24, 250, 170, 0, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#2a1a12'; g.stroke(); g.restore();
    carno(g, t, { x: E.W * 0.63, y: E.H * 0.36, s: 0.28, sil: '#3a2a22' }); }
  redX(g, t, E.W * 0.66, E.H * 0.24, 120, 1.2);
}});
registerShot('c06', { draw(g, t, info) { // 66 million years ago
  nightSky(g, t); const k = prog(t, 0.2, info.dur);
  const ax = lerp(E.W * 1.1, E.W * 0.62, k), ay = lerp(-E.H * 0.1, E.H * 0.42, k);
  g.save(); g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.strokeStyle = alpha(i % 2 ? '#ffd27a' : '#ff7a3a', 0.5 - i * 0.07); g.lineWidth = 60 - i * 8; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + 260 + i * 40, ay - 200 - i * 30); g.stroke(); } g.restore();
  glow(g, ax, ay, 140, '#ffb060', 0.8); circle(g, ax, ay, 34, '#4a3a34'); g.lineWidth = 6; g.strokeStyle = '#2a1a12'; g.stroke();
  g.fillStyle = '#121029'; g.beginPath(); g.moveTo(-50, E.H * 0.8); for (let x = -50; x <= E.W + 50; x += 60) g.lineTo(x, E.H * 0.8 + Math.sin(x * 0.006) * 24); g.lineTo(E.W + 50, E.H + 50); g.lineTo(-50, E.H + 50); g.fill();
  carno(g, t, { x: E.W * 0.26, y: E.H * 0.82, s: 0.55, sil: '#121029', look: -0.25 });
  const n = Math.round(66e6 * ease.out(prog(t, 1.7, 3.3)));
  if (t > 1.6) { text(g, n.toLocaleString('en-US'), E.W / 2, E.H * 0.16, { size: 110, color: '#ffd23a', stroke: 20, strokeColor: '#2a1a12' }); text(g, 'YEARS AGO', E.W / 2, E.H * 0.27, { size: 50, color: '#ffffff', stroke: 10, strokeColor: '#2a1a12' }); }
}});
registerShot('c07', { draw(g, t, info) { // Finished.
  const [sx, sy] = shake(t, 18 * (1 - prog(t, 0, 0.8)), 9);
  g.save(); g.translate(sx, sy); nightSky(g, t); g.fillStyle = '#121029'; g.fillRect(-60, E.H * 0.8, E.W + 120, E.H);
  glow(g, E.W * 0.62, E.H * 0.8, 900 * ease.out(prog(t, 0, 0.5)), '#ffd8a0', 1); g.restore();
  veil(g, '#ffffff', 1 - prog(t, 0.05, 0.6)); veil(g, '#000000', prog(t, 0.6, 1.1) * 0.85);
  sfxWord(g, t, 'FINISHED.', E.W / 2, E.H / 2, 0.55, 120, 0);
}});

// ---- size board ----
registerShot('b1', { draw(g, t, info) {
  creamBoard(g); const GY = E.H * 0.78;
  g.fillStyle = alpha('#2a1a12', 0.6); g.fillRect(0, GY, E.W, 5);
  carno(g, t, { x: E.W * 0.458, y: GY, s: 0.8, mouth: 0 });
  dimLine(g, t, E.W * 0.2, E.W * 0.65, E.H * 0.2, '7.5–8 M', 4.6);
  const k = ease.out(prog(t, 6.0, 6.5)); if (k > 0) { g.save(); g.globalAlpha = 0.9 * k; car(g, E.W * 0.2, GY + 150 - (1 - k) * 40, 420, {}); car(g, E.W * 0.2 + 430, GY + 150 - (1 - k) * 40, 420, { col: '#e0b04a' }); g.restore(); }
  tag(g, t, '2 FAMILY CARS', E.W * 0.82, E.H * 0.9, 6.4);
}});
registerShot('b2', { draw(g, t, info) {
  creamBoard(g); const GY = E.H * 0.82; g.fillStyle = alpha('#2a1a12', 0.6); g.fillRect(0, GY, E.W, 5);
  claim(g, t, '1.3–2.1 TONNES', E.W / 2, E.H * 0.14, 1.8, 96);
  const kc = ease.out(prog(t, 5.8, 6.2)), kp = ease.out(prog(t, 6.6, 7.0));
  carno(g, t, { x: E.W * 0.47, y: GY, s: 0.55 });
  if (kc > 0) { g.save(); g.globalAlpha = kc; car(g, E.W * 0.04, GY, 300, {}); g.restore(); tag(g, t, 'SMALL CAR', E.W * 0.13, E.H * 0.92, 5.9, 36); }
  if (kp > 0) { g.save(); g.globalAlpha = kp; car(g, E.W * 0.74, GY, 380, { col: '#d9553e', pickup: true }); g.restore(); tag(g, t, 'PICKUP TRUCK', E.W * 0.84, E.H * 0.92, 6.7, 36); }
}});
