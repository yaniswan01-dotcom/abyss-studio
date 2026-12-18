// Loads the Smilodon GLB once (top-level await) and makes animated, outlined instances.
// Model: "Low poly saber-toothed cat (Smilodon fatalis)" by NHMLA, Sketchfab, CC BY-NC-SA (via Objaverse).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const GLTF = await new GLTFLoader().loadAsync('/project/input/models/smilodon.glb');
// three.js dropped KHR_materials_pbrSpecularGlossiness, so rebuild the material from the diffuse texture
const MAP = await GLTF.parser.getDependency('texture', 0); MAP.colorSpace = THREE.SRGBColorSpace; MAP.flipY = false;
const SKIN = new THREE.MeshStandardMaterial({ map: MAP, roughness: 0.78, metalness: 0, side: THREE.DoubleSide });
// smooth shading: average face normals of every vertex at the same position (ignores UV seams of the low-poly mesh)
function smoothNormals(g) { const P = g.attributes.position, I = g.index, N = new Float32Array(P.count * 3), acc = new Map(), key = i => `${P.getX(i).toFixed(4)},${P.getY(i).toFixed(4)},${P.getZ(i).toFixed(4)}`;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = c.clone(); const tri = I ? I.count / 3 : P.count / 3, at = k => (I ? I.getX(k) : k);
  for (let f = 0; f < tri; f++) { const i0 = at(f * 3), i1 = at(f * 3 + 1), i2 = at(f * 3 + 2); a.fromBufferAttribute(P, i0); b.fromBufferAttribute(P, i1); c.fromBufferAttribute(P, i2); n.subVectors(c, b).cross(a.clone().sub(b));
    for (const i of [i0, i1, i2]) { const k = key(i), v = acc.get(k) || [0, 0, 0]; v[0] += n.x; v[1] += n.y; v[2] += n.z; acc.set(k, v); } }
  const O = g.attributes.normal; // thin two-sided parts (mouth, sabres) cancel to a zero normal -> NaN in the shader -> bloom blacks the frame; keep the file's normal there
  for (let i = 0; i < P.count; i++) { const v = acc.get(key(i)), l = Math.hypot(...v); N.set(l > 1e-9 ? [v[0] / l, v[1] / l, v[2] / l] : O ? [O.getX(i), O.getY(i), O.getZ(i)] : [0, 1, 0], i * 3); }
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return g; }
GLTF.scene.traverse(o => { if (!o.isSkinnedMesh) return; o.geometry = smoothNormals(o.geometry); o.material = SKIN; });
const CLIP = Object.fromEntries(GLTF.animations.map(a => [a.name.replace('Sabertooth_', '').replace(' Cycle', ''), a])); // Idle 17.3 s, Roar 1.8 s, Walk 1.7 s
export const HEIGHT = 1.11, LENGTH = 1.95; // model units = metres, faces +z, feet at y = 0

// ink outline for a skinned mesh: back faces pushed out along the normal BEFORE skinning, so it follows the pose
function inkOutline(mesh, width, color) {
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = sh => { sh.uniforms.lw = { value: width }; m.userData.u = sh.uniforms.lw; sh.vertexShader = 'uniform float lw;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * lw;'); };
  const o = new THREE.SkinnedMesh(mesh.geometry, m); o.bind(mesh.skeleton, mesh.bindMatrix); o.frustumCulled = false; mesh.add(o); return o; // child of the mesh, so it shares the mesh's own transform
}

// smilodon({ scale, outline, color: '#fff' for a bone-white "skeleton" version }) -> Group with .pose(name, t, speed)
export function smilodon(o = {}) {
  const root = new THREE.Group(), m = SkeletonUtils.clone(GLTF.scene); root.add(m); root.scale.setScalar(o.scale || 1);
  m.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; x.frustumCulled = false; if (o.color) x.material = new THREE.MeshStandardMaterial({ color: o.color, roughness: 0.6, side: THREE.DoubleSide }); } });
  const skinned = []; m.traverse(x => x.isSkinnedMesh && skinned.push(x)); if (o.outline !== false) skinned.forEach(x => inkOutline(x, o.outline ?? 0.012, o.lineColor || '#120e0a'));
  const mixer = new THREE.AnimationMixer(m), acts = Object.fromEntries(Object.entries(CLIP).map(([k, c]) => [k, mixer.clipAction(c)]));
  root.pose = (name, t, speed = 1) => { for (const k in acts) acts[k].stop(); const a = acts[name]; a.play(); mixer.setTime(Math.max(0, t) * speed); return root; };
  root.pose('Idle', 0); return root;
}
