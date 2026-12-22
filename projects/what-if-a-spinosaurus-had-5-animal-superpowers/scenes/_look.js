// look tests: the sample picture, rebuilt in the video engine
import * as THREE from 'three';
import { registerShot } from '/engine/core.js';
import { creature } from '/project/scenes/models.js';
import { river, rings } from '/project/scenes/river.js';
import { cam } from '/project/scenes/sets.js';
const L = 14, WL = 0.189 * L; // waterline: head, back and sail out, legs under
const hero = (id, p, l, o) => registerShot(id, { kind: '3d',
  init(T) { const W = river(T, { look: 'dawn' }), s = { stage: W.st, W }; s.h = W.add(creature('spino', { length: L, ground: true })); s.h.rotation.y = -Math.PI * 0.32; s.h.position.y = -WL; const f = new THREE.Vector3(0, 0, L * 0.45).applyAxisAngle(new THREE.Vector3(0, 1, 0), s.h.rotation.y); s.r = rings(W, f.x, f.z); return s; },
  draw(s, t, i) { s.W.tick(i.globalT); s.r(i.globalT); s.h.pose(i.globalT * 0.7, 'Swim'); s.h.position.y = -WL + Math.sin(i.globalT * 0.9) * 0.05; cam(s, t, i, p, l, o); } });
hero('look1', [2.5, 1.0, 13.5], [-0.6, 1.5, 0], { push: 0.1, side: 0.8, fov: 42 });
hero('look2', [-6.5, 0.7, 8.6], [-4.2, 0.8, 2.6], { push: 0.1, side: 0.5, fov: 34 });
