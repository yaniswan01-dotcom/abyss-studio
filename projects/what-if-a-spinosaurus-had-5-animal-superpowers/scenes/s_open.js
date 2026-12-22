// 0-10 s: the canoe that stops in the middle of the river
import * as THREE from 'three';
import { registerShot, clamp, ease, prog } from '/engine/core.js';
import { river, rings } from '/project/scenes/river.js';
import { canoe, spino } from '/project/scenes/cast.js';
import { cam } from '/project/scenes/sets.js';
const L = 14, WL = 0.189 * L, STOP = 1.5; // STOP: the word "stopped"
const shot = (id, d) => registerShot(id, { kind: '3d', ...d });
// metres travelled: gliding, then a hard stop with a small rebound
const glide = t => t < STOP ? -1.7 * (STOP - t) : 0.07 * Math.exp(-(t - STOP) * 5) * Math.sin((t - STOP) * 14);
const set = (T, o) => { const W = river(T, { look: 'dawn', ...o }), s = { stage: W.st, W }; s.c = W.add(canoe()); s.c.rotation.y = -Math.PI / 2; return s; }; // bow toward -x
const bob = (s, t, k = 1) => { s.c.position.y = Math.sin(t * 1.3) * 0.02 * k; s.c.rotation.z = Math.sin(t * 1.1) * 0.012 * k; };
shot('s1', { init(T) { const s = set(T); s.r = rings(s.W, -2.6, 0, { r: 7, every: 0.9, op: 0.3 }); return s; },
  draw(s, t, i) { const G = i.globalT; s.W.tick(G); s.r(Math.max(0, t - STOP)); bob(s, G); s.c.position.x = -glide(t); s.c.rotation.x = t > STOP ? 0.05 * Math.exp(-(t - STOP) * 4) * Math.sin((t - STOP) * 12) : 0; s.c.row(G, t < STOP ? 1 : Math.max(0, 1 - (t - STOP) * 4)); cam(s, t, i, [-5.2, 0.75, 5.4], [-0.4, 0.62, 0], { push: 0.12, side: 0.5, fov: 38, shake: t > STOP ? 0.02 * Math.exp(-(t - STOP) * 5) : 0 }); } });
shot('s2', { init(T) { return set(T); }, draw(s, t, i) { const G = i.globalT; s.W.tick(G); bob(s, G); s.c.row(G, 0, { look: 0.5 * Math.sin(t * 1.5) }); cam(s, t, i, [9, 7.5, 17], [0, 0.5, -3], { push: -0.12, side: 1.4, fov: 40 }); } });
shot('s3', { init(T) { return set(T); }, draw(s, t, i) { const G = i.globalT; s.W.tick(G); bob(s, G); const k = ease.inOut(prog(t, 0.15, 1.3)); s.c.row(G, 0, { lean: 0.55 * k, look: 0.9 * k }); s.c.rotation.x = 0.07 * k; cam(s, t, i, [0.1, 0.42, 2.7], [1.35, 0.72, 0], { push: 0.14, side: 0.3, fov: 36 }); } });
shot('s4', { init(T) { const s = set(T, { trees: false }); s.W.water.material.transparent = true; s.W.water.material.uniforms.alpha.value = 0.44;
    const d = s.W.add(spino(L * 1.05, { glow: 0 })); d.rotation.y = -Math.PI / 2 - 0.22; d.traverse(o => { if (o.isMesh) { o.castShadow = false; [].concat(o.material).forEach(m => { m.color.multiplyScalar(0.34); }); } }); s.d = d;
    const bed = s.W.add(new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshBasicMaterial({ color: '#56635a' }))); bed.rotation.x = -Math.PI / 2; bed.position.y = -9; return s; },
  draw(s, t, i) { const G = i.globalT; s.W.tick(G); bob(s, G); s.c.row(G, 0, { lean: 0.35 }); s.d.pose(G * 0.7, 'Swim'); s.d.position.set(0.4, -WL - 4.3 + 0.3 * t, 0); const c = s.stage.camera; c.up.set(0, 0, -1); c.fov = 40; c.updateProjectionMatrix(); c.position.set(0, 13 + t * 1.6, 0.6); c.lookAt(0, 0, 0); } });
shot('s5', { init(T) { const s = set(T); s.d = s.W.add(spino(L)); s.d.rotation.y = -Math.PI / 2; s.r = rings(s.W, 0.2, -4.6, { r: 9, every: 0.8, op: 0.35 }); return s; },
  draw(s, t, i) { const G = i.globalT, k = ease.out(clamp(t / 1.5)); s.W.tick(G); s.r(t + 0.5); bob(s, G, 2); s.c.row(G, 0, { lean: 0.35 * (1 - k), look: -1.0 * k }); s.d.pose(G * 0.7, 'Idle'); s.d.position.set(0.6, -WL - 3.9 + 2.9 * k, -4.6); cam(s, t, i, [-1.6, 0.8, 5.2], [0.3, 1.35, -2], { push: 0.1, side: 0.3, fov: 40 }); } });
