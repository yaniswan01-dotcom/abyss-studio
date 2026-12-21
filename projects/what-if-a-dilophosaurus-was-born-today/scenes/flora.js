/**
 * Hell Creek vegetation (flora agent). Stylised-realistic, matte, procedural (canvas textures, no downloads). 1 unit = 1 m, base at y = 0.
 * look: 'day' | 'dawn' | 'dusk' | 'night' (darkens the colours for night/dusk, like montana.js). seed: any integer (same seed = same plant).
 *
 *   juniper(h = 4, { seed, look })   -> THREE.Group  Rocky Mountain juniper: twisted shaggy trunks, clumpy blue-green sprays, dead grey limbs. Casts shadows.
 *   pine(h = 9, { seed, look })      -> THREE.Group  ponderosa pine: orange plated bark, whorled limbs, tufted needle clusters, open crown. Casts shadows.
 *   sage(s = 0.8, { seed, look })    -> THREE.Group  big sagebrush, ~s m wide x 0.65 s tall, woody stems + silver-green tufts. Casts shadows only if s > 1.2.
 *   forest(kind, pts, { look, seed, cast }) -> THREE.Group of InstancedMeshes: the fast path for many plants (60 trees / 600 sage = a handful of draw calls).
 *       kind 'juniper' | 'pine' | 'sage'; pts = [[x, z, size?, y?], ...] (size = h for trees, s for sage; default = the kind's default x 0.75..1.25).
 *   grassField(area, count, { seed, look, avoid, flowers = true, yucca = true, tall = 1 }) -> THREE.Group
 *       instanced prairie bunch grass (gold/green blades), patchy; plus wildflowers (count/25) and yucca rosettes (count/250).
 *       area = [w, d] centred on the group origin, or [x0, z0, x1, z1]; avoid = [[x, z, r], ...] or (x, z) => true to skip. Receives shadows only.
 *   straw(area, count = 2500, { seed, look }) -> THREE.Group  loose straw strands + clumps on a straw mat. area = radius (round bed) or [w, d].
 *   FLORA_TIME  shared uniform { value } driving the wind sway of every flora material.
 *   florAnimate(t)  call once per frame from draw(s, t) (any running time in seconds) to make foliage and grass sway gently.
 *   FLORA_READY = true
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvasTex } from '/engine/three-kit.js';
import { rng } from '/engine/core.js';

export const FLORA_READY = true;
export const FLORA_TIME = { value: 0 };
export function florAnimate(t) { FLORA_TIME.value = t; }

const DIM = { day: 1, dawn: 0.9, dusk: 0.85, night: 0.5 };
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------- materials: wind sway in the vertex shader (attribute wind = 0 at the base .. ~1 at the top), optional no-flip normals for leaf cards
function sway(m, amp, flip = false) {
  m.onBeforeCompile = sh => {
    sh.uniforms.uFT = FLORA_TIME; sh.uniforms.uAmp = { value: amp };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float wind;\nuniform float uFT;\nuniform float uAmp;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec4 o = vec4(0.0, 0.0, 0.0, 1.0);
      #ifdef USE_INSTANCING
        o = instanceMatrix * o;
      #endif
        o = modelMatrix * o; float ph = o.x * 0.37 + o.z * 0.29; float w = wind * uAmp;
        float g = sin(uFT * 1.6 + ph) * 0.7 + sin(uFT * 3.7 + ph * 2.3 + position.y * 3.0 + position.x * 2.0) * 0.3;
        transformed.x += g * w; transformed.z += sin(uFT * 1.2 + ph * 1.7) * w * 0.6; }`);
    if (flip) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''));
  };
  m.customProgramCacheKey = () => 'flora' + (flip ? 1 : 0);
  return m;
}
const MATS = new Map();
function fmat(key, look, make) {
  const k = key + '|' + look; if (!MATS.has(k)) { const m = make(); m.color.multiplyScalar(DIM[look] ?? 1); MATS.set(k, m); } return MATS.get(k);
}
const std = o => new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, vertexColors: true, ...o });

// ---------- canvas textures (painted once)
const TEX = {};
const tex = (k, w, h, draw, rep) => TEX[k] ||= canvasTex(w, h, draw, rep);
const pick = (R, a) => a[(R() * a.length) | 0];
function barkJ() {
  return tex('barkJ', 256, 512, (g, w, h) => {
    const R = rng(11); g.fillStyle = '#6a5d52'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { /* long fibrous strips, slightly wavy */
      const x = R() * w, wd = 2 + R() * 7, c = pick(R, ['#8f8275', '#57493f', '#a39888', '#463a32', '#7a6a5c', '#b0a596']);
      g.strokeStyle = c; g.globalAlpha = 0.5 + R() * 0.5; g.lineWidth = wd; g.beginPath(); let y = R() * h - 60, xx = x; g.moveTo(xx, y);
      for (let k = 0; k < 6; k++) { y += 20 + R() * 40; xx += (R() - 0.5) * 8; g.lineTo(xx, y); } g.stroke();
    }
    g.globalAlpha = 1; g.strokeStyle = '#2e2520'; for (let i = 0; i < 40; i++) { const x = R() * w; g.lineWidth = 1 + R() * 2; g.beginPath(); g.moveTo(x, R() * h); g.lineTo(x + (R() - 0.5) * 10, R() * h); g.stroke(); }
  }, [1, 1]);
}
function barkP() {
  return tex('barkP', 256, 512, (g, w, h) => {
    const R = rng(23); g.fillStyle = '#2c1a12'; g.fillRect(0, 0, w, h);
    for (let y = -20; y < h + 20; y += 26 + R() * 18) for (let x = -10; x < w + 10; x += 30 + R() * 24) { /* jigsaw plates with lighter rims */
      const pw = 22 + R() * 22, ph = 28 + R() * 34, c = pick(R, ['#b0683a', '#c47a45', '#9a5a32', '#d08c55', '#a86a44', '#8c5232']);
      g.fillStyle = c; g.beginPath(); const n = 7; for (let k = 0; k < n; k++) { const a = k / n * 6.28, r = 0.75 + R() * 0.25; g.lineTo(x + Math.cos(a) * pw / 2 * r, y + Math.sin(a) * ph / 2 * r); } g.closePath(); g.fill();
      g.strokeStyle = 'rgba(240,190,140,.35)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = 'rgba(60,30,15,.25)'; for (let k = 0; k < 4; k++) g.fillRect(x - pw / 3 + R() * pw / 2, y - ph / 3 + R() * ph / 2, 3 + R() * 5, 2);
    }
  }, [1, 1]);
}
function leafJ() {
  return tex('leafJ', 256, 256, (g, w, h) => {
    const R = rng(5); g.clearRect(0, 0, w, h); g.lineCap = 'round';
    const spray = (x, y, a, len, lw, d) => { /* forking scale-leaf branchlets */
      let px = x, py = y; g.lineWidth = lw; g.strokeStyle = pick(R, ['#5f7a6a', '#6f8a78', '#4c6656', '#7f9a86', '#3e5648', '#87a08a']);
      g.beginPath(); g.moveTo(px, py); for (let k = 0; k < 4; k++) { a += (R() - 0.5) * 0.5; px += Math.cos(a) * len / 4; py += Math.sin(a) * len / 4; g.lineTo(px, py); } g.stroke();
      if (d > 0) for (let k = 0; k < 3; k++) { const f = 0.3 + R() * 0.6; spray(x + (px - x) * f, y + (py - y) * f, a + (R() < 0.5 ? -1 : 1) * (0.5 + R() * 0.5), len * 0.55, lw * 0.7, d - 1); }
    };
    for (let i = 0; i < 16; i++) { const a = R() * 6.28, r = R() * 40; spray(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, a + (R() - 0.5), 70 + R() * 40, 7, 2); }
    for (let i = 0; i < 9; i++) { const x = w / 2 + (R() - 0.5) * 150, y = h / 2 + (R() - 0.5) * 150; g.fillStyle = '#6f80a8'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.fillStyle = '#b4c0d6'; g.beginPath(); g.arc(x - 1, y - 1, 2, 0, 7); g.fill(); }
  });
}
function leafP() {
  return tex('leafP', 256, 256, (g, w, h) => {
    const R = rng(9); g.clearRect(0, 0, w, h); g.lineCap = 'round';
    for (let b = 0; b < 4; b++) { /* needle bursts around short twigs */
      const cx = w / 2 + (R() - 0.5) * 80, cy = h / 2 + (R() - 0.5) * 60;
      for (let i = 0; i < 70; i++) { const a = R() * 6.28, l = 45 + R() * 70; g.strokeStyle = pick(R, ['#3f5a2a', '#4d6b31', '#5c7a38', '#35502a', '#6b8540', '#7a9048']); g.lineWidth = 1.5 + R() * 1.5; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + Math.cos(a) * l * 0.5, cy + Math.sin(a) * l * 0.5 - 6, cx + Math.cos(a) * l, cy + Math.sin(a) * l * 0.9); g.stroke(); }
      g.fillStyle = '#5a3a22'; g.beginPath(); g.arc(cx, cy, 5, 0, 7); g.fill();
    }
  });
}
function leafS() {
  return tex('leafS', 128, 128, (g, w, h) => {
    const R = rng(3); g.clearRect(0, 0, w, h);
    g.strokeStyle = '#6a5e4a'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2 + (R() - 0.5) * 90, h * 0.2 + R() * 40); g.stroke(); }
    for (let i = 0; i < 150; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * 52, x = w / 2 + Math.cos(a) * r, y = h * 0.48 + Math.sin(a) * r * 0.85; g.fillStyle = pick(R, ['#9aa88a', '#a9b598', '#8a9a7c', '#b8c2a6', '#7d8c70', '#c4ccb4']); g.beginPath(); g.ellipse(x, y, 2 + R() * 3, 4 + R() * 4, R() * 6.28, 0, 7); g.fill(); }
  });
}
function bladeTex() {
  return tex('blade', 64, 256, (g, w, h) => {
    const R = rng(7); g.fillStyle = '#d8d8d0'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,250,220' : '90,80,60'},${0.15 + R() * 0.25})`; g.fillRect(R() * w, 0, 1 + R() * 3, h); }
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(w / 2 - 2, 0, 4, h);
  });
}
function strawMat() {
  return tex('strawMat', 512, 512, (g, w, h) => {
    const R = rng(13); g.clearRect(0, 0, w, h); g.lineCap = 'round'; const ph = [R() * 6, R() * 6];
    for (let i = 0; i < 4200; i++) {
      const a = R() * 6.28, r = Math.pow(R(), 0.7) * w * 0.47 * (0.82 + 0.1 * Math.sin(a * 3 + ph[0]) + 0.08 * Math.sin(a * 7 + ph[1])), x = w / 2 + Math.cos(a) * r, y = h / 2 + Math.sin(a) * r, l = 10 + R() * 30, b = R() * 6.28;
      g.globalAlpha = Math.max(0, Math.min(1, 1.7 - r / (w * 0.3))); g.strokeStyle = pick(R, ['#d9b866', '#c9a552', '#e6cf8a', '#b8954a', '#a08048', '#8a7a5a']); g.lineWidth = 1.5 + R() * 2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); g.stroke();
    }
  });
}

