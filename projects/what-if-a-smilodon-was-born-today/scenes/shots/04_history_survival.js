// 314–459 s: did it meet humans, the tar trap (close call 2), the survival test, the twist (P-22).
import { E, registerShot, layer, ease, prog, text, circle, alpha, veil, lerp, rr, shake, rng, linGrad } from '/engine/core.js';
import { cat, bison, squirrel, INK, ink } from '/project/scenes/cats.js';
import { human } from '/project/scenes/cast.js';
import { bush, person } from '/project/scenes/cast2.js';
import { park, hills, city, dig, skull, mapAm, pin, house, heli, tree, fridge } from '/project/scenes/la.js';
import { claim, danger, tag, sfxWord, redX, creamBoard } from '/project/scenes/shots/00_labels.js';
import { push, adultHead, cubHead, zoomAt, ringAt, arrow, counter, darkCard, stamp, popIn, callStamp } from '/project/scenes/kit.js';
import { optionCard } from '/project/scenes/cast2.js';
const floor = (g, GY) => { g.fillStyle = alpha(INK, 0.6); g.fillRect(0, GY, E.W, 5); };
const LA = [0.2, 0.31], ECU = [0.43, 0.55];

registerShot('i01', { draw(g, t, info) { // so did a Smilodon ever meet a human?
  creamBoard(g); const GY = E.H * 0.86; floor(g, GY); cat(g, t, { x: E.W * 0.2, y: GY, s: 0.85 }); human(g, t, { x: E.W * 0.8, y: GY, s: 1.9, hat: null, look: -1 });
  text(g, '?', E.W * 0.6, E.H * 0.4, { size: 220, color: '#d9553e', stroke: 18, strokeColor: INK }); claim(g, t, 'EVER MET?', E.W / 2, E.H * 0.1, 0.3, 90);
}});
registerShot('i02', { draw(g, t, info) { // yes.
  darkCard(g); claim(g, t, 'YES.', E.W / 2, E.H / 2, 0.0, 240);
}});
registerShot('i03', { draw(g, t, info) { // people reached the Americas at least 13,000 years ago
  const P = mapAm(g, t, { h: 1000 }); const [ax, ay] = P(0.02, 0.1); arrow(g, t, ax - 200, ay - 120, ax + 60, ay + 60, 0.5, '#d9553e', 16);
  for (let i = 0; i < 4; i++) popIn(g, t, 1.0 + i * 0.2, P(0.12 + i * 0.05, 0.16 + i * 0.05)[0], P(0.12 + i * 0.05, 0.16 + i * 0.05)[1], g => person(g, 0, 0, 0.8));
  claim(g, t, '13,000+ YEARS AGO', E.W * 0.7, E.H * 0.12, 1.9, 80); tag(g, t, 'MAYBE EARLIER', E.W * 0.78, E.H * 0.26, 2.6, 44);
}});
registerShot('i04', { draw(g, t, info) { // Smilodon was still here
  const P = mapAm(g, t, { h: 1000 }); [[0.2, 0.3], [0.34, 0.24], [0.45, 0.6], [0.42, 0.78]].forEach(([u, v], i) => popIn(g, t, 0.2 + i * 0.15, P(u, v)[0], P(u, v)[1], g => cat(g, t, { x: -60, y: 30, s: 0.16 })));
  claim(g, t, 'STILL HERE', E.W * 0.78, E.H * 0.12, 0.3, 90);
}});
registerShot('i05', { draw(g, t, info) { // in South America, people and sabre-toothed cats shared the land for over a thousand years
  const P = mapAm(g, t, { h: 1000 }); [[0.44, 0.6], [0.48, 0.7], [0.42, 0.82]].forEach(([u, v], i) => { const [x, y] = P(u, v); popIn(g, t, 0.3 + i * 0.2, x - 40, y, g => person(g, 0, 0, 0.7)); popIn(g, t, 0.4 + i * 0.2, x + 40, y + 10, g => cat(g, t, { x: -60, y: 0, s: 0.14 })); });
  claim(g, t, '1,000+ YEARS', E.W * 0.78, E.H * 0.12, 0.6, 96); tag(g, t, 'SHARED THE LAND', E.W * 0.78, E.H * 0.26, 1.2, 50);
}});
registerShot('i06', { draw(g, t, info) { // here in LA, the tar pits kept a record of everything that got stuck
  g.save(); zoomAt(g, push(t, info, 0.06)); dig(g, t, {}); g.restore(); claim(g, t, 'LA TAR PITS', E.W / 2, E.H * 0.12, 0.3, 100);
}});
registerShot('i07', { draw(g, t, info) { // more than 166,000 Smilodon bones
  dig(g, t, {}); veil(g, '#000', 0.45); counter(g, t, 166000, 0.2, 1.6, E.W / 2, E.H * 0.42, 170, '+'); if (t > 1.6) text(g, 'SMILODON BONES', E.W / 2, E.H * 0.58, { size: 64, color: '#fff', stroke: 10, strokeColor: INK });
}});
registerShot('i08', { draw(g, t, info) { // from an estimated two to three thousand cats
  creamBoard(g); const n = Math.floor(lerp(0, 60, ease.out(prog(t, 0.2, 1.6)))); for (let i = 0; i < n; i++) { const c = i % 12, r = Math.floor(i / 12); skull(g, E.W * 0.12 + c * 140, E.H * 0.3 + r * 120, 0.42); }
  claim(g, t, '2,000–3,000 CATS', E.W / 2, E.H * 0.1, 0.6, 90); tag(g, t, 'ESTIMATED', E.W * 0.84, E.H * 0.92, 1.4, 40);
}});
// tar trap cross-section
function tarPit(g, t, o = {}) { const SY = E.H * 0.5; g.fillStyle = linGrad(g, 0, 0, 0, SY, ['#c86a5a', '#f6b26a']); g.fillRect(0, 0, E.W, SY);
  g.fillStyle = '#8a6a48'; g.fillRect(0, SY, E.W, E.H); g.beginPath(); g.moveTo(E.W * 0.25, SY); g.quadraticCurveTo(E.W * 0.5, E.H * 1.05, E.W * 0.75, SY); g.closePath(); ink(g, '#16120e', 8);
  g.fillStyle = alpha('#6a7a90', 0.35); g.beginPath(); g.ellipse(E.W * 0.45, SY + 8, 260, 6, 0, 0, Math.PI * 2); g.fill(); if (o.leaves !== false) { g.fillStyle = alpha('#7a6a3a', 0.8); g.fillRect(E.W * 0.25, SY - 6, E.W * 0.5, 8); } return SY; }
