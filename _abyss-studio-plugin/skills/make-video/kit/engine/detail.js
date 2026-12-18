// engine/detail.js — the "more detail" toolkit for 2D characters, animals and surroundings.
//  Shading:   shadeShape (cel shadow + rim on any closed shape), limbShade (same for thick capsule limbs), contactShadow
//  Texture:   texture(g, path, 'fur' | 'bark' | 'scales' | 'stipple' | 'hatch' | 'wrinkles', o)  — clipped to the shape
//  Motion:    blink, breath, lagWave (follow-through for manes/hair/cloth/tails), dustKick (footstep puffs)
//  Scenery:   grassTufts, leafCluster (leaves with a lit edge), vignetteFog (depth haze band)
// A "path" is a function (g) => adds sub-paths WITHOUT calling beginPath (so it can be translated and combined).
import { E, S, clamp, lerp, rng, noise, alpha, mix, shade, circle } from './core.js';

const TAU = Math.PI * 2;
const BIGR = (g) => g.rect(-E.W * 3, -E.H * 3, E.W * 7, E.H * 7);
const norm = ([x, y]) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };

// fill a shape with cel shading: base colour, a shadow crescent away from the light, a rim crescent on the light side.
// light = direction TOWARD the light in screen space, e.g. [-0.6, -0.8] = upper-left (moon/sun).
export function shadeShape(g, path, o = {}) {
  const { base, shadow = base && shade(base, -0.28), rim = null, light = [-0.6, -0.8], shadowW = 16, rimW = 4, ink = null, outline = 0, texture: tex = null } = o;
  const [lx, ly] = norm(light);
  g.save(); g.beginPath(); path(g); if (base) { g.fillStyle = base; g.fill(); }
  g.clip();
  if (tex) tex(g);
  if (shadow && shadowW > 0) { g.beginPath(); BIGR(g); g.save(); g.translate(lx * shadowW, ly * shadowW); path(g); g.restore(); g.fillStyle = shadow; g.fill('evenodd'); }
  if (rim && rimW > 0) { g.beginPath(); BIGR(g); g.save(); g.translate(-lx * rimW, -ly * rimW); path(g); g.restore(); g.fillStyle = rim; g.fill('evenodd'); }
  g.restore();
  if (ink && outline) { g.save(); g.beginPath(); path(g); g.strokeStyle = ink; g.lineWidth = outline; g.lineJoin = 'round'; g.stroke(); g.restore(); }
}
// capsule-union path for a polyline limb of width w
export function capsulePath(pts, w) {
  return (g) => { const r = w / 2; for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1]; const [nx, ny] = norm([-(by - ay), bx - ax]); g.moveTo(ax + nx * r, ay + ny * r); g.lineTo(bx + nx * r, by + ny * r); g.lineTo(bx - nx * r, by - ny * r); g.lineTo(ax - nx * r, ay - ny * r); g.closePath(); }
    pts.forEach(([x, y]) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); }); };
}
// shade a thick stroked limb: base stroke + shadow band on the far side + rim band on the light side (clipped to the limb)
export function limbShade(g, pts, w, o = {}) {
  const { base, shadow = shade(base, -0.3), rim = null, light = [-0.6, -0.8], sW = w * 0.32, rW = Math.max(2, w * 0.16) } = o; const [lx, ly] = norm(light);
  const stroke = (col, width, dx, dy) => { g.strokeStyle = col; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy))); g.stroke(); };
  stroke(base, w, 0, 0);
  g.save(); g.beginPath(); capsulePath(pts, w)(g); g.clip('nonzero');
  if (shadow) stroke(shadow, sW, -lx * (w / 2 - sW / 2), -ly * (w / 2 - sW / 2));
  if (rim) stroke(rim, rW, lx * (w / 2 - rW / 2), ly * (w / 2 - rW / 2));
  g.restore();
}
// soft oval shadow where something touches the ground
export function contactShadow(g, x, y, w, a = 0.45, color = '#000') { g.save(); const gr = g.createRadialGradient(x, y, 0, x, y, w / 2); gr.addColorStop(0, alpha(color, a)); gr.addColorStop(1, alpha(color, 0)); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, w / 2, w * 0.09, 0, 0, TAU); g.fill(); g.restore(); }

