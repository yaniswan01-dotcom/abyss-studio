// engine/worlds.js — land, air and city worlds in the same flat cartoon-documentary look as the ocean sets:
// soft painted layers with parallax, atmospheric fog between layers, one light source, drifting particles.
// No outlines on environments (outlines are for characters/creatures). Every set: (g, t, cam, o) → { M, GY, CX }.
//   jungle   skyWorld   city (skyline | street)   desert   savanna   snowPeaks   cave   space
// Props you can place yourself: canopyTree palm fern leaf vine cloudPuff building streetLamp car acacia dune mountain
// stalactites planet stars bird motes
import { E, V, mood, layer, blurLayer, clamp, lerp, ease, prog, noise, rng, alpha, mix, shade, linGrad, radGrad, glow, circle, seg, rr } from './core.js';
import { marineSnow, godRays, sun as sunDisc, moon as moonDisc } from './ocean.js';

const TAU = Math.PI * 2;
const BIG = () => [-E.W * 1.5, -E.H * 1.5, E.W * 4, E.H * 4];
const groundY = (o) => o.GY ?? E.H * V(0.8, 0.7);
export const motes = (g, t, o = {}) => marineSnow(g, t, o);   // pollen, dust, snow, embers, stars (pass drift)
function sky(g, M, y0, y1) { g.fillStyle = linGrad(g, 0, y0, 0, y1, M.sky); g.fillRect(...BIG()); }
function fogBand(g, y, h, col, a = 0.5) { g.fillStyle = linGrad(g, 0, y - h, 0, y + h, [alpha(col, 0), alpha(col, a), alpha(col, 0)]); g.fillRect(-E.W * 1.5, y - h, E.W * 4, h * 2); }
// rolling silhouette band filled down to the bottom
export function ridge(g, y, amp, col, seed = 1, freq = 0.004, x0 = -E.W * 1.2, x1 = E.W * 2.2) {
  g.fillStyle = col; g.beginPath(); g.moveTo(x0, E.H * 3);
  for (let x = x0; x <= x1; x += 24) g.lineTo(x, y + noise(x * freq, seed) * amp + noise(x * freq * 3.7, seed + 5) * amp * 0.3);
  g.lineTo(x1, E.H * 3); g.closePath(); g.fill();
}

