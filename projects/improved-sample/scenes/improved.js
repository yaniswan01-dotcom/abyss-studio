// Improved cold open (22 s, 10 shots, ~2.2 s each) built with the new rules from the 4-video study:
// live-event hook with no questions, every shot moving (eased push-in + side drift), live counter, name cards, age HUD,
// a named rival with a visible mark, idle motion everywhere. Narration lines are shown as subtitles (no voice recorded yet).
import * as THREE from 'three';
import { registerShot, E, ease, prog, lerp, clamp, text, rr, shake } from '/engine/core.js';
import { stampBox, nameTag, leaderTag, ageTag } from '/engine/hud2d.js';
import { shark } from '/project/scenes/models.js';
import { bay, under, studio, kayaker, otter, toScreen } from '/project/scenes/sea3d.js';

const ORANGE = '#f2a33a', RED = '#e2352b', V = (...a) => new THREE.Vector3(...a);
const shot = (id, def) => registerShot(id, { kind: '3d', ...def });
// the new default camera: eased push toward the target (push = share of the distance) plus a sideways drift (m)
function dolly(cam, t, dur, p, l, { push = 0.15, side = 0.5, fov = 40, sh = 0 } = {}) {
  const k = ease.inOut(clamp(t / dur)), P = V(...p), L = V(...l), d = L.clone().sub(P), r = V(d.z, 0, -d.x).normalize();
  P.addScaledVector(d, push * k).addScaledVector(r, side * (k - 0.5));
  if (sh) { const [x, y] = shake(t, sh, 3); P.x += x; P.y += y; }
  cam.position.copy(P); cam.lookAt(L); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
}
const bob = (o, t, ph = 0) => { o.position.y = Math.sin(t * 1.3 + ph) * 0.04; o.rotation.z = Math.sin(t * 1.1 + ph) * 0.03; };
function sub(g, t, s, dur) { // narration subtitle
  const a = clamp(Math.min(t / 0.15, (dur - t) / 0.15)); if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = '800 46px Nunito';
  const w = g.measureText(s).width + 60; rr(g, (E.W - w) / 2, E.H - 128, w, 76, 14); g.fillStyle = 'rgba(12,16,22,.72)'; g.fill();
  text(g, s, E.W / 2, E.H - 90, { size: 46, color: '#fff', weight: 800, font: 'Nunito' }); g.restore();
}
function counter(g, t, label, v, { hot = false } = {}) { // live counter, top right
  rr(g, E.W - 430, 50, 370, 120, 18); g.fillStyle = 'rgba(30,32,40,.9)'; g.fill();
  text(g, label, E.W - 245, 84, { size: 30, color: ORANGE, weight: 900, font: 'Nunito' });
  text(g, String(v), E.W - 245, 138, { size: 70, color: hot ? RED : '#fff', weight: 900, font: 'Nunito' });
}
const OT = [[-1.2, 5.5, 0.4], [0.6, 6.4, -0.3], [1.9, 5.0, 0.9], [-3.8, -3, 1], [4.2, -3.5, -1], [-2.6, -5, 2], [2.4, -6, 0.2], [5.5, -8, 2.5], [-5.5, -8, -0.5], [-1.5, -10, 1.4], [3.2, -11, -2], [-4.4, -12, 0.7]];
const bayScene = (T, otters = 0) => { const W = bay(T, { fog: [120, 700], shadowSize: 30 }), k = W.st.add(kayaker());
  const ot = OT.slice(0, otters).map(([x, z, r]) => { const a = W.st.add(otter()); a.position.set(x, 0, z); a.rotation.y = r; return a; }); return { stage: W.st, W, k, ot }; };
