// engine/ocean.js — Abyss Studio water sets: underwater columns, split-level surface shots, sea horizons,
// top-down water, the dark deep, ice ceilings, god rays, caustics, marine snow, bubbles, splashes, flashlight beams.
// All in logical units (1920x1080 / 1080x1920). Every set takes (g, t, cam, o) and returns { M, ... } anchors.
import { E, V, mood, layer, clamp, lerp, ease, prog, noise, rng, alpha, mix, shade, linGrad, radGrad, glow, circle, seg, poly } from './core.js';
import { bokeh, submerged } from './detail.js';

const TAU = Math.PI * 2;
const BIG = () => [-E.W * 1.5, -E.H * 1.5, E.W * 4, E.H * 4];

// ---------- primitives ----------
export function waterGrad(g, M, y0, y1, area = BIG()) {
  const w = M.water;
  g.fillStyle = linGrad(g, 0, y0, 0, y1, [[0, w[0]], [0.3, w[1]], [0.68, w[2]], [1, w[3]]]);
  g.fillRect(...area);
}
export function skyGrad(g, M, y0, y1, area) {
  const s = M.sky; g.fillStyle = linGrad(g, 0, y0, 0, y1, s); g.fillRect(...(area || [-E.W * 1.5, -E.H * 1.5, E.W * 4, y1 + E.H * 1.5]));
}
// sun disc + bloom + optional horizontal lens streak
export function sun(g, x, y, r, M, o = {}) {
  const { streak = true, a = 1 } = o;
  glow(g, x, y, r * 9, M.sun, 0.35 * a); glow(g, x, y, r * 3.2, M.sun, 0.6 * a);
  circle(g, x, y, r, alpha(M.sun, a));
  if (streak) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, x - r * 14, 0, x + r * 14, 0, [alpha(M.sun, 0), alpha(M.sun, 0.22 * a), alpha(M.sun, 0)]); g.fillRect(x - r * 14, y - r * 0.12, r * 28, r * 0.24); g.restore(); }
}
// pale cratered moon (night / ancient skies)
export function moon(g, x, y, r, M, o = {}) {
  const { a = 1, craters = true } = o;
  glow(g, x, y, r * 3.5, '#f2f0e6', 0.25 * a);
  circle(g, x, y, r, alpha('#e9e6dc', a));
  if (craters) { const R = rng(7); for (let i = 0; i < 9; i++) { const ang = R() * TAU, d = R() * r * 0.62, cr = r * (0.08 + R() * 0.13); circle(g, x + Math.cos(ang) * d, y + Math.sin(ang) * d, cr, alpha('#bdb8aa', 0.55 * a)); } }
  g.save(); g.strokeStyle = alpha('#9a958a', 0.6 * a); g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.restore();
}
// wavy line helper → array of points
export function waveLine(t, y, x0 = -E.W * 0.6, x1 = E.W * 1.6, o = {}) {
  const { amp = 6, len = 260, speed = 0.6, step = 16, seed = 0 } = o; const pts = [];
  for (let x = x0; x <= x1 + step; x += step) pts.push([x, y + Math.sin(x / len * TAU + t * speed * TAU + seed) * amp + Math.sin(x / (len * 0.37) * TAU - t * speed * 1.7 * TAU + seed * 3) * amp * 0.35]);
  return pts;
}
// god rays: soft shafts fanning down from a point above (sunX, y0); sway slowly
export function godRays(g, t, o = {}) {
  const { x = E.W * 0.6, y = -E.H * 0.25, count = 9, spread = 1.1, len = E.H * 1.6, color = '#dffaff', a = 0.16, width = 70, seed = 4, tilt = 0.18 } = o;
  const R = rng(seed); g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < count; i++) {
    const base = (i / Math.max(1, count - 1) - 0.5) * spread + tilt + noise(t * 0.12 + i * 3.1, seed) * 0.04;
    const w = width * (0.5 + R() * 1.2), aa = a * (0.45 + R() * 0.75) * (0.75 + 0.25 * Math.sin(t * 0.7 + i * 1.7));
    const ex = x + Math.sin(base) * len, ey = y + Math.cos(base) * len;
    const nx = Math.cos(base), ny = -Math.sin(base);
    g.fillStyle = linGrad(g, x, y, ex, ey, [[0, alpha(color, aa)], [0.55, alpha(color, aa * 0.45)], [1, alpha(color, 0)]]);
    g.beginPath(); g.moveTo(x - nx * w * 0.15, y - ny * w * 0.15); g.lineTo(x + nx * w * 0.15, y + ny * w * 0.15);
    g.lineTo(ex + nx * w, ey + ny * w); g.lineTo(ex - nx * w, ey - ny * w); g.closePath(); g.fill();
  }
  g.restore();
}
// caustics: bright wobbling filaments just under the surface (y0..y1 band)
export function caustics(g, t, o = {}) {
  const { y0 = 0, y1 = E.H * 0.35, color = '#c9f7f3', a = 0.18, rows = 7, seed = 2, x0 = -E.W * 0.5, x1 = E.W * 1.5 } = o;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (let r = 0; r < rows; r++) {
    const k = r / Math.max(1, rows - 1), y = lerp(y0, y1, k), aa = a * (1 - k * 0.8);
    g.strokeStyle = alpha(color, aa); g.lineWidth = lerp(3, 1.2, k); g.beginPath();
    for (let x = x0; x <= x1; x += 22) { const yy = y + noise(x * 0.012 + t * 0.6, seed + r) * 18 + Math.sin(x * 0.03 + t * 1.3 + r) * 5; x === x0 ? g.moveTo(x, yy) : g.lineTo(x, yy); }
    g.stroke();
  }
  g.restore();
}
// marine snow / plankton motes: wraps around a box so camera moves never empty it
export function marineSnow(g, t, o = {}) {
  const { count = 90, color = '#cfe8ee', a = 0.5, size = 2.2, seed = 11, drift = [6, -10], box = [-E.W * 0.3, -E.H * 0.3, E.W * 1.6, E.H * 1.6], twinkle = true } = o;
  const R = rng(seed); const [bx, by, bw, bh] = box;
  for (let i = 0; i < count; i++) {
    const px = R(), py = R(), z = 0.35 + R() * 0.9, sp = 0.5 + R();
    let x = bx + ((px * bw + t * drift[0] * sp * z + noise(t * 0.2 + i, seed) * 20) % bw + bw) % bw;
    let y = by + ((py * bh + t * drift[1] * sp * z) % bh + bh) % bh;
    const aa = a * z * (twinkle ? 0.65 + 0.35 * Math.sin(t * (1 + R()) + i) : 1);
    circle(g, x, y, size * z, alpha(color, clamp(aa)));
  }
}
// rising bubbles from (x, y); rate = bubbles per second
export function bubbles(g, t, o = {}) {
  const { x = E.W / 2, y = E.H / 2, rate = 6, rise = 140, life = 2.4, spread = 18, size = 7, color = '#e9fbff', a = 0.7, seed = 5, t0 = 0, t1 = 1e9 } = o;
  const R = rng(seed); const n = Math.ceil(life * rate) + 2; g.save(); g.lineWidth = 2;
  for (let k = 0; k < 400; k++) {
    const born = Math.floor(t * rate) / rate - k / rate; if (born < t0) break; if (born > t1) continue; const age = t - born; if (age > life) break; if (k > n) break;
    const s0 = Math.floor(born * rate * 7.31 + seed * 13); const r1 = (Math.sin(s0 * 12.9898) * 43758.5453) % 1, r2 = (Math.sin(s0 * 78.233) * 12345.678) % 1;
    const bx = x + r1 * spread + Math.sin(age * 5 + s0) * 6, by = y - age * rise * (0.8 + Math.abs(r2) * 0.5), r = size * (0.45 + Math.abs(r2) * 0.8) * (0.8 + age * 0.15);
    const aa = a * clamp(1 - age / life) * clamp(age * 6);
    g.strokeStyle = alpha(color, aa); g.beginPath(); g.arc(bx, by, r, 0, TAU); g.stroke();
    circle(g, bx - r * 0.35, by - r * 0.35, r * 0.22, alpha(color, aa));
  }
  g.restore();
}
// surface splash crown + droplets thrown up, k = 0..1 progress (use prog(t, hitT, hitT + 1.2))
export function splash(g, o = {}) {
  const { x = E.W / 2, y = E.H / 2, k = 0, size = 1, count = 26, seed = 9, color = '#f4ffff' } = o; if (k <= 0 || k >= 1) return;
  const R = rng(seed); g.save();
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI / 2 + (R() - 0.5) * 1.9, v = (220 + R() * 380) * size, tt = k * 1.4;
    const dx = Math.cos(ang) * v * tt, dy = Math.sin(ang) * v * tt + 420 * size * tt * tt;
    const r = (3 + R() * 6) * size * (1 - k * 0.5); circle(g, x + dx, y + dy, r, alpha(color, 0.9 * (1 - k)));
  }
  // crown
  const cw = 160 * size * (0.4 + k), ch = 70 * size * Math.sin(Math.PI * clamp(k * 1.3));
  g.fillStyle = alpha(color, 0.75 * (1 - k)); g.beginPath(); g.moveTo(x - cw, y);
  for (let i = 0; i <= 10; i++) { const u = i / 10; g.lineTo(x - cw + u * cw * 2, y - ch * (0.4 + 0.6 * Math.abs(Math.sin(u * Math.PI * 3)))); }
  g.lineTo(x + cw, y); g.closePath(); g.fill(); g.restore();
}
// expanding rings on the water (top-down) or around a pinged object
export function ripples(g, t, o = {}) {
  const { x = E.W / 2, y = E.H / 2, count = 3, period = 2.2, maxR = 220, color = '#e9fbff', a = 0.35, squash = 1, w = 2.5 } = o;
  g.save(); g.lineWidth = w;
  for (let i = 0; i < count; i++) { const k = ((t / period + i / count) % 1); g.strokeStyle = alpha(color, a * (1 - k)); g.beginPath(); g.ellipse(x, y, maxR * k, maxR * k * squash, 0, 0, TAU); g.stroke(); }
  g.restore();
}
// volumetric torch beam from (x, y) toward angle ang (radians, 0 = right). Lights motes inside the cone.
export function flashlight(g, t, o = {}) {
  const { x = E.W * 0.4, y = E.H * 0.5, ang = 0, len = 1100, spread = 0.22, color = '#f2fbff', a = 0.55, seed = 3, motes = 40, flicker = 0.04 } = o;
  const f = 1 - flicker * (0.5 + 0.5 * noise(t * 8, seed));
  g.save(); g.translate(x, y); g.rotate(ang); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) {
    const sp = spread * (1 - i * 0.3), aa = a * f * (0.16 + i * 0.12);
    g.fillStyle = linGrad(g, 0, 0, len, 0, [[0, alpha(color, aa)], [0.2, alpha(color, aa * 0.6)], [0.6, alpha(color, aa * 0.2)], [1, alpha(color, 0)]]);
    g.beginPath(); g.moveTo(0, -6); g.lineTo(len, -Math.tan(sp) * len); g.lineTo(len, Math.tan(sp) * len); g.lineTo(0, 6); g.closePath(); g.fill();
  }
  const R = rng(seed);
  for (let i = 0; i < motes; i++) { const d = ((R() * len + t * 18 * (0.5 + R())) % len), off = (R() - 0.5) * 2 * Math.tan(spread) * d * 0.9, aa = a * 1.1 * (1 - d / len) * (0.5 + 0.5 * Math.sin(t * 2 + i)); circle(g, d, off, 1.4 + R() * 2, alpha(color, clamp(aa))); }
  g.restore();
  glow(g, x, y, 60, color, 0.9 * f); glow(g, x, y, 18, '#ffffff', 1);
}
// wavy water surface (seen from the side): fill above with `above` (or nothing), foam highlight on the line
export function surfaceLine(g, t, o = {}) {
  const { y = E.H * 0.4, M, amp = 5, len = 300, speed = 0.25, foam = true, under = true } = o;
  const pts = waveLine(t, y, -E.W * 1.2, E.W * 2.2, { amp, len, speed });
  if (under) { // bright band just under the surface (total internal reflection)
    g.save(); g.fillStyle = linGrad(g, 0, y - 10, 0, y + 70, [alpha(M.foam, 0.35), alpha(M.water[0], 0)]); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); pts.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(pts[pts.length - 1][0], y + 70); g.lineTo(pts[0][0], y + 70); g.closePath(); g.fill(); g.restore();
  }
  if (foam) { seg(g, pts, 3.5, alpha(M.foam, 0.85)); seg(g, pts.map(p => [p[0], p[1] + 5]), 1.5, alpha(M.foam, 0.3)); }
  return pts;
}
// rocky / sandy seafloor silhouette at depth
export function seafloor(g, t, o = {}) {
  const { y = E.H * 0.85, M, color = null, rough = 40, seed = 6, a = 1 } = o; const c = color || shade(M.water[3], 0.08);
  g.save(); g.globalAlpha *= a; g.fillStyle = c; g.beginPath(); g.moveTo(-E.W, E.H * 3);
  for (let x = -E.W; x <= E.W * 2.2; x += 40) g.lineTo(x, y + noise(x * 0.004, seed) * rough + noise(x * 0.02, seed + 2) * rough * 0.25);
  g.lineTo(E.W * 2.2, E.H * 3); g.closePath(); g.fill(); g.restore();
}
// underside of an ice sheet with an optional hole (light pours through)
export function iceCeiling(g, t, o = {}) {
  const { y = E.H * 0.12, M, hole = null, thick = 90, seed = 3 } = o;
  g.save(); g.fillStyle = linGrad(g, 0, y - thick, 0, y + 30, ['#dfeef5', '#a9c6d4', '#5f8494']);
  g.beginPath(); g.moveTo(-E.W, -E.H * 2);
  for (let x = -E.W; x <= E.W * 2.2; x += 30) {
    const inHole = hole && x > hole.x - hole.w / 2 && x < hole.x + hole.w / 2;
    g.lineTo(x, inHole ? -E.H * 2 : y + noise(x * 0.01, seed) * 22 + Math.abs(noise(x * 0.05, seed + 1)) * 14);
  }
  g.lineTo(E.W * 2.2, -E.H * 2); g.closePath(); g.fill(); g.restore();
  if (hole) {
    godRays(g, t, { x: hole.x, y: y - 40, count: 6, spread: 0.35, tilt: 0, width: hole.w * 0.35, len: E.H * 1.2, color: M.ray, a: 0.22, seed: 8 });
    glow(g, hole.x, y, hole.w * 0.9, M.ray, 0.5);
  }
}

