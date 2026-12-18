// Cast sheet helper: castShot('a01', { model: 'cougar', length: 2.1, label: 'CINDER', sub: 'cougar · rival' }) shows one character
// on the studio floor with a slow orbit and a name card. Use build(T) instead of model for anything custom (return s with s.subject).
import * as THREE from 'three';
import { registerShot, E } from '/engine/core.js';
import { nameTag } from '/engine/hud2d.js';
import { creature } from '/project/scenes/models.js';
import { studio } from '/project/scenes/sets.js';

export function castShot(id, o) {
  registerShot(id, {
    kind: '3d',
    init(T) {
      const s = o.build ? o.build(T) : studio(T, { sky: o.sky });
      if (!s.subject) { s.subject = s.add(creature(o.model, { length: o.length || 1.5, ground: true, tint: o.tint })); s.subject.rotation.y = o.yaw ?? 0.6; }
      s.subject.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(s.subject, true); s.size = b.getSize(new THREE.Vector3()); s.mid = b.getCenter(new THREE.Vector3());
      return s;
    },
    draw(s, t, info) {
      if (s.subject.pose) s.subject.pose(t + (o.at || 0), o.clip);
      s.up.forEach(f => f(t));
      const r = Math.max(s.size.x, s.size.y * 1.6, s.size.z) * (o.zoom || 1.25), a = 0.7 + t * 0.12, c = s.stage.camera;
      c.position.set(s.mid.x + Math.sin(a) * r, s.mid.y + r * 0.28, s.mid.z + Math.cos(a) * r); c.lookAt(s.mid); c.fov = 36; c.updateProjectionMatrix();
    },
    overlay(g, t) { nameTag(g, t + 1, o.label, o.sub || '', {}); },
  });
}
