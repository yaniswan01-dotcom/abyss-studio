// Megalodon sample: cold open s01–s11 (0–35 s) + newborn size board b01–b03 (65.6–82.4 s). Fully 3D, toon Monterey Bay.
import * as THREE from 'three';
import { registerShot, E, ease, prog, lerp, clamp, text, rr, shake } from '/engine/core.js';
import { stampBox, nameTag, bigLabel, leaderTag, lessonTag, ageTag } from '/engine/hud2d.js';
import { shark } from '/project/scenes/models.js';
import { bay, under, studio, kayaker, otter, boat, person, toScreen } from '/project/scenes/sea3d.js';

const look = (cam, p, l, fov) => { cam.position.set(...p); cam.lookAt(...l); if (fov) { cam.fov = fov; cam.updateProjectionMatrix(); } };
const mixv = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const ORANGE = '#f2a33a', RED = '#e2352b';
const shot = (id, def) => registerShot(id, { kind: '3d', ...def });
const bob = (o, t, ph = 0) => { o.position.y = Math.sin(t * 1.3 + ph) * 0.04; o.rotation.z = Math.sin(t * 1.1 + ph) * 0.03; };
const timeCard = (g, t, str, at = 0.2) => { const k = ease.out(prog(t, at, at + 0.4)); if (k <= 0) return; g.save(); g.translate(E.W - 330, 150); g.scale(k, k);
  rr(g, -200, -70, 400, 140, 22); g.fillStyle = 'rgba(38,38,44,.94)'; g.fill(); text(g, str, 0, 6, { size: 90, color: '#fff', weight: 900, font: 'Nunito' }); g.restore(); };
// the bay with one kayaker at the origin, heading +z (toward the camera side), plus otters around
const scene = (T, o = {}) => { const W = bay(T, o), k = W.st.add(kayaker()); const ot = (o.otters || []).map(([x, z, r]) => { const a = W.st.add(otter()); a.position.set(x, 0, z); a.rotation.y = r; return a; }); return { stage: W.st, W, k, ot }; };