// ---------- geometry builders (all carry position, normal, uv, color, wind)
function attrs(g, cols, winds) { g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.setAttribute('wind', new THREE.Float32BufferAttribute(winds, 1)); return g; }
const windAt = y => Math.pow(Math.max(0, y), 1.5);
// tapered, lumpy tube along points (r0 at the base -> r1 at the tip)
function limb(pts, r0, r1, col, R, rs = 6, lump = 0.12) {
  const curve = new THREE.CatmullRomCurve3(pts), ts = Math.max(3, (pts.length - 1) * 3), len = curve.getLength();
  const g = new THREE.TubeGeometry(curve, ts, 1, rs, false), p = g.attributes.position, uv = g.attributes.uv, P = v3(), q = v3(), cols = [], winds = [];
  const ph = R() * 9;
  for (let i = 0; i <= ts; i++) {
    curve.getPointAt(i / ts, P); const f = i / ts, r = r0 + (r1 - r0) * Math.pow(f, 0.8);
    for (let j = 0; j <= rs; j++) {
      const k = i * (rs + 1) + j; q.fromBufferAttribute(p, k).sub(P);
      const n = 1 + lump * Math.sin(j * 2.1 + ph + f * 7) * Math.sin(f * 11 + j);
      q.multiplyScalar(r * n).add(P); p.setXYZ(k, q.x, q.y, q.z);
      uv.setXY(k, j / rs, f * len / (6.28 * Math.max(r0, 0.004)) * 0.35);
      cols.push(col.r, col.g, col.b); winds.push(windAt(q.y));
    }
  }
  g.computeVertexNormals(); return attrs(g, cols, winds);
}
// leaf cards around a cluster centre: outward-facing quads with volumetric (spherical) normals
function cards(list) {
  const P = [], N = [], U = [], C = [], W = [], I = [], t = v3(), b = v3(), n = v3(), q = v3(), rnd = v3();
  list.forEach(({ c, cc, s, col, R, asp = 1, out = 0.8, up = 0.5 }) => {
    n.copy(c).sub(cc); if (n.lengthSq() < 1e-8) n.set(0, 1, 0); n.normalize().multiplyScalar(out).add(rnd.set(R() - 0.5, R() - 0.5 + 0.2, R() - 0.5)).normalize();
    t.set(R() - 0.5, R() - 0.5, R() - 0.5).cross(n).normalize(); b.copy(n).cross(t);
    const o = P.length / 3;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => {
      q.copy(c).addScaledVector(t, sx * s).addScaledVector(b, sy * s * asp); P.push(q.x, q.y, q.z);
      rnd.copy(q).sub(cc).normalize().add(v3(0, up, 0)).normalize(); N.push(rnd.x, rnd.y, rnd.z);
      U.push((sx + 1) / 2, (sy + 1) / 2); C.push(col.r, col.g, col.b); W.push(windAt(q.y));
    });
    I.push(o, o + 1, o + 2, o, o + 2, o + 3);
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return attrs(g, C, W);
}
// lumpy inner mass that fills the gaps between cards
function blob(c, r, col, R, sy = 0.8) {
  const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position, q = v3(), cols = [], winds = [], ph = R() * 9;
  for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i); const k = 1 + 0.25 * Math.sin(q.x * 9 + ph) * Math.cos(q.z * 8 + q.y * 5); q.multiplyScalar(k); q.y *= sy; q.add(c); p.setXYZ(i, q.x, q.y, q.z); cols.push(col.r, col.g, col.b); winds.push(windAt(q.y)); }
  g.computeVertexNormals(); return attrs(g, cols, winds);
}
const shadeCol = (hex, k) => new THREE.Color(hex).multiplyScalar(k);

