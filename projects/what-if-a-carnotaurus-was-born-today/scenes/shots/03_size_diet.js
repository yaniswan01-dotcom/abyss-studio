// 98–150: head, horns, arms, then the menu.
import { E, registerShot, layer, ease, prog, text, circle, alpha, veil, glow, shake, lerp, rng, rr } from '/engine/core.js';
import { carno, steppe, human, sheep, guanaco, fence } from '/project/scenes/cast.js';
import { trex, puma, rhea, hare, beetle, lizard, bush, rocks } from '/project/scenes/cast2.js';
import { claim, danger, tag, sfxWord, redX, creamBoard, dimLine } from '/project/scenes/shots/00_labels.js';

const push = (t, info, k = 0.05) => 1 + k * ease.inOut(t / info.dur);
// place an adult carno so its head lands at (hx, hy)
const headAt = (hx, hy, s) => ({ x: hx - 360 * s, y: hy + 572 * s, s });
const ring = (g, t, x, y, rx, ry, at) => { const k = ease.out(prog(t, at, at + 0.4)); if (k <= 0) return; g.save(); g.strokeStyle = '#e4473a'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, -1.6, -1.6 + Math.PI * 2 * k); g.stroke(); g.restore(); };

registerShot('s01', { draw(g, t, info) { // short and deep, like a boxer's
  creamBoard(g); carno(g, t, headAt(E.W * 0.55, E.H * 0.5, 1.5 * push(t, info, 0.04)));
  ring(g, t, E.W * 0.57, E.H * 0.47, 210, 180, 0.3);
  tag(g, t, 'SHORT + DEEP', E.W * 0.25, E.H * 0.2, 0.4, 52); claim(g, t, "LIKE A BOXER'S", E.W * 0.25, E.H * 0.34, 1.7, 70);
}});
registerShot('s02', { draw(g, t, info) { // two thick horns, "meat-eating bull"
  creamBoard(g); carno(g, t, headAt(E.W * 0.62, E.H * 0.6, 1.5));
  ring(g, t, E.W * 0.585, E.H * 0.45, 110, 95, 0.4);
  claim(g, t, 'CARNO + TAURUS', E.W * 0.28, E.H * 0.3, 2.0, 72); tag(g, t, '"MEAT-EATING BULL"', E.W * 0.28, E.H * 0.46, 2.6, 50);
}});
registerShot('s03', { draw(g, t, info) { // arms tiny even vs T. rex
  creamBoard(g); const GY = E.H * 0.86; g.fillStyle = alpha('#2a1a12', 0.6); g.fillRect(0, GY, E.W, 5);
  trex(g, t, { x: E.W * 0.3, y: GY, s: 0.7 }); carno(g, t, { x: E.W * 0.78, y: GY, s: 0.62 });
  ring(g, t, E.W * 0.375, E.H * 0.66, 60, 60, 0.6); ring(g, t, E.W * 0.795, E.H * 0.7, 50, 50, 1.4);
  tag(g, t, 'T. REX ARMS', E.W * 0.25, E.H * 0.12, 0.6); danger(g, t, 'EVEN TINIER', E.W * 0.75, E.H * 0.12, 1.6, 70);
}});
registerShot('s04', { draw(g, t, info) { // next to yours, T. rex looks like it does push-ups
  creamBoard(g); const GY = E.H * 0.86; g.fillStyle = alpha('#2a1a12', 0.6); g.fillRect(0, GY, E.W, 5);
  trex(g, t, { x: E.W * 0.45, y: GY, s: 0.95, pushups: 1 });
  sfxWord(g, t, 'PUSH-UPS!', E.W * 0.75, E.H * 0.25, 1.8, 96);
}});
registerShot('s05', { draw(g, t, info) { // Horns. No arms.
  g.fillStyle = '#2a1a12'; g.fillRect(0, 0, E.W, E.H);
  claim(g, t, 'HORNS.', E.W * 0.5, E.H * 0.38, 0.0, 150); if (t > 0.85) danger(g, t, 'NO ARMS.', E.W * 0.5, E.H * 0.62, 0.85, 150);
}});
registerShot('d01', { draw(g, t, info) { // what's on the menu?
  creamBoard(g); const k = ease.out(prog(t, 0.1, 0.5)); g.save(); g.translate(E.W / 2, E.H / 2); g.rotate(-0.03); g.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); g.globalAlpha = k;
  rr(g, -420, -300, 840, 600, 24); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#2a1a12'; g.stroke();
  text(g, 'MENU', 0, -200, { size: 110, color: '#d9553e' }); [-60, 40, 140].forEach((y, i) => { g.fillStyle = alpha('#2a1a12', 0.25); g.fillRect(-300, y, 600 - i * 80, 22); }); g.restore();
}});
registerShot('d02', { draw(g, t, info) { // guanaco, wild relative of the llama
  const cam = { z: push(t, info, 0.06), x: -10 * t }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.55 });
  layer(g, cam, 1, g => { guanaco(g, t, { x: E.W * 0.45, y: GY + 380, s: 1.6, graze: 0.1 }); guanaco(g, t, { x: E.W * 0.8, y: GY + 200, s: 0.8, graze: 1, seed: 3 }); });
  claim(g, t, 'GUANACO', E.W * 0.5, E.H * 0.12, 0.5, 96); tag(g, t, 'LLAMA COUSIN', E.W * 0.78, E.H * 0.3, 4.0);
}});
registerShot('d03', { draw(g, t, info) { // pumas already know this
  const cam = { z: push(t, info, 0.1) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.5 });
  layer(g, cam, 1, g => { guanaco(g, t, { x: E.W * 0.78, y: GY + 160, s: 0.7, graze: 1 }); puma(g, t, { x: E.W * 0.36, y: GY + 420, s: 1.6, pose: 'crouch' }); bush(g, t, { x: E.W * 0.12, y: GY + 470, s: 1.6 }); });
  danger(g, t, 'PUMA', E.W * 0.36, E.H * 0.14, 0.4, 96);
}});
registerShot('d04', { draw(g, t, info) { // ~3/4 of puma diet = guanaco
  creamBoard(g); const cx = E.W * 0.36, cy = E.H * 0.55, R = 280, k = ease.inOut(prog(t, 0.6, 2.4));
  circle(g, cx, cy, R + 8, '#2a1a12'); circle(g, cx, cy, R, '#e8dcc0');
  g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.75 * k); g.closePath(); g.fillStyle = '#c98b4e'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#2a1a12'; g.stroke();
  claim(g, t, 'PUMA DIET', E.W * 0.36, E.H * 0.1, 0.2, 80); claim(g, t, '~3/4', E.W * 0.74, E.H * 0.42, 2.6, 150); tag(g, t, 'GUANACO', E.W * 0.74, E.H * 0.6, 2.9, 56);
  tag(g, t, 'CENTRAL PATAGONIA SHEEP RANCHES', E.W * 0.5, E.H * 0.94, 1.0, 34, 0);
}});
registerShot('d05', { draw(g, t, info) { // rheas
  const cam = { x: -t * 300 }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.55 });
  rhea(g, t, { x: E.W * 0.3 + t * 260, y: GY + 380, s: 1.3 }); rhea(g, t, { x: E.W * 0.05 + t * 260, y: GY + 300, s: 0.9 });
  claim(g, t, 'RHEAS', E.W * 0.5, E.H * 0.12, 0.3, 96); tag(g, t, 'BIG FLIGHTLESS BIRDS', E.W * 0.72, E.H * 0.26, 1.3);
}});
registerShot('d06', { draw(g, t, info) { // hares
  const cam = {}; const { GY } = steppe(g, t, cam, { GY: E.H * 0.55 });
  hare(g, t, { x: E.W * 0.35 + t * 250, y: GY + 380, s: 1.5 }); claim(g, t, 'HARES', E.W * 0.5, E.H * 0.12, 0.2, 96);
}});
registerShot('d07', { draw(g, t, info) { // and sheep. A lot of sheep.
  const cam = { z: lerp(1.3, 1, ease.out(prog(t, 1.6, 2.6))) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.5 });
  layer(g, cam, 1, g => { const R = rng(8); const n = t > 1.8 ? 26 : 3; for (let i = 0; i < n; i++) { const r = i < 3 ? [0.35 + i * 0.15, 0.85] : [R(), 0.55 + R() * 0.4]; sheep(g, t, { x: E.W * r[0], y: E.H * r[1], s: 0.5 + r[1] * 0.5, seed: i, facing: R() < 0.5 ? 1 : -1 }); } });
  claim(g, t, 'SHEEP', E.W * 0.5, E.H * 0.12, 0.2, 96); danger(g, t, 'A LOT OF SHEEP', E.W * 0.5, E.H * 0.25, 1.9, 70);
}});
registerShot('d08', { draw(g, t, info) { // you're the size of a shoebox
  creamBoard(g); const GY = E.H * 0.8; g.fillStyle = alpha('#2a1a12', 0.6); g.fillRect(0, GY, E.W, 5);
  g.save(); g.translate(E.W * 0.62, GY); rr(g, -150, -150, 300, 150, 8); g.fillStyle = '#c9925a'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#2a1a12'; g.stroke(); rr(g, -160, -172, 320, 32, 6); g.fillStyle = '#b07a46'; g.fill(); g.stroke(); g.restore();
  carno(g, t, { x: E.W * 0.32, y: GY, s: 0.5, baby: 1 });
  tag(g, t, 'SHOEBOX', E.W * 0.62, E.H * 0.42, 0.6); claim(g, t, 'YOU, RIGHT NOW', E.W * 0.32, E.H * 0.2, 0.3, 76);
}});
registerShot('d09', { draw(g, t, info) { // beetles and lizards
  const cam = { z: push(t, info, 0.05) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.5 });
  layer(g, cam, 1, g => { beetle(g, t, { x: E.W * 0.62 + t * 40, y: GY + 420, s: 1.6 }); lizard(g, t, { x: E.W * 0.82 + t * 80, y: GY + 340, s: 1.4 }); carno(g, t, { x: E.W * 0.32 + t * 50, y: GY + 430, s: 0.55, baby: 1, walk: 1.8, mouth: 0.5 * Math.max(0, Math.sin(t * 5)) }); });
  tag(g, t, 'BEETLES', E.W * 0.62, E.H * 0.36, 0.2); tag(g, t, 'LIZARDS', E.W * 0.84, E.H * 0.24, 0.8);
}});
registerShot('d10', { draw(g, t, info) { // sheep not in danger, for once
  const cam = { z: push(t, info, 0.05) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.5 });
  layer(g, cam, 1, g => { fence(g, t, { y: GY + 160, h: 110 }); sheep(g, t, { x: E.W * 0.6, y: GY + 420, s: 1.5 }); sheep(g, t, { x: E.W * 0.82, y: GY + 380, s: 1.2, seed: 3, facing: -1 }); carno(g, t, { x: E.W * 0.25, y: GY + 450, s: 0.4, baby: 1 }); });
  claim(g, t, 'NOT IN DANGER', E.W * 0.5, E.H * 0.12, 1.2, 84); tag(g, t, '(FOR ONCE)', E.W * 0.5, E.H * 0.24, 2.6);
}});