// s01 — aerial of the bay, the title
shot('s01', {
  init(T) { return scene(T, { fog: [120, 700], shadowSize: 30 }); },
  draw(s, t) { s.W.update(t); s.k.paddle(t, 0.6, 0.6); bob(s.k, t); const k = ease.inOut(clamp(t / 3.3));
    look(s.stage.camera, mixv([38, 30, 46], [26, 22, 34], k), mixv([0, 0, -30], [0, 0, -40], k), 42); },
  overlay(g, t) { const a = clamp(Math.min((t - 0.15) / 0.3, (3.2 - t) / 0.3)); if (a > 0) { g.save(); g.globalAlpha = a;
      text(g, 'WHAT IF A MEGALODON', E.W / 2, 140, { size: 92, color: '#fff7ea', weight: 900, font: 'Nunito', stroke: 16, strokeColor: 'rgba(20,40,60,.6)' });
      text(g, 'WAS BORN TODAY?', E.W / 2, 245, { size: 92, color: ORANGE, weight: 900, font: 'Nunito', stroke: 16, strokeColor: 'rgba(20,40,60,.6)' }); g.restore(); }
    nameTag(g, t, 'MONTEREY BAY', 'California, USA', { at: 1.4 }); }
});
// s02 — skimming low over the kelp: "Keep count."
shot('s02', {
  init(T) { return scene(T, { kelp: 60 }); },
  draw(s, t) { s.W.update(t + 3); s.k.position.set(0, 0, -60); look(s.stage.camera, [-6 + t * 1.5, 1.6, -18 - t * 2], [2 + t * 1.5, 0.2, -60], 44); },
  overlay(g, t) { lessonTag(g, t, { n: 0, at: 0.3 }); stampBox(g, t, 'KEEP COUNT', E.W / 2, E.H * 0.72, { at: 1.8, color: ORANGE, size: 70 }); }
});
// s03 — 7 a.m., one kayak, flat water
shot('s03', {
  init(T) { return scene(T); },
  draw(s, t) { s.W.update(t + 6); s.k.paddle(t, 0.5, 0.7); bob(s.k, t); s.k.position.z = t * 0.6;
    look(s.stage.camera, [7 - t * 0.3, 2.0, 5 + t * 0.6], [0, 0.7, t * 0.6], 36); },
  overlay(g, t) { timeCard(g, t, '7:00 AM'); bigLabel(g, t, '1 MILE', E.W * 0.2, E.H * 0.2, { at: 1.4, size: 70, sub: 'from shore' }); }
});
// s04 — otters on their backs, cracking crabs; the kayak behind
const OT = [[-1.2, 5.5, 0.4], [0.6, 6.4, -0.3], [1.9, 5.0, 0.9]];
shot('s04', {
  init(T) { const s = scene(T, { otters: OT }); s.k.position.set(1, 0, -6); return s; },
  draw(s, t) { s.W.update(t + 11); s.k.paddle(t, 0.4, 0.5); bob(s.k, t); s.ot.forEach((o, i) => { o.crack(t + i * 0.37); o.position.y = Math.sin(t * 1.4 + i) * 0.03; });
    look(s.stage.camera, [0.2, 1.0, 10.5 - t * 0.2], [0.4, 0.15, 4.6], 40); },
});
// s05 — the otters stop. All of them. Slow push in, sound drops out.
shot('s05', {
  init(T) { const s = scene(T, { otters: OT }); s.k.position.set(1, 0, -6); return s; },
  draw(s, t) { s.W.update(t + 14); s.k.paddle(0.2, 1, 0.2); bob(s.k, t); const k = ease.out(prog(t, 0.2, 0.9));
    s.ot.forEach((o, i) => { if (t < 0.25 + i * 0.05) o.crack(t + 3 + i * 0.37); else o.look(k); o.position.y = 0; });
    const z = ease.inOut(clamp(t / 4.9)); look(s.stage.camera, mixv([0.2, 1.0, 10.2], [0.4, 0.75, 8.7], z), [0.4, 0.2, 5.4], 40); },
  overlay(g, t) { stampBox(g, t, 'ALL OF THEM', E.W * 0.74, E.H * 0.22, { at: 2.1, color: RED, size: 62 }); }
});
// s06 — your face: would you notice?
shot('s06', {
  init(T) { return scene(T); },
  draw(s, t) { s.W.update(t + 19); s.k.paddle(0.2, 1, 0.2); bob(s.k, t); const h = s.k.parts.person.parts.head; h.rotation.y = -0.4 * ease.inOut(prog(t, 0.3, 1.2));
    look(s.stage.camera, [1.7 - t * 0.08, 1.25, 1.1], [0, 0.9, -0.6], 30); } // medium 3/4 shot, not a face close-up
});
// s07 — POV: looking down over the side into dark water
shot('s07', {
  init(T) { const s = scene(T); s.dark = s.stage.add(new THREE.Mesh(new THREE.CircleGeometry(3, 24), new THREE.MeshBasicMaterial({ color: '#062030', transparent: true, opacity: 0 })));
    s.dark.rotation.x = -Math.PI / 2; s.dark.position.set(1.6, 0.06, 0.2); s.dark.scale.x = 2.6; return s; },
  draw(s, t) { s.W.update(t + 21); s.k.parts.person.visible = false; s.k.paddle(0.2, 1, 0.2); const [sx, sy] = shake(t, 0.01, 1.5); const k = ease.inOut(clamp(t / 1.4));
    s.dark.material.opacity = 0.35 * ease.inOut(prog(t, 0.6, 1.5)); look(s.stage.camera, [sx, 1.05 + sy, -0.55], mixv([0.4, 0.4, 2.5], [1.3, 0, 0.3], k), 50); }
});
// s08 — the paddle drips; the only sound
shot('s08', {
  init(T) { const s = scene(T); s.drops = [0.4, 1.5, 2.6].map(at => { const d = s.stage.add(new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshStandardMaterial({ color: '#cfefff', roughness: 0.1 }))); d.at = at; return d; });
    s.rings = s.drops.map(d => { const r = s.stage.add(new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 32), new THREE.MeshBasicMaterial({ color: '#e8f8ff', transparent: true }))); r.rotation.x = -Math.PI / 2; return r; }); return s; },
  draw(s, t) { s.W.update(t + 23); s.k.paddle(0.25, 1, 0.25); const tip = s.k.parts.pad.children[2].getWorldPosition(new THREE.Vector3());
    s.drops.forEach((d, i) => { const u = t - d.at + 0.35, r = s.rings[i]; d.visible = u > 0 && u < 0.35; d.position.set(tip.x, tip.y - 0.02 - 9.8 * Math.max(0, u) ** 2 / 2, tip.z);
      const v = t - d.at; r.visible = v > 0 && v < 1.2; r.position.set(tip.x, 0.08, tip.z); r.scale.setScalar(0.05 + v * 0.35); r.material.opacity = 0.8 * (1 - v / 1.2); });
    look(s.stage.camera, [tip.x + 0.6, Math.max(0.3, tip.y + 0.05), tip.z + 0.6], [tip.x, tip.y - 0.3, tip.z], 34); } /* keep the camera above the water plane */
});
// s09 — underwater: the shadow slides beneath the kayak, longer than it
shot('s09', {
  init(T) { const U = under(T), k = U.st.add(kayaker()); k.rotation.y = Math.PI / 2; const m = U.st.add(shark('meg', { length: 8 })); m.rotation.y = Math.PI / 2;
    return { stage: U.st, U, k, m }; },
  draw(s, t) { s.U.update(t); s.k.paddle(0.2, 1, 0.2); bob(s.k, t); s.m.pose(t, 'swim', 0.7); const x = lerp(-13, 8, ease.inOut(clamp(t / 4.6)));
    s.m.position.set(x, -2.2, 0.3); look(s.stage.camera, [1, -6.5, 7], [0, -1.2, 0], 58); },
  overlay(g, t) {
    stampBox(g, t, 'LONGER THAN YOUR KAYAK', E.W / 2, E.H * 0.84, { at: 2.3, color: ORANGE, size: 56 }); }
});
// s10 — paddle for shore? (hard strokes, handheld)
shot('s10', {
  init(T) { return scene(T); },
  draw(s, t) { s.W.update(t + 31); s.k.paddle(t, 2.6, 1.2); bob(s.k, t * 2); s.k.position.z = t * 2.4; const [sx, sy] = shake(t, 0.06, 3);
    look(s.stage.camera, [-2.2 + sx, 1.5 + sy, -3.6 + t * 2.4], [0, 0.8, 2 + t * 2.4], 46); },
  overlay(g, t) { stampBox(g, t, 'PADDLE?', E.W * 0.74, E.H * 0.26, { at: 0.15, color: ORANGE, size: 84 }); }
});
// s11 — or sit very, very still?
shot('s11', {
  init(T) { return scene(T); },
  draw(s, t) { s.W.update(32 + t * 0.15); s.k.paddle(0.2, 1, 0.15); const k = ease.out(clamp(t / 3)); look(s.stage.camera, mixv([4.5, 1.8, 3.5], [7.5, 3.6, 6], k), [0, 0.7, -0.2], 36); },
  overlay(g, t) { stampBox(g, t, 'FREEZE?', E.W * 0.26, E.H * 0.26, { at: 0.35, color: '#2c6fb0', size: 84 }); }
});

