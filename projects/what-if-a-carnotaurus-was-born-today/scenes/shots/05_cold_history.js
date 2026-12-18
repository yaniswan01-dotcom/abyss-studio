// 231–321: the skin study, winter, the condor; the 1984 find.
import { E, registerShot, layer, ease, prog, text, circle, alpha, veil, glow, shake, lerp, rng, rr } from '/engine/core.js';
import { carno, steppe, human, fence, INK, PAL } from '/project/scenes/cast.js';
import { condor, rocks, skeleton, faceStamp, cretaceous, snow, snowGround, bush, camera } from '/project/scenes/cast2.js';
import { claim, danger, tag, sfxWord, redX, creamBoard, dimLine } from '/project/scenes/shots/00_labels.js';

const push = (t, info, k = 0.05) => 1 + k * ease.inOut(t / info.dur);
const headAt = (hx, hy, s) => ({ x: hx - 360 * s, y: hy + 572 * s, s });
const ring = (g, t, x, y, rx, ry, at, col = '#e4473a') => { const k = ease.out(prog(t, at, at + 0.4)); if (k <= 0) return; g.save(); g.strokeStyle = col; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, -1.6, -1.6 + Math.PI * 2 * k); g.stroke(); g.restore(); };
const rockBg = (g) => { g.fillStyle = '#9a8670'; g.fillRect(0, 0, E.W, E.H); const R = rng(6); for (let i = 0; i < 60; i++) circle(g, R() * E.W, R() * E.H, 10 + R() * 50, alpha(R() < 0.5 ? '#000' : '#fff', 0.05)); g.strokeStyle = alpha('#5a4a3a', 0.35); g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, E.H * (0.15 + i * 0.16)); for (let x = 0; x <= E.W; x += 80) g.lineTo(x, E.H * (0.15 + i * 0.16) + Math.sin(x * 0.01 + i) * 14); g.stroke(); } };
function scales(g, x, y, w, h, r = 22, fossil = false) { g.save(); g.beginPath(); g.ellipse(x, y, w, h, 0, 0, Math.PI * 2); g.clip(); g.fillStyle = fossil ? '#7c6a56' : PAL.body; g.fillRect(x - w, y - h, w * 2, h * 2);
  for (let j = 0; j * r * 1.7 < h * 2 + r; j++) for (let i = 0; i * r * 2 < w * 2 + r * 2; i++) { const cx = x - w + i * r * 2 + (j % 2) * r, cy = y - h + j * r * 1.7; g.beginPath(); g.arc(cx, cy, r * 0.88, 0, Math.PI * 2); g.fillStyle = fossil ? '#8f7c66' : '#7d785f'; g.fill(); g.lineWidth = 3; g.strokeStyle = alpha(INK, 0.5); g.stroke(); }
  g.restore(); g.beginPath(); g.ellipse(x, y, w, h, 0, 0, Math.PI * 2); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); }

