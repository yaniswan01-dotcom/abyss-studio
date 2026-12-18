// Cast cards owned by the animals agent. Slots: animals a01-a16, people & props p01-p10, hybrid h01-h10 (2 s each, see story/shots.json).
import * as THREE from 'three';
import { castShot } from '/project/scenes/castkit.js';
import { studio } from '/project/scenes/sets.js';
import { creature } from '/project/scenes/models.js';
import { animate } from '/project/scenes/animal_motion.js';

// studio card for animals smaller than the default camera near plane (0.1 m) can frame
const tiny = (model, length, tint) => T => { const s = studio(T); s.stage.camera.near = 0.002; s.subject = s.add(creature(model, { length, ground: true, tint })); s.subject.rotation.y = 1.4; return s; };
// card whose model is moved by animal_motion.js (static meshes): gait in place, near plane small enough for tiny animals
const moving = (model, length, gait, o = {}) => T => { const s = studio(T); s.stage.camera.near = 0.002;
  const c = s.add(creature(model, { length, ground: true })); c.rotation.y = 1.4; s.up.push(t => animate(c, t, { gait, ...o })); s.subject = c; return s; };

// Burned left ear tip for a creature() that faces +z (its left is +x): finds the highest front-left vertex of the opaque meshes
// (skips cut-out whiskers), on the current pose, and pins two dark blobs to the bone that moves that vertex, so the scorch walks with her.
// Call after creature(...) and before rotating it. Exported so shots can reuse it: scorchEar(cougarGroup).
export function scorchEar(c) {
  c.updateMatrixWorld(true);
  const v = new THREE.Vector3(), tip = new THREE.Vector3(0, -1e9, 0), b = new THREE.Box3().setFromObject(c), len = b.max.z - b.min.z;
  let host = null;
  c.traverse(m => { if (!m.isMesh || [].concat(m.material).some(x => x.alphaTest > 0 || x.transparent)) return;
    if (m.isSkinnedMesh) m.skeleton.update();
    const p = m.geometry.attributes.position, si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight;
    for (let i = 0; i < p.count; i++) {
      if (m.isSkinnedMesh) m.getVertexPosition(i, v); else v.fromBufferAttribute(p, i);
      v.applyMatrix4(m.matrixWorld);
      if (v.x > b.min.x + (b.max.x - b.min.x) * 0.52 && v.z > b.max.z - len * 0.13 && v.y > tip.y) {
        tip.copy(v); host = m;
        if (si) { let k = 0; for (let q = 1; q < 4; q++) if (sw.getComponent(i, q) > sw.getComponent(i, k)) k = q; host = m.skeleton.bones[si.getComponent(i, k)]; }
      } } });
  if (!host) return c;
  const burn = new THREE.MeshStandardMaterial({ color: '#1c130d', roughness: 1 }), ws = host.getWorldScale(new THREE.Vector3()).x;
  [[0, 0, 0, 0.022], [0, -0.018, 0.004, 0.018]].forEach(([x, y, z, r]) => { const d = new THREE.Mesh(new THREE.SphereGeometry(r * len / 2.2 / ws, 12, 8), burn); // sizes for a 2.2 m cat
    d.position.copy(host.worldToLocal(tip.clone().add(new THREE.Vector3(x, y, z).multiplyScalar(len / 2.2)))); host.add(d); });
  return c;
}
const cinder = T => { const s = studio(T), c = s.add(scorchEar(creature('cougar', { length: 2.2, ground: true }))); c.rotation.y = 1.4; s.subject = c; return s; };

castShot('a01', { build: cinder, label: 'CINDER', sub: 'cougar · the rival · burned left ear tip', zoom: 1.2 });
castShot('a02', { model: 'coyote', length: 1.2, yaw: 1.4, label: 'COYOTES', sub: 'the first danger', zoom: 1.4 });
castShot('a03', { build: moving('bison', 3.3, 'walk', { legs: 0.5 }), label: 'THE BISON BULL', sub: 'saves you by accident', zoom: 1.5 });
castShot('a04', { build: moving('pronghorn', 1.4, 'walk', { legs: 0.6 }), label: 'PRONGHORN', sub: 'fastest in North America · ~88 km/h' });
castShot('a05', { model: 'ranchdog', yaw: 1.4, length: 1.0, clip: 'Idle', label: 'RANCH DOG', sub: 'asleep on the porch', zoom: 1.4 });
castShot('a06', { model: 'calf', yaw: 1.4, length: 1.5, label: "RUBY'S CALVES", sub: 'the pasture', clip: 'Idle_01' });
castShot('a07', { build: moving('rabbit', 0.5, 'hop'), label: 'RABBIT', sub: "Cinder's dinner" });
castShot('a08', { build: moving('cuttlefish', 0.4, 'swim'), label: 'CUTTLEFISH', sub: 'power 1 · colour change' });
castShot('a09', { build: moving('rattlesnake', 0.55, 'rattle'), label: 'PRAIRIE RATTLESNAKE', sub: 'power 2 · heat pits', zoom: 1.8 });
castShot('a10', { build: moving('axolotl', 0.25, 'swim'), label: 'AXOLOTL', sub: 'power 3 · regrowth' });
castShot('a11', { build: moving('frog', 0.04, 'idle'), label: 'GLASS FROG', sub: 'power 4 · see-through', zoom: 1.7 });
castShot('a12', { build: tiny('mouse', 0.15), label: 'MOUSE', sub: 'glows in the dark', clip: 'Idle', zoom: 1.4 });