// ---------- props ----------
export function leaf(g, x, y, len, w, ang, col, o = {}) {
  g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.45, -w, len, 0); g.quadraticCurveTo(len * 0.45, w, 0, 0); g.fill();
  if (o.vein) { g.strokeStyle = o.vein; g.lineWidth = Math.max(1, w * 0.08); g.beginPath(); g.moveTo(0, 0); g.lineTo(len * 0.9, 0); g.stroke(); }
  g.restore();
}
export function canopyTree(g, x, y, h, M, o = {}) {
  const { seed = 1, col = M.mid, trunk = M.trunk || shade(col, -0.3), w = h * 0.55 } = o; const R = rng(seed);
  g.fillStyle = trunk; g.beginPath(); g.moveTo(x - h * 0.035, y); g.lineTo(x - h * 0.02, y - h * 0.6); g.lineTo(x + h * 0.02, y - h * 0.6); g.lineTo(x + h * 0.04, y); g.fill();
  for (let i = 0; i < 9; i++) { const cx = x + (R() - 0.5) * w, cy = y - h * (0.62 + R() * 0.38), r = h * (0.12 + R() * 0.12); circle(g, cx, cy, r, i < 3 ? shade(col, -0.12) : col); }
  for (let i = 0; i < 4; i++) { const cx = x + (R() - 0.5) * w * 0.7, cy = y - h * (0.8 + R() * 0.2), r = h * (0.08 + R() * 0.06); circle(g, cx - r * 0.2, cy - r * 0.2, r, shade(col, 0.12)); }
}
export function palm(g, t, x, y, h, M, o = {}) {
  const { lean = 0.15, col = M.leaf || M.mid, trunk = M.trunk || '#4a3626', seed = 2 } = o; const sw = Math.sin(t * 0.8 + seed) * 0.04;
  const tx = x + h * (lean + sw), ty = y - h;
  g.strokeStyle = trunk; g.lineCap = 'round'; g.lineWidth = h * 0.045; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + h * lean * 0.2, y - h * 0.6, tx, ty); g.stroke();
  for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i / 7 - 0.5) * 3.4 + sw * 2; leaf(g, tx, ty, h * 0.42, h * 0.07, a + Math.sin(t + i) * 0.03, i % 2 ? col : shade(col, -0.12)); }
}
export function fern(g, t, x, y, s, col) {
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i / 6 - 0.5) * 2.2 + Math.sin(t * 1.1 + i + x * 0.01) * 0.04; leaf(g, x, y, 70 * s, 12 * s, a, i % 2 ? col : shade(col, -0.15)); }
}
export function vine(g, t, x, y, len, col, o = {}) {
  const sw = Math.sin(t * 0.7 + x * 0.01) * 14; const pts = [];
  for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push([x + Math.sin(u * 3 + x) * 10 + sw * u * u, y + u * len]); }
  seg(g, pts, 4, shade(col, -0.25));
  pts.forEach((p, i) => { if (i % 2 && i > 1) leaf(g, p[0], p[1], 34, 9, (i % 4 ? 0.6 : 2.5), col); });
}
export function cloudPuff(g, x, y, w, M, o = {}) {
  const { seed = 3, a = 1, col = M.cloud || '#ffffff', shadeCol = M.cloudShade || '#c8d6e4' } = o; const R = rng(seed);
  g.save(); g.globalAlpha *= a; const bumps = [];
  for (let i = 0; i < 7; i++) { const u = i / 6; bumps.push([x - w / 2 + u * w, y - Math.sin(u * Math.PI) * w * (0.14 + R() * 0.12), w * (0.13 + R() * 0.1)]); }
  bumps.forEach(([bx, by, r]) => circle(g, bx, by + r * 0.25, r, shadeCol));
  bumps.forEach(([bx, by, r]) => circle(g, bx, by - r * 0.05, r * 0.92, col));
  g.fillStyle = shadeCol; g.beginPath(); g.ellipse(x, y + w * 0.02, w * 0.5, w * 0.07, 0, 0, TAU); g.fill(); g.fillStyle = col; g.beginPath(); g.ellipse(x, y - w * 0.01, w * 0.48, w * 0.06, 0, 0, TAU); g.fill();
  g.restore();
}
export function building(g, x, base, w, h, M, o = {}) {
  const { col = M.mid, seed = 1, lit = 0.35, win = M.window, off = M.windowOff || shade(col, -0.2), cols = Math.max(2, Math.round(w / 34)), rows = Math.max(2, Math.round(h / 44)), roof = true } = o; const R = rng(seed);
  g.fillStyle = col; g.fillRect(x, base - h, w, h);
  g.fillStyle = shade(col, 0.07); g.fillRect(x, base - h, w * 0.12, h);
  if (roof && R() > 0.5) { g.fillStyle = col; g.fillRect(x + w * 0.3, base - h - h * 0.06, w * 0.18, h * 0.06); }
  const cw = w / cols, rh = h / rows;
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols; c++) { const on = R() < lit; g.fillStyle = on ? win : off; g.fillRect(x + c * cw + cw * 0.25, base - h + r * rh + rh * 0.3, cw * 0.5, rh * 0.42); }
}
export function streetLamp(g, x, y, h, M, o = {}) {
  const { on = true, col = shade(M.near, -0.2) } = o;
  seg(g, [[x, y], [x, y - h], [x + h * 0.14, y - h]], 6, col); rr(g, x + h * 0.1, y - h - 4, h * 0.12, 10, 4); g.fillStyle = col; g.fill();
  if (on) { glow(g, x + h * 0.16, y - h + 8, 70, M.lamp, 0.7); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, 0, y - h, 0, y, [alpha(M.lamp, 0.22), alpha(M.lamp, 0)]); g.beginPath(); g.moveTo(x + h * 0.12, y - h + 8); g.lineTo(x + h * 0.2, y - h + 8); g.lineTo(x + h * 0.55, y); g.lineTo(x - h * 0.2, y); g.closePath(); g.fill(); g.restore(); g.fillStyle = alpha(M.lamp, 0.18); g.beginPath(); g.ellipse(x + h * 0.17, y, h * 0.4, 14, 0, 0, TAU); g.fill(); }
}
export function car(g, x, y, w, col, o = {}) {
  const { lights = false, M = null, facing = 1 } = o; const h = w * 0.3;
  g.save(); g.translate(x, y); g.scale(facing, 1);
  g.fillStyle = col; rr(g, -w / 2, -h * 0.75, w, h * 0.5, h * 0.15); g.fill();
  g.beginPath(); g.moveTo(-w * 0.3, -h * 0.74); g.lineTo(-w * 0.18, -h * 1.15); g.lineTo(w * 0.18, -h * 1.15); g.lineTo(w * 0.32, -h * 0.74); g.fill();
  g.fillStyle = alpha('#cfe4f2', 0.55); g.beginPath(); g.moveTo(-w * 0.24, -h * 0.78); g.lineTo(-w * 0.15, -h * 1.08); g.lineTo(w * 0.15, -h * 1.08); g.lineTo(w * 0.26, -h * 0.78); g.fill();
  circle(g, -w * 0.3, -h * 0.25, h * 0.24, '#15181c'); circle(g, w * 0.3, -h * 0.25, h * 0.24, '#15181c');
  if (lights && M) { glow(g, w * 0.5, -h * 0.55, 60, M.lamp, 0.8); glow(g, -w * 0.5, -h * 0.55, 30, '#ff3b30', 0.7); }
  g.restore();
}
export function acacia(g, x, y, h, col) {
  g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = h * 0.05; g.beginPath(); g.moveTo(x, y); g.lineTo(x + h * 0.05, y - h * 0.55); g.lineTo(x - h * 0.25, y - h * 0.85); g.moveTo(x + h * 0.05, y - h * 0.55); g.lineTo(x + h * 0.3, y - h * 0.86); g.stroke();
  g.fillStyle = col; g.beginPath(); g.ellipse(x + h * 0.02, y - h * 0.92, h * 0.55, h * 0.12, 0, 0, TAU); g.fill();
}
export function mountain(g, x, base, w, h, col, o = {}) {
  const { snow = null, seed = 1, shadeK = -0.12 } = o; const R = rng(seed); const px = x + (R() - 0.5) * w * 0.15;
  g.fillStyle = col; g.beginPath(); g.moveTo(x - w / 2, base); g.lineTo(px, base - h); g.lineTo(x + w / 2, base); g.closePath(); g.fill();
  g.fillStyle = shade(col, shadeK); g.beginPath(); g.moveTo(px, base - h); g.lineTo(x + w / 2, base); g.lineTo(px + w * 0.05, base); g.closePath(); g.fill();
  if (snow) { const k = 0.32; g.fillStyle = snow; g.beginPath(); g.moveTo(px, base - h); g.lineTo(px - w / 2 * k, base - h * (1 - k)); for (let i = 0; i <= 6; i++) { const u = i / 6; g.lineTo(lerp(px - w / 2 * k, px + w / 2 * k, u), base - h * (1 - k) - (i % 2 ? -h * 0.05 : h * 0.03)); } g.lineTo(px + w / 2 * k, base - h * (1 - k)); g.closePath(); g.fill(); }
}
export function stalactites(g, y, col, o = {}) {
  const { seed = 4, n = 22, maxH = 160, x0 = -E.W * 0.5, x1 = E.W * 1.5, up = false } = o; const R = rng(seed); g.fillStyle = col;
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, R()), w = 18 + R() * 40, h = 40 + R() * maxH; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x, up ? y - h : y + h); g.lineTo(x + w / 2, y); g.closePath(); g.fill(); }
}
export function stars(g, t, o = {}) {
  const { count = 220, seed = 9, color = '#ffffff', a = 0.9, box = [-E.W * 0.3, -E.H * 0.3, E.W * 1.6, E.H * 1.6] } = o; const R = rng(seed);
  for (let i = 0; i < count; i++) { const x = box[0] + R() * box[2], y = box[1] + R() * box[3], r = R() < 0.06 ? 2.4 : 0.6 + R() * 1.2, tw = 0.6 + 0.4 * Math.sin(t * (0.8 + R() * 2) + i); circle(g, x, y, r, alpha(color, a * tw)); if (r > 2) glow(g, x, y, 12, color, 0.25 * tw); }
}
export function planet(g, x, y, r, M, o = {}) {
  const { col = M.planet || '#d48a5a', ring = false, lightDir = -0.6 } = o;
  glow(g, x, y, r * 1.6, col, 0.25); circle(g, x, y, r, col);
  g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); for (let i = 0; i < 6; i++) { g.fillStyle = alpha(shade(col, i % 2 ? 0.12 : -0.12), 0.5); g.fillRect(x - r, y - r + i * r * 0.36, r * 2, r * 0.14); }
  g.fillStyle = radGrad(g, x + Math.cos(lightDir) * r * 0.9, y - r * 0.6, r * 0.2, r * 2.2, [alpha('#000', 0), alpha('#000', 0.75)]); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
  if (ring) { g.strokeStyle = alpha(shade(col, 0.3), 0.7); g.lineWidth = r * 0.08; g.beginPath(); g.ellipse(x, y, r * 1.8, r * 0.4, -0.25, 0, TAU); g.stroke(); }
}
// gull / eagle silhouette with flapping wings (or gliding when flap = 0)
export function bird(g, t, o = {}) {
  const { x = E.W / 2, y = E.H / 3, s = 1, flap = 1, color = '#1b2228', speed = 2.4, facing = 1, seed = 0 } = o; const a = Math.sin(t * speed * TAU + seed) * 0.55 * flap;
  g.save(); g.translate(x, y); g.scale(facing * s, s); g.fillStyle = color;
  const wing = (dir) => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(dir * 40, -30 - a * 60, dir * 95, -10 - a * 90); g.quadraticCurveTo(dir * 50, -6 - a * 30, dir * 8, 8); g.closePath(); g.fill(); };
  wing(-1); wing(1); g.beginPath(); g.ellipse(4, 4, 26, 8, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-22, 4); g.lineTo(-40, -2); g.lineTo(-40, 10); g.closePath(); g.fill();
  g.restore();
}

