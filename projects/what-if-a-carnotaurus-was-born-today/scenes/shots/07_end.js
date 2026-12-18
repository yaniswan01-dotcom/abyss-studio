// 384–486: the twist, the real danger, wonder, the callback, the CTA.
import { E, registerShot, layer, ease, prog, text, circle, alpha, veil, glow, shake, lerp, rng, rr } from '/engine/core.js';
import { carno, steppe, human, fence, sheep, guanaco, foxTrot, nightSky, INK } from '/project/scenes/cast.js';
import { skeleton, camera, person, bush, trex, egg } from '/project/scenes/cast2.js';
import { claim, danger, tag, sfxWord, redX, creamBoard } from '/project/scenes/shots/00_labels.js';

const push = (t, info, k = 0.05) => 1 + k * ease.inOut(t / info.dur);
function timeline(g, t, k) { const y = E.H * 0.6, x0 = E.W * 0.08, x1 = E.W * 0.92; g.lineWidth = 10; g.strokeStyle = INK; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y); g.lineTo(lerp(x0, x1, k), y); g.stroke();
  for (let i = 0; i <= 7; i++) { const x = lerp(x0, x1, i / 7); if (x > lerp(x0, x1, k)) break; g.beginPath(); g.moveTo(x, y - 18); g.lineTo(x, y + 18); g.lineWidth = 6; g.stroke(); } return { y, x0, x1 }; }

