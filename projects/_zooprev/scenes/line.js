import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { registerShot, E, text } from '/engine/core.js';
import { creature } from '/project/scenes/models.js';
const N = ["p0","p1","p2","p3","p4","p5","p6","p7"];
const NEW = { otter_tax: 'NEW: Otter (fwild, scan)', orca_hd: 'NEW: Killer Whale (SDPM Esare)', orca_hd2: 'NEW: Killer Whale (cruiser0631)', hump_hd: 'NEW: High-Poly Humpback (K9239)', hump_hd2: 'NEW: Humpback (Mikhail1405)' };
N.forEach(n => registerShot(n, { kind: '3d',
  init(T) { const st = T.stage({ sky: ['#9fc4d8', '#40677c'], fog: false, keyColor: '#fff4e4', keyIntensity: 2.6, keyPos: [-4, 8, 6], ambient: 0.6, ambientSky: '#cfe4f0', shadowSize: 6, bloom: 0 });
    const pm = new THREE.PMREMGenerator(T.getRenderer()); st.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; st.scene.environmentIntensity = 0.7;
    const land = true, fl = /^fl/.test(n), a = st.add(fl ? (() => { const g = new THREE.Group(), m = creature('otter_swim', { length: 3, outline: false }); m.rotation.z = Math.PI; m.rotation.x = [0, 0.25, -0.25, 0.4][+n[2] - 1]; g.add(m); g.pose = () => g; return g; })() : creature('h3', { length: 3, ground: land, outline: false })); a.rotation.y = Math.PI / 2 - 0.5 + (n == 'fl4' ? 2.4 : 0);
    if (fl) { const w = st.add(new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({ color: '#2a6a80', transparent: true, opacity: 0.7, roughness: 0.2 }))); w.rotation.x = -Math.PI / 2; w.position.y = 0.05; }
    return { stage: st, a, land }; },
  draw(s, t) { s.a.pose(+n[1] * 0.25); const c = s.stage.camera; c.position.set(0.6, s.land ? 1.4 : 0.9, 4.6); c.lookAt(0, s.land ? 0.8 : 0, 0); c.fov = 40; c.updateProjectionMatrix(); },
  overlay(g) { text(g, NEW[n] || n, E.W / 2, 80, { size: 56, color: NEW[n] ? '#ffd24a' : '#fff', weight: 900 }); }
}));