// ---------- plant templates in unit size (trees: height 1; sage: width 1), cached per kind + variant
function juniperT(seed) {
  const R = rng(seed * 131 + 7), L = [], K = [], rr = a => (R() * 2 - 1) * a;
  function grow(p, d, len, r, depth, dead) {
    const pts = [p.clone()], q = p.clone(), dd = d.clone(), n = 4;
    for (let k = 0; k < n; k++) { dd.x += rr(0.4); dd.z += rr(0.4); dd.y += rr(0.25) + 0.04; dd.normalize(); q.addScaledVector(dd, len / n); pts.push(q.clone()); }
    L.push({ pts, r0: r, r1: r * 0.62, dead });
    if (depth === 0) { if (!dead) K.push({ p: q.clone(), r: 0.05 + R() * R() * 0.13 }); return; }
    const kids = 2 + (R() < 0.55 ? 1 : 0);
    for (let c = 0; c < kids; c++) {
      const at = pts[1 + ((R() * n) | 0)], a = R() * 6.28;
      const nd = dd.clone().multiplyScalar(0.7).add(v3(Math.cos(a), 0.35 + R() * 0.6, Math.sin(a)).multiplyScalar(0.8)).normalize();
      grow(at, nd, len * (0.62 + R() * 0.18) * (1.15 - Math.min(0.5, at.y)), r * 0.62, depth - 1, dead || (depth <= 2 && R() < 0.1));
    }
    if (!dead && depth <= 2) [2, 3].forEach(j => K.push({ p: pts[j].clone().add(v3(rr(0.05), 0.02, rr(0.05))), r: 0.05 + R() * R() * 0.1 }));
  }
  const nT = R() < 0.4 ? 2 : R() < 0.2 ? 3 : 1;
  for (let i = 0; i < nT; i++) { const a = R() * 6.28; grow(v3(Math.cos(a) * 0.03 * i, 0, Math.sin(a) * 0.03 * i), v3(rr(0.45) + Math.cos(a) * 0.2 * i, 1, rr(0.45) + Math.sin(a) * 0.2 * i).normalize(), 0.36 / (1 + i * 0.15), 0.04 / (1 + i * 0.25), 3, false); }
  for (let i = 0; i < 2; i++) { const a = R() * 6.28, b = L[(R() * Math.min(4, L.length)) | 0].pts[2]; grow(b, v3(Math.cos(a), 0.25, Math.sin(a)).normalize(), 0.22, 0.012, 1, true); } /* dead grey snags */
  return build(L, K, R, {
    bark: (l) => l.dead ? shadeCol('#c8c4bc', 0.9 + R() * 0.2) : shadeCol('#ffffff', 0.8 + R() * 0.3),
    card: () => shadeCol(pick(R, ['#b4c8c0', '#a6bcae', '#c0ccb4', '#9cb4ac', '#b8bca4']), 1), per: 190, size: [0.5, 0.85], core: ['#40564a', '#3a4e42', '#465442'], coreK: 0.42,
  });
}
function pineT(seed) {
  const R = rng(seed * 977 + 3), L = [], K = [], rr = a => (R() * 2 - 1) * a, tk = [];
  for (let k = 0; k <= 7; k++) { const y = k / 7; tk.push(v3(Math.sin(k * 0.9 + seed) * 0.012 + rr(0.006), y, Math.cos(k * 0.7 + seed) * 0.012 + rr(0.006))); }
  const at = y => { const f = y * 7, i = Math.min(6, f | 0); return tk[i].clone().lerp(tk[i + 1], f - i); };
  L.push({ pts: tk, r0: 0.03, r1: 0.004, dead: false }); L.push({ pts: [v3(0, 0, 0), v3(0, 0.05, 0), v3(0, 0.1, 0)], r0: 0.042, r1: 0.027, dead: false });
  for (let y = 0.3 + R() * 0.04; y < 0.95; y += 0.042 + R() * 0.03) {
    const n = 4 + ((R() * 2) | 0), a0 = R() * 6.28, f = (y - 0.3) / 0.68;
    for (let i = 0; i < n; i++) {
      if (R() < 0.2) continue;
      const a = a0 + i * 6.28 / n + rr(0.4), len = (0.06 + 0.2 * Math.pow(1 - f, 0.9)) * (0.65 + R() * 0.6), o = v3(Math.cos(a), 0, Math.sin(a)), b = at(y), dr = -0.12 * (1 - f);
      const pts = [b, b.clone().addScaledVector(o, len * 0.35).add(v3(0, dr * len + 0.01, 0)), b.clone().addScaledVector(o, len * 0.7).add(v3(rr(0.02), dr * len * 1.3 + 0.01, rr(0.02))), b.clone().addScaledVector(o, len).add(v3(rr(0.02), dr * len + 0.05 * len + 0.02, rr(0.02)))];
      L.push({ pts, r0: 0.003 + 0.006 * (1 - f), r1: 0.0015, dead: false });
      const c = new THREE.CatmullRomCurve3(pts);
      [0.35, 0.5, 0.64, 0.78, 0.9, 1].forEach((u, j) => { if (j < 3 && R() < 0.4) return; K.push({ p: c.getPointAt(u).add(v3(0, 0.01, 0)), r: 0.018 + R() * 0.014 + 0.01 * (1 - f) }); });
    }
  }
  K.push({ p: at(1).add(v3(0, 0.01, 0)), r: 0.045 }); K.push({ p: at(0.96).add(v3(0.02, 0, -0.01)), r: 0.04 });
  for (let i = 0; i < 6; i++) { const y = 0.1 + R() * 0.2, a = R() * 6.28, b = at(y), l = 0.03 + R() * 0.06; L.push({ pts: [b, b.clone().add(v3(Math.cos(a) * l * 0.5, -0.004, Math.sin(a) * l * 0.5)), b.clone().add(v3(Math.cos(a) * l, -0.012, Math.sin(a) * l))], r0: 0.004, r1: 0.0015, dead: true }); }
  return build(L, K, R, {
    bark: (l) => l.dead ? shadeCol('#b8b0a6', 0.9) : shadeCol('#ffffff', 0.85 + R() * 0.25),
    card: () => shadeCol(pick(R, ['#d0ccb0', '#c0c4a0', '#d8ccaa']), 0.62 + R() * 0.2), per: 320, size: [0.6, 0.95], core: ['#26321c', '#2c381c'], coreK: 0.3, out: 0.5, up: 0.5,
  });
}
function sageT(seed) {
  const R = rng(seed * 59 + 1), L = [], K = [], rr = a => (R() * 2 - 1) * a;
  for (let i = 0; i < 34; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * 0.42, top = 0.62 * Math.sqrt(Math.max(0.05, 1 - (d / 0.5) ** 2)); K.push({ p: v3(Math.cos(a) * d, top * (0.45 + R() * 0.55) + (R() < 0.15 ? 0.15 : 0), Math.sin(a) * d * 0.85), r: 0.06 + R() * 0.07, sy: 1.3 }); }
  for (let i = 0; i < 12; i++) { const e = K[(R() * K.length) | 0].p, m = e.clone().multiplyScalar(0.5); m.y = e.y * 0.25; L.push({ pts: [v3(rr(0.04), 0, rr(0.04)), m, e.clone().multiplyScalar(0.92)], r0: 0.024, r1: 0.006, dead: false }); }
  return build(L, K, R, {
    bark: () => shadeCol('#7a6a5a', 0.8 + R() * 0.3), barkTex: 'J',
    card: () => shadeCol(pick(R, ['#d8e0c8', '#c8d4b4', '#d4d8c0', '#bcc8a8']), 0.68 + R() * 0.2), per: 95, size: [0.85, 1.3], core: ['#525c46', '#5a624c'], coreK: 0.3, big: [v3(0, 0.14, 0), 0.16],
  }, true);
}
// skeleton -> { bark, leaf, core } geometries
function build(L, K, R, o, isSage = false) {
  let top = 0; if (!isSage) { K.forEach(k => top = Math.max(top, k.p.y + k.r)); L.forEach(l => l.pts.forEach(p => top = Math.max(top, p.y))); const s = 1 / top; L.forEach(l => { l.pts = l.pts.map(p => p.clone().multiplyScalar(s)); l.r0 *= s; l.r1 *= s; }); K.forEach(k => { k.p.multiplyScalar(s); k.r *= s; }); }
  const bark = mergeGeometries(L.map(l => limb(l.pts, l.r0, l.r1, o.bark(l), R, l.r0 > 0.02 ? 7 : 5, l.r0 > 0.02 ? 0.16 : 0.08)));
  const ctr = v3(); K.forEach(k => ctr.add(k.p)); ctr.divideScalar(K.length); const spread = Math.max(...K.map(k => Math.hypot(k.p.x - ctr.x, k.p.z - ctr.z))) || 1;
  const list = [], cores = [];
  K.forEach(k => {
    const ao = 0.6 + 0.4 * Math.min(1, Math.hypot(k.p.x - ctr.x, k.p.z - ctr.z) / spread * 0.8 + (k.p.y - ctr.y) * 1.2 + 0.25); /* fake occlusion: inner/lower clusters darker */
    const n = Math.max(4, Math.round(k.r * o.per)), tint = o.card();
    for (let i = 0; i < n; i++) {
      const d = v3(R() - 0.5, (R() - 0.5) * 0.8, R() - 0.5).normalize().multiplyScalar(k.r * Math.cbrt(R()) * 0.85); d.y *= k.sy || 1;
      list.push({ c: k.p.clone().add(d), cc: k.p, s: k.r * (o.size[0] + R() * (o.size[1] - o.size[0])), col: tint.clone().multiplyScalar(ao * (0.85 + R() * 0.25)), R, out: o.out ?? 0.8, up: o.up ?? 0.5 });
    }
    cores.push(blob(k.p, k.r * o.coreK, shadeCol(pick(R, o.core), ao), R));
  });
  if (o.big) cores.push(blob(o.big[0], o.big[1], shadeCol(o.core[0], 0.8), R, 0.65));
  return { bark, leaf: cards(list), core: mergeGeometries(cores), barkTex: o.barkTex };
}
const TPL = new Map();
const KIND = {
  juniper: { make: juniperT, def: 4, bark: barkJ, leaf: leafJ, amp: 0.012, cast: true, alpha: 0.45 },
  pine: { make: pineT, def: 9, bark: barkP, leaf: leafP, amp: 0.01, cast: true, alpha: 0.4 },
  sage: { make: sageT, def: 0.8, bark: barkJ, leaf: leafS, amp: 0.035, cast: false, alpha: 0.4 },
};
function parts(kind, variant, look) {
  const K = KIND[kind], key = kind + variant; if (!TPL.has(key)) TPL.set(key, K.make(variant + 1));
  const T = TPL.get(key);
  return [
    [T.bark, fmat(kind + 'bark', look, () => sway(std({ map: K.bark() }), K.amp))],
    [T.core, fmat(kind + 'core', look, () => sway(std({}), K.amp))],
    [T.leaf, fmat(kind + 'leaf', look, () => sway(std({ map: K.leaf(), alphaTest: K.alpha, side: THREE.DoubleSide }), K.amp, true))],
  ];
}
function one(kind, size, { seed = 1, look = 'day' } = {}, cast) {
  const g = new THREE.Group(); g.name = kind;
  parts(kind, Math.abs(seed | 0) % 8, look).forEach(([geo, m]) => { const me = new THREE.Mesh(geo, m); me.castShadow = cast; me.receiveShadow = true; g.add(me); });
  g.scale.setScalar(size); g.rotation.y = rng(seed * 3 + 1)() * 6.28; return g;
}
export const juniper = (h = 4, o = {}) => one('juniper', h, o, true);
export const pine = (h = 9, o = {}) => one('pine', h, o, true);
export const sage = (s = 0.8, o = {}) => one('sage', s, o, s > 1.2);