// ---------- textures (clip first, or pass as shadeShape({ texture })) ----------
// box = [x, y, w, h] area to cover (in the current transform); dir = stroke angle
export function texture(g, kind, box, o = {}) {
  const { color = 'rgba(0,0,0,.25)', seed = 7, density = 1, dir = -0.5, len = 14, width = 2, t = 0 } = o; const R = rng(seed); const [bx, by, bw, bh] = box;
  g.save(); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = width; g.lineCap = 'round';
  if (kind === 'fur') { const n = Math.round(bw * bh / 260 * density); g.beginPath(); for (let i = 0; i < n; i++) { const x = bx + R() * bw, y = by + R() * bh, a = dir + (R() - 0.5) * 0.5 + Math.sin(t * 2 + x * 0.05) * 0.05, l = len * (0.6 + R() * 0.8); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.stroke(); }
  else if (kind === 'bark') { for (let x = bx; x < bx + bw; x += 10 / density) { g.lineWidth = width * (0.6 + R()); g.beginPath(); for (let y = by; y <= by + bh; y += 14) { const xx = x + noise(y * 0.02, seed + x) * 8; y === by ? g.moveTo(xx, y) : g.lineTo(xx, y); } g.stroke(); } for (let i = 0; i < bw * bh / 9000 * density; i++) { const x = bx + R() * bw, y = by + R() * bh; g.beginPath(); g.ellipse(x, y, 4 + R() * 6, 9 + R() * 12, 0, 0, TAU); g.stroke(); } }
  else if (kind === 'scales') { const s = 16 / density; for (let y = by, r = 0; y < by + bh; y += s * 0.55, r++) for (let x = bx + (r % 2) * s / 2; x < bx + bw; x += s) { g.beginPath(); g.arc(x, y, s / 2, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); } }
  else if (kind === 'stipple') { const n = Math.round(bw * bh / 180 * density); for (let i = 0; i < n; i++) circle(g, bx + R() * bw, by + R() * bh, width * (0.5 + R()), color); }
  else if (kind === 'hatch') { g.beginPath(); for (let k = -bh; k < bw; k += 9 / density) { g.moveTo(bx + k, by + bh); g.lineTo(bx + k + bh * 0.6, by); } g.stroke(); }
  else if (kind === 'wrinkles') { for (let i = 0; i < bw * bh / 1400 * density; i++) { const x = bx + R() * bw, y = by + R() * bh, l = len * (1 + R()); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.5, y - 4, x + l, y + (R() - 0.5) * 4); g.stroke(); } }
  g.restore();
}

// ---------- motion helpers ----------
// eyes: 1 open → 0 closed. Blinks every ~period s for 0.14 s (deterministic per seed)
export function blink(t, period = 3.3, seed = 0) { const ph = (t + seed * 1.37) % period; return ph > period - 0.14 ? Math.abs((ph - (period - 0.07)) / 0.07) : 1; }
// breathing scale (chest/body), e.g. torso width * breath(t)
export const breath = (t, rate = 0.25, amt = 0.025) => 1 + Math.sin(t * rate * TAU) * amt;
// follow-through: the i-th segment of a chain (mane strand, tail, cloth, hair) lags behind the motion
export function lagWave(t, i, o = {}) { const { amp = 0.25, freq = 0.8, lag = 0.18, drive = 0 } = o; return Math.sin((t - i * lag) * freq * TAU) * amp * (1 + i * 0.12) + drive * Math.min(1, i * 0.25); }
// little dust/soil puff at a footstep (k = 0..1 progress since the step)
export function dustKick(g, x, y, k, o = {}) { if (k <= 0 || k >= 1) return; const { color = '#8a7a60', size = 1, seed = 3 } = o; const R = rng(seed); for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.15 + R() * 0.7), d = (14 + R() * 26) * size * k; circle(g, x + Math.cos(a) * d * 1.6, y + Math.sin(a) * d * 0.6, (4 + R() * 5) * size * (1 - k * 0.4), alpha(color, 0.45 * (1 - k))); } }

