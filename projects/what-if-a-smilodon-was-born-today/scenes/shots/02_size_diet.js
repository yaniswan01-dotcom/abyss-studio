// 53–175 s: not a tiger, three things, size, diet (P-22, 2019 study, the cub's menu).
import { E, registerShot, layer, ease, prog, text, circle, alpha, veil, lerp, rr } from '/engine/core.js';
import { cat, deer, tapir, bison, horse, koala, rat, pigeon, INK, ink } from '/project/scenes/cats.js';
import { human } from '/project/scenes/cast.js';
import { city, park, hills, freeway, skull, fridge, ruler, counter, tree } from '/project/scenes/la.js';
import { claim, danger, tag, sfxWord, redX, creamBoard, dimLine } from '/project/scenes/shots/00_labels.js';
import { push, adultHead, cubHead, zoomAt, ringAt, arrow, counter as count, darkCard, stamp, popIn } from '/project/scenes/kit.js';
const floor = (g, GY) => { g.fillStyle = alpha(INK, 0.6); g.fillRect(0, GY, E.W, 5); };

registerShot('b01', { draw(g, t, info) { // most people would be more scared of a tiger
  const cam = { x: -t * 40 }; const { GY } = hills(g, t, cam, { mood: 'day', dome: false });
  cat(g, t, { x: E.W * 0.42, y: GY + 300, s: 1.05, sp: 'tiger', pose: 'walk' }); claim(g, t, 'TIGER', E.W / 2, E.H * 0.12, 0.4, 110);
}});
registerShot('b02', { draw(g, t, info) { // fair enough. real, alive, enormous
  creamBoard(g); floor(g, E.H * 0.86); cat(g, t, { x: E.W * 0.36, y: E.H * 0.86, s: 1.1, sp: 'tiger' });
  tag(g, t, 'REAL', E.W * 0.8, E.H * 0.25, 0.9, 56); tag(g, t, 'ALIVE', E.W * 0.8, E.H * 0.4, 1.5, 56); tag(g, t, 'ENORMOUS', E.W * 0.8, E.H * 0.55, 2.1, 56);
}});
registerShot('b03', { draw(g, t, info) { // a Smilodon isn't a tiger at all
  creamBoard(g); floor(g, E.H * 0.82); cat(g, t, { x: E.W * 0.22, y: E.H * 0.82, s: 0.78 }); cat(g, t, { x: E.W * 0.7, y: E.H * 0.82, s: 0.78, sp: 'tiger' });
  text(g, '≠', E.W * 0.47, E.H * 0.5, { size: 220, color: '#d9553e', stroke: 20, strokeColor: INK }); tag(g, t, 'SMILODON', E.W * 0.25, E.H * 0.12, 0.2); tag(g, t, 'TIGER', E.W * 0.75, E.H * 0.12, 0.3);
}});
registerShot('b04', { draw(g, t, info) { // "sabre-toothed tiger" is just a nickname
  creamBoard(g); const k = ease.out(prog(t, 0.2, 0.5)); g.save(); g.translate(E.W / 2, E.H * 0.42); g.scale(k, k); rr(g, -640, -110, 1280, 220, 24); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  text(g, '"SABRE-TOOTHED TIGER"', 0, 4, { size: 96, color: INK }); g.restore(); stamp(g, t, 'JUST A NICKNAME', E.W / 2, E.H * 0.74, 1.6, 90);
}});
registerShot('b05', { draw(g, t, info) { // a branch of the cat family that no longer exists
  creamBoard(g); const k = ease.inOut(prog(t, 0.2, 1.4)); g.lineCap = 'round';
  const br = (x0, y0, x1, y1, col, dash) => { g.save(); g.setLineDash(dash ? [24, 20] : []); g.strokeStyle = INK; g.lineWidth = 30; g.beginPath(); g.moveTo(x0, y0); g.lineTo(lerp(x0, x1, k), lerp(y0, y1, k)); g.stroke(); g.strokeStyle = col; g.lineWidth = 18; g.stroke(); g.restore(); };
  br(E.W * 0.5, E.H * 0.95, E.W * 0.5, E.H * 0.62, '#8a6a48'); br(E.W * 0.5, E.H * 0.62, E.W * 0.75, E.H * 0.3, '#6a9a4a'); br(E.W * 0.5, E.H * 0.62, E.W * 0.25, E.H * 0.3, '#9a9088', true);
  if (k >= 1) { cat(g, t, { x: E.W * 0.68, y: E.H * 0.28, s: 0.28, sp: 'lion' }); cat(g, t, { x: E.W * 0.84, y: E.H * 0.28, s: 0.25, sp: 'tiger' }); g.save(); g.globalAlpha = 0.55; cat(g, t, { x: E.W * 0.2, y: E.H * 0.28, s: 0.3, sil: '#5a4a42' }); g.restore(); }
  tag(g, t, 'CATS ALIVE TODAY', E.W * 0.76, E.H * 0.08, 1.5, 40); danger(g, t, 'SABRE-TOOTHS: GONE', E.W * 0.25, E.H * 0.08, 1.9, 60);
}});
const THREE = [['LONGEST FANGS', '#d9553e'], ['2× WIDER JAW', '#e0b04a'], ['WRESTLER ARMS', '#5b8fb9']];
function threeBoard(g, t, n, at) { creamBoard(g); claim(g, t, '3 THINGS NO CAT ALIVE HAS', E.W / 2, E.H * 0.1, n === 0 ? 0.2 : -1, 76);
  for (let i = 0; i < 3; i++) { const x = E.W * (0.2 + i * 0.3), y = E.H * 0.54, on = i < n, k = i === n - 1 ? ease.out(prog(t, at, at + 0.3)) : 1;
    g.save(); g.translate(x, y); rr(g, -260, -300, 520, 600, 24); g.fillStyle = on ? '#fffaf0' : alpha('#fffaf0', 0.5); g.fill(); g.lineWidth = 8; g.strokeStyle = on ? INK : alpha(INK, 0.3); g.stroke();
    text(g, String(i + 1), 0, -220, { size: 80, color: on ? THREE[i][1] : alpha(INK, 0.3) });
    if (on) { g.globalAlpha = k; g.save(); g.beginPath(); g.rect(-250, -160, 500, 330); g.clip();
      if (i === 0) cat(g, t, adultHead(-40, -60, 1.2)); if (i === 1) cat(g, t, { ...adultHead(-60, -80, 1.1), mouth: 0.6 + 0.4 * Math.sin(t * 2) ** 2 }); if (i === 2) cat(g, t, { x: -60, y: 400, s: 1.0, pose: 'pounce' });
      g.restore(); text(g, THREE[i][0], 0, 230, { size: 46, color: THREE[i][1] }); }
    g.restore(); } }
