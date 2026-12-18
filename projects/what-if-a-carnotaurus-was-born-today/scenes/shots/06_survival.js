// 321–384: switch sides, the four options, the verdict, the puma.
import { E, registerShot, layer, ease, prog, text, circle, alpha, veil, glow, shake, lerp, rng, rr } from '/engine/core.js';
import { carno, steppe, human, foxTrot, car, INK } from '/project/scenes/cast.js';
import { puma, bush, rocks, faceStamp, optionCard } from '/project/scenes/cast2.js';
import { claim, danger, tag, sfxWord, redX, creamBoard } from '/project/scenes/shots/00_labels.js';

const push = (t, info, k = 0.05) => 1 + k * ease.inOut(t / info.dur);
function road(g, GY) { g.fillStyle = '#6f6a64'; g.fillRect(-100, GY + 140, E.W + 200, 160); g.fillStyle = '#e8d070'; for (let x = 0; x < E.W; x += 160) g.fillRect(x, GY + 214, 80, 10); g.fillStyle = alpha(INK, 0.5); g.fillRect(-100, GY + 140, E.W + 200, 5); }
function speedLines(g, t, n = 12) { const R = rng(5); g.save(); g.strokeStyle = alpha('#ffffff', 0.7); g.lineWidth = 6; for (let i = 0; i < n; i++) { const y = E.H * (0.3 + R() * 0.6), x = ((R() * E.W - t * 1800) % E.W + E.W) % E.W; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 160, y); g.stroke(); } g.restore(); }

