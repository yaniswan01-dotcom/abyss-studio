// 459–569 s: who should be scared, freeways + wildlife bridge (close call 3), the tar pits as a time capsule, the callback, CTA.
import { E, registerShot, layer, ease, prog, text, circle, alpha, veil, lerp, rr, shake, glow, linGrad } from '/engine/core.js';
import { cat, deer, mammoth, sloth, INK, ink } from '/project/scenes/cats.js';
import { human, carno, foxTrot, steppe } from '/project/scenes/cast.js';
import { person, beetle } from '/project/scenes/cast2.js';
import { city, bus, park, hills, freeway, dig, skull, glassCase, wildlifeBridge, tree, phone } from '/project/scenes/la.js';
import { claim, danger, tag, sfxWord, redX, creamBoard } from '/project/scenes/shots/00_labels.js';
import { push, adultHead, cubHead, zoomAt, ringAt, arrow, counter, darkCard, stamp, popIn, callStamp } from '/project/scenes/kit.js';
const floor = (g, GY) => { g.fillStyle = alpha(INK, 0.6); g.fillRect(0, GY, E.W, 5); };

registerShot('l01', { draw(g, t, info) { // so who should be scared of whom?
  creamBoard(g); const GY = E.H * 0.86; floor(g, GY); human(g, t, { x: E.W * 0.2, y: GY, s: 1.9, hat: null, look: 1 }); cat(g, t, { x: E.W * 0.6, y: GY, s: 0.85, facing: -1 });
  arrow(g, t, E.W * 0.32, E.H * 0.4, E.W * 0.5, E.H * 0.4, 0.3); arrow(g, t, E.W * 0.5, E.H * 0.5, E.W * 0.32, E.H * 0.5, 0.6, '#5b8fb9'); claim(g, t, 'WHO SHOULD BE SCARED?', E.W / 2, E.H * 0.12, 0.2, 84);
}});
registerShot('l02', { draw(g, t, info) { // vanished ~10,000 years ago, with mammoths, giant ground sloths and American lions
  creamBoard(g); const GY = E.H * 0.82; floor(g, GY); const S = '#3a2a22';
  const fig = [[0.16, 0.4, g => cat(g, t, { x: 0, y: 0, s: 0.55, sil: S })], [0.4, 2.3, g => mammoth(g, t, { x: 0, y: 0, s: 0.75, sil: S })], [0.62, 3.3, g => sloth(g, t, { x: 0, y: 0, s: 0.6 })], [0.84, 4.4, g => cat(g, t, { x: -100, y: 0, s: 0.55, sp: 'lion', sil: S })]];
  fig.forEach(([u, at, fn]) => { const k = ease.out(prog(t, at, at + 0.3)), f = 1 - 0.75 * ease.inOut(prog(t, 5.0, info.dur)); if (k > 0) { g.save(); g.globalAlpha = k * f; g.translate(E.W * u, GY); fn(g); g.restore(); } });
  claim(g, t, '~10,000 YEARS AGO', E.W / 2, E.H * 0.12, 0.3, 84); ['SMILODON', 'MAMMOTHS', 'GROUND SLOTHS', 'AMERICAN LIONS'].forEach((n, i) => tag(g, t, n, E.W * [0.16, 0.4, 0.62, 0.84][i], E.H * 0.92, fig[i][1] + 0.1, 34, 0));
}});
registerShot('l03', { draw(g, t, info) { // a warming climate?
  creamBoard(g); const k = ease.inOut(prog(t, 0.1, 0.9)); g.save(); g.translate(E.W * 0.4, E.H * 0.55); rr(g, -40, -300, 80, 520, 40); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); circle(g, 0, 240, 80, '#d9553e'); g.stroke(); g.fillStyle = '#d9553e'; g.fillRect(-22, 200 - 420 * (0.3 + 0.5 * k), 44, 420 * (0.3 + 0.5 * k)); g.restore();
  circle(g, E.W * 0.66, E.H * 0.4, 130, '#ffd23a'); glow(g, E.W * 0.66, E.H * 0.4, 260, '#ffb040', 0.6); claim(g, t, 'WARMING CLIMATE?', E.W / 2, E.H * 0.1, 0.1, 90);
}});
registerShot('l04', { draw(g, t, info) { // human hunters taking its prey?
  const { GY } = hills(g, t, {}, { mood: 'dusk', dome: false }); mammoth(g, t, { x: E.W * 0.7, y: GY + 300, s: 1.0 });
  [0.2, 0.32].forEach((u, i) => { human(g, t, { x: E.W * u, y: GY + 300, s: 1.2, hat: null, pose: 'point', look: 1 }); g.save(); g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(E.W * u + 20, GY + 60); g.lineTo(E.W * u + 160, GY - 20); g.stroke(); g.restore(); });
  claim(g, t, 'HUMAN HUNTERS?', E.W / 2, E.H * 0.12, 0.1, 90);
}});
registerShot('l05', { draw(g, t, info) { // probably some of both, and scientists still argue about it
  creamBoard(g); popIn(g, t, 0.2, E.W * 0.3, E.H * 0.45, g => { circle(g, 0, 0, 140, '#ffd23a'); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); });
  text(g, '+', E.W / 2, E.H * 0.45, { size: 180, color: INK }); popIn(g, t, 0.5, E.W * 0.7, E.H * 0.62, g => human(g, t, { x: 0, y: 0, s: 1.5, hat: null, pose: 'point', look: -1 }));
  claim(g, t, 'SOME OF BOTH?', E.W / 2, E.H * 0.12, 0.3, 90); stamp(g, t, 'STILL DEBATED', E.W / 2, E.H * 0.84, 1.6, 80);
}});
registerShot('l06', { draw(g, t, info) { // the big cats that are left are boxed in
  g.fillStyle = '#d8c8a0'; g.fillRect(0, 0, E.W, E.H); g.beginPath(); g.ellipse(E.W / 2, E.H / 2, 380, 240, 0, 0, Math.PI * 2); ink(g, '#7aa05a', 6);
  const k = ease.inOut(prog(t, 0.2, 1.6)); g.save(); g.lineCap = 'round'; [[0, 0.18, 1, 0.22], [0, 0.82, 1, 0.78], [0.22, 0, 0.18, 1], [0.8, 0, 0.84, 1]].forEach(([a, b, c, d], i) => { const kk = Math.min(1, Math.max(0, k * 4 - i)); g.strokeStyle = INK; g.lineWidth = 70; g.beginPath(); g.moveTo(a * E.W, b * E.H); g.lineTo(lerp(a, c, kk) * E.W, lerp(b, d, kk) * E.H); g.stroke(); g.strokeStyle = '#5a5a62'; g.lineWidth = 56; g.stroke(); g.strokeStyle = '#e8d070'; g.lineWidth = 4; g.setLineDash([30, 30]); g.stroke(); g.setLineDash([]); }); g.restore();
  cat(g, t, { x: E.W * 0.45, y: E.H * 0.62, s: 0.45, sp: 'puma', pose: 'walk' }); claim(g, t, 'BOXED IN', E.W / 2, E.H * 0.1, 1.2, 100);
}});
registerShot('l07', { draw(g, t, info) { // trapped by freeways, and many die trying to cross them
  const { top } = freeway(g, t, { lanes: 8 }); cat(g, t, { x: E.W * 0.12, y: top + 40, s: 0.4, sp: 'puma', sil: '#1a1420' }); veil(g, '#400000', 0.2); danger(g, t, 'MANY DIE CROSSING', E.W / 2, E.H * 0.14, 0.6, 90);
}});
registerShot('l08', { draw(g, t, info) { // P-22 himself was badly hurt, probably by a car, in his final weeks in 2022
  darkCard(g, '#1e1a24'); const k = ease.out(prog(t, 0.2, 0.7)); g.save(); g.globalAlpha = k; rr(g, E.W * 0.3, E.H * 0.12, E.W * 0.4, E.H * 0.62, 12); g.fillStyle = '#c8a050'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.rect(E.W * 0.32, E.H * 0.15, E.W * 0.36, E.H * 0.56); g.clip(); g.fillStyle = '#e8d8b8'; g.fillRect(0, 0, E.W, E.H); cat(g, t, { ...adultHead(E.W * 0.46, E.H * 0.4, 1.6), sp: 'puma', collar: true }); g.restore();
  const fl = 1 + 0.1 * Math.sin(t * 9); g.fillStyle = '#f2ead8'; g.fillRect(E.W * 0.76, E.H * 0.6, 60, 170); g.beginPath(); g.ellipse(E.W * 0.76 + 30, E.H * 0.58, 16 * fl, 34 * fl, 0, 0, Math.PI * 2); g.fillStyle = '#ffb040'; g.fill(); glow(g, E.W * 0.76 + 30, E.H * 0.58, 140, '#ffb040', 0.6);
  text(g, 'P-22 · 2022', E.W / 2, E.H * 0.86, { size: 80, color: '#f6ecd6' });
}});
registerShot('l09', { draw(g, t, info) { // that same year, work began on a wildlife bridge over the 101 freeway
  wildlifeBridge(g, t); cat(g, t, { x: E.W * (0.32 + 0.3 * prog(t, 0.5, info.dur)), y: E.H * 0.46 - 40, s: 0.18, sp: 'puma', pose: 'walk' });
  claim(g, t, 'WILDLIFE BRIDGE', E.W / 2, E.H * 0.1, 0.4, 96); tag(g, t, 'OVER THE 101', E.W * 0.2, E.H * 0.24, 1.4, 50); tag(g, t, 'WORK BEGAN 2022', E.W * 0.8, E.H * 0.24, 2.2, 50); tag(g, t, 'ONE OF THE BIGGEST', E.W / 2, E.H * 0.92, 3.6, 50, 0);
}});
registerShot('l10', { draw(g, t, info) { // back in your story, you try the freeway once
  const { top } = freeway(g, t, { lanes: 8 }); cat(g, t, { x: E.W * 0.08, y: E.H + 10, s: 0.9, b: 1, look: -0.1 }); tag(g, t, 'BACK TO YOU', E.W * 0.74, E.H * 0.14, 0.3, 60);
}});
registerShot('l11', { draw(g, t, info) { // eight lanes, headlights, horns
  const { top, h } = freeway(g, t, { lanes: 8 }); const k = prog(t, 0, info.dur), ln = 8 - k * 8;
  cat(g, t, { x: E.W * 0.45 + Math.sin(t * 6) * 40, y: top + ln * h + 20, s: 0.35 + 0.2 * (ln / 8), b: 1, pose: 'run' });
  sfxWord(g, t, 'HONK!', E.W * 0.2, E.H * 0.3, 0.6, 90); sfxWord(g, t, 'HONK!', E.W * 0.78, E.H * 0.5, 1.2, 80, 0.1); claim(g, t, '8 LANES', E.W / 2, E.H * 0.1, 0.1, 90);
}});
registerShot('l12', { draw(g, t, info) { // you make it. barely.
  const { GY } = hills(g, t, {}, { mood: 'night', dome: false }); cat(g, t, { x: E.W * 0.4, y: GY + 320, s: 1.0, b: 1, pose: 'crouch' }); claim(g, t, 'YOU MAKE IT', E.W / 2, E.H * 0.14, 0.1, 96); if (t > 0.9) danger(g, t, 'BARELY.', E.W / 2, E.H * 0.28, 0.9, 90);
}});
registerShot('l13', { draw(g, t, info) { // close call number three
  freeway(g, t, { lanes: 8 }); veil(g, '#000', 0.45); callStamp(g, t, 3, 0.1);
}});
registerShot('l14', { draw(g, t, info) { // the Carnotaurus had it easy; it only had to deal with a fox
  const cam = {}; const { GY } = steppe(g, t, cam, { GY: E.H * 0.62 }); carno(g, t, { x: E.W * 0.36, y: GY + 380, s: 0.62 }); foxTrot(g, t, { x: E.W * 0.82, y: GY + 380, s: 1.0, facing: -1 });
  tag(g, t, 'THE CARNOTAURUS HAD IT EASY', E.W / 2, E.H * 0.1, 0.3, 54, 0); tag(g, t, 'JUST A FOX', E.W * 0.82, E.H * 0.42, 2.6, 50);
}});
// ---- wonder ----
registerShot('m01', { draw(g, t, info) { // and yet the tar pits are why we understand any of this
  g.save(); zoomAt(g, push(t, info, 0.06)); dig(g, t, {}); g.restore(); claim(g, t, 'WHY WE KNOW ANY OF THIS', E.W / 2, E.H * 0.12, 0.4, 84);
}});
registerShot('m02', { draw(g, t, info) { // millions of fossils, from mammoths to beetles to tiny seeds
  creamBoard(g); claim(g, t, 'MILLIONS OF FOSSILS', E.W / 2, E.H * 0.12, 0.1, 96);
  popIn(g, t, 0.6, E.W * 0.22, E.H * 0.76, g => mammoth(g, t, { x: 0, y: 0, s: 0.9 })); tag(g, t, 'MAMMOTHS', E.W * 0.22, E.H * 0.88, 0.7, 44, 0);
  popIn(g, t, 1.8, E.W * 0.52, E.H * 0.6, g => beetle(g, t, { x: 0, y: 0, s: 3 })); tag(g, t, 'BEETLES', E.W * 0.52, E.H * 0.88, 1.9, 44, 0);
  popIn(g, t, 3.0, E.W * 0.8, E.H * 0.6, g => { [[-40, 0], [30, -20], [10, 40]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 22, 32, 0.4, 0, Math.PI * 2); ink(g, '#a88a4a', 5); }); }); tag(g, t, 'TINY SEEDS', E.W * 0.8, E.H * 0.88, 3.1, 44, 0);
}});
registerShot('m03', { draw(g, t, info) { // a whole ecosystem changed as the climate warmed and the giants disappeared
  const k = ease.inOut(prog(t, 0.4, 3.4)); g.fillStyle = linGrad(g, 0, 0, E.W, 0, ['#c8dcef', '#f6d29a']); g.fillRect(0, 0, E.W, E.H); g.fillStyle = '#9a8a6a'; g.fillRect(0, E.H * 0.78, E.W, E.H);
  const S = '#3a2a22'; g.save(); g.globalAlpha = 1 - 0.85 * k; mammoth(g, t, { x: E.W * 0.18, y: E.H * 0.78, s: 0.6, sil: S }); cat(g, t, { x: E.W * 0.3, y: E.H * 0.78, s: 0.4, sil: S }); sloth(g, t, { x: E.W * 0.42, y: E.H * 0.78, s: 0.45 }); g.restore();
  g.save(); g.globalAlpha = k; deer(g, t, { x: E.W * 0.66, y: E.H * 0.78, s: 0.6, sil: S }); cat(g, t, { x: E.W * 0.8, y: E.H * 0.78, s: 0.35, sp: 'puma', sil: S }); g.restore();
  arrow(g, t, E.W * 0.3, E.H * 0.3, E.W * 0.7, E.H * 0.3, 0.3, INK, 12); tag(g, t, 'ICE AGE', E.W * 0.2, E.H * 0.18, 0.2, 50); tag(g, t, 'TODAY', E.W * 0.8, E.H * 0.18, 1.0, 50);
}});
registerShot('m04', { draw(g, t, info) { // scientists are still digging there today, next to the museum, in the middle of the city
  const cam = { z: push(t, info, 0.04) }; const { GY } = park(g, t, cam, { lake: false, museumX: E.W * 0.55 });
  layer(g, cam, 1, g => { g.beginPath(); g.rect(E.W * 0.08, GY + 140, E.W * 0.5, 300); ink(g, '#2a221c', 8); for (let i = 0; i < 6; i++) { g.save(); g.translate(E.W * 0.12 + i * 150, GY + 230 + (i % 2) * 90); g.beginPath(); g.roundRect(-40, -8, 80, 16, 8); ink(g, '#8a6a3a', 3); g.restore(); }
    human(g, t, { x: E.W * 0.22, y: GY + 300, s: 0.9, hat: 'farmer', pose: 'hammer', look: 1 }); human(g, t, { x: E.W * 0.46, y: GY + 300, s: 0.9, hat: 'hiker', pose: 'point', look: -1 }); });
  tag(g, t, 'STILL DIGGING', E.W * 0.3, E.H * 0.12, 0.4, 56); tag(g, t, 'NEXT TO THE MUSEUM', E.W * 0.72, E.H * 0.12, 1.6, 50);
}});
registerShot('m05', { draw(g, t, info) { // a time capsule nobody meant to bury, sitting beside a bus stop
  g.fillStyle = '#9ccbe0'; g.fillRect(0, 0, E.W, E.H * 0.42); g.fillStyle = '#4a4a52'; g.fillRect(0, E.H * 0.4, E.W, 40); g.fillStyle = '#8a6a48'; g.fillRect(0, E.H * 0.44, E.W, E.H);
  g.beginPath(); g.rect(E.W * 0.6, E.H * 0.18, 300, 200); ink(g, alpha('#cfe6f2', 0.6), 6); g.fillStyle = INK; g.fillRect(E.W * 0.6 + 140, E.H * 0.08, 12, 120); circle(g, E.W * 0.6 + 146, E.H * 0.08, 34, '#5b8fb9'); text(g, 'BUS', E.W * 0.6 + 146, E.H * 0.08, { size: 26, color: '#fff' });
  rr(g, E.W * 0.2, E.H * 0.58, E.W * 0.5, E.H * 0.3, 80); g.fillStyle = alpha('#16120e', 0.9); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); skull(g, E.W * 0.36, E.H * 0.76, 0.7, '#c8a06a'); mammoth(g, t, { x: E.W * 0.56, y: E.H * 0.84, s: 0.32, sil: '#c8a06a' });
  claim(g, t, 'TIME CAPSULE', E.W * 0.3, E.H * 0.16, 0.4, 96);
}});
// ---- closing callback ----
registerShot('n01', { draw(g, t, info) { // four in the afternoon on Wilshire Boulevard again
  const cam = { z: push(t, info, 0.06) }; city(g, t, cam, {}); const k = ease.out(prog(t, 0.2, 0.5)); g.save(); g.translate(E.W * 0.5, E.H * 0.36); g.scale(k, k); rr(g, -260, -90, 520, 180, 24); g.fillStyle = '#1e1410'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffd23a'; g.stroke(); text(g, '4:00 PM', 0, 6, { size: 120, color: '#ffd23a' }); g.restore();
  tag(g, t, 'AGAIN', E.W * 0.7, E.H * 0.24, 1.2, 50);
}});
registerShot('n02', { draw(g, t, info) { // buses hiss
  const { GY } = city(g, t, { z: 1.05 }, {}); bus(g, lerp(-700, E.W * 0.3, ease.out(prog(t, 0, 0.9))), GY + 340, 1.3, '#e0b04a', t);
}});
registerShot('n03', { draw(g, t, info) { // the jogger loops the park; tourists pose with the mammoth
  const cam = { z: 1.1 }; const { GY } = park(g, t, cam, {}); layer(g, cam, 1, g => { human(g, t, { x: lerp(E.W * 0.1, E.W * 0.5, t / info.dur), y: GY + 360, s: 1.0, walk: 2.4, hat: 'hiker', look: 1 }); human(g, t, { x: E.W * 0.82, y: GY + 300, s: 0.9, pose: 'point', hat: null, look: -1 }); phone(g, E.W * 0.78, GY + 130, 0.35, 0.2); });
  if (t > 1.6 && t % 1.2 < 0.12) veil(g, '#fff', 0.4);
}});
registerShot('n04', { draw(g, t, info) { // everyone still believes they're bones behind glass
  darkCard(g, '#2a2230'); g.save(); zoomAt(g, push(t, info, 0.06)); glassCase(g, t, E.W / 2, E.H * 0.82, 1.2); g.restore(); tag(g, t, 'JUST BONES BEHIND GLASS?', E.W / 2, E.H * 0.1, 1.0, 54, 0);
}});
registerShot('n05', { draw(g, t, info) { // up in the hills, in the long shadows of Griffith Park
  const cam = { x: -t * 30 }; const { GY } = hills(g, t, cam, { mood: 'dusk' }); layer(g, cam, 0.35, g => cat(g, t, { x: E.W * 0.4, y: GY - 130, s: 0.4, sil: '#2a1a20', fangs: 'double', grow: 0.85 }));
  layer(g, cam, 1, g => deer(g, t, { x: E.W * 0.82, y: GY + 200, s: 0.7, graze: 0.1 })); tag(g, t, 'GRIFFITH PARK', E.W / 2, E.H * 0.12, 0.6, 56, 0);
}});
registerShot('n06', { draw(g, t, info) { // something heavy with a stubby tail is watching a deer
  const cam = { z: push(t, info, 0.06) }; const { GY } = hills(g, t, cam, { mood: 'dusk', dome: false }); layer(g, cam, 1, g => { cat(g, t, { x: E.W * 0.2, y: GY + 330, s: 0.95, pose: 'crouch', fangs: 'double', grow: 0.85 }); deer(g, t, { x: E.W * 0.86, y: GY + 250, s: 0.8, graze: 0.1, facing: -1 }); });
}});
registerShot('n07', { draw(g, t, info) { // it has four fangs right now
  creamBoard(g); cat(g, t, { ...adultHead(E.W * 0.38, E.H * 0.36, 2.6), fangs: 'double', grow: 0.85 }); text(g, '4', E.W * 0.8, E.H * 0.6, { size: 260, color: '#ffd23a', stroke: 30, strokeColor: INK });
}});
registerShot('n08', { draw(g, t, info) { // two of them are about to fall out
  creamBoard(g); const s = 2.6, hx = E.W * 0.38, hy = E.H * 0.36, w = Math.sin(t * 20) * 3; cat(g, t, { ...adultHead(hx + w, hy, s), fangs: 'double', grow: 0.85 }); ringAt(g, t, hx + 124 * s, hy + 18 * s, 60, 70, 0.3); sfxWord(g, t, 'WOBBLE', E.W * 0.78, E.H * 0.24, 0.5, 80);
}});
registerShot('n09', { draw(g, t, info) { // give it a year
  creamBoard(g); const k = ease.out(prog(t, 0.1, 0.4)); g.save(); g.translate(E.W / 2, E.H / 2); g.scale(k, k); rr(g, -260, -280, 520, 560, 24); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); rr(g, -260, -280, 520, 130, 24); g.fillStyle = '#d9553e'; g.fill(); g.stroke();
  text(g, '+1 YEAR', 0, 50, { size: 110, color: INK }); g.restore();
}});
registerShot('n10', { draw(g, t, info) { // it'll be down to two. and they'll be very, very big
  darkCard(g, '#1a1424'); const z = lerp(1, 1.12, ease.inOut(prog(t, 1.0, info.dur))); g.save(); zoomAt(g, z); cat(g, t, adultHead(E.W * 0.4, E.H * 0.3, 3.0)); g.restore();
  if (t > 1.2) { const [sx, sy] = shake(t, 6 * (1 - prog(t, 1.2, 1.8)), 9); g.save(); g.translate(sx, sy); claim(g, t, 'VERY, VERY BIG.', E.W * 0.74, E.H * 0.82, 1.2, 96); g.restore(); }
}});
// ---- CTA ----
registerShot('z1', { draw(g, t, info) { // would you rather find a Smilodon or a Carnotaurus in your backyard?
  creamBoard(g); const box = (x, lab, at, col, fn) => { const k = ease.out(prog(t, at, at + 0.3)); if (k <= 0) return; g.save(); g.translate(x, E.H * 0.5); g.scale(k, k); rr(g, -360, -280, 720, 560, 26); g.fillStyle = col; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
    g.save(); g.beginPath(); g.rect(-350, -270, 700, 420); g.clip(); fn(g); g.restore(); text(g, lab, 0, 210, { size: 70, color: '#fff', stroke: 14, strokeColor: INK }); g.restore(); };
  box(E.W * 0.26, 'SMILODON', 0.3, '#d9553e', g => cat(g, t, { x: -60, y: 140, s: 0.6 })); box(E.W * 0.74, 'CARNOTAURUS', 1.0, '#4f7a3a', g => carno(g, t, { x: -140, y: 150, s: 0.36 }));
  text(g, 'OR', E.W / 2, E.H * 0.5, { size: 80, color: INK }); claim(g, t, 'IN YOUR BACKYARD?', E.W / 2, E.H * 0.1, 0.6, 80); tag(g, t, 'TELL ME IN THE COMMENTS', E.W / 2, E.H * 0.92, 4.0, 52, 0);
}});
registerShot('z2', { draw(g, t, info) { // vote: Megalodon, woolly mammoth or Titanoboa
  creamBoard(g); claim(g, t, "WHO'S BORN NEXT?", E.W / 2, E.H * 0.12, 0.1, 90); const S = '#3a2a22';
  const shapes = [
    g => { g.fillStyle = S; g.beginPath(); g.moveTo(-220, 0); g.quadraticCurveTo(-40, -110, 180, -20); g.lineTo(230, 0); g.quadraticCurveTo(0, 90, -220, 20); g.fill(); g.beginPath(); g.moveTo(-30, -60); g.lineTo(10, -150); g.lineTo(50, -60); g.fill(); g.beginPath(); g.moveTo(-210, 10); g.lineTo(-290, -70); g.lineTo(-270, 10); g.lineTo(-290, 80); g.closePath(); g.fill(); circle(g, 160, -20, 8, '#fff'); },
    g => mammoth(g, t, { x: -40, y: 150, s: 0.7, sil: S }),
    g => { g.strokeStyle = S; g.lineWidth = 46; g.lineCap = 'round'; g.beginPath(); g.moveTo(-220, 60); g.bezierCurveTo(-120, -120, -20, 160, 80, 0); g.bezierCurveTo(140, -90, 200, -40, 220, -60); g.stroke(); g.fillStyle = S; g.beginPath(); g.ellipse(230, -64, 44, 28, -0.3, 0, Math.PI * 2); g.fill(); }];
  ['MEGALODON', 'WOOLLY MAMMOTH', 'TITANOBOA'].forEach((n, i) => { const at = [1.0, 1.8, 2.6][i], k = ease.out(prog(t, at, at + 0.3)); if (k <= 0) return; const x = E.W * (0.2 + i * 0.3);
    g.save(); g.translate(x, E.H * 0.52); g.scale(k, k); rr(g, -260, -230, 520, 460, 24); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.save(); g.beginPath(); g.rect(-250, -220, 500, 440); g.clip(); shapes[i](g); g.restore(); g.restore(); tag(g, t, n, x, E.H * 0.86, at + 0.1, 36, 0); });
  tag(g, t, 'VOTE BELOW', E.W / 2, E.H * 0.96, 3.4, 40, 0);
}});
registerShot('z3', { draw(g, t, info) { // and subscribe, so you're here when it arrives
  creamBoard(g); cat(g, t, { x: E.W * 0.36, y: E.H * 0.68, s: 0.9, b: 1 }); const k = ease.out(prog(t, 0.2, 0.5)); g.save(); g.translate(E.W / 2, E.H * 0.84); g.scale(k, k); rr(g, -260, -60, 520, 120, 60); g.fillStyle = '#e0302a'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); text(g, 'SUBSCRIBE', 0, 4, { size: 64, color: '#fff' }); g.restore();
  claim(g, t, 'THE NEXT ONE ARRIVES SOON', E.W / 2, E.H * 0.12, 0.6, 72);
}});