// ---------- sets ----------
// JUNGLE: misty layered canopy, light shafts, palms, ferns, hanging vines, optional river; o.night for jungleNight
export function jungle(g, t, cam = {}, o = {}) {
  const M = mood(o.mood || 'jungle'), GY = groundY(o);
  layer(g, cam, 0.08, g => { sky(g, M, GY - E.H * 1.1, GY - E.H * 0.2); if (o.sun !== false) glow(g, o.sunX ?? E.W * 0.62, GY - E.H * 0.75, 260, M.sun, 0.55); });
  layer(g, cam, 0.2, g => { ridge(g, GY - E.H * 0.42, 60, M.far, 3, 0.006); for (let i = 0; i < 14; i++) canopyTree(g, -E.W * 0.3 + i * 200, GY - E.H * 0.3, 330, M, { col: mix(M.far, M.fog, 0.15), seed: i + 1 }); fogBand(g, GY - E.H * 0.33, 90, M.fog, 0.6); });
  layer(g, cam, 0.3, g => godRays(g, t, { x: o.sunX ?? E.W * 0.62, y: GY - E.H * 1.4, color: M.ray, a: 0.12, count: 9, spread: 0.5, width: 90, len: E.H * 2.2, tilt: 0.2 }));
  layer(g, cam, 0.45, g => { for (let i = 0; i < 10; i++) canopyTree(g, -E.W * 0.2 + i * 260 + (i % 2) * 70, GY - E.H * 0.12, 460, M, { col: M.mid, seed: 20 + i }); fogBand(g, GY - E.H * 0.12, 70, M.fog, 0.35); });
  layer(g, cam, 0.7, g => { ridge(g, GY - 24, 18, shade(M.ground, 0.06), 7, 0.01); [[-0.05, 0.1], [0.82, -0.12], [1.12, 0.05]].forEach(([u, ln], i) => palm(g, t, E.W * u, GY - 10, 520, M, { lean: ln, seed: i, col: M.leaf })); if (o.river) { g.fillStyle = linGrad(g, 0, GY - 30, 0, GY + 60, [shade(M.river, 0.15), M.river]); g.beginPath(); g.ellipse(E.W * 0.55, GY + 30, E.W * 0.7, 70, 0, 0, TAU); g.fill(); } });
  layer(g, cam, 0.9, g => { g.fillStyle = M.ground; g.fillRect(-E.W * 1.5, GY, E.W * 4, E.H * 2); for (let i = 0; i < 16; i++) fern(g, t, -E.W * 0.2 + i * 150 + (i % 3) * 30, GY + 8, 1 + (i % 3) * 0.3, i % 2 ? M.leaf : M.leafLight); });
  layer(g, cam, 0.6, g => motes(g, t, { count: 50, color: M.particle, a: 0.4, size: 1.8, drift: [6, 4], seed: 51 }));
  return { M, GY, CX: E.W / 2, front: (g2, t2) => {   // call after characters: hanging vines + blurred foreground leaves
    layer(g2, cam, 1.25, g3 => [[0.06, 380], [0.3, 220], [0.88, 300]].forEach(([u, l]) => vine(g3, t2, E.W * u, -40, l, M.leaf)));
    if (o.fgLeaves !== false) blurLayer(g2, 7, g3 => { leaf(g3, -60, E.H * 0.92, 520, 90, -0.5 + Math.sin(t2 * 0.7) * 0.03, shade(M.near, -0.1)); leaf(g3, E.W + 60, E.H * 0.95, 480, 80, Math.PI + 0.55, shade(M.near, -0.1)); leaf(g3, E.W * 0.86, -40, 420, 70, 2.1, M.near); }, cam, 1.6);
  } };
}
// SKY: above or among the clouds. o.cloudSea (cloud floor y), o.ground (show land far below), o.mood 'sky' | 'skySunset'
export function skyWorld(g, t, cam = {}, o = {}) {
  const M = mood(o.mood || 'sky'), CY = o.cloudSea ?? E.H * V(0.72, 0.68);
  layer(g, cam, 0.05, g => { sky(g, M, -E.H * 0.2, CY + E.H * 0.1); if (o.sun !== false) sunDisc(g, o.sunX ?? E.W * 0.75, o.sunY ?? E.H * 0.2, 34, M, { streak: true }); });
  if (o.ground) layer(g, cam, 0.1, g => { g.fillStyle = mix(M.ground, M.fog, 0.45); g.fillRect(-E.W * 1.5, CY - 30, E.W * 4, E.H * 3); ridge(g, CY - 40, 25, mix(M.mid, M.fog, 0.4), 5, 0.003); });
  layer(g, cam, 0.15, g => { for (let i = 0; i < 9; i++) cloudPuff(g, -E.W * 0.3 + i * 280 + ((t * 6) % 280), CY - 40 + (i % 2) * 18, 340, M, { seed: i + 3, a: 0.75 }); fogBand(g, CY, 60, M.fog, 0.5); });
  layer(g, cam, 0.35, g => { if (!o.ground) { for (let i = 0; i < 9; i++) cloudPuff(g, -E.W * 0.4 + i * 330 + ((t * 14) % 330), CY + 40 + (i % 3) * 18, 520, M, { seed: i + 30, shadeCol: mix(M.cloud, M.cloudShade, 0.25) }); g.fillStyle = linGrad(g, 0, CY + 40, 0, CY + E.H * 0.5, [M.cloud, mix(M.cloud, M.cloudShade, 0.6)]); g.fillRect(-E.W * 1.5, CY + 40, E.W * 4, E.H * 3); } });
  layer(g, cam, 0.6, g => { for (let i = 0; i < 3; i++) cloudPuff(g, E.W * (0.1 + i * 0.4) - ((t * 30) % (E.W * 1.4)) + E.W * 0.3, E.H * (0.3 + i * 0.12), 300, M, { seed: 60 + i, a: 0.9 }); });
  return { M, CY, CX: E.W / 2, front: (g2, t2) => { layer(g2, cam, 1.5, g3 => { const x = E.W * 1.4 - ((t2 * 160) % (E.W * 2.4)); g3.fillStyle = radGrad(g3, x, E.H * 0.95, 20, 700, [alpha(M.cloud, 0.85), alpha(M.cloud, 0.35), alpha(M.cloud, 0)]); g3.fillRect(x - 700, E.H * 0.95 - 700, 1400, 1400); }); } };
}
// CITY: o.view 'skyline' (wide rooftops) | 'street' (sidewalk, road, lamps, traffic). mood cityDay | cityDusk | cityNight
export function city(g, t, cam = {}, o = {}) {
  const M = mood(o.mood || 'cityDusk'), GY = groundY(o), street = (o.view || 'street') === 'street', night = (o.mood || 'cityDusk') !== 'cityDay';
  const lit = o.mood === 'cityNight' ? 0.55 : o.mood === 'cityDay' ? 0.05 : 0.35;
  layer(g, cam, 0.05, g => { sky(g, M, -E.H * 0.1, GY); if (o.mood === 'cityNight') { stars(g, t, { count: 90, a: 0.5 }); moonDisc(g, E.W * 0.78, E.H * 0.16, 46, M, { craters: false }); } else if (o.sun !== false) sunDisc(g, o.sunX ?? E.W * 0.7, GY - E.H * (o.mood === 'cityDay' ? 0.6 : 0.3), 40, M, { streak: o.mood !== 'cityDay' }); });
  const rowBase = street ? GY - E.H * 0.06 : GY;
  layer(g, cam, 0.2, g => { const R = rng(3); for (let x = -E.W * 0.4; x < E.W * 1.5; x += 70 + R() * 40) building(g, x, rowBase, 60 + R() * 60, 180 + R() * 260, M, { col: mix(M.far, M.fog, 0.25), seed: Math.floor(x), lit: lit * 0.6, cols: 3, rows: 8 }); fogBand(g, rowBase - 40, 60, M.fog, 0.35); });
  layer(g, cam, 0.4, g => { const R = rng(7); for (let x = -E.W * 0.4; x < E.W * 1.6; x += 120 + R() * 70) building(g, x, rowBase, 110 + R() * 70, 260 + R() * 360, M, { col: M.mid, seed: Math.floor(x) + 5, lit }); });
  if (street) {
    layer(g, cam, 0.75, g => { const R = rng(11); for (let x = -E.W * 0.5; x < E.W * 1.7; x += 230 + R() * 60) building(g, x, GY - 70, 220, 380 + R() * 260, M, { col: M.near, seed: Math.floor(x) + 9, lit, cols: 5, rows: 9 }); g.fillStyle = shade(M.near, -0.15); g.fillRect(-E.W * 1.5, GY - 70, E.W * 4, 70); });
    layer(g, cam, 1, g => { g.fillStyle = shade(M.ground, 0.08); g.fillRect(-E.W * 1.5, GY - 4, E.W * 4, 40); g.fillStyle = M.road; g.fillRect(-E.W * 1.5, GY + 36, E.W * 4, E.H * 2); for (let x = -E.W; x < E.W * 2; x += 180) { g.fillStyle = alpha('#ffffff', 0.45); g.fillRect(x + ((-t * 0) % 180), GY + 130, 90, 7); } for (let x = -200; x < E.W + 400; x += 520) streetLamp(g, x, GY + 30, 300, M, { on: night }); });
    layer(g, cam, 1, g => { const k = (t * 260) % (E.W + 800); car(g, -400 + k, GY + 120, 260, M.accent, { lights: night, M }); car(g, E.W + 300 - ((t * 200 + 500) % (E.W + 800)), GY + 175, 280, shade(M.mid, 0.2), { lights: night, M, facing: -1 }); });
  } else {
    layer(g, cam, 0.7, g => { const R = rng(19); for (let x = -E.W * 0.5; x < E.W * 1.7; x += 200 + R() * 90) building(g, x, GY + 40, 180 + R() * 60, 260 + R() * 200, M, { col: M.near, seed: Math.floor(x) + 13, lit, cols: 5, rows: 7 }); });
  }
  if (night) layer(g, cam, 0.5, g => motes(g, t, { count: 30, color: M.particle, a: 0.25, size: 1.4, drift: [3, -3], seed: 71 }));
  return { M, GY, CX: E.W / 2 };
}
export function desert(g, t, cam = {}, o = {}) {
  const M = mood(o.mood || 'desert'), GY = groundY(o);
  layer(g, cam, 0.05, g => { sky(g, M, -E.H * 0.1, GY - E.H * 0.2); sunDisc(g, o.sunX ?? E.W * 0.7, o.sunY ?? E.H * 0.2, 46, M, { streak: true }); });
  layer(g, cam, 0.2, g => { ridge(g, GY - E.H * 0.3, 40, mix(M.far, M.fog, 0.4), 2, 0.002); fogBand(g, GY - E.H * 0.28, 50, M.fog, 0.5); });
  layer(g, cam, 0.4, g => ridge(g, GY - E.H * 0.18, 70, M.far, 4, 0.0025));
  layer(g, cam, 0.65, g => { ridge(g, GY - E.H * 0.07, 80, M.mid, 6, 0.002); });
  layer(g, cam, 0.9, g => { ridge(g, GY, 50, M.ground, 8, 0.0018); g.strokeStyle = alpha(shade(M.ground, 0.2), 0.4); g.lineWidth = 2; for (let r = 0; r < 8; r++) { g.beginPath(); for (let x = -E.W; x < E.W * 2; x += 30) { const y = GY + 40 + r * 40 + Math.sin(x * 0.01 + r) * 8; x === -E.W ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); } });
  layer(g, cam, 0.8, g => motes(g, t, { count: 60, color: M.particle, a: 0.35, size: 1.5, drift: [60, -2], seed: 81 }));
  return { M, GY, CX: E.W / 2 };
}
export function savanna(g, t, cam = {}, o = {}) {
  const M = mood(o.mood || 'savanna'), GY = groundY(o);
  layer(g, cam, 0.05, g => { sky(g, M, -E.H * 0.1, GY - E.H * 0.1); sunDisc(g, o.sunX ?? E.W * 0.3, o.sunY ?? GY - E.H * 0.25, 70, M, { streak: true }); });
  layer(g, cam, 0.2, g => { ridge(g, GY - E.H * 0.16, 30, mix(M.far, M.fog, 0.35), 3, 0.003); fogBand(g, GY - E.H * 0.14, 50, M.fog, 0.4); });
  layer(g, cam, 0.45, g => { ridge(g, GY - E.H * 0.06, 14, M.mid, 5, 0.004); [[0.12, 180], [0.58, 260], [0.86, 150], [1.2, 200]].forEach(([u, h]) => acacia(g, E.W * u, GY - E.H * 0.05, h, M.tree)); });
  layer(g, cam, 0.9, g => { g.fillStyle = M.ground; g.fillRect(-E.W * 1.5, GY, E.W * 4, E.H * 2); g.strokeStyle = M.grass; g.lineWidth = 3; g.lineCap = 'round'; const R = rng(4); g.beginPath(); for (let i = 0; i < 260; i++) { const x = -E.W * 0.3 + R() * E.W * 1.6, y = GY + R() * E.H * 0.25, h = 20 + R() * 40, sw = Math.sin(t * 1.4 + x * 0.01) * 6; g.moveTo(x, y); g.quadraticCurveTo(x + sw * 0.5, y - h * 0.6, x + sw, y - h); } g.stroke(); });
  layer(g, cam, 0.7, g => motes(g, t, { count: 40, color: M.particle, a: 0.35, size: 1.6, drift: [10, -4], seed: 91 }));
  return { M, GY, CX: E.W / 2 };
}
export function snowPeaks(g, t, cam = {}, o = {}) {
  const M = mood(o.mood || 'snow'), GY = groundY(o);
  layer(g, cam, 0.05, g => { sky(g, M, -E.H * 0.1, GY - E.H * 0.2); if (o.sun !== false) sunDisc(g, o.sunX ?? E.W * 0.25, o.sunY ?? E.H * 0.18, 34, M, { streak: false }); });
  layer(g, cam, 0.15, g => { [[0.15, 700, 470], [0.45, 900, 620], [0.8, 760, 520], [1.15, 800, 560]].forEach(([u, w, h], i) => mountain(g, E.W * u, GY - E.H * 0.18, w, h, mix(M.far, M.fog, 0.3), { snow: M.near, seed: i + 1 })); fogBand(g, GY - E.H * 0.2, 70, M.fog, 0.6); });
  layer(g, cam, 0.35, g => { [[0.0, 640, 360], [0.6, 820, 420], [1.1, 600, 330]].forEach(([u, w, h], i) => mountain(g, E.W * u, GY - E.H * 0.05, w, h, M.mid, { snow: M.near, seed: i + 7 })); });
  layer(g, cam, 0.8, g => { ridge(g, GY - 10, 30, M.snowShade, 3, 0.003); ridge(g, GY + 10, 24, M.ground, 5, 0.004); });
  layer(g, cam, 0.9, g => motes(g, t, { count: o.snowfall ?? 120, color: '#ffffff', a: 0.8, size: 2.6, drift: [-14, 40], seed: 101 }));
  return { M, GY, CX: E.W / 2 };
}
export function cave(g, t, cam = {}, o = {}) {
  const M = mood(o.mood || 'cave'), GY = groundY(o), ex = o.mouthX ?? E.W * 0.7;
  layer(g, cam, 0.1, g => { g.fillStyle = M.sky[1]; g.fillRect(...BIG()); if (o.mouth !== false) { glow(g, ex, GY - E.H * 0.35, 520, M.sun, 0.45); g.fillStyle = radGrad(g, ex, GY - E.H * 0.3, 40, 420, [alpha(M.sun, 0.9), alpha(M.sun, 0.25), alpha(M.sun, 0)]); g.beginPath(); g.ellipse(ex, GY - E.H * 0.25, 260, 300, 0, 0, TAU); g.fill(); } });
  if (o.mouth !== false) layer(g, cam, 0.3, g => godRays(g, t, { x: ex, y: GY - E.H * 0.55, color: M.ray, a: 0.14, count: 7, spread: 0.7, tilt: -0.9, width: 80, len: E.H * 1.6 }));
  layer(g, cam, 0.4, g => { stalactites(g, -20, M.far, { seed: 3, maxH: 260 }); ridge(g, GY - 60, 40, M.far, 5, 0.004); });
  layer(g, cam, 0.75, g => { stalactites(g, -40, M.mid, { seed: 8, n: 14, maxH: 320 }); ridge(g, GY, 30, M.ground, 9, 0.005); stalactites(g, GY + 20, M.mid, { seed: 12, n: 8, maxH: 120, up: true }); });
  if (o.glowworms !== false) layer(g, cam, 0.5, g => { const R = rng(13); for (let i = 0; i < 60; i++) { const x = R() * E.W * 1.2 - E.W * 0.1, y = R() * E.H * 0.3, a = 0.5 + 0.5 * Math.sin(t * 1.5 + i); circle(g, x, y, 2, alpha(M.accent, a)); if (i % 4 === 0) glow(g, x, y, 14, M.accent, 0.3 * a); } });
  layer(g, cam, 0.6, g => motes(g, t, { count: 30, color: M.particle, a: 0.3, size: 1.4, drift: [4, 3], seed: 111 }));
  return { M, GY, CX: E.W / 2 };
}
export function space(g, t, cam = {}, o = {}) {
  const M = mood(o.mood || 'space');
  layer(g, cam, 0.03, g => { g.fillStyle = radGrad(g, E.W * 0.5, E.H * 0.5, 50, E.W, M.sky); g.fillRect(...BIG()); const [n1, n2] = M.nebula; glow(g, E.W * 0.3, E.H * 0.35, 520, n1, 0.28); glow(g, E.W * 0.7, E.H * 0.6, 460, n2, 0.22); });
  layer(g, cam, 0.06, g => stars(g, t, { count: 260, seed: 5 }));
  layer(g, cam, 0.12, g => stars(g, t, { count: 80, seed: 6, a: 1 }));
  if (o.planet !== false) layer(g, cam, 0.25, g => planet(g, o.planetX ?? E.W * 0.72, o.planetY ?? E.H * 0.62, o.planetR ?? 260, M, { ring: !!o.ring }));
  return { M, CX: E.W / 2 };
}
