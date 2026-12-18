// Every model is a free 3D model (CC BY, see input/models/CREDITS.txt).
// creature(name, { length, outline, color, ground }) -> Group facing +z, centred on the body (feet at y=0 with ground), length in metres,
// with .pose(t, clip, speed) and .bite(k). shark(kind) keeps the old API ('meg' | 'gw').
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const PI = Math.PI;
// yaw turns the file's head direction (measured on the posed model) to +z
import { SPEC_ANIMALS } from '/project/scenes/spec_animals.js';
import { SPEC_PEOPLE } from '/project/scenes/spec_people.js';
import { SPEC_HYBRID } from '/project/scenes/spec_hybrid.js';
const SPEC = {
  trex: { file: 'trex', yaw: 0, axis: 'z' },                 // dinomaster, CC BY (base body of the hybrid)
  boy: { file: 'boy', yaw: 0, tall: 1 }, granny: { file: 'granny', yaw: 0, tall: 1 }, ranger: { file: 'ranger', yaw: 0, tall: 1 }, sci: { file: 'sci', yaw: 0, tall: 1 }, // ryleyforwood, CC BY (rigged man, repaints)
  goat: { file: 'goat', yaw: 0, clip: /walk/i },            // dinomaster, CC BY (sets.js helpers reference it)
  ...SPEC_ANIMALS, ...SPEC_PEOPLE, ...SPEC_HYBRID,
};

function snowCoat(tex) { // leopard -> snow leopard: drop the orange, lift the coat to smoky white, keep the dark rosettes
  const im = tex.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const l = (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) / 255, v = l < 0.22 ? l * 0.9 : 0.55 + 0.45 * Math.min(1, l * 1.2); p[i] = 255 * v * 0.97; p[i + 1] = 255 * v * 0.97; p[i + 2] = 255 * v; }
  g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = tex.flipY; return t;
}
async function load(sp) {
  const g = await new GLTFLoader().loadAsync(`/project/input/models/${sp.file}.glb`), pj = g.parser.json, meshes = [];
  if (sp.rx) g.scene.rotation.x = sp.rx; // a file lying on its back: stand it up before measuring
  g.scene.traverse(o => o.isMesh && meshes.push(o));
  for (const o of meshes) {
    const fix = async m => {
      const mi = g.parser.associations.get(m)?.materials, sg = pj.materials[mi]?.extensions?.KHR_materials_pbrSpecularGlossiness;
      let map = m.map;
      if (sg?.diffuseTexture) map = await g.parser.getDependency('texture', sg.diffuseTexture.index); // three.js dropped spec-gloss
      if (map) { map.colorSpace = THREE.SRGBColorSpace; map.flipY = false; }
      if (map && sp.snow) map = snowCoat(map);
      const c = (m.color || new THREE.Color(1, 1, 1)).clone().multiplyScalar(sp.bright || 1);
      // metalness 0: some files say metallic 1 and render black; alphaTest keeps cut-outs without sorting problems
      for (const k of ['normalMap', 'roughnessMap', 'aoMap']) if (m[k]) m[k].flipY = false;
      return new THREE.MeshStandardMaterial({ map, color: c, roughness: sp.rough ?? (m.roughnessMap ? 1 : 0.82), metalness: 0, normalMap: m.normalMap || null, roughnessMap: sp.rough ? null : m.roughnessMap || null, aoMap: m.aoMap || null, side: THREE.DoubleSide, alphaTest: sp.alpha || (m.transparent || m.alphaTest ? 0.5 : 0), vertexColors: !!m.vertexColors });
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
  const len = sp.tall ? size.y : sp.axis ? size[sp.axis] : Math.abs(Math.sin(sp.yaw)) > 0.5 ? size.x : size.z;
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
  const tint = o.tint ?? sp.tint;
  meshes.forEach(x => { if (tint) { const ms = [].concat(x.material).map(m => { m = m.clone(); m.color.multiply(new THREE.Color(tint)); return m; }); x.material = Array.isArray(x.material) ? ms : ms[0]; }
    if (o.color) x.material = new THREE.MeshStandardMaterial({ color: o.color, roughness: 0.7, side: THREE.DoubleSide });
    if (o.ink) { /* realistic look: no ink outline unless asked */ x.geometry.computeBoundingBox(); const s = x.geometry.boundingBox.getSize(new THREE.Vector3()); inkOutline(x, Math.max(s.x, s.y, s.z) * (o.outline ?? 0.006), o.lineColor || '#0b0f14'); } });
  const mixer = new THREE.AnimationMixer(m), acts = Object.fromEntries(t.clips.map(c => [c.name, mixer.clipAction(c)]));
  const pick = c => (c && (acts[c] || Object.values(acts).find(a => new RegExp(c, 'i').test(a.getClip().name)))) || (t.clip && acts[t.clip.name]);
  const jaw = sp.jaw && m.getObjectByName(sp.jaw);
  let open = 0;
  root.pose = (tt, clip, speed = 1) => { const a = pick(clip); if (a) { mixer.stopAllAction(); a.play(); const d = a.getClip().duration; mixer.setTime(d < 0.5 ? d * 0.98 : Math.max(0, tt) * speed); /* short clips are held poses (the dog sit), not loops */ } if (jaw && open) jaw.rotateZ(-open * 0.7); return root; };
  root.bite = k => { open = k; return root; }; // call before pose(); 0 = shut, 1 = wide open
  root.parts = { jaw, mixer, turn };
  root.pose(0);
  if (sp.posed) { /* the file's bind pose is not its animated size (osgjs bone scale): fit length 1 along z and feet/centre from the posed mesh */
    const L = root.scale.x; root.scale.setScalar(1); root.updateMatrixWorld(true);
    let b = new THREE.Box3().setFromObject(root, true); turn.scale.multiplyScalar(1 / (b.max.z - b.min.z)); root.updateMatrixWorld(true);
    b = new THREE.Box3().setFromObject(root, true); const c = b.getCenter(new THREE.Vector3());
    turn.position.x -= c.x; turn.position.z -= c.z; turn.position.y -= o.ground ? b.min.y : c.y; root.scale.setScalar(L);
  }
  return root;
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
