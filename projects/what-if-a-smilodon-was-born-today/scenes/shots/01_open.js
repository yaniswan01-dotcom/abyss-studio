// 0–53 s: question hook on Wilshire, the park, bones behind glass, the cub under the hedge, title.
import { E, registerShot, layer, ease, prog, text, circle, alpha, veil, glow, lerp, rr } from '/engine/core.js';
import { cat, INK } from '/project/scenes/cats.js';
import { human } from '/project/scenes/cast.js';
import { city, bus, park, hedge, glassCase, phone, sedan } from '/project/scenes/la.js';
import { claim, danger, tag, sfxWord, redX, creamBoard } from '/project/scenes/shots/00_labels.js';
import { push, cubHead, zoomAt, ringAt, arrow, counter, darkCard, stamp } from '/project/scenes/kit.js';

registerShot('a01', { draw(g, t, info) { // what would you do if a sabre-toothed cat walked out of a hedge on Wilshire?
  const cam = { z: push(t, info, 0.06) }; const { GY } = city(g, t, cam, {});
  layer(g, cam, 1, g => { const k = ease.out(prog(t, 2.0, 3.8)); if (k > 0) cat(g, t, { x: lerp(E.W * 0.5, E.W * 0.7, k), y: GY + 60 + 40 * k, s: 0.62, pose: 'walk', sil: '#2a1a12' });
    hedge(g, t, E.W * 0.6, GY + 40, 640, 230, t > 1.4 && t < 2.2 ? 1 : 0); if (k > 0.6) cat(g, t, { x: lerp(E.W * 0.5, E.W * 0.7, k), y: GY + 60 + 40 * k, s: 0.62, pose: 'walk', sil: '#2a1a12' });
    sedan(g, ((t * 420) % (E.W + 600)) - 400, GY + 330, 1, '#d9553e'); });
  claim(g, t, 'WHAT WOULD YOU DO?', E.W / 2, E.H * 0.12, 0.4, 92);
}});
registerShot('a02', { draw(g, t, info) { // would you run?
  const cam = { x: -t * 260 }; const { GY } = city(g, t, cam, {}); human(g, t, { x: E.W * 0.45, y: GY + 300, s: 1.6, walk: 3, hat: null, look: -1 });
  danger(g, t, 'RUN?', E.W * 0.72, E.H * 0.2, 0.1, 120);
}});
registerShot('a03', { draw(g, t, info) { // would you film it?
  const { GY } = city(g, t, { z: 1.1 }, {}); phone(g, E.W * 0.5, E.H * 0.55, 3.2, -0.05);
  g.save(); g.beginPath(); g.rect(E.W * 0.5 - 100, E.H * 0.55 - 215, 200, 410); g.clip(); cat(g, t, { x: E.W * 0.44, y: E.H * 0.7, s: 0.32, sil: '#2a1a12' }); g.restore();
  circle(g, E.W * 0.5 + 70, E.H * 0.55 - 190, 10, t % 0.8 < 0.4 ? '#e0302a' : '#7a2a2a'); claim(g, t, 'FILM IT?', E.W * 0.78, E.H * 0.2, 0.1, 110);
}});
registerShot('a04', { draw(g, t, info) { // would anyone even believe you?
  creamBoard(g); human(g, t, { x: E.W * 0.3, y: E.H * 0.9, s: 1.8, pose: 'point', hat: null, look: 1 });
  [[0.62, 1], [0.78, -1]].forEach(([u, l], i) => { human(g, t, { x: E.W * u, y: E.H * 0.9, s: 1.5, hat: null, look: -1 }); sfxWord(g, t, 'HA!', E.W * u, E.H * 0.25, 0.3 + i * 0.3, 80); });
  tag(g, t, 'NOBODY BELIEVES YOU', E.W / 2, E.H * 0.08, 0.6, 50, 0);
}});
registerShot('a05', { draw(g, t, info) { // four in the afternoon, Los Angeles
  const cam = { z: push(t, info, 0.08), x: -t * 12 }; city(g, t, cam, {});
  const k = ease.out(prog(t, 0.2, 0.5)); g.save(); g.translate(E.W * 0.5, E.H * 0.36); g.scale(k, k); rr(g, -260, -90, 520, 180, 24); g.fillStyle = '#1e1410'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffd23a'; g.stroke(); text(g, '4:00 PM', 0, 6, { size: 120, color: '#ffd23a' }); g.restore();
  claim(g, t, 'LOS ANGELES', E.W / 2, E.H * 0.12, 0.9, 96);
}});
registerShot('a06', { draw(g, t, info) { // buses hiss at the lights
  const { GY } = city(g, t, { z: 1.05 }, {}); const bx = lerp(-700, E.W * 0.3, ease.out(prog(t, 0, 0.9)));
  bus(g, bx, GY + 340, 1.3, '#e0b04a', t); if (t > 0.9) { for (let i = 0; i < 5; i++) { const ph = (t * 1.5 + i * 0.2) % 1; circle(g, bx + 40 - ph * 80, GY + 300 - ph * 60, 20 + ph * 40, alpha('#ffffff', 0.6 * (1 - ph))); } }
  sfxWord(g, t, 'PSSSHH!', E.W * 0.72, E.H * 0.24, 0.9, 110);
}});
registerShot('a07', { draw(g, t, info) { // jogger loops the little park beside the art museum
  const cam = { z: push(t, info, 0.04) }; const { GY } = park(g, t, cam, {});
  layer(g, cam, 1, g => human(g, t, { x: lerp(E.W * 0.1, E.W * 0.8, t / info.dur), y: GY + 320, s: 1.1, walk: 2.4, hat: 'hiker', look: 1 }));
  tag(g, t, 'ART MUSEUM', E.W * 0.8, E.H * 0.16, 1.2);
}});
registerShot('a08', { draw(g, t, info) { // tourists take selfies with a statue of a mammoth
  const cam = { z: 1.25 + 0.04 * t / info.dur, x: -260, y: 60 }; const { GY } = park(g, t, cam, {});
  layer(g, cam, 1, g => { [[0.2, 1], [0.3, -1]].forEach(([u, l], i) => { human(g, t, { x: E.W * u, y: GY + 380, s: 1, pose: 'point', hat: i ? 'farmer' : null, look: l }); phone(g, E.W * u + 60 * l, GY + 180, 0.4, 0.2); }); });
  if (t % 1.2 < 0.12) veil(g, '#ffffff', 0.5); claim(g, t, 'SELFIE!', E.W * 0.7, E.H * 0.14, 0.4, 96);
}});
registerShot('a09', { draw(g, t, info) { // why would anyone here be nervous?
  const cam = { z: push(t, info, 0.06) }; const { GY } = park(g, t, cam, {});
  layer(g, cam, 1, g => { human(g, t, { x: E.W * 0.36, y: GY + 430, s: 1.6, hat: 'hiker', look: 1 }); });
  claim(g, t, 'NERVOUS? WHY?', E.W * 0.66, E.H * 0.22, 0.3, 90);
}});
registerShot('a10', { draw(g, t, info) { // bones behind glass
  darkCard(g, '#2a2230'); g.fillStyle = alpha('#fff2c8', 0.12); g.beginPath(); g.moveTo(E.W * 0.4, 0); g.lineTo(E.W * 0.6, 0); g.lineTo(E.W * 0.8, E.H); g.lineTo(E.W * 0.2, E.H); g.fill();
  g.save(); zoomAt(g, push(t, info, 0.08)); glassCase(g, t, E.W / 2, E.H * 0.82, 1.2); g.restore();
  tag(g, t, 'BONES BEHIND GLASS', E.W / 2, E.H * 0.1, 0.8, 54, 0);
}});
registerShot('a11', { draw(g, t, info) { // gone for about ten thousand years
  darkCard(g, '#2a2230'); glassCase(g, t, E.W * 0.5, E.H * 0.95, 0.6); counter(g, t, 10000, 0.2, 1.2, E.W / 2, E.H * 0.3, 150, '', '#ffd23a');
  if (t > 1.2) text(g, 'YEARS GONE', E.W / 2, E.H * 0.44, { size: 60, color: '#fff', stroke: 10, strokeColor: INK });
}});
registerShot('a12', { draw(g, t, info) { // haven't they?
  const z = lerp(1, 1.6, ease.inOut(prog(t, 0, info.dur))); const cam = { z }; const { GY } = park(g, t, { z }, { lake: false });
  layer(g, cam, 1, g => hedge(g, t, E.W * 0.5, GY + 340, 900, 300, 0.6));
  danger(g, t, "HAVEN'T THEY?", E.W / 2, E.H * 0.16, 0.2, 100);
}});
registerShot('a13', { draw(g, t, info) { // squeak under the hedge
  const { GY } = park(g, t, { z: 1.7, y: 120 }, { lake: false }); hedge(g, t, E.W * 0.5, E.H * 1.05, 1500, 640, t > 0.4 ? 1 : 0);
  sfxWord(g, t, 'SQUEAK!', E.W * 0.5, E.H * 0.3, 0.4, 130);
}});
registerShot('a14', { draw(g, t, info) { // why are the leaves moving?
  park(g, t, { z: 1.7, y: 120 }, { lake: false }); hedge(g, t, E.W * 0.5, E.H * 1.05, 1500, 640, 1);
  for (let i = 0; i < 8; i++) { const ph = (t * 0.7 + i * 0.13) % 1; g.save(); g.translate(E.W * (0.3 + i * 0.06), E.H * 0.4 + ph * 400); g.rotate(t * 3 + i); g.beginPath(); g.ellipse(0, 0, 22, 10, 0, 0, Math.PI * 2); g.fillStyle = '#5e9a4a'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.restore(); }
  claim(g, t, '???', E.W * 0.5, E.H * 0.18, 0.2, 120);
}});
registerShot('a15', { draw(g, t, info) { // a cub crawls out
  const cam = { z: 1.2 }; const { GY } = park(g, t, cam, { lake: false });
  layer(g, cam, 1, g => { const k = ease.out(prog(t, 0.1, 0.9)); cat(g, t, { x: lerp(E.W * 0.3, E.W * 0.46, k), y: GY + 360, s: 0.9, b: 1, pose: 'crouch' }); hedge(g, t, E.W * 0.32, GY + 380, 700, 320, 0.3); });
}});
registerShot('a16', { draw(g, t, info) { // spotted, damp, blinking at the traffic
  const { GY } = city(g, t, { z: 1.15, y: -60 }, {}); sedan(g, ((t * 900) % (E.W + 800)) - 500, GY + 360, 1.1, '#5b8fb9');
  cat(g, t, { x: E.W * 0.28, y: E.H * 0.98, s: 1.4, b: 1, look: -0.1 });
  for (let i = 0; i < 5; i++) { const ph = (t * 0.9 + i * 0.2) % 1; circle(g, E.W * (0.32 + i * 0.05), E.H * 0.55 + ph * 140, 6, alpha('#9ccbe0', 1 - ph)); }
  tag(g, t, 'SPOTTED', E.W * 0.72, E.H * 0.2, 0.2); tag(g, t, 'DAMP', E.W * 0.72, E.H * 0.33, 0.9); tag(g, t, 'BLINKING', E.W * 0.72, E.H * 0.46, 1.6);
}});
registerShot('a17', { draw(g, t, info) { // and whose face is that?
  creamBoard(g); cat(g, t, cubHead(E.W * 0.42, E.H * 0.58, 2.6 * push(t, info, 0.05)));
  claim(g, t, 'WHOSE FACE?', E.W * 0.75, E.H * 0.16, 0.3, 90);
}});
registerShot('a18', { draw(g, t, info) { // yours.
  creamBoard(g); cat(g, t, cubHead(E.W * 0.42, E.H * 0.58, 2.7));
  arrow(g, t, E.W * 0.86, E.H * 0.2, E.W * 0.6, E.H * 0.38, 0.05); claim(g, t, 'YOU!', E.W * 0.84, E.H * 0.13, 0.05, 130);
}});
registerShot('a19', { draw(g, t, info) { // born today, about ten thousand years late
  creamBoard(g); const k = ease.out(prog(t, 0.1, 0.4)); g.save(); g.translate(E.W * 0.3, E.H * 0.5); g.scale(k, k); rr(g, -220, -240, 440, 480, 24); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  rr(g, -220, -240, 440, 120, 24); g.fillStyle = '#d9553e'; g.fill(); g.stroke(); text(g, 'BORN', 0, -178, { size: 70, color: '#fff' }); text(g, 'TODAY', 0, 40, { size: 110, color: INK }); g.restore();
  cat(g, t, { x: E.W * 0.6, y: E.H * 0.9, s: 0.9, b: 1 }); tag(g, t, '~10,000 YEARS LATE', E.W * 0.7, E.H * 0.16, 1.4, 56);
}});
registerShot('a20', { draw(g, t, info) { // two tiny needle-thin fangs in the puddle
  g.fillStyle = '#6a7a8a'; g.fillRect(0, 0, E.W, E.H); g.beginPath(); g.ellipse(E.W / 2, E.H * 0.55, 820, 420, 0, 0, Math.PI * 2); g.fillStyle = '#8fb4d8'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.save(); g.beginPath(); g.ellipse(E.W / 2, E.H * 0.55, 815, 415, 0, 0, Math.PI * 2); g.clip(); const w = Math.sin(t * 3) * 4; cat(g, t, cubHead(E.W * 0.42 + w, E.H * 0.5, 2.6)); g.fillStyle = alpha('#8fb4d8', 0.25); g.fillRect(0, 0, E.W, E.H); g.restore();
  ringAt(g, t, E.W * 0.42 + 2.6 * 1.45 * 124, E.H * 0.5 + 2.6 * 1.45 * 18, 70, 90, 0.8); tag(g, t, 'TWO TINY FANGS', E.W * 0.78, E.H * 0.12, 0.9);
}});
registerShot('a21', { draw(g, t, info) { // cute, right?
  creamBoard(g); cat(g, t, cubHead(E.W * 0.45, E.H * 0.55, 2.6)); for (let i = 0; i < 6; i++) { const a = t * 1.2 + i; text(g, '♥', E.W * 0.45 + Math.cos(a) * 520, E.H * 0.45 + Math.sin(a * 1.3) * 300, { size: 60, color: '#e86a8a' }); }
  claim(g, t, 'CUTE!', E.W * 0.82, E.H * 0.16, 0.05, 120);
}});
registerShot('a22', { draw(g, t, info) { // don't get attached. they're not the teeth you're keeping.
  creamBoard(g); cat(g, t, cubHead(E.W * 0.4, E.H * 0.5, 2.8));
  const fx = E.W * 0.4 + 2.8 * 1.45 * 124, fy = E.H * 0.5 + 2.8 * 1.45 * 18; redX(g, t, fx, fy, 90, 0.4);
  danger(g, t, "DON'T GET ATTACHED", E.W * 0.7, E.H * 0.12, 0.1, 70); tag(g, t, 'TEMPORARY TEETH', E.W * 0.76, E.H * 0.86, 1.2, 50);
}});
registerShot('a23', { draw(g, t, info) { // you are a Smilodon
  creamBoard(g); g.save(); g.globalAlpha = 0.3 * ease.out(prog(t, 0.4, 1.2)); cat(g, t, { x: E.W * 0.64, y: E.H * 0.86, s: 1.05, sil: '#2a1a12' }); g.restore(); cat(g, t, { x: E.W * 0.2, y: E.H * 0.9, s: 1.1, b: 1 });
  claim(g, t, 'SMILODON', E.W / 2, E.H * 0.14, 0.2, 130); tag(g, t, 'SABRE-TOOTHED CAT', E.W / 2, E.H * 0.28, 0.6, 50, 0);
}});
registerShot('a24', { draw(g, t, info) { // so what if a Smilodon was born today? (title)
  darkCard(g); const cam = { z: push(t, info, 0.05) };
  g.save(); zoomAt(g, cam.z); const { GY } = city(g, t, {}, { mood: 'dusk' }); veil(g, '#000', 0.45); cat(g, t, { x: E.W * 0.6, y: GY + 300, s: 0.9, b: 1, look: -0.1 }); g.restore();
  const k = ease.out(prog(t, 0.1, 0.5)); g.save(); g.translate(E.W / 2, E.H * 0.24); g.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); g.globalAlpha = k;
  text(g, 'WHAT IF A SMILODON', 0, 0, { size: 110, color: '#ffd23a', stroke: 22, strokeColor: INK }); text(g, 'WAS BORN TODAY?', 0, 130, { size: 110, color: '#fff', stroke: 22, strokeColor: INK }); g.restore();
}});
