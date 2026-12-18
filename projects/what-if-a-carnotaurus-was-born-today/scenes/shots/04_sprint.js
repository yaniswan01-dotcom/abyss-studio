// 150–231: the tail muscle, speed, the stiff tail, the fox payoff, the horns myth.
import { E, registerShot, layer, ease, prog, text, circle, alpha, veil, glow, shake, lerp, rng, rr } from '/engine/core.js';
import { carno, steppe, human, sheep, fox, foxTrot, INK } from '/project/scenes/cast.js';
import { trex, train, bush, skeleton, faceStamp } from '/project/scenes/cast2.js';
import { claim, danger, tag, sfxWord, redX, creamBoard, dimLine } from '/project/scenes/shots/00_labels.js';

const push = (t, info, k = 0.05) => 1 + k * ease.inOut(t / info.dur);
const ground = (g, GY) => { g.fillStyle = alpha('#2a1a12', 0.6); g.fillRect(0, GY, E.W, 5); };
function speedLines(g, t, n = 14, a = 0.7) { const R = rng(5); g.save(); g.strokeStyle = alpha('#ffffff', a); g.lineWidth = 6; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const y = E.H * (0.3 + R() * 0.6), x = ((R() * E.W - t * 1800) % E.W + E.W) % E.W; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 140 + R() * 120, y); g.stroke(); } g.restore(); }
// red tail-to-thigh muscle band drawn over an adult carno at (x, y, s)
function muscle(g, t, x, y, s, k = 1) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(s, s); g.translate(0, -366); g.globalAlpha = 0.85;
  const L = lerp(0, 1, k); g.beginPath(); g.moveTo(-60, 10); g.quadraticCurveTo(-200, -70, -200 - 300 * L, -70 + 10 * L); g.lineTo(-200 - 300 * L, -40); g.quadraticCurveTo(-200, -20, -40, 60); g.closePath();
  g.fillStyle = '#d9443a'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.strokeStyle = alpha('#ffffff', 0.35); g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-80 - i * 70 * L, 20 - i * 8); g.lineTo(-120 - i * 70 * L, -40); g.stroke(); } g.restore(); }

