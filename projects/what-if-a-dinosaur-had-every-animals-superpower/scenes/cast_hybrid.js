// Cast cards owned by the hybrid agent. Slots: animals a01-a16, people & props p01-p10, hybrid h01-h10 (2 s each, see story/shots.json).
import * as THREE from 'three';
import { registerShot } from '/engine/core.js';
import { nameTag } from '/engine/hud2d.js';
import { castShot } from '/project/scenes/castkit.js';
import { studio } from '/project/scenes/sets.js';
import { hybrid, HYBRID_LEN } from '/project/scenes/hybrid.js';
import { creature } from '/project/scenes/models.js';

const hybridLength = a => HYBRID_LEN[a];
// truck = park the pickup (people agent's model) beside Patch as the size check; the card frames both
const card = (id, label, sub, o, truck = false, yaw = -0.55) => castShot(id, { label, sub, clip: 'loopIdle_', build: T => {
  const s = studio(T), g = new THREE.Group(), h = g.add(hybrid(o)) && g.children[0]; h.rotation.y = yaw; g.pose = (t, c) => h.pose(t, c);
  if (truck) try { const k = creature('pickup', { length: 5.8, ground: true }), L = hybridLength(o.age);
    k.rotation.y = yaw; k.position.set(Math.sin(yaw), 0, Math.cos(yaw)).multiplyScalar(L * 0.55 + 3.4).add(new THREE.Vector3(-Math.cos(yaw), 0, Math.sin(yaw)).multiplyScalar(1.2)); g.add(k); } catch (e) { /* no pickup model: card shows Patch alone */ }
  s.subject = s.add(g); return s; } });
card('h01', 'PATCH · HATCHLING', 'night one · size of a side mirror', { age: 'hatchling' });
card('h02', 'PATCH · AGE 1', "sees over the pickup's hood", { age: 1 }, true);
card('h03', 'PATCH · AGE 3', 'as long as the pickup', { age: 3 }, true);
card('h04', 'PATCH · ADULT', 'two pickups long · heavier than three', { age: 'adult' }, true);
card('h05', 'POWER 1 · BLUE', 'the failed rock', { age: 1, skin: 'blue' });
card('h06', 'POWER 1 · ROCK', 'cuttlefish skin', { age: 'adult', skin: 'rock' });
card('h07', 'POWER 1 · SNOW ON ROCK', 'the last night', { age: 'adult', skin: 'snow' });
card('h08', 'POWER 4 · SEE-THROUGH', 'ribs and a backpack-sized liver', { age: 3, skin: 'clear' });

// close-up on the head and the neck patch, from the left
const lens = (id, label, sub, build, aim) => registerShot(id, {
  kind: '3d',
  init(T) { const s = build(T); s.subject.updateMatrixWorld(true); return s; },
  draw(s, t) {
    if (s.subject.pose) s.subject.pose(t, 'loopIdle_'); s.subject.updateMatrixWorld(true);
    const [mid, r, a0] = aim(s), a = a0 + t * 0.08, c = s.stage.camera;
    c.position.set(mid.x + Math.sin(a) * r, mid.y + r * 0.22, mid.z + Math.cos(a) * r); c.lookAt(mid); c.fov = 34; c.updateProjectionMatrix();
  },
  overlay(g, t) { nameTag(g, t + 1, label, sub, {}); },
});
lens('h09', 'HEAT PITS + NECK PATCH', 'close-up', T => { const s = studio(T); s.subject = s.add(hybrid({ age: 3 })); s.subject.rotation.y = -0.3; return s; },
  s => { const P = s.subject.parts, h = P.head.getWorldPosition(new THREE.Vector3()), n = P.patch.getWorldPosition(new THREE.Vector3()); return [h.lerp(n, 0.5), 2.6, 1.25]; });

// the egg: built, not laid. A lab block, a cracked shell, the hatchling's head out of the top
lens('h10', 'THE EGG', 'built, not laid', T => {
  const s = studio(T), M = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, metalness: 0, ...o }), g = new THREE.Group();
  const bench = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 0.7), M('#5d6670')); bench.position.y = 0.4; const top = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.04, 0.74), M('#e9ecee')); top.position.y = 0.82;
  const eg = new THREE.SphereGeometry(0.13, 40, 24, 0, Math.PI * 2, 0.62, Math.PI - 0.62), p = eg.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0.095) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, y - 0.018 * Math.abs(Math.sin(a * 7))); } } // jagged crack line
  eg.computeVertexNormals(); const egg = new THREE.Mesh(eg, M('#efe8da', { side: THREE.DoubleSide })); egg.scale.set(1, 1.3, 1); egg.position.y = 0.84 + 0.13 * 1.3; egg.castShadow = true;
  for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.025 + 0.01 * (i % 2), 3 + (i % 3)), M('#efe8da', { side: THREE.DoubleSide })); f.rotation.set(-Math.PI / 2, 0, i * 1.3); f.position.set(-0.25 + i * 0.07 + (i > 2 ? 0.18 : 0), 0.845, 0.12 - (i % 2) * 0.2); g.add(f); }
  const hatch = hybrid({ age: 'hatchling' }); hatch.scale.multiplyScalar(0.62); hatch.rotation.x = -1.25; hatch.position.set(0, 0.84 + 0.04, 0.02);
  g.add(bench, top, egg, hatch); s.add(g); g.updateMatrixWorld(true);
  const hp = hatch.parts.head.getWorldPosition(new THREE.Vector3()); hatch.position.add(new THREE.Vector3(-hp.x, egg.position.y + 0.2 - hp.y, -hp.z)); // head just over the crack
  s.subject = hatch; s.egg = egg; return s;
}, s => [s.egg.position.clone().add(new THREE.Vector3(0, 0.1, 0)), 0.8, 0.5]);