// otters stop one after another between t0 and t1; returns how many are still eating
const otterState = (s, t, t0, t1) => { let n = 0; s.ot.forEach((o, i) => { const stop = lerp(t0, t1, i / (s.ot.length - 1)); if (t < stop) { o.crack(t + i * 0.37); n++; } else o.look(ease.out(clamp((t - stop) / 0.4))); }); return n; };
// the rival: a great white with a hooked dorsal-fin tip (visible mark) and a pale scar
function rival(st) { const g = st.add(shark('gw', { length: 5 }));
  const hook = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.05, 6), new THREE.MeshStandardMaterial({ color: '#3a4146', roughness: 0.8 }));
  hook.position.set(0, 0.168, -0.035); hook.rotation.x = -2.2; g.add(hook);
  const scar = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.05, 0.12), new THREE.MeshStandardMaterial({ color: '#e9dcd2' })); scar.position.set(0.075, 0.03, 0.12); scar.rotation.x = 0.4; g.add(scar);
  return g; }

// n01 — aerial: one kayak, a mile out
shot('n01', {
  init(T) { return bayScene(T, 12); },
  draw(s, t) { s.W.update(t); s.k.paddle(t, 0.6, 0.6); bob(s.k, t); otterState(s, 0, 9, 9); s.ot.forEach((o, i) => o.crack(t + i * 0.37));
    dolly(s.stage.camera, t, 2.4, [30, 24, 40], [0, 0, 2], { push: 0.25, side: 4, fov: 40 }); },
  overlay(g, t) { text(g, 'WHAT IF A MEGALODON', 70, 80, { size: 44, color: '#fff7ea', weight: 900, align: 'left', font: 'Nunito', stroke: 10, strokeColor: 'rgba(20,40,60,.6)' });
    text(g, 'WAS BORN TODAY?', 70, 130, { size: 44, color: ORANGE, weight: 900, align: 'left', font: 'Nunito', stroke: 10, strokeColor: 'rgba(20,40,60,.6)' });
    nameTag(g, t, 'MONTEREY BAY, 2026', '1 mile from shore · 7:00 AM', { at: 0.3, y: E.H - 300 }); sub(g, t, 'Seven a.m. One kayak, a mile out in Monterey Bay.', 2.4); }
});
// n02 — eye-height with the otters: twelve of them, cracking crabs
shot('n02', {
  init(T) { const s = bayScene(T, 12); s.k.position.set(1, 0, -6); return s; },
  draw(s, t) { s.W.update(t + 3); s.k.paddle(t, 0.4, 0.5); bob(s.k, t); otterState(s, t, 99, 99);
    dolly(s.stage.camera, t, 2.2, [0.3, 0.9, 11], [0.4, 0.2, 4.5], { push: 0.2, side: 0.8, fov: 40 }); },
  overlay(g, t) { counter(g, t, 'OTTERS FEEDING', 12); sub(g, t, 'Twelve sea otters are cracking crabs around it.', 2.2); }
});
// n03 — they stop, one by one: counter ticks to zero, faster menace push
shot('n03', {
  init(T) { const s = bayScene(T, 12); s.k.position.set(1, 0, -6); return s; },
  draw(s, t) { s.W.update(t + 5); s.k.paddle(0.2, 1, 0.2); bob(s.k, t); s.n = otterState(s, t, 0.2, 1.3);
    dolly(s.stage.camera, t, 2.0, [0.2, 1.2, 11], [0.5, 0.25, 5.4], { push: 0.12, side: -0.3, fov: 38 }); },
  overlay(g, t, info, s) { counter(g, t, 'OTTERS FEEDING', s.n ?? 12, { hot: (s.n ?? 12) === 0 }); sub(g, t, 'Then every one of them stops.', 2.0); }
});
// n04 — below: a shadow three times the kayak slides under it (camera looking up at the hull)
shot('n04', {
  init(T) { const U = under(T), k = U.st.add(kayaker()); k.rotation.y = Math.PI / 2; const m = U.st.add(shark('meg', { length: 13 })); m.rotation.y = Math.PI / 2; return { stage: U.st, U, k, m }; },
  draw(s, t) { s.U.update(t); s.k.paddle(0.2, 1, 0.2); bob(s.k, t); s.m.pose(t, 'swim', 0.6); s.m.position.set(lerp(-16, 3, ease.inOut(clamp(t / 2.2))), -4.2, -1.5);
    dolly(s.stage.camera, t, 2.2, [2, -9, 9], [0, -1.5, 0], { push: 0.12, side: 1.5, fov: 58 }); },
  overlay(g, t) { stampBox(g, t, '3× THE KAYAK', E.W * 0.74, E.H * 0.2, { at: 1.0, color: ORANGE, size: 58 }); sub(g, t, 'Below it, a shadow three times longer turns.', 2.2); }
});
// n05 — beside the mother, something small opens its eyes: you (name card on first appearance)
shot('n05', {
  init(T) { const U = under(T), mom = U.st.add(shark('meg', { length: 13 })), b = U.st.add(shark('meg', { length: 2 })); mom.rotation.y = b.rotation.y = Math.PI / 2;
    return { stage: U.st, U, mom, b }; },
  draw(s, t) { s.U.update(t + 3); s.mom.pose(t, 'swim', 0.5); s.mom.position.set(-8 + t * 1.2, -2.5, -16); s.b.pose(t, 'swim', 0.9); s.b.position.set(t * 0.5, -0.4 + Math.sin(t * 1.4) * 0.05, 0);
    const h = s.b.position.clone().add(V(0.7, 0.05, 0)); dolly(s.stage.camera, t, 2.0, [h.x - 0.3, h.y + 0.15, h.z + 2.6], [h.x - 0.4, h.y, h.z], { push: 0.3, side: 0.4, fov: 34 }); },
  overlay(g, t) { nameTag(g, t, 'MEGALODON', 'extinct for 3.6 million years', { at: 0.35, y: E.H - 300 }); sub(g, t, 'Next to it, something small opens its eyes. That\'s you.', 2.0); }
});
// n06 — size stage: half a kayak, age HUD
shot('n06', {
  init(T) { const S = studio(T), k = S.st.add(kayaker()); k.rotation.y = Math.PI / 2; k.position.set(0, 0.2, -1.2); k.parts.person.visible = false; k.parts.pad.visible = false;
    const m = S.st.add(shark('meg', { length: 2 })); m.rotation.y = Math.PI / 2; m.position.set(-1, 0.55, 0.6); return { stage: S.st, k, m }; },
  draw(s, t) { s.k.position.x = lerp(9, 0, ease.out(prog(t, 0, 0.7))); s.m.pose(t, 'swim', 0.5); s.m.position.y = 0.55 + Math.sin(t * 1.5) * 0.03;
    dolly(s.stage.camera, t, 2.4, [0.6, 1.7, 8.6], [0, 0.4, 0], { push: 0.12, side: 0.8, fov: 36 }); },
  overlay(g, t, info, s) { const c = s.stage.camera, P = (x, y, z) => toScreen(V(x, y, z), c), kb = P(s.k.position.x, 0.45, -1.2), mb = P(-1, 1.0, 0.6);
    ageTag(g, t, { age: 'DAY 1', size: '2 m · our guess', fill: 0.12, at: 0 });
    leaderTag(g, t, [kb[0], kb[1]], [kb[0] + 220, kb[1] - 170], '4 m KAYAK', 0.7); leaderTag(g, t, [mb[0], mb[1]], [mb[0] - 200, mb[1] - 190], '2 m YOU', 0.5);
    sub(g, t, 'One day you\'ll outgrow a bus. Today, you\'re half a kayak.', 2.4); }
});
// n07 — reveal: fast pull-out finds the bay's king (name card)
shot('n07', {
  init(T) { const U = under(T), w = rival(U.st); w.rotation.y = -Math.PI / 2; return { stage: U.st, U, w }; },
  draw(s, t) { s.U.update(t + 6); s.w.pose(t, 'swim', 0.8); s.w.position.set(4 - t * 1.4, -1.2, -2);
    const k = ease.out(clamp(t / 0.9)), p = s.w.position; s.stage.camera.fov = 44; s.stage.camera.updateProjectionMatrix();
    s.stage.camera.position.set(p.x - 1.2 + k * 2, p.y + 0.3 + k * 0.6, p.z + lerp(1.6, 9, k)); s.stage.camera.lookAt(p.x - 0.6, p.y, p.z); },
  overlay(g, t) { nameTag(g, t, 'GREAT WHITE', '5 m · the bay\'s top hunter', { at: 0.3, y: E.H - 300 }); sub(g, t, 'And this bay already has a king.', 1.6); }
});
// n08 — he doesn't circle: straight at the camera, handheld shake
shot('n08', {
  init(T) { const U = under(T), w = rival(U.st); return { stage: U.st, U, w }; },
  draw(s, t) { s.U.update(t + 8); s.w.pose(t, 'swim', 1.6); s.w.position.set(0, -1, lerp(-10, -2.5, clamp(t / 1.6)));
    dolly(s.stage.camera, t, 1.6, [0.4, -0.7, 3], [0, -1, -5], { push: -0.1, side: 0.3, fov: 46, sh: 0.05 }); },
  overlay(g, t) { sub(g, t, 'He doesn\'t circle.', 1.6); }
});
// n09 — the bite: you twist, his teeth only catch your fin
shot('n09', {
  init(T) { const U = under(T), w = rival(U.st), b = U.st.add(shark('meg', { length: 2 })); w.rotation.y = Math.PI / 2; return { stage: U.st, U, w, b }; },
  draw(s, t) { s.U.update(t + 10); const k = ease.out(prog(t, 0.6, 1.0));
    s.b.position.set(3.4, -1 + k * 0.3, k * 1.6); s.b.rotation.y = Math.PI / 2 - k * 1.3; s.b.pose(t, 'swim', 1 + k * 2);
    s.w.bite(Math.sin(Math.PI * prog(t, 0.3, 1.1))).pose(t, 'swim', 1.4); s.w.position.set(lerp(-4, 0.4, ease.inOut(clamp(t / 1.1))), -1, 0);
    dolly(s.stage.camera, t, 2.2, [2, -0.6, 7], [1.5, -0.9, 0], { push: 0.2, side: -0.6, fov: 42, sh: t > 0.7 && t < 1.2 ? 0.08 : 0 }); },
  overlay(g, t) { stampBox(g, t, 'MISSED', E.W * 0.72, E.H * 0.22, { at: 1.0, color: RED, size: 72 }); sub(g, t, 'He bites. You twist. His teeth only catch your fin.', 2.2); }
});
// n10 — the mark: close on the hooked fin as he passes; he'll be back
shot('n10', {
  init(T) { const U = under(T), w = rival(U.st); w.rotation.y = Math.PI / 2; return { stage: U.st, U, w }; },
  draw(s, t) { s.U.update(t + 12); s.w.pose(t, 'swim', 0.9); s.w.position.set(-2.4 + t * 0.9, -2.4, 0);
    const f = s.w.position.clone().add(V(-0.25, 0.95, 0)), k = ease.inOut(clamp(t / 3.4)), c = s.stage.camera; c.fov = 38; c.updateProjectionMatrix();
    c.position.set(f.x - 1.6 + k * 1.2, f.y + 0.5, f.z + 4.4 - k * 1.4); c.lookAt(f); },
  overlay(g, t, info, s) { const [x, y] = toScreen(s.w.position.clone().add(V(-0.25, 0.95, 0)), s.stage.camera);
    leaderTag(g, t, [x, y], [x + 260, y - 180], 'HOOKED FIN', 0.6); stampBox(g, t, '"HOOK"', E.W * 0.26, E.H * 0.22, { at: 1.4, color: ORANGE, size: 80 });
    sub(g, t, 'Divers call him Hook. You\'ll meet him again.', 3.4); }
});