// ---------- scenery detail ----------
// foreground grass tufts along a ground line (sway in the wind)
export function grassTufts(g, t, o = {}) {
  const { y = E.H * 0.8, x0 = -E.W * 0.2, x1 = E.W * 1.2, n = 40, h = 46, color = '#2a5a36', light = '#4f8a50', seed = 5 } = o; const R = rng(seed);
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, R()), hh = h * (0.5 + R()), blades = 5 + Math.floor(R() * 4);
    for (let b = 0; b < blades; b++) { const a = (b / (blades - 1) - 0.5) * 1.1, sw = Math.sin(t * 1.6 + x * 0.02 + b) * 0.08; const tx = x + Math.sin(a + sw) * hh, ty = y - Math.cos(a) * hh;
      g.fillStyle = b % 3 === 0 ? light : color; g.beginPath(); g.moveTo(x - 3, y); g.quadraticCurveTo(x + (tx - x) * 0.4, y - hh * 0.6, tx, ty); g.quadraticCurveTo(x + (tx - x) * 0.4 + 2, y - hh * 0.55, x + 3, y); g.fill(); } }
}
// cluster of leaves with a lit edge (more detailed canopy than plain circles)
export function leafCluster(g, x, y, r, o = {}) {
  const { color = '#2f6a40', lit = '#5fa060', dark = shade(color, -0.25), light = [-0.6, -0.8], seed = 4, n = 22, t = 0 } = o; const R = rng(seed); const [lx, ly] = norm(light);
  circle(g, x, y, r * 0.8, dark);
  for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r * 0.85, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, sz = r * (0.16 + R() * 0.12), rot = R() * TAU + Math.sin(t + i) * 0.05;
    const facing = (Math.cos(a) * lx + Math.sin(a) * ly) * (d / r);
    g.save(); g.translate(px, py); g.rotate(rot); g.fillStyle = facing > 0.35 ? lit : facing < -0.2 ? dark : color; g.beginPath(); g.ellipse(0, 0, sz, sz * 0.5, 0, 0, TAU); g.fill(); g.restore(); }
}
// horizontal haze band between depth layers (sells distance)
export function hazeBand(g, y, h, color, a = 0.4) { const gr = g.createLinearGradient(0, y - h, 0, y + h); gr.addColorStop(0, alpha(color, 0)); gr.addColorStop(0.5, alpha(color, a)); gr.addColorStop(1, alpha(color, 0)); g.fillStyle = gr; g.fillRect(-E.W * 1.5, y - h, E.W * 4, h * 2); }