export function forest(kind, pts, { look = 'day', seed = 1, cast } = {}) {
  const K = KIND[kind], g = new THREE.Group(), R = rng(seed * 17 + 5), NV = 4, B = [...Array(NV)].map(() => []);
  pts.forEach(p => B[(R() * NV) | 0].push(p));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = v3(), P = v3(), Y = v3(0, 1, 0);
  B.forEach((b, vi) => {
    if (!b.length) return; const mats = b.map(([x, z, s, y = 0]) => { const k = s ?? K.def * (0.75 + R() * 0.5); Q.setFromAxisAngle(Y, R() * 6.28); return M.compose(P.set(x, y, z), Q, S.setScalar(k)).clone(); });
    parts(kind, (vi + (seed | 0) * NV) % 8, look).forEach(([geo, m]) => {
      const im = new THREE.InstancedMesh(geo, m, b.length); mats.forEach((mm, i) => im.setMatrixAt(i, mm));
      im.castShadow = cast ?? K.cast; im.receiveShadow = true; im.frustumCulled = false; g.add(im);
    });
  });
  return g;
}

// ---------- prairie grass
function rect(area) { return typeof area === 'number' ? [-area, -area, area, area] : area.length === 2 ? [-area[0] / 2, -area[1] / 2, area[0] / 2, area[1] / 2] : area; }
function blocker(avoid) { return typeof avoid === 'function' ? avoid : (x, z) => (avoid || []).some(([ax, az, ar]) => (x - ax) ** 2 + (z - az) ** 2 < ar * ar); }
// one bunch of tapered, bent blades; base darker, tips lighter; normals tilted up so the grass lights softly
function clumpGeo(R, nBl, hgt, pal) {
  const P = [], N = [], U = [], C = [], W = [], I = [], SEG = 4;
  for (let b = 0; b < nBl; b++) {
    const a = R() * 6.28, lean = 0.12 + R() * 0.55, h = hgt * (0.45 + R() * 0.65), w = 0.012 + R() * 0.012, ox = (R() - 0.5) * 0.12, oz = (R() - 0.5) * 0.12;
    const dx = Math.cos(a), dz = Math.sin(a), sx = -dz, sz = dx, col = new THREE.Color(pick(R, pal)), o = P.length / 3;
    for (let k = 0; k <= SEG; k++) {
      const f = k / SEG, ang = lean * f * 1.4, y = h * f * Math.cos(ang * 0.6), hor = h * f * Math.sin(ang * 0.8) + ox * 0, hw = w * (1 - f * 0.92);
      const cx = ox + dx * hor, cz = oz + dz * hor, sh = 0.42 + 0.58 * f;
      for (const sd of [-1, 1]) { P.push(cx + sx * hw * sd, y, cz + sz * hw * sd); const n = v3(dx * 0.35, 1, dz * 0.35).normalize(); N.push(n.x, n.y, n.z); U.push((sd + 1) / 2, f); C.push(col.r * sh, col.g * sh, col.b * sh); W.push(Math.pow(f, 1.5) * h * 2); }
      if (k < SEG) { const i = o + k * 2; I.push(i, i + 1, i + 3, i, i + 3, i + 2); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return attrs(g, C, W);
}
function rosetteGeo(R) { /* yucca: stiff sword leaves, dry ones at the bottom, sometimes a dry seed stalk */
  const P = [], N = [], U = [], C = [], W = [], I = [];
  const leaf = (a, up, len, w, c0, c1) => {
    const d = v3(Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up)), s = v3(-Math.sin(a), 0, Math.cos(a)), o = P.length / 3;
    [[0, -1], [0, 1], [1, 0]].forEach(([f, sd]) => { const p = d.clone().multiplyScalar(len * f).addScaledVector(s, w * sd * (1 - f)); P.push(p.x, p.y, p.z); const n = v3(0, 1, 0).addScaledVector(d, -0.3).normalize(); N.push(n.x, n.y, n.z); U.push((sd + 1) / 2, f); const c = f ? c1 : c0; C.push(c.r, c.g, c.b); W.push(f * len * 0.5); });
    I.push(o, o + 1, o + 2);
  };
  for (let i = 0; i < 46; i++) { const up = 0.35 + R() * 1.1; leaf(R() * 6.28, up, 0.35 + R() * 0.25, 0.018, new THREE.Color('#4f6248'), new THREE.Color(pick(R, ['#8a9a6a', '#7f9468', '#a4a870']))); }
  for (let i = 0; i < 14; i++) leaf(R() * 6.28, 0.05 + R() * 0.25, 0.3 + R() * 0.2, 0.016, new THREE.Color('#6a5a40'), new THREE.Color('#a89470'));
  if (R() < 0.6) for (let i = 0; i < 2; i++) leaf(i * 3.14, 1.5, 0.9 + R() * 0.3, 0.012, new THREE.Color('#6a5a40'), new THREE.Color('#9a8460'));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return attrs(g, C, W);
}
const GEO = {};
export function grassField(area, count = 2000, { seed = 1, look = 'day', avoid, flowers = true, yucca = true, tall = 1 } = {}) {
  const R = rng(seed * 7 + 11), [x0, z0, x1, z1] = rect(area), bad = blocker(avoid), g = new THREE.Group(); g.name = 'grass';
  const patches = [...Array(Math.max(3, Math.round(count / 60)))].map(() => [x0 + R() * (x1 - x0), z0 + R() * (z1 - z0), 0.6 + R() * 2.2]);
  const spot = () => { for (let k = 0; k < 20; k++) { let x, z; if (R() < 0.6) { const p = pick(R, patches), a = R() * 6.28, d = Math.sqrt(R()) * p[2]; x = p[0] + Math.cos(a) * d; z = p[1] + Math.sin(a) * d; } else { x = x0 + R() * (x1 - x0); z = z0 + R() * (z1 - z0); } if (x >= x0 && x <= x1 && z >= z0 && z <= z1 && !bad(x, z)) return [x, z]; } return null; };
  const GR = rng(77);
  GEO.grass ||= [
    clumpGeo(GR, 26, 0.45, ['#c8b070', '#b49a5a', '#d8c488', '#9a8a50']), /* cured gold */
    clumpGeo(GR, 22, 0.38, ['#7f8a4a', '#94985a', '#6c7a42', '#a8a060']), /* green-olive */
    clumpGeo(GR, 30, 0.6, ['#c4aa6a', '#8a9050', '#d0bc80', '#a89858', '#76804a']), /* tall mixed */
    clumpGeo(GR, 18, 0.22, ['#a89a60', '#8c9056', '#b8a870']), /* short */
  ];
  const gm = fmat('grass', look, () => sway(std({ map: bladeTex(), side: THREE.DoubleSide }), 0.05, true));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = v3(), P = v3(), col = new THREE.Color();
  const per = [0.35, 0.25, 0.22, 0.18].map(f => Math.round(count * f));
  GEO.grass.forEach((geo, gi) => {
    const im = new THREE.InstancedMesh(geo, gm, per[gi]); let n = 0;
    for (let i = 0; i < per[gi]; i++) { const p = spot(); if (!p) continue; const s = (0.6 + R() * 0.8) * tall; Q.setFromEuler(E.set((R() - 0.5) * 0.2, R() * 6.28, (R() - 0.5) * 0.2)); im.setMatrixAt(n, M.compose(P.set(p[0], 0, p[1]), Q, S.set(s * (0.8 + R() * 0.5), s, s * (0.8 + R() * 0.5)))); im.setColorAt(n++, col.setScalar(0.8 + R() * 0.3)); }
    im.count = n; im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; g.add(im);
  });
  if (flowers) {
    const nF = Math.round(count / 25), stem = new THREE.CylinderGeometry(0.003, 0.004, 1, 4); stem.translate(0, 0.5, 0);
    const head = new THREE.CylinderGeometry(0.03, 0.012, 0.012, 7); const sm = fmat('fstem', look, () => new THREE.MeshStandardMaterial({ color: '#6a7440', roughness: 1 })), hm = fmat('fhead', look, () => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }));
    const st = new THREE.InstancedMesh(stem, sm, nF), hd = new THREE.InstancedMesh(head, hm, nF); let n = 0;
    for (let i = 0; i < nF; i++) { const p = spot(); if (!p) continue; const h = 0.18 + R() * 0.3, tx = (R() - 0.5) * 0.3, tz = (R() - 0.5) * 0.3; Q.setFromEuler(E.set(tx, 0, tz)); st.setMatrixAt(n, M.compose(P.set(p[0], 0, p[1]), Q, S.set(1, h, 1))); const tip = v3(0, h, 0).applyQuaternion(Q); hd.setMatrixAt(n, M.compose(P.set(p[0] + tip.x, tip.y, p[1] + tip.z), Q, S.setScalar(0.7 + R() * 0.6))); hd.setColorAt(n++, col.set(pick(R, ['#e8c43a', '#f0e6d2', '#9a6ac0', '#d8783a', '#e0d040']))); }
    st.count = hd.count = n; [st, hd].forEach(m => { m.receiveShadow = true; m.frustumCulled = false; g.add(m); });
  }
  if (yucca) {
    const nY = Math.round(count / 250); GEO.yucca ||= rosetteGeo(rng(5));
    const ym = fmat('yucca', look, () => sway(std({ side: THREE.DoubleSide }), 0.03, true)), im = new THREE.InstancedMesh(GEO.yucca, ym, Math.max(1, nY)); let n = 0;
    for (let i = 0; i < nY; i++) { const p = spot(); if (!p) continue; Q.setFromAxisAngle(v3(0, 1, 0), R() * 6.28); im.setMatrixAt(n++, M.compose(P.set(p[0], 0, p[1]), Q, S.setScalar(0.8 + R() * 0.5))); }
    im.count = n; im.receiveShadow = true; im.castShadow = true; im.frustumCulled = false; g.add(im);
  }
  return g;
}