registerShot('b06', { draw(g, t) { threeBoard(g, t, 0, 0); }});
registerShot('b07', { draw(g, t) { threeBoard(g, t, 1, 0.1); }});
registerShot('b08', { draw(g, t) { threeBoard(g, t, 2, 0.1); }});
registerShot('b09', { draw(g, t) { threeBoard(g, t, 3, 0.1); }});
registerShot('b10', { draw(g, t, info) { // an ice-age hunter, born alone in one of the biggest cities in America
  const cam = { z: lerp(1.2, 1, ease.inOut(t / info.dur)) }; const { GY } = city(g, t, cam, { mood: 'dusk' });
  layer(g, cam, 1, g => cat(g, t, { x: E.W * 0.42, y: GY + 150, s: 0.4, b: 1, look: -0.1 })); tag(g, t, 'ICE-AGE HUNTER', E.W * 0.5, E.H * 0.14, 0.6, 56, 0); tag(g, t, 'BORN ALONE', E.W * 0.5, E.H * 0.26, 2.6, 50, 0);
}});
registerShot('b11', { draw(g, t, info) { // trying to grow into its teeth
  creamBoard(g); floor(g, E.H * 0.86); g.save(); g.globalAlpha = 0.25 * ease.out(prog(t, 0.6, 1.4)); cat(g, t, { x: E.W * 0.4, y: E.H * 0.86, s: 1.25, sil: '#2a1a12' }); g.restore();
  cat(g, t, { x: E.W * 0.36, y: E.H * 0.86, s: 0.8, b: 1 }); claim(g, t, 'GROW INTO ITS TEETH', E.W / 2, E.H * 0.1, 1.2, 80);
}});
// ---- size ----
registerShot('c01', { draw(g, t, info) { // let's size you up
  creamBoard(g); floor(g, E.H * 0.86); cat(g, t, { x: E.W * 0.36, y: E.H * 0.86, s: 0.8, b: 1 }); dimLine(g, t, E.W * 0.2, E.W * 0.7, E.H * 0.3, 'SIZE CHECK', 0.3);
}});
registerShot('c02', { draw(g, t, info) { // 160–280 kilos
  creamBoard(g); const GY = E.H * 0.86; floor(g, GY); cat(g, t, { x: E.W * 0.4, y: GY, s: 1.0 }); claim(g, t, '160–280 KG', E.W / 2, E.H * 0.12, 1.0, 110); tag(g, t, 'LOS ANGELES SMILODON', E.W / 2, E.H * 0.25, 1.6, 44, 0);
}});
registerShot('c03', { draw(g, t, info) { // two to three grown men in one cat
  creamBoard(g); const GY = E.H * 0.86; floor(g, GY); cat(g, t, { x: E.W * 0.28, y: GY, s: 0.85 });
  for (let i = 0; i < 3; i++) popIn(g, t, 0.3 + i * 0.3, E.W * (0.66 + i * 0.1), GY, g => human(g, t, { x: 0, y: 0, s: 1.6, hat: null, look: -1 }));
  text(g, '=', E.W * 0.56, E.H * 0.6, { size: 160, color: '#d9553e', stroke: 16, strokeColor: INK }); tag(g, t, '2–3 GROWN MEN', E.W * 0.76, E.H * 0.12, 1.2, 56);
}});
registerShot('c04', { draw(g, t, info) { // ~1 m at the shoulder, kitchen counter
  creamBoard(g); const GY = E.H * 0.9, s = 1.05; floor(g, GY); counter(g, E.W * 0.66, GY, 420, 340); cat(g, t, { x: E.W * 0.3, y: GY, s });
  const k = ease.inOut(prog(t, 0.6, 1.4)), top = GY - 360 * s, xL = E.W * 0.3 + 150 * s; g.save(); g.strokeStyle = '#e0453a'; g.lineWidth = 7; g.beginPath(); g.moveTo(xL, GY); g.lineTo(xL, lerp(GY, top, k)); g.stroke(); g.restore();
  if (k >= 1) text(g, '~1 M', xL + 110, (GY + top) / 2, { size: 64, color: '#e0453a', stroke: 10, strokeColor: '#f7eedc' }); tag(g, t, 'KITCHEN COUNTER', E.W * 0.78, E.H * 0.32, 2.4, 48);
}});
registerShot('c05', { draw(g, t, info) { // its South American cousin was bigger still, 400+ kg
  creamBoard(g); const GY = E.H * 0.88; floor(g, GY); cat(g, t, { x: E.W * 0.18, y: GY, s: 0.75 }); const k = ease.out(prog(t, 0.5, 1.0)); cat(g, t, { x: E.W * 0.6, y: GY, s: 0.75 + 0.27 * k, seed: 4 });
  tag(g, t, 'LA (S. FATALIS)', E.W * 0.22, E.H * 0.16, 0.2, 40); tag(g, t, 'SOUTH AMERICA (S. POPULATOR)', E.W * 0.68, E.H * 0.08, 0.8, 40); claim(g, t, '400+ KG?', E.W * 0.7, E.H * 0.2, 3.2, 96);
}});
const FANG = (z) => { const s = z, hx = E.W * 0.38, hy = E.H * 0.3; return { o: adultHead(hx, hy, s), fx: hx + 112 * s, fy: hy, len: 118 * s }; };
registerShot('c06', { draw(g, t, info) { // then there are the fangs
  creamBoard(g); const F = FANG(3.4 * push(t, info, 0.04)); cat(g, t, F.o); ringAt(g, t, F.fx, F.fy + F.len / 2, 110, F.len * 0.62, 0.3); claim(g, t, 'THE FANGS', E.W * 0.78, E.H * 0.14, 0.2, 100);
}});
registerShot('c07', { draw(g, t, info) { // up to ~28 cm in the biggest species
  creamBoard(g); const F = FANG(3.4); cat(g, t, F.o); const k = ease.inOut(prog(t, 0.6, 1.4)), x = F.fx + 130;
  g.save(); g.strokeStyle = '#e0453a'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, F.fy); g.lineTo(x, F.fy + F.len * k); g.stroke(); [F.fy, F.fy + F.len * k].forEach(yy => { g.beginPath(); g.moveTo(x - 20, yy); g.lineTo(x + 20, yy); g.stroke(); }); g.restore();
  if (k >= 1) text(g, '~28 CM', x + 190, F.fy + F.len / 2, { size: 84, color: '#e0453a', stroke: 12, strokeColor: '#f7eedc' }); tag(g, t, 'BIGGEST SPECIES', E.W * 0.8, E.H * 0.88, 1.8, 44);
}});
registerShot('c08', { draw(g, t, info) { // nearly a school ruler, hanging out of your face
  creamBoard(g); const F = FANG(3.4); cat(g, t, F.o); const k = ease.out(prog(t, 0.3, 0.8)); g.save(); g.translate(F.fx + 150, F.fy - 10); g.rotate(Math.PI / 2); g.globalAlpha = k; ruler(g, 0, 0, F.len * 1.07, 1); g.restore();
  claim(g, t, 'SCHOOL RULER', E.W * 0.82, E.H * 0.16, 0.5, 80);
}});
registerShot('c09', { draw(g, t, info) { // the body is strange too
  creamBoard(g); const GY = E.H * 0.86; floor(g, GY); cat(g, t, { x: E.W * 0.45, y: GY, s: 1.15 }); ringAt(g, t, E.W * 0.45, GY - 330, 420, 150, 0.3); claim(g, t, 'STRANGE BODY', E.W / 2, E.H * 0.1, 0.2, 90);
}});
registerShot('c10', { draw(g, t, info) { // short, thick, stubby tail like a bobcat's
  creamBoard(g); const GY = E.H * 0.86, s = 1.15; floor(g, GY); cat(g, t, { x: E.W * 0.5, y: GY, s });
  tag(g, t, 'SHORT', E.W * 0.36, E.H * 0.1, 0.1); tag(g, t, 'THICK', E.W * 0.52, E.H * 0.1, 0.6); ringAt(g, t, E.W * 0.5 - 260 * s, GY - 250 * s, 100, 90, 1.2); danger(g, t, 'STUBBY TAIL', E.W * 0.2, E.H * 0.3, 1.5, 64);
}});
registerShot('c11', { draw(g, t, info) { // a lion is built like a sprinter
  const cam = { x: -t * 900 }; const { GY } = hills(g, t, cam, { mood: 'day', dome: false });
  cat(g, t, { x: E.W * 0.42, y: GY + 280, s: 0.95, sp: 'lion', pose: 'run' }); g.strokeStyle = alpha('#fff', 0.7); g.lineWidth = 6; for (let i = 0; i < 6; i++) { const y = E.H * (0.45 + i * 0.06); g.beginPath(); g.moveTo(E.W * 0.05, y); g.lineTo(E.W * 0.2, y); g.stroke(); }
  tag(g, t, 'LION = SPRINTER', E.W * 0.5, E.H * 0.12, 0.3, 60, 0);
}});
registerShot('c12', { draw(g, t, info) { // you're built like a fridge with claws
  creamBoard(g); const GY = E.H * 0.88; floor(g, GY); cat(g, t, { x: E.W * 0.26, y: GY, s: 0.9 }); popIn(g, t, 0.4, E.W * 0.72, GY, g => fridge(g, t, 0, 0, 1.4)); claim(g, t, 'FRIDGE WITH CLAWS', E.W * 0.68, E.H * 0.1, 0.6, 78);
}});
registerShot('c13', { draw(g, t, info) { // big teeth. tiny tail.
  darkCard(g); claim(g, t, 'BIG TEETH.', E.W / 2, E.H * 0.38, 0.0, 150); if (t > 1.0) danger(g, t, 'TINY TAIL.', E.W / 2, E.H * 0.64, 1.0, 150);
}});
// ---- diet ----
registerShot('d01', { draw(g, t, info) { // now, dinner
  creamBoard(g); const k = ease.out(prog(t, 0.1, 0.5)); g.save(); g.translate(E.W / 2, E.H / 2); g.rotate(-0.03); g.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); g.globalAlpha = k;
  rr(g, -420, -300, 840, 600, 24); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); text(g, 'DINNER', 0, -200, { size: 110, color: '#d9553e' }); [-60, 40, 140].forEach((y, i) => { g.fillStyle = alpha(INK, 0.25); g.fillRect(-300, y, 600 - i * 80, 22); }); g.restore();
}});
registerShot('d02', { draw(g, t, info) { // here's something Los Angeles already knows
  const cam = { z: push(t, info, 0.06) }; city(g, t, cam, { mood: 'dusk' }); claim(g, t, 'LA ALREADY KNOWS', E.W / 2, E.H * 0.14, 0.4, 96);
}});
registerShot('d03', { draw(g, t, info) { // a big cat can live here
  const cam = { z: push(t, info, 0.08) }; const { GY } = hills(g, t, cam, { mood: 'dusk' }); layer(g, cam, 0.35, g => cat(g, t, { x: E.W * 0.36, y: GY - 120, s: 0.45, sp: 'puma', sil: '#2a1a20' }));
  claim(g, t, 'A BIG CAT LIVES HERE', E.W / 2, E.H * 0.12, 0.6, 86);
}});
registerShot('d04', { draw(g, t, info) { // P-22 crossed two freeways
  const { top } = freeway(g, t, { lanes: 6, gap: 260 }); const k = prog(t, 0.2, info.dur); cat(g, t, { x: E.W * 0.47, y: lerp(top + 60, E.H + 260, k), s: 0.55, sp: 'puma', pose: 'walk', collar: true });
  claim(g, t, 'P-22', E.W * 0.2, E.H * 0.12, 0.3, 110); tag(g, t, '2 FREEWAYS', E.W * 0.8, E.H * 0.12, 1.4, 54);
}});
registerShot('d05', { draw(g, t, info) { // lived in Griffith Park for about ten years
  const cam = { z: push(t, info, 0.05) }; const { GY } = hills(g, t, cam, { mood: 'day' }); layer(g, cam, 1, g => cat(g, t, { x: E.W * 0.34, y: GY + 260, s: 0.9, sp: 'puma', collar: true }));
  tag(g, t, 'GRIFFITH PARK', E.W * 0.7, E.H * 0.12, 0.3, 56); claim(g, t, '~10 YEARS', E.W * 0.7, E.H * 0.26, 1.2, 100);
}});
registerShot('d06', { draw(g, t, info) { // he ate mostly mule deer
  const cam = { z: push(t, info, 0.05) }; const { GY } = hills(g, t, cam, { mood: 'day', dome: false }); layer(g, cam, 1, g => deer(g, t, { x: E.W * 0.5, y: GY + 300, s: 1.5, graze: 0.12 }));
  claim(g, t, 'MULE DEER', E.W / 2, E.H * 0.12, 0.3, 100);
}});
registerShot('d07', { draw(g, t, info) { // 2016: a koala went missing from the LA Zoo
  creamBoard(g); const k = 1 - 0.7 * ease.inOut(prog(t, 1.2, 2.4)); g.save(); g.globalAlpha = k; koala(g, t, { x: E.W * 0.36, y: E.H * 0.85, s: 2.2 }); g.restore();
  claim(g, t, '2016', E.W * 0.74, E.H * 0.2, 0.3, 140); tag(g, t, 'MISSING FROM THE LA ZOO', E.W * 0.72, E.H * 0.38, 0.9, 46); text(g, '?', E.W * 0.36, E.H * 0.3, { size: 200, color: '#d9553e', stroke: 18, strokeColor: INK });
}});
registerShot('d08', { draw(g, t, info) { // prime suspect
  g.fillStyle = '#5a6878'; g.fillRect(0, 0, E.W, E.H); g.strokeStyle = alpha('#fff', 0.35); g.lineWidth = 3; for (let i = 0; i < 9; i++) { const y = E.H * 0.15 + i * 90; g.beginPath(); g.moveTo(0, y); g.lineTo(E.W, y); g.stroke(); text(g, `${7 - i * 0.5}'`, 60, y - 18, { size: 26, color: '#fff' }); }
  cat(g, t, { ...adultHead(E.W * 0.45, E.H * 0.52, 2.4), sp: 'puma', collar: true }); rr(g, E.W * 0.3, E.H * 0.8, E.W * 0.4, 130, 10); g.fillStyle = '#1e1410'; g.fill(); text(g, 'P-22', E.W / 2, E.H * 0.8 + 66, { size: 80, color: '#fff' });
  stamp(g, t, 'PRIME SUSPECT', E.W * 0.78, E.H * 0.2, 0.2, 70);
}});
registerShot('d09', { draw(g, t, info) { // nothing was ever proven
  g.fillStyle = '#5a6878'; g.fillRect(0, 0, E.W, E.H); cat(g, t, { ...adultHead(E.W * 0.45, E.H * 0.52, 2.4), sp: 'puma', collar: true }); stamp(g, t, 'NOT PROVEN', E.W / 2, E.H / 2, 0.2, 140);
}});
registerShot('d10', { draw(g, t, info) { // chemical clues in Smilodon teeth from the tar pits
  creamBoard(g); skull(g, E.W * 0.4, E.H * 0.5, 2.6); const mx = E.W * 0.4 + 2.6 * 100, my = E.H * 0.5 + 2.6 * 60;
  g.save(); g.lineWidth = 18; g.strokeStyle = INK; g.beginPath(); g.arc(mx, my, 150, 0, Math.PI * 2); g.stroke(); g.fillStyle = alpha('#cfe6f2', 0.3); g.fill(); g.lineWidth = 30; g.beginPath(); g.moveTo(mx + 106, my + 106); g.lineTo(mx + 240, my + 240); g.stroke(); g.restore();
  for (let i = 0; i < 6; i++) { const a = t * 2 + i; text(g, '✦', mx + Math.cos(a) * 200, my + Math.sin(a) * 200 - 40, { size: 40, color: '#e0b04a' }); }
  tag(g, t, 'CLUES IN THE TEETH', E.W * 0.74, E.H * 0.14, 0.5, 56);
}});
registerShot('d11', { draw(g, t, info) { // 2019 study: they mostly hunted in woodland
  const cam = { x: -t * 40 }; const { GY } = hills(g, t, cam, { mood: 'day', dome: false }); layer(g, cam, 1, g => { for (let i = 0; i < 7; i++) tree(g, i * 330, GY + 160, 1.4, '#3e6a32'); cat(g, t, { x: E.W * 0.4, y: GY + 300, s: 0.7, pose: 'crouch' }); });
  claim(g, t, '2019 STUDY', E.W * 0.3, E.H * 0.12, 0.3, 96); tag(g, t, 'WOODLAND HUNTER', E.W * 0.72, E.H * 0.12, 1.6, 54);
}});
registerShot('d12', { draw(g, t, info) { // deer and tapirs, not open plains
  creamBoard(g); const GY = E.H * 0.6; popIn(g, t, 0.2, E.W * 0.2, GY, g => deer(g, t, { x: 0, y: 0, s: 0.8 })); popIn(g, t, 0.6, E.W * 0.42, GY, g => tapir(g, t, { x: 0, y: 0, s: 0.9 }));
  text(g, '✓', E.W * 0.31, E.H * 0.2, { size: 120, color: '#4f8a3a', stroke: 14, strokeColor: INK });
  g.save(); g.globalAlpha = 0.6; horse(g, t, { x: E.W * 0.68, y: E.H * 0.92, s: 0.7 }); bison(g, t, { x: E.W * 0.86, y: E.H * 0.92, s: 0.7 }); g.restore(); redX(g, t, E.W * 0.78, E.H * 0.74, 150, 2.0);
  tag(g, t, 'OPEN PLAINS', E.W * 0.78, E.H * 0.42, 2.0, 44);
}});
registerShot('d13', { draw(g, t, info) { // the deer of Griffith Park would be top of your list
  const cam = { z: push(t, info, 0.05) }; const { GY } = hills(g, t, cam, { mood: 'day' }); layer(g, cam, 1, g => { deer(g, t, { x: E.W * 0.62, y: GY + 260, s: 1.1, graze: 0.15 }); deer(g, t, { x: E.W * 0.86, y: GY + 180, s: 0.8, buck: false, graze: 0.1, seed: 3 }); });
  const k = ease.out(prog(t, 0.4, 0.8)); g.save(); g.translate(E.W * 0.22, E.H * 0.42); g.scale(k, k); g.rotate(-0.05); rr(g, -220, -200, 440, 400, 18); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  text(g, 'TOP OF THE LIST', 0, -140, { size: 40, color: '#d9553e' }); text(g, '1. DEER', 0, -50, { size: 60, color: INK }); [40, 110].forEach(y => { g.fillStyle = alpha(INK, 0.2); g.fillRect(-150, y, 300, 18); }); g.restore();
}});
registerShot('d14', { draw(g, t, info) { // you're the size of a house cat
  creamBoard(g); const GY = E.H * 0.84; floor(g, GY); cat(g, t, { x: E.W * 0.24, y: GY, s: 1.1, b: 1 }); cat(g, t, { x: E.W * 0.72, y: GY, s: 1.1, sp: 'house', facing: -1 });
  text(g, '=', E.W * 0.5, E.H * 0.6, { size: 160, color: '#d9553e', stroke: 16, strokeColor: INK }); claim(g, t, 'HOUSE-CAT SIZE', E.W / 2, E.H * 0.12, 0.4, 100);
}});
registerShot('d15', { draw(g, t, info) { // rats, pigeons
  creamBoard(g); const GY = E.H * 0.8; floor(g, GY); cat(g, t, { x: E.W * 0.2, y: GY, s: 0.9, b: 1, pose: 'crouch' });
  popIn(g, t, 0.2, E.W * 0.6, GY, g => rat(g, t, { x: 0, y: 0, s: 2 })); popIn(g, t, 1.0, E.W * 0.82, GY, g => pigeon(g, t, { x: 0, y: 0, s: 2.2, facing: -1 }));
  tag(g, t, 'RATS', E.W * 0.6, E.H * 0.42, 0.3); tag(g, t, 'PIGEONS', E.W * 0.82, E.H * 0.42, 1.1);
}});
registerShot('d16', { draw(g, t, info) { // whatever falls out of the bin behind a taco truck
  const { GY } = city(g, t, { z: 1.1 }, { mood: 'dusk' }); const ty = GY + 300;
  g.beginPath(); g.rect(E.W * 0.08, ty - 360, 760, 300); ink(g, '#f2f2e8', 7); g.beginPath(); g.rect(E.W * 0.08 + 760, ty - 260, 200, 200); ink(g, '#f2f2e8', 7); g.beginPath(); g.rect(E.W * 0.08 + 80, ty - 320, 420, 140); ink(g, '#e0b04a', 5);
  text(g, 'TACOS', E.W * 0.08 + 290, ty - 250, { size: 90, color: '#d9553e', stroke: 10, strokeColor: INK }); [E.W * 0.08 + 160, E.W * 0.08 + 800].forEach(u => { circle(g, u, ty - 50, 60, INK); circle(g, u, ty - 50, 24, '#bbb'); });
  const bx = E.W * 0.75; g.beginPath(); g.moveTo(bx - 120, ty - 260); g.lineTo(bx + 120, ty - 260); g.lineTo(bx + 100, ty); g.lineTo(bx - 100, ty); g.closePath(); ink(g, '#4a6a4a', 7);
  const k = ease.out(prog(t, 0.4, 0.9)); g.save(); g.beginPath(); g.rect(0, 0, E.W, ty - 250); g.clip(); cat(g, t, { ...cubHead(bx - 40, lerp(ty - 120, ty - 330, k), 0.9), look: -0.2 }); g.restore();
  g.beginPath(); g.moveTo(bx - 140, ty - 270); g.lineTo(bx + 140, ty - 300); g.lineTo(bx + 140, ty - 270); g.lineTo(bx - 140, ty - 250); ink(g, '#3a5a3a', 6); sfxWord(g, t, 'RUSTLE', E.W * 0.75, E.H * 0.12, 0.6, 80);
}});
