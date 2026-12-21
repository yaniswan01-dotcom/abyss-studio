// Sample shots s01-s07 (0-27 s): the warm footprint question, the museum in St. George, the 200-million-year card,
// the fresh print by the Virgin River at night, the trail into the reeds, and the hatchling reveal.
import * as THREE from 'three';
import { registerShot, E, ease, prog, clamp, lerp, text, rng } from '/engine/core.js';
import { canvasTex } from '/engine/three-kit.js';
import { nameTag, leaderTag } from '/engine/hud2d.js';
import { creature } from '/project/scenes/models.js';
import { ruby } from '/project/scenes/people.js';
import { stgeorge, museum, printSlab, RIVER } from '/project/scenes/stgeorge.js';
import { V, cam, toScreen } from '/project/scenes/sets.js';

const shot = (id, def) => registerShot(id, { kind: '3d', ...def });
const MUD = RIVER.z - RIVER.w / 2 - 2; // z of the fresh prints on the north bank
// rising warm-breath wisps above a print (additive soft sprites)
let _puff; const puffTex = () => _puff ||= canvasTex(128, 128, (g, w, h) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
function steam(add, x, z, n = 14, s = 0.5) {
  const R = rng(9), P = []; for (let i = 0; i < n * 2; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, opacity: 0, color: '#cfd8e8' })); m.ph = R(); m.dx = (R() - 0.5) * 0.4 * s; add(m); P.push(m); }
  return t => P.forEach(m => { const u = (t * 0.22 + m.ph) % 1; m.position.set(x + m.dx + Math.sin(u * 6 + m.ph * 9) * 0.08 * s, 0.05 + u * 1.1 * s, z); m.scale.setScalar((0.08 + u * 0.32) * s); m.material.opacity = Math.sin(u * Math.PI) * 0.16; });
}
// a line of fresh prints from the river bank toward the reeds
function trail(add, n = 6) { for (let i = 0; i < n; i++) { const p = add(printSlab(0.42, 0.42, true, 0.8)); p.position.set((i % 2 ? 0.25 : -0.25) + i * 0.05, 0.016, MUD - i * 0.9); p.rotation.z = Math.PI + (i % 2 ? 0.1 : -0.1); } }
function card(g, t, { at = 0.2, n = 200, unit = 'MILLION YEARS OLD', src = '' } = {}) {
  const k = ease.out(prog(t, at, at + 0.5)); if (k <= 0) return; const w = 900, h = 330, x = E.W / 2 - w / 2, y = E.H / 2 - h / 2 + (1 - k) * 30;
  const z = 1 + 0.06 * t; g.save(); g.translate(E.W / 2, E.H / 2); g.scale(z, z); g.translate(-E.W / 2, -E.H / 2);
  g.save(); g.globalAlpha *= k; g.fillStyle = 'rgba(18,20,26,.92)'; g.beginPath(); g.roundRect(x, y, w, h, 28); g.fill(); g.fillStyle = '#e86a2a'; g.fillRect(x, y + 30, 8, h - 60); g.restore();
  const v = Math.round(n * ease.out(prog(t, at + 0.2, at + 1.6)));
  text(g, `≈ ${v}`, E.W / 2, y + 140, { size: 150, weight: 900, font: 'Nunito', color: '#ffffff', alpha: k });
  text(g, unit, E.W / 2, y + 240, { size: 46, weight: 800, font: 'Nunito', color: '#ffb27a', alpha: k, spacing: 4 });
  if (src) text(g, src, E.W / 2, y + h - 22, { size: 22, weight: 700, font: 'Nunito', color: '#9aa0aa', alpha: k * 0.9 });
  g.restore();
}
function placeTag(g, t, str, { at = 0.4 } = {}) { const k = ease.out(prog(t, at, at + 0.5)); if (k <= 0) return; text(g, str, 70, E.H - 70, { size: 34, weight: 900, font: 'Nunito', align: 'left', color: '#ffffff', alpha: k, spacing: 3, glow: 18, glowColor: 'rgba(0,0,0,.8)' }); }