// =====================================================================================================
// Reference-channel detail pass (scanned at 1080p): airbrush shading, skin textures, eyes, teeth, fur edges,
// hand-inked lines, scene-light tint, bokeh, submerged tint, sense trails.
// =====================================================================================================
// soft airbrushed shading inside an already-clipped shape: light side brighter, far side darker, optional occlusion band
// box = [x, y, w, h] of the shape; light = direction toward the light
export function airbrush(g, box, o = {}) {
  const { light = [0, -1], hi = '#ffffff', lo = '#000000', hiA = 0.16, loA = 0.32, band = null } = o; const [x, y, w, h] = box; const [lx, ly] = norm(light);
  const cx = x + w / 2, cy = y + h / 2, r = Math.max(w, h) / 2;
  const gr = g.createLinearGradient(cx + lx * r, cy + ly * r, cx - lx * r, cy - ly * r);
  gr.addColorStop(0, alpha(hi, hiA)); gr.addColorStop(0.45, alpha(hi, 0)); gr.addColorStop(0.62, alpha(lo, 0)); gr.addColorStop(1, alpha(lo, loA));
  g.fillStyle = gr; g.fillRect(x - 4, y - 4, w + 8, h + 8);
  if (band) { const { y: by, h: bh = 24, a = 0.28 } = band; const b = g.createLinearGradient(0, by - bh, 0, by + bh * 0.3); b.addColorStop(0, alpha(lo, 0)); b.addColorStop(1, alpha(lo, a)); g.fillStyle = b; g.fillRect(x, by - bh, w, bh * 1.3); }
}
// shape-following textures. at(u, v) -> [x, y] samples the body (u 0..1 head to tail, v -1..1 back to belly)
export function bodyTexture(g, kind, at, o = {}) {
  const { color = 'rgba(0,0,0,.22)', seed = 5, density = 1, size = 10, light = 'rgba(255,255,255,.18)', u0 = 0.04, u1 = 0.92, v0 = -1, v1 = 1 } = o; const R = rng(seed);
  g.save(); g.lineCap = 'round';
  if (kind === 'scaleDashes') {           // rows of short dashes along the body (reptiles)
    const rows = Math.round(16 * density), cols = Math.round(46 * density);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const u = lerp(u0, u1, (c + (r % 2) * 0.5) / cols), v = lerp(v0, v1, (r + 0.5) / rows); if (u > u1) continue; const [x1, y1] = at(u, v), [x2, y2] = at(u + 0.35 / cols, v + 0.02); g.strokeStyle = (r + c) % 5 === 0 ? light : color; g.lineWidth = size * 0.22; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
  } else if (kind === 'blotches') {        // irregular clustered spots of mixed size
    const clusters = Math.round(26 * density);
    for (let k = 0; k < clusters; k++) { const cu = lerp(u0, u1, R()), cv = lerp(v0 * 0.9, v1 * 0.5, R()), n = 2 + Math.floor(R() * 5);
      for (let i = 0; i < n; i++) { const [px, py] = at(cu + (R() - 0.5) * 0.04, cv + (R() - 0.5) * 0.3), rr0 = size * (0.25 + R() * (i ? 0.5 : 1.1)); g.fillStyle = color; g.beginPath(); for (let a = 0; a < 7; a++) { const ang = a / 7 * TAU, rr1 = rr0 * (0.65 + R() * 0.55); if (a) g.lineTo(px + Math.cos(ang) * rr1, py + Math.sin(ang) * rr1 * 0.8); else g.moveTo(px + Math.cos(ang) * rr1, py + Math.sin(ang) * rr1 * 0.8); } g.closePath(); g.fill(); } }
    for (let i = 0; i < 160 * density; i++) { const [px, py] = at(lerp(u0, u1, R()), lerp(v0, v1 * 0.5, R())); circle(g, px, py, size * 0.12 * (0.5 + R()), color); }
  } else if (kind === 'armor') {           // plate seams as wavy cracks + speckles + sensory pits
    g.strokeStyle = color; g.lineWidth = size * 0.18;
    for (let k = 1; k <= 4; k++) { const u = lerp(u0, u1 * 0.4, k / 5); g.beginPath(); for (let i = 0; i <= 12; i++) { const v = lerp(v0, v1, i / 12); const [px, py] = at(u + noise(i * 0.7, seed + k) * 0.012, v); if (i) g.lineTo(px, py); else g.moveTo(px, py); } g.stroke(); }
    for (let k = 0; k < 3; k++) { const v = lerp(-0.6, 0.6, k / 2); g.beginPath(); for (let i = 0; i <= 14; i++) { const u = lerp(u0, u1 * 0.4, i / 14); const [px, py] = at(u, v + noise(i * 0.6, seed + 9 + k) * 0.08); if (i) g.lineTo(px, py); else g.moveTo(px, py); } g.stroke(); }
    for (let i = 0; i < 220 * density; i++) { const [px, py] = at(lerp(u0, u1 * 0.42, R()), lerp(v0, v1, R())); circle(g, px, py, size * 0.08 * (0.5 + R()), R() < 0.5 ? color : light); }
    for (let i = 0; i < 6; i++) { const [px, py] = at(lerp(u0 + 0.03, u1 * 0.38, R()), lerp(-0.7, 0.4, R())); circle(g, px, py, size * 0.28, alpha('#000', 0.45)); circle(g, px - size * 0.08, py - size * 0.08, size * 0.1, light); }
  } else if (kind === 'scars') {           // 2-3 parallel light scratches
    const sets = o.count ?? 2; for (let s0 = 0; s0 < sets; s0++) { const cu = lerp(0.15, 0.6, R()), cv = lerp(-0.6, 0.1, R()), len = 0.06 + R() * 0.05; for (let i = 0; i < 3; i++) { const [x1, y1] = at(cu + i * 0.008, cv + i * 0.12), [x2, y2] = at(cu + len + i * 0.008, cv + i * 0.12 - 0.25); g.strokeStyle = light; g.lineWidth = size * 0.16; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); } }
  }
  g.restore();
}
// fin detail: fine ray lines from the attached edge + a lighter outer edge (pts = fin polygon, first/last = base)
export function finRays(g, pts, o = {}) {
  const { color = 'rgba(0,0,0,.25)', edge = 'rgba(255,255,255,.22)', n = 7, width = 1.4 } = o; if (pts.length < 3) return;
  const b0 = pts[0], b1 = pts[pts.length - 1], far = pts.slice(1, -1);
  g.save(); g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.clip(); g.strokeStyle = color; g.lineWidth = width;
  for (let i = 1; i < n; i++) { const k = i / n, bx = lerp(b0[0], b1[0], k), by = lerp(b0[1], b1[1], k), fi = Math.min(far.length - 1, Math.floor(k * far.length)), tx = far[fi][0], ty = far[fi][1]; g.beginPath(); g.moveTo(bx, by); g.lineTo(lerp(bx, tx, 1.1), lerp(by, ty, 1.1)); g.stroke(); }
  g.strokeStyle = edge; g.lineWidth = width * 3; g.beginPath(); far.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); g.restore();
}
// eyes with character. type: 'slit' (yellow iris, vertical pupil), 'cloudy' (pale, ringed), 'round' (black + highlight), 'ring' (small eye in a bony ring)
export function eye(g, x, y, r, o = {}) {
  const { type = 'round', iris = '#f2c94c', lid = 0, lidColor = '#0b0f12', glow: gl = null, look = [0, 0], open = 1, ink = '#0b0f12' } = o;
  if (gl) { const gr = g.createRadialGradient(x, y, 0, x, y, r * 6); gr.addColorStop(0, alpha(gl, 0.85)); gr.addColorStop(0.35, alpha(gl, 0.35)); gr.addColorStop(1, alpha(gl, 0)); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 6, 0, TAU); g.fill(); g.restore(); }
  g.save(); g.translate(x, y); g.scale(1, Math.max(0.08, open));
  if (type === 'slit') { g.fillStyle = iris; g.beginPath(); g.ellipse(0, 0, r * 1.25, r, 0, 0, TAU); g.fill(); g.strokeStyle = ink; g.lineWidth = r * 0.22; g.stroke(); g.fillStyle = ink; g.beginPath(); g.ellipse(look[0] * r * 0.3, 0, r * 0.22, r * 0.85, 0, 0, TAU); g.fill(); }
  else if (type === 'cloudy') { circle(g, 0, 0, r * 1.5, alpha(ink, 0.35)); circle(g, 0, 0, r * 1.15, '#dfeef2'); g.strokeStyle = alpha('#7fa6b8', 0.9); g.lineWidth = r * 0.25; g.beginPath(); g.arc(0, 0, r * 0.7, 0, TAU); g.stroke(); circle(g, 0, 0, r * 0.45, alpha('#b9d6e0', 0.9)); }
  else if (type === 'ring') { circle(g, 0, 0, r * 1.6, alpha(ink, 0.35)); g.strokeStyle = ink; g.lineWidth = r * 0.25; g.beginPath(); g.arc(0, 0, r * 1.6, 0, TAU); g.stroke(); circle(g, 0, 0, r, '#efe8d6'); circle(g, look[0] * r * 0.3, look[1] * r * 0.3, r * 0.55, ink); }
  else { circle(g, 0, 0, r, ink); }
  circle(g, r * 0.35, -r * 0.35, r * 0.24, alpha('#ffffff', 0.9));
  g.restore();
  if (lid > 0) { g.save(); g.translate(x, y); g.rotate(-0.15); g.fillStyle = lidColor; g.beginPath(); g.moveTo(-r * 1.7, -r * 0.75); g.lineTo(r * 1.6, -r * (0.45 + lid * 0.6)); g.lineTo(r * 1.65, -r * (0.75 + lid * 0.6)); g.lineTo(-r * 1.5, -r * 1.0); g.closePath(); g.fill(); g.restore(); }   // heavy brow wedge = menace
}
// row of separate outlined curved teeth along points (dir 1 = pointing down, -1 = up) + optional gum line
export function teeth(g, pts, o = {}) {
  const { size = 10, dir = 1, color = '#f1ece0', ink = '#0b0f12', gum = null, every = 1, curve = 0.35, width = 1.2 } = o;
  if (gum) { g.save(); g.strokeStyle = gum; g.lineWidth = size * 0.6; g.lineCap = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); g.restore(); }
  for (let i = 0; i < pts.length - 1; i += every) { const ax = pts[i][0], ay = pts[i][1], bx = pts[i + 1][0], by = pts[i + 1][1], mx = (ax + bx) / 2, my = (ay + by) / 2, w = Math.hypot(bx - ax, by - ay) * 0.45, k = 1 - (i / pts.length) * 0.4;
    g.beginPath(); g.moveTo(mx - w, my); g.quadraticCurveTo(mx - w * 0.4 + curve * size, my + dir * size * k * 0.6, mx + curve * size * 0.6, my + dir * size * k); g.quadraticCurveTo(mx + w * 0.3, my + dir * size * 0.4 * k, mx + w, my); g.closePath(); g.fillStyle = color; g.fill(); g.strokeStyle = ink; g.lineWidth = width; g.stroke(); }
}
// tufted fur edge: zig-zag tufts along a polyline (side 1 = left of travel direction, -1 = right)
export function furEdge(g, pts, o = {}) {
  const { len = 12, every = 14, fill = '#e9e4d6', ink = '#0b0f12', width = 2, side = 1, seed = 2, t = 0 } = o; const R = rng(seed);
  for (let i = 0; i < pts.length - 1; i++) { const ax = pts[i][0], ay = pts[i][1], bx = pts[i + 1][0], by = pts[i + 1][1], L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(L / every)), nn = norm([-(by - ay) * side, (bx - ax) * side]), tt = norm([bx - ax, by - ay]), nx = nn[0], ny = nn[1], tx = tt[0], ty = tt[1];
    for (let k = 0; k < n; k++) { const x0 = lerp(ax, bx, k / n), y0 = lerp(ay, by, k / n), x1 = lerp(ax, bx, (k + 1) / n), y1 = lerp(ay, by, (k + 1) / n), l = len * (0.6 + R() * 0.7), sw = Math.sin(t * 2 + i + k) * 1.5;
      const px = (x0 + x1) / 2 + nx * l + tx * l * 0.5 + sw, py = (y0 + y1) / 2 + ny * l + ty * l * 0.5;
      g.beginPath(); g.moveTo(x0 - nx * 2, y0 - ny * 2); g.quadraticCurveTo(lerp(x0, px, 0.6) + nx * 2, lerp(y0, py, 0.6) + ny * 2, px, py); g.quadraticCurveTo(lerp(x1, px, 0.5), lerp(y1, py, 0.5), x1 - nx * 2, y1 - ny * 2); g.closePath(); g.fillStyle = fill; g.fill();
      g.strokeStyle = ink; g.lineWidth = width; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(lerp(x0, px, 0.6) + nx * 2, lerp(y0, py, 0.6) + ny * 2, px, py); g.quadraticCurveTo(lerp(x1, px, 0.5), lerp(y1, py, 0.5), x1, y1); g.stroke(); } }
}
// clusters of short curved fur strokes inside a shape (call while clipped)
export function furStrokes(g, box, o = {}) {
  const { color = 'rgba(0,0,0,.18)', n = 18, seed = 6, size = 14, dir = 0.4 } = o; const R = rng(seed); const [x, y, w, h] = box; g.save(); g.strokeStyle = color; g.lineWidth = Math.max(1, size * 0.12); g.lineCap = 'round';
  for (let c = 0; c < n; c++) { const cx = x + R() * w, cy = y + R() * h; for (let i = 0; i < 3; i++) { const a = dir + (R() - 0.5) * 0.4, sx = cx + i * size * 0.35, l = size * (0.7 + R() * 0.5); g.beginPath(); g.moveTo(sx, cy); g.quadraticCurveTo(sx + Math.cos(a) * l * 0.6, cy + Math.sin(a) * l * 0.2, sx + Math.cos(a + 0.6) * l, cy + Math.sin(a + 0.6) * l); g.stroke(); } }
  g.restore();
}
// hand-inked outline: stroke width wobbles along the path (pts = closed polygon or open polyline)
export function inkLine(g, pts, o = {}) {
  const { width = 3, color = '#0b0f12', closed = true, seed = 1, wobble = 0.45, freq = 0.08 } = o; const P = closed ? [...pts, pts[0]] : pts;
  g.save(); g.strokeStyle = color; g.lineCap = 'round'; g.lineJoin = 'round'; let d = 0;
  for (let i = 0; i < P.length - 1; i++) { const ax = P[i][0], ay = P[i][1], bx = P[i + 1][0], by = P[i + 1][1]; d += Math.hypot(bx - ax, by - ay); g.lineWidth = width * (1 + noise(d * freq * 0.05, seed) * wobble); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
  g.restore();
}
// scene light -> character colours: mix toward the ambient colour and drop saturation (deep / night scenes)
export function envTint(color, env) { if (!env) return color; const c = mix(color, env.color, env.k ?? 0.35); return env.desat ? mix(c, '#7f8a90', env.desat) : c; }
// ink colour/width by scene brightness: 1 = bright scene (black, full width), 0 = dark scene (thin dark grey)
export const inkFor = (light = 1) => ({ color: mix('#3a464e', '#0b0f12', clamp(light)), k: lerp(0.5, 1, clamp(light)) });
// big soft out-of-focus particles (depth of field), in front of (depth > 1) or behind the subject
export function bokeh(g, t, o = {}) {
  const { count = 14, color = '#cfe8ee', a = 0.12, size = [26, 70], seed = 21, drift = [6, -4], box = [-E.W * 0.2, -E.H * 0.2, E.W * 1.4, E.H * 1.4] } = o; const R = rng(seed); const [bx, by, bw, bh] = box;
  for (let i = 0; i < count; i++) { const r = lerp(size[0], size[1], R()), x = bx + ((R() * bw + t * drift[0] * (0.5 + R())) % bw + bw) % bw, y = by + ((R() * bh + t * drift[1] * (0.5 + R())) % bh + bh) % bh, aa = a * (0.5 + 0.5 * Math.sin(t * 0.5 + i));
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, alpha(color, aa)); gr.addColorStop(0.7, alpha(color, aa * 0.75)); gr.addColorStop(1, alpha(color, 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
}
// draw something partly under water: everything below waterY (stage units) is tinted, faded and shifted (refraction)
const _sub = {};
export function submerged(g, waterY, fn, o = {}) {
  const { color = '#2a96a8', a = 0.42, shift = 6, fade = 0.15 } = o; const W = Math.round(E.W * E.PX), H = Math.round(E.H * E.PX), id = W + 'x' + H;
  let c = _sub[id]; if (!c) { c = _sub[id] = document.createElement('canvas'); c.width = W; c.height = H; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(E.PX, 0, 0, E.PX, 0, 0); fn(x);
  x.setTransform(E.PX, 0, 0, E.PX, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = alpha(color, a); x.fillRect(-E.W, waterY, E.W * 3, E.H * 3); x.globalCompositeOperation = 'source-over';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const wy = Math.max(0, Math.min(H, Math.round(waterY * E.PX)));
  if (wy > 0) g.drawImage(c, 0, 0, W, wy, 0, 0, W, wy);
  if (wy < H) { g.globalAlpha = 1 - fade; g.drawImage(c, 0, wy, W, H - wy, shift * E.PX, wy, W, H - wy); }
  g.restore();
}
// flowing dashed trail of particles from a source to a target (smell = orange, sound = white, electric = blue)
export function senseTrail(g, t, o = {}) {
  const { from = [400, 600], to = [1200, 400], color = '#ff8a2a', n = 60, spread = 40, speed = 0.35, a = 0.9, seed = 4, k = 1, bend = 0.25 } = o; const R = rng(seed); const x0 = from[0], y0 = from[1], x1 = to[0], y1 = to[1];
  const mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend; g.save(); g.strokeStyle = color; g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const r1 = R(), r2 = R(), r3 = R(), r4 = R(), r5 = R(); const u = ((r1 + t * speed * (0.7 + r2 * 0.6)) % 1); if (u > k) continue; const px = (1 - u) ** 2 * x0 + 2 * (1 - u) * u * mx + u * u * x1, py = (1 - u) ** 2 * y0 + 2 * (1 - u) * u * my + u * u * y1;
    const ox = (r3 - 0.5) * spread * (0.4 + Math.sin(u * Math.PI)), oy = (r4 - 0.5) * spread * (0.4 + Math.sin(u * Math.PI)); const dx = 2 * (1 - u) * (mx - x0) + 2 * u * (x1 - mx), dy = 2 * (1 - u) * (my - y0) + 2 * u * (y1 - my), l = Math.hypot(dx, dy) || 1, len = 8 + r5 * 10;
    g.globalAlpha = a * Math.sin(Math.PI * u); g.lineWidth = 3; g.beginPath(); g.moveTo(px + ox, py + oy); g.lineTo(px + ox + dx / l * len, py + oy + dy / l * len); g.stroke(); }
  g.restore();
}
