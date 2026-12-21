// TEMP cast lineup test (removed before the build)
import * as THREE from 'three';
import { registerShot } from '/engine/core.js';
import { creature } from '/project/scenes/models.js';
import { ruby } from '/project/scenes/people.js';
import { stgeorge, minivan } from '/project/scenes/stgeorge.js';
import { gila } from '/project/scenes/gila.js';
registerShot('zcast', { kind: '3d',
  init(T) { const W = stgeorge(T, { look: 'day' }), s = { stage: W.st, m: [] };
    const row = [['dilo', 7], ['coyote', 1.2], ['bighorn', 1.6], ['bull', 2.8], ['farmer', 1.75], ['trout', 0.6], ['rat', 0.3]];
    let x = -12; for (const [n, L] of row) { const c = W.add(creature(n, { length: L, ground: true })); c.position.set(x + Math.min(L, 3) / 2, 0, -8); c.rotation.y = Math.PI / 2; s.m.push([c, n]); const q = W.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#ffffff' }))); q.position.set(x + Math.min(L, 3) / 2, 0.5, -10); x += Math.min(L, 3) + 1.6; }
    const v = W.add(minivan()); v.position.set(x + 2.5, 0, -8); v.rotation.y = Math.PI / 2; const r = W.add(ruby(9)); r.position.set(x + 6.5, 0, -8); const g = W.add(gila()); g.position.set(x + 7.6, 0, -8); g.rotation.y = Math.PI / 2; s.g = g;
    return s; },
  draw(s, t, i) { s.m.forEach(([m]) => m.pose(t)); s.g.pose(t); const c = s.stage.camera; c.position.set(2, 3, 9); c.lookAt(2, 1, -8); c.fov = 60; c.updateProjectionMatrix(); },
});
