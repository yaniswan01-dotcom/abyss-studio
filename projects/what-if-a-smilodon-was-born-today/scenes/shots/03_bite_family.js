// 175–314 s: the gape, the weak bite + staple gun, the fang payoff, the family question, the coyotes (close call 1).
import { E, registerShot, layer, ease, prog, text, circle, alpha, veil, lerp, rr, shake } from '/engine/core.js';
import { cat, deer, tapir, mammoth, coyote, INK, ink } from '/project/scenes/cats.js';
import { park, hills, hedge, skull, stapleGun, laptop, city, mapAm, pin } from '/project/scenes/la.js';
import { claim, danger, tag, sfxWord, redX, creamBoard } from '/project/scenes/shots/00_labels.js';
import { push, adultHead, cubHead, zoomAt, ringAt, arrow, counter, darkCard, stamp, popIn, bar, face, angleArc, callStamp } from '/project/scenes/kit.js';
const floor = (g, GY) => { g.fillStyle = alpha(INK, 0.6); g.fillRect(0, GY, E.W, 5); };
const night = (g) => { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#4a5a90'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.restore(); };

registerShot('e01', { draw(g, t, info) { // it gets stranger
  darkCard(g, '#1a1424'); g.save(); zoomAt(g, push(t, info, 0.1)); cat(g, t, adultHead(E.W * 0.42, E.H * 0.55, 3.2)); g.restore(); veil(g, '#000', 0.35); claim(g, t, 'IT GETS STRANGER', E.W * 0.7, E.H * 0.14, 0.3, 80);
}});
registerShot('e02', { draw(g, t, info) { // open your mouth as wide as you can
  creamBoard(g); face(g, t, E.W / 2, E.H * 0.55, 1.6, ease.inOut(prog(t, 0.3, 1.2))); claim(g, t, 'OPEN WIDE!', E.W / 2, E.H * 0.1, 0.2, 96);
}});
registerShot('e03', { draw(g, t, info) { // not very impressive, is it?
  creamBoard(g); face(g, t, E.W / 2, E.H * 0.55, 1.6, 1); tag(g, t, 'MEH.', E.W * 0.8, E.H * 0.2, 0.2, 80);
}});
registerShot('e04', { draw(g, t, info) { // a lion: about 65 degrees
  creamBoard(g); const hx = E.W * 0.42, hy = E.H * 0.42, s = 2.4, m = 1.26 * ease.inOut(prog(t, 0.3, 1.1)); cat(g, t, { ...adultHead(hx, hy, s), sp: 'lion', mouth: m });
  angleArc(g, t, hx, hy + 10 * s, 330, 65, 0, 1.2, '65°', '#e0b04a'); tag(g, t, 'LION', E.W * 0.82, E.H * 0.12, 0.2, 60);
}});
registerShot('e05', { draw(g, t, info) { // a Smilodon: around 120
  creamBoard(g); const hx = E.W * 0.42, hy = E.H * 0.36, s = 2.2, m = 1.2 * ease.inOut(prog(t, 0.3, 1.2)); cat(g, t, { ...adultHead(hx, hy, s), mouth: m });
  angleArc(g, t, hx, hy + 10 * s, 330, 120, 0, 1.3, '120°'); tag(g, t, 'SMILODON', E.W * 0.82, E.H * 0.12, 0.2, 60);
}});
registerShot('e06', { draw(g, t, info) { // a laptop pushed all the way back, and then some
  creamBoard(g); const a = lerp(0.2, 2.094, ease.inOut(prog(t, 0.3, 1.8))); laptop(g, E.W * 0.36, E.H * 0.72, 1.8, a);
  angleArc(g, t, E.W * 0.36, E.H * 0.72 - 36, 260, a * 180 / Math.PI, -a, 0, '', '#e0453a'); if (t > 1.8) text(g, '120°', E.W * 0.2, E.H * 0.3, { size: 110, color: '#e0453a', stroke: 16, strokeColor: INK });
  tag(g, t, '...AND THEN SOME', E.W * 0.76, E.H * 0.2, 1.9, 54);
}});
registerShot('e07', { draw(g, t, info) { // or those fangs would block its own lunch
  creamBoard(g); const hx = E.W * 0.36, hy = E.H * 0.38, s = 2.4; cat(g, t, { ...adultHead(hx, hy, s), mouth: 0.22 });
  const mx = hx + 180 * s, my = hy + 40 * s; g.save(); g.translate(mx + 60, my); g.rotate(-0.2); g.beginPath(); g.ellipse(0, 0, 120, 70, 0, 0, Math.PI * 2); ink(g, '#c8584a', 7); g.beginPath(); g.ellipse(-10, -10, 70, 30, 0, 0, Math.PI * 2); g.fillStyle = '#f2c8b0'; g.fill(); circle(g, 100, 20, 26, '#f6eee0'); g.restore();
  redX(g, t, hx + 112 * s, hy + 70 * s, 90, 0.6); danger(g, t, 'FANGS IN THE WAY', E.W * 0.74, E.H * 0.12, 0.6, 70);
}});
registerShot('e08', { draw(g, t, info) { // must come with the strongest bite on Earth. Right?
  darkCard(g, '#2a1a22'); const [sx, sy] = shake(t, 6, 4); g.save(); g.translate(sx, sy); cat(g, t, { ...adultHead(E.W * 0.36, E.H * 0.38, 2.3), mouth: 1.0 + 0.1 * Math.sin(t * 6) }); g.restore();
  claim(g, t, 'STRONGEST BITE', E.W * 0.75, E.H * 0.3, 0.4, 84); claim(g, t, 'ON EARTH?', E.W * 0.75, E.H * 0.44, 0.9, 84); if (t > 5.4) claim(g, t, 'RIGHT?', E.W * 0.75, E.H * 0.62, 5.4, 100);
}});
registerShot('f01', { draw(g, t, info) { // wrong.
  darkCard(g, '#3a0e0e'); const [sx, sy] = shake(t, 14 * (1 - prog(t, 0, 0.5)), 9); g.save(); g.translate(sx, sy); redX(g, t, E.W / 2, E.H / 2, 260, 0); g.restore(); sfxWord(g, t, 'WRONG!', E.W / 2, E.H * 0.18, 0.05, 140, 0);
}});
registerShot('f02', { draw(g, t, info) { // bite only about a third as strong as a lion's
  creamBoard(g); const base = E.H * 0.82; floor(g, base); bar(g, t, E.W * 0.34, base, 260, 560, 0.4, '#e0b04a', 'LION', '1×'); bar(g, t, E.W * 0.66, base, 260, 187, 1.2, '#d9553e', 'SMILODON', '~⅓');
  claim(g, t, 'BITE FORCE', E.W / 2, E.H * 0.1, 0.2, 90); tag(g, t, 'COMPUTER MODELS', E.W * 0.82, E.H * 0.26, 2.2, 40);
}});
registerShot('f03', { draw(g, t, info) { // weak jaws, giant teeth
  creamBoard(g); const hx = E.W * 0.38, hy = E.H * 0.35, s = 2.6; cat(g, t, { ...adultHead(hx, hy, s), mouth: 0.25 });
  ringAt(g, t, hx + 60 * s, hy + 40 * s, 200, 60, 0.1, '#5b8fb9'); tag(g, t, 'WEAK JAWS', E.W * 0.2, E.H * 0.86, 0.1, 56); ringAt(g, t, hx + 112 * s, hy + 60 * s, 70, 180, 1.4); danger(g, t, 'GIANT TEETH', E.W * 0.78, E.H * 0.2, 1.4, 80);
}});
registerShot('f04', { draw(g, t, info) { // so how did it kill anything?
  creamBoard(g); const GY = E.H * 0.86; floor(g, GY); cat(g, t, { x: E.W * 0.3, y: GY, s: 0.9 }); deer(g, t, { x: E.W * 0.76, y: GY, s: 1.1, facing: -1 });
  claim(g, t, 'HOW DID IT KILL?', E.W / 2, E.H * 0.12, 0.3, 96);
}});
registerShot('f05', { draw(g, t, info) { // think of a staple gun
  creamBoard(g); popIn(g, t, 0.2, E.W / 2, E.H * 0.62, g => stapleGun(g, t, 0, 0, 1.5, 0)); claim(g, t, 'STAPLE GUN', E.W / 2, E.H * 0.14, 0.3, 100);
}});
registerShot('f06', { draw(g, t, info) { // the staple doesn't go in by itself. you push it with your whole arm
  creamBoard(g); const p = ease.inOut(prog(t, 1.3, 1.6)) * (1 - prog(t, 2.4, 2.8)); stapleGun(g, t, E.W / 2, E.H * 0.7, 1.5, p);
  g.save(); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 110; g.beginPath(); g.moveTo(E.W * 0.9, -40); g.lineTo(E.W * 0.45, E.H * 0.7 - 210 + p * 60); g.stroke(); g.strokeStyle = '#f7f3ea'; g.lineWidth = 90; g.stroke(); g.restore();
  tag(g, t, 'NOT BY ITSELF', E.W * 0.24, E.H * 0.2, 0.2, 54); claim(g, t, 'WHOLE ARM', E.W * 0.24, E.H * 0.36, 1.5, 90);
}});
registerShot('f07', { draw(g, t, info) { // wrestled its prey down with huge front legs, pinned it still
  const cam = { z: push(t, info, 0.05) }; const { GY } = hills(g, t, cam, { mood: 'day', dome: false }); const k = ease.inOut(prog(t, 1.4, 2.4));
  layer(g, cam, 1, g => { g.save(); g.translate(E.W * 0.62, GY + 300); g.rotate(-1.3 * k); deer(g, t, { x: 0, y: 0, s: 1.1, facing: -1, buck: false }); g.restore();
    cat(g, t, { x: lerp(E.W * 0.2, E.W * 0.4, ease.out(prog(t, 0.3, 1.4))), y: GY + 300, s: 1.0, pose: 'pounce' }); });
  tag(g, t, 'WRESTLE', E.W * 0.3, E.H * 0.12, 0.6, 60); tag(g, t, 'PIN', E.W * 0.7, E.H * 0.12, 2.4, 60);
}});
registerShot('f08', { draw(g, t, info) { // then its powerful neck drove the fangs in from above
  creamBoard(g); const d = ease.in(prog(t, 1.2, 1.6)) * 160; cat(g, t, { ...adultHead(E.W * 0.4, E.H * 0.3 + d, 2.4), look: 0.25 });
  arrow(g, t, E.W * 0.82, E.H * 0.1, E.W * 0.82, E.H * 0.6, 0.3, '#d9553e', 18); tag(g, t, 'NECK POWER', E.W * 0.82, E.H * 0.72, 0.6, 56); if (t > 1.6) sfxWord(g, t, 'CHOMP!', E.W * 0.3, E.H * 0.85, 1.6, 100);
}});
registerShot('f09', { draw(g, t, info) { // soft throat; thin blades could snap on bone
  creamBoard(g); tag(g, t, 'AIM: SOFT THROAT', E.W / 2, E.H * 0.12, 0.4, 64, 0);
  g.save(); g.translate(E.W * 0.36, E.H * 0.3); g.beginPath(); g.moveTo(-30, 0); g.quadraticCurveTo(-18, 220, -6, 360); g.quadraticCurveTo(36, 200, 30, 0); g.closePath(); ink(g, '#fff8e6', 7); g.restore();
  g.beginPath(); g.roundRect(E.W * 0.22, E.H * 0.74, E.W * 0.3, 70, 35); ink(g, '#efe4cc', 7); text(g, 'BONE', E.W * 0.37, E.H * 0.74 + 36, { size: 44, color: INK });
  if (t > 3.0) { g.strokeStyle = '#d9553e'; g.lineWidth = 8; g.beginPath(); g.moveTo(E.W * 0.355, E.H * 0.5); g.lineTo(E.W * 0.375, E.H * 0.55); g.lineTo(E.W * 0.355, E.H * 0.6); g.lineTo(E.W * 0.38, E.H * 0.64); g.stroke(); sfxWord(g, t, 'SNAP!', E.W * 0.6, E.H * 0.5, 3.0, 110); }
  tag(g, t, 'THIN BLADES', E.W * 0.76, E.H * 0.34, 1.6, 54);
}});
// ---- the fang payoff ----
registerShot('g01', { draw(g, t, info) { // which brings back those cute little fangs
  g.fillStyle = '#6a7a8a'; g.fillRect(0, 0, E.W, E.H); g.beginPath(); g.ellipse(E.W / 2, E.H * 0.55, 820, 420, 0, 0, Math.PI * 2); g.fillStyle = '#8fb4d8'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.save(); g.beginPath(); g.ellipse(E.W / 2, E.H * 0.55, 815, 415, 0, 0, Math.PI * 2); g.clip(); cat(g, t, cubHead(E.W * 0.42, E.H * 0.5, 2.6)); g.restore();
  ringAt(g, t, E.W * 0.42 + 2.6 * 1.45 * 124, E.H * 0.5 + 2.6 * 1.45 * 18, 70, 90, 0.3); tag(g, t, 'REMEMBER THESE?', E.W * 0.76, E.H * 0.12, 0.4, 56);
}});
registerShot('g02', { draw(g, t, info) { // one day your real sabres start pushing down right next to them
  creamBoard(g); const gr = 0.05 + 0.5 * ease.inOut(prog(t, 0.6, 3.2)); cat(g, t, { ...cubHead(E.W * 0.38, E.H * 0.4, 2.8), fangs: 'double', grow: gr });
  arrow(g, t, E.W * 0.38 + 2.8 * 1.45 * 106 - 160, E.H * 0.4 + 40, E.W * 0.38 + 2.8 * 1.45 * 106 - 40, E.H * 0.4 + 160, 0.8); tag(g, t, 'REAL SABRES', E.W * 0.78, E.H * 0.14, 0.8, 60);
}});
registerShot('g03', { draw(g, t, info) { // for around eleven months, four fangs at once
  creamBoard(g); cat(g, t, { ...cubHead(E.W * 0.32, E.H * 0.38, 2.4), fangs: 'double', grow: 0.55 }); counter(g, t, 4, 0.2, 0.4, E.W * 0.76, E.H * 0.72, 170, ' FANGS');
  tag(g, t, '~11 MONTHS', E.W * 0.76, E.H * 0.88, 1.2, 64);
}});
registerShot('g04', { draw(g, t, info) { // ~6 mm a month, roughly twice as fast as a lion's
  creamBoard(g); const base = E.H * 0.82; floor(g, base); bar(g, t, E.W * 0.34, base, 260, 260, 0.4, '#e0b04a', 'LION', '1×'); bar(g, t, E.W * 0.66, base, 260, 520, 1.0, '#d9553e', 'SMILODON', '2×');
  claim(g, t, '~6 MM A MONTH', E.W / 2, E.H * 0.1, 2.0, 90);
}});
registerShot('g05', { draw(g, t, info) { // fully in at about three years old
  creamBoard(g); const y = E.H * 0.62, x0 = E.W * 0.12, x1 = E.W * 0.88, k = ease.inOut(prog(t, 0.2, 1.6)); g.save(); g.strokeStyle = INK; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y); g.lineTo(lerp(x0, x1, k), y); g.stroke(); g.restore();
  ['0', '1', '2', '3'].forEach((l, i) => { const x = lerp(x0, x1, i / 3); if (k * 3 >= i) { circle(g, x, y, 16, INK); text(g, l === '0' ? 'BIRTH' : `${l} YR`, x, y + 60, { size: 40, color: INK }); } });
  cat(g, t, { x: x0 + 40, y: y - 30, s: 0.4, b: 1 }); if (k >= 1) cat(g, t, { x: x1 - 190, y: y - 30, s: 0.55 }); tag(g, t, 'FULLY IN', x1 - 80, E.H * 0.16, 1.6, 54);
}});
registerShot('g06', { draw(g, t, info) { // the famous picture: a sabre-tooth leaping onto a woolly mammoth
  g.fillStyle = '#3a2a22'; g.fillRect(0, 0, E.W, E.H); rr(g, E.W * 0.12, E.H * 0.1, E.W * 0.76, E.H * 0.8, 10); g.fillStyle = '#c8a050'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.save(); g.beginPath(); g.rect(E.W * 0.15, E.H * 0.15, E.W * 0.7, E.H * 0.7); g.clip(); g.fillStyle = '#e8d8b8'; g.fillRect(0, 0, E.W, E.H); g.fillStyle = '#c8b890'; g.fillRect(0, E.H * 0.72, E.W, E.H);
  mammoth(g, t, { x: E.W * 0.55, y: E.H * 0.82, s: 1.2 }); const k = ease.out(prog(t, 0.3, 1.0)); cat(g, t, { x: lerp(E.W * 0.1, E.W * 0.38, k), y: lerp(E.H * 0.78, E.H * 0.52, k), s: 0.6, pose: 'pounce' }); g.restore();
  tag(g, t, 'THE FAMOUS PICTURE', E.W / 2, E.H * 0.06, 0.4, 50, 0);
}});
registerShot('g07', { draw(g, t, info) { // that's never been proven
  g.fillStyle = '#3a2a22'; g.fillRect(0, 0, E.W, E.H); rr(g, E.W * 0.12, E.H * 0.1, E.W * 0.76, E.H * 0.8, 10); g.fillStyle = '#c8a050'; g.fill();
  g.save(); g.beginPath(); g.rect(E.W * 0.15, E.H * 0.15, E.W * 0.7, E.H * 0.7); g.clip(); g.fillStyle = '#e8d8b8'; g.fillRect(0, 0, E.W, E.H); mammoth(g, t, { x: E.W * 0.55, y: E.H * 0.82, s: 1.2 }); cat(g, t, { x: E.W * 0.38, y: E.H * 0.52, s: 0.6, pose: 'pounce' }); g.restore();
  stamp(g, t, 'NEVER PROVEN', E.W / 2, E.H / 2, 0.15, 130);
}});
registerShot('g08', { draw(g, t, info) { // the evidence points to deer and tapirs
  const cam = { z: push(t, info, 0.04) }; const { GY } = hills(g, t, cam, { mood: 'day', dome: false }); layer(g, cam, 1, g => { deer(g, t, { x: E.W * 0.36, y: GY + 280, s: 1.1 }); tapir(g, t, { x: E.W * 0.7, y: GY + 300, s: 1.3 }); });
  tag(g, t, 'DEER', E.W * 0.36, E.H * 0.14, 0.3, 64); tag(g, t, 'TAPIRS', E.W * 0.7, E.H * 0.14, 1.0, 64);
}});
// ---- family ----
registerShot('h01', { draw(g, t, info) { // now, the uncomfortable part
  darkCard(g, '#1a1424'); claim(g, t, 'THE UNCOMFORTABLE PART', E.W / 2, E.H / 2, 0.2, 100);
}});
registerShot('h02', { draw(g, t, info) { // Smilodon may not have been a loner
  const cam = { z: push(t, info, 0.05) }; const { GY } = hills(g, t, cam, { mood: 'dusk', dome: false });
  layer(g, cam, 1, g => { [[0.2, 0.7, 1], [0.48, 0.85, 1], [0.74, 0.7, -1]].forEach(([u, s, f], i) => cat(g, t, { x: E.W * u, y: GY + 300 - i % 2 * 40, s, facing: f, seed: i + 2 })); });
  claim(g, t, 'NOT A LONER?', E.W / 2, E.H * 0.12, 0.4, 96);
}});
const bones = (g, t) => { creamBoard(g); skull(g, E.W * 0.3, E.H * 0.48, 1.6); [[0.62, 0.36, 0.3], [0.7, 0.58, -0.2], [0.56, 0.74, 0.1]].forEach(([u, v, r]) => { g.save(); g.translate(E.W * u, E.H * v); g.rotate(r); g.beginPath(); g.roundRect(-200, -22, 400, 44, 22); ink(g, '#b89a6a', 6); [-200, 200].forEach(e => { circle(g, e, -18, 28, '#b89a6a'); circle(g, e, 18, 28, '#b89a6a'); }); g.restore(); }); };
registerShot('h03', { draw(g, t, info) { // cats that survived terrible injuries
  bones(g, t); [[0.62, 0.36], [0.7, 0.58]].forEach(([u, v], i) => ringAt(g, t, E.W * u, E.H * v, 120, 70, 0.8 + i * 0.6)); tag(g, t, 'HEALED INJURIES', E.W / 2, E.H * 0.1, 0.4, 60, 0);
}});
registerShot('h04', { draw(g, t, info) { // damaged hips, crushed bones, infections
  bones(g, t); tag(g, t, 'DAMAGED HIPS', E.W * 0.8, E.H * 0.2, 0.1, 50); tag(g, t, 'CRUSHED BONES', E.W * 0.8, E.H * 0.47, 0.7, 50); tag(g, t, 'INFECTIONS', E.W * 0.8, E.H * 0.9, 1.4, 50);
}});
registerShot('h05', { draw(g, t, info) { // a hurt cat couldn't hunt, so others shared food
  const cam = {}; const { GY } = hills(g, t, cam, { mood: 'day', dome: false });
  cat(g, t, { x: E.W * 0.28, y: GY + 300, s: 0.8, pose: 'crouch', look: 0.3 }); const k = ease.inOut(prog(t, 0.3, 2.2)), x2 = lerp(E.W * 1.05, E.W * 0.62, k);
  cat(g, t, { x: x2, y: GY + 300, s: 0.85, facing: -1, pose: k < 1 ? 'walk' : 'stand', seed: 4 }); g.save(); g.translate(x2 - 300 * 0.85, GY + 300 - 300 * 0.85); g.beginPath(); g.ellipse(0, 0, 60, 36, 0.3, 0, Math.PI * 2); ink(g, '#c8584a', 5); circle(g, 46, 20, 16, '#f6eee0'); g.restore();
  tag(g, t, 'HURT', E.W * 0.28, E.H * 0.16, 0.3, 56); tag(g, t, 'SHARED FOOD?', E.W * 0.7, E.H * 0.16, 1.8, 56);
}});
registerShot('h06', { draw(g, t, info) { // others say it could just live off its fat while it healed
  creamBoard(g); const GY = E.H * 0.84; floor(g, GY); g.save(); g.translate(E.W * 0.45, GY); g.scale(1.25, 0.85); cat(g, t, { x: 0, y: 0, s: 0.9, pose: 'crouch', look: 0.2 }); g.restore();
  tag(g, t, 'LIVE OFF ITS FAT', E.W / 2, E.H * 0.14, 0.4, 64, 0); text(g, 'Z z z', E.W * 0.72, E.H * 0.34 - (t % 1) * 20, { size: 70, color: '#5b8fb9' });
}});
registerShot('h07', { draw(g, t, info) { // that argument isn't settled
  creamBoard(g); const bub = (x, str, at) => popIn(g, t, at, x, E.H * 0.42, g => { rr(g, -300, -110, 600, 220, 40); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); text(g, str, 0, 4, { size: 56, color: INK }); });
  bub(E.W * 0.28, 'SHARED FOOD', 0.1); bub(E.W * 0.72, 'OWN FAT', 0.4); stamp(g, t, 'NOT SETTLED', E.W / 2, E.H * 0.78, 0.8, 90);
}});
registerShot('h08', { draw(g, t, info) { // 2021: two young Smilodon from Ecuador
  const P = mapAm(g, t, { h: 980 }); const [px, py] = P(0.43, 0.55); pin(g, t, px, py, 0.4, '#e0453a', 'ECUADOR'); claim(g, t, '2021', E.W * 0.8, E.H * 0.16, 0.2, 130);
}});
registerShot('h09', { draw(g, t, info) { // probably siblings, about two years old, found together
  creamBoard(g); const GY = E.H * 0.84; floor(g, GY); cat(g, t, { x: E.W * 0.22, y: GY, s: 0.72, fangs: 'double', grow: 0.85, seed: 3 }); cat(g, t, { x: E.W * 0.62, y: GY, s: 0.7, fangs: 'double', grow: 0.8, seed: 5 });
  tag(g, t, 'SIBLINGS?', E.W * 0.3, E.H * 0.14, 0.3, 60); tag(g, t, '~2 YEARS OLD', E.W * 0.7, E.H * 0.14, 1.2, 60);
}});
registerShot('h10', { draw(g, t, info) { // young cats stayed with their family until at least that age
  const { GY } = hills(g, t, { z: push(t, info, 0.04) }, { mood: 'dusk', dome: false }); cat(g, t, { x: E.W * 0.22, y: GY + 300, s: 0.95, seed: 2 }); cat(g, t, { x: E.W * 0.55, y: GY + 320, s: 0.65, fangs: 'double', grow: 0.8, seed: 3 }); cat(g, t, { x: E.W * 0.78, y: GY + 330, s: 0.6, fangs: 'double', grow: 0.7, seed: 6 });
  tag(g, t, 'FAMILY', E.W / 2, E.H * 0.14, 0.4, 70, 0);
}});
registerShot('h11', { draw(g, t, info) { // you don't have a family
  const { GY } = city(g, t, { z: 1.1 }, { mood: 'night' }); cat(g, t, { x: E.W * 0.42, y: GY + 240, s: 0.7, b: 1, look: 0.2 }); veil(g, '#000', 0.25); danger(g, t, 'NO FAMILY', E.W / 2, E.H * 0.14, 0.6, 100);
}});
registerShot('h12', { draw(g, t, info) { // you have a hedge
  const { GY } = park(g, t, { z: 1.2 }, { lake: false, mood: 'night' }); hedge(g, t, E.W * 0.5, GY + 360, 900, 300); cat(g, t, { ...cubHead(E.W * 0.38, GY + 250, 0.7) }); hedge(g, t, E.W * 0.5, GY + 400, 1000, 140);
  claim(g, t, 'A HEDGE.', E.W / 2, E.H * 0.14, 0.2, 100);
}});
registerShot('h13', { draw(g, t, info) { // one night, three coyotes find that hedge
  const { GY } = park(g, t, {}, { lake: false, mood: 'night' }); hedge(g, t, E.W * 0.22, GY + 330, 600, 260);
  for (let i = 0; i < 3; i++) { const k = ease.out(prog(t, 0.2 + i * 0.3, 2.2 + i * 0.3)); coyote(g, t, { x: lerp(E.W * 1.2, E.W * (0.5 + i * 0.15), k), y: GY + 300 + i * 40, s: 1.1, facing: -1, pose: k < 1 ? 'trot' : 'stand', seed: i }); }
  danger(g, t, '3 COYOTES', E.W * 0.7, E.H * 0.14, 1.0, 90);
}});
registerShot('h14', { draw(g, t, info) { // you puff up, hiss, and swing a paw
  const { GY } = park(g, t, { z: 1.15 }, { lake: false, mood: 'night' }); const [sx, sy] = shake(t, 4, 6); g.save(); g.translate(sx, sy); cat(g, t, { x: E.W * 0.3, y: GY + 380, s: 1.0, b: 1, pose: t > 1.7 ? 'pounce' : 'puff' }); g.restore();
  coyote(g, t, { x: E.W * 0.78, y: GY + 360, s: 1.2, facing: -1, pose: 'stand' }); sfxWord(g, t, 'HISSS!', E.W * 0.5, E.H * 0.18, 0.4, 120); if (t > 1.8) sfxWord(g, t, 'SWIPE!', E.W * 0.6, E.H * 0.4, 1.8, 90, 0.1);
}});
registerShot('h15', { draw(g, t, info) { // they back off. barely.
  const { GY } = park(g, t, {}, { lake: false, mood: 'night' }); cat(g, t, { x: E.W * 0.24, y: GY + 360, s: 0.85, b: 1, pose: 'puff' });
  for (let i = 0; i < 3; i++) coyote(g, t, { x: E.W * (0.62 + i * 0.12) + t * 60, y: GY + 320 + i * 30, s: 1.0, facing: -1, pose: 'back', seed: i });
  tag(g, t, 'THEY BACK OFF', E.W * 0.7, E.H * 0.14, 0.2, 60); if (t > 1.3) danger(g, t, 'BARELY.', E.W * 0.7, E.H * 0.28, 1.3, 80);
}});
registerShot('h16', { draw(g, t, info) { // close call number one
  park(g, t, {}, { lake: false, mood: 'night' }); veil(g, '#000', 0.4); callStamp(g, t, 1, 0.1);
}});
registerShot('h17', { draw(g, t, info) { // this is the part that gets me: growing up alone next to a parking garage
  const cam = { z: push(t, info, 0.06) }; const { GY } = city(g, t, cam, { mood: 'night' });
  layer(g, cam, 1, g => { g.fillStyle = '#6a6a70'; g.fillRect(E.W * 0.45, GY - 480, 900, 520); for (let i = 0; i < 4; i++) { g.fillStyle = '#2a2a30'; g.fillRect(E.W * 0.45, GY - 460 + i * 125, 900, 70); g.fillStyle = alpha('#ffe9a0', 0.8); for (let k = 0; k < 6; k++) circle(g, E.W * 0.47 + k * 150, GY - 425 + i * 125, 8, '#ffe9a0'); }
    g.lineWidth = 7; g.strokeStyle = INK; g.strokeRect(E.W * 0.45, GY - 480, 900, 520); text(g, 'P', E.W * 0.45 + 60, GY - 520, { size: 90, color: '#fff', stroke: 12, strokeColor: '#2a5a9a' });
    cat(g, t, { x: E.W * 0.22, y: GY + 120, s: 0.55, b: 1, pose: 'crouch', look: 0.3 }); });
  veil(g, '#0a0a20', 0.2); tag(g, t, 'ALONE', E.W * 0.22, E.H * 0.2, 1.4, 60);
}});