// ---- newborn size board (studio) ----
const sideCam = (cam, x, y, d, fov = 30) => look(cam, [x, y, d], [x, y, 0], fov);
// b01 — 2 m newborn next to an adult; a 2025 study says maybe 4
shot('b01', {
  init(T) { const S = studio(T), m = S.st.add(shark('meg', { length: 2, outline: 0.012 })); m.rotation.y = Math.PI / 2; m.position.set(-0.6, 0.55, 0);
    const g = S.st.add(shark('meg', { length: 4, outline: 0.006, color: '#9fb3bf' })); g.rotation.y = Math.PI / 2; g.position.set(-1.1, 1.5, -0.9); g.visible = false;
    const p = S.st.add(person({ shirt: '#e8562e' })); p.position.set(1.9, 0, 0.4); return { stage: S.st, m, g, p }; },
  draw(s, t) { s.m.pose(t, 'swim', 0.5); s.g.visible = t > 3.4; s.g.pose(t, 'swim', 0.5); const k = ease.inOut(prog(t, 3.2, 4.4)); s.g.scale.setScalar(4 * ease.out(prog(t, 3.4, 3.9)) || 0.001);
    sideCam(s.stage.camera, lerp(0.2, -0.1, k), lerp(0.9, 1.3, k), lerp(6, 9.5, k)); },
  overlay(g, t, info, s) { const c = s.stage.camera, [ax, ay] = toScreen(new THREE.Vector3(-1.6, 0.05, 0.3), c), [bx] = toScreen(new THREE.Vector3(0.4, 0.05, 0.3), c);
    if (t < 3.3) { const k = ease.out(prog(t, 0.5, 1)); g.save(); g.globalAlpha = k; g.strokeStyle = '#333'; g.lineWidth = 4; g.beginPath(); g.moveTo(ax, ay + 30); g.lineTo(ax + (bx - ax) * k, ay + 30); g.stroke(); g.restore();
      bigLabel(g, t, '2 m', (ax + bx) / 2, ay + 110, { at: 0.8, size: 80, color: '#222', sub: 'day one' }); }
    stampBox(g, t, '2025 STUDY: ~4 m?', E.W * 0.72, E.H * 0.2, { at: 3.6, color: ORANGE, size: 58 }); }
});
// b02 — skipped the cute phase: jaw opens at the camera
shot('b02', {
  init(T) { const S = studio(T), m = S.st.add(shark('meg', { length: 2, outline: 0.012 })); m.rotation.y = 1.2; m.position.set(0, 0.6, 0); return { stage: S.st, m }; },
  draw(s, t) { s.m.bite(ease.out(prog(t, 0.2, 0.6))).pose(t, 'swim', 0.3); look(s.stage.camera, [1.9 - t * 0.05, 0.8, 1.7 - t * 0.05], [0.55, 0.55, 0.2], 36); },
  overlay(g, t) { stampBox(g, t, 'NO CUTE PHASE', E.W * 0.28, E.H * 0.22, { at: 0.35, color: RED, size: 72 }); }
});
// b03 — the kayak ruler: 4 m kayak, 2 m you = half a kayak
shot('b03', {
  init(T) { const S = studio(T), k = S.st.add(kayaker()); k.rotation.y = Math.PI / 2; k.position.set(0, 0.2, -1.2); k.parts.person.visible = false; k.parts.pad.visible = false;
    const m = S.st.add(shark('meg', { length: 2, outline: 0.012 })); m.rotation.y = Math.PI / 2; m.position.set(-1, 0.55, 0.6); return { stage: S.st, k, m }; },
  draw(s, t) { s.k.position.x = lerp(9, 0, ease.out(prog(t, 0.2, 1.2))); s.m.pose(t, 'swim', 0.5); look(s.stage.camera, [0, 1.6, 8], [0, 0.4, 0], 36); },
  overlay(g, t, info, s) { const c = s.stage.camera, P = (x, y, z) => toScreen(new THREE.Vector3(x, y, z), c);
    const kb = P(s.k.position.x, 0.45, -1.2), mb = P(-1, 1.0, 0.6);
    leaderTag(g, t, [kb[0], kb[1]], [kb[0] + 220, kb[1] - 170], '4 m KAYAK', 1.4); leaderTag(g, t, [mb[0], mb[1]], [mb[0] - 200, mb[1] - 190], '2 m YOU', 2.6);
    stampBox(g, t, '= ½ KAYAK', E.W / 2, E.H * 0.83, { at: 4.6, color: ORANGE, size: 76 }); ageTag(g, t, { age: 'DAY 1', size: '2 m', fill: 0.12, at: 0.3 }); }
});