registerShot('v01', { draw(g, t, info) { // now switch sides. ten years later.
  const k = ease.inOut(prog(t, 0, 0.6)); g.fillStyle = '#2a1a12'; g.fillRect(0, 0, E.W, E.H);
  g.save(); g.translate(E.W / 2, E.H / 2); g.rotate(Math.PI * k); g.translate(-E.W / 2, -E.H / 2); g.restore();
  claim(g, t, 'SWITCH SIDES', E.W / 2, E.H * 0.4, 0.1, 120); tag(g, t, '10 YEARS LATER', E.W / 2, E.H * 0.6, 1.8, 56, 0);
}});
registerShot('v02', { draw(g, t, info) { // you're a hiker on a Patagonian road
  const cam = { x: -t * 30 }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.5 }); road(g, GY + 260);
  human(g, t, { x: E.W * 0.35 + t * 70, y: GY + 470, s: 1.1, hat: 'hiker', walk: 1.2 });
  tag(g, t, 'YOU', E.W * 0.35 + t * 70, E.H * 0.32, 0.3, 50);
}});
registerShot('v03', { draw(g, t, info) { // a grown carno steps out of the scrub
  const cam = { z: push(t, info, 0.06) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.45 }); road(g, GY + 330);
  const k = ease.out(prog(t, 0.2, 1.8));
  layer(g, cam, 1, g => { carno(g, t, { x: lerp(E.W * 1.25, E.W * 0.68, k), y: GY + 520, s: 0.6, facing: -1, walk: k < 1 ? 1 : 0, mouth: t > 2 ? 0.4 : 0 }); bush(g, t, { x: E.W * 0.95, y: GY + 540, s: 2.2 }); human(g, t, { x: E.W * 0.2, y: GY + 560, s: 0.9, hat: 'hiker', look: 1 }); });
  danger(g, t, 'UNLUCKY.', E.W * 0.5, E.H * 0.14, 2.2, 90);
}});
registerShot('v04', { draw(g, t, info) { // let's say you're unlucky
  const cam = { z: push(t, info, 0.15) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.4 });
  layer(g, cam, 1, g => human(g, t, { x: E.W * 0.5, y: E.H * 1.15, s: 2.6, hat: 'hiker', look: 1 }));
  sfxWord(g, t, 'UH-OH.', E.W * 0.75, E.H * 0.25, 0.4, 110);
}});
registerShot('v05', { draw(g, t, info) { // option one: run. you lose.
  const cam = { x: -t * 500 }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.5 }); speedLines(g, t);
  const k = ease.inOut(prog(t, 0, 2.5)); human(g, t, { x: E.W * 0.6, y: GY + 440, s: 1, hat: 'hiker', walk: 2.4 }); carno(g, t, { x: lerp(E.W * 0.05, E.W * 0.42, k), y: GY + 450, s: 0.55, walk: 2.4, mouth: 0.5 });
  optionCard(g, t, 1, 'RUN', 0.0); if (t > 2.5) { redX(g, t, E.W * 0.82, E.H * 0.45, 110, 2.5); danger(g, t, 'YOU LOSE. EASILY.', E.W * 0.5, E.H * 0.3, 2.9, 70); }
}});
registerShot('v06', { draw(g, t, info) { // option two: hide. a coin toss.
  const cam = { z: push(t, info, 0.04) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.5 });
  layer(g, cam, 1, g => { carno(g, t, { x: E.W * 0.3, y: GY + 460, s: 0.55, look: 0.2 + Math.sin(t * 1.5) * 0.15 }); bush(g, t, { x: E.W * 0.76, y: GY + 470, s: 2.4 }); human(g, t, { x: E.W * 0.82, y: GY + 470, s: 0.6, hat: 'hiker', look: -1 }); bush(g, t, { x: E.W * 0.82, y: GY + 480, s: 1.4 }); });
  optionCard(g, t, 2, 'HIDE', 0.0); tag(g, t, 'NOSE? EYES? UNKNOWN', E.W * 0.32, E.H * 0.3, 2.2, 44);
  if (t > 4.6) { const f = (t - 4.6) * 8; g.save(); g.translate(E.W * 0.55, E.H * 0.42 - Math.sin(Math.min(Math.PI, (t - 4.6) * 3)) * 100); g.scale(Math.cos(f), 1); circle(g, 0, 0, 70, INK); circle(g, 0, 0, 60, '#e8c050'); g.restore(); claim(g, t, '50 / 50', E.W * 0.55, E.H * 0.62, 5.0, 90); }
}});
registerShot('v07', { draw(g, t, info) { // option three: freeze. no evidence.
  const cam = { z: push(t, info, 0.08) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.5 });
  layer(g, cam, 1, g => { human(g, t, { x: E.W * 0.72, y: GY + 460, s: 1.1, hat: 'hiker', look: -1 }); carno(g, t, { x: E.W * 0.2, y: GY + 470, s: 0.62, mouth: 0.2, look: 0.1 }); });
  optionCard(g, t, 3, 'FREEZE', 0.0); tag(g, t, '"IT CAN\'T SEE YOU IF YOU STAND STILL"', E.W * 0.5, E.H * 0.3, 2.4, 40, 0);
  if (t > 6.1) { redX(g, t, E.W * 0.5, E.H * 0.3, 70, 6.1); danger(g, t, 'NO EVIDENCE', E.W * 0.5, E.H * 0.47, 6.3, 80); }
}});
registerShot('v08', { draw(g, t, info) { // option four: fight. next option.
  const cam = { z: push(t, info, 0.05) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.5 });
  layer(g, cam, 1, g => { carno(g, t, { x: E.W * 0.32, y: GY + 470, s: 0.75, mouth: 0.6 * Math.max(0, Math.sin(t * 3)) }); human(g, t, { x: E.W * 0.82, y: GY + 470, s: 1.0, hat: 'hiker', pose: 'point', look: -1 }); });
  optionCard(g, t, 4, 'FIGHT', 0.0); tag(g, t, 'WEIGHS AS MUCH AS A CAR', E.W * 0.3, E.H * 0.3, 2.2, 42); tag(g, t, 'HORNS', E.W * 0.55, E.H * 0.4, 3.6, 42);
  if (t > 5.3) { redX(g, t, E.W * 0.82, E.H * 0.6, 120, 5.3); claim(g, t, 'NEXT OPTION.', E.W * 0.5, E.H * 0.85, 5.4, 80); }
}});
registerShot('v09', { draw(g, t, info) { // run, but zigzag: tree, car, rock (top-down)
  g.fillStyle = '#d8c393'; g.fillRect(0, 0, E.W, E.H); const R = rng(3); g.strokeStyle = '#b89d6a'; g.lineWidth = 3; for (let i = 0; i < 160; i++) { const x = R() * E.W, y = R() * E.H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y - 12); g.stroke(); }
  const pts = [[0.08, 0.8], [0.3, 0.35], [0.5, 0.78], [0.72, 0.33], [0.92, 0.7]], k = ease.inOut(prog(t, 0.8, 5.5));
  // obstacles at the turns
  circle(g, E.W * 0.3, E.H * 0.26, 70, '#4f7a3a'); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); tag(g, t, 'TREE', E.W * 0.3, E.H * 0.12, 2.0, 36, 0);
  g.save(); g.translate(E.W * 0.5, E.H * 0.88); rr(g, -90, -45, 180, 90, 18); g.fillStyle = '#5b8fb9'; g.fill(); g.stroke(); g.restore(); tag(g, t, 'CAR', E.W * 0.5, E.H * 0.97, 2.6, 36, 0);
  g.beginPath(); g.ellipse(E.W * 0.72, E.H * 0.24, 80, 56, 0, 0, Math.PI * 2); g.fillStyle = '#8a7c6c'; g.fill(); g.stroke(); tag(g, t, 'ROCK', E.W * 0.72, E.H * 0.1, 3.2, 36, 0);
  // path
  const segs = pts.length - 1, upto = k * segs; g.save(); g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash([24, 18]); g.strokeStyle = '#d9443a'; g.beginPath(); g.moveTo(E.W * pts[0][0], E.H * pts[0][1]);
  for (let i = 1; i <= Math.ceil(upto) && i <= segs; i++) { const f = Math.min(1, upto - (i - 1)); g.lineTo(E.W * lerp(pts[i - 1][0], pts[i][0], f), E.H * lerp(pts[i - 1][1], pts[i][1], f)); } g.stroke(); g.restore();
  claim(g, t, 'RUN, BUT ZIGZAG', E.W * 0.5, E.H * 0.5, 1.3, 96);
}});
registerShot('v10', { draw(g, t, info) { // can't win the race, can win the corners, like the fox
  creamBoard(g); const row = (y, lab, ok, at) => { const k = ease.out(prog(t, at, at + 0.3)); if (k <= 0) return; g.save(); g.globalAlpha = k; text(g, lab, E.W * 0.42, y, { size: 80, color: INK }); text(g, ok ? '✓' : '✗', E.W * 0.7, y, { size: 110, color: ok ? '#3a8a4a' : '#d9443a' }); g.restore(); };
  row(E.H * 0.3, 'THE RACE', false, 0.1); row(E.H * 0.55, 'THE CORNERS', true, 1.5);
  if (t > 3.2) { foxTrot(g, t, { x: E.W * 0.5, y: E.H * 0.92, s: 0.9, notch: true }); tag(g, t, 'JUST LIKE THE FOX', E.W * 0.78, E.H * 0.82, 3.3); }
}});
registerShot('v11', { draw(g, t, info) { // the puma tried once, came out of the grass
  const cam = { z: push(t, info, 0.05) }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.5 });
  const leap = ease.inOut(prog(t, 2.4, 3.4)), arc = Math.sin(leap * Math.PI) * 180;
  layer(g, cam, 1, g => { carno(g, t, { x: E.W * 0.68, y: GY + 470, s: 0.75, facing: -1, mouth: leap > 0.7 ? 0.5 : 0 }); puma(g, t, { x: lerp(E.W * 0.12, E.W * 0.36, leap), y: GY + 470 - arc, s: 1.0, pose: leap > 0 && leap < 1 ? 'leap' : 'crouch' }); bush(g, t, { x: E.W * 0.08, y: GY + 490, s: 1.6 }); });
  danger(g, t, 'THE PUMA', E.W * 0.3, E.H * 0.14, 0.2, 90); tag(g, t, '2 TONNES OF DINOSAUR', E.W * 0.7, E.H * 0.2, 3.5, 44);
}});
registerShot('v12', { draw(g, t, info) { // took a horn across the nose
  const [sx, sy] = shake(t, 16 * (1 - prog(t, 0.2, 0.9)), 9); g.save(); g.translate(sx, sy);
  const cam = { z: 1.15 }; const { GY } = steppe(g, t, cam, { GY: E.H * 0.45 });
  layer(g, cam, 1, g => { puma(g, t, { x: E.W * 0.3 - t * 120, y: GY + 520, s: 1.3, pose: 'flinch', scar: t > 0.3, facing: 1 }); });
  g.restore(); sfxWord(g, t, 'SWIPE!', E.W * 0.6, E.H * 0.3, 0.25, 120);
}});
registerShot('v13', { draw(g, t, info) { creamBoard(g); faceStamp(g, t, 3, 0.1); if (t > 1.4) tag(g, t, 'KEEPS ITS DISTANCE', E.W * 0.5, E.H * 0.2, 1.4, 48, 0); } });