// ---------- full sets ----------
// UNDERWATER column. o: { mood:'midwater', surfaceY (stage y of the surface at depth 1, null = above frame), sunX,
// rays, snow, caustics, floorY, depthK (0 shallow → 1 dark; darkens + desaturates) }. Returns { M, SY }.
export function underwater(g, t, cam = {}, o = {}) {
  const M = mood(o.mood || 'midwater'); const SY = o.surfaceY ?? null;
  const top = SY ?? -E.H * 0.6, bot = top + E.H * (o.columnH || 2.2);
  layer(g, cam, 0.15, g => { waterGrad(g, M, top, bot); });
  if (o.depthK) layer(g, cam, 0.1, g => { g.fillStyle = alpha(M.water[3], clamp(o.depthK) * 0.85); g.fillRect(...BIG()); });
  if (SY != null) layer(g, cam, 0.6, g => surfaceLine(g, t, { y: SY, M, amp: 4, foam: true }));
  if (o.rays !== false) layer(g, cam, 0.35, g => { g.save(); if (SY != null) { g.beginPath(); g.rect(-E.W * 1.5, SY, E.W * 4, E.H * 4); g.clip(); } godRays(g, t, { x: o.sunX ?? E.W * 0.62, y: (SY ?? -E.H * 0.3) - E.H * 1.5, color: M.ray, a: (o.rayA ?? 0.12) * (1 - (o.depthK || 0) * 0.7), count: o.rayCount ?? 12, spread: 0.6, width: 110, len: E.H * 3.4, seed: o.seed || 4 }); g.restore(); });
  if (o.caustics !== false && SY != null) layer(g, cam, 0.6, g => caustics(g, t, { y0: SY + 12, y1: SY + E.H * 0.22, color: M.caustic, a: 0.12 }));
  if (SY != null) layer(g, cam, 0.55, g => { g.save(); g.strokeStyle = alpha(M.foam, 0.1); g.lineWidth = 1.5; for (let i = 0; i < 9; i++) { const yy = SY + 30 + i * i * 7; g.beginPath(); for (let xx = -E.W; xx < E.W * 2.2; xx += 40) { const y2 = yy + Math.sin(xx * 0.004 + t * 0.4 + i) * 3; xx === -E.W ? g.moveTo(xx, y2) : g.lineTo(xx, y2); } g.stroke(); } g.restore(); });
  if (o.bokeh !== false) layer(g, cam, 0.45, g => bokeh(g, t, { count: 7, color: M.particle, a: 0.07, size: [18, 44], seed: 52, drift: [3, -2] }));
  if (o.floorY != null) layer(g, cam, 0.7, g => seafloor(g, t, { y: o.floorY, M }));
  if (o.snow !== false) { layer(g, cam, 0.5, g => marineSnow(g, t, { count: 60, color: M.particle, a: 0.35, size: 1.6, seed: 21 })); }
  return { M, SY, CX: E.W / 2 };
}
// call after the subject for the near layer of motes (depth 1.4, slightly bigger)
export function foregroundSnow(g, t, cam = {}, M, o = {}) { layer(g, cam, 1.4, g => marineSnow(g, t, { count: o.count ?? 26, color: M.particle, a: o.a ?? 0.45, size: 3.2, seed: 33, drift: [10, -14] })); if (o.bokeh !== false) layer(g, cam, 1.7, g => bokeh(g, t, { count: o.bokehCount ?? 9, color: M.particle, a: o.bokehA ?? 0.1, size: [30, 80], seed: 47, drift: [8, -6] })); }

