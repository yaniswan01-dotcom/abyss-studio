// 3D sample: cold open (a01–a10) + the "strange body" board (c09–c13), reference look: realistic hero, low-poly toon LA.
import * as THREE from 'three';
import { registerShot, E, ease, prog, lerp, clamp, text, alpha, rr, shake } from '/engine/core.js';
import { camFrame, stampBox, nameTag, bigLabel, leaderTag } from '/engine/hud2d.js';
import { smilodon } from '/project/scenes/model.js';
import { buildLA, buildMuseum, buildStudio, person, walkTo, groundY, toScreen, fridge } from '/project/scenes/world3d.js';

const look = (cam, p, l, fov) => { cam.position.set(...p); cam.lookAt(...l); if (fov) { cam.fov = fov; cam.updateProjectionMatrix(); } };
const mixv = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const ORANGE = '#f2a33a', RED = '#e2352b', GREEN = '#2e9b4f';
const shot = (id, def) => registerShot(id, { kind: '3d', ...def });
const boneAt = (cat, name) => { const b = cat.getObjectByName(name); return b ? b.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(); };

// a01 — the cat walks out of the hedge gap onto the Wilshire sidewalk
shot('a01', {
  init(T) { const W = buildLA(T); const cat = W.st.add(smilodon()); W.focus(0, 8, 14); return { stage: W.st, W, cat }; },
  draw(s, t) { s.W.traffic(t + 40); walkTo(s.cat, t, [0, 12.5], [0, 6.4], 1.15); s.cat.pose('Walk', t); const k = ease.inOut(clamp(t / 4.6));
    look(s.stage.camera, mixv([5.2, 1.15, 5.3], [4.0, 1.0, 5.7], k), [-1.2, 1.1, 8.8], 38); },
  overlay(g, t) { const a = clamp(Math.min((t - 0.15) / 0.3, (2.9 - t) / 0.4)); if (a > 0) { g.save(); g.globalAlpha = a;
      text(g, 'WHAT IF A SMILODON', E.W / 2, 140, { size: 92, color: '#fff7ea', weight: 900, font: 'Nunito', stroke: 16, strokeColor: 'rgba(60,35,20,.6)' });
      text(g, 'WAS BORN TODAY?', E.W / 2, 245, { size: 92, color: ORANGE, weight: 900, font: 'Nunito', stroke: 16, strokeColor: 'rgba(60,35,20,.6)' }); g.restore(); }
    nameTag(g, t, 'WILSHIRE BLVD', 'Los Angeles', { at: 3.0 }); }
});
// a02 — "Would you run?" over the cat's shoulder at you
shot('a02', {
  init(T) { const W = buildLA(T); const cat = W.st.add(smilodon()); cat.position.set(0, groundY(6.6), 6.6); cat.rotation.y = Math.PI / 2;
    const you = W.st.add(person({ shirt: '#d64a33', cap: '#f2c21a' })); you.position.set(4.2, 0.18, 6.9); you.rotation.y = -Math.PI / 2; W.focus(2, 7, 8); return { stage: W.st, W, cat, you }; },
  draw(s, t) { s.W.traffic(t + 45); s.cat.pose('Idle', t * 0.3); s.you.walk(0); s.you.parts.b.rotation.x = -0.12 * ease.out(clamp(t / 0.4)); s.you.parts.armL.rotation.z = -0.5; s.you.parts.armR.rotation.z = 0.5;
    look(s.stage.camera, [-2.5 + t * 0.15, 1.3, 5.1], [4.2, 1.15, 6.9], 34); },
  overlay(g, t) { stampBox(g, t, 'RUN?', E.W * 0.78, E.H * 0.24, { at: 0.25, color: ORANGE, size: 80 }); }
});
// a03 — "Would you film it?" phone POV with REC frame
shot('a03', {
  init(T) { const W = buildLA(T); const cat = W.st.add(smilodon()); cat.position.set(0, groundY(6.6), 6.6); cat.rotation.y = Math.PI / 2 - 0.25; W.focus(1, 7, 8); return { stage: W.st, W, cat }; },
  draw(s, t) { s.W.traffic(t + 47); s.cat.pose('Roar', 0.15 + t * 0.7); const [sx, sy] = shake(t, 0.03, 2.2);
    look(s.stage.camera, [3.9 + sx, 1.6 + sy, 7.1], [0.4, 0.85 + sy, 6.6], 38); },
  overlay(g, t) { camFrame(g, t, { kind: 'rec', stamp: '00:00:0' + Math.floor(t + 1) }); }
});
// a04 — "Would anyone even believe you?" the clip on a phone, comments say fake
shot('a04', {
  init(T) { const W = buildLA(T); const cat = W.st.add(smilodon()); cat.position.set(0, groundY(6.6), 6.6); cat.rotation.y = Math.PI / 2 - 0.25; W.focus(1, 7, 8); return { stage: W.st, W, cat }; },
  draw(s, t) { s.W.traffic(t + 49); s.cat.pose('Idle', 4 + t); look(s.stage.camera, [3.2, 1.4, 7.0], [0.3, 0.75, 6.6], 30); },
  overlay(g, t) { const pw = 520, ph = 900, px = E.W * 0.42 - pw / 2, py = (E.H - ph) / 2;
    g.save(); g.beginPath(); g.rect(0, 0, E.W, E.H); g.roundRect(px, py, pw, ph, 46); g.fillStyle = '#1b1c22'; g.fill('evenodd'); g.restore(); // rr() would start a new path
    rr(g, px - 14, py - 14, pw + 28, ph + 28, 58); g.lineWidth = 16; g.strokeStyle = '#0d0d10'; g.stroke();
    rr(g, px, py + ph - 120, pw, 120, 0); g.fillStyle = 'rgba(15,15,20,.78)'; g.fill(); text(g, '3 views', px + 30, py + ph - 80, { size: 34, color: '#fff', weight: 800, align: 'left', font: 'Nunito' });
    text(g, '0:07', px + pw - 30, py + ph - 80, { size: 30, color: '#bbb', weight: 700, align: 'right', font: 'Nunito' }); g.fillStyle = '#e33'; g.fillRect(px + 30, py + ph - 40, (pw - 60) * clamp(t / 2), 6);
    ['fake', 'nice AI lol', "that's a dog in a costume"].forEach((c, i) => { const k = ease.out(prog(t, 0.3 + i * 0.4, 0.6 + i * 0.4)); if (k <= 0) return; g.save(); g.globalAlpha = k; g.font = '800 34px Nunito'; const w = g.measureText(c).width + 48, x = px + pw + 60, y = py + 160 + i * 130;
      rr(g, x, y, w, 76, 38); g.fillStyle = '#f4f1ea'; g.fill(); text(g, c, x + 24, y + 38, { size: 34, color: '#222', weight: 800, align: 'left', font: 'Nunito' }); g.restore(); });
    stampBox(g, t, 'FAKE?', E.W * 0.16, E.H * 0.5, { at: 1.3, color: RED, size: 84 }); }
});
// a05 — 4 PM in the middle of Los Angeles (aerial)
shot('a05', {
  init(T) { const W = buildLA(T, { fog: [90, 420], shadowSize: 70 }); W.focus(0, 10, 70); return { stage: W.st, W }; },
  draw(s, t) { s.W.traffic(t + 10); const k = ease.inOut(clamp(t / 2.5)); look(s.stage.camera, mixv([-78, 42, 70], [-62, 38, 62], k), mixv([12, 0, 8], [18, 0, 6], k), 40); },
  overlay(g, t) { const k = ease.out(prog(t, 0.2, 0.5)); g.save(); g.translate(E.W - 330, 150); g.scale(k, k); rr(g, -200, -70, 400, 140, 22); g.fillStyle = 'rgba(38,38,44,.94)'; g.fill();
    text(g, '4:00 PM', 0, 6, { size: 90, color: '#fff', weight: 900, font: 'Nunito' }); g.restore(); nameTag(g, t, 'LOS ANGELES', 'California, USA', { at: 0.5 }); }
});
// a06 — buses hiss at the lights
shot('a06', {
  init(T) { const W = buildLA(T); W.cars.forEach(c => { if (c.userData.lane === 3.75) c.visible = false; }); W.focus(-14, 4, 12); return { stage: W.st, W }; },
  draw(s, t) { s.W.traffic(t + 60); const k = ease.out(clamp(t / 1.5)); s.W.bus.position.x = -17 - 26 * (1 - k); s.W.bus.position.y = k > 0.97 ? -0.04 * Math.sin((t - 1.45) * 9) * Math.exp(-(t - 1.45) * 3) : 0;
    look(s.stage.camera, [-5.5, 1.1, 8.2], [-17, 2.0, 3.6], 40); },
  overlay(g, t) { stampBox(g, t, 'PSSSHH', E.W * 0.36, E.H * 0.3, { at: 1.35, color: '#ffffff', fill: 'rgba(30,30,36,.45)', size: 64, rot: 0.05 }); }
});
// a07 — a jogger loops the little park beside the art museum
shot('a07', {
  init(T) { const W = buildLA(T); const j = W.st.add(person({ shirt: '#3aa0d8', pants: '#1f2533', cap: '#ffffff', hair: '#2a1c14' })); W.focus(16, 28, 16); return { stage: W.st, W, j }; },
  draw(s, t) { const th = -2.5 + t * 0.55, r = 7.7; s.j.position.set(16 + r * Math.cos(th), 0, 24 + r * Math.sin(th)); s.j.rotation.y = Math.atan2(-Math.sin(th), Math.cos(th)); s.j.walk(t * 11, 1);
    look(s.stage.camera, mixv([13, 1.7, 9.0], [14.5, 1.7, 9.6], ease.inOut(clamp(t / 3.1))), [15.5, 2.6, 30], 42); },
  overlay(g, t) { nameTag(g, t, 'THE PARK', 'beside the art museum', { at: 0.4 }); }
});
// a08 — tourists take selfies with the mammoth statue
shot('a08', {
  init(T) { const W = buildLA(T); const a = W.st.add(person({ shirt: '#f2c21a', pants: '#3b4a6b', hair: '#d8b070' })), b = W.st.add(person({ shirt: '#e86aa0', pants: '#2b2b33', hair: '#1a1410', s: 0.95 }));
    a.position.set(-3.6, 0, 21.0); b.position.set(-2.7, 0, 21.6); a.rotation.y = b.rotation.y = 2.6; W.focus(-9, 23, 12); return { stage: W.st, W, a, b }; },
  draw(s, t) { s.a.phone(1); s.b.phone(0); s.b.parts.armL.rotation.z = -0.9; s.b.parts.armL.rotation.x = -0.4;
    look(s.stage.camera, mixv([3.5, 1.9, 15.5], [2.6, 1.9, 16.2], ease.inOut(clamp(t / 2.9))), [-9.5, 2.6, 25], 36); },
  overlay(g, t) { for (const f of [1.1, 2.1]) if (t > f && t < f + 0.12) { g.fillStyle = `rgba(255,255,255,${0.6 * (1 - (t - f) / 0.12)})`; g.fillRect(0, 0, E.W, E.H); } nameTag(g, t, 'LA BREA TAR PITS', 'the mammoth statue', { at: 0.3 }); }
});
// a09 — why would anyone here be nervous?
shot('a09', {
  init(T) { const W = buildLA(T, { shadowSize: 30 }); const j = W.st.add(person({ shirt: '#3aa0d8', pants: '#1f2533', cap: '#ffffff' })); W.focus(-6, 12, 30); return { stage: W.st, W, j }; },
  draw(s, t) { s.W.traffic(t + 80); s.j.position.set(-18 + t * 3.2, 0.18, 7.2); s.j.rotation.y = Math.PI / 2; s.j.walk(t * 11, 1);
    look(s.stage.camera, mixv([-30, 5.5, -2], [-27, 5.2, -1], ease.inOut(clamp(t / 2.3))), [0, 1.8, 18], 42); },
  overlay(g, t) { stampBox(g, t, 'NERVOUS?', E.W * 0.5, E.H * 0.2, { at: 0.9, color: ORANGE, size: 76 }); }
});
// a10 — the sabre-toothed cats of Los Angeles are bones behind glass
shot('a10', {
  init(T) { const M = buildMuseum(T); const cat = M.st.add(smilodon({ color: '#d6cbb4', outline: 0.006, lineColor: '#5a5040' })); cat.position.set(0.15, 0.6, 0); cat.rotation.y = Math.PI / 2; cat.scale.setScalar(1.12); cat.pose('Idle', 0); return { stage: M.st, cat }; },
  draw(s, t) { const k = ease.inOut(clamp(t / 3.5)); look(s.stage.camera, mixv([3.6, 2.0, 4.6], [2.5, 1.6, 3.2], k), [0, 1.2, 0], 34); },
  overlay(g, t) { bigLabel(g, t, 'BONES BEHIND GLASS', E.W / 2, 130, { at: 0.5, size: 84 }); }
});
// ---- the strange-body board (white studio) ----
const studio = (T, extra) => { const S = buildStudio(T); const cat = S.st.add(smilodon({ outline: 0.014 })); return { stage: S.st, cat, ...(extra ? extra(S) : {}) }; };
shot('c09', { // the body is strange too
  init(T) { return studio(T); },
  draw(s, t) { s.cat.pose('Walk', t); s.cat.rotation.y = 0.9 + t * 0.35; look(s.stage.camera, [3.6, 1.5, 3.4], [0, 0.6, 0], 32); },
  overlay(g, t) { bigLabel(g, t, 'STRANGE BODY', E.W / 2, 120, { at: 0.2, size: 90, color: '#ffffff' }); }
});
shot('c10', { // short, thick, with a stubby tail like a bobcat's
  init(T) { return studio(T); },
  draw(s, t) { s.cat.pose('Idle', 1 + t); look(s.stage.camera, [4.4, 0.85, 0.15], [0, 0.6, 0.15], 34); },
  overlay(g, t, info, s) { const cam = s.stage.camera, P = n => toScreen(boneAt(s.cat, n), cam);
    const knee = P('frontKnee_L_019'), chest = P('Chest_M_016'), tail = P('Tail6_M');
    leaderTag(g, t, [knee[0], knee[1]], [knee[0] - 160, knee[1] + 150], 'SHORT LEGS', 0.2);
    leaderTag(g, t, [chest[0], chest[1]], [chest[0] + 40, chest[1] - 230], 'THICK BODY', 0.9);
    leaderTag(g, t, [tail[0], tail[1]], [tail[0] + 120, tail[1] - 200], 'STUBBY TAIL', 1.8);
    stampBox(g, t, '= BOBCAT TAIL', E.W * 0.8, E.H * 0.8, { at: 2.6, color: ORANGE, size: 48 }); }
});
shot('c11', { // a lion is built like a sprinter
  init(T) { return studio(T); },
  draw(s, t) { s.cat.pose('Idle', 4 + t); s.cat.position.x = 0; look(s.stage.camera, [4.6, 1.1, -1.2], [0, 0.6, -1.4], 34); },
  overlay(g, t) { const rows = [['LION', 'BUILT TO SPRINT', '#8fdc7a'], ['YOU', 'BUILT TO WRESTLE', ORANGE]]; const x = E.W * 0.56, y = E.H * 0.3;
    rows.forEach(([a, b, c], i) => { const k = ease.out(prog(t, 0.2 + i * 0.8, 0.5 + i * 0.8)); if (k <= 0) return; g.save(); g.globalAlpha = k; g.translate(x + 40 * (1 - k), y + i * 170);
      rr(g, 0, 0, 640, 130, 18); g.fillStyle = 'rgba(38,38,44,.94)'; g.fill(); text(g, a, 36, 46, { size: 40, color: c, weight: 900, align: 'left', font: 'Nunito' }); text(g, b, 36, 94, { size: 34, color: '#f6f1e6', weight: 800, align: 'left', font: 'Nunito' }); g.restore(); }); }
});
shot('c12', { // you're built like a fridge with claws
  init(T) { return studio(T, S => { const f = S.st.add(fridge()); f.position.set(0, 0, -1.6); return { f }; }); },
  draw(s, t) { s.cat.pose('Idle', 7 + t); s.cat.position.set(0, 0, 0.9); s.cat.rotation.y = 0; const k = ease.out(prog(t, 0.3, 0.7)); s.f.scale.set(1, Math.max(0.001, k), 1);
    look(s.stage.camera, [4.2, 1.2, 0.4], [0, 0.7, -0.2], 38); },
  overlay(g, t) { text(g, '=', E.W * 0.5, E.H * 0.5, { size: 140, color: '#3a3a40', weight: 900, font: 'Nunito', alpha: clamp((t - 0.6) * 4) }); stampBox(g, t, 'FRIDGE WITH CLAWS', E.W * 0.5, E.H * 0.16, { at: 1.1, color: ORANGE, size: 64 }); }
});
shot('c13', { // big teeth. tiny tail.
  init(T) { return studio(T); },
  draw(s, t) { const head = t < 1.25; s.cat.pose(head ? 'Roar' : 'Idle', head ? 0.5 + t * 0.15 : 2); s.cat.rotation.y = 0;
    if (head) look(s.stage.camera, [1.9, 1.2, 2.6], [0.1, 1.0, 0.9], 32); else look(s.stage.camera, [2.0, 0.85, -1.7], [0, 0.7, -0.85], 30); },
  overlay(g, t) { if (t < 1.25) stampBox(g, t, 'BIG TEETH ✓', E.W * 0.26, E.H * 0.22, { at: 0.1, color: GREEN, size: 72 }); else stampBox(g, t, 'TINY TAIL ✓', E.W * 0.28, E.H * 0.2, { at: 1.3, color: GREEN, size: 72 }); }
});
