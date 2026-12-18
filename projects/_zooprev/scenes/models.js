// Every animal is a free 3D model (CC BY, see input/models/credits.txt).
// creature(name, { length, outline, color, ground }) -> Group facing +z, centred on the body (feet at y=0 with ground), length in metres,
// with .pose(t, clip, speed) and .bite(k). shark(kind) keeps the old API ('meg' | 'gw').
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const PI = Math.PI;
// yaw turns the file's head direction (measured on the posed model) to +z
const SPEC = {
  meg: { file: 'megalodon', yaw: 0, clip: /swim/i, jaw: 'Jaw6_2' },
  gw: { file: 'great_white', yaw: 0, clip: /swim/i, jaw: 'Jaw6_6' },
  otter: { file: 'otter_swim', yaw: -PI / 2 },                        // the old 'otter' file was a flat disc with a picture; use the real 3D otter
  otter_swim: { file: 'otter_swim', yaw: -PI / 2 },
  orca: { file: 'orca_hd', yaw: 0 },                     // detailed static model (SDPM Esare)
  humpback: { file: 'hump_hd', yaw: PI / 2 },             // detailed static model (K9239)
  gray_whale: { file: 'gray_whale', yaw: PI / 2 },
  sea_lion: { file: 'sea_lion', yaw: PI },
  elephant_seal: { file: 'elephant_seal', yaw: PI / 2 },
  squid: { file: 'squid', yaw: PI },                      // mantle first
  fish: { file: 'fish', yaw: PI },
  mammoth: { file: 'mammoth', yaw: PI },
  titanoboa: { file: 'titanoboa', yaw: 0, clip: /idle/i },
  spinosaurus: { file: 'spinosaurus', yaw: 0, bright: 1.9 }, // its texture is very dark brown
  otter_tax: { file: 'otter_tax', yaw: 0 }, otter_hd: { file: 'otter_hd', yaw: 0 },
  orca_hd: { file: 'orca_hd', yaw: 0 }, orca_hd2: { file: 'orca_hd2', yaw: 0 }, hump_hd: { file: 'hump_hd', yaw: 0 }, hump_hd2: { file: 'hump_hd2', yaw: 0 },
  // props and people (tall: length = height)
  kayak: { file: 'kayak', yaw: 0 }, boat: { file: 'boat', yaw: PI / 2 },
  heli: { file: 'heli', yaw: PI / 2 }, tooth: { file: 'tooth', yaw: PI / 2, tall: 1 },
  burger: { file: 'burger', yaw: 0, tall: 1 }, tub: { file: 'tub', yaw: PI / 2 },
  p_cap: { file: 'p_cap', yaw: 0, tall: 1 },
  h1: { file: 'h1', yaw: 0, tall: 1 }, h2: { file: 'h2', yaw: 0, tall: 1 }, h3: { file: 'h3', yaw: 0, tall: 1 }, h4: { file: 'h4', yaw: 0, tall: 1 }, h5: { file: 'h5', yaw: 0, tall: 1 },
};

async function load(sp) {
  const g = await new GLTFLoader().loadAsync(`/project/input/models/${sp.file}.glb`), pj = g.parser.json, meshes = [];
  g.scene.traverse(o => o.isMesh && meshes.push(o));
  for (const o of meshes) {
    const fix = async m => {
      const mi = g.parser.associations.get(m)?.materials, sg = pj.materials[mi]?.extensions?.KHR_materials_pbrSpecularGlossiness;
      let map = m.map;
      if (sg?.diffuseTexture) map = await g.parser.getDependency('texture', sg.diffuseTexture.index); // three.js dropped spec-gloss
      if (map) { map.colorSpace = THREE.SRGBColorSpace; map.flipY = false; }
      const c = (m.color || new THREE.Color(1, 1, 1)).clone().multiplyScalar(sp.bright || 1);
      // metalness 0: some files say metallic 1 and render black; alphaTest keeps cut-outs without sorting problems
      for (const k of ['normalMap', 'roughnessMap', 'aoMap']) if (m[k]) m[k].flipY = false;
      return new THREE.MeshStandardMaterial({ map, color: c, roughness: m.roughnessMap ? 1 : 0.55, metalness: 0, normalMap: m.normalMap || null, roughnessMap: m.roughnessMap || null, aoMap: m.aoMap || null, side: THREE.DoubleSide, alphaTest: sp.alpha || (m.transparent || m.alphaTest ? 0.5 : 0), vertexColors: !!m.vertexColors });
    };
    o.material = Array.isArray(o.material) ? await Promise.all(o.material.map(fix)) : await fix(o.material);
    o.frustumCulled = false; o.castShadow = true;
  }
  const clips = g.animations, clip = clips.find(c => sp.clip ? sp.clip.test(c.name) : true);
  // measure on the pose we play (the bind pose can lie along another axis)
  let mx; if (clip) { mx = new THREE.AnimationMixer(g.scene); mx.clipAction(clip).play(); mx.setTime(0); }
  g.scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(g.scene, true), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  if (mx) mx.stopAllAction();
  const len = sp.tall ? size.y : Math.abs(Math.sin(sp.yaw)) > 0.5 ? size.x : size.z;
  return { scene: g.scene, clips, clip, k: 1 / len, c, h: size.y / len };
}
const T = Object.fromEntries(await Promise.all(Object.entries(SPEC).map(async ([n, sp]) => [n, await load(sp)])));