// s01 "What would you do if you found a dinosaur footprint that was still warm?" — fresh print in the mud at night, wisps rising
shot('s01', {
  init(T) { const W = stgeorge(T, { look: 'night' }); const s = { stage: W.st }; const p = W.add(printSlab(0.9, 0.9, true, 0.85)); p.position.set(0, 0.016, MUD); p.rotation.z = Math.PI; s.puff = steam(W.add, 0, MUD, 16, 0.6);
    const l = new THREE.SpotLight('#c8d6f8', 30, 10, 0.5, 0.8, 1.2); l.position.set(-3, 1.2, MUD - 0.3); l.target.position.set(0, 0, MUD); W.add(l, l.target); return s; },
  draw(s, t, i) { s.puff(i.globalT); cam(s, t, i, [0.3, 1.25, MUD + 1.6], [0, 0, MUD - 0.05], { push: 0.3, side: 0.25, fov: 38 }); },
});
// s02 "Right now, in St. George, Utah, a girl is putting her hand inside a footprint." — museum hall, Tessa at the rail
shot('s02', {
  init(T) { const W = museum(T), s = { stage: W.st }; s.girl = W.add(ruby(9)); s.girl.position.set(-0.6, -0.4, 2.75); s.girl.rotation.y = Math.PI * 0.92; const k = new THREE.SpotLight('#ffd6a8', 18, 8, 0.5, 0.7, 1.2); k.position.set(-2.2, 3.2, 5); k.target = s.girl; W.add(k); return s; },
  draw(s, t, i) { s.girl.act(i.globalT, 'idle'); cam(s, t, i, [-2.6, 1.0, 4.6], [-0.4, 0.55, 2.2], { push: 0.2, side: 0.5, fov: 38 }); },
  overlay(g, t) { placeTag(g, t, 'ST. GEORGE, UTAH  ·  TODAY'); },
});
// s03 "Three long toes. Pressed into red stone." — close on the fossil print, a tag on the toes
shot('s03', {
  init(T) { const W = museum(T); return { stage: W.st }; },
  draw(s, t, i) { cam(s, t, i, [0.2, 1.05, 1.45], [0.2, 0, 0.45], { push: 0.45, side: 0.6, fov: 36 }); s.toe = toScreen(V(0.2, 0.02, 0.18), s.stage.camera); },
  overlay(g, t, i, s) { leaderTag(g, t, s.toe, [s.toe[0] + 320, s.toe[1] - 220], 'THREE LONG TOES', 0.9); },
});
// s04 "It's around two hundred million years old." — data card over the slab
shot('s04', {
  init(T) { const W = museum(T); return { stage: W.st }; },
  draw(s, t, i) { cam(s, t, i, [0, 3.2, 3.4], [0, 0, 0], { push: 0.35, side: 1.2, fov: 42 }); },
  overlay(g, t) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, E.W, E.H); card(g, t, { src: 'Tracks: St. George Dinosaur Discovery Site, Utah' }); },
});
// s05 "So why is there a fresh one outside, down by the river?" — wide night river, cliffs, the print in the foreground
shot('s05', {
  init(T) { const W = stgeorge(T, { look: 'night' }), s = { stage: W.st }; trail(W.add, 1); s.puff = steam(W.add, 0, MUD, 10, 0.5); return s; },
  draw(s, t, i) { s.puff(i.globalT); cam(s, t, i, [-7, 2.4, MUD + 6], [2, 0.4, MUD - 2], { push: 0.15, side: 1.2, fov: 42 }); },
});
// s06 "Who made it? And why is the mud still warm?" — low tracking along the trail of prints toward the reeds
shot('s06', {
  init(T) { const W = stgeorge(T, { look: 'night' }), s = { stage: W.st }; trail(W.add, 7); s.puff = steam(W.add, 0.05, MUD - 5.4, 10, 0.45); s.l = new THREE.SpotLight('#c8d6f8', 30, 10, 0.6, 0.8, 1.2); W.add(s.l, s.l.target); return s; },
  draw(s, t, i) { s.puff(i.globalT); const k = ease.inOut(clamp(t / i.dur)); const z = MUD + 1.2 - k * 3.2; s.stage.camera.position.set(0.9, 0.55, z); s.stage.camera.lookAt(0, 0.1, z - 3); s.l.position.set(-3, 1.4, z - 2.5); s.l.target.position.set(0, 0, z - 2.8); },
});
// s07 "That's you. You're a Dilophosaurus." — the hatchling in the reeds turns to camera; species card
shot('s07', {
  init(T) { const W = stgeorge(T, { look: 'night' }), s = { stage: W.st }; trail(W.add, 7); s.d = W.add(creature('dilo', { length: 0.4, ground: true })); s.d.position.set(0.1, 0, MUD - 6.6);
    const l = new THREE.PointLight('#c4d4ff', 6, 3); l.position.set(0.6, 0.6, MUD - 6.0); W.add(l); return s; },
  draw(s, t, i) { s.d.rotation.y = lerp(1.5, 0.7, ease.inOut(prog(t, 0.3, 1.6))); s.d.pose(i.globalT, 'Idle'); cam(s, t, i, [0.32, 0.16, MUD - 6.0], [0.1, 0.12, MUD - 6.6], { push: 0.2, side: 0.1, fov: 32 }); },
  overlay(g, t) { nameTag(g, t, 'DILOPHOSAURUS', 'Early Jurassic · about 190 million years ago', { at: 1.6 }); },
});
