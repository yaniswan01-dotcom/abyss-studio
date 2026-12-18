import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { registerShot, E, text } from '/engine/core.js';
const L = await (await fetch('/project/scenes/list.json')).json();
const G = await Promise.all(L.map(c => new GLTFLoader().loadAsync(`/project/input/glb/${c.uid}.glb`).catch(e => null)));
L.forEach((c, i) => registerShot(`z${String(i + 1).padStart(2, '0')}`, { kind: '3d',
  init(T) {
    const st = T.stage({ sky: '#e9e6df', fog: false, keyColor: '#fff', keyIntensity: 2.4, keyPos: [-3, 7, 5], ambient: 1.8, ambientSky: '#fff', shadowSize: 6, bloom: 0 });
    const g = G[i]; if (!g) return { stage: st, err: 1 };
    g.scene.traverse(o => { if (o.isMesh) { const ms = [].concat(o.material); ms.forEach(m => { m.metalness = 0; if (m.roughness !== undefined) m.roughness = Math.max(0.5, m.roughness); }); o.frustumCulled = false; } });
    let mixer; if (g.animations.length) { mixer = new THREE.AnimationMixer(g.scene); mixer.clipAction(g.animations.find(a => /swim|walk|idle|slither/i.test(a.name)) || g.animations[0]).play(); mixer.setTime(0); }
    g.scene.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g.scene, true), s = b.getSize(new THREE.Vector3()), ctr = b.getCenter(new THREE.Vector3());
    const k = 2 / Math.max(s.x, s.y, s.z); g.scene.scale.multiplyScalar(k); g.scene.position.sub(ctr.multiplyScalar(k)); st.add(g.scene);
    const ax = new THREE.AxesHelper(1.6); st.add(ax); return { stage: st, n: g.animations.map(a => a.name + ' ' + a.duration.toFixed(1)).join(' | ') };
  },
  draw(s, t) { const cam = s.stage.camera; if (t < 0.5) { cam.position.set(0, 4.5, 0.001); cam.up.set(0, 0, -1); } else { cam.position.set(0, 0.3, 4.5); cam.up.set(0, 1, 0); } cam.lookAt(0, 0, 0); cam.fov = 40; cam.updateProjectionMatrix(); },
  overlay(g, t, info, s) { text(g, c.label, E.W / 2, 70, { size: 56, color: '#222', weight: 900 }); text(g, s.err ? 'LOAD ERROR' : (t < 0.5 ? 'TOP: red=+x right, blue=+z down  ' : 'SIDE: +x right, +y up  ') + s.n, E.W / 2, E.H - 70, { size: 30, color: '#555', weight: 800 }); }
}));