function inkOutline(mesh, width, color) {
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = sh => { sh.uniforms.lw = { value: width }; sh.vertexShader = 'uniform float lw;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * lw;'); };
  let o; if (mesh.isSkinnedMesh) { o = new THREE.SkinnedMesh(mesh.geometry, m); o.bind(mesh.skeleton, mesh.bindMatrix); } else o = new THREE.Mesh(mesh.geometry, m);
  o.frustumCulled = false; mesh.add(o); return o;
}

export function creature(name, o = {}) {
  const t = T[name], sp = SPEC[name], root = new THREE.Group(), turn = new THREE.Group(), m = SkeletonUtils.clone(t.scene);
  m.position.set(-t.c.x, -t.c.y, -t.c.z); turn.add(m); turn.scale.setScalar(t.k); turn.rotation.y = sp.yaw; root.add(turn);
  if (o.ground) turn.position.y = t.h / 2; // feet on y = 0
  root.scale.setScalar(o.length || 2);
  const meshes = []; m.traverse(x => { if (x.isMesh) meshes.push(x); });
  meshes.forEach(x => { if (o.color) x.material = new THREE.MeshStandardMaterial({ color: o.color, roughness: 0.7, side: THREE.DoubleSide });
    if (o.ink) { /* realistic look: no ink outline unless asked */ x.geometry.computeBoundingBox(); const s = x.geometry.boundingBox.getSize(new THREE.Vector3()); inkOutline(x, Math.max(s.x, s.y, s.z) * (o.outline ?? 0.006), o.lineColor || '#0b0f14'); } });
  const mixer = new THREE.AnimationMixer(m), acts = Object.fromEntries(t.clips.map(c => [c.name, mixer.clipAction(c)]));
  const pick = c => (c && (acts[c] || Object.values(acts).find(a => new RegExp(c, 'i').test(a.getClip().name)))) || (t.clip && acts[t.clip.name]);
  const jaw = sp.jaw && m.getObjectByName(sp.jaw);
  let open = 0;
  root.pose = (tt, clip, speed = 1) => { const a = pick(clip); if (a) { mixer.stopAllAction(); a.play(); mixer.setTime(Math.max(0, tt) * speed); } if (jaw && open) jaw.rotateZ(-open * 0.7); return root; };
  root.bite = k => { open = k; return root; }; // call before pose(); 0 = shut, 1 = wide open
  root.parts = { jaw, mixer, turn };
  root.pose(0); return root;
}
export const shark = (kind = 'meg', o = {}) => creature(kind, o);

// a school of small fish (sardines/anchovies): n clones circling the group's origin. .swim(t)
export function school(n = 120, { r = 3, length = 0.22 } = {}) {
  const g = new THREE.Group(), F = [];
  for (let i = 0; i < n; i++) { const f = creature('fish', { length: length * (0.85 + ((i * 37) % 10) / 30), outline: false }); f.ph = i * 2.399; f.rr = r * (0.55 + ((i * 53) % 100) / 220); f.yy = (((i * 71) % 100) / 100 - 0.5) * r * 0.7; g.add(f); F.push(f); }
  g.swim = t => { for (const f of F) { const a = f.ph + t * (0.9 + 0.3 / f.rr); f.position.set(Math.cos(a) * f.rr, f.yy + Math.sin(t * 1.3 + f.ph) * 0.15, Math.sin(a) * f.rr); f.rotation.y = -a; } return g; };
  g.swim(0); return g;
}

// n instanced copies of a (static) model, e.g. 300 burgers: one draw call per mesh. at(i) -> [x, y, z]
export function grid(name, n, o, at) {
  const one = creature(name, { ...o, outline: false }), g = new THREE.Group(), d = new THREE.Object3D(), M = new THREE.Matrix4();
  one.updateMatrixWorld(true);
  one.traverse(x => { if (!x.isMesh) return; const im = new THREE.InstancedMesh(x.geometry, x.material, n);
    for (let i = 0; i < n; i++) { d.position.set(...at(i)); d.rotation.y = (i * 2.4) % 6.28; d.updateMatrix(); im.setMatrixAt(i, M.multiplyMatrices(d.matrix, x.matrixWorld)); }
    im.castShadow = true; im.frustumCulled = false; g.add(im); });
  return g;
}
