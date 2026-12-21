// gila() -> the Gila monster for section 6, about 0.45 m long, facing +z, feet at y = 0, with .pose(t) (breathing sway + tongue flick).
// shortcut: uses the CC BY low-poly model (AlicePandaArt) until a licensed full-body photo is confirmed; then this file swaps to the photo cut-out.
import * as THREE from 'three';
import { creature } from '/project/scenes/models.js';
export function gila(len = 0.45) {
  const g = new THREE.Group(), m = creature('gila', { length: len, ground: true }); g.add(m);
  g.pose = t => { m.rotation.y = Math.sin(t * 1.3) * 0.06; m.position.y = Math.max(0, Math.sin(t * 2.1)) * 0.004; m.scale.y = 1 + Math.sin(t * 2.4) * 0.02; return g; };
  return g;
}