registerShot('e01', { draw(g, t, info) { // a real carno never met a single human
  creamBoard(g); const { y, x0, x1 } = timeline(g, t, 1);
  carno(g, t, { x: x0 + 150, y: y - 20, s: 0.22 }); tag(g, t, '~70 MILLION YEARS AGO', x0 + 160, y + 90, 0.4, 40, 0);
  const k = ease.out(prog(t, 1.4, 1.8)); if (k > 0) { g.save(); g.globalAlpha = k; human(g, t, { x: x1 - 30, y: y - 20, s: 0.7, hat: null, look: -1 }); g.restore(); tag(g, t, 'HUMANS', x1 - 30, y + 90, 1.5, 40, 0); }
  danger(g, t, 'NEVER MET', E.W * 0.5, E.H * 0.2, 2.0, 100);
}});
registerShot('e02', { draw(g, t, info) { // humans showed up long after
  creamBoard(g); const { y, x0, x1 } = timeline(g, t, 1); const k = ease.inOut(prog(t, 1.5, 4.5));
  carno(g, t, { x: x0 + 150, y: y - 20, s: 0.22 }); human(g, t, { x: x1 - 30, y: y - 20, s: 0.7, hat: null, look: -1 });
  g.save(); g.lineWidth = 8; g.strokeStyle = '#d9443a'; g.setLineDash([20, 14]); g.beginPath(); g.moveTo(x0 + 260, y - 150); g.lineTo(lerp(x0 + 260, x1 - 120, k), y - 150); g.stroke(); g.restore();
  claim(g, t, 'A VERY LONG GAP', E.W * 0.5, E.H * 0.25, 2.0, 84); tag(g, t, 'ALL DINOSAURS LIKE IT: GONE', E.W * 0.5, E.H * 0.85, 3.6, 42, 0);
}});
registerShot('e03', { draw(g, t, info) { // all the danger is a what if
  g.fillStyle = '#2a1a12'; g.fillRect(0, 0, E.W, E.H); claim(g, t, "IT'S ALL A", E.W / 2, E.H * 0.38, 0.2, 90); danger(g, t, 'WHAT IF', E.W / 2, E.H * 0.56, 0.6, 160);
}});
registerShot('e04', { draw(g, t, info) { // still half a mystery: horns, sound, young
  creamBoard(g); claim(g, t, 'STILL A MYSTERY', E.W / 2, E.H * 0.12, 0.3, 90);
  const card = (x, lab, at, draw) => { const k = ease.out(prog(t, at, at + 0.3)); if (k <= 0) return; g.save(); g.translate(x, E.H * 0.55); g.scale(k, k); rr(g, -220, -200, 440, 400, 20); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); draw(); text(g, '?', 140, -130, { size: 100, color: '#d9553e' }); g.restore(); tag(g, t, lab, x, E.H * 0.9, at + 0.1, 42, 0); };
  card(E.W * 0.2, 'HORNS', 2.6, () => { g.save(); rr(g, -216, -196, 432, 392, 18); g.clip(); carno(g, t, { x: -60 - 360 * 0.7, y: 20 + 572 * 0.7, s: 0.7 }); g.restore(); });
  card(E.W * 0.5, 'ITS SOUND', 4.2, () => { [40, 80, 120].forEach(r => { g.beginPath(); g.arc(-40, 0, r, -0.6, 0.6); g.lineWidth = 10; g.strokeStyle = '#5b8fb9'; g.stroke(); }); });
  card(E.W * 0.8, 'RAISING YOUNG', 5.2, () => egg(g, t, { x: 0, y: 120, s: 1.4 }));
}});
registerShot('e05', { draw(g, t, info) { // who's actually in danger here?
  g.fillStyle = '#2a1a12'; g.fillRect(0, 0, E.W, E.H); claim(g, t, "WHO'S REALLY", E.W / 2, E.H * 0.38, 0.2, 100); danger(g, t, 'IN DANGER?', E.W / 2, E.H * 0.56, 0.5, 130);
}});
registerShot('e06', { draw(g, t, info) { // not the hikers. the dinosaur.
  creamBoard(g); const GY = E.H * 0.86; g.fillStyle = alpha(INK, 0.6); g.fillRect(0, GY, E.W, 5);
  human(g, t, { x: E.W * 0.22, y: GY, s: 1.2, hat: 'hiker' }); carno(g, t, { x: E.W * 0.65, y: GY, s: 0.45, facing: -1 });
  if (t > 2.0) redX(g, t, E.W * 0.22, E.H * 0.62, 120, 2.0); if (t > 3.6) { g.save(); g.strokeStyle = '#d9443a'; g.lineWidth = 12; g.beginPath(); g.arc(E.W * 0.6, E.H * 0.62, 280, 0, Math.PI * 2 * ease.out(prog(t, 3.6, 4.1))); g.stroke(); g.restore(); }
  danger(g, t, 'THE DINOSAUR', E.W * 0.6, E.H * 0.14, 3.6, 96);
}});
registerShot('e07', { draw(g, t, info) { // within a week, cameras on every hill
  const cam = { z: push(t, info, 0.05) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.55 });
  layer(g, cam, 1, g => carno(g, t, { x: E.W * 0.5, y: GY + 380, s: 0.5 }));
  [[0.12, 0.5], [0.3, 0.42], [0.72, 0.44], [0.9, 0.52], [0.2, 0.75], [0.84, 0.78]].forEach(([u, v], i) => camera(g, t, E.W * u, E.H * v, 0.6, 0.3 + i * 0.35));
  tag(g, t, 'WITHIN A WEEK', E.W / 2, E.H * 0.13, 0.3, 56, 0);
}});
registerShot('e08', { draw(g, t, info) { // within a month, a zoo
  creamBoard(g); const GY = E.H * 0.86; g.fillStyle = alpha(INK, 0.6); g.fillRect(0, GY, E.W, 5);
  carno(g, t, { x: E.W * 0.5, y: GY, s: 0.5 }); const k = ease.out(prog(t, 0.3, 0.8));
  g.save(); g.strokeStyle = '#4a4a50'; g.lineWidth = 16; for (let i = 0; i <= 12; i++) { const x = E.W * 0.1 + i * E.W * 0.067; g.beginPath(); g.moveTo(x, GY); g.lineTo(x, GY - 720 * k); g.stroke(); } g.lineWidth = 24; g.beginPath(); g.moveTo(E.W * 0.08, GY - 720 * k); g.lineTo(E.W * 0.92, GY - 720 * k); g.stroke(); g.restore();
  tag(g, t, 'WITHIN A MONTH', E.W / 2, E.H * 0.07, 0.3, 50, 0); claim(g, t, 'ZOO', E.W * 0.82, E.H * 0.25, 0.9, 100);
}});
registerShot('e09', { draw(g, t, info) { // ranchers would want it gone
  const cam = { z: push(t, info, 0.05) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.55 });
  layer(g, cam, 1, g => { fence(g, t, { y: GY + 200, h: 120 }); sheep(g, t, { x: E.W * 0.3, y: GY + 400, s: 1.2 }); human(g, t, { x: E.W * 0.62, y: GY + 430, s: 1.2, pose: 'point', hat: 'farmer', look: 1 }); });
  tag(g, t, 'RANCHERS', E.W * 0.62, E.H * 0.14, 0.4); claim(g, t, 'A SHEEP IS A SHEEP', E.W * 0.5, E.H * 0.28, 1.6, 72);
}});
registerShot('e10', { draw(g, t, info) { // one animal vs eight billion curious people
  creamBoard(g); const k = prog(t, 0.4, 3.2); const n = Math.floor(lerp(0, 220, ease.in(k)));
  for (let i = 0; i < n; i++) { const c = i % 22, r = Math.floor(i / 22); const x = E.W * 0.34 + c * 54, y = E.H * 0.2 + r * 82; person(g, x, y, 0.55, ['#f7f3ea', '#ffd9a8', '#c99a76', '#8a5a3a'][i % 4]); }
  carno(g, t, { x: E.W * 0.14, y: E.H * 0.78, s: 0.2, baby: 1 }); tag(g, t, 'ONE ANIMAL', E.W * 0.14, E.H * 0.88, 0.4, 40, 0);
  claim(g, t, '8,000,000,000', E.W * 0.62, E.H * 0.92, 3.6, 90);
}});
registerShot('e11', { draw(g, t, info) { // it only had to survive the end of the world
  nightSky(g, t); const k = prog(t, 0, 1.6), ax = lerp(E.W * 1.1, E.W * 0.62, k), ay = lerp(-E.H * 0.1, E.H * 0.42, k);
  g.save(); g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.strokeStyle = alpha(i % 2 ? '#ffd27a' : '#ff7a3a', 0.5 - i * 0.07); g.lineWidth = 60 - i * 8; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + 260 + i * 40, ay - 200 - i * 30); g.stroke(); } g.restore();
  glow(g, ax, ay, 140, '#ffb060', 0.8); circle(g, ax, ay, 34, '#4a3a34');
  g.fillStyle = '#121029'; g.fillRect(-60, E.H * 0.8, E.W + 120, E.H); carno(g, t, { x: E.W * 0.26, y: E.H * 0.82, s: 0.55, sil: '#121029', look: -0.25 });
  if (t > 1.6) { glow(g, E.W * 0.62, E.H * 0.8, 900 * ease.out(prog(t, 1.6, 2.1)), '#ffd8a0', 1); veil(g, '#ffffff', 0.7 * (1 - prog(t, 1.6, 2.4))); }
  claim(g, t, 'THE END OF THE WORLD', E.W / 2, E.H * 0.16, 2.2, 90);
}});
registerShot('e12', { draw(g, t, info) { // most dinosaurs are known only from bones; this one left its skin
  creamBoard(g); skeleton(g, t, { x: E.W * 0.5, y: E.H * 0.92, s: 0.6, col: '#cdbb96' });
  claim(g, t, 'WE KNOW WHAT IT LOOKED LIKE', E.W / 2, E.H * 0.12, 0.3, 72); tag(g, t, 'MOST DINOSAURS: BONES ONLY', E.W / 2, E.H * 0.25, 4.1, 44, 0);
}});
registerShot('e13', { draw(g, t, info) { // its skin, its scales, the bumps along its sides
  creamBoard(g); const k = ease.inOut(prog(t, 0.1, 1.6)); skeleton(g, t, { x: E.W * 0.55, y: E.H * 0.95, s: 0.7, col: '#cdbb96' });
  g.save(); g.beginPath(); g.rect(0, 0, E.W * k, E.H); g.clip(); creamBoard(g); carno(g, t, { x: E.W * 0.55, y: E.H * 0.95, s: 0.7 }); g.restore();
  tag(g, t, 'SKIN', E.W * 0.2, E.H * 0.2, 0.2); tag(g, t, 'SCALES', E.W * 0.45, E.H * 0.14, 1.3); tag(g, t, 'BUMPS', E.W * 0.7, E.H * 0.2, 2.7);
}});
registerShot('e14', { draw(g, t, info) { // lying in the mud, kept a picture of itself for us
  g.fillStyle = '#7c6a56'; g.fillRect(0, 0, E.W, E.H); const k = ease.out(prog(t, 3.2, 3.8));
  g.save(); g.translate(E.W / 2, E.H / 2); g.rotate(-0.04 * k); g.scale(lerp(1, 0.78, k), lerp(1, 0.78, k));
  if (k > 0) { rr(g, -E.W / 2 - 40, -E.H / 2 - 40, E.W + 80, E.H + 160, 10); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); }
  g.beginPath(); g.rect(-E.W / 2, -E.H / 2, E.W, E.H); g.clip(); g.translate(-E.W / 2, -E.H / 2);
  g.fillStyle = '#8f7c66'; g.fillRect(0, 0, E.W, E.H); carno(g, t, { x: E.W * 0.5, y: E.H * 0.85, s: 0.62, sil: '#6e5c48' }); g.save(); g.globalAlpha = k; carno(g, t, { x: E.W * 0.5, y: E.H * 0.85, s: 0.62 }); g.restore();
  g.restore(); tag(g, t, '70 MILLION YEARS AGO', E.W * 0.5, E.H * 0.1, 0.4, 46, 0); if (k > 0.5) claim(g, t, 'A PICTURE OF ITSELF', E.W * 0.5, E.H * 0.92, 3.4, 72);
}});
registerShot('e15', { draw(g, t, info) { // museum in Buenos Aires
  g.fillStyle = '#e8dcc6'; g.fillRect(0, 0, E.W, E.H); g.fillStyle = '#cbb894'; g.fillRect(0, E.H * 0.82, E.W, E.H); [0.08, 0.92].forEach(u => { g.fillStyle = '#ddd0b8'; g.fillRect(E.W * u - 50, 0, 100, E.H * 0.82); g.lineWidth = 6; g.strokeStyle = alpha(INK, 0.5); g.strokeRect(E.W * u - 50, 0, 100, E.H * 0.82); });
  glow(g, E.W * 0.5, E.H * 0.4, 500, '#fff6d8', 0.3); rr(g, E.W * 0.2, E.H * 0.8, E.W * 0.6, 60, 8); g.fillStyle = '#8a6a48'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  skeleton(g, t, { x: E.W * 0.55, y: E.H * 0.8, s: 0.62, col: '#d2c09a' }); human(g, t, { x: E.W * 0.12, y: E.H * 0.95, s: 0.9, hat: null, look: 1 });
  claim(g, t, 'BUENOS AIRES', E.W / 2, E.H * 0.1, 0.4, 90); tag(g, t, 'STILL WEARING ITS HORNS', E.W * 0.72, E.H * 0.22, 2.8, 42);
}});
// ---- callback ----
registerShot('e16', { draw(g, t, info) { const cam = { z: push(t, info), x: 8 * t }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.66 });
  layer(g, cam, 0.85, g => { sheep(g, t, { x: E.W * 0.18, y: GY + 60, s: 0.7 }); sheep(g, t, { x: E.W * 0.3, y: GY + 50, s: 0.6, facing: -1, seed: 2 }); });
  layer(g, cam, 1, g => { fence(g, t, { y: GY + 200, h: 130 }); human(g, t, { x: E.W * 0.62, y: GY + 250, s: 1.05, pose: 'hammer', hat: 'farmer', look: -1 }); });
  tag(g, t, 'SAME FENCE', E.W * 0.78, E.H * 0.18, 1.6); } });