registerShot('k01', { draw(g, t, info) { // now for the part nobody likes. your skin.
  g.fillStyle = '#2a1a12'; g.fillRect(0, 0, E.W, E.H); scales(g, E.W * 0.5, E.H * 0.56, 380 * ease.out(prog(t, 0.1, 0.6)) + 1, 260 * ease.out(prog(t, 0.1, 0.6)) + 1, 30);
  claim(g, t, 'YOUR SKIN', E.W * 0.5, E.H * 0.14, 2.7, 100);
}});
registerShot('k02', { draw(g, t, info) { // patches of fossil skin
  rockBg(g); scales(g, E.W * 0.5, E.H * 0.55, 420, 240, 26, true);
  tag(g, t, 'FOSSIL SKIN', E.W * 0.5, E.H * 0.14, 0.4, 56, 0);
}});
registerShot('k03', { draw(g, t, info) { // 2021, Australia and Argentina
  g.fillStyle = '#4f8fbf'; g.fillRect(0, 0, E.W, E.H);
  const blob = (x, y, w, h, c) => { g.beginPath(); g.ellipse(x, y, w, h, 0.2, 0, Math.PI * 2); g.fillStyle = c; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); };
  blob(E.W * 0.28, E.H * 0.6, 150, 260, '#e8d29c'); blob(E.W * 0.76, E.H * 0.66, 230, 150, '#e8d29c');
  const pin = (x, y, at, lab) => { const k = ease.out(prog(t, at, at + 0.3)); if (k <= 0) return; g.save(); g.translate(x, y - (1 - k) * 80); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-30, -40, -34, -70, 0, -76); g.bezierCurveTo(34, -70, 30, -40, 0, 0); g.fillStyle = '#e0453a'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); circle(g, 0, -50, 10, '#fff'); g.restore(); tag(g, t, lab, x, y + 50, at + 0.1, 40, 0); };
  pin(E.W * 0.27, E.H * 0.7, 0.3, 'ARGENTINA'); pin(E.W * 0.77, E.H * 0.62, 1.0, 'AUSTRALIA');
  claim(g, t, '2021', E.W * 0.5, E.H * 0.13, 0.2, 120); tag(g, t, 'NEW LOOK AT THE SKIN', E.W * 0.5, E.H * 0.26, 1.6, 44, 0);
}});
registerShot('k04', { draw(g, t, info) { // small round scales, ~5 mm
  creamBoard(g); scales(g, E.W * 0.5, E.H * 0.58, 420, 260, 60);
  dimLine(g, t, E.W * 0.5 - 60, E.W * 0.5 + 60, E.H * 0.24, '~5 MM', 1.2);
  tag(g, t, 'SMALL, ROUND SCALES', E.W * 0.5, E.H * 0.92, 0.4, 44, 0);
}});
registerShot('k05', { draw(g, t, info) { // rows of bigger bumps along the sides
  creamBoard(g); carno(g, t, { x: E.W * 0.62, y: E.H * 1.18, s: 1.25 });
  ring(g, t, E.W * 0.52, E.H * 0.6, 420, 85, 0.4, '#ffd23a'); tag(g, t, 'ROWS OF BIGGER BUMPS', E.W * 0.4, E.H * 0.12, 0.6, 50, 0);
}});
registerShot('k06', { draw(g, t, info) { // no feathers. not a single one.
  creamBoard(g); g.save(); g.translate(E.W * 0.5, E.H * 0.55); g.rotate(-0.5); g.beginPath(); g.moveTo(0, 220); g.lineTo(0, -240); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(0, -240); g.quadraticCurveTo(-130, -60, -10, 160); g.lineTo(10, 160); g.quadraticCurveTo(130, -60, 0, -240); g.fillStyle = '#d9c8a6'; g.fill(); g.lineWidth = 7; g.stroke(); g.restore();
  redX(g, t, E.W * 0.5, E.H * 0.55, 230, 0.3); claim(g, t, 'NO FEATHERS', E.W * 0.5, E.H * 0.12, 0.9, 100); tag(g, t, 'NOT ONE', E.W * 0.78, E.H * 0.8, 1.5);
}});
registerShot('k07', { draw(g, t, info) { // fine in a warm Cretaceous world
  const cam = { z: push(t, info, 0.05) }; const { GY } = cretaceous(g, t, cam);
  layer(g, cam, 1, g => carno(g, t, { x: E.W * 0.45, y: GY + 120, s: 0.6 }));
  claim(g, t, 'WARM CRETACEOUS', E.W * 0.5, E.H * 0.12, 0.3, 90);
}});
registerShot('k08', { draw(g, t, info) { // icy, windy winters in Chubut today
  const cam = { z: push(t, info, 0.05) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.55 }); snowGround(g, GY + 40); snow(g, t, 220, 420);
  claim(g, t, 'CHUBUT WINTER', E.W * 0.5, E.H * 0.13, 0.2, 90); tag(g, t, 'ICY + WINDY', E.W * 0.5, E.H * 0.26, 0.9, 50, 0);
}});
registerShot('k09', { draw(g, t, info) { // a shivering baby
  const cam = { z: push(t, info, 0.06) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.45 }); snowGround(g, GY + 40);
  layer(g, cam, 1, g => { const [sx] = [Math.sin(t * 60) * 4]; carno(g, t, { x: E.W * 0.4 + sx, y: GY + 520, s: 0.8, baby: 1 }); });
  snow(g, t, 200, 420);
  g.save(); g.translate(E.W * 0.82, E.H * 0.5); rr(g, -34, -200, 68, 340, 34); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); circle(g, 0, 150, 50, INK); circle(g, 0, 150, 40, '#4a8ad0'); g.fillStyle = '#4a8ad0'; g.fillRect(-14, 40, 28, 100); g.restore();
  sfxWord(g, t, 'BRRR', E.W * 0.6, E.H * 0.25, 0.8, 100); tag(g, t, 'NO FEATHERS + NO PARENT', E.W * 0.36, E.H * 0.12, 1.6, 44, 0);
}});
registerShot('k10', { draw(g, t, info) { // honestly this worries me most. not the pumas. the weather.
  const cam = { z: push(t, info, 0.08) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.5 }); snowGround(g, GY + 40);
  layer(g, cam, 1, g => carno(g, t, { x: E.W * 0.5, y: GY + 380, s: 0.45, baby: 1 })); snow(g, t, 260, 520);
  if (t > 2.6 && t < 3.8) { tag(g, t, 'PUMAS', E.W * 0.3, E.H * 0.3, 2.6); redX(g, t, E.W * 0.3, E.H * 0.3, 90, 2.8); }
  danger(g, t, 'THE WEATHER', E.W * 0.5, E.H * 0.15, 3.8, 110);
}});
registerShot('k11', { draw(g, t, info) { // sleep against the warm rocks
  const cam = { z: push(t, info, 0.05) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.5 }); veil(g, '#ffb070', 0.2, 'multiply');
  layer(g, cam, 1, g => { rocks(g, t, { x: E.W * 0.55, y: GY + 420, s: 1.6, warm: 1 }); carno(g, t, { x: E.W * 0.36, y: GY + 470, s: 0.55, baby: 1 }); });
  [0, 1, 2].forEach(i => { const k = ((t * 0.6 + i / 3) % 1); text(g, 'z', E.W * 0.5 + k * 120, E.H * 0.42 - k * 160, { size: 50 + k * 30, color: '#fff', stroke: 8, strokeColor: INK, alpha: 1 - k }); });
  tag(g, t, 'WARM ROCKS', E.W * 0.6, E.H * 0.14, 0.5);
}});
registerShot('k12', { draw(g, t, info) { // hunt in the middle of the day
  const cam = { x: -t * 40 }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.6 }); glow(g, E.W * 0.5, E.H * 0.1, 260, '#fff2b0', 0.9); circle(g, E.W * 0.5, E.H * 0.1, 70, '#ffe680');
  carno(g, t, { x: E.W * 0.3 + t * 90, y: GY + 330, s: 0.45, baby: 1, walk: 1.5 });
  claim(g, t, 'HUNT AT NOON', E.W * 0.5, E.H * 0.28, 0.4, 84);
}});
registerShot('k13', { draw(g, t, info) { // overhead, a condor circles
  const cam = { z: push(t, info, 0.04) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.8 });
  layer(g, cam, 1, g => carno(g, t, { x: E.W * 0.5, y: GY + 120, s: 0.25, baby: 1 }));
  const a = t * 0.9; condor(g, t, { x: E.W * 0.5 + Math.cos(a) * 420, y: E.H * 0.32 + Math.sin(a) * 90, s: 0.9, facing: Math.sin(a) > 0 ? -1 : 1 });
  claim(g, t, 'ANDEAN CONDOR', E.W * 0.5, E.H * 0.1, 0.5, 84); tag(g, t, 'ONE OF THE BIGGEST FLYING BIRDS', E.W * 0.5, E.H * 0.6, 2.0, 40, 0);
}});
registerShot('k14', { draw(g, t, info) { // waiting to see if the cold finishes the job
  const cam = { z: push(t, info, 0.06) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.5 }); snowGround(g, GY + 40);
  layer(g, cam, 1, g => { rocks(g, t, { x: E.W * 0.78, y: GY + 300, s: 1 }); condor(g, t, { x: E.W * 0.76, y: GY + 190, s: 1.1, pose: 'perch', facing: -1 }); carno(g, t, { x: E.W * 0.3, y: GY + 470, s: 0.5, baby: 1 }); });
  snow(g, t, 120, 300); danger(g, t, 'WAITING...', E.W * 0.5, E.H * 0.13, 0.6, 90);
}});
registerShot('k15', { draw(g, t, info) { // you snap at it when it lands too close
  const cam = { z: push(t, info, 0.05) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.5 });
  const land = ease.out(prog(t, 0, 0.6)), snap = t > 0.7 && t < 1.2 ? 1 : 0;
  const [sx, sy] = shake(t, snap ? 10 : 0, 8); g.save(); g.translate(sx, sy);
  layer(g, cam, 1, g => { condor(g, t, { x: E.W * 0.7, y: lerp(E.H * 0.2, GY + 420, land), s: 1.2, pose: land < 1 ? 'fly' : 'perch', facing: -1, flap: 1 }); carno(g, t, { x: E.W * 0.28, y: GY + 450, s: 0.72, baby: 1, mouth: snap }); });
  g.restore(); sfxWord(g, t, 'SNAP!', E.W * 0.52, E.H * 0.3, 0.7, 120);
}});
registerShot('k16', { draw(g, t, info) { // it leaves with a bent feather
  const cam = {}; steppe(g, t, cam, { GY: E.H * 0.8 });
  condor(g, t, { x: E.W * 0.3 + t * 500, y: E.H * 0.5 - t * 120, s: 1.1, bent: true, flap: 1 });
  tag(g, t, 'BENT FEATHER', E.W * 0.7, E.H * 0.72, 0.4);
}});
registerShot('k17', { draw(g, t, info) { creamBoard(g); faceStamp(g, t, 2, 0.1); } });