// ---------- straw bed: textured mat + instanced strands piled into a low lumpy mound
export function straw(area = 1.2, count = 2500, { seed = 1, look = 'day' } = {}) {
  const R = rng(seed * 31 + 9), round = typeof area === 'number', [x0, z0, x1, z1] = rect(area), g = new THREE.Group(); g.name = 'straw';
  const hw = (x1 - x0) / 2, hd = (z1 - z0) / 2, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const base = new THREE.Mesh(new THREE.PlaneGeometry(hw * 2.3, hd * 2.3), fmat('strawmat', look, () => new THREE.MeshStandardMaterial({ map: strawMat(), transparent: true, alphaTest: 0.05, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 })));
  base.rotation.x = -Math.PI / 2; base.position.set(cx, 0.004, cz); base.receiveShadow = true; g.add(base);
  const bumps = [...Array(7)].map(() => [cx + (R() - 0.5) * hw * 1.4, cz + (R() - 0.5) * hd * 1.4, (0.12 + R() * 0.25) * Math.max(hw, 0.5), 0.06 + R() * 0.12]);
  const edge = (x, z) => round ? Math.hypot(x - cx, z - cz) / hw : Math.max(Math.abs(x - cx) / hw, Math.abs(z - cz) / hd);
  const height = (x, z) => Math.max(0, 1 - edge(x, z) ** 2) * 0.05 + bumps.reduce((s, [bx, bz, br, bh]) => s + bh * Math.exp(-((x - bx) ** 2 + (z - bz) ** 2) / (br * br)), 0);
  const geo = GEO.strand ||= (() => { const c = new THREE.CylinderGeometry(0.004, 0.004, 1, 4, 1); c.rotateX(Math.PI / 2); return c; })();
  const im = new THREE.InstancedMesh(geo, fmat('strand', look, () => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 })), count);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = v3(), P = v3(), col = new THREE.Color();
  let n = 0;
  for (let i = 0; i < count; i++) {
    let x, z, k = 0; do { const a = R() * 6.28, d = Math.sqrt(R()) * (0.85 + 0.15 * Math.sin(a * 3 + 1) + 0.1 * Math.sin(a * 7)); x = cx + Math.cos(a) * d * hw; z = cz + Math.sin(a) * d * hd; if (!round) { x = cx + (R() * 2 - 1) * hw * 1.05; z = cz + (R() * 2 - 1) * hd * 1.05; } } while (edge(x, z) > 1.08 && ++k < 6);
    const h = height(x, z), y = 0.006 + h * Math.pow(R(), 0.6), sh = 0.55 + 0.45 * (h > 0 ? y / (h + 0.01) : 1);
    Q.setFromEuler(E.set((R() - 0.5) * 0.5, R() * 6.28, (R() - 0.5) * 0.3, 'YXZ')); im.setMatrixAt(n, M.compose(P.set(x, y, z), Q, S.set(1, 1, 0.1 + R() * 0.28)));
    im.setColorAt(n++, col.set(pick(R, ['#d8b458', '#c49a44', '#e4c878', '#b08a40', '#9a7a42', '#d0b060', '#86704c'])).multiplyScalar(sh));
  }
  im.count = n; im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; g.add(im);
  return g;
}