registerShot('p01', { draw(g, t, info) { // it gets worse
  g.fillStyle = '#16121e'; g.fillRect(0, 0, E.W, E.H); carno(g, t, { x: E.W * 0.5, y: E.H * 0.95, s: 0.8, sil: '#050408' });
  glow(g, E.W * 0.5 + 345 * 0.8, E.H * 0.95 - 615 * 0.8, 50, '#ff8a1e', 0.8); danger(g, t, 'IT GETS WORSE', E.W * 0.5, E.H * 0.16, 0.2, 96);
}});
registerShot('p02', { draw(g, t, info) { // 2011, two researchers in Canada, muscles on a computer
  creamBoard(g); const GY = E.H * 0.9; ground(g, GY);
  g.save(); g.translate(E.W * 0.5, E.H * 0.5); rr(g, -430, -260, 860, 460, 24); g.fillStyle = '#2f3542'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); rr(g, -400, -230, 800, 400, 10); g.fillStyle = '#132a3a'; g.fill();
  g.fillRect(-40, 200, 80, 90); g.fillRect(-160, 280, 320, 20); g.restore();
  g.save(); g.beginPath(); g.rect(E.W * 0.5 - 400, E.H * 0.5 - 230, 800, 400); g.clip(); skeleton(g, t, { x: E.W * 0.52, y: E.H * 0.82, s: 0.48, col: '#9fe3ff' }); muscle(g, t, E.W * 0.52, E.H * 0.82, 0.48, ease.out(prog(t, 3.0, 5.0))); g.restore();
  human(g, t, { x: E.W * 0.14, y: GY, s: 1.0, pose: 'point', hat: null }); human(g, t, { x: E.W * 0.86, y: GY, s: 1.0, pose: 'stand', hat: null, look: -1 });
  claim(g, t, '2011', E.W * 0.5, E.H * 0.09, 0.5, 100); tag(g, t, 'CANADA', E.W * 0.82, E.H * 0.2, 1.2);
}});
registerShot('p03', { draw(g, t, info) { // something huge in the tail
  g.fillStyle = '#0f2232'; g.fillRect(0, 0, E.W, E.H); g.strokeStyle = alpha('#9fe3ff', 0.12); g.lineWidth = 2; for (let x = 0; x < E.W; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, E.H); g.stroke(); }
  skeleton(g, t, { x: E.W * 0.62, y: E.H * 0.88, s: 0.8, col: '#9fe3ff' });
  const k = ease.out(prog(t, 0.5, 1.0)); g.save(); g.strokeStyle = '#ffd23a'; g.lineWidth = 10; g.globalAlpha = k; g.beginPath(); g.ellipse(E.W * 0.33, E.H * 0.47, 340, 90, -0.05, 0, Math.PI * 2); g.stroke(); g.restore();
  claim(g, t, 'THE TAIL', E.W * 0.3, E.H * 0.25, 0.7, 90);
}});
registerShot('p04', { draw(g, t, info) { // tail-to-thigh muscle pulls the leg back
  creamBoard(g); const GY = E.H * 0.86; ground(g, GY); const x = E.W * 0.6;
  carno(g, t, { x, y: GY, s: 0.85, walk: t > 1.6 ? 0.9 : 0 }); muscle(g, t, x, GY, 0.85, ease.out(prog(t, 0.4, 1.4)));
  tag(g, t, 'TAIL', E.W * 0.15, E.H * 0.33, 0.6); tag(g, t, 'THIGH', E.W * 0.62, E.H * 0.26, 0.9); claim(g, t, 'PULLS THE LEG BACK', E.W * 0.5, E.H * 0.1, 2.8, 72);
}});
registerShot('p05', { draw(g, t, info) { // bigger than any other meat-eater studied
  creamBoard(g); const base = E.H * 0.85, bars = [['OTHER', 0.42], ['OTHER', 0.55], ['OTHER', 0.5], ['CARNO', 1]];
  claim(g, t, 'TAIL MUSCLE vs BODY SIZE', E.W * 0.5, E.H * 0.1, 0.2, 64);
  bars.forEach(([n, v], i) => { const k = ease.out(prog(t, 0.6 + i * 0.4, 1.3 + i * 0.4)), bx = E.W * (0.2 + i * 0.2), h = 520 * v * k; if (k <= 0) return; rr(g, bx - 90, base - h, 180, h, 10); g.fillStyle = i === 3 ? '#d9443a' : '#b8a888'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); text(g, n, bx, base + 40, { size: 40, color: INK }); });
  danger(g, t, 'BIGGEST', E.W * 0.8, E.H * 0.26, 3.0, 72);
  ground(g, base);
}});
registerShot('p06', { draw(g, t, info) { // a sprinter's engine
  creamBoard(g); const GY = E.H * 0.86; ground(g, GY); const k = ease.out(prog(t, 0.2, 0.7));
  carno(g, t, { x: E.W * 0.55, y: GY, s: 0.8 }); muscle(g, t, E.W * 0.55, GY, 0.8, 1);
  g.save(); g.translate(E.W * 0.2, E.H * 0.3); g.scale(k, k); rr(g, -110, -70, 220, 140, 14); g.fillStyle = '#6b6f78'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); [-60, 0, 60].forEach(px => { rr(g, px - 20, -110 + Math.sin(t * 20 + px) * 8, 40, 50, 6); g.fillStyle = '#9aa0aa'; g.fill(); g.stroke(); }); g.restore();
  claim(g, t, "A SPRINTER'S ENGINE", E.W * 0.5, E.H * 0.1, 0.3, 84);
}});
registerShot('p07', { draw(g, t, info) { // top speed never measured
  creamBoard(g); const cx = E.W / 2, cy = E.H * 0.62, R = 300;
  g.beginPath(); g.arc(cx, cy, R, Math.PI, 0); g.lineWidth = 40; g.strokeStyle = '#2a1a12'; g.stroke(); g.lineWidth = 26; g.strokeStyle = '#f6ecd6'; g.stroke();
  for (let i = 0; i <= 10; i++) { const a = Math.PI + i * Math.PI / 10; g.beginPath(); g.moveTo(cx + Math.cos(a) * (R - 40), cy + Math.sin(a) * (R - 40)); g.lineTo(cx + Math.cos(a) * (R - 70), cy + Math.sin(a) * (R - 70)); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
  const a = Math.PI * (1.2 + 0.6 * (0.5 + 0.5 * Math.sin(t * 7))); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * (R - 60), cy + Math.sin(a) * (R - 60)); g.lineWidth = 12; g.strokeStyle = '#d9443a'; g.stroke(); circle(g, cx, cy, 24, INK);
  sfxWord(g, t, '???', cx, cy - 120, 0.5, 90, 0); tag(g, t, 'TOP SPEED: NEVER MEASURED', cx, E.H * 0.86, 0.8, 50, 0);
}});
registerShot('p08', { draw(g, t, info) { // one of the fastest hunters of its time
  const cam = { x: -t * 900 }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.6 }); speedLines(g, t);
  carno(g, t, { x: E.W * 0.5, y: GY + 340, s: 0.75, walk: 2.4, mouth: 0.4 });
  claim(g, t, 'ONE OF THE FASTEST', E.W * 0.5, E.H * 0.12, 1.0, 90);
}});
registerShot('p09', { draw(g, t, info) { // you'd struggle to outrun a sheep
  const cam = { x: -t * 200 }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.55 });
  sheep(g, t, { x: E.W * 0.45 + t * 260, y: GY + 380, s: 1.2 }); human(g, t, { x: E.W * 0.3 + t * 150, y: GY + 420, s: 1.1, pose: 'stand', hat: null, walk: 2 });
  tag(g, t, 'YOU', E.W * 0.22, E.H * 0.3, 0.3); sfxWord(g, t, 'HUFF', E.W * 0.32, E.H * 0.42, 1.0, 60);
}});
registerShot('p10', { draw(g, t, info) { // a grown carno would struggle to lose one
  const cam = { x: -t * 900 }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.55 }); speedLines(g, t);
  sheep(g, t, { x: E.W * 0.78, y: GY + 400, s: 1.1 }); carno(g, t, { x: E.W * 0.42 + t * 60, y: GY + 420, s: 0.6, walk: 2.4, mouth: 0.5 });
  danger(g, t, 'NO ESCAPE', E.W * 0.5, E.H * 0.12, 0.6, 84);
}});
registerShot('p11', { draw(g, t, info) { // what could possibly get away?
  g.fillStyle = '#2a1a12'; g.fillRect(0, 0, E.W, E.H); glow(g, E.W * 0.5, E.H * 0.7, 500, '#6a4a30', 0.5); foxTrot(g, t, { x: E.W * 0.5, y: E.H * 0.85, s: 1.6 });
  claim(g, t, 'WHAT GETS AWAY?', E.W * 0.5, E.H * 0.2, 0.8, 100);
}});
registerShot('q01', { draw(g, t, info) { // freight train: unstoppable on a straight track
  g.fillStyle = linear(g); g.fillRect(0, 0, E.W, E.H); const GY = E.H * 0.78; g.fillStyle = '#c4a874'; g.fillRect(0, GY, E.W, E.H);
  g.fillStyle = '#5a4a3a'; for (let x = (-t * 900) % 80; x < E.W; x += 80) g.fillRect(x, GY + 6, 30, 14); g.fillStyle = '#7a7a80'; g.fillRect(0, GY - 4, E.W, 8);
  train(g, t, { x: E.W * 0.85, y: GY, s: 0.9, cars: 4 }); speedLines(g, t, 10, 0.5);
  claim(g, t, 'FREIGHT TRAIN', E.W * 0.5, E.H * 0.12, 0.3, 90); tag(g, t, 'UNSTOPPABLE', E.W * 0.5, E.H * 0.25, 1.6);
}});
function linear(g) { const gr = g.createLinearGradient(0, 0, 0, E.H); gr.addColorStop(0, '#9cc4e0'); gr.addColorStop(1, '#efe4cf'); return gr; }
registerShot('q02', { draw(g, t, info) { // useless at a sharp corner
  g.fillStyle = linear(g); g.fillRect(0, 0, E.W, E.H); g.fillStyle = '#c4a874'; g.fillRect(0, E.H * 0.6, E.W, E.H);
  g.lineWidth = 30; g.strokeStyle = '#7a7a80'; g.beginPath(); g.moveTo(-50, E.H * 0.9); g.lineTo(E.W * 0.6, E.H * 0.9); g.quadraticCurveTo(E.W * 0.75, E.H * 0.9, E.W * 0.75, E.H * 0.6); g.stroke();
  const k = ease.in(prog(t, 0, 0.7)), [sx, sy] = shake(t, t > 0.6 ? 14 : 0, 8); g.save(); g.translate(sx, sy);
  g.save(); g.translate(lerp(E.W * 0.1, E.W * 0.95, k), E.H * 0.9); g.rotate(t > 0.6 ? 0.3 : 0); train(g, t, { x: 0, y: 0, s: 0.6, cars: 3 }); g.restore(); g.restore();
  if (t > 0.6) sfxWord(g, t, 'CRASH!', E.W * 0.78, E.H * 0.4, 0.6, 110); danger(g, t, 'USELESS AT CORNERS', E.W * 0.4, E.H * 0.14, 0.9, 80);
}});
registerShot('q03', { draw(g, t, info) { // tail bones locked together tightly
  creamBoard(g); const y = E.H * 0.52;
  for (let i = 0; i < 6; i++) { const x = E.W * (0.16 + i * 0.13), k = ease.out(prog(t, 0.6 + i * 0.3, 0.9 + i * 0.3)), gap = lerp(40, 0, ease.inOut(prog(t, 2.6, 3.4)));
    g.save(); g.translate(x + (i - 2.5) * gap, y); rr(g, -80, -60, 160, 120, 22); g.fillStyle = '#efe6d2'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(-30, -60); g.lineTo(-10, -140); g.lineTo(20, -140); g.lineTo(30, -60); g.closePath(); g.fillStyle = '#efe6d2'; g.fill(); g.stroke();
    if (k > 0 && i < 5) { g.globalAlpha = k; rr(g, 60, -18, 40, 36, 8); g.fillStyle = '#d9443a'; g.fill(); g.stroke(); } g.restore(); }
  claim(g, t, 'LOCKED TAIL BONES', E.W * 0.5, E.H * 0.12, 0.3, 84); tag(g, t, 'STIFF TAIL', E.W * 0.5, E.H * 0.85, 3.0, 56, 0);
}});
registerShot('q04', { draw(g, t, info) { // a stiff tail turns slowly (top-down turning circles)
  creamBoard(g); const k = ease.inOut(prog(t, 0.3, 2.2));
  const arc = (cx, cy, r, col, lab, at) => { g.save(); g.setLineDash([22, 14]); g.lineWidth = 10; g.strokeStyle = col; g.beginPath(); g.arc(cx, cy, r, Math.PI, Math.PI + Math.PI * k); g.stroke(); g.restore(); tag(g, t, lab, cx, cy + 40, at, 44, 0); };
  arc(E.W * 0.3, E.H * 0.72, 330, '#d9443a', 'CARNOTAURUS', 1.2); arc(E.W * 0.76, E.H * 0.72, 110, '#4a7aa0', 'FOX', 1.4);
  claim(g, t, 'WIDE, SLOW TURNS', E.W * 0.5, E.H * 0.12, 0.8, 84);
}});
registerShot('q05', { draw(g, t, info) { // which brings back the fox
  const cam = { z: push(t, info, 0.08) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.55 });
  layer(g, cam, 1, g => foxTrot(g, t, { x: E.W * 0.2 + t * 200, y: GY + 380, s: 1.4 }));
  danger(g, t, 'THE FOX IS BACK', E.W * 0.5, E.H * 0.14, 0.3, 90);
}});
registerShot('q06', { draw(g, t, info) { // a few weeks later, this time you chase it
  const cam = { x: -t * 700 }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.55 }); speedLines(g, t, 10, 0.5);
  foxTrot(g, t, { x: E.W * 0.75, y: GY + 380, s: 1.2, speed: 4 }); carno(g, t, { x: E.W * 0.33, y: GY + 400, s: 0.55, baby: 0.55, walk: 2.4, mouth: 0.5 });
  tag(g, t, 'A FEW WEEKS LATER', E.W * 0.5, E.H * 0.12, 0.2); claim(g, t, 'YOU CHASE IT', E.W * 0.5, E.H * 0.25, 2.3, 72);
}});
registerShot('q07', { draw(g, t, info) { // you're faster, you're gaining
  const cam = { x: -t * 900 }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.55 }); speedLines(g, t);
  foxTrot(g, t, { x: E.W * 0.72, y: GY + 380, s: 1.2, speed: 4 }); carno(g, t, { x: E.W * lerp(0.3, 0.45, t / info.dur), y: GY + 400, s: 0.55, baby: 0.55, walk: 2.6, mouth: 0.6 });
  claim(g, t, 'FASTER', E.W * 0.3, E.H * 0.15, 0.1, 84); claim(g, t, 'GAINING', E.W * 0.68, E.H * 0.15, 1.0, 84);
}});
registerShot('q08', { draw(g, t, info) { // fox cuts left, you go straight into a bush
  const cam = {}; const { GY } = steppe(g, t, cam, { GY: E.H * 0.45 }); const cut = ease.inOut(prog(t, 0.6, 1.3)), run = prog(t, 0, 2.7);
  foxTrot(g, t, { x: E.W * 0.55 + cut * 40, y: GY + 380 - cut * 160, s: lerp(1.1, 0.8, cut), speed: 4, facing: 1 });
  const cx = lerp(E.W * 0.15, E.W * 0.68, Math.min(1, run)), hit = t > 2.7;
  bush(g, t, { x: E.W * 0.86, y: GY + 470, s: 2.1, shake: hit ? Math.max(0, 1 - (t - 2.7) * 2) : 0 });
  if (!hit) carno(g, t, { x: cx, y: GY + 480, s: 0.55, baby: 0.55, walk: 2.6, mouth: 0.5 });
  tag(g, t, 'CUTS LEFT', E.W * 0.55, E.H * 0.18, 0.7); if (hit) sfxWord(g, t, 'CRUNCH!', E.W * 0.75, E.H * 0.36, 2.7, 110);
}});
registerShot('q09', { draw(g, t, info) { // the fox walks away with a notch in its ear
  const cam = { z: push(t, info, 0.08) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.45 });
  layer(g, cam, 1, g => foxTrot(g, t, { x: E.W * 0.4 + t * 60, y: GY + 460, s: 2.2, speed: 1.2, notch: true }));
  const k = ease.out(prog(t, 0.4, 0.8)); if (k > 0) { g.save(); g.globalAlpha = k; g.strokeStyle = '#e4473a'; g.lineWidth = 9; g.beginPath(); g.arc(E.W * 0.4 + t * 60 + 175, GY + 460 - 290, 70, 0, Math.PI * 2); g.stroke(); g.restore(); }
  tag(g, t, 'NOTCHED EAR', E.W * 0.7, E.H * 0.14, 0.5);
}});
registerShot('q10', { draw(g, t, info) { // you walk away with a mouth full of thorns
  const cam = { z: push(t, info, 0.06) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.4 });
  layer(g, cam, 1, g => { carno(g, t, { x: E.W * 0.22, y: GY + 760, s: 1.15, baby: 0.55, mouth: 0.15 }); });
  const hx = E.W * 0.22 + 360 * 1.15, hy = GY + 760 - 470 * 1.15; g.save(); g.strokeStyle = '#3a3220'; g.lineWidth = 5; const R = rng(4); for (let i = 0; i < 9; i++) { const x = hx + 20 + R() * 180, y = hy + 40 + R() * 60; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 - R() * 40, y - 30); g.stroke(); } g.restore();
  sfxWord(g, t, 'OW.', E.W * 0.78, E.H * 0.22, 0.4, 100);
}});
registerShot('q11', { draw(g, t, info) { creamBoard(g); faceStamp(g, t, 1, 0.2); } });
registerShot('q12', { draw(g, t, info) { // horns for head-butting rivals, like bulls?
  creamBoard(g); const GY = E.H * 0.86; ground(g, GY); const k = 0.5 + 0.5 * Math.cos(t * 2.4 + Math.PI), gap = lerp(0, 160, k);
  carno(g, t, { x: E.W * 0.3 - gap, y: GY, s: 0.5, walk: 0 }); carno(g, t, { x: E.W * 0.7 + gap, y: GY, s: 0.5, facing: -1 });
  if (k < 0.12) sfxWord(g, t, 'BONK!', E.W * 0.5, E.H * 0.3, 0, 100, 0);
  tag(g, t, 'HEAD-BUTTING RIVALS?', E.W * 0.5, E.H * 0.12, 0.3, 52, 0);
}});
registerShot('q13', { draw(g, t, info) { // never been proven; scientists still don't know
  creamBoard(g); const GY = E.H * 0.86; ground(g, GY);
  carno(g, t, { x: E.W * 0.3, y: GY, s: 0.5 }); carno(g, t, { x: E.W * 0.7, y: GY, s: 0.5, facing: -1 }); redX(g, t, E.W * 0.5, E.H * 0.55, 150, 0.4);
  danger(g, t, 'NEVER PROVEN', E.W * 0.5, E.H * 0.12, 0.6, 90); tag(g, t, 'HORNS: STILL A MYSTERY', E.W * 0.5, E.H * 0.26, 1.8, 46, 0);
}});