registerShot('e17', { draw(g, t, info) { const cam = { z: push(t, info), x: -6 * t }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.62 });
  layer(g, cam, 1, g => { guanaco(g, t, { x: E.W * 0.3, y: GY + 210, s: 1, graze: 1 }); guanaco(g, t, { x: E.W * 0.65, y: GY + 170, s: 0.8, graze: 1, seed: 2, facing: -1 }); }); } });
registerShot('e18', { draw(g, t, info) { // the notched fox never runs in a straight line anymore
  const cam = {}; const { GY } = steppe(g, t, cam, { GY: E.H * 0.55 }); const x = E.W * 0.1 + t * 300, y = GY + 360 + Math.sin(t * 2.4) * 90;
  g.save(); g.setLineDash([16, 14]); g.lineWidth = 6; g.strokeStyle = alpha('#d9443a', 0.7); g.beginPath(); for (let tt = 0; tt <= t; tt += 0.05) g.lineTo(E.W * 0.1 + tt * 300, GY + 360 + Math.sin(tt * 2.4) * 90); g.stroke(); g.restore();
  foxTrot(g, t, { x, y, s: 1.1, notch: true }); tag(g, t, 'NOTCHED EAR', E.W * 0.5, E.H * 0.14, 1.0); if (t > 3.8) claim(g, t, 'NEVER STRAIGHT', E.W * 0.5, E.H * 0.27, 3.8, 72);
}});
registerShot('e19', { draw(g, t, info) { // everyone knows dinosaurs are gone
  const cam = { z: push(t, info, 0.06) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.72 });
  layer(g, cam, 1, g => human(g, t, { x: E.W * 0.36, y: GY + 300, s: 1.8, pose: 'stand', hat: 'farmer', look: 1 }));
  tag(g, t, 'DINOSAURS: GONE', E.W * 0.7, E.H * 0.3, 0.6, 56);
}});
registerShot('e20', { draw(g, t, info) { // almost everyone.
  const cam = { z: push(t, info, 0.1) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.5 }); veil(g, '#1a1420', 0.55);
  layer(g, cam, 1, g => { bush(g, t, { x: E.W * 0.5, y: GY + 520, s: 4.2 }); });
  [[-34, 0], [34, 0]].forEach(([dx]) => { glow(g, E.W * 0.5 + dx, E.H * 0.6, 40, '#ffb030', 0.9); g.save(); g.translate(E.W * 0.5 + dx, E.H * 0.6); g.scale(1, Math.max(0.1, 1 - Math.max(0, Math.sin(t * 4)) * 0.0)); g.beginPath(); g.ellipse(0, 0, 18, 10, 0, 0, Math.PI * 2); g.fillStyle = '#ff9a1e'; g.fill(); g.fillStyle = '#120804'; g.fillRect(-3, -9, 6, 18); g.restore(); });
  claim(g, t, 'ALMOST EVERYONE.', E.W / 2, E.H * 0.18, 0.1, 90);
}});
// ---- CTA ----
registerShot('cta1', { draw(g, t, info) { // zigzag or climb a tree? tell me in the comments
  creamBoard(g); const box = (x, lab, at, col) => { const k = ease.out(prog(t, at, at + 0.3)); if (k <= 0) return; g.save(); g.translate(x, E.H * 0.48); g.scale(k, k); rr(g, -330, -200, 660, 400, 26); g.fillStyle = col; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); text(g, lab, 0, 0, { size: 80, color: '#fff', stroke: 14, strokeColor: INK }); g.restore(); };
  box(E.W * 0.27, 'ZIGZAG', 0.2, '#d9553e'); box(E.W * 0.73, 'CLIMB A TREE', 1.0, '#4f7a3a'); text(g, 'OR', E.W / 2, E.H * 0.48, { size: 70, color: INK });
  tag(g, t, 'TELL ME IN THE COMMENTS', E.W / 2, E.H * 0.88, 3.2, 52, 0);
}});
registerShot('cta2', { draw(g, t, info) { // vote: Spinosaurus, Therizinosaurus, Argentinosaurus
  creamBoard(g); claim(g, t, 'WHO HATCHES NEXT?', E.W / 2, E.H * 0.12, 0.2, 90);
  const shapes = [
    (g) => { g.beginPath(); g.moveTo(-200, 40); g.quadraticCurveTo(0, -40, 160, -20); g.lineTo(200, 0); g.quadraticCurveTo(0, 60, -200, 50); g.fill(); g.beginPath(); g.moveTo(-80, -10); g.quadraticCurveTo(0, -150, 80, -14); g.fill(); g.fillRect(-20, 30, 20, 90); g.fillRect(30, 30, 20, 90); },
    (g) => { g.beginPath(); g.ellipse(0, 0, 110, 80, -0.3, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(60, -40); g.quadraticCurveTo(120, -160, 140, -170); g.lineTo(160, -150); g.quadraticCurveTo(130, -100, 90, -10); g.fill(); g.lineWidth = 8; g.strokeStyle = g.fillStyle; [0, 1, 2].forEach(i => { g.beginPath(); g.moveTo(80, 10); g.lineTo(150 + i * 6, 60 + i * 20); g.stroke(); }); g.fillRect(-40, 60, 22, 70); g.fillRect(10, 60, 22, 70); },
    (g) => { g.beginPath(); g.ellipse(0, 0, 150, 60, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(100, -20); g.quadraticCurveTo(170, -120, 200, -200); g.lineTo(220, -190); g.quadraticCurveTo(190, -100, 130, 20); g.fill(); g.beginPath(); g.moveTo(-120, -10); g.quadraticCurveTo(-200, 0, -260, 40); g.lineTo(-120, 30); g.fill(); [-90, -40, 40, 90].forEach(x => g.fillRect(x, 30, 26, 90)); }];
  ['SPINOSAURUS', 'THERIZINOSAURUS', 'ARGENTINOSAURUS'].forEach((n, i) => { const at = 2.1 + i * 0.4, k = ease.out(prog(t, at, at + 0.3)); if (k <= 0) return; const x = E.W * (0.2 + i * 0.3);
    g.save(); g.translate(x, E.H * 0.52); g.scale(k, k); rr(g, -260, -230, 520, 460, 24); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#3a2a22'; g.save(); g.translate(0, 0); shapes[i](g); g.restore(); g.restore(); tag(g, t, n, x, E.H * 0.86, at + 0.1, 36, 0); });
  tag(g, t, 'VOTE BELOW', E.W / 2, E.H * 0.96, 5.4, 40, 0);
}});
registerShot('cta3', { draw(g, t, info) { // subscribe for when the next egg cracks
  creamBoard(g); const tap = (t > 1.6 && (t % 0.5) < 0.12) ? 1 : 0; egg(g, t, { x: E.W * 0.5, y: E.H * 0.62, s: 2.2, shake: tap, crack: prog(t, 1.6, 2.8) });
  const k = ease.out(prog(t, 0.2, 0.5)); g.save(); g.translate(E.W / 2, E.H * 0.82); g.scale(k, k); rr(g, -260, -60, 520, 120, 60); g.fillStyle = '#e0302a'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); text(g, 'SUBSCRIBE', 0, 4, { size: 64, color: '#fff' }); g.restore();
  claim(g, t, 'THE NEXT EGG CRACKS SOON', E.W / 2, E.H * 0.12, 0.6, 72);
}});