// SPLIT LEVEL: sky + horizon above, waterline across the frame, underwater below (the channel's signature framing).
// o: { mood:'surface', waterY (default 0.42 H), sun:{x,y,r}|false, clouds:true, haze }
export function splitLevel(g, t, cam = {}, o = {}) {
  const M = mood(o.mood || 'surface'); const WY = o.waterY ?? E.H * V(0.42, 0.38);
  layer(g, cam, 0.12, g => { skyGrad(g, M, WY - E.H * 0.9, WY); if (o.sun !== false) { const s = o.sun || {}; sun(g, s.x ?? E.W * 0.7, s.y ?? WY - E.H * 0.28, s.r ?? 26, M, { streak: true }); } if (o.clouds !== false) clouds(g, t, { y: WY - E.H * 0.2, M }); });
  layer(g, cam, 0.25, g => { g.fillStyle = linGrad(g, 0, WY - 6, 0, WY + 8, [M.seaTop, shade(M.seaTop, -0.1)]); g.fillRect(-E.W * 1.5, WY - 6, E.W * 4, 14); });
  layer(g, cam, 0.6, g => { waterGrad(g, M, WY, WY + E.H * 1.4, [-E.W * 1.5, WY, E.W * 4, E.H * 3]); g.save(); g.beginPath(); g.rect(-E.W * 1.5, WY, E.W * 4, E.H * 3); g.clip(); godRays(g, t, { x: o.sun?.x ?? E.W * 0.7, y: WY - E.H * 1.6, color: M.ray, a: 0.11, count: 12, spread: 0.55, tilt: 0.12, len: E.H * 3.2, width: 120 }); g.restore(); caustics(g, t, { y0: WY + 14, y1: WY + E.H * 0.18, color: M.caustic, a: 0.1 }); marineSnow(g, t, { count: 45, color: M.particle, a: 0.3, size: 1.5, box: [-E.W * 0.3, WY, E.W * 1.6, E.H] }); });
  return { M, WY, CX: E.W / 2, surface: (g2, t2) => layer(g2, cam, 1, g3 => surfaceLine(g3, t2, { y: WY, M, amp: 4 })),
    sub: (g2, fn, so = {}) => { const z = 1 + ((cam.z ?? 1) - 1), wy = E.H / 2 + (WY - E.H / 2 - (cam.y || 0)) * z; submerged(g2, wy, gg => layer(gg, cam, 1, fn), { color: M.water[1], ...so }); } };
}
// soft cloud bands (flat, painterly)
export function clouds(g, t, o = {}) {
  const { y = E.H * 0.25, M, count = 6, seed = 12, a = 0.5 } = o; const R = rng(seed);
  for (let i = 0; i < count; i++) {
    const cx = -E.W * 0.3 + R() * E.W * 1.6 + t * 4, cy = y - R() * E.H * 0.25, w = 220 + R() * 420, h = 18 + R() * 30;
    g.fillStyle = alpha('#ffffff', a * (0.35 + R() * 0.5)); g.beginPath(); g.ellipse(cx, cy, w, h, 0, 0, TAU); g.fill();
  }
}
// ABOVE-WATER horizon (calm sea, sunsets, "you are floating" wides). o: { mood, horizonY, sun:{x,y,r}, moonAt, glints }
export function seaHorizon(g, t, cam = {}, o = {}) {
  const M = mood(o.mood || 'surface'); const HY = o.horizonY ?? E.H * V(0.48, 0.42);
  layer(g, cam, 0.1, g => { skyGrad(g, M, HY - E.H * 0.8, HY); if (o.sun !== false) { const s = o.sun || {}; sun(g, s.x ?? E.W * 0.68, s.y ?? HY - E.H * 0.22, s.r ?? 30, M); } if (o.moon) moon(g, o.moon.x, o.moon.y, o.moon.r || 60, M); if (o.clouds !== false) clouds(g, t, { y: HY - E.H * 0.12, M, a: 0.35 }); });
  layer(g, cam, 0.3, g => {
    g.fillStyle = linGrad(g, 0, HY, 0, HY + E.H * 0.7, [shade(M.seaTop, 0.05), M.water[1], M.water[2]]); g.fillRect(-E.W * 1.5, HY, E.W * 4, E.H * 3);
    g.save(); g.globalCompositeOperation = 'lighter'; const R = rng(14); const sx = o.sun?.x ?? E.W * 0.68;
    for (let i = 0; i < (o.glints ?? 140); i++) { const d = R(), yy = HY + 4 + d * d * E.H * 0.6, xx = sx + (R() - 0.5) * (80 + d * 900), on = Math.sin(t * (2 + R() * 3) + i) > 0.2; if (on) { g.fillStyle = alpha(M.sun, 0.25 + 0.4 * (1 - d)); g.fillRect(xx, yy, 6 + d * 30, 1.5 + d * 2); } }
    g.strokeStyle = alpha(M.foam, 0.12); g.lineWidth = 1.5; for (let r = 0; r < 14; r++) { const yy = HY + 8 + (r / 14) ** 1.7 * E.H * 0.65; g.beginPath(); for (let x = -E.W; x < E.W * 2.2; x += 40) { const y2 = yy + Math.sin(x * 0.01 + t * 0.8 + r) * (1 + r * 0.4); x === -E.W ? g.moveTo(x, y2) : g.lineTo(x, y2); } g.stroke(); }
    g.restore();
    seg(g, [[-E.W * 1.5, HY], [E.W * 2.5, HY]], 2, alpha(M.foam, 0.4));
  });
  return { M, HY, CX: E.W / 2 };
}
// TOP-DOWN looking into the water. o: { mood, below: fn(g) drawn deep (blurred & tinted), rings:[[x,y]], belowDepth 0..1 }
export function topDown(g, t, cam = {}, o = {}) {
  const M = mood(o.mood || 'surface');
  layer(g, cam, 0.5, g => {
    g.fillStyle = radGrad(g, E.W * 0.5, E.H * 0.45, 50, E.W * 0.9, [M.water[0], M.water[1], M.water[2]]); g.fillRect(...BIG());
    if (o.below) { g.save(); g.globalAlpha = o.belowA ?? 0.55; o.below(g); g.restore(); g.fillStyle = alpha(M.water[1], o.belowDepth ?? 0.35); g.fillRect(...BIG()); }
    caustics(g, t, { y0: -E.H * 0.2, y1: E.H * 1.2, rows: 16, color: M.caustic, a: 0.1, seed: 31 });
    marineSnow(g, t, { count: 40, color: M.particle, a: 0.25, size: 1.4, drift: [3, 2] });
  });
  if (o.rings) layer(g, cam, 1, g => o.rings.forEach(([x, y], i) => ripples(g, t + i * 0.7, { x, y, count: 3, maxR: 180, color: M.foam, a: 0.3 })));
  layer(g, cam, 1.3, g => { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const pts = waveLine(t, E.H * (0.1 + i * 0.22), -E.W * 0.5, E.W * 1.5, { amp: 10, len: 400, speed: 0.1, seed: i }); seg(g, pts, 1.5, alpha(M.foam, 0.07)); } g.restore(); });
  return { M, CX: E.W / 2 };
}
// THE DEEP: near-black blue, sparse motes, optional faint far silhouettes via o.far(g)
export function abyss(g, t, cam = {}, o = {}) {
  const M = mood(o.mood || 'deep');
  layer(g, cam, 0.1, g => { g.fillStyle = radGrad(g, o.glowX ?? E.W * 0.5, o.glowY ?? E.H * 0.35, 40, E.W * 0.95, [M.water[0], M.water[2], M.water[3]]); g.fillRect(...BIG()); });
  if (o.far) layer(g, cam, 0.35, g => { g.save(); g.globalAlpha = o.farA ?? 0.25; o.far(g); g.restore(); });
  layer(g, cam, 0.5, g => marineSnow(g, t, { count: o.snow ?? 70, color: M.particle, a: 0.3, size: 1.5, seed: 41, drift: [2, -5] }));
  if (o.bokeh !== false) layer(g, cam, 0.4, g => bokeh(g, t, { count: 8, color: M.particle, a: 0.06, size: [20, 50], seed: 43, drift: [2, -3] }));
  return { M, CX: E.W / 2 };
}