// ---- history ----
registerShot('y01', { draw(g, t, info) { // has a human ever met one? yes. sort of.
  creamBoard(g); const GY = E.H * 0.86; g.fillStyle = alpha(INK, 0.6); g.fillRect(0, GY, E.W, 5);
  human(g, t, { x: E.W * 0.2, y: GY, s: 1.3, hat: null }); carno(g, t, { x: E.W * 0.6, y: GY, s: 0.55, facing: -1 });
  if (t < 3.4) sfxWord(g, t, '?', E.W * 0.42, E.H * 0.4, 0.3, 160, 0); else { claim(g, t, 'YES.', E.W * 0.42, E.H * 0.3, 3.5, 110); tag(g, t, 'SORT OF', E.W * 0.42, E.H * 0.44, 4.2); }
}});
registerShot('y02', { draw(g, t, info) { // 1984, José Bonaparte digging in Chubut
  const cam = { z: push(t, info, 0.05) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.5 });
  layer(g, cam, 1, g => { g.fillStyle = '#a88a62'; g.beginPath(); g.ellipse(E.W * 0.5, GY + 440, 520, 110, 0, 0, Math.PI * 2); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    human(g, t, { x: E.W * 0.36, y: GY + 440, s: 1.1, pose: 'hammer', hat: 'hiker', look: 1 }); human(g, t, { x: E.W * 0.66, y: GY + 430, s: 1.1, pose: 'point', hat: 'farmer', look: -1 }); });
  claim(g, t, '1984', E.W * 0.5, E.H * 0.12, 0.4, 120); tag(g, t, 'JOSÉ BONAPARTE', E.W * 0.33, E.H * 0.3, 3.2, 46);
}});
registerShot('y03', { draw(g, t, info) { // the ranch of Ángel Sastre
  const cam = { z: push(t, info, 0.05) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.55 });
  layer(g, cam, 1, g => { fence(g, t, { y: GY + 260, h: 120 }); g.save(); g.translate(E.W * 0.5, GY + 300); g.fillStyle = '#7a5a3a'; g.fillRect(-14, -260, 28, 260); rr(g, -260, -380, 520, 150, 12); g.fillStyle = '#c9a46a'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); text(g, 'SASTRE RANCH', 0, -305, { size: 64, color: INK }); g.restore(); });
  tag(g, t, 'ÁNGEL SASTRE', E.W * 0.5, E.H * 0.12, 0.4, 52);
}});
registerShot('y04', { draw(g, t, info) { // one skeleton, almost complete, wrapped in hard rock
  rockBg(g); skeleton(g, t, { x: E.W * 0.6, y: E.H * 0.9, s: 0.75, col: '#efe6d2' });
  claim(g, t, 'ONE SKELETON', E.W * 0.5, E.H * 0.12, 0.4, 96); tag(g, t, 'ALMOST COMPLETE', E.W * 0.75, E.H * 0.26, 2.2);
}});
registerShot('y05', { draw(g, t, info) { // Carnotaurus sastrei
  creamBoard(g); const k = ease.out(prog(t, 0.2, 0.6));
  g.save(); g.globalAlpha = k; text(g, 'Carnotaurus', E.W / 2, E.H * 0.4, { size: 130, color: INK, italic: true }); text(g, 'sastrei', E.W / 2, E.H * 0.58, { size: 150, color: '#d9553e', italic: true }); g.restore();
  g.save(); g.strokeStyle = '#ffd23a'; g.lineWidth = 14; g.globalAlpha = 0.8; const u = ease.out(prog(t, 1.0, 1.6)); g.beginPath(); g.moveTo(E.W * 0.35, E.H * 0.66); g.lineTo(E.W * (0.35 + 0.3 * u), E.H * 0.66); g.stroke(); g.restore();
  tag(g, t, 'NAMED AFTER THE RANCHER', E.W / 2, E.H * 0.82, 1.4, 44, 0);
}});
registerShot('y06', { draw(g, t, info) { // the only one ever found
  g.fillStyle = '#2a1a12'; g.fillRect(0, 0, E.W, E.H); claim(g, t, '1', E.W / 2, E.H * 0.45, 0.3, 360); tag(g, t, 'THE ONLY ONE EVER FOUND', E.W / 2, E.H * 0.8, 0.8, 50, 0);
}});
registerShot('y07', { draw(g, t, info) { // every drawing, toy, movie version comes from it
  creamBoard(g); skeleton(g, t, { x: E.W * 0.6, y: E.H * 0.97, s: 0.42, col: '#cdbb96' });
  const card = (x, y, lab, at, draw) => { const k = ease.out(prog(t, at, at + 0.3)); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.rotate(-0.05); rr(g, -150, -110, 300, 220, 14); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); draw(); g.restore(); tag(g, t, lab, x, y + 150, at + 0.1, 40, 0); };
  card(E.W * 0.2, E.H * 0.28, 'DRAWINGS', 0.2, () => { carno(g, t, { x: 10, y: 70, s: 0.14 }); });
  card(E.W * 0.5, E.H * 0.24, 'TOYS', 1.0, () => { carno(g, t, { x: 10, y: 70, s: 0.14, sil: '#5b8fb9' }); });
  card(E.W * 0.8, E.H * 0.28, 'MOVIES', 2.2, () => { g.fillStyle = INK; g.fillRect(-120, -80, 240, 160); carno(g, t, { x: 10, y: 70, s: 0.14 }); });
}});
registerShot('y08', { draw(g, t, info) { // a lot of fame for one body
  g.fillStyle = '#2a2030'; g.fillRect(0, 0, E.W, E.H); glow(g, E.W * 0.5, E.H * 0.5, 600, '#fff0c0', 0.5);
  skeleton(g, t, { x: E.W * 0.55, y: E.H * 0.9, s: 0.65, col: '#efe6d2' });
  for (let i = 0; i < 4; i++) camera(g, t, E.W * (0.15 + i * 0.24), E.H * 0.14, 0.7, 0.6 + i * 0.6);
  tag(g, t, 'A LOT OF FAME', E.W * 0.5, E.H * 0.9, 0.6, 50, 0);
}});