registerShot('i09', { draw(g, t, info) { // it worked like a trap
  tarPit(g, t); stamp(g, t, 'A TRAP', E.W / 2, E.H * 0.3, 0.2, 110); tag(g, t, 'STICKY TAR', E.W / 2, E.H * 0.8, 0.4, 56, 0);
}});
registerShot('i10', { draw(g, t, info) { // a horse or a bison got stuck in the tar
  const SY = tarPit(g, t); const sink = 120 * ease.inOut(prog(t, 0.4, info.dur)); g.save(); g.beginPath(); g.rect(0, 0, E.W, SY + 30); g.clip(); bison(g, t, { x: E.W * 0.48, y: SY + 20, s: 1.1, sink }); g.restore();
  sfxWord(g, t, 'STUCK!', E.W * 0.75, E.H * 0.2, 0.8, 100);
}});
registerShot('i11', { draw(g, t, info) { // predators came for a free meal, and they got stuck too
  const SY = tarPit(g, t); g.save(); g.beginPath(); g.rect(0, 0, E.W, SY + 30); g.clip(); bison(g, t, { x: E.W * 0.52, y: SY + 20, s: 1.1, sink: 130 });
  const k = ease.out(prog(t, 0.3, 1.2)), sk = 90 * ease.inOut(prog(t, 1.4, info.dur)); cat(g, t, { x: lerp(-200, E.W * 0.26, k), y: SY + 10 + sk, s: 0.8, pose: k < 1 ? 'pounce' : 'stand' }); g.restore();
  tag(g, t, 'FREE MEAL?', E.W * 0.25, E.H * 0.14, 0.3, 56); danger(g, t, 'STUCK TOO', E.W * 0.75, E.H * 0.14, 1.6, 80);
}});
registerShot('i12', { draw(g, t, info) { // only one human has ever been found in the pits, ~10,000 years ago
  dig(g, t, {}); veil(g, '#000', 0.5); popIn(g, t, 0.3, E.W / 2, E.H * 0.62, g => person(g, 0, 0, 3.4, '#f6ecd6')); claim(g, t, 'ONLY 1 HUMAN', E.W / 2, E.H * 0.12, 0.6, 96); tag(g, t, '~10,000 YEARS AGO', E.W / 2, E.H * 0.78, 1.6, 54, 0);
}});
registerShot('i13', { draw(g, t, info) { // buried there, not trapped
  creamBoard(g); g.beginPath(); g.ellipse(E.W / 2, E.H * 0.8, 420, 130, 0, Math.PI, Math.PI * 2); g.closePath(); ink(g, '#8a6a48', 8); person(g, E.W / 2, E.H * 0.8 - 128, 3.2, '#f6ecd6');
  for (let i = 0; i < 5; i++) { const x = E.W * (0.36 + i * 0.07); circle(g, x, E.H * 0.82, 16, ['#e86a8a', '#e0b04a', '#fff'][i % 3]); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
  claim(g, t, 'BURIED', E.W * 0.3, E.H * 0.16, 0.3, 96); redX(g, t, E.W * 0.74, E.H * 0.16, 60, 1.2); tag(g, t, 'TRAPPED', E.W * 0.74, E.H * 0.16, 1.0, 50);
}});
registerShot('i14', { draw(g, t, info) { // one evening, a squirrel gets stuck at the edge of the lake
  const cam = { z: 1.5, x: -120, y: 80 }; const { GY } = park(g, t, cam, { mood: 'dusk', statue: false }); layer(g, cam, 1, g => squirrel(g, t, { x: E.W * 0.2, y: GY + 150, s: 1.3, stuck: 1 }));
  sfxWord(g, t, 'EEK!', E.W * 0.32, E.H * 0.3, 0.8, 90);
}});
registerShot('i15', { draw(g, t, info) { // and you know exactly what to do
  const cam = { z: 1.5, x: -120, y: 80 }; const { GY } = park(g, t, cam, { mood: 'dusk', statue: false }); layer(g, cam, 1, g => { squirrel(g, t, { x: E.W * 0.2, y: GY + 150, s: 1.3, stuck: 1 }); });
  cat(g, t, { x: E.W * 0.58, y: E.H * 1.02, s: 1.0, b: 1, pose: 'crouch', facing: -1 }); tag(g, t, 'DINNER', E.W * 0.7, E.H * 0.14, 0.6, 60);
}});
registerShot('i16', { draw(g, t, info) { // then your back foot sinks
  const SY = tarPit(g, t, { leaves: false }); g.save(); g.beginPath(); g.rect(0, 0, E.W, SY + 20); g.clip(); g.save(); g.translate(E.W * 0.42, SY + 60 + 30 * ease.inOut(prog(t, 0, 0.6))); g.rotate(-0.3); cat(g, t, { x: 0, y: 30, s: 1.1, b: 1, pose: 'puff' }); g.restore(); g.restore();
  sfxWord(g, t, 'SPLORCH', E.W * 0.36, E.H * 0.7, 0.2, 100);
}});
registerShot('i17', { draw(g, t, info) { // ten minutes of panic later, you're free
  const SY = tarPit(g, t, { leaves: false }); const free = ease.out(prog(t, 2.0, 2.4)); const [sx, sy] = shake(t, 10 * (1 - free), 8);
  g.save(); g.beginPath(); g.rect(0, 0, E.W, SY + 20); g.clip(); g.save(); g.translate(E.W * 0.42 + sx + free * 500, SY + sy - free * 10); g.rotate(-0.3 * (1 - free)); cat(g, t, { x: 0, y: 30 - free * 30, s: 1.1, b: 1, pose: free > 0.5 ? 'run' : 'puff' }); g.restore(); g.restore();
  const k = ease.out(prog(t, 0.1, 0.4)); g.save(); g.translate(E.W * 0.16, E.H * 0.2); g.scale(k, k); circle(g, 0, 0, 110, '#fffaf0'); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); const a = t * 3; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a) * 80, -Math.cos(a) * 80); g.stroke(); g.restore();
  tag(g, t, '10 MINUTES', E.W * 0.16, E.H * 0.38, 0.3, 50); if (free > 0.5) claim(g, t, 'FREE!', E.W * 0.74, E.H * 0.2, 2.1, 110);
}});
registerShot('i18', { draw(g, t, info) { // close call number two
  tarPit(g, t, { leaves: false }); veil(g, '#000', 0.4); callStamp(g, t, 2, 0.1);
}});
registerShot('i19', { draw(g, t, info) { // to be fair, no proof one ever hunted a person
  creamBoard(g); const GY = E.H * 0.86; floor(g, GY); cat(g, t, { x: E.W * 0.2, y: GY, s: 0.85 }); human(g, t, { x: E.W * 0.8, y: GY, s: 1.9, hat: null, look: -1 }); stamp(g, t, 'NO PROOF', E.W / 2, E.H * 0.3, 0.6, 120);
}});
registerShot('i20', { draw(g, t, info) { // they just shared a continent
  const P = mapAm(g, t, { h: 1000 }); const [x, y] = P(0.25, 0.25); popIn(g, t, 0.1, x - 60, y, g => person(g, 0, 0, 1.4)); popIn(g, t, 0.3, x + 80, y + 20, g => cat(g, t, { x: -80, y: 0, s: 0.24 }));
  tag(g, t, 'SHARED A CONTINENT', E.W * 0.76, E.H * 0.14, 0.4, 56);
}});
registerShot('i21', { draw(g, t, info) { // and then only one of them was left
  const P = mapAm(g, t, { h: 1000 }); const [x, y] = P(0.25, 0.25); person(g, x - 60, y, 1.4); const f = 1 - ease.inOut(prog(t, 0.4, 1.6)); g.save(); g.globalAlpha = f; cat(g, t, { x: x + 80 - 80, y: y + 20, s: 0.24 }); g.restore();
  claim(g, t, 'ONLY ONE LEFT', E.W * 0.74, E.H * 0.14, 1.4, 90);
}});
// ---- survival test ----
const dusk = (g, t, cam) => hills(g, t, cam, { mood: 'dusk', dome: false });
registerShot('j01', { draw(g, t, info) { // now flip it around: a jogger in Griffith Park at dusk
  const cam = { x: -t * 60 }; const { GY } = dusk(g, t, cam); human(g, t, { x: lerp(E.W * 0.2, E.W * 0.6, t / info.dur), y: GY + 300, s: 1.4, walk: 2.6, hat: 'hiker', look: 1 });
  claim(g, t, 'FLIP IT AROUND', E.W / 2, E.H * 0.12, 0.2, 96); tag(g, t, 'YOU = THE JOGGER', E.W / 2, E.H * 0.25, 1.6, 50, 0);
}});
registerShot('j02', { draw(g, t, info) { // and the cub is all grown up
  const cam = { z: push(t, info, 0.08) }; const { GY } = dusk(g, t, cam); layer(g, cam, 1, g => { cat(g, t, { x: E.W * 0.38, y: GY + 320, s: 1.15, pose: 'crouch' }); bush(g, t, { x: E.W * 0.12, y: GY + 360, s: 1.6 }); bush(g, t, { x: E.W * 0.86, y: GY + 360, s: 1.4 }); });
  claim(g, t, 'ALL GROWN UP', E.W * 0.72, E.H * 0.14, 0.6, 90);
}});
registerShot('j03', { draw(g, t, info) { // option one: run
  const cam = { x: -t * 400 }; const { GY } = dusk(g, t, cam); human(g, t, { x: E.W * 0.5, y: GY + 300, s: 1.5, walk: 4, hat: 'hiker', look: 1 }); optionCard(g, t, 1, 'RUN', 0.1);
}});
registerShot('j04', { draw(g, t, info) { // every mountain lion guide says don't
  creamBoard(g); const k = ease.out(prog(t, 0.1, 0.4)); g.save(); g.translate(E.W / 2, E.H * 0.52); g.rotate(-0.04); g.scale(k, k); rr(g, -360, -380, 720, 760, 20); g.fillStyle = '#4f7a3a'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  text(g, 'MOUNTAIN LION', 0, -260, { size: 64, color: '#fff' }); text(g, 'SAFETY GUIDE', 0, -180, { size: 52, color: '#ffd23a' }); cat(g, t, { x: -140, y: 120, s: 0.45, sp: 'puma' }); g.restore();
  stamp(g, t, "DON'T RUN", E.W / 2, E.H * 0.78, 0.4, 110);
}});
registerShot('j05', { draw(g, t, info) { // running tells a cat you're prey
  const { GY } = dusk(g, t, {}); human(g, t, { x: E.W * 0.75, y: GY + 300, s: 1.3, walk: 4, hat: 'hiker', look: 1 }); cat(g, t, { ...adultHead(E.W * 0.22, E.H * 0.46, 1.9), pose: 'crouch' });
  stamp(g, t, 'PREY', E.W * 0.75, E.H * 0.24, 0.4, 100);
}});
registerShot('j06', { draw(g, t, info) { // ambush hunter: by the time you see it, it's already too close
  const cam = { z: push(t, info, 0.06) }; const { GY } = dusk(g, t, cam); const k = ease.out(prog(t, 1.6, 2.4));
  layer(g, cam, 1, g => { human(g, t, { x: E.W * 0.74, y: GY + 320, s: 1.3, hat: 'hiker', look: -1 }); cat(g, t, { x: lerp(E.W * 0.12, E.W * 0.42, k), y: GY + 320 - Math.sin(k * Math.PI) * 120, s: 0.9, pose: k > 0 && k < 1 ? 'pounce' : 'crouch' }); bush(g, t, { x: E.W * 0.16, y: GY + 360, s: 2.6, shake: t > 1.4 && t < 1.8 ? 1 : 0 }); });
  tag(g, t, 'AMBUSH HUNTER', E.W * 0.3, E.H * 0.12, 0.3, 56); if (k > 0.5) danger(g, t, 'TOO CLOSE', E.W * 0.7, E.H * 0.14, 2.2, 90);
}});
registerShot('j07', { draw(g, t, info) { // option two: hide in the trees
  const { GY } = hills(g, t, {}, { mood: 'dusk', dome: false }); for (let i = 0; i < 4; i++) tree(g, E.W * (0.15 + i * 0.24), GY + 300, 2.2, '#2e4a2a'); human(g, t, { x: E.W * 0.47, y: GY + 300, s: 1.2, hat: 'hiker', look: -1 }); tree(g, E.W * 0.39, GY + 310, 2.2, '#2e4a2a');
  optionCard(g, t, 2, 'HIDE', 0.1);
}});
registerShot('j08', { draw(g, t, info) { // that's where it hunts
  const { GY } = hills(g, t, {}, { mood: 'dusk', dome: false }); for (let i = 0; i < 4; i++) tree(g, E.W * (0.15 + i * 0.24), GY + 300, 2.2, '#2e4a2a'); human(g, t, { x: E.W * 0.47, y: GY + 300, s: 1.2, hat: 'hiker', look: -1 });
  cat(g, t, { x: lerp(E.W * 0.9, E.W * 0.7, ease.out(prog(t, 0.2, 1.4))), y: GY + 330, s: 0.8, facing: -1, pose: 'walk' }); tree(g, E.W * 0.39, GY + 310, 2.2, '#2e4a2a'); danger(g, t, 'ITS HUNTING GROUND', E.W / 2, E.H * 0.12, 0.4, 76);
}});
registerShot('j09', { draw(g, t, info) { // you'd be hiding in its office
  const { GY } = hills(g, t, {}, { mood: 'dusk', dome: false }); for (let i = 0; i < 4; i++) tree(g, E.W * (0.15 + i * 0.24), GY + 300, 2.2, '#2e4a2a');
  cat(g, t, { x: E.W * 0.74, y: GY + 300, s: 0.75, facing: -1 }); g.beginPath(); g.rect(E.W * 0.22, GY + 120, 420, 180); ink(g, '#8a5a3a', 7); g.beginPath(); g.rect(E.W * 0.24, GY + 40, 340, 80); ink(g, '#f2d27a', 5); text(g, 'THE OFFICE', E.W * 0.24 + 170, GY + 82, { size: 46, color: INK }); claim(g, t, 'ITS OFFICE', E.W / 2, E.H * 0.12, 0.3, 96);
}});
registerShot('j10', { draw(g, t, info) { // option three: climb something
  const { GY } = hills(g, t, {}, { mood: 'dusk', dome: false }); tree(g, E.W * 0.5, GY + 320, 3.2, '#2e4a2a'); human(g, t, { x: E.W * 0.52, y: GY - 160 + Math.sin(t * 6) * 6, s: 0.9, hat: 'hiker', pose: 'point', look: 1 }); optionCard(g, t, 3, 'CLIMB', 0.1);
}});
registerShot('j11', { draw(g, t, info) { // maybe.
  const { GY } = hills(g, t, {}, { mood: 'dusk', dome: false }); tree(g, E.W * 0.5, GY + 320, 3.2, '#2e4a2a'); human(g, t, { x: E.W * 0.52, y: GY - 160, s: 0.9, hat: 'hiker', look: -1 }); cat(g, t, { x: E.W * 0.12, y: GY + 330, s: 0.85, look: -0.5 });
  tag(g, t, 'MAYBE.', E.W * 0.82, E.H * 0.2, 0.2, 70);
}});
registerShot('j12', { draw(g, t, info) { // a cat this heavy probably wasn't a great climber, but nobody knows for sure
  creamBoard(g); const GY = E.H * 0.84; floor(g, GY); cat(g, t, { x: E.W * 0.32, y: GY, s: 1.0 }); g.beginPath(); g.moveTo(E.W * 0.72, E.H * 0.5); g.lineTo(E.W * 0.86, E.H * 0.5); g.lineTo(E.W * 0.9, E.H * 0.8); g.lineTo(E.W * 0.68, E.H * 0.8); g.closePath(); ink(g, '#4a4a52', 8);
  text(g, 'HEAVY', E.W * 0.79, E.H * 0.67, { size: 56, color: '#fff' }); tag(g, t, 'GREAT CLIMBER?', E.W / 2, E.H * 0.12, 0.6, 60, 0); claim(g, t, 'NOBODY KNOWS', E.W / 2, E.H * 0.26, 1.8, 80);
}});
registerShot('j13', { draw(g, t, info) { // "probably" is a terrible thing to bet your life on
  darkCard(g, '#1e3a24'); claim(g, t, '"PROBABLY"', E.W / 2, E.H * 0.4, 0.2, 140); danger(g, t, 'NOT A GOOD BET', E.W / 2, E.H * 0.62, 1.2, 90);
}});
registerShot('j14', { draw(g, t, info) { // option four: do what wildlife officers say
  const { GY } = hills(g, t, {}, { mood: 'day', dome: false }); human(g, t, { x: E.W * 0.5, y: GY + 320, s: 1.6, hat: 'farmer', pose: 'point', look: 1 }); optionCard(g, t, 4, 'ADVICE', 0.1);
}});
registerShot('j15', { draw(g, t, info) { // stand tall, look big, make noise, back away slowly, fight back
  creamBoard(g); human(g, t, { x: E.W * 0.2, y: E.H * 0.9, s: 2.0, hat: 'hiker', pose: 'point', look: 1 });
  ['STAND TALL', 'LOOK BIG', 'MAKE NOISE', 'BACK AWAY SLOWLY', 'FIGHT BACK'].forEach((s, i) => { const at = [0.1, 1.0, 1.9, 2.8, 3.9][i]; if (t < at) return; const y = E.H * (0.16 + i * 0.16);
    text(g, '✓', E.W * 0.42, y, { size: 70, color: '#4f8a3a', stroke: 10, strokeColor: INK }); text(g, s, E.W * 0.66, y, { size: 64, color: INK }); });
}});
registerShot('j16', { draw(g, t, info) { // against a puma, that often works
  const { GY } = hills(g, t, {}, { mood: 'day', dome: false }); human(g, t, { x: E.W * 0.26, y: GY + 320, s: 1.6, hat: 'hiker', pose: 'point', look: 1 }); cat(g, t, { x: E.W * 0.7 + t * 80, y: GY + 320, s: 0.8, sp: 'puma', facing: 1, pose: 'walk' });
  tag(g, t, 'PUMA: OFTEN WORKS', E.W / 2, E.H * 0.12, 0.4, 60, 0);
}});
registerShot('j17', { draw(g, t, info) { // against a cat that pinned deer with its arms: arm-wrestling a fridge
  creamBoard(g); g.beginPath(); g.rect(E.W * 0.25, E.H * 0.72, E.W * 0.5, 40); ink(g, '#8a5a3a', 7); fridge(g, t, E.W * 0.72, E.H * 0.72, 1.1);
  const lean = Math.sin(t * 8) * 0.04 + ease.inOut(prog(t, 1.4, 2.2)) * 0.6; g.save(); g.translate(E.W / 2, E.H * 0.7); g.rotate(-lean); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 70; g.beginPath(); g.moveTo(-300, 0); g.lineTo(0, -180); g.stroke(); g.strokeStyle = '#f7f3ea'; g.lineWidth = 52; g.stroke(); circle(g, 0, -180, 48, '#f7f3ea'); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.restore();
  claim(g, t, 'ARM-WRESTLING A FRIDGE', E.W / 2, E.H * 0.12, 1.6, 80);
}});
registerShot('j18', { draw(g, t, info) { // the honest verdict: in the open, in daylight, in a group
  creamBoard(g); claim(g, t, 'THE HONEST VERDICT', E.W / 2, E.H * 0.1, 0.1, 84);
  popIn(g, t, 0.4, E.W * 0.2, E.H * 0.55, g => { g.beginPath(); g.rect(-180, -60, 360, 160); ink(g, '#c8a86a', 6); g.fillStyle = '#8fb4d8'; g.fillRect(-176, -56, 352, 70); }); tag(g, t, 'OPEN GROUND', E.W * 0.2, E.H * 0.78, 0.6, 46);
  popIn(g, t, 2.2, E.W * 0.5, E.H * 0.52, g => { circle(g, 0, 0, 110, '#ffd23a'); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); }); tag(g, t, 'DAYLIGHT', E.W * 0.5, E.H * 0.78, 2.3, 46);
  popIn(g, t, 3.0, E.W * 0.8, E.H * 0.66, g => { person(g, -70, 0, 1.4); person(g, 70, 0, 1.4); person(g, 0, 20, 1.6); }); tag(g, t, 'IN A GROUP', E.W * 0.8, E.H * 0.78, 3.1, 46);
}});
registerShot('j19', { draw(g, t, info) { // leave the woods alone after dark
  const { GY } = hills(g, t, {}, { mood: 'night', dome: false }); for (let i = 0; i < 5; i++) tree(g, E.W * (0.1 + i * 0.2), GY + 300, 2.4, '#1a2a1a'); veil(g, '#000', 0.35);
  const o = Math.max(0.1, Math.abs(Math.sin(t * 0.8))); [[0.46, 0.6], [0.5, 0.6]].forEach(([u, v]) => { g.save(); g.translate(E.W * u, E.H * v); g.scale(1, o); g.beginPath(); g.ellipse(0, 0, 20, 12, 0, 0, Math.PI * 2); g.fillStyle = '#f2d040'; g.fill(); g.restore(); });
  danger(g, t, 'NOT AFTER DARK', E.W / 2, E.H * 0.14, 0.6, 90);
}});
registerShot('j20', { draw(g, t, info) { // never become the thing it's watching
  darkCard(g, '#2a1a12'); g.save(); g.translate(E.W / 2, E.H / 2); g.beginPath(); g.ellipse(0, 0, 640, 360, 0, 0, Math.PI * 2); g.fillStyle = '#e8b030'; g.fill(); g.lineWidth = 20; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(0, 0, 130 + 20 * Math.sin(t), 330, 0, 0, Math.PI * 2); g.fillStyle = '#140c08'; g.fill(); g.save(); g.globalAlpha = 0.85; human(g, t, { x: 0, y: 140, s: 0.9, walk: 2, hat: 'hiker' }); g.restore(); g.restore();
  tag(g, t, "DON'T BE WHAT IT'S WATCHING", E.W / 2, E.H * 0.92, 0.6, 50, 0);
}});
// ---- the twist ----
registerShot('k01', { draw(g, t, info) { // here's the twist
  darkCard(g, '#1e2a3a'); const k = ease.out(prog(t, 0.1, 0.5)); g.save(); g.translate(E.W / 2, E.H / 2); g.rotate((1 - k) * 3); g.scale(k, k); claim(g, t, 'THE TWIST', 0, 0, 0, 140); g.restore();
}});
registerShot('k02', { draw(g, t, info) { // the real cat in these hills today almost never bothers anyone
  const cam = { z: push(t, info, 0.05) }; const { GY } = hills(g, t, cam, { mood: 'day' }); layer(g, cam, 1, g => cat(g, t, { x: E.W * 0.4, y: GY + 260, s: 0.9, sp: 'puma', pose: 'crouch', look: 0.2 }));
  tag(g, t, 'ALMOST NEVER BOTHERS ANYONE', E.W / 2, E.H * 0.12, 0.4, 56, 0);
}});
registerShot('k03', { draw(g, t, info) { // since 1890, fewer than fifty verified attacks
  creamBoard(g); text(g, '<', E.W * 0.36, E.H * 0.42, { size: 200, color: '#d9553e', stroke: 20, strokeColor: INK }); counter(g, t, 50, 0.3, 1.2, E.W * 0.54, E.H * 0.42, 220, '', '#d9553e');
  claim(g, t, 'VERIFIED ATTACKS', E.W / 2, E.H * 0.66, 1.2, 80); tag(g, t, 'CALIFORNIA, SINCE 1890', E.W / 2, E.H * 0.8, 0.4, 50, 0);
}});
registerShot('k04', { draw(g, t, info) { // in a state of almost forty million
  creamBoard(g); const n = Math.floor(lerp(0, 120, ease.out(prog(t, 0.1, 1.6)))); for (let i = 0; i < n; i++) person(g, E.W * 0.06 + (i % 20) * 92, E.H * 0.38 + Math.floor(i / 20) * 110, 0.9, i % 5 ? '#f7f3ea' : '#f2d27a');
  claim(g, t, '~40 MILLION PEOPLE', E.W / 2, E.H * 0.12, 0.6, 90);
}});
registerShot('k05', { draw(g, t, info) { // deadly ones, only a handful
  creamBoard(g); for (let i = 0; i < 100; i++) person(g, E.W * 0.06 + (i % 20) * 92, E.H * 0.38 + Math.floor(i / 20) * 110, 0.9, alpha('#f7f3ea', 0.5)); claim(g, t, 'DEADLY: A HANDFUL', E.W / 2, E.H * 0.16, 0.2, 90);
}});
registerShot('k06', { draw(g, t, info) { // P-22 lived ten years next to millions and never hurt one
  const cam = { z: push(t, info, 0.05) }; const { GY } = hills(g, t, cam, { mood: 'night' }); layer(g, cam, 1, g => cat(g, t, { x: E.W * 0.3, y: GY + 230, s: 0.8, sp: 'puma', collar: true }));
  tag(g, t, 'P-22', E.W * 0.3, E.H * 0.14, 0.2, 70); claim(g, t, '10 YEARS', E.W * 0.72, E.H * 0.14, 1.0, 90); claim(g, t, '0 PEOPLE HURT', E.W * 0.72, E.H * 0.28, 2.4, 80);
}});
registerShot('k07', { draw(g, t, info) { // he slept through the day, stayed out of sight
  const { GY } = hills(g, t, {}, { mood: 'day' }); cat(g, t, { x: E.W * 0.4, y: GY + 290, s: 0.9, sp: 'puma', pose: 'crouch', collar: true, look: 0.4 }); bush(g, t, { x: E.W * 0.2, y: GY + 330, s: 1.4 }); bush(g, t, { x: E.W * 0.78, y: GY + 330, s: 1.2 });
  text(g, 'Z z z', E.W * 0.6, E.H * 0.4 - (t % 1) * 20, { size: 80, color: '#5b8fb9', stroke: 8, strokeColor: '#fff' }); tag(g, t, 'OUT OF SIGHT', E.W / 2, E.H * 0.12, 0.4, 60, 0);
}});
registerShot('k08', { draw(g, t, info) { // hiding in the crawl space under a house in Los Feliz
  hills(g, t, {}, { mood: 'day', dome: false }); house(g, t, E.W * 0.48, E.H * 0.96, 1.2); g.save(); g.beginPath(); g.rect(E.W * 0.48 - 470, E.H * 0.96 - 96, 940, 96); g.clip(); cat(g, t, { x: E.W * 0.4, y: E.H * 0.96 + 10, s: 0.3, sp: 'puma', pose: 'crouch', collar: true }); g.restore();
  ringAt(g, t, E.W * 0.45, E.H * 0.92, 160, 60, 0.6); tag(g, t, 'LOS FELIZ CRAWL SPACE', E.W / 2, E.H * 0.1, 0.4, 56, 0);
}});
registerShot('k09', { draw(g, t, info) { // while news helicopters circled overhead
  hills(g, t, {}, { mood: 'day', dome: false }); house(g, t, E.W * 0.48, E.H * 0.96, 1.2); heli(g, t, E.W * 0.5 + Math.cos(t) * 500, E.H * 0.16 + Math.sin(t) * 40, 1.0); heli(g, t, E.W * 0.5 - Math.cos(t + 2) * 600, E.H * 0.1, 0.7);
  sfxWord(g, t, 'WHUP WHUP', E.W * 0.78, E.H * 0.36, 0.3, 80);
}});
